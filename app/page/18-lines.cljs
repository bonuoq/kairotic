;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · the page: lines (discussion #117, phase 1)
;; The page's ClojureScript, in the order it is evaluated (app/index.html lists the files).
;;
;; A work is a project of lines: independent histories, each a whole tree of its own (branches, merges,
;; snapshots), shown as tabs above the patch. The main line is the work as it always was; the others are
;; studies, sketches, parts. Their segments are kept with the work's history, each one marked with its line
;; (00-work.cljs), and their names in <work>/lines, one document per line. The tab on screen is the line
;; everything else works on: the patch, the history view, Perform and its jams, Share/Export, Claude.
;; ▶ plays the main line (#650); the ▶ on the tab of a line main does not use plays that line, whichever tab is on
;; screen afterwards (decision 6, 00-work.cljs).
;; One line is used inside another as `patch @name` (phase 2, below).

(in-ns 'user)

;; ───────────────────────── names ─────────────────────────

(defn line-entry [lid] (get-in @line-state [:index lid]))

(defn line-name
  "The name of line lid as the tabs show it."
  [lid]
  (or (not-empty (:name (line-entry lid))) (if (= lid main-line) "main" "a line")))

(defn known-lines
  "Every line of the work: the main one, those with a name, and those whose segments arrived before their name."
  []
  (-> (set (keys (:index @line-state))) (into (keys (:other @hist))) (conj main-line (active-line))))

(defn line-order [lid] [(if (= lid main-line) 0 1) (or (:created (line-entry lid)) 9e15) (line-name lid)])

(defn tab-lines
  "The lines shown as tabs, in order: the main one first, then by creation (the one on screen always)."
  []
  (sort-by line-order (remove (fn [l] (and (:archived (line-entry l)) (not= l (active-line)))) (known-lines))))

(defn archived-lines [] (sort-by line-order (filter (fn [l] (and (:archived (line-entry l)) (not= l (active-line)))) (known-lines))))

(defn line-by-name
  "The id of the line called nm (or with that id), archived or not."
  [nm]
  (let [nm (str/trim (str nm)) ls (known-lines)]
    (or (first (filter (fn [l] (= nm (line-name l))) (sort-by line-order ls)))
        (when (contains? ls nm) nm))))

(defn ref-slug
  "How a box writes a line's name after @: its spaces as - (patch @bass-line uses the line \"bass line\")."
  [nm] (str/replace (str/trim (str nm)) #"\s+" "-"))

(defn line-by-ref
  "The id of the line a `patch @r` box uses: by its name (spaces as -), or by a name it had before."
  [r]
  (let [ls (sort-by line-order (known-lines))]
    (or (first (filter (fn [l] (= r (ref-slug (line-name l)))) ls))
        (first (filter (fn [l] (some (fn [a] (= r (ref-slug a))) (:aliases (line-entry l)))) ls))
        (when (contains? (set ls) r) r))))

;; ───────────────────────── storage: <work>/lines/<id> ─────────────────────────

(defn lines-path [] (when-let [b (work-base)] (str b "/lines")))

(defn on-lines
  "The names of the lines, as they arrive (they are only ever added to or changed: a line is archived, not deleted)."
  [snap]
  (let [incoming (into {} (for [d (array-seq (.-docs snap)) :when (.-exists d)
                                :let [m (js->clj (.data d))]]
                            [(.-id d) {:name (let [n (get m "name")] (when (string? n) n))
                                       :created (let [t (get m "created")] (if (number? t) t 0))
                                       :archived (true? (get m "archived"))
                                       :aliases (let [a (get m "aliases")] (if (sequential? a) (vec (filter string? a)) []))}]))]
    (swap! line-state update :index merge incoming)))

(defn save-line!
  "Writes what changed of line lid's entry (its name, archived) where the others read it."
  [lid changes]
  (swap! line-state update-in [:index lid] merge changes)
  (when (persist?)
    (let [path (str (lines-path) "/" lid)
          body (clj->js (merge (select-keys (line-entry lid) [:name :created :archived :aliases]) {:author (my-author)} changes))]
      (enqueue! path (fn [] (.set (.doc @dbref path) body))))))

(defn new-line-id []
  (if (persist?)
    (.-id (.doc (.collection @dbref (lines-path))))
    (str "l" (.toString (js/Math.floor (* (js/Math.random) 2176782336)) 36) (.toString (js/Date.now) 36))))

;; ───────────────────────── a line used as a sub-patch: patch @name (phase 2) ─────────────────────────
;; A `patch @name` box reads the line called name: at its newest point (it follows the line, so it changes
;; as the line advances, like an abstraction of Max or Pd), or at the point it is pinned to ([:pin id pos]).
;; While performing, the lines followed stay where they were when Perform started (decision 4); away from
;; the newest point of the line on screen, they read where they were at the last snapshot before it, if it
;; kept them (decision 5). Inside a line used so, adc~ and dac~ are quiet: they play when the line plays
;; alone, and sound goes in and out through inlet~ / outlet~ (decision 7).

(defn line-nodes [lid] (if (= lid (active-line)) (:nodes @hist) (get-in @hist [:other lid] {})))

(defn nodes-front [nodes]
  (when (seq nodes) (let [n (apply max-key (fn [n] (or (:t n) 0)) (vals nodes))] [(:id n) (count (:events n))])))

(defn nodes-depth
  "How many events from the root of a line to pos (its moment)."
  [nodes [nid idx]]
  (loop [nid nid acc idx guard 0]
    (let [n (get nodes nid)]
      (if (and n (:parent n) (get nodes (:parent n)) (< guard 512))
        (recur (:parent n) (+ acc (:at n)) (inc guard))
        acc))))

(defonce ref-cache (atom {}))   ; [line pos] → [its nodes, the patch]

(defn line-patch-at [lid pos]
  (let [nodes (line-nodes lid) [k p] (get @ref-cache [lid pos])]
    (if (identical? k nodes)
      p
      (let [p (if pos (nodes-patch nodes pos) empty-patch)]
        (swap! ref-cache (fn [c] (assoc (if (> (count c) 200) {} c) [lid pos] [nodes p])))
        p))))

(defonce fronts-cache (atom [nil nil nil]))

(defn snapshot-fronts
  "Where the lines followed were at the last snapshot before the point on screen, when it is not the newest
   point of its line (decision 5): {line pos}, or nil."
  []
  (let [here (norm (:pos @world)) nodes (:nodes @hist) [k1 k2 v] @fronts-cache]
    (if (and (identical? k1 nodes) (= k2 here))
      v
      (let [v (when (and here (not= here (newest-tip)))
                (some (fn [e] (when (and (vector? e) (= :mark (first e))) (:fronts (second e))))
                      (reverse (mapcat (fn [g] (seg-events g 0)) (segments here)))))]
        (reset! fronts-cache [nodes here v])
        v))))

(defonce timeline-pins (atom {}))   ; line → {:pos :by :run}: where a timeline box playing now holds it (#172)

(defn timeline-pos
  "Where a timeline holds line lid now, while the engine still plays the run it moved it in; or nil."
  [lid]
  (when-let [{:keys [pos run]} (get @timeline-pins lid)]
    (when (and (eng/running?) (= run (:timer @eng/rt))) pos)))

(defn ref-pos
  "The point of its line that box b reads: where a timeline playing holds it, its pin, where Perform holds it,
   where the last snapshot left it, or its newest point."
  [b lid]
  (or (timeline-pos lid)
      (:pin b)
      (get-in @perf [:pins lid])
      (get (snapshot-fronts) lid)
      (nodes-front (line-nodes lid))))

(defn resolve-ref
  "{:line :pos :pinned :patch} for a `patch @name` box, or {:error}."
  [b]
  (let [r (eng/line-ref b) lid (when r (line-by-ref r))]
    (cond (nil? r) {:error "not a patch @name box"}
          (nil? lid) {:error (str "There is no line called " r " in this work.")}
          :else (let [pos (ref-pos b lid)]
                  {:line lid :pos pos :pinned (some? (:pin b)) :timeline (some? (timeline-pos lid))
                   :patch (if pos (line-patch-at lid pos) empty-patch)}))))

(defn refs-in
  "The `patch @name` boxes of a patch, through its embedded patches: [[path id box] …]."
  ([p] (refs-in p []))
  ([p path]
   (mapcat (fn [[id b]]
             (cond (line-ref? b) [[path id b]]
                   (embedded? b) (refs-in (or (:data b) empty-patch) (conj path id))
                   :else []))
           (:boxes p))))

(defn lines-reached
  "Every line reached from patch p through references, at the point each one is read: {line pos}."
  [p]
  (loop [todo [p] seen {} guard 0]
    (if (or (empty? todo) (> guard 64))
      seen
      (let [found (for [[_ _ b] (refs-in (peek todo)) :let [r (resolve-ref b)] :when (:line r)] r)
            new (remove (fn [r] (contains? seen (:line r))) found)]
        (recur (into (pop todo) (map :patch new))
               (into seen (map (fn [r] [(:line r) (:pos r)]) found)) (inc guard))))))

;; Lines nest within one domain (23 Dec, #650): lab~ @ in lab~ @, grove @ in grove @. A patch @ takes no domain of its
;; own: it belongs to the one it is in, and can go inside a lab~ or a grove only when what it holds is of that
;; domain. Keeping each line to one domain is what will let a whole domain be optimised as one (one Faust program).

(def domain-of {"lab~" :signal "grove" :music})
(def domain-words {:signal "lab~ @ (sound)" :music "grove @ (music)"})

(defn line-front-patch [lid]
  (if (= lid (active-line)) (current) (line-patch-at lid (nodes-front (line-nodes lid)))))

(defn domains-below
  "The domains of the lab~ @ and grove @ boxes in patch p and in every line reached from it."
  [p]
  (set (keep (fn [[_ _ b]] (domain-of (klass (:text b))))
             (mapcat refs-in (cons p (map (fn [[lid pos]] (if pos (line-patch-at lid pos) empty-patch))
                                          (lines-reached p)))))))

(defn line-domains
  "Which domains each line is inside: {line #{:signal :music}}, from the lab~ @ and grove @ boxes that reach it
   (through patch @ boxes too), in any line of the work."
  []
  (let [ls (vec (known-lines))
        uses (vec (for [l ls [_ _ b] (refs-in (line-front-patch l))
                        :let [t (line-by-ref (eng/line-ref b))] :when t]
                    [l t (domain-of (klass (:text b)))]))]
    (loop [d {} guard 0]
      (let [d2 (reduce (fn [acc [l t k]]
                         (update acc t (fnil into #{}) (if k #{k} (get acc l))))
                       d uses)]
        (if (or (= d2 d) (> guard 64)) d (recur d2 (inc guard)))))))

(defn mixed-domains
  "Why box text t cannot go in line here because it would mix domains, or nil."
  [t here]
  (when-let [r (eng/line-ref {:text t})]
    (let [lid (line-by-ref r)
          own (domain-of (klass t))
          above (get (line-domains) here #{})
          below (if lid (domains-below (line-front-patch lid)) #{})
          new (cond-> below own (conj own))
          clash (first (for [a above n new :when (not= a n)] [a n]))]
      (cond clash
            (str "This line is inside a " (domain-words (first clash)) ": a " (domain-words (second clash))
                 (when-not own (str " (inside " r ")")) " cannot go in it. Lines nest within one domain: lab~ @ in lab~ @, grove @ in grove @.")
            (and own (seq (disj below own)))
            (str r " holds a " (domain-words (first (disj below own))) ": it cannot go in a " (domain-words own) ".")
            :else nil))))

(defn check-ref-text!
  "Fails when box text t is a `patch @name` (or `grove @name`…) that cannot be: one that would contain itself, one
   that would mix domains (a grove @ inside a lab~ @), or a line that does not exist where none can be made."
  [t]
  (when-let [r (eng/line-ref {:text t})]
    (let [lid (line-by-ref r) here (active-line)]
      (when-let [why (mixed-domains t here)] (fail why))
      (cond (and (nil? lid) (or @perf @scratch))
            (fail (str "There is no line called " r " in this work (spaces in a name are written -), and lines are not made in Perform or the scratch patch."))
            (nil? lid) nil   ; made when the box takes its text (make-ref-line!)
            (= lid here) (fail "A line cannot contain itself.")
            (contains? (lines-reached (line-patch-at lid (nodes-front (line-nodes lid)))) here)
            (fail (str (line-name lid) " already uses " (line-name here) ": that would be a cycle."))
            :else nil))))

(defn followed-fronts
  "The lines the work on screen follows (not pinned), where each one is now: {line pos}."
  []
  (into {} (for [[lid pos] (lines-reached (work-patch))
                 :when (not-any? (fn [[_ _ b]] (and (:pin b) (= lid (line-by-ref (eng/line-ref b))))) (refs-in (work-patch)))]
             [lid pos])))

(defn quiet
  "A line as a sub-patch plays: without its adc~ and dac~ (decision 7)."
  [p]
  (let [io (set (keep (fn [[id b]] (when (#{"adc~" "dac~"} (box-class (:text b))) id)) (:boxes p)))]
    (if (empty? io)
      p
      (-> p (update :boxes (fn [bx] (into (sorted-map) (remove (fn [[id _]] (io id)) bx))))
          (update :lines (fn [ls] (vec (remove (fn [[a _ b _]] (or (io a) (io b))) ls))))))))

(reset! eng/line-resolver (fn [b] (let [r (resolve-ref b)] (when-let [p (:patch r)] (quiet p)))))

(defn ref-badge
  "What a `patch @name` box shows beside its name: ↻ following its line, ⌖ and the moment it is pinned to,
   ▸ and the moment a timeline holds it at while it plays, ⚠ when something is wrong."
  [b & [id]]
  (let [r (resolve-ref b)]
    (cond (:error r) "⚠"
          (or (ref-warning b id)) "⚠"
          (:timeline r) (str "▸" (nodes-depth (line-nodes (:line r)) (:pos r)))
          (:pinned r) (str "⌖" (nodes-depth (line-nodes (:line r)) (:pos r)))
          :else "↻")))

(defn ref-warning
  "Why a `patch @name` box may not do what it seems, or nil. Given its id, also what comes out of it: a tree that is
   not valid (mt/errors) at one of its outlets (#650)."
  [b & [id]]
  (let [r (resolve-ref b) cls (frequencies (map (comp klass :text) (vals (:boxes (:patch r)))))
        bad-out (when (and id (:patch r))
                  (first (keep-indexed (fn [k x] (when-let [e (seq (get-in @eng/rt [:states (keyword (str (name (fid id)) "." (name x))) :errors]))]
                                                   (str "what comes out of its outlet " k " is not a valid tree (it goes out all the same): " (first e))))
                                       (:outlets (comp/patch-ports (:patch r))))))]
    (cond (:error r) (:error r)
          bad-out bad-out
          (and (cls "dac~") (not (cls "outlet~")))
          (str (line-name (:line r)) " has dac~ but no outlet~: nothing comes out here (its dac~ plays only when the line plays alone)")
          (and (cls "adc~") (not (cls "inlet~")))
          (str (line-name (:line r)) " has adc~ but no inlet~: no sound goes in (its adc~ listens only when the line plays alone)")
          :else nil)))

(defn grove-out
  "The tree that came out of a box last, to be kept as it is: out of a grove @ (or any patch @name, at its first outlet),
   out of an outlet box inside one, or what a score or roll camera shows; nil when none has come yet."
  [id]
  (let [b (get-in (current) [:boxes id])]
    (cond
      (nil? b) nil
      (line-ref? b) (when-let [o (first (:outlets (comp/patch-ports (:patch (resolve-ref b)))))]
                      (get-in @eng/rt [:states (keyword (str (name (fid id)) "." (name o))) :tree]))
      (= "outlet" (klass (:text b))) (get-in @eng/rt [:states (fid id) :tree])
      :else (live-tree id))))

(defn bake!
  "Fixes the tree that comes out of a grove @ (or of an outlet inside one, or that a camera shows) as a new tree box
   beside it, in one event (#650, a grove @'s workshop): the tree as it is now, its own from then on; changing the
   sources no longer changes it. Returns its id."
  [id]
  (let [b (need-box id)
        t (or (grove-out id) (fail (str id " has no tree coming out of it yet: send it one first")))
        ;; data alone: without what the views remember of where each note came from
        t (mt/read-tree (pr-str t))
        _ (when-let [ps (seq (mt/errors t))] (fail (str "What comes out of " id " is not a valid tree, so it is not kept: " (first ps))))
        nid (next-id)
        [w h] (box-dims id b)
        [x y] (if (line-ref? b) [(:x b) (+ (:y b) h 40)] [(+ (:x b) w 30) (:y b)])]
    (dispatch-all! [[:box nid "tree" (js/Math.round x) (js/Math.round y)] [:in nid [:edit [[:set [] t]]]]])
    nid))

(defn unfold!
  "Unfolds a fn box that is only a chain of transformations of trees into mt boxes, one below the other, wired
   as the fn was, in one event (#650: one transformation is a box, where it can be seen, dragged and warned
   about; ⌘Z folds it back). (unfold! :b4) → the ids of the new boxes."
  [id]
  (let [b (need-box id)
        _ (when-not (= "fn" (comp/klass (comp/strip-meta (:text b)))) (fail (str id " is not a fn box")))
        steps (or (cbox/unfold-steps (cbox/fn-source (:text b)))
                  (fail (str "fn " (name id) " is not a chain of mt transformations of one tree, so it stays a fn:"
                             " #(->> % (mt/transpose 2) mt/retrograde) unfolds")))
        n0 (js/parseInt (subs (name (next-id)) 1) 10)
        ids (mapv #(keyword (str "b" (+ n0 %))) (range (count steps)))
        x (js/Math.round (:x b)) y (js/Math.round (:y b))
        ls (:lines (current))
        ins (for [[a o bb i] ls :when (and (= bb id) (= i 0))] [a o])
        outs (for [[a o bb i] ls :when (and (= a id) (= o 0))] [bb i])]
    (dispatch-all!
     (concat [[:delete id]]
             (map-indexed (fn [k t] [:box (ids k) t x (+ y (* 40 k))]) steps)
             (map (fn [[p q]] [:connect p 0 q 0]) (partition 2 1 ids))
             (map (fn [[a o]] [:connect a o (first ids) 0]) ins)
             (map (fn [[bb i]] [:connect (peek ids) 0 bb i]) outs)))
    ids))

(defn need-ref [id]
  (let [b (or (get-in (current) [:boxes id]) (fail (str "There is no box " id)))]
    (when-not (line-ref? b) (fail (str id " is not a patch @name box")))
    b))

(defn pin-ref
  "(pin-ref :b3): the line box :b3 uses stays at the point it reads now. (pin-ref :b3 [node n]) at that one."
  ([id] (pin-ref id nil))
  ([id pos]
   (let [b (need-ref id)
         pos (or pos (:pos (resolve-ref b)) (fail (str (eng/line-ref b) " has no history yet: nothing to pin")))]
     (dispatch! [:pin id (vec pos)])
     pos)))

(defn follow-ref
  "(follow-ref :b3): the box follows its line again (its newest point)."
  [id]
  (need-ref id)
  (dispatch! [:pin id nil])
  :follows)

;; S and M (#650): a lab~ @name box is a channel of a mixer. Muted, what comes out of its outlet~ boxes is silent
;; (a ramp of 10 ms, no node made or compiled again) while inside it goes on sounding, in time; muted is kept in
;; the work. Only lab~ @ boxes have S: grove @ and patch @ do not.
;; M also mutes a wire into a dac~ (#545), the other way of reaching the output: (mute [:b2 0 :b3 0]). One rule: M
;; silences what reaches dac~, a channel or a wire. A wire sounds only if neither its own M nor its lab~'s is on; S
;; does not lift the M of a wire. Kept in the work, on the dac~ (00-work).

(defn wire-target
  "The wire [a o b i] of the patch on screen that (mute [a o b i]) names, checked: a box into a dac~."
  [l]
  (let [p (current) [a o b i] l]
    (when-not (and (= 4 (count l)) (keyword? a) (int? o) (keyword? b) (int? i))
      (fail "Which wire? (mute [:b2 0 :b3 0]): the box and outlet it leaves, the dac~ and inlet it goes to."))
    (need-box a) (need-box b)
    (when-not (= "dac~" (klass (get-in p [:boxes (rid b) :text])))
      (fail (str b " is " (pr-str (get-in p [:boxes (rid b) :text])) ": M on a wire is for the wires into a dac~, where the sound goes out.")))
    [(rid a) o (rid b) i]))

(defn mute-targets
  "The lab~ @name boxes of the patch on screen that x names: a box (its id or its live name), or \"@name\" — every box
   using that line (a line is named by a string, as a timeline's tracks are: a keyword names a box)."
  [x]
  (let [p (current)
        ids (cond (and (string? x) (str/starts-with? x "@"))
                  (let [lid (or (line-by-ref (subs x 1)) (fail (str "There is no line called " (subs x 1) " in this work.")))]
                    (or (seq (for [[id b] (:boxes p) :when (and (line-ref? b) (= lid (line-by-ref (eng/line-ref b))))] id))
                        (fail (str "No box on screen uses " x "."))))
                  (keyword? x) (do (need-box x) [(rid x)])
                  :else (fail "Which lab~? (mute :b3) or (mute \"@synth\")"))]
    (doseq [id ids :let [b (get-in p [:boxes id])]]
      (when-not (= "lab~" (klass (:text b)))
        (fail (str id " is " (pr-str (:text b)) ": S and M belong to lab~ @name boxes (channels of sound), not to other boxes."))))
    (vec (sort ids))))

(defn mute
  "Mutes a lab~ @name box, as a channel of a mixer: (mute :b3), (mute :pad) by its live name, (mute \"@synth\") every
   box on screen that uses that line. What comes out of its outlet~ is silent; inside, it goes on sounding. Kept in
   the work. (unmute :b3) sounds again; the M on the box does the same. (mute [:b2 0 :b3 0]) mutes a wire into a
   dac~, as the M that shows on it does."
  [x]
  (if (vector? x)
    (let [l (wire-target x)] (when-not (wire-muted? (current) l) (dispatch! [:mute l true])) l)
    (let [ids (mute-targets x) todo (remove (fn [id] (:mute (get-in (current) [:boxes id]))) ids)]
      (when (seq todo) (dispatch! (if (next todo) [:batch (mapv (fn [id] [:mute id true]) todo)] [:mute (first todo) true])))
      (if (next ids) ids (first ids)))))

(defn unmute
  "A muted lab~ @name box sounds again: (unmute :b3), (unmute \"@synth\"); a muted wire into a dac~, (unmute [:b2 0 :b3 0])."
  [x]
  (if (vector? x)
    (let [l (wire-target x)] (when (wire-muted? (current) l) (dispatch! [:mute l nil])) l)
    (let [ids (mute-targets x) todo (filter (fn [id] (:mute (get-in (current) [:boxes id]))) ids)]
      (when (seq todo) (dispatch! (if (next todo) [:batch (mapv (fn [id] [:mute id nil]) todo)] [:mute (first todo) nil])))
      (if (next ids) ids (first ids)))))

;; S (#650): a lab~ @name in solo is heard with what feeds it and what it goes to, and the other lab~ @ boxes go
;; silent (their outlet~, as M does); boxes that are not in a lab~ sound on. Solo is for listening: it is not kept in
;; the work, and it can be given with the engine playing or stopped. A box is known by its flat id in main (▶ always
;; plays main): a box seen on the tab of a line that main uses is every place main uses it.

(declare instances-in)

(defn main-patch "The main line's patch, on screen or not." []
  (if (= main-line (active-line)) (work-patch) (off-screen-patch main-line)))

(defn box-flat-ids
  "The flat ids, in main, of box id of the patch on screen: itself on main, or once for each place main uses the
   line on screen."
  [id]
  (let [id (rid id)]
    (if (= main-line (active-line))
      [(eng/flat-id (cmd-path) id)]
      (vec (for [p (instances-in (active-line) (main-patch) [] 0)] (eng/flat-id (into p (cmd-path)) id))))))

(defn in-solo? "Is box id (of the patch on screen) in solo?" [id] (boolean (some @eng/solo (box-flat-ids id))))

(defn solo-silenced?
  "Is the lab~ @name box id on screen silent because others are in solo?"
  [id] (let [s @eng/solo fs (box-flat-ids id)] (boolean (and (seq s) (seq fs) (not-any? #(eng/related-lab? % s) fs)))))

(defn solo-changed! [] (render-scene (current)) (render-lines!))

(defn solo
  "Puts lab~ @name boxes in solo (S): (solo :b3), (solo :b3 :b7), (solo \"@synth\") every box using that line. They are
   heard with what feeds them and what they go to; the other lab~ @ boxes go silent. Not kept in the work: for
   listening, with ▶ on or off. (unsolo) lets them all sound again, (unsolo :b3) takes one out. On a line's tab its S
   does the same for the box it was entered by."
  [& xs]
  (when (empty? xs) (fail "Which lab~? (solo :b3) or (solo \"@synth\")"))
  (let [ids (vec (distinct (mapcat mute-targets xs))) fs (mapcat box-flat-ids ids)]
    (when (empty? fs) (fail "That lab~ is not in main: what main does not use is heard with ▶ on its own tab, (play-line)."))
    (swap! eng/solo into fs)
    (solo-changed!)
    (if (next ids) ids (first ids))))

(defn unsolo
  "(unsolo): no lab~ is in solo any more, all sound. (unsolo :b3): that one leaves the solo."
  [& xs]
  (if (empty? xs)
    (reset! eng/solo #{})
    (let [fs (set (mapcat box-flat-ids (mapcat mute-targets xs)))] (swap! eng/solo (fn [s] (into #{} (remove fs) s)))))
  (solo-changed!)
  :all)

(defn line-entry-flat-id
  "The flat id, in main, of the box the line on screen was entered by from main (its trail of @names), or nil."
  []
  (let [t (live-trail)]
    (when (and (seq t) (= main-line (:lid (first t))) (= (active-line) (:to (peek t))))
      (let [path (vec (mapcat (fn [e] (conj (vec (:path e)) (:box e))) t))]
        (eng/flat-id (pop path) (peek path))))))

(defn line-box-at
  "The box at path (as instances-in gives it) of patch p."
  [p path]
  (loop [p p [id & more] path]
    (let [b (get-in p [:boxes id])]
      (cond (or (nil? b) (empty? more)) b
            (line-ref? b) (recur (:patch (resolve-ref b)) more)
            :else (recur (or (:data b) empty-patch) more)))))

(defn line-lab-uses
  "The flat ids of the lab~ @name boxes by which main uses line lid."
  [lid]
  (let [m (main-patch)]
    (vec (for [p (instances-in lid m [] 0) :when (= "lab~" (klass (:text (line-box-at m p))))]
           (eng/flat-id (pop p) (peek p))))))

(defn line-solo-ids
  "What the S on the tab of line lid puts in solo: the box it was entered by, or every lab~ by which main uses it."
  [lid]
  (let [uses (line-lab-uses lid) e (line-entry-flat-id)]
    (if (and e (some #{e} uses)) [e] uses)))

(defn toggle-line-solo!
  "The S on the tab of the line on screen."
  []
  (let [fs (line-solo-ids (active-line))]
    (when (empty? fs) (fail "Main does not use this line as a lab~: there is no S here."))
    (if (some @eng/solo fs) (swap! eng/solo (fn [s] (into #{} (remove (set fs)) s))) (swap! eng/solo into fs))
    (solo-changed!)
    (boolean (some @eng/solo fs))))

(declare need-switch)

(defn open-ref
  "(open-ref :b3): the line box :b3 uses, in its tab (at the point it is pinned to, if it is)."
  [id]
  (let [b (need-ref id) r (resolve-ref b)]
    (when (:error r) (fail (:error r)))
    (need-switch (:line r))
    (swap! ui assoc :follow nil)
    (when (:pinned r)
      (swap! world assoc :pos (:pos r) :auto false :prev-pos nil))
    (line-name (:line r))))

;; ───── going down and up the levels (#650, the gestures Llorenç chose) ─────
;; A click on the @name of a box, or ⌘/Ctrl+↓ on it, enters its line; Esc or ⌘/Ctrl+↑ goes back to where it was
;; entered from (the box selected), and the crumbs show the way. An embedded patch is entered as before (enter).

;; (trail and live-trail are in 02-patch-view.cljs, where the crumbs draw them)

(defn enter-line
  "(enter-line :b3): enters what box :b3 holds: the line of a `class @name` box (in its tab), or an embedded patch.
   Esc or (back-line) comes back."
  [id]
  (let [b (or (get-in (current) [:boxes id]) (fail (str "There is no box " id)))]
    (cond
      (line-ref? b) (let [from (active-line) path @view-path t (live-trail)]
                      (open-ref id)
                      (reset! trail (conj t {:lid from :line (line-name from) :path path :box id :to (active-line)}))
                      (render-crumbs!)
                      (line-name (active-line)))
      (embedded? b) (enter id)
      :else (fail (str id " holds nothing to enter")))))

(defn back-line
  "(back-line): goes up one level: out of an embedded patch, or back to the line a box's @name was entered from
   (that box selected). (back-line n): n levels."
  ([] (back-line 1))
  ([n]
   (loop [n n]
     (when (pos? n)
       (cond
         (seq @view-path) (up 1)
         (seq (live-trail)) (let [{:keys [lid path box]} (peek @trail)]
                              (swap! trail pop)
                              (need-switch lid)
                              (reset! view-path path)
                              (swap! ui assoc :sel [:box box] :nsel nil :follow nil)
                              (render-all!))
         :else nil)
       (recur (dec n))))
   (render-crumbs!)
   (line-name (active-line))))

;; ───── a line's tab while the line that plays uses it (decision 6, what you play there) ─────
;; When the line that plays uses the line on screen (following it, and the tab is at its newest point), the
;; tab shows that line where it plays: its first instance. What you play there goes to every instance.

(defn instances-in
  "Where line lid plays inside patch p, through embedded patches and the lines p uses: [path …]."
  [lid p path depth]
  (if (> depth 12)
    []
    (vec (mapcat (fn [[id b]]
                   (cond (line-ref? b)
                         (let [r (resolve-ref b)]
                           (cond (:error r) []
                                 (= lid (:line r)) (if (:pinned r) [] [(conj path id)])
                                 :else (instances-in lid (:patch r) (conj path id) (inc depth))))
                         (embedded? b) (instances-in lid (or (:data b) empty-patch) (conj path id) (inc depth))
                         :else []))
                 (:boxes p)))))

(defonce instances-cache (atom [nil nil nil nil]))

(defn view-instances
  "Where the line on screen plays inside the line that plays: [path …] (empty when it does not, or when its
   tab is not at its newest point, or in Perform)."
  []
  (if-not (and (playing-elsewhere?) (not @perf) (= (norm (:pos @world)) (newest-tip)))
    []
    (let [off (off-screen-patch (playing-line)) nodes (:nodes @hist) a (active-line)
          [k1 k2 k3 v] @instances-cache]
      (if (and (identical? k1 off) (identical? k2 nodes) (= k3 a))
        v
        (let [v (instances-in a off [] 0)] (reset! instances-cache [off nodes a v]) v)))))

;; ───── one line, when the work leaves: links and releases (decision 8) ─────
;; A link or a release carries one patch, not the lines of a work: every `patch @name` in it becomes an
;; embedded patch holding its line at the point it reads (its pin, the fronts given — those a snapshot kept —
;; or its newest point), quiet as it played there (without its adc~ and dac~), and so on inside it.

(defn inline-lines
  "Patch p with every `patch @name` (through embedded patches, and inside the lines it uses) made an embedded
   patch holding its line: at its pin, at (fronts line) when given, or as it reads now."
  ([p] (inline-lines p nil 0))
  ([p fronts] (inline-lines p fronts 0))
  ([p fronts depth]
   (if (> depth 16)
     p
     (update p :boxes
             (fn [bx]
               (into (empty bx)
                     (for [[id b] bx]
                       [id (cond
                             (line-ref? b)
                             (let [lid (line-by-ref (eng/line-ref b))
                                   pos (when lid (or (:pin b) (get fronts lid) (ref-pos b lid)))
                                   inner (if pos (line-patch-at lid pos) empty-patch)]
                               (-> b (dissoc :pin)
                                   (assoc :text (str "patch " (eng/line-ref b))
                                          :data (quiet (inline-lines inner fronts (inc depth))))))
                             (embedded? b) (update b :data (fn [d] (when d (inline-lines d fronts (inc depth)))))
                             :else b)])))))))

;; ───── from a box to a line and back (decision 2) ─────

(declare check-line-name)

(defn inline-ref
  "(inline-ref :b3): the line box :b3 uses becomes a copy inside the box (an embedded patch), as it plays now:
   detached from the line, which stays as it is."
  [id]
  (let [b (need-ref id) r (resolve-ref b)]
    (when (:error r) (fail (:error r)))
    (dispatch! [:batch [[:text id (str "patch " (eng/line-ref b))] [:pin id nil]
                        [:data id (quiet (inline-lines (:patch r)))]]])
    id))

(defn events-inside
  "The events that reached the inside of box id (in the patch at path) along ev: [:in :b2 [:in :b5 e]] for
   path [:b2] and id :b5 gives e, through batches."
  [path id ev]
  (letfn [(walk [path ev]
            (cond (not (vector? ev)) []
                  (= :batch (first ev)) (mapcat (fn [e] (walk path e)) (second ev))
                  (seq path) (if (and (= :in (first ev)) (= (first path) (second ev))) (walk (rest path) (nth ev 2 nil)) [])
                  :else [ev]))]
    (walk path ev)))

(defn box-history
  "The history box id had inside it (in the patch at path of the line on screen), from the root to here: the
   events it received, from the last time it was made (or loaded)."
  [path id]
  (let [evs (mapcat (fn [g] (seg-events g 0)) (segments (norm (:pos @world))))]
    (reduce (fn [acc ev]
              (reduce (fn [acc e]
                        (let [[op a x] e]
                          (case op
                            (:box :delete) (if (= a id) [] acc)
                            :data (if (= a id) (if (map? x) [[:load x]] []) acc)
                            :in (if (= a id) (conj acc x) acc)
                            :load (if-let [d (get-in a [:boxes id :data])] [[:load d]] [])
                            :clear []
                            acc)))
                      acc (events-inside path id ev)))
            [] evs)))

(defn write-line-node!
  "A first segment for line lid (not on screen): events evs, saved as any other."
  [lid evs]
  (let [id (new-id)
        n {:id id :parent nil :at 0 :author (my-author) :session session-id :t (work-now) :merge nil
           :events (vec evs) :meta (vec (repeat (count evs) (tx-meta))) :line lid}]
    (swap! hist assoc-in [:other lid id] n)
    (when (and (persist?) (not (str/starts-with? id "local-")))
      (let [path (str (hist-path) "/" id) body (node->js n)]
        (enqueue! path (fn [] (.set (.doc @dbref path) body)))))
    id))

(defn extract-line
  "(extract-line :b3 \"filters\"): the embedded patch :b3 becomes a new line, with the history it had inside the
   box, and the box uses it (patch @filters, following it)."
  [id nm]
  (when (or @perf @scratch) (fail "Not now: lines change outside Perform or the scratch patch."))
  (let [b (or (get-in (current) [:boxes id]) (fail (str "There is no box " id)))]
    (when-not (embedded? b) (fail (str id " is not an embedded patch")))
    (let [nm (check-line-name nm nil)
          evs (box-history (cmd-path) id)
          evs (if (and (empty? evs) (seq (:boxes (:data b)))) [[:load (:data b)]] evs)
          lid (new-line-id)]
      (save-line! lid {:name nm :created (js/Date.now) :archived false})
      (when (seq evs) (write-line-node! lid evs))
      (dispatch! [:batch [[:text id (str "patch @" (ref-slug nm))] [:data id nil]]])
      nm)))

;; ───── one rule for every box written with @name: patch @, lab~ @, grove @ (#117) ─────
;; A box written `class @name` uses the line called name, and makes it when there is none: the line begins with the
;; template of the class (kairotic.components/at-ref, its :line), and a box that was of that class takes what it held
;; into it, with its history (an embedded patch its patch, a tree its tree), as extract-line does. Its double click
;; opens the line, in its tab; outside, it shows only the boxes presented inside it.

(defn takes-box?
  "Does a new line of class k take what box b held (its content and history)? When b was of class k, or of a class
   the line takes in (:takes of its :line: lab~ @ takes a faust~), and did not use a line already."
  [k b]
  (boolean (and b (not (line-ref? b))
                (let [bk (klass (:text b))] (or (= k bk) (contains? (:takes (:line (comp/lookup k))) bk))))))

(defn ref-line-events
  "The events a new line for box b (nil for a new box) written as text t begins with: the template of t's class (a
   patch, or a function of b that gives it: faust~ @ makes its ports from b's code), and
   what b held before, with its history, when b was of that class (and did not use a line already)."
  [path id b t]
  (let [k (klass t) {:keys [template holds]} (:line (comp/lookup k))
        own? (takes-box? k b)
        held (when own?
               (let [evs (box-history path id)]
                 (if (and (empty? evs) (map? (:data b))) [[:load (:data b)]] evs)))]
    (vec (concat (when template [[:load (if (fn? template) (template b) template)]])
                 (if holds (map (fn [e] [:in holds e]) held) held)))))

(defn make-ref-line!
  "Before box id (nil: a box about to be made) takes text t: when t is `class @name` and the work has no line called
   name, the line is made (ref-line-events). True when the box's content went into it (the box then lets it go)."
  [id t]
  (when-let [r (comp/at-ref t)]
    (when-not (line-by-ref r)
      (let [b (when id (get-in (current) [:boxes id]))
            nm (check-line-name r nil)
            evs (ref-line-events (cmd-path) id b t)
            lid (new-line-id)]
        (save-line! lid {:name nm :created (js/Date.now) :archived false})
        (when (seq evs) (write-line-node! lid evs))
        (boolean (and b (some? (:data b)) (takes-box? (klass t) b)))))))

;; ───────────────────────── encapsulating: boxes into a line of their own ─────────────────────────
;; (encapsulate "melody"): the boxes selected leave the line on screen for a new line, used there by one box. Its
;; class follows what the boxes are (lines nest within one domain): music (trees and what transforms or shows them)
;; goes into a `grove @`, sound into a `lab~ @`, the rest or a mix into a `patch @`. The wires that crossed the edge
;; become the line's inlets and outlets (inlet~/outlet~ for sound), in the same order left to right. adc~ and dac~
;; stay where they are: they live in main.

(def music-box-classes "Classes that hold, transform or show music (a tree): what a grove @ is for."
  #{"tree" "score" "roll" "mt" "grove"})
(def neutral-box-classes "Classes that only send orders or numbers: they go with either domain."
  #{"msg" "buttons" "bang" "number" "loadbang" "comment"})

(defn encapsulate-class
  "Which box boxes ids of patch p go into: \"grove\" (music), \"lab~\" (sound) or \"patch\" (the rest, or a mix)."
  [p ids]
  (let [kinds (set (for [id ids :let [k (klass (get-in p [:boxes id :text]))] :when (not (neutral-box-classes k))]
                     (cond (music-box-classes k) :music
                           (= "lab~" k) :signal
                           (eng/audio? p id) :signal
                           :else :other)))]
    (cond (= kinds #{:music}) "grove"
          (= kinds #{:signal}) "lab~"
          :else "patch")))

(defn encapsulate-plan
  "What encapsulating boxes ids of patch p as line r (its @name) writes: {:cls :inner patch :outer events :id the box}."
  [p ids r]
  (let [ids (set (remove (fn [id] (#{"adc~" "dac~"} (klass (get-in p [:boxes id :text])))) ids))
        _ (when (empty? ids) (fail "Select the boxes to encapsulate (adc~ and dac~ stay where they are)."))
        cls (encapsulate-class p ids)
        bs (select-keys (:boxes p) ids)
        x0 (reduce min (map (fn [[_ b]] (or (:x b) 0)) bs))
        y0 (reduce min (map (fn [[_ b]] (or (:y b) 0)) bs))
        n (atom (reduce max 0 (keep (fn [k] (when-let [m (re-matches #"b(\d+)" (name k))] (js/parseInt (second m) 10))) (keys bs))))
        fresh (fn [] (keyword (str "b" (swap! n inc))))
        sig? (fn [a b] (and (eng/audio? p a) (eng/audio? p b)))
        ls (:lines p)
        inner-ls (filterv (fn [[a _ b _]] (and (ids a) (ids b))) ls)
        ;; one inlet for each outside outlet that feeds in, one outlet for each inside outlet that feeds out; left
        ;; to right as the boxes they reach (or leave) are
        ins (->> ls (filter (fn [[a _ b _]] (and (not (ids a)) (ids b))))
                 (group-by (fn [[a o _ _]] [a o]))
                 (sort-by (fn [[_ [[_ _ b _]]]] [(or (get-in p [:boxes b :x]) 0) (name b)])))
        outs (->> ls (filter (fn [[a _ b _]] (and (ids a) (not (ids b)))))
                  (group-by (fn [[a o _ _]] [a o]))
                  (sort-by (fn [[[a _] _]] [(or (get-in p [:boxes a :x]) 0) (name a)])))
        in-ports (vec (map-indexed (fn [k [[a o] wires]] {:id (fresh) :k k :from [a o] :wires wires :sig (sig? a (nth (first wires) 2))}) ins))
        out-ports (vec (map-indexed (fn [k [[a o] wires]] {:id (fresh) :k k :from [a o] :wires wires :sig (sig? a (nth (first wires) 2))}) outs))
        y1 (reduce max 0 (map (fn [[_ b]] (+ (or (:y b) 0) 60)) bs))
        inner {:boxes (into (into {} (for [[id b] bs] [id (assoc b :x (+ 40 (- (or (:x b) 0) x0)) :y (+ 80 (- (or (:y b) 0) y0)))]))
                            (concat (for [{:keys [id k sig]} in-ports] [id {:text (if sig "inlet~" "inlet") :x (+ 40 (* 110 k)) :y 20}])
                                    (for [{:keys [id k sig]} out-ports] [id {:text (if sig "outlet~" "outlet") :x (+ 40 (* 110 k)) :y (+ 80 (- y1 y0) 40)}])))
               :lines (vec (concat inner-ls
                                   (for [{:keys [id wires]} in-ports [_ _ b i] wires] [id 0 b i])
                                   (for [{:keys [id from]} out-ports] [(first from) (second from) id 0])))}
        bid (next-id)
        text (str cls " @" r)
        outer (vec (concat [[:delete-many (vec (sort ids))]]
                           [[:box bid text x0 y0]]
                           (for [{:keys [k from]} in-ports] [:connect (first from) (second from) bid k])
                           (for [{:keys [k wires]} out-ports [_ _ b i] wires] [:connect bid k b i])))]
    {:cls cls :inner inner :outer outer :id bid}))

(declare need-line render-lines! free-ref)

(defn encapsulate
  "(encapsulate \"melody\"): the selected boxes go into a new line called so, used where they were by one
   `grove @melody` (music), `lab~ @melody` (sound) or `patch @melody` box, wired as they were: the wires that crossed
   become its inlets and outlets. (encapsulate) names it itself; (encapsulate \"melody\" [:b3 :b4]) takes those boxes.
   One event in this line; the new line begins with the boxes. adc~ and dac~ stay out (they live in main)."
  ([] (encapsulate nil))
  ([nm] (encapsulate nm (sel-ids)))
  ([nm ids]
   (when-not (:kind @work) (fail "Open or create a work first."))
   (when (or @perf @scratch) (fail "Not now: lines change outside Perform or the scratch patch."))
   (when (seq @view-path) (fail "Encapsulate at the top of a line (Esc to come up)."))
   (let [p (current) ids (set ids)
         _ (doseq [id ids] (when-not (get-in p [:boxes id]) (fail (str "There is no box " id))))
         cls0 (encapsulate-class p ids)
         r (ref-slug (or nm (free-ref ({"grove" "grove" "lab~" "lab" "patch" "p"} cls0))))
         _ (when (line-by-ref r) (fail (str "There is already a line called " r ".")))
         {:keys [cls inner outer id]} (encapsulate-plan p ids r)
         t (str cls " @" r)
         _ (when-let [why (mixed-domains t (active-line))] (fail why))
         own (domain-of cls) below (domains-below inner)
         _ (when (and own (seq (disj below own)))
             (fail (str "These boxes hold a " (domain-words (first (disj below own))) ": they cannot go in a " (domain-words own) ".")))
         lid (new-line-id)]
     (save-line! lid {:name (check-line-name r nil) :created (js/Date.now) :archived false})
     (write-line-node! lid [[:load inner]])
     (dispatch! [:batch (vec (mapcat (fn [e] (if (= :delete-many (first e)) (map (fn [d] [:delete d]) (second e)) [e])) outer))])
     (swap! ui assoc :sel [:box id])
     (render-lines!)
     t)))

;; a line that changes changes what its users play: the engine's flat patch is made again
(add-watch hist ::refs (fn [_ _ o n] (when-not (and (identical? (:nodes o) (:nodes n)) (identical? (:other o) (:other n)))
                                      (reset! eng/flat-cache [nil nil]))))

;; ───────────────────────── the line on screen ─────────────────────────

(defonce line-scroll (atom {}))   ; line → [left top] of the patch when its tab was left (only in this tab)

(defn keep-line-scroll! "Remembers where the patch of line lid is scrolled to." [lid]
  (when-let [w ($ "canvas-wrap")] (swap! line-scroll assoc lid [(.-scrollLeft w) (.-scrollTop w)])))

(defn restore-line-scroll!
  "The patch of line lid where it was left; the first time, scrolled to its boxes (a line entered from far down
   another one looked empty: it kept that one's scroll)."
  [lid]
  (when-let [w ($ "canvas-wrap")]
    (let [[l t] (or (get @line-scroll lid)
                    (let [bs (:boxes (current))]
                      (if (seq bs)
                        (let [ps (map (fn [[id b]] (box-pos id b)) bs)]
                          (mapv (fn [k] (* (zoom-now) (max 0 (- (apply min (map k ps)) 20)))) [first second]))
                        [0 0])))]
      (set! (.-scrollLeft w) l)
      (set! (.-scrollTop w) t))))

(defn switch-line!
  "Puts line lid on screen: its segments become the history, at the point its tab was left (or its newest).
   The engine goes on playing the line where ▶ was pressed (decision 6): the boxes of the one on screen are
   known to it under the prefix of their line, so nothing of what they show or hold meets the other's. With
   the engine stopped, what the boxes showed is forgotten, as when another work opens. False when it cannot
   be now (in Perform or the scratch patch)."
  [lid]
  (cond
    (= lid (active-line)) true
    (or @perf @scratch) false
    :else
    (let [from (active-line) on? (eng/running?)]
      (keep-line-scroll! from)
      (swap! line-state (fn [st] (-> st (assoc-in [:pos from] (:pos @world)) (assoc :active lid))))
      (reset! world {:pos nil :auto true :prev-pos nil :jumped-at 0})
      (swap! hist (fn [h] (-> h
                              (assoc-in [:other from] (:nodes h))
                              (assoc :nodes (get-in h [:other lid] {}))
                              (update :other dissoc lid))))
      (reset! cache {})
      (when-not on? (reset-patch-state!))
      (reset! view-path [])
      (swap! ui merge nothing-chosen {:drag nil :wire nil :merge-pick false})
      (let [saved (get-in @line-state [:pos lid])]
        (swap! world assoc :pos (if (and saved (node (first saved))) saved (newest-tip))))
      ;; while the engine plays, the boxes now on screen come into its patch: they start empty here, not when
      ;; the trees are sent (30 ms later), so what they show from now on stays
      (when on? (forget-entering!))
      (publish-presence!)
      (transport-info!)
      (render-all!)
      (render-lines!)
      (restore-line-scroll! lid)
      ;; the official classes its boxes use and no definition of its own brings (one asked for while
      ;; another line was on screen waits for this one)
      (ensure-classes!)
      true)))

;; ───────────────────────── commands (what the tabs write in the REPL) ─────────────────────────

(defn check-line-name [nm except]
  (let [nm (str/trim (str nm))]
    (cond (str/blank? nm) (fail "A line needs a name.")
          (> (count nm) 40) (fail "A line's name: 40 characters at most.")
          (re-find #"[\n\r\"]" nm) (fail "A line's name: one line, without quotes.")
          (some (fn [l] (and (not= l except) (= nm (line-name l)))) (known-lines))
          (fail (str "There is already a line called " (pr-str nm) "."))
          :else nm)))

(defn need-line [nm]
  (or (line-by-name nm) (fail (str "There is no line called " (pr-str (str nm)) ". (work-lines) lists them."))))

(defn need-switch [lid]
  (when-not (switch-line! lid)
    (fail "Not now: lines change outside Perform or the scratch patch.")))

(defn go-line
  "(go-line \"sketch\"): puts the line called so on screen (its tab). (go-line) says which one is."
  ([] (line-name (active-line)))
  ([nm]
   (let [lid (need-line nm)]
     (need-switch lid)
     (swap! ui assoc :follow nil)
     (line-name lid))))

(defn new-line
  "(new-line \"sketch\"): a new line in this work, empty, with a history of its own; it goes on screen."
  [nm]
  (when-not (:kind @work) (fail "Open or create a work first."))
  (when (or @perf @scratch) (fail "Not now: lines change outside Perform or the scratch patch."))
  (let [nm (check-line-name nm nil) lid (new-line-id)]
    (save-line! lid {:name nm :created (js/Date.now) :archived false})
    (need-switch lid)
    (swap! ui assoc :follow nil)
    nm))

;; Everything that holds a patch is a line with a name (#650): a `patch` box written in the field gets one of its
;; own (@p1, @p2…), and a `class @name` box duplicated gets a copy of its line, with its history (@name-2…).

;; A lesson (a help patch or a tutorial) is a local work of its own: lines made in it live there, until it is closed,
;; opened as a work (lesson-own!) or added to the work open before it (lesson-add!).
(defn lines-change? "Can lines be made now (outside Perform or the scratch patch)?" []
  (and (:kind @work) (not (or @perf @scratch))))

(defn free-ref
  "The first name base+n (n from 1, or from 2 with a dash: \"p\" → p1, \"bass-\" → bass-2) no line has."
  [base]
  (let [dash? (str/ends-with? base "-")]
    (some (fn [n] (let [r (str base n)] (when-not (line-by-ref r) r))) (iterate inc (if dash? 2 1)))))

(defn auto-ref-text
  "The text a box written as t takes: a bare `patch` becomes `patch @pN`, an embedded patch with a line of its own;
   a bare `lab~` becomes `lab~ @labN`, a bare `grove` `grove @groveN`."
  [t]
  (let [t' (str/trim (str t))]
    (cond (not (lines-change?)) t
          (= "patch" t') (str "patch @" (free-ref "p"))
          (= "lab~" t') (str "lab~ @" (free-ref "lab"))
          (= "grove" t') (str "grove @" (free-ref "grove"))
          :else t)))

(defn line-events
  "The events of line lid from its beginning to point pos, in order."
  [lid pos]
  (let [nodes (line-nodes lid)]
    (loop [[nid idx] pos acc () guard 0]
      (let [n (get nodes nid)]
        (if (or (nil? n) (> guard 512))
          (vec (apply concat acc))
          (let [acc (cons (take idx (:events n)) acc)]
            (if (and (:parent n) (get nodes (:parent n)))
              (recur [(:parent n) (:at n)] acc (inc guard))
              (vec (apply concat acc)))))))))

(defn copy-ref-text!
  "For a duplicate of `class @name` box b: a new line, a copy of the one b uses (its history up to the point b
   reads), and the text that uses it (@name-2…). Without a line, or when lines cannot change, b's own text."
  [b]
  (let [t (:text b) r (comp/at-ref t) lid (when r (line-by-ref r))]
    (if (and lid (lines-change?))
      (let [base (str (str/replace r #"-\d+$" "") "-")
            nr (free-ref base)
            nm (check-line-name nr nil)
            evs (if-let [pos (ref-pos b lid)] (line-events lid pos) [])
            nlid (new-line-id)]
        (save-line! nlid {:name nm :created (js/Date.now) :archived false})
        (when (seq evs) (write-line-node! nlid evs))
        (str/replace t (str "@" r) (str "@" nr)))
      t)))

(defn name-embedded!
  "(name-embedded!): every embedded patch of the work, in every line, becomes a line of its own (@p1, @p2…) with
   the history it had inside its box, as extract-line does; the patches inside those, in turn. Done once, when a
   work from before (the Archive) is brought into the new base, so that one rule holds (#650). Returns how many."
  []
  (when-not (lines-change?) (fail "Not now: lines change outside Perform or the scratch patch."))
  (let [start (active-line)
        n (loop [todo (vec (known-lines)) seen #{} n 0 guard 0]
            (let [lid (first todo)]
              (if (or (nil? lid) (> guard 256))
                n
                (if (seen lid)
                  (recur (subvec todo 1) seen n (inc guard))
                  (do (need-switch lid)
                      (reset! view-path [])
                      (let [ids (sort-by box-num (for [[id b] (:boxes (current)) :when (embedded? b)] id))
                            made (vec (for [id ids] (line-by-name (extract-line id (free-ref "p")))))]
                        (recur (into (subvec todo 1) made) (conj seen lid) (+ n (count ids)) (inc guard))))))))]
    (need-switch start)
    (reset! view-path [])
    n))

(defn rename-line
  "(rename-line \"intro\"): another name for the line on screen. (rename-line \"old\" \"new\") for any line."
  ([nm] (rename-line (line-name (active-line)) nm))
  ([old nm]
   (let [lid (need-line old) nm (check-line-name nm lid) was (line-name lid)]
     ;; the old name stays as an alias: boxes of other lines (and older points) that say patch @old still find it
     (save-line! lid {:name nm :created (or (:created (line-entry lid)) (if (= lid main-line) 0 (js/Date.now)))
                      :aliases (vec (distinct (remove #{nm} (conj (vec (:aliases (line-entry lid))) was))))})
     ;; the boxes of the line on screen that use it say the new name
     (when-not (or @perf @scratch)
       (let [evs (for [[path id b] (refs-in (work-patch)) :when (= lid (line-by-ref (eng/line-ref b)))]
                   (wrap-in path [:text id (str/join " " (into [(klass (:text b)) (str "@" (ref-slug nm))] (drop 2 (str/split (str/trim (:text b)) #"\s+"))))]))]
         (when (seq evs) (dispatch-root! [:batch (vec evs)]))))
     (render-lines!)
     nm)))

(defn archive-line
  "(archive-line \"sketch\"): hides a line's tab (it is kept, with its history: (restore-line \"sketch\")).
   The main line cannot be archived."
  ([] (archive-line (line-name (active-line))))
  ([nm]
   (let [lid (need-line nm)]
     (when (= lid main-line) (fail "The main line cannot be archived."))
     (when (= lid (active-line)) (need-switch main-line))
     (save-line! lid {:archived true})
     (render-lines!)
     (line-name lid))))

(defn restore-line
  "(restore-line \"sketch\"): its tab again, on screen."
  [nm]
  (let [lid (need-line nm)]
    (save-line! lid {:archived false})
    (need-switch lid)
    (line-name lid)))

(defn work-lines
  "The lines of this work: {:on \"main\" :lines [\"main\" \"sketch\" …] :archived […]}."
  []
  {:on (line-name (active-line)) :lines (mapv line-name (tab-lines)) :archived (mapv line-name (archived-lines))})

;; ───────────────────────── the tabs ─────────────────────────

(defonce line-edit (atom nil))   ; nil, :new, or the id of the line being renamed

(defn render-lines! []
  (let [el ($ "line-tabs")
        show? (and (:kind @work) (not embed-mode))]
    (set! (.-hidden el) (not show?))
    (when show?
      (let [ed @line-edit
            others (remove :same @peers)
            on-line (fn [l] (count (filter (fn [p] (= (or (:line p) main-line) l)) others)))
            busy? (boolean (or @perf @scratch))]
        (set! (.-innerHTML el)
              (str (apply str
                          (for [l (tab-lines) :let [sel? (= l (active-line)) n (on-line l)]]
                            (if (= ed l)
                              (str "<input id=\"line-name-in\" data-line=\"" (esc l) "\" value=\"" (esc (line-name l)) "\" aria-label=\"Name of the line\" spellcheck=\"false\" autocomplete=\"off\">")
                              (str "<button class=\"ltab\" role=\"tab\" data-line=\"" (esc l) "\" aria-selected=\"" sel? "\""
                                   (when (and busy? (not sel?)) " disabled")
                                   " title=\"" (if sel? "The line on screen · double-click to rename it" (str "Put the line " (esc (line-name l)) " on screen")) "\">"
                                   (when (= l main-line) "<span class=\"star\" title=\"the main line\">★</span>")
                                   (when (= l (playing-line)) "<span class=\"plays\" title=\"The engine plays this line (■ stops it; ▶ plays main, the ▶ on a line's own tab that line)\">▶</span>")
                                   (esc (line-name l))
                                   (when (pos? n) (str "<span class=\"who\" title=\"" n (if (= 1 n) " person" " people") " on this line\">●" (when (> n 1) n) "</span>"))
                                   ;; a line main uses as a lab~ @: its S (the same as its box's, #650); one main does not use:
                                   ;; its own ▶, the line heard on its own
                                   (when (and sel? (not= l main-line) (not busy?))
                                     (let [fs (line-solo-ids l)]
                                       (cond (seq fs) (str "<span class=\"ref-solo chip" (when (some @eng/solo fs) " on") "\" data-line-solo=\"1\" title=\""
                                                           (if (some @eng/solo fs) "In solo: the other lab~ are silent · click (unsolo)" "Solo: hear this lab~ apart from the other lab~ (not kept in the work)") "\">S</span>")
                                             (empty? (instances-in l (main-patch) [] 0))
                                             (str "<span class=\"x\" data-line-play=\"1\" title=\"Main does not use this line: hear it on its own, with its adc~ and dac~ (play-line)\">▶</span>"))))
                                   (when (and sel? (not= l main-line) (not busy?)) "<span class=\"x\" data-line-own=\"1\" title=\"Open this line as a work of its own, with its history and the lines it uses (it stays here too)\">↗</span>")
                                   (when (and sel? (not= l main-line) (not busy?)) "<span class=\"x\" data-line-archive=\"1\" title=\"Archive this line (it is kept, with its history)\">×</span>")
                                   "</button>"))))
                   (if (= ed :new)
                     "<input id=\"line-name-in\" placeholder=\"name of the new line\" aria-label=\"Name of the new line\" spellcheck=\"false\" autocomplete=\"off\">"
                     (str "<button class=\"ladd\" id=\"line-add\" title=\"A new line: an empty history of its own, in this work\" aria-label=\"New line\""
                          (when busy? " disabled") ">+</button>"))
                   (let [arch (archived-lines)]
                     (when (seq arch)
                       (str "<select id=\"line-restore\" aria-label=\"Archived lines\"><option value=\"\">archived (" (count arch) ")</option>"
                            (apply str (for [l arch] (str "<option value=\"" (esc l) "\">restore " (esc (line-name l)) "</option>")))
                            "</select>")))))
        (when ed (when-let [i ($ "line-name-in")] (.focus i) (.select i)))))))

(defn line-gesture! [code] (swap! line-edit (constantly nil)) (gesture! code))

(let [el ($ "line-tabs")]
  (.addEventListener el "click"
    (fn [e]
      (let [t (.-target e)]
        (cond
          (.closest t "[data-line-archive]")
          (line-gesture! "(archive-line)")
          (.closest t "[data-line-solo]")
          (line-gesture! "(toggle-line-solo!)")
          (.closest t "[data-line-play]")
          (line-gesture! "(play-line)")
          (.closest t "[data-line-own]")
          (line-gesture! "(open-line-as-work)")
          (.closest t "#line-add")
          (do (reset! line-edit :new) (render-lines!))
          :else
          (when-let [b (.closest t "button.ltab")]
            (let [lid (.getAttribute b "data-line")]
              (when (not= lid (active-line)) (line-gesture! (str "(go-line " (pr-str (line-name lid)) ")")))))))))
  (.addEventListener el "dblclick"
    (fn [e]
      (when-let [b (.closest (.-target e) "button.ltab")]
        (let [lid (.getAttribute b "data-line")]
          (when (= lid (active-line)) (reset! line-edit lid) (render-lines!))))))
  (.addEventListener el "change"
    (fn [e]
      (when (= "line-restore" (.. e -target -id))
        (let [lid (.. e -target -value)]
          (when (seq lid) (line-gesture! (str "(restore-line " (pr-str (line-name lid)) ")")))))))
  (.addEventListener el "keydown"
    (fn [e]
      (when (= "line-name-in" (.. e -target -id))
        (let [k (.-key e) v (str/trim (.. e -target -value)) ed @line-edit]
          (cond
            (= k "Escape") (do (reset! line-edit nil) (render-lines!))
            (= k "Enter") (do (.preventDefault e)
                              (cond (str/blank? v) (do (reset! line-edit nil) (render-lines!))
                                    (= ed :new) (line-gesture! (str "(new-line " (pr-str v) ")"))
                                    (= v (line-name ed)) (do (reset! line-edit nil) (render-lines!))
                                    :else (line-gesture! (str "(rename-line " (pr-str (line-name ed)) " " (pr-str v) ")"))))
            :else nil)))))
  (.addEventListener el "focusout"
    (fn [e]
      (when (and (= "line-name-in" (.. e -target -id)) @line-edit)
        (js/setTimeout (fn [] (when (and @line-edit (not= ($ "line-name-in") (.-activeElement js/document)))
                                (reset! line-edit nil) (render-lines!)))
                       150)))))

(add-watch eng/rt ::lines (fn [_ _ o n] (when (not= (:on o) (:on n)) (render-lines!))))
(add-watch line-state ::render (fn [_ _ o n] (when (not= o n) (render-lines!))))
(add-watch work ::lines (fn [_ _ o n] (when (not= (select-keys o [:kind :id]) (select-keys n [:kind :id])) (render-lines!))))
(add-watch peers ::lines (fn [_ _ _ _] (render-lines!)))
(add-watch perf ::lines (fn [_ _ o n] (when (not= (some? o) (some? n)) (render-lines!))))
(add-watch lesson ::lines (fn [_ _ _ _] (render-lines!)))
(add-watch hist ::lines (fn [_ _ o n] (when (not= (set (keys (:other o))) (set (keys (:other n)))) (render-lines!))))
(render-lines!)
