;; SPDX-License-Identifier: MPL-2.0
;; cac · composition assisted by computer, on a tree: operations that follow rules and look ahead (discussion #323)
;; Part of @kairotic/cac. Written against the Kairotic API (api/…).
;; mt's operations change a tree mechanically, and do not question it; cac's take a tree as what is given and add to
;; it, or question it, by the rules of a style — @kairotic/rules (discussion #353): its styles partimento-1 (one upper
;; voice), partimento-2 (two) and chorale-4 (three), Studies 51–62's kernel ported onto one engine:
;;   cac partimento   a bass in (a tree: its lowest voice, its notes' figures if it has them, :fig "6/5"), the voices
;;                    above it out — 2, 3 or 4 parts (the bass and 1, 2 or 3 upper voices), realized by the engine
;;                    (its soft rules) or any valid one, the realizations counted exactly
;;   cac inner        a tree of a melody and a bass in (its highest voice and its lowest), the alto and the tenor between
;;                    them out: several alternatives, the one the style recommends first, each with its why, chosen by
;;                    a press (its kernel, assets/inner.mjs, over the rules' fromOuter)
;;   cac cadence      a melody in, how the phrase may end: a row a type of cadence, each with its why; the one chosen out
;;                    as the bass's last notes, figured (assets/bass.mjs, over Study 89's engine)
;;   cac bass         a melody in (and the cadence, if the bass's last notes are written), whole figured basses: a row
;;                    each, from the origins of Study 89's step 2, with what each admits above it
;;   cac figuration   a tree of voices over a figured bass in, the notes between their principal ones out: levels 0 to 5 of
;;                    how much moves, who moves on each quarter, all of it to be fixed by hand (assets/figuration.mjs, over
;;                    Study 94's engine)
;;   cac prelude      a melody in, a chorale prelude in Bach's manner out, the melody plain above: its phrases, a close each, the
;;                    chords, the voices, the figures that lead them, what is late, each to be changed (assets/prelude.mjs, over
;;                    Study 97's engine)
;;   a continuo       where a style leaves the melody free (continuo-2): a keyboard's right hand under it, written by cac
;;                    partimento, offered by cac inner where no alto and tenor fit, read as such by cac judge
;;                    (assets/continuo.mjs)
;;   cac judge        a tree of voices in (the lowest the bass): where it breaks the rules, and why — and the chords
;;                    it makes
;; What an analysis finds is written on the tree as its analysis layer (:fig the chord over a bass note, :deg its
;; degree, :local the key it is read in, :why a rule broken there), which a tree box's code window shows or hides
;; (Analysis).
(let [origins ["npm:@kairotic/rules@0.48.0/dist/rules.mjs" "kairotic/packages/rules/rules.mjs"]
      canon-origins ["npm:@kairotic/rules@0.48.0/dist/canon.mjs" "kairotic/packages/rules/canon.mjs"]
      inner-origins ["npm:@kairotic/cac@0.33.0/dist/inner.mjs" "kairotic/packages/cac/inner.mjs"]
      continuo-origins ["npm:@kairotic/cac@0.33.0/dist/continuo.mjs" "kairotic/packages/cac/continuo.mjs"]
      figures-origins ["npm:@kairotic/cac@0.33.0/dist/figures.mjs" "kairotic/packages/cac/figures.mjs"]
      rests-origins ["npm:@kairotic/cac@0.33.0/dist/rests.mjs" "kairotic/packages/cac/rests.mjs"]
      aside-origins ["npm:@kairotic/cac@0.33.0/dist/aside.mjs" "kairotic/packages/cac/aside.mjs"]
      ;; how long the page may count, and search when it cannot (ms): past them the page would freeze (a long bass
      ;; without figures in four parts takes minutes to count), so the box gives up counting and finds a realization
      ;; by search, or says it found none in time
      count-ms 1500
      search-ms 2500
      names {2 ["soprano"] 3 ["soprano" "alto"] 4 ["soprano" "alto" "tenor"]}
      kernel-keys {2 ["top"] 3 ["top" "middle"] 4 ["soprano" "alto" "tenor"]}
      ;; a voice without the notes cac figuration added to it (their :figure says which figure they are): each principal
      ;; note lasts until the next, and keeps what it lasted itself (:own) and what was added after it (:after)
      principal (fn [ns]
                  (reduce (fn [out e]
                            (if-let [p (when (:figure e) (peek out))]
                              (conj (pop out) (assoc p :dur (- (+ (:t e) (:dur e)) (:t p)) :own (:own p (:dur p)) :after (conj (:after p []) e)))
                              (conj out e)))
                          [] ns))
      ;; the notes of each voice: its principal ones, in time order
      voices-of (fn [tree]
                  (let [es (filter #(= :note (:kind %)) (api/tree-events tree))]
                    (->> (group-by :voice es) vals (map #(principal (sort-by :t %)))
                         (sort-by (fn [ns] (/ (reduce + (map :pitch ns)) (count ns)))))))
      ;; the melody of voices (voices-of's): the one that says so by its name — a continuo's right hand may lie above
      ;; it —, else the highest
      melody-of (fn [vs] (or (first (filter #(= "melody" (:voice (first %))) (rest vs))) (last vs)))
      ;; the bass as the kernel takes it: a unit (the shortest note, or :unit beats), each note its units, strong on
      ;; the even units from the start
      bass-of (fn [ns unit]
                (let [u (if (and unit (pos? unit)) unit (apply min (map :dur ns)))]
                  {:u u
                   :notes (mapv (fn [e] (let [k (max 1 (js/Math.round (/ (:dur e) u)))]
                                          (merge {:midi (:pitch e) :name (:name e) :units k :fig (some-> (:fig e) str) :key (some-> (:local e) name)
                                                  :strong (mapv #(even? (js/Math.round (/ (+ (:t e) (* % u)) u))) (range k))
                                                  :t (:t e) :dur (:dur e)}
                                                 (select-keys e [:own :after]))))
                                ns)}))
      ;; the bass's silences: :rest, the beats it is silent before each note (from the tree's start before the first), and
      ;; :end-rest, those from its last note to the tree's end. The kernel does not see them (its units are the notes');
      ;; the tree written has them in every voice: where the bass rests, all rest
      gap-of (fn [from to u]
               (let [g (- to from) k (js/Math.round (/ g u))]
                 (cond (< g 1e-4) 0
                       (< (js/Math.abs (- g (* k u))) 1e-4) (* k u)
                       :else g)))
      ;; (rests are no events of a tree: a note put after it says where it ends)
      tree-end (fn [tree] (some #(when (:cac-end %) (:t %)) (api/tree-events [:seq {} tree [:note {:pitch 60 :dur 1 :cac-end true}]])))
      silences (fn [{:keys [u notes] :as bass} tree]
                 (let [ends (reductions max 0 (map #(+ (:t %) (:dur %)) notes))]
                   (assoc bass
                          :notes (mapv (fn [nt end] (assoc nt :rest (gap-of end (:t nt) u))) notes ends)
                          :end-rest (gap-of (last ends) (or (tree-end tree) 0) u))))
      ;; the note of a voice sounding at beat t
      at (fn [ns t] (some (fn [e] (when (and (<= (:t e) (+ t 1e-6)) (< (+ t 1e-6) (+ (:t e) (:dur e)))) e)) ns))
      ;; a voice as the bass's units (units-of's) hear it: its note where each starts, struck where it is not the one before's
      heard-at (fn [ns us]
                 (let [es (mapv #(at ns (:t %)) us)]
                   (mapv (fn [e before] (when e {:midi (:pitch e) :name (:name e) :struck (not= e before)})) es (cons nil es))))
      rest-of (fn [beats] (when (and beats (pos? beats)) [[:rest {:dur beats}]]))
      ;; each unit of the bass: when it starts (:t), how long it lasts (:dur, u — the last of its note, what is left of
      ;; it: the voices end with the bass's note also when that is no whole number of units) and the silence before it
      ;; (:rest)
      units-of (fn [{:keys [u] :as bass}]
                 (vec (mapcat (fn [{:keys [t dur units rest]}]
                                (map (fn [i] {:t (+ t (* i u)) :rest (if (zero? i) (or rest 0) 0)
                                              :dur (cond (= units 1) dur (= i (dec units)) (gap-of (* i u) dur u) :else u)})
                                     (range units)))
                              (:notes bass))))
      ;; a mode written after the key (cac partimento 3 A major, d dorian) is the key's: its words would else fill
      ;; the next word's place, the style
      mode-words #{"major" "minor" "ionian" "dorian" "phrygian" "lydian" "mixolydian" "aeolian" "locrian"}
      mode-word? (fn [x] (and (or (keyword? x) (string? x) (symbol? x)) (contains? mode-words (str/lower-case (name x)))))
      key-of (fn [st args tree] (or (some-> (get-in st [:over :key]) name)
                                    (when-let [k (some-> (:key args) name)]
                                      (if (mode-word? (:style args)) (str k " " (str/lower-case (name (:style args)))) k))
                                    (some-> (:key (api/tree-attrs tree)) str)))
      voices-n (fn [st args] (let [v (or (get-in st [:over :voices]) (:voices args) 4)] (if (#{2 3 4} v) v 4)))
      ;; the style: a name (:chorale-4, "partimento-2") or one written in EDN ({:style :my-chorale :extends
      ;; [:chorale-4 "1.0.0"] :between [[:seventh {:free true}]]}), from [:style …] or the box's words
      style-of (fn [st args] (let [x (or (get-in st [:over :style]) (when-not (mode-word? (:style args)) (:style args)))]
                               (cond (map? x) x (keyword? x) (name x) (string? x) x :else nil)))
      ;; the style a tree says it was written in (cac partimento and cac inner write it at its root): cac judge reads it
      ;; by those rules, unless a style is asked of the box
      tree-style (fn [tree] (let [x (:style (api/tree-attrs tree))] (cond (map? x) x (keyword? x) (name x) (and (string? x) (seq x)) x :else nil)))
      style-name (fn [ob] (when-let [s (.-style ob)] (str (.-style s) (when (.-version s) (str " " (.-version s))))))
      ;; chance: the box's own random numbers (Park–Miller), kept in its state
      rng (fn [seed] (let [s (atom (max 1 (mod seed 2147483647)))]
                       (fn [] (swap! s #(mod (* % 16807) 2147483647)) (/ (dec @s) 2147483646))))
      ;; a voice of the kernel's codes, one a unit, as notes: a note held over units is one note, and a silence of the
      ;; bass parts it in two
      line (fn [ob codes units]
             (loop [i 0 out []]
               (if (>= i (count codes))
                 out
                 (let [c (nth codes i)
                       j (loop [j (inc i)] (if (and (< j (count codes)) (= c (nth codes j)) (zero? (:rest (nth units j)))) (recur (inc j)) j))
                       ds (map :dur (subvec units i j))
                       dur (if (apply = ds) (* (first ds) (- j i)) (reduce + ds))]
                   (recur j (-> out (into (rest-of (:rest (nth units i)))) (conj [:note {:pitch (.spell ob c) :dur dur}])))))))
      ;; a bass's notes as the rules' tables read them (figures.mjs): the accidentals of its figures as a key that has the
      ;; chord, for the reading only — the tree keeps the figure and the key it was given
      as-read (fn [f m notes k] (.asRead f (clj->js notes) (or k (.guessKey m (clj->js (mapv :midi notes))))))
      signed? (fn [fig] (some? (re-find #"[♯♭♮#b]" (str fig))))
      ;; a key in the same words whoever writes it: "g", "G♯ minor" → "g major", "g# minor"
      key-words (fn [k] (when k (let [s (-> (if (string? k) k (str (.-tonic k) " " (.-mode k))) str/lower-case (str/replace "♯" "#") (str/replace "♭" "b"))]
                                  (if (str/includes? s " ") s (str s " major")))))
      ;; a note's degree in a key, by their letters (d in C minor: 2)
      degree-in (fn [nm k] (inc (mod (- (.indexOf "cdefgab" (str/lower-case (first nm))) (.indexOf "cdefgab" (str/lower-case (first k)))) 7)))
      ;; the bass written again, its notes carrying the analysis: the chord made over them, their degree, their key
      bass-line (fn [ob bass chords]
                  (let [units (.-units ob)]
                    (mapcat
                          (fn [i nt]
                            (let [t (first (keep-indexed (fn [k u] (when (= i (.-note u)) k)) units))
                                  u (aget units t)
                                  own (:key nt) read (.-key u) same (= (key-words read) (key-words own)) nm (or (:name nt) (api/midi-name (:midi nt))) fig (when chords (aget chords t))]
                              (conj (vec (rest-of (:rest nt)))
                               [:note (cond-> {:pitch nm :dur (:dur nt)
                                               ;; (read in another key than its own, for its chord's sake: its degree is its own key's)
                                               :deg (if same (inc (js/Math.round (.degAt ob t))) (degree-in nm (or own (.-tonic (.-key ob)))))}
                                       fig (assoc :fig (if (signed? (:fig nt)) (:fig nt) fig))
                                       own (assoc :local (if same (str (.-tonic read) " " (.-mode read)) own)))])))
                          (range) (:notes bass))))
      ;; how the voices are written on staves is not in the tree (discussion #380): the tree box's lens decides it — the
      ;; open score by default (a staff each, the tenor in the treble clef an octave down); [:staves 2] asks the box for
      ;; the closed score ([:lens :closed] after the tree), [:staves 4] for the open one
      lens-msg (fn [st] (case (or (get-in st [:over :staves]) (:staves st)) 2 [[0 [:lens :closed]]] 4 [[0 [:lens :open]]] []))
      ;; the realization as a tree: the upper voices, then the bass; at its root, the style it was written in (a name, or
      ;; the whole of one written in EDN)
      realization (fn [ob st bass R]
                    (let [n (.-voices ob) ks (kernel-keys n) units (units-of bass) end (rest-of (:end-rest bass))
                          chords (when (.-chords (.-P ob)) (.chords ob R))
                          k (.-key ob) style (or (:written-in st) (some-> (.-style ob) .-style))]
                      (into [:piece (cond-> {:key (str (.-tonic k) " " (.-mode k))} style (assoc :style style))]
                            (concat (map (fn [vn kk] (into [:voice {:name vn}] (concat (line ob (vec (aget R kk)) units) end)))
                                         (names n) ks)
                                    [(into [:voice {:name "bass"}] (concat (bass-line ob bass chords) end))]))))
      ;; cac inner: the melody written again as it was given, its rests and its syllables too; the alto, the tenor and the
      ;; bass as cac partimento writes them, and what it says of itself for the tree box that shows it as a ghost (:why)
      given-keys [:syl :wordpos :con :accent :qty :lend :lang :verses :fig :local]
      given-line (fn [ns u end]
                   (loop [ns ns t 0 out []]
                     (if-let [e (first ns)]
                       (recur (rest ns) (+ (:t e) (:dur e))
                              (-> out (into (rest-of (gap-of t (:t e) u)))
                                  (conj [:note (merge {:pitch (or (:name e) (api/midi-name (:pitch e))) :dur (:own e (:dur e))}
                                                      (select-keys e given-keys))])
                                  (into (map (fn [a] [:note {:pitch (or (:name a) (api/midi-name (:pitch a))) :dur (:dur a) :figure (:figure a)}]) (:after e)))))
                       (into out (rest-of (gap-of t end u))))))
      inner-tree (fn [ob st {:keys [R label why]}]
                   (let [t (realization ob st (:bass st) R)
                         sop (into [:voice {:name "soprano"}] (given-line (:melody st) (:u (:bass st)) (tree-end (:tree st))))]
                     (with-meta (assoc t 2 sop) {:why (str "cac inner: " label " (" why ")")})))
      ;; a continuo as a tree: the melody as it was given (if there is one), the right hand's two voices, the bass with the
      ;; figures it was asked (the melody may sound what the right hand leaves out); each warning's why on the note it is
      ;; about, as the analysis layer
      with-whys (fn [v us ws]
                  (loop [ns (drop 2 v) t 0 out (vec (take 2 v))]
                    (if-let [n (first ns)]
                      (let [end (+ t (:dur (second n)))
                            why (seq (distinct (keep (fn [w] (let [x (:t (nth us (:unit w)))] (when (and (<= (- t 1e-6) x) (< (+ x 1e-6) end)) (:why w)))) ws)))]
                        (recur (rest ns) end (conj out (if (and why (= :note (first n))) (assoc-in n [1 :why] (str/join "; " why)) n))))
                      out)))
      continuo-tree (fn [ob st R warnings]
                      (let [bass (:bass st) us (units-of bass) k (.-key ob) end (rest-of (:end-rest bass)) made (vec (.chords ob R))
                            asked (vec (mapcat (fn [nt] (repeat (:units nt) (:fig nt))) (:notes bass)))
                            mark (fn [v] (with-whys v us (filter #(= (:voice %) (:name (second v))) warnings)))]
                        (into [:piece {:key (str (.-tonic k) " " (.-mode k)) :style (or (:written-in st) (.-style (.-style ob)))}]
                              (concat (when (:melody st) [(mark (into [:voice {:name "melody"}] (given-line (:melody st) (:u bass) (tree-end (:tree st)))))])
                                      (map (fn [nm codes] (mark (into [:voice {:name nm}] (concat (line ob (vec codes) us) end))))
                                           ["right hand 1" "right hand 2"] [(.-top R) (.-middle R)])
                                      [(into [:voice {:name "bass"}] (concat (bass-line ob bass (clj->js (mapv #(if (or (nil? %1) (and (signed? %2) (not (signed? %1)))) %2 %1) asked made))) end))]))))
      ;; what it warns of, or says: [{:note (the bass's, from 1) :voice :rule :why}]; and how many, in words
      notes-of-units (fn [ob xs] (mapv (fn [x] (-> x (assoc :note (inc (.-note (aget (.-units ob) (:unit x)))) :unit (inc (:unit x))))) xs))
      ;; where voices rest, as cac judge says it: {"alto" [3 5]} (units from 1), and in words
      from-1 (fn [silent] (into (sorted-map) (map (fn [[v ts]] [(name v) (mapv inc ts)]) silent)))
      silences-said (fn [silent] (when (seq silent) (str " · " (str/join ", " (map (fn [[v ts]] (str (name v) " silent in " (count ts))) (sort-by (comp name key) silent))))))
      how-many (fn [n] (case n 0 "no warnings" 1 "1 warning" (str n " warnings")))
      ;; where nothing can go on, and why: d the kernel's dead end, for whoever wrote the bass (a person, or Claude)
      dead-words (fn [ob st d]
                   (when-let [nt (when d (get (:notes (:bass st)) (.-note d)))]
                     (str "nothing can go on at note " (inc (.-note d)) " (" (or (:name nt) (api/midi-name (:midi nt)))
                          (when-let [f (some-> (aget (.-units ob) (.-unit d)) .-chord)] (str ", " f)) ")"
                          (when-let [rs (seq (js->clj (.-reasons d)))]
                            (str ": " (str/join "; " (map #(if (string? %) % (first %)) (take 3 rs))))))))
      ;; cac inner's rows: one an alternative, and the last for any other valid one
      row-h 22 inner-rows 6 inner-top 70
      ;; a text in lines of at most n letters, m lines at most
      wrap (fn [x n m]
             (let [ls (reduce (fn [ls w] (let [l (peek ls)] (if (and l (<= (+ (count l) 1 (count w)) n)) (conj (pop ls) (str l " " w)) (conj ls w)))) [] (str/split x #" "))]
               (if (> (count ls) m) (conj (subvec ls 0 (dec m)) (str (nth ls (dec m)) " …")) ls)))
      inner? (fn [args] (= "inner" (some-> (:op args) name)))
      ;; a voice as a line of steps in a row: vs its MIDI notes, from lo to hi, w wide
      steps (fn [vs lo hi x y w opts]
              (let [dx (/ w (max 1 (count vs))) h (- row-h 8)
                    py (fn [m] (+ y 4 (* h (/ (- hi m) (max 1 (- hi lo))))))]
                [:path (merge {:points (vec (mapcat (fn [i m] [[(+ x (* i dx)) (py m)] [(+ x (* (inc i) dx)) (py m)]]) (range) vs))} opts)]))
      ;; ── what is pressed in the box is kept in its data, one step of the history: beside it, what it was chosen for (a
      ;; digest of the voices given and of what was asked by message), so that it is not applied to anything else. A choice
      ;; is kept by its id; a realization drawn by chance, by its seed, and only for the same words in the box ──
      digest (fn [x] (let [s (pr-str x) n (count s)]
                       (loop [i 0 h 2166136261]
                         (if (= i n) (.toString (unsigned-bit-shift-right h 0) 36) (recur (inc i) (js/Math.imul (bit-xor h (.charCodeAt s i)) 16777619))))))
      heard-as (fn [ns] (mapv (juxt :t :dur :pitch :fig :local) ns))
      chosen-for (fn [st tree text]
                   (let [given [(:key (api/tree-attrs tree)) (mapv heard-as (voices-of tree)) (vec (sort-by key (:over st)))]]
                     {:pick (digest [(:op st) given]) :draw (digest [(str/trim (str text)) given])}))
      ;; what the data keep of kind k, if it was chosen for what the box has now
      kept-of (fn [st data by k] (when (and (:of data) (= (:of data) (get-in st [:of by]))) (get data k)))
      place-of (fn [rows id] (first (keep-indexed (fn [i r] (when (= id (:id r)) i)) rows)))
      unit-of (fn [st args] (let [u (or (:unit st) (:unit args))] (if (and (number? u) (pos? u)) u 1)))
      ;; what the box would keep, as it is now (nil: nothing chosen)
      keeps (fn [{:keys [op of ob alts rows chosen made] :as st} args]
              (case op
                (:cadence :bass) (when-let [r (when chosen (get rows chosen))] {:of (:pick of) :choose (:id r)})
                :inner (cond (and (:continuo st) (:sent st)) {:of (:draw of) :continuo made}
                             (and ob chosen) (let [a (get alts chosen)] (if (:any a) {:of (:draw of) :any (:seed a)} {:of (:pick of) :choose (:id a)})))
                (:partimento :imitation) (when (and made (or ob (:continuo st))) {:of (:draw of) :draw made})
                :figuration (let [m (merge (select-keys st [:level :sharing :hold :manner :kind :motives :seed]) (into {} (filter (comp seq val)) (select-keys st [:fixed :frozen])))]
                              (when (seq m) (assoc m :written (:written st) :over (assoc (:was st) :unit (unit-of st args)))))
                :prelude (when (seq (:set st)) {:prelude (:set st) :written (:written st) :over (:was st)})
                nil))
      ;; ── what a tree given says and the engines do not read, put back in what is written from it (the times are the same):
      ;; its measures, its tempo, and the name of the voice that comes again, the melody or the bass (its language with it).
      ;; A continuo's melody goes on being called so: that is how it is known from the right hand above it
      as-given (fn [op tree out]
                 (let [vs (voices-of tree) named (fn [v] (let [nm (:voice (first v))] (when (and (string? nm) (not (re-matches #"v\d+-\d*" nm))) nm)))
                       again (cond-> {} (#{:cadence :bass :inner} op) (assoc "soprano" (named (melody-of vs)))
                                     (or (= :partimento op) (and (= :inner op) (next vs))) (assoc "bass" (named (first vs))))
                       taken (set (map #(:name (second %)) (drop 2 out)))
                       lang-of (fn [nm] (some #(when (and (vector? %) (map? (second %)) (= nm (:name (second %)))) (:lang (second %))) (tree-seq vector? seq tree)))
                       voice (fn [v] (let [nm (get again (:name (second v))) lang (when nm (lang-of nm))]
                                       (cond-> v (and nm (not (contains? taken nm))) (assoc-in [1 :name] nm) lang (assoc-in [1 :lang] lang))))
                       tempo (:tempo (api/tree-attrs tree))]
                   (with-meta (api/tree-in-bars (into [:piece (cond-> (second out) tempo (assoc :tempo tempo))] (map voice (drop 2 out))) (api/tree-bars tree)) (meta out))))
      ;; a voice as the tree names it, or by its part: "soprano" the highest, "bass" the lowest, where none is called so
      part (fn [names v] (cond (some #{v} names) v (empty? names) v (= v "soprano") (first names) (= v "bass") (last names) :else v))
      ;; ── cac cadence and cac bass: from a melody, how its phrase may end and the basses that lead there ──
      cadence-types [:authentic :authentic-6 :plagal :half :phrygian :deceptive]
      phrase-op? (fn [op] (contains? #{"cadence" "bass"} (some-> op name)))
      two-h 32 phrase-rows 6
      ;; the box's words after its operation, in any order: a cadence (cac bass half, cac bass any) and a key (cac bass G,
      ;; cac cadence d dorian)
      phrase-words (fn [args]
                     (let [ws (keep (fn [k] (let [x (get args k)] (when (or (keyword? x) (string? x) (symbol? x)) (name x)))) [:voices :key :temp :seed :unit :staves :style])
                           kinds (conj (set (map name cadence-types)) "any")]
                       {:cadence (some-> (first (filter kinds ws)) keyword)
                        :key (when-let [k (first (filter #(re-matches #"[A-Ga-g][#b♯♭]?" %) ws))]
                               (str k (when-let [m (first (filter mode-word? ws))] (str " " (str/lower-case m)))))}))
      ;; the beats of a tree's measures (its first :meter), nil without measures
      bar-of (fn [tree]
               (let [m (some (fn [n] (when (and (vector? n) (= :measure (first n)) (map? (second n))) (:meter (second n)))) (tree-seq vector? seq tree))
                     [n d] (cond (string? m) (map js/parseFloat (str/split m #"/")) (sequential? m) m)]
                 (when (and n d) (/ (* 4 n) d))))
      ;; the phrase of a tree as the kernel takes it: its melody a note a unit (a quarter, or :unit beats) from its first
      ;; note to the end of its last, what falls between them heard as passing, a silence as the note before it held;
      ;; strong on the first and the middle unit of a measure, or, without measures, on the even units
      phrase-of (fn [tree unit]
                  (let [vs (voices-of tree) melody (melody-of vs) low (when (next vs) (first vs)) u (if (and unit (pos? unit)) unit 1)
                        t0 (* u (js/Math.floor (/ (+ (:t (first melody)) 1e-6) u))) end (reduce max (map #(+ (:t %) (:dur %)) melody))
                        n (max 1 (js/Math.floor (/ (+ (- end t0) 1e-6) u))) ts (mapv #(+ t0 (* % u)) (range n))
                        heard (rest (reductions (fn [before t] (or (at melody t) before)) (first melody) ts)) bar (bar-of tree)
                        strong (fn [t] (if bar
                                         (let [x (mod (+ t 1e-6) bar)] (or (< x 1e-3) (and (>= bar (* 4 u)) (< (js/Math.abs (- x (/ bar 2))) 1e-3))))
                                         (even? (js/Math.round (/ t u)))))]
                    {:u u :t0 t0 :end end :melody melody :ts ts
                     :spec {:melody (mapv (fn [e] {:midi (:pitch e) :name (:name e)}) heard) :strong (mapv strong ts)}
                     :notes (when low (mapv (fn [t] (when-let [e (at low t)] (cond-> {:midi (:pitch e) :name (:name e)} (:fig e) (assoc :fig (str (:fig e)))))) ts))}))
      ;; the melody as it was given over a bass from unit i on, silent before: names and figures a unit, each unit's own
      ;; key where it has one; from unit h its last note is held to the melody's end. At the root, what the next box needs
      ;; to know: the key, whether it is a fragment, and the cadence
      phrase-tree (fn [st {:keys [names figs keys why]} i h cadence]
                    (let [{:keys [u ts end melody]} (:phrase st) n (count ts)
                          cells (for [j (range (count names)) :let [q (+ i j)] :when (<= q h)]
                                  [:note (cond-> {:pitch (nth names j) :dur (if (= q h) (gap-of (nth ts q) end u) u)}
                                           (nth figs j nil) (assoc :fig (nth figs j)) (nth keys j nil) (assoc :local (nth keys j)))])]
                      (with-meta [:piece {:key (:key st) :passage (:passage st) :cadence (update (select-keys cadence [:type :key :id]) :type keyword)}
                                  (into [:voice {:name "soprano"}] (given-line melody u (tree-end (:tree st))))
                                  (into [:voice {:name "bass"}] (concat (rest-of (when (< i n) (nth ts i))) cells (rest-of (gap-of end (max end (or (tree-end (:tree st)) 0)) u))))]
                        {:why why})))
      ;; what a cadence costs beside the one recommended, and in what most
      dearer (fn [a best]
               (if (= (:id a) (:id best))
                 "the least cost: the style recommends it"
                 (let [cost (fn [x rule] (or (some #(when (= rule (:rule %)) (:cost %)) (:claims x)) 0))
                       worst (when (seq (:claims a)) (apply max-key #(- (:cost %) (cost best (:rule %))) (:claims a)))]
                   (str "costs " (.toFixed (- (:cost a) (:cost best)) 1) " more than ★" (when (:why worst) (str ", most for: " (:why worst)))))))
      phrase-receive
      (fn [{:keys [inlet value state args text data]}]
        (let [st (assoc (or state {}) :op (keyword (name (:op args)))) cad? (= :cadence (:op st)) title (str "cac " (name (:op st)))
              over? (and (vector? value) (#{:cadence :passage :key :unit} (first value)))
              st (if over? (assoc-in st [:over (first value)] (second value)) st)
              words (phrase-words args)
              ;; the cadence asked for: [:cadence :half], [:cadence {:type :half :key "G major"}], or the box's word;
              ;; [:cadence nil] asks for none again
              want (let [x (if (contains? (:over st) :cadence) (get-in st [:over :cadence]) (:cadence words))]
                     (cond (map? x) (cond-> (update x :type #(some-> % name)) (:key x) (update :key name)) (= "any" (some-> x name)) {:any true} x {:type (name x)}))
              fail (fn [st why more] {:state (dissoc st :rows :chosen :waiting) :show {:main title :sub (str "✗ " why)} :out [[1 (merge {:count 0 :why why} more)]]})
              start (fn [st tree]
                      (if-let [melody (seq (voices-of tree))]
                        (let [root (api/tree-attrs tree) turn (inc (:turn st 0)) phrase (phrase-of tree (get-in st [:over :unit]))
                              passage (if-some [x (get-in st [:over :passage])] x (if-some [x (:passage root)] x true))
                              spec (assoc (:spec phrase) :key (or (some-> (get-in st [:over :key]) name) (:key words) (some-> (:key root) str)) :passage (boolean passage))
                              ;; (cac bass: the bass's last notes in the tree are the cadence, unless another is asked for)
                              want (cond want (if (and cad? (:any want)) nil want)
                                         (and (not cad?) (some some? (:notes phrase))) {:id (get-in root [:cadence :id]) :notes (:notes phrase)})]
                          {:state (assoc (dissoc st :rows :chosen :steps :told) :of (chosen-for st tree text) :tree tree :phrase phrase :spec spec :want want :turn turn :passage (boolean passage) :waiting true)
                           :show {:main title :sub (if cad? "listening to how it may end…" "looking for a cadence…")}
                           :effects [[:phrase {:turn turn :fresh true :ask (if cad? "cadences" "plan") :spec spec :args [want]}]]})
                        {:state st :show {:main title :sub "✗ a melody: no notes in the tree"}}))
              in-key (fn [st] (str (:key st) (when-let [m (:mode st)] (str " (it knows no " m ")"))))
              ;; the next bass asked for, when there is one
              asking (fn [st] (when-let [{:keys [want source]} (first (:steps st))]
                                [[:phrase {:turn (:turn st) :ask "bass" :spec (:spec st) :args [(assoc (or want {}) :not (mapv :id (:rows st))) source]}]]))
              ;; ★: of the cadences the cheapest; of the basses so far, the cheapest that takes an alto and a tenor
              star (fn [rows] (when (seq rows) (apply min-key :cost (or (seq (filter :chorale rows)) rows))))
              takes (fn [r] (str/join " · " (keep identity [(when (:chorale r) "chorale") (when (:continuo r) "continuo")])))
              told (fn [st r] (if cad? (dearer r (first (:rows st))) (str (:why r) (when-not (:chorale r) "; no alto and tenor fit, a continuo does"))))
              ;; the box's face: its rows, the one sent outlined, and what is still being looked for
              face (fn [st]
                     (let [{:keys [rows chosen steps out waiting]} st best (star rows) r (when chosen (nth rows chosen)) c (if cad? r (or (:cadence r) (:cadence st)))]
                       {:main (str title (when c (str " · " (:label c) " in " (:key c) (when (and (not cad?) (:recommended st)) " ★"))))
                        :sub (cond r (str (told st r)
                                          (when (:breaks c) (str " · ⚠ as written, " (:breaks c)))
                                          (when (:mode st) (str " · read as " (in-key st)))
                                          (when-let [o (when cad? (first out))] (str " · left out: " (:label o) " — " (:why o)))
                                          (when waiting " · more coming…"))
                                   waiting "writing basses…")
                        :chosen chosen
                        :rows (mapv (fn [x] (let [t0 (if cad? (:at x) 0)]
                                              {:two (if cad? (str (:key x) (when (pos? (:hold x)) " · its last chord held")) (str/join " " (map #(or % "–") (:figs x))))
                                               :label (str (when (= x best) "★ ") (if cad? (str (:label x) " · " (str/join " – " (:chords x))) (:label x))
                                                           (when (and (not cad?) (:any st)) (str " · " (get-in x [:cadence :label]))))
                                               :side (when (not= x best) (let [d (- (:cost x) (:cost best))] (str (if (neg? d) "−" "+") (.toFixed (js/Math.abs d) 1))))
                                               :side2 (when-not cad? (takes x))
                                               :line (:midis x) :from t0 :of (count (get-in st [:phrase :ts]))}))
                                    rows)}))
              ;; row i sent out: its tree, and the decision as docs/engines.md writes a trace
              offer (fn [st i by]
                      (let [st (assoc st :chosen i :by by) rows (:rows st) r (nth rows i) best (star rows) n (count (get-in st [:phrase :ts])) c (if cad? r (:cadence r)) why (told st r)
                            last-one (- n 1 (:hold c))
                            ;; (the last chord held: one note, where the bass keeps to it)
                            h (if (or cad? (let [xs (drop last-one (map vector (:midis r) (:figs r)))] (apply = xs))) last-one (dec n))]
                        {:state st :show (face st)
                         :out [[1 {:step (if cad? :cadence :bass) :place {:id "phrase" :label (if cad? "its cadence" "its bass")} :chosen (:id r) :by by :why why :remain (count rows)
                                   :cadence (select-keys c [:id :type :key :chords :breaks]) :key (:key st) :passage (:passage st)
                                   :alternatives (mapv (fn [x] (merge {:recommended (= x best) :why (told st x)}
                                                                      (select-keys x [:id :label :cost :claims :chords :names :figs :keys :chorale :continuo :source])
                                                                      (when-not cad? {:cadence (get-in x [:cadence :id])}))) rows)
                                   :refused (mapv #(select-keys % [:type :why]) (:out st)) :waiting (boolean (:waiting st))}]
                               [0 (phrase-tree st (assoc r :why (str title ": " (:label r) (when cad? (str ", " (str/join " – " (:chords r)))) " (" why ")")) (if cad? (:at r) 0) h c)]]}))
              ;; the row the data keep, or the first; while more are coming, a kept one is waited for
              settle (fn [st]
                       (let [id (kept-of st data :pick :choose) i (when id (place-of (:rows st) id))]
                         (cond i (offer st i :musician)
                               (and id (:waiting st)) (let [st (dissoc st :chosen)] {:state st :show (face st)})
                               :else (offer st 0 :engine))))
              arrived (fn [st {:keys [rows why out] :as v}]
                        (cond
                          cad? (let [st (assoc st :key (:key v) :mode (:mode v) :rows (vec rows) :out out :waiting false)]
                                 (if (seq rows) (settle st) (fail st why {:key (:key v) :refused (mapv #(select-keys % [:type :why]) out)})))
                          ;; the plan: which cadence, and what will be asked for
                          (contains? v :steps) (let [st (assoc st :key (:key v) :mode (:mode v) :cadence (:cadence v) :steps (vec (:steps v)) :rows [] :any (nil? (:cadence v)) :recommended (nil? (:want st)))]
                                                 {:state st :show (face st) :effects (asking st)})
                          (and why (nil? (:rows st))) (fail st why {:key (:key v)})
                          ;; the basses of one origin more: their rows after those there are; the first of all goes out
                          :else (let [st (-> st (update :rows into (map #(assoc % :cadence (:cadence v))) rows) (update :steps subvec 1))
                                      st (assoc st :waiting (boolean (seq (:steps st))))]
                                  (cond (and (nil? (:chosen st)) (seq (:rows st))) (assoc (settle st) :effects (asking st))
                                        (and (empty? (:rows st)) (not (:waiting st))) (fail st (str "no bass inside it takes an alto and a tenor, nor a continuo" (when-let [c (:cadence st)] (str " (" (:label c) " in " (:key c) ")"))) {:key (:key st)})
                                        :else {:state st :show (face st) :effects (asking st)}))))]
          (cond
            (= inlet :task) (cond (not= (:turn (:arg value)) (:turn st)) {:state st}
                                  (:error value) (fail st (:error value) nil)
                                  :else (arrived st (:value value)))
            ;; the data changed (⌘Z, a moment of the history): the row they keep now
            (= inlet :data) (if (and (seq (:rows st)) (not= value (keeps st args))) (settle st) {:state st})
            over? (if (:tree st) (start st (:tree st)) {:state st})
            (and (vector? value) (= :choose (first value)))
            (let [x (second value) i (if (number? x) x (first (keep-indexed (fn [i r] (when (or (= x (:id r)) (= (some-> x name) (:type r))) i)) (:rows st))))]
              (if (get (:rows st) i) (offer st i :musician) {:state st}))
            ;; (the same tree again — a line drawn makes the boxes before it send what they hold — asks for nothing new:
            ;; what was chosen stays)
            (and (api/tree? value) (= value (:tree st)) (or (:waiting st) (:rows st))) (if (:chosen st) (offer st (:chosen st) (:by st)) {:state st})
            (api/tree? value) (start st value)
            (and (#{:bang :engine :any} value) (seq (:rows st))) (offer st (mod (inc (or (:chosen st) -1)) (count (:rows st))) :engine)
            :else {:state st})))
      ;; ── cac figuration: the notes between the principal ones, in every voice (assets/figuration.mjs) ──
      figuration? (fn [args] (= "figuration" (some-> (:op args) name)))
      level-names ["the principal notes" "the 3rds filled" "as in the chorales" "some voice always moves" "two voices or more" "with sixteenths"]
      ;; the sharings of the movement: who moves (Study 94's)
      sharings [[:chorales "as in the chorales"] [:unbroken "never still"] [:in-turn "in turn"] [:in-pairs "in pairs"] [:inner "the inner voices"] [:melody "the melody ornamented"]]
      sharing-name (fn [k] (some (fn [[id nm]] (when (= id k) nm)) sharings))
      best-level 2
      ;; the other manner, the melody's own motives (Study 97's): how much of it, by name
      kinds [[:varied "varied, as in the Orgelbüchlein"] [:airy "airy, with beats of rest"] [:running "all in sixteenths"]]
      kind-name (fn [k] (some (fn [[id nm]] (when (= id k) nm)) kinds))
      motive? (fn [shown] (= :motive (:manner shown)))
      motive-rows 4   ; (and one for the countermotive, and one for the free links)
      after-of (fn [ks x] (nth ks (mod (inc (or (first (keep-indexed (fn [i k] (when (= k x) i)) ks)) 0)) (count ks))))
      ;; the box: the levels' rows, or a cell's figures in their place (six of them, and the way to more), then who moves
      ;; under the measures, a cell a unit
      grid-x 104 grid-w 262 fig-rows 7 fig-row-h 19 grid-y (+ inner-top (* 6 row-h) 16) cell-h 20 fig-h (+ grid-y (* 4 cell-h) 24)
      ;; a voice again, with its figures: the notes the kernel wrote (:i the note given each comes from), what was written on
      ;; the note given kept on the first of them, every other one saying what figure it is
      figured-line (fn [ns out u end]
                     (loop [out out t 0 v []]
                       (if-let [x (first out)]
                         (let [e (nth ns (:i x))]
                           (recur (rest out) (+ (:t x) (:dur x))
                                  (-> v (into (rest-of (gap-of t (:t x) u)))
                                      (conj [:note (if (:first x)
                                                     (merge {:pitch (or (:name e) (api/midi-name (:pitch e))) :dur (:dur x)} (select-keys e (into [:deg :why :cost] given-keys)))
                                                     {:pitch (or (:name x) (:name e) (api/midi-name (:midi x))) :dur (:dur x) :figure (or (:added x) "principal")})]))))
                         (into v (rest-of (gap-of t end u))))))
      ;; what a press on a part of the box asks: a level; a voice held or free; a measure kept as it is, or not; a cell,
      ;; which moves, then holds, then is free again, and with ⌥ shows its figures; one of these; another sharing
      figuration-press
      (fn [{:keys [hit shown alt]}]
        (let [[k a b] (when (vector? hit) hit) {:keys [names hold fixed frozen given panel sharing kind motives]} shown]
          (case k
            :manner [:manner (if (motive? shown) :levels :motive)]
            :kind [:kind (after-of (mapv first kinds) kind)]
            :another :bang
            :motive (let [used (vec (keep-indexed (fn [i m] (when (:used m) i)) motives))] [:motives (if (some #{a} used) (vec (remove #{a} used)) (vec (sort (conj used a))))])
            :level [:level a]
            :voice (let [v (nth names a)] [:hold (if (some #{v} hold) (vec (remove #{v} hold)) (conj (vec hold) v))])
            :bar [:bar a (if (contains? (set frozen) a) :free :frozen)]
            :cell (when-not (get-in given [a b])
                    (if alt
                      [:figures (nth names a) b]
                      [:fix (nth names a) b (case (get fixed [a b]) nil :moves :moves :holds nil)]))
            :figure [:fix (:voice panel) (:unit panel) a]
            :more [:figures (:voice panel) (:unit panel) a]
            :close [:figures nil]
            :sharing [:sharing (after-of (mapv first sharings) sharing)]
            nil)))
      figuration-receive
      (fn [{:keys [inlet value state args text data]}]
        ;; (the level is the number written in the box: the arguments cannot tell a 4 from their default)
        (let [title "cac figuration"
              words (keep #(get args %) [:voices :key :temp :seed]) word (fn [k] (some #(when (and (or (keyword? %) (symbol? %) (string? %)) (= (name %) (name k))) k) words))
              ;; the level and the sharing written in the box: what was chosen instead of others is not kept
              written {:level (some-> (re-find #"\s(\d)(?=\s|$)" (str text)) second js/parseInt) :sharing (some (fn [[k]] (word k)) sharings) :manner (word :motive) :kind (some (fn [[k]] (word k)) kinds)}
              settings (into {} (filter (fn [[k]] (= (get written k) (get-in data [:written k])))) (select-keys data [:level :sharing :manner :kind]))
              st (assoc (or state settings) :op :figuration :written written)
              level (fn [st] (let [x (if (contains? st :level) (:level st) (:level written))]
                               (cond (number? x) (api/clamp (js/Math.round x) 0 5) (and (sequential? x) (seq x) (every? number? x)) (mapv #(api/clamp (js/Math.round %) 0 5) x) :else best-level)))
              sharing (fn [st] (or (:sharing st) (:sharing written) :chorales))
              manner (fn [st] (or (:manner st) (:manner written) :levels)) motive? (fn [st] (= :motive (manner st)))
              kind (fn [st] (or (:kind st) (:kind written) :varied))
              ;; (the melody is held from the start, unless it is what the sharing ornaments)
              hold (fn [st] (or (when (:hold st) (vec (distinct (map #(part (:names st) %) (:hold st))))) (if (and (= :melody (sharing st)) (not (motive? st))) [] [(first (:names st))])))
              spec-of (fn [st]
                        (let [u (unit-of st args)]
                          (cond-> {:voices (mapv (fn [nm ns] {:name nm :notes (mapv (fn [e] (cond-> {:t (:t e) :dur (:dur e) :midi (:pitch e) :name (or (:name e) (api/midi-name (:pitch e)))}
                                                                                      (:fig e) (assoc :fig (str (:fig e))) (:local e) (assoc :key (name (:local e))))) ns)})
                                         (:names st) (:voices st))
                           :key (some-> (or (:key st) (:key (api/tree-attrs (:tree st)))) name)
                           :unit u :bar (or (:bar-beats st) (* 4 u)) :level (level st) :sharing (name (sharing st)) :hold (vec (hold st))
                           :fixed (into {} (for [[[v i] x] (merge (apply merge (vals (:frozen st))) (:fixed st))] [(str v ":" i) (if (keyword? x) (subs (str x) 1) x)]))}
                            (motive? st) (merge {:manner "motive" :kind (name (kind st)) :seed (:seed st 1)} (select-keys st [:motives])))))
              ;; asked again: the figures first, then what waits for them
              ask (fn [st] (let [st (assoc st :turn (inc (:turn st 0)))]
                             (cond-> {:state st :effects [[:figuration {:turn (:turn st) :ask "figure" :spec (spec-of st)}]]}
                               ;; (the motives of a long piece take seconds)
                               (and (motive? st) (not (:got st))) (assoc :show {:main title :manner :motive :sub "looking for what each voice can say of the melody's motives…"}))))
              fail (fn [st why] {:state (dissoc st :got :levels :levels-of) :show {:main title :sub (str "✗ " why)} :out [[1 {:why why}]]})
              ;; a tree: its voices, the melody first and the bass last. What was fixed by hand, here or in the data, stays
              ;; where the voices are as many and as long; a figure, and a measure kept, where its voice is the same
              start (fn [st tree]
                      (let [vs (voices-of tree)]
                        (if (empty? vs)
                          {:state st :show {:main title :sub "✗ no notes in the tree"}}
                          (let [mel (melody-of vs) low (first vs) vs (if (next vs) (-> [mel] (into (reverse (remove #(or (= % mel) (= % low)) vs))) (conj low)) [mel])
                                own (mapv (fn [ns] (let [x (:voice (first ns))] (when (string? x) x))) vs)
                                names (if (and (every? some? own) (apply distinct? own)) own (mapv #(if (= % (dec (count vs))) "bass" (str "voice " (inc %))) (range (count vs))))
                                was {:names names :end (reduce max 0 (map (fn [ns] (+ (:t (peek ns)) (:dur (peek ns)))) vs)) :voices (mapv #(digest (mapv (juxt :t :dur :pitch) %)) vs)}
                                ;; (what was kept for "soprano" is the melody's by its name now)
                                part-of (fn [v] (part names v)) placed (fn [m] (into {} (map (fn [[[v i] x]] [[(part-of v) i] x])) m))
                                alike? (fn [x] (and x (= (:end was) (:end x)) (= names (mapv part-of (:names x)))))
                                [from before] (cond (alike? (:was st)) [st (:was st)]
                                                    (and (alike? (:over data)) (= (unit-of st args) (get-in data [:over :unit]))) [data (:over data)])
                                from (cond-> from (:fixed from) (update :fixed placed) (:frozen from) (update :frozen (fn [m] (into {} (map (fn [[b x]] [b (placed x)])) m))))
                                same (set (map-indexed (fn [i nm] (when (= (nth (:voices was) i) (get (:voices before) i)) nm)) names))
                                held-to (fn [m] (into {} (filter (fn [[[v] x]] (or (keyword? x) (contains? same v))) m)))
                                st (-> (dissoc st :hold :panel :got :motives :seed) (merge (select-keys from [:hold :panel :motives :seed]))
                                       (assoc :tree tree :voices vs :names names :was was :bar-beats (bar-of tree) :fixed (held-to (:fixed from))
                                              :frozen (into {} (for [[b m] (:frozen from) :let [m (held-to m)] :when (seq m)] [b m]))))]
                            (ask (assoc st :by (if (keeps st args) :musician :engine)))))))
              ;; the box's face, and what it says
              face (fn [st]
                     (let [{:keys [got names levels panel]} st by-motive (motive? st) {:keys [warnings moving n bar who given still]} got lv (level st) at (fn [v] (first (keep-indexed (fn [i x] (when (= x v) i)) names)))]
                       {:main (str title " · " (cond by-motive "the melody's motives" (number? lv) (str lv " " (nth level-names lv)) :else (str "levels " (str/join " " lv))))
                        :manner (manner st) :kind (kind st) :motives (:motives got) :links (:links got) :counter (:counter got)
                        :sub (str (.toFixed (or moving 0) 2) " voices move a quarter · " (:key got) (when (seq warnings) (str " · ⚠ " (when (next warnings) (str (count warnings) ": ")) (:why (first warnings)) " (quarter " (inc (:unit (first warnings))) ")")))
                        :level lv :levels levels :names names :hold (hold st) :sharing (sharing st) :n n :bar bar :still still :who who :given given
                        :warned (set (map :unit warnings)) :frozen (set (keys (:frozen st)))
                        :fixed (into {} (for [[[v i] x] (:fixed st)] [[(at v) i] (if (keyword? x) x :figure)]))
                        :panel panel}))
              ;; sent out: the voices figured, with what the tree given says at its root; and the decision, as docs/engines.md
              ;; writes a trace
              offer (fn [st by]
                      (let [{:keys [got levels names tree]} st lv (level st) nm (sharing-name (sharing st)) u (unit-of st args) by-motive (motive? st)
                            why (cond by-motive (str "the melody's own motives, " (kind-name (kind st))) (number? lv) (str "level " lv ", " (nth level-names lv) "; who moves: " nm) :else (str "a level a measure: " (str/join " " lv) "; who moves: " nm))
                            end (or (tree-end tree) 0)]
                        [[1 (cond-> (if by-motive
                                      {:step :figuration :place {:id "figuration" :label "the notes between the principal ones"} :chosen :motive :by by :why why :kind (kind st) :seed (:seed st 1) :hold (hold st) :moving (:moving got) :key (:key got)
                                       :moves (into {} (map (fn [v who] [v (vec (keep-indexed (fn [i x] (when x i)) who))]) names (:who got)))
                                       :alternatives (vec (map-indexed (fn [i m] {:id i :label (str/join " " (:notes m)) :times (:times m) :used (:used m)}) (:motives got))) :warnings (:warnings got)}
                                     {:step :figuration :place {:id "figuration" :label "the notes between the principal ones"} :chosen lv :by by :why why
                                     :sharing (sharing st) :hold (hold st) :moving (:moving got) :key (:key got)
                                     :moves (into {} (map (fn [v who] [v (vec (keep-indexed (fn [i x] (when x i)) who))]) names (:who got)))
                                     :alternatives (mapv (fn [i] (merge {:id i :label (nth level-names i) :recommended (= i best-level)} (some #(when (= i (:level %)) (select-keys % [:why :moving])) levels))) (range 6))
                                     :warnings (:warnings got)})
                              (seq (:fixed st)) (assoc :fixed (:fixed st))
                              (seq (:frozen st)) (assoc :frozen (vec (sort (keys (:frozen st))))))]
                         [0 (with-meta (into [:piece (assoc (select-keys (api/tree-attrs tree) [:key :style :passage :cadence]) :key (:key got))]
                                             (map (fn [v ns x] (into [:voice {:name v}] (figured-line ns (:notes x) u end))) names (:voices st) (:voices got)))
                              {:why (str title ": " why)})]]))
              ;; what is still to be asked over the same voices: a cell's figures, when they are open; how much each level moves
              ;; (not what the level itself changes)
              rest-asked (fn [st]
                           (let [spec (spec-of st) t (:turn st) of (dissoc spec :level) p (:panel st)]
                             (cond-> [] p (conj [:figuration {:turn t :ask "choices" :spec spec :args [(:voice p) (:unit p)]}])
                                     (and (not (motive? st)) (not= of (:levels-of st))) (conj [:figuration {:turn t :ask "levels" :spec spec}]))))
              cell? (fn [v i] (and (some #{v} (:names st)) (number? i) (<= 0 i) (< i (dec (or (get-in st [:got :n]) 0)))))
              [k a b c] (when (and (vector? value) (not= inlet :task)) value)
              a (if (and a (#{:fix :figures} k)) (part (:names st) (name a)) a)]
          (cond
            (= inlet :task)
            (let [{:keys [arg error value]} value]
              (cond
                (not= (:turn arg) (:turn st)) {:state st}
                error (fail st error)
                (= "figure" (:ask arg)) (let [st (assoc st :got value)] {:state st :show (face st) :out (offer st (:by st :engine)) :effects (rest-asked st)})
                (= "levels" (:ask arg)) (let [st (assoc st :levels value :levels-of (dissoc (:spec arg) :level))] {:state st :show (face st)})
                :else (let [st (update st :panel merge value)] {:state st :show (face st) :out [[1 {:step :figures :place {:id (str (:voice value) ":" (:unit value)) :label (str (:voice value) ", quarter " (inc (:unit value)))}
                                                                                                    :now (:now value) :alternatives (vec (remove :no (:rows value))) :refused (filterv :no (:rows value))}]]})))
            ;; the data changed (⌘Z, a moment of the history): what they keep now, over the same voices
            (= inlet :data) (if (and (:tree st) (not= value (keeps st args)))
                              (start (merge (dissoc st :level :sharing :hold :manner :kind :motives :seed :fixed :frozen :was :panel) settings) (:tree st))
                              {:state st})
            ;; what is asked of the box, by a press or by a message
            (#{:level :sharing :hold :unit :key :manner :kind :motives :seed} k)
            (let [st (-> (if (nil? a) (dissoc st k) (assoc st k (case k (:sharing :manner :kind) (keyword a) :hold (mapv name a) :key (name a) a))) (assoc :by :musician))]
              (cond (and (= k :sharing) a (not (sharing-name (keyword a)))) {:state state :show (assoc (face state) :sub (str "✗ no sharing " (name a) ": " (str/join ", " (map (comp name first) sharings))))}
                    (and (= k :manner) a (not (#{:levels :motive} (keyword a)))) {:state state :show (assoc (face state) :sub (str "✗ no manner " (name a) ": levels, motive"))}
                    (and (= k :kind) a (not (kind-name (keyword a)))) {:state state :show (assoc (face state) :sub (str "✗ no kind " (name a) ": " (str/join ", " (map (comp name first) kinds))))}
                    ;; (the figures of one manner are not the other's: what was asked to move or to hold stays)
                    (and (= k :manner) (:tree st)) (ask (assoc (dissoc st :panel :frozen :got) :fixed (into {} (filter (comp keyword? val)) (:fixed st))))
                    (:tree st) (ask (cond-> st (= k :unit) (assoc :fixed {} :frozen {}) (= k :unit) (dissoc :panel)))
                    :else {:state st}))
            (nil? (:got st)) (if (api/tree? value) (start st value) {:state st})
            (= k :fix) (if (cell? (some-> a name) b) (ask (assoc (if (nil? c) (update st :fixed dissoc [(name a) b]) (assoc-in st [:fixed [(name a) b]] c)) :by :musician)) {:state st})
            ;; a measure (from 1) kept as it is: what each voice plays there, whatever the level says next
            (= k :bar) (let [{:keys [bar n chosen given]} (:got st) units (when (and (number? a) (pos? a)) (range (* bar (dec a)) (min (* bar a) (dec n))))]
                         (cond (empty? units) {:state st}
                               (= b :free) (ask (assoc (update st :frozen dissoc a) :by :musician))
                               :else (ask (assoc (assoc-in st [:frozen a] (into {} (for [[j v] (map-indexed vector (:names st)) i units :when (not (get-in given [j i]))] [[v i] (get-in chosen [j i])]))) :by :musician))))
            ;; the figures a voice can carry on a quarter; [:figures nil] shows the levels again
            (= k :figures) (if (and a (cell? (name a) b))
                             (let [same (= [(name a) b] [(get-in st [:panel :voice]) (get-in st [:panel :unit])]) st (assoc st :panel (assoc (when same (:panel st)) :voice (name a) :unit b :from (or c 0)))]
                               {:state st :show (face st) :effects (when-not same (subvec (rest-asked st) 0 1))})
                             (let [st (dissoc st :panel)] {:state st :show (face st)}))
            ;; (a bang, where the motives are drawn: another drawing)
            (and (= value :bang) (motive? st)) (ask (assoc (update st :seed (fnil inc 1)) :by :musician))
            ;; (the same tree again, and a bang: what there is, sent again)
            (or (= value (:tree st)) (= value :bang)) {:state st :out (offer st (:by st :engine))}
            (api/tree? value) (start st value)
            :else {:state st})))
      figuration-draw
      (fn [{:keys [main sub level levels names hold sharing n bar still who given warned frozen fixed panel kind motives links counter] :as shown}]
        (let [q (max 1 (dec (or n 1))) dx (/ grid-w q) x-of (fn [i] (+ grid-x (* i dx))) cut (fn [x m] (if (> (count x) m) (str (subs x 0 (dec m)) "…") x))]
          (concat
           [[:rect {:x 2 :y 2 :w 412 :h (- inner-top 4) :r 3 :stroke :grid :fill :bg}]
            [:text {:x 10 :y 20 :size 13} (cut (or main "cac figuration") 42)]]
           ;; the manner: by levels, or with the melody's motives
           (when (or n (:manner shown))
             [[:group {:hit [:manner]}
               [[:rect {:x 318 :y 7 :w 90 :h 16 :r 3 :stroke (if (motive? shown) :accent :grid) :fill :bg}]
                [:text {:x 326 :y 18 :size 9} (if (motive? shown) "by motives ▸" "by levels ▸")]]]])
           (map-indexed (fn [i l] [:text {:x 10 :y (+ 36 (* i 12)) :size 9 :fill :soft} l]) (wrap (or sub "a tree of voices over a figured bass in") 71 3))
           (cond
             (nil? n) []
             ;; the figures of a cell: what can be played, the likeliest first, then what a rule refuses, and why
             panel
             (let [{:keys [voice unit words rate now rows from]} panel seen (take fig-rows (drop from rows)) more (- (count rows) from fig-rows) pinned (= :figure (get fixed [(first (keep-indexed (fn [i x] (when (= x voice) i)) names)) unit]))]
               (concat
                [[:group {:hit [:close]}
                  [[:rect {:x 2 :y inner-top :w 412 :h 17 :r 4 :stroke :grid :fill :bg}]
                   [:text {:x 10 :y (+ inner-top 12) :size 9} (str voice ", quarter " (inc unit) (when words (str ": " words "; Bach's moves " (js/Math.round (* 100 rate)) "% of the time")))]
                   [:text {:x 406 :y (+ inner-top 12) :anchor :end :size 9 :fill :soft} "✕"]]]]
                (map-indexed (fn [j {:keys [id notes said rhythm cost no]}]
                               (let [y (+ inner-top 19 (* j (- fig-row-h 3))) on (= id now) label (str (when no "⚠ ") said (when (and (seq rhythm) (not no)) (str ", " rhythm)))]
                                 [:group {:hit [:figure (if (and on pinned) nil id)]}
                                  [[:rect {:x 2 :y y :w 412 :h (- fig-row-h 4) :r 3 :stroke (if on :accent :grid) :weight (if on 2 1) :fill :grid}]
                                   [:text {:x 10 :y (+ y 11) :size 9 :fill (if no :soft :ink)} (cut (str/join " " notes) 16)]
                                   [:text {:x 84 :y (+ y 11) :size 9 :fill (if no :soft :ink)} label]
                                   [:text {:x 406 :y (+ y 11) :anchor :end :size 8 :fill :soft} (if no (cut no (js/Math.floor (/ (- 312 (* 5.5 (count label))) 4.9))) (str cost))]]]))
                             seen)
                (when (or (pos? more) (pos? from))
                  [[:group {:hit [:more (if (pos? more) (+ from fig-rows) 0)]}
                    [[:rect {:x 2 :y (- grid-y 16) :w 90 :h 13 :r 3 :stroke :grid :fill :bg}]
                     [:text {:x 10 :y (- grid-y 6) :size 8 :fill :soft} (if (pos? more) (str more " more ▾") "the first ▴")]]]])))
             ;; the melody's motives, the ones said the most first: its notes, how often the melody says it, and where it is said now; the
             ;; countermotive, that goes with them in a second voice; and the free links, that are of none
             (motive? shown)
             (let [top (max 1 (dec (count names))) h (- row-h 9)
                   row (fn [j hit on label right per]
                         (let [y (+ inner-top (* j row-h))
                               shape (into [[:rect {:x 2 :y y :w 412 :h (- row-h 3) :r 4 :stroke (if on :accent :grid) :weight (if on 2 1) :fill :grid}]
                                            [:text {:x 8 :y (+ y 13) :size 9} (cut label 20)]
                                            [:text {:x 406 :y (+ y 13) :anchor :end :size 9 :fill :soft} right]]
                                           (keep-indexed (fn [i c] (when (pos? c) (let [bh (* h (/ c top))] [:rect {:x (+ (x-of i) 0.5) :y (- (+ y 3 h) bh) :w (max 1 (- dx 1)) :h bh :r 0 :stroke nil :fill (if on :accent :soft)}]))) per))]
                           (if hit [[:group {:hit hit} shape]] shape)))]
               (concat (mapcat (fn [j {:keys [notes times used per]}] (row j [:motive j] used (str (inc j) "  " (str/join " " notes)) (str "×" times) per)) (range motive-rows) motives)
                       (row (min motive-rows (count motives)) nil false "countermotive" "" counter)
                       (row (inc (min motive-rows (count motives))) nil false "free links" "" links)))
             ;; the levels: how many voices each has moving on each quarter, and how many on average
             :else
             (mapcat (fn [l]
                       (let [y (+ inner-top (* l row-h)) on (= l level) {:keys [per moving]} (some #(when (= l (:level %)) %) levels) top (max 1 (count names)) h (- row-h 9)]
                         [[:group {:hit [:level l]}
                           (into [[:rect {:x 2 :y y :w 412 :h (- row-h 3) :r 4 :stroke (if on :accent :grid) :weight (if on 2 1) :fill :grid}]
                                  [:text {:x 8 :y (+ y 13) :size 9} (str l " " (get ["principal notes" "3rds filled" "as in chorales" "always one" "two or more" "sixteenths"] l))]
                                  [:text {:x 406 :y (+ y 13) :anchor :end :size 9 :fill :soft} (str (when (= l best-level) "★ ") (when moving (.toFixed moving 2)))]]
                                 (keep-indexed (fn [i c] (when (pos? c) (let [bh (* h (/ c top))] [:rect {:x (+ (x-of i) 0.5) :y (- (+ y 3 h) bh) :w (max 1 (- dx 1)) :h bh :r 0 :stroke nil :fill (if on :accent :soft)}]))) per))]]))
                     (range 6)))
           (when n
             (concat
              ;; the measures, by number: a press keeps one as it is
              (for [b (range (js/Math.ceil (/ q bar))) :let [m (inc b) on (contains? frozen m) w (- (* dx (min bar (- q (* b bar)))) 1)]]
                [:group {:hit [:bar m]}
                 [[:rect {:x (x-of (* b bar)) :y (- grid-y 15) :w w :h 12 :r 2 :stroke (if on :accent :grid) :weight (if on 2 1) :fill :bg}]
                  [:text {:x (+ 3 (x-of (* b bar))) :y (- grid-y 6) :size 8 :fill (if on :accent :soft)} (str m)]]])
              ;; who moves: a row a voice, its name to hold it or let it go, a cell a unit
              (mapcat (fn [k nm]
                        (let [y (+ grid-y (* k cell-h)) held (some #{nm} hold)]
                          (into [[:group {:hit [:voice k]}
                                  [[:rect {:x 2 :y y :w 96 :h (- cell-h 3) :r 3 :stroke (if held :accent :grid) :weight (if held 2 1) :fill :bg}]
                                   [:text {:x 8 :y (+ y 12) :size 9 :fill (if held :accent :ink)} (cut nm 17)]]]]
                                (map (fn [i]
                                       (let [f (get fixed [k i]) mv (get-in who [k i]) no (get-in given [k i])]
                                         [:rect (cond-> {:x (+ (x-of i) 0.5) :y y :w (max 2 (- dx 1.5)) :h (- cell-h 3) :r 2 :weight (if f 2 1)
                                                         :stroke (cond f :accent (contains? warned i) :ink :else :grid)
                                                         :fill (cond mv (if f :accent :soft) no nil :else :bg)}
                                                  (>= i (or still q)) (assoc :opacity 0.5)
                                                  no (assoc :opacity 0.35)
                                                  (not no) (assoc :hit [:cell k i]))])))
                                (range q))))
                      (range) names)
              (if (motive? shown)
              [[:group {:hit [:kind]}
                [[:rect {:x 2 :y (- fig-h 21) :w 304 :h 17 :r 3 :stroke :grid :fill :bg}]
                 [:text {:x 8 :y (- fig-h 9) :size 9} (str "how much: " (kind-name kind) " ▸")]]]
               [:group {:hit [:another]}
                [[:rect {:x 310 :y (- fig-h 21) :w 104 :h 17 :r 3 :stroke :grid :fill :bg}]
                 [:text {:x 318 :y (- fig-h 9) :size 9} "another drawing ▸"]]]]
              [[:group {:hit [:sharing]}
                [[:rect {:x 2 :y (- fig-h 21) :w 412 :h 17 :r 3 :stroke :grid :fill :bg}]
                 [:text {:x 8 :y (- fig-h 9) :size 9} (str "who moves: " (sharing-name sharing) " ▸")]
                 [:text {:x 406 :y (- fig-h 9) :anchor :end :size 8 :fill :soft} "a cell: moves, holds, free · ⌥ its figures"]]]]))))))
      ;; ── cac prelude: a melody in, a chorale prelude out (Study 97's engine) ──
      prelude? (fn [args] (= "prelude" (some-> (:op args) name)))
      amounts [[:none "none"] [:bach "as in Bach"] [:more "more"]]
      prelude-kinds (into (vec kinds) [[:still "nothing moves"]])
      name-in (fn [xs k] (some (fn [[id nm]] (when (= id k) nm)) xs))
      ;; its parts, from the top: the melody with where its phrases end; the closes; who moves; the figures; what is asked of all
      strip-x 44 strip-w 368 strip-h 44 closes-y (+ inner-top strip-h 4) moves-y (+ closes-y 34) figures-y (+ moves-y 52) made-rows 4 order-y (+ figures-y (* 4 21)) buttons-y (+ order-y 21 4) prelude-h (+ buttons-y 44)
      ;; what is asked for this melody alone (the rest goes on with another one)
      of-melody [:key :ends :upbeat :closes :plan :chords :figures :order :way]
      prelude-press
      (fn [{:keys [hit shown alt]}]
        (let [[k a] (when (vector? hit) hit) {:keys [set key keys phrases figures offered order orders lead late kind per]} shown]
          (case k
            :key (when (next keys) [:key (after-of (mapv :name keys) key)])
            :end [:end a]
            :close (let [{:keys [close closes]} (nth phrases a)] [:close a (when-not alt (after-of (mapv :id closes) close))])
            :figure (let [ids (mapv :id figures) now (nth ids a) free (vec (remove (into #{} (remove #{now} ids)) (map :id offered)))]
                      (cond (not alt) (when (next free) [:figures (assoc ids a (after-of free now))])
                            (next ids) [:figures (vec (concat (subvec ids 0 a) (subvec ids (inc a))))]))
            :usual [:figures nil]
            ;; the phrase that the figures make: the next of those there could be, then none; ⌥, the engine's
            :order [:order (when-not alt (after-of (conj (mapv (comp vec :order) orders) :none) (or order :none)))]
            :lead [:lead (after-of (mapv first amounts) lead)]
            :late [:late (after-of (mapv first amounts) late)]
            :kind [:kind (after-of (mapv first prelude-kinds) kind)]
            :per [:per (after-of [4 3 6] per)]
            :plan [:plan (if alt nil :another)]
            :chords [:chords (if alt nil :another)]
            :another :bang
            nil)))
      prelude-receive
      (fn [{:keys [inlet value state args text data]}]
        (let [title "cac prelude"
              ws (keep (fn [k] (let [x (get args k)] (when (or (keyword? x) (string? x) (symbol? x)) (name x)))) [:voices :key :temp :seed :unit :staves :style])
              word (fn [k] (some #(when (= % (name k)) k) ws))
              ;; what is written in the box: free figuration, how much moves, a key
              written (into {} (filter (comp some? val)) {:lead (when (word :free) :none) :kind (some (fn [[k]] (word k)) prelude-kinds) :key (:key (phrase-words args))})
              fits (fn [kept was] (if (= (:over data) was) kept (apply dissoc kept of-melody)))
              kept (fn [was] (when (= (:written data) written) (fits (:prelude data) was)))
              st (assoc (or state {}) :op :prelude :written written)
              get-of (fn [st k] (get (:set st) k (get written k)))
              lead (fn [st] (or (get-of st :lead) :bach)) late (fn [st] (or (get-of st :late) :bach)) kind (fn [st] (or (get-of st :kind) :varied)) per (fn [st] (or (get-of st :per) 4))
              spec-of (fn [{:keys [notes tree set] :as st}]
                        (let [u (unit-of (:set st) args)]
                          (cond-> {:notes (mapv (fn [e] {:t (:t e) :dur (:dur e) :midi (:pitch e) :name (or (:name e) (api/midi-name (:pitch e)))}) notes)
                                   :key (some-> (or (get-of st :key) (:key (api/tree-attrs tree))) name) :unit u :bar (or (bar-of tree) (* 4 u))
                                   :ends (:ends set []) :upbeat (:upbeat set 0) :length (:length set 1) :fixed (into {} (map (fn [[i id]] [(str i) id])) (:closes set))
                                   :lead (name (lead st)) :leadDraw (:way set 1) :late (name (late st)) :lateDraw (:way set 1) :kind (name (kind st)) :per (per st) :draw (:draw set 1)}
                            (:plan set) (assoc :planSeed (:plan set))
                            (:chords set) (assoc :seeds (into {} (map (fn [i] [(str i) (:chords set)])) (range 64)))
                            (:style set) (assoc :style (name (:style set)))
                            (seq (:figures set)) (assoc :figures (:figures set))
                            (:order set) (assoc :order (if (= :none (:order set)) "none" (:order set))))))
              ask (fn [st fresh?] (let [st (assoc st :turn (inc (:turn st 0)))]
                                    (cond-> {:state st :effects [[:prelude {:turn (:turn st) :fresh fresh? :spec (spec-of st)}]]}
                                      (or fresh? (nil? (:got st))) (assoc :show {:main title :sub "a plan, its chords and its voices, and the figures that go with them: a whole chorale takes some seconds…"}))))
              start (fn [st tree]
                      (let [vs (voices-of tree)]
                        (if (empty? vs)
                          {:state st :show {:main title :sub "✗ no notes in the tree"}}
                          ;; (the melody as it is, a note for each it has; a tree of more voices gives its melody)
                          (let [notes (vec (melody-of vs)) was (digest [(:key (api/tree-attrs tree)) (mapv (juxt :t :dur :pitch) notes)])
                                own (if (:was st) (if (= was (:was st)) (:set st) (apply dissoc (:set st) of-melody)) (kept was))]
                            (ask (assoc (dissoc st :got) :tree tree :notes notes :was was :set (or own {}) :by (if (seq own) :musician :engine)) true)))))
              face (fn [st]
                     (let [{:keys [got set notes]} st u (unit-of (:set st) args) {:keys [phrases ends n from why passing figures order phrased]} got marked? (or (seq (:ends set)) (next ends))
                           long? (and (not marked?) (> (- (reduce max 0 ends) (or from 0)) (* 12 u)))]
                       (merge (select-keys got [:keys :phrases :figures :order :orders :phrased :offered :moving :n :key])
                              {:main title :set set :lead (lead st) :late (late st) :kind (kind st) :per (per st) :from (or from 0) :unit u :ends ends :late-at (:late got)
                               :notes (mapv (fn [e] [(:t e) (:dur e) (:pitch e)]) notes)
                               :sub (cond why (str "✗ " why)
                                          long? (str "one phrase of " n " quarters: press the last note of each phrase, above, to say where they end")
                                          :else (str (count phrases) (if (next phrases) " phrases" " phrase") ", " n " quarters · " (count (:late got)) " late, " (count passing) (if (= 1 (count passing)) " chord that passes" " chords that pass")
                                                     (when (seq figures) (str " · the figures lead " (reduce + (map :on figures)) " beats"
                                                                               (when (seq phrased) (str ", their phrase comes " (count phrased) "×"))))))})))
              offer (fn [st by]
                      (let [{:keys [got tree]} st why (str "a prelude on the melody, " (if (= :none (lead st)) "free figuration" (str (count (:figures got)) " figures that lead it")) ", " (name-in prelude-kinds (kind st))) end (or (tree-end tree) 0)]
                        [[1 {:step :prelude :place {:id "prelude" :label "the whole prelude"} :by by :why why :key (:key got) :keys (:keys got)
                             :plan (mapv #(select-keys % [:from :close]) (:phrases got)) :alternatives (mapv (fn [p] (mapv #(select-keys % [:id :label :key :share]) (:closes p))) (:phrases got))
                             :figures (:figures got) :order (:order got) :orders (:orders got) :phrased (:phrased got) :lead (lead st) :late (:late got) :passing (:passing got) :chords (:chords got) :kind (kind st) :draw (get-in st [:set :draw] 1)}]
                         [0 (with-meta (into [:piece {:key (:key got)}]
                                             (map (fn [{:keys [name notes]}]
                                                    (loop [ns notes t 0 v [:voice {:name name}]]
                                                      (if-let [x (first ns)]
                                                        (recur (rest ns) (+ (:t x) (:dur x))
                                                               (-> v (into (rest-of (let [g (- (:t x) t)] (when (> g 1e-4) g))))
                                                                   (conj [:note (cond-> {:pitch (or (:name x) (api/midi-name (:midi x))) :dur (:dur x)} (:figure x) (assoc :figure (:figure x)) (:fig x) (assoc :fig (:fig x)) (:local x) (assoc :local (:local x)))])))
                                                        (into v (rest-of (let [g (- end t)] (when (> g 1e-4) g)))))))
                                                  (:voices got)))
                              {:why (str title ": " why)})]]))
              put (fn [k x] (let [st (assoc (update st :set (fn [m] (if (nil? x) (dissoc m k) (assoc m k x)))) :by :musician)] (if (:tree st) (ask st false) {:state st})))
              no (fn [said] {:state state :show (assoc (if (:got state) (face st) {:main title}) :sub (str "✗ " said))})
              one-of (fn [k xs a] (cond (nil? a) (put k nil) (name-in xs (keyword a)) (put k (keyword a)) :else (no (str "no " (name k) " " (name a) ": " (str/join ", " (map (comp name first) xs))))))
              [k a b] (when (and (vector? value) (not= inlet :task)) value)]
          (cond
            (= inlet :task)
            (let [{:keys [arg error value]} value got (when-not error value)]
              (cond (not= (:turn arg) (:turn st)) {:state st}
                    error {:state (dissoc st :got) :show {:main title :sub (str "✗ " error)} :out [[1 {:why error}]]}
                    (:why got) (let [st (assoc st :got got)] {:state st :show (face st) :out [[1 {:why (:why got)}]]})
                    :else (let [st (assoc st :got got)] {:state st :show (face st) :out (offer st (:by st :engine))})))
            (= inlet :data) (if (and (:tree st) (not= value (keeps st args))) (ask (assoc st :set (or (kept (:was st)) {})) false) {:state st})
            (= k :key) (put :key (some-> a name))
            (= k :ends) (put :ends (when (seq a) (vec (sort a))))
            ;; a phrase ends at that beat, or not any more
            (= k :end) (if (number? a) (let [now (get-in st [:set :ends] [])] (put :ends (not-empty (vec (sort (if (some #{a} now) (remove #{a} now) (conj now a))))))) {:state st})
            (= k :upbeat) (put :upbeat a)
            (= k :length) (if (or (nil? a) (#{1 2 4} a)) (put :length a) (no "the melody's notes as they are, 1, or 2 or 4 times as long"))
            (= k :unit) (put :unit a)
            (= k :style) (one-of :style [[:preludes "preludes"] [:chorales "chorales"]] a)
            (= k :close) (if (number? a) (let [m (get-in st [:set :closes] {})] (put :closes (not-empty (if (nil? b) (dissoc m a) (assoc m a b))))) {:state st})
            (#{:plan :chords :way} k) (put k (if (= a :another) (inc (get-in st [:set k] (if (= k :plan) 0 1))) a))
            (= k :order) (cond (or (nil? a) (= a :none)) (put :order a)
                               (and (sequential? a) (<= 2 (count a) 6) (every? #(and (integer? %) (<= 0 % 5)) a)) (put :order (vec a))
                               :else (no "a phrase is two to six figures by their places, from 0, like [0 0 2 1], or :none"))
            (= k :figures) (put :figures (cond (nil? a) nil (string? a) (mapv str/trim (str/split a #",")) :else (vec a)))
            (= k :lead) (one-of :lead amounts a)
            (= k :late) (one-of :late amounts a)
            (= k :kind) (one-of :kind prelude-kinds a)
            (= k :per) (if (or (nil? a) (#{3 4 6} a)) (put :per a) (no "a beat goes in 3, 4 or 6"))
            (= k :draw) (put :draw a)
            (api/tree? value) (if (and (= value (:tree st)) (:got st) (not (get-in st [:got :why]))) {:state st :out (offer st (:by st :engine))} (start st value))
            (and (= value :bang) (:got st)) (put :draw (inc (get-in st [:set :draw] 1)))
            :else {:state st})))
      prelude-draw
      (fn [{:keys [main sub set key keys notes ends from unit phrases moving late-at figures order phrased offered n lead late kind per]}]
        (let [dx (/ strip-w (max 1 (or n 1))) x-of (fn [t] (+ strip-x (* dx (/ (- t from) unit)))) cut (fn [x m] (if (> (count x) m) (str (subs x 0 (dec m)) "…") x))
              button (fn [hit x y w label on] [:group {:hit hit} [[:rect {:x x :y y :w w :h 17 :r 3 :stroke (if on :accent :grid) :weight (if on 2 1) :fill :bg}] [:text {:x (+ x 6) :y (+ y 12) :size 8} label]]])]
          (concat
           [[:rect {:x 2 :y 2 :w 412 :h (- inner-top 4) :r 3 :stroke :grid :fill :bg}]
            [:text {:x 10 :y 20 :size 13} (or main "cac prelude")]]
           (map-indexed (fn [i l] [:text {:x 10 :y (+ 36 (* i 12)) :size 9 :fill :soft} l]) (wrap (or sub "a melody in: a quarter a beat, with eighths between") 71 3))
           (when (and key (seq keys))
             [(button [:key] 318 7 90 (str key " " (when-let [x (some #(when (= key (:name %)) (:share %)) keys)] (str (js/Math.round (* 100 x)) " % ")) "▸") (:key set))])
           (when (and n (seq notes))
             (let [ps (map #(nth % 2) notes) lo (apply min ps) hi (apply max ps) y-of (fn [m] (+ inner-top 5 (* (- strip-h 16) (/ (- hi m) (max 1 (- hi lo)))))) own (into #{} (:ends set))]
               (concat
                [[:rect {:x strip-x :y inner-top :w strip-w :h strip-h :r 3 :stroke :grid :fill :bg}]
                 [:text {:x 4 :y (+ inner-top 26) :size 8 :fill :soft} "melody"]]
                ;; (the whole height under a note is what is pressed)
                (map (fn [[t d m]] (let [to (+ t d)] [:group {:hit [:end to]} [[:rect {:x (x-of t) :y inner-top :w (max 1 (* dx (/ d unit))) :h strip-h :r 0 :stroke nil :fill :bg}]
                                                                               [:rect {:x (+ (x-of t) 0.5) :y (y-of m) :w (max 1 (- (* dx (/ d unit)) 1)) :h 4 :r 1 :stroke nil :fill :ink}]]])) notes)
                (map (fn [e] [:path {:points [[(x-of e) inner-top] [(x-of e) (+ inner-top strip-h)]] :stroke (if (own e) :accent :soft) :weight (if (own e) 2 1)}]) (butlast ends)))))
           (when (seq phrases)
             (concat
              [[:text {:x 4 :y (+ closes-y 18) :size 8 :fill :soft} "closes"]]
              ;; a phrase, how it closes: the chords, the key, and how often Bach closes so on that note
              (map-indexed (fn [i p]
                             (let [c (some #(when (= (:id %) (:close p)) %) (:closes p)) w (- (* dx (:T p)) 2) x (+ strip-x (* dx (:from p))) on (contains? (:closes set) i) room (js/Math.floor (/ (- w 6) 4.7))]
                               [:group {:hit [:close i]}
                                [[:rect {:x x :y closes-y :w w :h 29 :r 3 :stroke (if on :accent :grid) :weight (if on 2 1) :fill :grid}]
                                 [:text {:x (+ x 4) :y (+ closes-y 12) :size 9} (cut (:label c) (js/Math.floor (/ (- w 6) 5.3)))]
                                 [:text {:x (+ x 4) :y (+ closes-y 23) :size 8 :fill :soft} (cut (str (str/replace (str/replace (:key c) " minor" "m") " major" "") " " (js/Math.round (* 100 (:share c))) "%") room)]]]))
                           phrases)
              ;; who moves on each beat: a figure that leads, in blue; a motive or its countermotive; a free link, in outline
              (mapcat (fn [v nm]
                        (let [y (+ moves-y (* 15 (dec v)))]
                          (cons [:text {:x 4 :y (+ y 10) :size 8 :fill :soft} nm]
                                (map-indexed (fn [q ms]
                                               (let [m (some #(when (= v (:voice %)) %) ms) late? (some #(and (= q (:beat %)) (= v (:voice %))) late-at) said (:said m "")]
                                                 [:rect {:x (+ strip-x (* q dx) 0.5) :y y :w (max 1.5 (- dx 1)) :h 12 :r 1 :weight 1 :stroke (if late? :ink :grid)
                                                         :fill (cond (nil? m) :bg (str/starts-with? said "figure") :accent (= said "a free link") :grid :else :soft)}])) moving))))
                      [1 2 3] ["alto" "tenor" "bass"])
              ;; round the beats of a voice where the figures make their phrase
              (map (fn [{:keys [from voice]}]
                     (let [y (+ moves-y (* 15 (dec voice)) -1) x (+ strip-x (* from dx)) to (+ x (* dx (count order)))]
                       [:path {:points [[x y] [to y] [to (+ y 14)] [x (+ y 14)] [x y]] :stroke :ink :weight 1.5}])) phrased)
              ;; the figures that lead: each with its shape, on how many beats, and where it comes from
              (cond (nil? figures) []
                    (empty? figures)
                [[:rect {:x 2 :y figures-y :w 412 :h 18 :r 4 :stroke :grid :fill :bg}]
                 [:text {:x 8 :y (+ figures-y 12) :size 9 :fill :soft} "free figuration: no figure leads the voices"]]
                :else (map-indexed (fn [i {:keys [id on from]}]
                               (let [y (+ figures-y (* i 21)) [pattern & ms] (str/split id #" ") at (keep-indexed (fn [j c] (when (= c "x") j)) pattern) k (count pattern)
                                     hs (reductions + 0 (map js/Number ms)) lo (apply min hs) hi (apply max hs) xs (concat at [k])]
                                 [:group {:hit [:figure i]}
                                  (concat [[:rect {:x 2 :y y :w 412 :h 18 :r 4 :stroke (if (:figures set) :accent :grid) :weight (if (:figures set) 2 1) :fill :grid}]
                                           [:text {:x 8 :y (+ y 12) :size 9} (str (inc i) "  " id)]]
                                          (map (fn [x nx h] [:rect {:x (+ 170 (* x (/ 60 k))) :y (+ y 3 (* 10 (/ (- hi h) (max 1 (- hi lo))))) :w (max 2 (- (* (- (or nx k) x) (/ 60 k)) 2)) :h 2.5 :r 1 :stroke nil :fill :ink}]) xs (rest xs) hs)
                                          [[:text {:x 406 :y (+ y 12) :anchor :end :size 8 :fill :soft} (str (case from "melody" "from the melody" "bach" "from Bach's preludes" "written by hand") " · leads " on)]])]))
                             (take made-rows figures)))
              ;; the phrase that they make: the figures' numbers, in order, and how many times it comes
              (when (seq figures)
                [[:group {:hit [:order]}
                  [[:rect {:x 2 :y order-y :w 412 :h 18 :r 4 :stroke (if (:order set) :accent :grid) :weight (if (:order set) 2 1) :fill :bg}]
                   [:text {:x 8 :y (+ order-y 12) :size 9} (if (seq order) (str "their phrase  " (str/join " " (map inc order)) " ▸") "no phrase ▸")]
                   [:text {:x 406 :y (+ order-y 12) :anchor :end :size 8 :fill :soft} (if (seq order) (str "one voice says them in this order · comes " (count phrased) "×") "")]]]])
              (let [y buttons-y z (+ y 21)]
                [(button [:lead] 2 y 134 (str "figures: " (name-in amounts lead) " ▸") (:lead set))
                 (button [:late] 140 y 134 (str "late: " (name-in amounts late) " ▸") (:late set))
                 (button [:per] 278 y 66 (str "beat in " per " ▸") (:per set))
                 (if (:figures set) (button [:usual] 348 y 66 "the usual ▸" false) [:group {} []])
                 (button [:kind] 2 z 134 (cut (name-in prelude-kinds kind) 26) (:kind set))
                 (button [:plan] 140 z 74 "another plan ▸" (:plan set))
                 (button [:chords] 218 z 88 "other chords ▸" (:chords set))
                 (button [:another] 310 z 104 "another drawing ▸" false)])))
           )))
      ;; cac imitation: the dux (the tree's highest voice) written again, the comes under it from the canon's codes, one
      ;; a unit (silent before it enters)
      ;; (a note again where the dux strikes one, d units before: the comes articulates as the dux it imitates)
      comes-line (fn [ob codes u strikes]
                   (loop [i 0 out []]
                     (if (>= i (count codes))
                       out
                       (let [c (nth codes i)
                             j (loop [j (inc i)] (if (and (< j (count codes)) (= c (nth codes j)) (not (strikes j))) (recur (inc j)) j))]
                         (recur j (conj out (if (nil? c) [:rest {:dur (* u (- j i))}] [:note {:pitch (.spell ob c) :dur (* u (- j i))}])))))))
      ;; (a melody's rests, which voices-of does not see: the gaps between its notes, from the start, as units without
      ;; a note — the dux rests there, and a canon's comes after it)
      with-rests (fn [ns u]
                   (loop [ns ns end 0 out []]
                     (if-let [nt (first ns)]
                       (let [gap (js/Math.round (/ (- (:t nt) end) u))]
                         (recur (rest ns) (+ (:t nt) (:dur nt))
                                (cond-> out (pos? gap) (conj {:midi nil :units gap :dur (* gap u)}) true (conj nt))))
                       out)))
      imitation-tree (fn [ob st R]
                       (let [k (.-K ob) u (:u (:dux st)) ns (:notes (:dux st))
                             onsets (keep (fn [[t nt]] (when (:midi nt) t)) (map vector (reductions + 0 (map :units ns)) ns))
                             strikes (set (map #(+ % (.-d ob)) onsets))]
                         [:piece {:key (str (.-tonic k) " " (.-mode k))}
                          (into [:voice {:name "dux"}] (map (fn [nt] (if (:midi nt) [:note {:pitch (or (:name nt) (api/midi-name (:midi nt))) :dur (:dur nt)}] [:rest {:dur (:dur nt)}])) ns))
                          (into [:voice {:name "comes"}] (comes-line ob (vec (.-comes R)) u strikes))]))
      band-name (fn [x] (cond (>= x 0.999) "a canon" (>= x 0.5) "near imitation" (>= x 0.2) "imitation by motion" :else "free counterpoint"))
      shown (fn [ob st] {:main (str "cac " (name (:op st :partimento)) " · " (.-voices ob) " parts" (when-let [s (style-name ob)] (str " · " s)))
                         :sub (str (if (:count st) (str (:count st) " realizations") "too many to count here")
                                   " · " (.. ob -key -tonic) " " (.. ob -key -mode))})]
  {:class "cac"
   :license "MPL-2.0"
   :doc "Composition assisted by computer on a tree: operations that follow the rules of a style and look ahead, beside mt's mechanical ones (discussion #323; Studies 51–62). cac partimento: a bass in (a tree — its lowest voice; its notes' figures, :fig \"6/5\", if it has them; a note's key, :local \"G major\", if the music is in another there; what a chord has from outside its key its figure says, :fig \"7/♮5\"), the voices above it out, as a tree for a tree box: 4 parts by default (soprano, alto, tenor over the bass; [:voices 3] or 2), realized by the engine (its soft rules: steps rather than leaps, the leading tone up…) — a bang another one, :any any valid one, each as likely — and the realizations counted exactly (outlet 1). The bass written again carries the analysis: the chord made over each note (:fig), its degree (:deg), its key where it is read in another (:local) — the tree box's code window shows them with Analysis. The key: the box's words (cac partimento G, cac partimento e: lower case minor; cac partimento d dorian: a church mode, with its musica ficta), the tree's :key, or guessed from the bass. Its unit is the shortest note of the bass (or [:unit 2]); the even units are strong. Where the bass rests — before its first note, between two, after the last —, every voice rests. The tree says at its root the style it was written in (:style): cac judge reads it by that style unless it is given another. In [:style :continuo-2] it hears the melody too (the voice named melody, or the highest) and writes a keyboard's right hand under it, two voices, saying on outlet 1 what it warns of (:warnings [{:note :unit :voice :rule :why}]: dissonances, the leading tone doubled, octaves and fifths in a row with the melody, its notes outside the chord) and what is no fault (:facts: the right hand above the melody). cac inner: a tree of a melody and a bass in (its highest voice and its lowest; any between them is written anew), the alto and the tenor between them out: up to six alternatives, a row each in the box — its two lines drawn, what it is like, what it costs beside the one the style recommends (★) —, different from one another and not shades of one. A press on a row ([:choose 2], from 0) sends that one to a tree box, which shows it as a ghost with its why until it is kept; a bang the next, :any any valid one. The bass's figures are obeyed; where they leave no way, the box says at which note and why, and whether there is one without them, and offers a continuo in a row, sent only when it is chosen. The melody goes out as it came, and is judged where each unit of the bass starts; where the bass rests, the alto and the tenor rest. Its style is bach-4 ([:style :chorale-4], stricter, without Bach's habits), and the tree says so at its root (:style): cac judge reads it by that style unless it is given another. Outlet 1: the decision, {:chosen :by :why :alternatives [{:id :label :recommended :cost :claims :alto :tenor}] :count …}. cac cadence: a melody in, how its phrase may end: a row a type of cadence in its key ([:cadence :half] the ways of one, [:cadence {:type :authentic :key \"G major\"}] in another key), its chords, its cost beside the one recommended (★); the one chosen (a press, [:choose 1] or [:choose \"plagal\"]) out as the bass's last notes, figured, silent before, with :cadence {:type :key :id} and :passage at the root; what does not fit is said with the note that prevents it. [:passage false]: a whole piece, that ends on its tonic; else a fragment. cac bass: a melody in, whole figured basses out, a row each from the origins of Study 89 (the bridge, counterpoint, a schema, a figure, a prepared 7th), with what each admits above it (:chorale, cac inner's alto and tenor; :continuo); the first sent at once, the others added as they are found, in a Worker. The cadence: the bass's last notes in the tree (cac cadence's, or written by hand and kept as they are), the one of the box's words (cac bass half) or [:cadence …], else the one recommended; [:cadence :any] a bass for each type. A chord a quarter ([:unit 2] a half). Outlet 1: the decision, {:step :chosen :by :why :cadence :alternatives [{:id :label :recommended :cost :names :figs :chorale :continuo}] :refused}. cac figuration: voices over a figured bass in, the notes between their principal ones out, in six levels, who moves on each quarter chosen by the engine (Study 94's, in a Worker) and fixed by hand; each note added carries its :figure. With [:manner :motive], or cac figuration motive, the voices under the melody move with its own motives instead (Study 97's engine, counted in Bach's Orgelbüchlein): each motive can be left out, and a bang draws another. cac prelude: a melody in, a chorale prelude in Bach's manner out (Study 97's whole engine, of the type of the Orgelbüchlein): the melody plain above, and an alto, a tenor and a bass that move under it, with a plan of closes, figures that lead them and voices that are late, each to be changed in the box. cac judge: a tree of voices in, the lowest the bass: where they break the rules, and why (outlet 1), and the tree out with the chords over its bass and :why on the notes that break one. A note without figures takes the chord a partimento player would: the Rule of the Octave's where the bass moves by step through it, a 5/3 where it leaps (a 6/3 on ⑦) and at the start and the end. The voices come in the tree's order, soprano, alto, tenor and bass, and how they are written on staves is the tree box's lens (discussion #380): the open score by default, the tenor in the treble clef an octave down; [:staves 2] asks the box for the closed score (soprano and alto on a treble staff, tenor and bass on a bass staff: [:lens :closed] after the tree), [:staves 4] for the open one. A style chooses the rules: [:style :partimento-2] (or :chorale-4, :partimento-1, :modal-4…) by its name, or one written in EDN that extends another — [:style {:style :free-sevenths :extends [:chorale-4 \"1.0.0\"] :between [[:seventh {:free true}]]}]: a rule named again takes its new parameters, [:rule false] removes it, :voice the style of each voice ({:rules [[:leaps {:line :strict}]]}), :weights the soft rules' weights; a style with its name is defined, and may be named from then on. A style says how many parts it writes. :styles lists them (outlet 1). cac judge with a canon's style ([:style :canon-2], or one that extends it): two voices judged by the canon's rules — each voice's line, and what is between them (parallels, dissonances, suspensions, the imitation) —, unit by unit: the reasons (outlet 1, each with its unit and its voice, the dux, the comes or both) and the voices written again with :why on the notes that break a rule (their analysis layer); the dux the voice that enters first (the lower if together, or [:dux :upper]), k and d read from their entries (or [:k -4], [:d 2]), a canon if the comes enters later, free counterpoint if together (or [:imitation 0.6]). cac imitation: a melody in (a tree — its highest voice, the dux, its unit its shortest note), the comes added under it (or over it), as the comes's engine finds it against the dux given (@kairotic/rules's canon.mjs, the style imitation-2): [:k -7] steps away (−7 an octave below, −4 a 5th below, 7 an octave above), [:d 2] units later, [:imitation 1] a canon (0.6 near, 0.3 by motion, 0 free counterpoint), [:species 4], [:invert 12] (the counterpoint must stand inversion at the 12th); in the key of the tree or [:key \"d dorian\"], with its musica ficta; the comes found by the engine, a bang another, :any any, counted (outlet 1). [:voices 3], [:key \"a minor\"], [:temp 1], [:seed 7], [:unit 1], [:staves 2] change it."
   :usage "cac cadence|bass [authentic|authentic-6|plagal|half|phrygian|deceptive|any] [key] · cac figuration [level 2] [chorales|unbroken|in-turn|in-pairs|inner|melody] · cac figuration motive [varied|airy|running] · cac prelude [free] [airy|running|still] [key] · cac partimento|inner|judge|imitation [voices 4] [key] [temp 0.5] [seed 1] [unit 0] [staves] [style] [k -7] [d 2] [imitation 1] [species] [invert] ([:dux :upper] for cac judge with a canon's style)"
   :io [1 2]
   ;; (cac inner shows its alternatives, a row each)
   :size (fn [b] (let [op (second (str/split (str/trim (or (:text b) "")) #"\s+"))]
                   (cond (= "inner" op) [416 (+ inner-top (* row-h (inc inner-rows)))] (phrase-op? op) [416 (+ inner-top (* two-h phrase-rows))] (= "figuration" op) [416 fig-h] (= "prelude" op) [416 prelude-h] :else [190 46])))
   :on-press true   ; a press: another answer — on a row of cac inner, that one
   :gesture (fn [{:keys [hit] :as m}] (cond (figuration? (:args m)) (figuration-press m) (prelude? (:args m)) (prelude-press m) (number? hit) [:choose hit] (= hit :any) :any :else :bang))
   :args [[:op nil] [:voices 4] [:key nil] [:temp 0.5] [:seed 1] [:unit 0] [:staves nil] [:style nil] [:k -7] [:d 2] [:imitation 1] [:species nil] [:invert nil]]

   ;; ── a task: the kernel over the bass, counted (outside the pure logic) ──
   :tasks {;; cac cadence and cac bass: the phrase, asked of bass.mjs in the box's own Worker (seconds of work); a phrase asked
           ;; for anew stops the one before
           :phrase (fn [{:keys [fresh ask spec args]} box]
                     (-> (api/import-module aside-origins)
                         (.then (fn [m] (.ask m (:id box) ask (clj->js (into [spec] args)) #js {:fresh (boolean fresh)})))
                         (.then #(js->clj % :keywordize-keys true))))
           ;; cac figuration: asked of figuration.mjs, in the same way (what is asked anew is answered after what was)
           :figuration (fn [{:keys [ask spec args]} box]
                         (-> (api/import-module aside-origins)
                             (.then (fn [m] (.ask m (:id box) ask (clj->js (into [spec] args)) #js {:from "figuration.mjs"})))
                             (.then #(js->clj % :keywordize-keys true))))
           ;; cac prelude: asked of prelude.mjs; another melody stops the one before, anything else goes on from what is done
           :prelude (fn [{:keys [fresh spec]} box]
                      (-> (api/import-module aside-origins)
                          (.then (fn [m] (.ask m (:id box) "prelude" #js [(clj->js spec)] #js {:from "prelude.mjs" :fresh (boolean fresh)})))
                          (.then #(js->clj % :keywordize-keys true))))
           :imitate (fn [{:keys [notes key k d imitation species invert style]} _box]
                      (-> (api/import-module canon-origins)
                          (.then (fn [m]
                                   (let [ob (.imitation m (clj->js (cond-> {:notes notes :key key :k k :d d :imitation imitation}
                                                                      species (assoc :species species)
                                                                      invert (assoc :invert (if (number? invert) [invert] invert))
                                                                      style (assoc :style (if (map? style) (clj->js style) style)))))]
                                     ;; counted within count-ms (nil: too long to count here, then found by search)
                                     {:ob ob :count (some-> (.countWithin ob count-ms) str)})))))
           ;; cac inner: the alternatives between a melody and a bass (inner.mjs over the rules' fromOuter)
           :inner (fn [{:keys [spec style]} _box]
                    (-> (js/Promise.all #js [(api/import-module origins) (api/import-module inner-origins) (api/import-module continuo-origins) (api/import-module figures-origins)])
                        (.then (fn [ms]
                                 (let [m (aget ms 0) k (aget ms 1) sj (if (map? style) (clj->js style) style)
                                       spec (update spec :bass #(as-read (aget ms 3) m % (:key spec)))
                                       _ (when (and (map? style) (:style style)) (.defineStyle m sj))
                                       _ (when (.isFree (aget ms 2) m sj) (throw (js/Error. (str (or (:style style) style) " writes no alto and tenor, but a right hand under a free melody: cac partimento writes it"))))
                                       found (.inner k m (clj->js (cond-> (assoc spec :countMs count-ms) sj (assoc :style sj))))]
                                   (cond-> {:found found :any (fn [seed] (.any k found seed))}
                                     ;; no alto and tenor: the same bass as a continuo's, the melody free above it
                                     (empty? (.-alternatives found))
                                     (assoc :continuo (.continuo (aget ms 2) m (clj->js (assoc spec :countMs count-ms))))))))))
           ;; cac judge with a canon's style (canon-2, or one that extends it): two voices judged by the canon's rules —
           ;; another style's engine answers {:bass true}, and the voices are judged over their bass as before
           :judge-two (fn [{:keys [upper lower key style dux k d imitation species invert]} _box]
                        (-> (js/Promise.all #js [(api/import-module origins) (api/import-module canon-origins)])
                            (.then (fn [ms]
                                     (let [m (aget ms 0) c (aget ms 1)
                                           sj (if (map? style) (clj->js style) style)
                                           _ (when (and (map? style) (:style style)) (.defineStyle m sj))]
                                       (if (not= "canon" (.-engine (.resolveStyle m sj)))
                                         {:bass true}
                                         {:judgement (js->clj (.judgeTwo c (clj->js (cond-> {:upper upper :lower lower :key key :style sj}
                                                                                      dux (assoc :dux (name dux)) k (assoc :k k) d (assoc :d d)
                                                                                      imitation (assoc :imitation imitation) species (assoc :species species)
                                                                                      invert (assoc :invert (if (number? invert) [invert] invert)))))
                                                              :keywordize-keys true)}))))))
           :build (fn [{:keys [notes key voices fill count? style tree-style soprano hands]} _box]
                    (-> (js/Promise.all #js [(api/import-module origins) (api/import-module continuo-origins) (api/import-module figures-origins) (api/import-module rests-origins)])
                        (.then (fn [ms]
                                 ;; (a style written with its name is defined: from then on it may be named, and extended)
                                 ;; (the style the tree says, if it writes as many parts as there are now)
                                 ;; (or one more, where its melody is free: it is no part of the style's)
                                 (let [m (aget ms 0) c (aget ms 1) notes (as-read (aget ms 2) m notes key) free? (fn [s] (.isFree c m (clj->js s)))
                                       style (or style (when (and tree-style (contains? (if (free? tree-style) #{3 4} #{(.partsOf m (clj->js tree-style))}) voices)) tree-style))
                                       sj (cond (map? style) (clj->js style) style style)
                                       _ (when (and (map? style) (:style style)) (.defineStyle m sj))
                                       given (cond-> {:bass notes :key key :style sj} (some some? soprano) (assoc :soprano soprano))]
                                   (cond
                                     ;; a continuo's style: the right hand written under the melody, or judged so
                                     (and style (free? style) count?)
                                     {:continuo (.continuo c m (clj->js (cond-> (assoc given :countMs count-ms) voices (assoc :voices voices))))}
                                     (and style (free? style))
                                     (if (= 2 (count hands))
                                       {:judged (js->clj (.judge c m (clj->js (assoc given :top (first hands) :middle (second hands)))) :keywordize-keys true)}
                                       (throw (js/Error. (str (or (:style style) style) ": the bass, the right hand's two voices and a melody or none, not " voices " voices"))))
                                     :else
                                     (let [;; (written, in minor, with the figures' ⑥ and ⑦ and no others; judging takes what is there)
                                           notes (if count? (.onlyWritten (aget ms 2) m notes key) notes)
                                           ob (.fromNotes m (clj->js (cond-> {:notes notes :key key :voices voices :fill fill} sj (assoc :style sj))))
                                           _ (when count? (.sounding (aget ms 2) ob))
                                           ;; counted within count-ms (nil: too long to count here); judging needs no count
                                           n (when count? (if (fn? (.-countWithin ob)) (.countWithin ob count-ms) (.count ob)))]
                                       {:ob ob :count (some-> n str) :module m
                                        ;; (a voice that rests: what sounds is judged, rests.mjs)
                                        :rested (fn [R] (.judge (aget ms 3) m ob R #js {:given (boolean (some some? soprano))}))
                                        ;; (four voices, the highest taken as given: its parallels with the bass are looked at too)
                                        :judged-under (when (and (= voices 4) (some some? soprano)) (fn [R] (.under (aget ms 3) m ob R (or sj js/undefined))))})))))))
           ;; the styles there are: each with its version, the parts it writes, what it extends
           :styles (fn [_ _box]
                     (-> (api/import-module origins)
                         (.then (fn [m]
                                  (into (sorted-map)
                                        (for [[k v] (js->clj (.-STYLES m) :keywordize-keys true)]
                                          [k (cond-> {:version (:version v)}
                                               (.partsOf m (name k)) (assoc :parts (.partsOf m (name k)))
                                               (:extends v) (assoc :extends (:extends v)))]))))))}

   ;; ── data: what was pressed in it, and what for ──
   :model {:empty nil
           :step (fn [d _] d)
           :load (fn [d] (when (map? d) (select-keys d [:of :choose :any :continuo :draw :level :sharing :hold :manner :kind :motives :seed :fixed :frozen :prelude :written :over])))
           :code (fn [id d] (when (seq d) [(str "(keep! " id " " (pr-str d) ")")]))}
   :on-data true

   ;; ── logic ──
   ;; what a person asks of this box (a press on it, the REPL) over the same voices is kept in its data, when it chooses
   ;; something else; what comes by a line is not, nor what the engine chooses by itself
   :receive (fn [{:keys [hand data args state] :as msg}]
             (let [r
              (cond
               (phrase-op? (:op args)) (phrase-receive msg)
               (figuration? args) (figuration-receive msg)
               (prelude? args) (prelude-receive msg)
               :else
               (let [{:keys [inlet value text]} msg st (or state {})
                    op (or (some-> (:op args) name keyword) :partimento)
                    st (assoc st :op op)
                    ;; a change asked for on the way: kept, and the tree done again
                    over? (and (vector? value) (#{:voices :key :temp :seed :unit :staves :style :k :d :imitation :species :invert :dux} (first value)))
                    st (if over? (assoc-in st [:over (first value)] (second value)) st)
                    temp (or (get-in st [:over :temp]) (:temp args) 0.5)
                    arg (fn [k dflt] (let [v (get-in st [:over k] (get args k))] (if (nil? v) dflt v)))
                    build (fn [st tree]
                            (let [vs (voices-of tree) st (assoc (dissoc st :made :chosen) :of (chosen-for st tree text))]
                              (cond
                                (empty? vs) {:state st :show {:main "cac" :sub "✗ no notes in the tree"}}
                                ;; cac imitation: the highest voice is the dux; the comes is found against it
                                (= op :imitation)
                                ;; (every note of it, an added one too: the comes answers them all)
                                (let [dux (bass-of (vec (sort-by :t (mapcat (fn [e] (cons (assoc e :dur (:own e (:dur e))) (:after e))) (last vs)))) (arg :unit nil))
                                      dux (update dux :notes with-rests (:u dux))]
                                  {:state (assoc st :tree tree :dux dux :seed (arg :seed 1))
                                   :show {:main "cac imitation" :sub "counting…"}
                                   :effects [[:imitate {:notes (mapv (fn [nt] {:midi (:midi nt) :units (:units nt)}) (:notes dux))
                                                        :key (key-of st args tree) :k (arg :k -7) :d (arg :d 2) :imitation (arg :imitation 1)
                                                        :species (arg :species nil) :invert (arg :invert nil) :style (style-of st args)}]]})
                                ;; cac judge, two voices, a style: perhaps a canon's (the task says; if not, as below)
                                (and (= op :judge) (= 2 (count vs)) (style-of st args) (not (:bass-judge st)))
                                (let [unit (or (get-in st [:over :unit]) (let [x (:unit args)] (when (and x (pos? x)) x)))
                                      u (or unit (apply min (map :dur (concat (first vs) (second vs)))))
                                      one (fn [ns] (let [b (bass-of ns u)] (update b :notes with-rests u)))
                                      lo (one (first vs)) hi (one (second vs))
                                      notes-of (fn [b] (mapv (fn [nt] {:midi (:midi nt) :units (:units nt)}) (:notes b)))
                                      o (fn [k] (get-in st [:over k]))]
                                  {:state (assoc st :tree tree :two {:u u :upper hi :lower lo})
                                   :show {:main "cac judge" :sub "judging…"}
                                   :effects [[:judge-two {:upper (notes-of hi) :lower (notes-of lo) :key (key-of st args tree) :style (style-of st args)
                                                          :dux (o :dux) :k (o :k) :d (o :d) :imitation (o :imitation) :species (o :species) :invert (o :invert)}]]})
                                ;; cac inner: the highest voice the melody, the lowest the bass, any between them written
                                ;; anew; the melody read where each unit of the bass starts, as cac judge reads it
                                (= op :inner)
                                (if (< (count vs) 2)
                                  {:state st :show {:main "cac inner" :sub "✗ a melody and a bass: two voices"}}
                                  (let [melody (melody-of vs)
                                        bass (silences (bass-of (first vs) (or (get-in st [:over :unit]) (:unit args))) tree)
                                        us (units-of bass) starts (map :t us)
                                        heard (heard-at melody us)]
                                    {:state (assoc st :tree tree :bass bass :melody melody :seed (arg :seed 1) :staves (:staves args) :written-in (style-of st args)
                                                   :silent (count (remove some? heard))
                                                   :between (count (remove (fn [e] (some #(and (<= (- (:t e) 1e-6) %) (< (+ % 1e-6) (+ (:t e) (:dur e)))) starts)) melody)))
                                     :show {:main "cac inner" :sub "counting…"}
                                     :effects [[:inner {:style (style-of st args)
                                                        :spec {:soprano heard :bass (mapv #(dissoc % :t :dur :rest :own :after) (:notes bass))
                                                               :key (key-of st args tree) :seed (arg :seed 1) :want inner-rows}}]]}))
                                :else
                                (let [style (style-of st args)
                                      ;; (a style says how many parts it writes, unless [:voices n] asks)
                                      n (cond (= op :judge) (count vs) (and style (nil? (get-in st [:over :voices]))) nil :else (voices-n st args))
                                      bass (silences (bass-of (first vs) (or (get-in st [:over :unit]) (:unit args))) tree)
                                      ;; (a melody, for a style that leaves it free: judging, the voice named so, or the
                                      ;; highest of four; the others are the right hand)
                                      melody (when (next vs) (let [v (melody-of vs)] (when (or (not= op :judge) (= n 4) (= "melody" (:voice (first v)))) v)))
                                      us (units-of bass)]
                                  (cond
                                    (and n (not (#{2 3 4} n))) {:state st :show {:main "cac judge" :sub (str "✗ " n " voices: 2, 3 or 4")}}
                                    :else
                                    {:state (assoc st :tree tree :bass bass :uppers (vec (rest vs)) :n n :seed (or (get-in st [:over :seed]) (:seed args) 1)
                                                    :staves (:staves args) :written-in style :melody melody)
                                     :show {:main (str "cac " (name op)) :sub "counting…"}
                                     :effects [[:build {:notes (mapv #(-> % (assoc :spelt (:name %)) (dissoc :t :dur :name :rest :own :after)) (:notes bass)) :key (key-of st args tree) :voices n :fill (not= op :judge)
                                                        :count? (not= op :judge) :style style
                                                        :soprano (when melody (heard-at melody us))
                                                        :hands (when (= op :judge) (mapv #(heard-at % us) (reverse (remove #(= % melody) (rest vs)))))
                                                        :tree-style (when (and (= op :judge) (nil? style)) (tree-style tree))}]]})))))
                    ;; cac inner: alternative i sent out — its tree, and the decision as docs/engines.md writes a trace
                    offer (fn [st i by]
                            (let [ob (:ob st) alts (:alts st) a (nth alts i) k (.-key ob)
                                  names-of (fn [codes] (mapv #(.spell ob %) codes))
                                  midis (fn [codes] (mapv #(.midi ob %) codes))]
                              {:state (assoc st :chosen i)
                               :show {:main (str "cac inner · " (style-name ob))
                                      :sub (str (if (:count st) (str (:count st) " ways") "too many ways to count here") " · " (.-tonic k) " " (.-mode k)
                                                " · " (:why a))
                                      :rows (mapv (fn [a] {:label (:label a) :cost (:cost a) :any (:any a) :warning (:warning a) :alto (midis (.-alto (:R a))) :tenor (midis (.-tenor (:R a)))}) alts)
                                      :chosen i}
                               :out (into [[1 (cond-> {:step :inner-voices :place {:id "inner" :label "alto and tenor"}
                                                       :chosen (:id a) :by by :why (:why a) :remain (count alts)
                                                       :alternatives (vec (map-indexed (fn [j {:keys [id label cost claims why warning R]}]
                                                                                         (cond-> {:id id :label label :recommended (zero? j) :cost cost :why why :claims claims
                                                                                                  :alto (names-of (.-alto R)) :tenor (names-of (.-tenor R))}
                                                                                           warning (assoc :warning warning)))
                                                                                       alts))
                                                       :refused []
                                                       :count (or (:count st) "too many to count here") :key (str (.-tonic k) " " (.-mode k)) :style (style-name ob)}
                                                (pos? (:silent st)) (assoc :silent (:silent st))
                                                (pos? (:between st)) (assoc :between (:between st)))]
                                           [0 (inner-tree ob st a)]]
                                          (lens-msg st))}))
                    alt-of (fn [a] (-> (js->clj a :keywordize-keys true) (select-keys [:id :label :cost :claims :why :warning])
                                       (update :cost #(/ (js/Math.round (* 100 %)) 100)) (assoc :R (.-R a))))
                    ;; the first seed there is, and how a realization is drawn
                    seed-0 (arg :seed 1) next-seed (fn [x] (mod (* (or x 1) 48271) 2147483647)) drawn-by (fn [how] (if (= how :any) :any :engine))
                    ;; a continuo: a realization, another than the last one drawn (freer each time it comes out the same: a
                    ;; short phrase has few the engine likes), or any valid one
                    draw-at (fn [st {:keys [seed how j] :as made}]
                              (some-> (js->clj (.draw (:continuo st) #js {:seed (+ (* 7919 j) seed) :temp (* temp (inc (/ j 2))) :any (= how :any)}) :keywordize-keys true) (assoc :made made)))
                    draw-one (fn [st how]
                               (loop [j 0]
                                 (let [d (draw-at st {:seed (:seed st 1) :how (drawn-by how) :j j})]
                                   (if (and d (< j 11) (= (:R d) (:R (:drawn st)))) (recur (inc j)) d))))
                    in-key (fn [ob] (str (.. ob -key -tonic) " " (.. ob -key -mode)))
                    said (fn [ob d] {:warnings (notes-of-units ob (:warnings d)) :facts (notes-of-units ob (:facts d))})
                    continuo-row (fn [ob d] {:label "continuo · right hand, 2 voices" :side (how-many (count (:warnings d)))
                                             :alto (mapv #(.midi ob %) (get-in d [:R :top])) :tenor (mapv #(.midi ob %) (get-in d [:R :middle]))})
                    send-continuo (fn [st d by]
                                    (let [ob (.-ob (:continuo st)) n (.-count (:continuo st)) w (how-many (count (:warnings d))) inner (= op :inner)
                                          why (str "a keyboard's right hand, the melody free above it · " w
                                                   (when (seq (:warnings d)) (str ": " (str/join "; " (distinct (map :why (:warnings d))))))
                                                   (when inner (str " · " (:no st))))
                                          tree (continuo-tree ob st (clj->js (:R d)) (:warnings d))]
                                      {:state (assoc st :drawn d :made (:made d) :sent true :seed (next-seed (:seed (:made d))))
                                       :show (cond-> {:main (str "cac " (name op) " · " (.-style (.-style ob))) :sub (if inner why (str (in-key ob) " · " w))}
                                               inner (assoc :rows [(continuo-row ob d)] :chosen 0))
                                       :out (into [[1 (merge {:count (or n "too many to count here") :key (in-key ob) :style (style-name ob)}
                                                             (when inner {:step :inner-voices :place {:id "inner" :label "alto and tenor"} :chosen "continuo" :by by :why why
                                                                          :alternatives [{:id "continuo" :label "a continuo's right hand"}] :refused [{:id "alto and tenor" :why (:no st)}]})
                                                             (said ob d))]
                                                   [0 (cond-> tree inner (with-meta {:why (str "cac inner: a continuo's right hand, 2 voices, the melody free above it (" w ")")}))]]
                                                  (lens-msg st))}))
                    emit-continuo (fn [st how]
                                    (if-let [d (if (map? how) (draw-at st how) (draw-one st how))]
                                      (send-continuo st d (if (map? how) :musician :engine))
                                      (let [c (:continuo st) ob (.-ob c) where (dead-words ob st (.-dead c))
                                            why (if (nil? (.-count c)) "too long: no continuo found in time" (str "no continuo over this bass" (when where (str " — " where))))]
                                        {:state (dissoc st :continuo) :show {:main (str "cac " (name op)) :sub (str "✗ " why)}
                                         :out [[1 {:count (.-count c) :why why}]]})))
                    ;; cac inner's alternatives: the one the data keep (one drawn by chance, drawn again), or the first
                    any-one (fn [st seed by]
                              (if-let [a ((:any st) seed)]
                                (let [alts (conj (vec (remove :any (:alts st))) (assoc (alt-of a) :any true :seed seed))]
                                  (offer (assoc st :alts alts :seed (next-seed seed)) (dec (count alts)) by))
                                {:state st}))
                    settle (fn [st]
                             (let [seed (kept-of st data :draw :any) i (when-let [id (kept-of st data :pick :choose)] (place-of (:alts st) id))]
                               (cond seed (any-one st seed :musician) i (offer st i :musician) :else (offer st 0 :engine))))
                    found (fn [st {:keys [found any continuo]}]
                            (let [ob (.-ob found) alts (mapv alt-of (.-alternatives found)) st (assoc st :ob ob :count (.-count found) :alts alts :any any)
                                  ;; no alto and tenor: why, and a continuo as a row, sent only when it is chosen
                                  no (fn [why more]
                                       (let [st (assoc (dissoc st :ob :any) :continuo continuo :no why) made (when continuo (kept-of st data :draw :continuo))
                                             d (when continuo (if made (draw-at st made) (draw-one st :engine))) ob (some-> continuo .-ob)]
                                        (if (and d made)
                                         (send-continuo st d :musician)
                                         {:state (if d (assoc st :drawn d) (dissoc st :continuo))
                                          :show (cond-> {:main "cac inner" :sub (str "✗ " why)} d (assoc :rows [(continuo-row ob d)]))
                                          :out [[1 (cond-> (merge {:count 0 :why why} more)
                                                     d (assoc :chosen nil :alternatives [(merge {:id "continuo" :label "a continuo's right hand" :style (style-name ob)
                                                                                                 :why (str "a keyboard's right hand, the melody free above it: " (how-many (count (:warnings d))))}
                                                                                                (said ob d))]))]]})))]
                              (cond
                                (seq (.-unknown found))
                                (no (str "a note of the melody is not in the key: " (str/join ", " (distinct (map (fn [t] (let [e (at (:melody st) (:t (nth (units-of (:bass st)) t)))] (or (:name e) (api/midi-name (:pitch e))))) (.-unknown found))))) nil)
                                (seq alts) (settle st)
                                (.-late found) (no "too many to count here, and no voices found in time" {:count nil})
                                :else (let [d (.-dead found) where (dead-words ob st d)]
                                        (no (str "no alto and tenor between them" (when where (str " — " where))
                                                 (when (.-figures found) "; without the bass's figures there is a way"))
                                            (cond-> {:figures (boolean (.-figures found))} d (assoc :note (inc (.-note d)))))))))
                    ;; one realization, or the judgement, sent out
                    emit (fn [st how]
                           (let [ob (:ob st)]
                             (cond
                               (= op :imitation)
                               (let [r (rng (:seed st 1))
                                     ;; (not counted — too long here —: found by search, or none in time)
                                     R (cond
                                         (nil? (:count st)) (try (.search ob #js {:temp (if (= how :any) (max 2 temp) temp) :r r :ms search-ms})
                                                                 (catch :default e (if (.-tooLong e) nil (throw e))))
                                         (not= "0" (:count st)) (if (= how :any) (.sample ob r) (.engine ob #js {:temp temp :r r})))
                                     info {:count (or (:count st) "too many to count here") :k (.-k ob) :d (.-d ob) :imitation (band-name (arg :imitation 1))
                                           :key (str (.. ob -K -tonic) " " (.. ob -K -mode))}]
                                 (cond
                                   (seq (.-unknown ob))
                                   {:state st :show {:main "cac imitation" :sub (str "✗ out of the key: " (first (.-unknown ob)))}
                                    :out [[1 (assoc info :count 0 :why (str "notes out of the key: " (apply str (interpose ", " (.-unknown ob)))))]]}
                                   (and (nil? R) (nil? (:count st)))
                                   {:state st :show {:main "cac imitation" :sub "✗ too long: no comes found in time"}
                                    :out [[1 (assoc info :count nil :why "too many to count here, and no comes found in time")]]}
                                   (nil? R)
                                   {:state st :show {:main "cac imitation" :sub (str "✗ no comes: " (band-name (arg :imitation 1)) " · k " (.-k ob) " · d " (.-d ob))}
                                    :out [[1 (assoc info :count 0 :why "no comes for this dux: another k or d, a freer imitation")]]}
                                   :else
                                   {:state (assoc st :made {:seed (:seed st 1) :how (drawn-by how)} :seed (next-seed (:seed st)))
                                    :show {:main (str "cac imitation · " (band-name (arg :imitation 1)))
                                           :sub (str (or (:count st) "too many to count:") " comes · k " (.-k ob) " · d " (.-d ob) " · " (.. ob -K -tonic) " " (.. ob -K -mode))}
                                    :out (into [[1 info] [0 (imitation-tree ob st R)]] (lens-msg st))}))
                               (= op :judge)
                               (let [ks (kernel-keys (:n st))
                                     ;; each upper voice, at the start of each unit: the note sounding then (at)
                                     ;; (where the bass rests there is no unit: nothing is judged there)
                                     heard (mapv (fn [ns] (mapv #(at ns (:t %)) (units-of (:bass st)))) (:uppers st))
                                     codes (mapv (fn [es] (mapv #(some->> % :pitch (.code ob)) es)) heard)
                                     R (clj->js (zipmap (reverse ks) codes))
                                     ;; a note the key does not have is said; where a voice rests, the others are judged
                                     foreign (first (sort-by first (for [[k es cs] (map vector (reverse ks) heard codes) [i e c] (map vector (range) es cs) :when (and e (nil? c))] [i k e])))
                                     rested (when (and (nil? foreign) (some #(some nil? %) codes)) (js->clj ((:rested st) R) :keywordize-keys true))
                                     why (cond foreign (let [[i k e] foreign] (str "unit " (inc i) ": a note out of the key, " (or (:name e) (api/midi-name (:pitch e))) " (the " k ")"))
                                               rested (:why rested)
                                               (:judged-under st) ((:judged-under st) R)
                                               :else (.judge ob R))
                                     chords (cond foreign nil rested (:chords rested) :else (some-> (.chords ob R) js->clj))
                                     silent (:silent rested)]
                                 {:state st :show {:main (str "cac judge" (when-let [s (some-> (.-style ob) .-style)] (str " · " s))) :sub (str (if why (str "✗ " why) "✓ by the rules") (silences-said silent))}
                                  :out [[1 (cond-> {:ok (nil? why) :style (style-name ob) :why why :chords chords} (seq silent) (assoc :silent (from-1 silent)))]]})
                               :else
                               (let [r (rng (:seed st 1))
                                     ;; not counted (too many): found by search — :any with more chance in its order
                                     R (if (nil? (:count st))
                                         (try (.search ob #js {:temp (if (= how :any) (max 2 temp) temp) :r r :ms search-ms})
                                              (catch :default e (if (.-tooLong e) :too-long (throw e))))
                                         (if (= how :any) (.sample ob r) (.engine ob #js {:temp temp :r r})))]
                                 (cond
                                   (= R :too-long)
                                   {:state st :show {:main "cac partimento" :sub "✗ too long: no realization found in time"}
                                    :out [[1 {:count nil :why "too many to count here, and no realization found in time"}]]}
                                   (nil? R)
                                   ;; where it dies, and why: for whoever wrote the bass (a person, or Claude)
                                   (let [d (when (fn? (.-deadEnd ob)) (try (.deadEnd ob) (catch :default _ nil)))
                                         where (dead-words ob st d)
                                         why (str "no realization over this bass" (when where (str " — " where)))]
                                     {:state st :show {:main "cac partimento" :sub (str "✗ " why)}
                                      :out [[1 (cond-> {:count 0 :why why} d (assoc :note (inc (.-note d))))]]})
                                   :else
                                   {:state (assoc st :made {:seed (:seed st 1) :how (drawn-by how)} :seed (next-seed (:seed st)))
                                    :show (shown ob st)
                                    :out (into [[1 (cond-> {:count (or (:count st) "too many to count here") :key (str (.. ob -key -tonic) " " (.. ob -key -mode))
                                                            :style (style-name ob)}
                                                     (seq (.-unknown ob)) (assoc :unknown (js->clj (.-unknown ob))))]
                                                [0 (realization ob st (:bass st) R)]]
                                               (lens-msg st))})))))
                    ;; the realization the data keep, or the first
                    again (fn [st] (let [made (kept-of st data :draw :draw)]
                                     (if (:continuo st) (emit-continuo (assoc (dissoc st :drawn) :seed seed-0) (or made :engine)) (emit (assoc st :seed (or (:seed made) seed-0)) (or (:how made) :engine)))))]
                (cond
                  ;; the data changed (⌘Z, a moment of the history): what they keep now
                  (= inlet :data)
                  (cond (or (nil? (:tree st)) (= op :judge) (= value (keeps st args))) {:state st}
                        (and (= op :inner) (:ob st)) (settle st)
                        (= op :inner) (if (:continuo st) (build (dissoc st :continuo :drawn :sent) (:tree st)) {:state st})
                        (or (:ob st) (:continuo st)) (again st)
                        :else {:state st})
                  ;; the kernel counted: kept, and the first realization (or the judgement) sent
                  ;; the styles listed (outlet 1)
                  (and (= inlet :task) (= :styles (:task value)))
                  (if (:error value) {:state st :show {:main "cac" :sub (str "✗ " (:error value))}} {:state st :out [[1 {:styles (:value value)}]]})
                  (= value :styles) {:state st :effects [[:styles {}]]}
                  ;; two voices judged by a canon's rules: where they break them, and why (outlet 1), and the voices written
                  ;; again with :why on the notes that break one (their analysis layer)
                  (and (= inlet :task) (= :judge-two (:task value)))
                  (cond
                    (:error value) {:state st :show {:main "cac judge" :sub (str "✗ " (:error value))}}
                    (:bass (:value value)) (build (dissoc (assoc st :bass-judge true) :ob) (:tree st))
                    :else
                    (let [J (:judgement (:value value)) {:keys [upper lower]} (:two st) dv (:dux J)
                          write (fn [b vname]
                                  (let [role (if (= vname dv) "dux" "comes")
                                        rs (filter #(#{role "both"} (:voice %)) (:reasons J))]
                                    (into [:voice {:name role}]
                                          (map (fn [s nt]
                                                 (let [w (seq (distinct (keep #(when (and (<= s (:unit %)) (< (:unit %) (+ s (:units nt)))) (:why %)) rs)))
                                                       a (cond-> {:dur (:dur nt)} w (assoc :why (str/join "; " w)))]
                                                   (if (:midi nt) [:note (assoc a :pitch (or (:name nt) (api/midi-name (:midi nt))))] [:rest a])))
                                               (reductions + 0 (map :units (:notes b))) (:notes b)))))
                          ;; (from the highest voice down, whichever is the dux)
                          voices [(write upper "upper") (write lower "lower")]]
                      {:state (dissoc st :bass-judge)
                       :show {:main (str "cac judge · " (:style J))
                              :sub (cond (:ok J) (str "✓ by the rules · " (:imitation J) " · k " (:k J) " · d " (:d J))
                                         (:reasons J) (str "✗ " (count (:reasons J)) " · " (:why J))
                                         :else (str "✗ " (:why J)))}
                       :out (cond-> [[1 (-> (select-keys J [:ok :why :dux :k :d :imitation :key :style])
                                            (assoc :reasons (mapv #(update % :unit inc) (:reasons J)))
                                            (cond-> (seq (:unknown J)) (assoc :unknown (:unknown J))))]]
                              (:dux J) (conj [0 (into [:piece {:key (:key J)}] voices)]))}))
                  (and (= inlet :task) (= :inner (:task value)) (not (:error value))) (found st (:value value))
                  ;; a continuo's style: written, or judged — what it warns of beside whether it keeps the rules, and the
                  ;; voices written again with each :why on its note
                  (and (= inlet :task) (:continuo (:value value))) (again (assoc st :continuo (:continuo (:value value))))
                  (and (= inlet :task) (:judged (:value value)))
                  (let [{:keys [ok why warnings facts chords style version silent]} (:judged (:value value)) bass (:bass st) us (units-of bass)
                        nth-note (vec (mapcat (fn [i nt] (repeat (:units nt) (inc i))) (range) (:notes bass)))
                        out-of (fn [xs] (mapv #(assoc % :note (nth nth-note (:unit %)) :unit (inc (:unit %))) xs))
                        hands (reverse (remove #(= % (:melody st)) (:uppers st)))
                        voices (concat (when (:melody st) [["melody" (:melody st)]]) (map vector ["right hand 1" "right hand 2"] hands) [["bass" (:notes bass)]])]
                    {:state st
                     :show {:main (str "cac judge · " style) :sub (if ok (str "✓ by the rules · " (how-many (count warnings)) (silences-said silent)) (str "✗ " why (silences-said silent)))}
                     :out [[1 {:ok ok :style (str style (when version (str " " version))) :why why :warnings (out-of warnings) :facts (out-of facts) :chords chords :silent (from-1 silent)}]
                           [0 (into [:piece (merge {:style (or (style-of st args) (tree-style (:tree st)))} (select-keys (api/tree-attrs (:tree st)) [:key]))]
                                    (map (fn [[nm ns]] (with-whys (into [:voice {:name nm}] (given-line (if (= nm "bass") (map #(cond-> (assoc % :pitch (:midi %)) (:key %) (assoc :local (:key %)) (nil? (:fig %)) (dissoc :fig)) ns) ns) (:u bass) (tree-end (:tree st))))
                                                                  us (filter #(= nm (:voice %)) warnings)))
                                         voices))]]})
                  (= inlet :task)
                  (if (:error value)
                    {:state st :show {:main (str "cac " (name op)) :sub (str "✗ " (:error value))}}
                    (again (assoc st :ob (:ob (:value value)) :rested (:rested (:value value)) :judged-under (:judged-under (:value value)) :count (:count (:value value)))))
                  ;; (a change first: [:voices 3] is a vector with a keyword first, as a tree's node is)
                  over? (if (:tree st) (build (dissoc st :ob :bass-judge :continuo :drawn :sent) (:tree st)) {:state st})
                  ;; the continuo cac inner offers: sent when it is chosen (its row, [:choose 0] or [:choose "continuo"]), and
                  ;; from then on a bang writes another
                  (and (= op :inner) (:continuo st) (vector? value) (= :choose (first value)))
                  (if (some #(= % (second value)) [0 "continuo"]) (send-continuo st (:drawn st) :musician) {:state st})
                  (and (:continuo st) (#{:bang :engine :any} value)) (if (or (:sent st) (not= op :inner)) (emit-continuo st value) {:state st})
                  ;; cac inner's alternatives: one by its place (from 0) or its id, the next, any other valid one
                  (and (vector? value) (= :choose (first value)))
                  (let [x (second value) alts (when (and (= op :inner) (:ob st)) (:alts st))
                        i (if (number? x) x (first (keep-indexed (fn [i a] (when (= x (:id a)) i)) alts)))]
                    (if (get alts i) (offer st i :musician) {:state st}))
                  (and (= op :inner) (:ob st) (#{:bang :engine} value)) (offer st (mod (inc (:chosen st)) (count (:alts st))) :engine)
                  (and (= op :inner) (:ob st) (= value :any))
                  (any-one st (:seed st) :engine)
                  ;; a tree: the given
                  (api/tree? value) (build (dissoc st :ob :bass-judge :continuo :drawn :sent) value)
                  (nil? (:ob st)) {:state st}
                  (= value :any) (emit st :any)
                  (#{:bang :engine} value) (emit st :engine)
                  :else {:state st})))
                   now (keeps (:state r) args)
                   op (or (some-> (:op args) name keyword) :partimento) given (:tree (:state r))
                   ;; (a prelude has bars of its own, its melody often longer than it was given)
                   as (fn [o] (if (and given (not= op :prelude) (= 0 (first o)) (vector? (second o)) (= :piece (first (second o)))) [0 (as-given op given (second o))] o))]
               (cond-> r
                 (seq (:out r)) (update :out #(mapv as %))
                 (and hand (contains? r :state) (= (:tree state) (:tree (:state r))) (not= now (keeps state args)) (not= now data) (or now (figuration? args) (prelude? args)))
                 (update :effects (fnil conj []) [:keep now :hand]))))

   ;; ── view ──
   ;; what it says; and for cac inner a row an alternative, to press: its alto and its tenor drawn as steps, what it is
   ;; like, what it costs beside the one the style recommends (★); the chosen one outlined
   :draw (fn [{:keys [shown args]}]
          (cond
           (figuration? args) (figuration-draw (when (map? shown) shown))
           (prelude? args) (prelude-draw (when (map? shown) shown))
           :else
           (let [{:keys [main sub rows chosen]} (when (map? shown) shown) phrase (phrase-op? (:op args)) wide (or phrase (inner? args)) w (if wide 412 186)
                 told (or sub (cond phrase "a tree of a melody in" wide "a tree of a melody and a bass in" :else "a tree in"))]
             (concat
              [[:rect {:x 2 :y 2 :w w :h (if wide (- inner-top 4) 42) :r 3 :stroke :grid :fill :bg}]
               [:text {:x 10 :y 20 :size (if (and (not wide) (> (count main) 22)) 11 13)} (or main "cac")]]
              (map-indexed (fn [i l] [:text {:x 10 :y (+ 36 (* i 12)) :size 9 :fill :soft} l]) (if wide (wrap told 71 3) [told]))
              ;; a row a cadence, or a bass: its line under the melody's span, what it is, its figures, its cost beside ★, and
              ;; what it admits above it
              (when (and phrase (seq rows))
                (let [all (mapcat :line rows) lo (apply min all) hi (apply max all)]
                  (map-indexed (fn [k r]
                                 (let [y (+ inner-top (* k two-h)) on (= k chosen) dx (/ 84 (max 1 (:of r)))]
                                   [:group {:hit k}
                                   [[:rect {:x 2 :y y :w w :h (- two-h 3) :r 4 :stroke (if on :accent :grid) :weight (if on 2 1) :fill :grid}]
                                    (steps (:line r) lo hi (+ 10 (* dx (:from r))) (+ y 4) (* dx (count (:line r))) {:stroke :ink :weight 1.5})
                                    [:text {:x 104 :y (+ y 13) :size 10} (:label r)]
                                    [:text {:x 104 :y (+ y 24) :size 8 :fill :soft} (let [x (:two r) n (if (:side2 r) 40 60)] (if (> (count x) n) (str (subs x 0 n) " …") x))]
                                    [:text {:x 406 :y (+ y 13) :anchor :end :size 9 :fill :soft} (or (:side r) "")]
                                    [:text {:x 406 :y (+ y 24) :anchor :end :size 8 :fill :soft} (or (:side2 r) "")]]]))
                               rows)))
              (when (and wide (not phrase))
                (let [given (vec (remove :any rows)) other (first (filter :any rows))
                      all (mapcat (fn [r] (concat (:alto r) (:tenor r))) rows)
                      lo (when (seq all) (apply min all)) hi (when (seq all) (apply max all))
                      row (fn [slot k r text]
                            (let [y (+ inner-top (* slot row-h)) on (and r (= k chosen))]
                              [:group {:hit (if r k :any)}
                               (cond-> [[:rect {:x 2 :y y :w w :h (- row-h 3) :r 4 :stroke (if on :accent :grid) :weight (if on 2 1) :fill :grid}]
                                        [:text {:x 104 :y (+ y 13) :size 10} text]]
                                 r (conj (steps (:alto r) lo hi 10 y 84 {:stroke :ink :weight 1.5})
                                         (steps (:tenor r) lo hi 10 y 84 {:stroke :soft :weight 1.5})
                                         [:text {:x 406 :y (+ y 13) :anchor :end :size 9 :fill :soft}
                                          (if (or (:side r) (zero? k)) (or (:side r) "★") (str "+" (.toFixed (- (:cost r) (:cost (first rows))) 1)))]))]))]
                  (concat (map-indexed (fn [k r] (row k k r (str (when (:warning r) "⚠ ") (:label r)))) given)
                          (when (and (seq given) (not (:side (first given))))
                            [(row inner-rows (count given) other (if other (str "any: " (:label other)) "any other valid one"))]))))))))})
