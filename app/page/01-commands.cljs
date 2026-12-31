;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · the page, part 2 of 12: commands
;; The page's ClojureScript, in the order it is evaluated (app/index.html lists the files).

(in-ns 'user)

;; ───────────────────────── commands ─────────────────────────

(defonce ui (atom {:sel nil :drag nil :wire nil :hover-in nil :dirty false :hist [] :hidx nil :follow nil}))

(def nothing-chosen
  "What is chosen in the patch on screen, let go: it is merged into ui when another patch comes on screen (a line, a
   work, an embedded patch). A cursor left in a tree of the other one would go on taking the keys, Esc among them."
  {:sel nil :insp nil :nsel nil :tsel nil :ccur nil :calts nil :ctouch nil})

;; What is selected: [:box id] · [:boxes #{id …}] (several, by ⇧+click or a frame) · [:line l] · nil.
;; :insp is the box whose inspector is open (⌘/Ctrl+click): a plain click selects and moves, nothing more.

(defn sel-ids
  "The boxes selected now (a set)."
  []
  (let [[kind v] (:sel @ui)] (case kind :box #{v} :boxes v #{})))

(defn sel-of
  "The selection made of these boxes."
  [ids]
  (case (count ids) 0 nil 1 [:box (first ids)] [:boxes (set ids)]))

(defn fail [msg] (throw (js/Error. msg)))

(defonce tried (atom nil))   ; the events of a try (`with`, 29-db.cljs) while it runs, or nil

(defn resolve-ev
  "An event with the boxes it names by their live-code names (:osc) named by their ids (:b7), as the history keeps them."
  [[op & args :as ev]]
  (case op
    (:connect :disconnect) (let [[a o b i] args] [op (rid a) o (rid b) i])
    (:batch :load :clear :mark :layer :annot :box) ev
    (if (keyword? (first args)) (into [op (rid (first args))] (rest args)) ev)))

(defn dispatch-root!
  "An event of the whole work (its ids already lead from the top: [:in :b5 …] for a sub-patch), wherever the
   view is: to the scratch patch, to the take in Perform, or to the history."
  [ev]
  (cond
    ;; a scratch patch (build, or a try with `with`, #382): what is tried is also written down
    @scratch (do (swap! scratch step ev) (when @tried (swap! tried conj ev)))
    @perf (perform-event! ev)
    (= :connecting (:mode @hist)) (fail "Still connecting to the shared history; try again in a moment.")
    (= :none (:mode @hist)) (fail "Open or create a work from the session manager.")
    :else (do (when (:follow @ui) (swap! ui assoc :follow nil))
              (commit! ev))))

(defn dispatch! [ev] (dispatch-root! (wrap-in (cmd-path) (resolve-ev ev))))

(declare ensure-class!)

(defn need-box [id]
  (or (get-in (current) [:boxes (rid id)]) (fail (str "There is no box " id))))

(defn next-id []
  (let [nums (keep (fn [k] (let [m (re-matches #"b(\d+)" (name k))] (when m (js/parseInt (second m) 10))))
                   (keys (:boxes (current))))]
    (keyword (str "b" (inc (if (seq nums) (apply max nums) 0))))))

(defn auto-pos []
  (let [n (count (:boxes (current)))]
    [(+ 40 (* 24 (mod n 12))) (+ 40 (* 36 (mod n 12)))]))

(defn dispatch-all!
  "Several events as one event of the history (nothing if there are none)."
  [evs] (when-let [e (rel/as-event evs)] (dispatch! e)))

;; adc~ and dac~ live only in main, the work's own patch (#650): in a line, sound comes in by inlet~ and goes out by
;; outlet~, and the box that uses it is wired in main. One written by hand in a line becomes its port, and says so.

(defn line-io-text
  "Text t as a box of the patch on screen takes it: adc~ and dac~ in a line other than main become inlet~ and
   outlet~ (one box: a port per channel is a box each), with a word in the REPL."
  [t]
  (let [k (klass (str t))]
    (if (and (#{"adc~" "dac~"} k) (not= main-line (active-line)) (not @scratch) (not @perf))
      (let [to (if (= k "dac~") "outlet~" "inlet~")]
        (repl-print! "out" (esc (str "; " k " lives only in main: in a line, sound " (if (= k "dac~") "goes out by" "comes in by") " " to
                                     " (one per channel), and main wires the box that uses it. Written as " to ".")))
        to)
      t)))

(defn- box-with-id [id text x y]
   (when-not (keyword? id) (fail "A box id is a keyword, e.g. :b3"))
   (check-ref-text! text)
   (forget-box! id)
   (make-ref-line! nil (str text))
   (dispatch! [:box id (str text) (js/Math.round x) (js/Math.round y)])
   (ensure-class! text)
   id)

(defn named-box
  "The box live code calls nm (discussion #407): made the first time, as one event with its name; then the same box,
   with its text (and place, if given) changed if they changed. Returns its id."
  [nm text x y]
  (check-ref-text! text)
  (let [t (str (line-io-text text)) id (rid nm) b (get-in (current) [:boxes id])]
    (if b
      (let [evs (cond-> []
                  (not= t (:text b)) (conj [:text id t])
                  (and (number? x) (number? y) (not= [(js/Math.round x) (js/Math.round y)] [(:x b) (:y b)]))
                  (conj [:move id (js/Math.round x) (js/Math.round y)]))]
        (when (seq evs)
          (when (and (not= t (:text b)) (not @scratch)) (eng/retext! (fid id) (:text b) t) (swap! forgotten-now assoc (fid id) t))
          (dispatch-all! (if (and (not= t (:text b)) (make-ref-line! id t)) (conj evs [:data id nil]) evs))
          (ensure-class! t))
        id)
      (let [id (next-id) [x y] (if (and (number? x) (number? y)) [x y] (auto-pos))]
        (forget-box! id)
        (make-ref-line! nil t)
        (dispatch-all! [[:box id t (js/Math.round x) (js/Math.round y)] [:name id nm]])
        (ensure-class! t)
        id))))

(defn name-box
  "Gives box id the name live code calls it by (discussion #407): (name-box :b3 :osc); nil takes it away. A name is
   one box's: given to another, it leaves the first."
  [id nm]
  (need-box id)
  (when-not (or (nil? nm) (live-name? nm)) (fail "A name is a keyword that is not a box id: :osc, :lead (not :b3)"))
  (dispatch! [:name id nm])
  (rid id))

(def typed-repl "True while a line written by hand in the REPL runs." (atom false))
(declare auto-ref-text)
(defn- typed-text
  "A bare `patch` written by hand in the REPL gets a line of its own, @p1…, as in the field (#650); the work's code
   (boxes with their id) and live code keep their embedded patches."
  [text] (if @typed-repl (auto-ref-text text) text))

(defn box
  "Makes a box: (box \"osc~ 440\"), (box \"osc~ 440\" 40 120), or with its id, (box :b3 \"osc~ 440\" 40 120). Returns
   its id. With a name instead of an id, (box :osc \"osc~ 440\"), it is the box live code calls :osc (#407): made the
   first time, the same box after, its text changed if it changed."
  ([text] (let [[x y] (auto-pos)] (box (next-id) (typed-text text) x y)))
  ([nm text] (when-not (live-name? nm) (fail "A name is a keyword that is not a box id: :osc, :lead (not :b3)"))
   (named-box nm text nil nil))
  ([text x y] (box (next-id) (typed-text text) x y))
  ([id text x y]
   (when-not (keyword? id) (fail "A box id is a keyword, e.g. :b3"))
   (if (live-name? id)
     (named-box id text x y)
     (box-with-id id (line-io-text text) x y))))


(defn connect
  "Connects outlet o of box a to inlet i of box b: (connect :b1 0 :b2 0)."
  [a o b i]
  (let [[_ outs] (io (need-box a))
        [ins _] (io (need-box b))]
    ;; boxes with computed ports (or of classes not defined yet) accept any port
    (when-not (or (comp/dynamic? (need-box a)) (< -1 o outs)) (fail (str a " has no outlet " o " (it has " outs ")")))
    (when-not (or (comp/dynamic? (need-box b)) (< -1 i ins)) (fail (str b " has no inlet " i " (it has " ins ")")))
    (when (= a b) (fail "A box cannot be connected to itself"))
    (dispatch! [:connect a o b i])
    [a o b i]))

(defn disconnect
  "Takes away the line from outlet o of box a to inlet i of box b: (disconnect :b1 0 :b2 0)."
  [a o b i] (dispatch! [:disconnect a o b i]) :ok)
(defn move
  "Moves a box to x y: (move :b3 40 120)."
  [id x y] (need-box id) (dispatch! [:move id (js/Math.round x) (js/Math.round y)]) [x y])
(defn text!
  "Rewrites the text of a box (its class and arguments): (text! :b3 \"osc~ 220\")."
  [id text] (need-box id)
  (let [was (:text (need-box id))
        text (if (= (str/trim (str text)) (str/trim (str (:text (need-box id))))) text (line-io-text (typed-text text)))]
  (check-ref-text! text)
  ;; a box written with @name uses that line, made if missing, with what the box held (18-lines.cljs)
  (if (and (not= (str text) (:text (need-box id))) (make-ref-line! id (str text)))
    (dispatch! [:batch [[:text id (str text)] [:data id nil]]])
    (dispatch! [:text id (str text)])) (when-not @scratch (eng/retext! (fid id) was (str text)) (swap! forgotten-now assoc (fid id) (str text))) (ensure-class! text) id))

(defn delete
  "Deletes boxes, with their lines: (delete :b3) · (delete :b3 :b4 :b7)."
  [& ids]
  (when (empty? ids) (fail "Which box? (delete :b3)"))
  (doseq [id ids] (need-box id))
  (doseq [id (distinct ids)] (forget-box! id) (dispatch! [:delete id]))
  :ok)

(defn- shift-ids [ids dx dy where]
  (when-not (and (sequential? ids) (seq ids)) (fail "Give the boxes as a vector: [:b1 :b2]"))
  (when-not (and (number? dx) (number? dy)) (fail "dx and dy are numbers"))
  (let [ids (distinct ids) p (current)]
    (doseq [id ids] (need-box id))
    (let [pos (for [id ids :let [b (get-in p [:boxes id])]]
                [id (if (= where :present) (:present b) [(:x b) (:y b)])])]
      (when (and (= where :present) (some (comp nil? second) pos))
        (fail (str "Not in presentation: " (str/join " " (keep (fn [[id xy]] (when-not xy id)) pos)))))
      ;; nobody goes past the top or the left edge: the group stops there together
      (let [dx (max dx (- (apply min (map (comp first second) pos))))
            dy (max dy (- (apply min (map (comp second second) pos))))]
        ;; moved together, in one event of the history
        (dispatch-all! (for [[id [x y]] pos] [where id (js/Math.round (+ x dx)) (js/Math.round (+ y dy))]))
        [(js/Math.round dx) (js/Math.round dy)]))))

(defn next-mark-id []
  (let [nums (keep (fn [k] (let [m (re-matches #"a(\d+)" (name k))] (when m (js/parseInt (second m) 10))))
                   (keys (:marks (current))))]
    (keyword (str "a" (inc (if (seq nums) (apply max nums) 0))))))

(defn layer
  "A layer of the patch, over or under its boxes, shown in the patch view and/or the presentation:
   (layer :notes) · (layer :viz {:z :under :show #{:present}}) · (layer :viz nil) removes it, with its marks."
  ([id] (layer id {}))
  ([id opts]
   (when-not (keyword? id) (fail "A layer is named with a keyword: (layer :notes)"))
   (if (nil? opts)
     (dispatch! [:layer id nil])
     (dispatch! [:layer id (merge (or (get-in (current) [:layers id]) layer-default) opts)]))
   id))

(defn mark
  "An annotation on a layer. Its points are anchored to a box ([:b4 dx dy] from its top-left corner) or to
   the paper ([:patch x y]): (mark :notes :a1 {:kind :arrow :pts [[:b1 120 10] [:b4 -6 10]]}) ·
   (mark :notes {:kind :text :at [:patch 300 40] :txt \"breathe\"}) · kinds :line (a stroke), :arrow, :text, :image ({:at … :src \"data:image/jpeg;base64,…\" :w :h}, at most 48 KB: a frame kept from a room)."
  ([layer-id m] (mark layer-id (next-mark-id) m))
  ([layer-id id m]
   (when-not (keyword? layer-id) (fail "Which layer? (mark :notes …)"))
   (when-not (keyword? id) (fail "A mark id is a keyword, e.g. :a3"))
   (let [m (sane-mark (assoc m :layer layer-id))]
     (when-not m (fail "A mark is {:kind :line or :arrow :pts [[anchor dx dy] …]} or {:kind :text :at [anchor dx dy] :txt \"…\"}; an anchor is a box (:b4) or :patch"))
     (dispatch! [:annot id m])
     id)))

(defn unmark "Erases marks: (unmark :a3) · (unmark :a3 :a4)." [& ids] (doseq [id ids] (dispatch! [:annot id nil])) :ok)

(defn move-mark
  "Moves a mark by dx dy: (move-mark :a3 20 -10). Each point keeps its anchor — a point anchored to a box
   still follows it, from a little further — and a point on the paper moves on the paper."
  [id dx dy]
  (let [m (or (get-in (current) [:marks id]) (fail (str "There is no mark " id)))]
    (when-not (and (number? dx) (number? dy)) (fail "dx and dy are numbers"))
    (dispatch! [:annot id (shift-mark m dx dy)])
    id))

(defn project
  "Draws the view of a box again on a layer, at another size: (project :b9 :viz [40 40 800 480]) ·
   (unproject :b9). The box keeps its own place; the projection is drawn from what it shows."
  [id layer-id [x y w h :as rect]]
  (need-box id)
  (when-not (keyword? layer-id) (fail "Which layer? (project :b9 :viz [x y w h])"))
  (when-not (and (sequential? rect) (= 4 (count rect)) (every? number? rect)) (fail "Where: [x y width height]"))
  (when-not (own-view? (need-box id)) (fail (str id " has no view of its own to project (a component drawn with shapes)")))
  (dispatch! [:project id {:layer layer-id :rect (vec rect)}])
  id)

(defn unproject [id] (dispatch! [:project id nil]) :ok)

(defn move-by
  "Moves several boxes together: (move-by [:b1 :b2 :b5] 40 0)."
  [ids dx dy] (shift-ids ids dx dy :move))

(declare child-dims)

(defn present
  "Shows a box in presentation (and in the panel of its sub-patch) at x y; without x y, next to the others."
  ([id]
   (need-box id)
   (let [p (current)
         right (for [[k b] (:boxes p) :let [[x _] (:present b)] :when (and x (not= k id))]
                 (+ x (first (child-dims b))))]
     (present id (if (seq right) (+ 8 (apply max right)) 0) 0)))
  ([id x y]
   (need-box id)
   (dispatch! [:present id (js/Math.round x) (js/Math.round y)])
   [x y]))

(def size-min [220 110])
(def size-max [2400 1600])

(defn resizable?
  "Boxes drawn with a size of their own: a canvas, a score (a canvas hz or a tree shown as a score)
   and an html box."
  [b] (contains? #{:canvas :score :html} (display-of b)))

(defn resize
  "Gives a canvas or score box a size of its own, as one event: (resize :b3 640 300). A score keeps
   the height of its notation, and its width reflows it. (resize :b3) brings back its default size."
  ([id]
   (need-box id)
   (dispatch! [:size id nil])
   :default)
  ([id w h]
   (let [b (need-box id)]
     (when-not (resizable? b) (fail (str id " is not drawn with a size of its own (a canvas, a score or an html box is)")))
     (when-not (and (number? w) (number? h)) (fail "A size is a width and a height: (resize :b3 640 300)"))
     (let [[w0 h0] size-min [w1 h1] size-max
           w (js/Math.round (max w0 (min w1 w))) h (js/Math.round (max h0 (min h1 h)))]
       (dispatch! [:size id w h])
       [w h]))))

(defn present-in-place
  "Shows boxes in presentation where they are in the patch, as one event (issue #42): (present-in-place :b3 :b4)."
  [& ids]
  (when (empty? ids) (fail "Which boxes? (present-in-place :b3 :b4)"))
  (let [evs (vec (for [id (distinct ids) :let [b (need-box id)]] [:present id (js/Math.round (:x b)) (js/Math.round (:y b))]))]
    (dispatch! (if (= 1 (count evs)) (first evs) [:batch evs]))
    (vec (distinct ids))))

(defn unpresent "Takes a box out of presentation." [id] (need-box id) (dispatch! [:present id nil]) :ok)

(defn present-by
  "Moves several presented boxes together in presentation: (present-by [:b1 :b5] 0 24)."
  [ids dx dy] (shift-ids ids dx dy :present))

(declare box-num box-num-e)

;; canvases: each canvas box (or its score view) keeps a graphic buffer of frequency × time;
;; its events arrive wrapped in [:in box event]

(defn music? [b] (contains? music-classes (box-class (:text b))))

(defn tree-box? [b] (= "tree" (box-class (:text b))))

(defn need-canvas [id]
  (let [b (need-box id)]
    (when-not (or (music? b) (tree-box? b)) (fail (str id " is not a canvas (nor a score or a tree)")))
    b))

;; a tree box seen as a canvas (discussion #92): its notes as strokes, computed once per tree
(defonce tree-views (atom {}))   ; tree → view, for the last trees drawn

(defn tree-view [t]
  (or (get @tree-views t)
      (let [v (tc/view-data t)]
        (swap! tree-views (fn [m] (assoc (if (> (count m) 32) {} m) t v)))
        v)))

(defn canvas-data
  "The buffer of a canvas box, or the empty one of its class (generic canvas); for a tree box,
   its notes as the strokes of a canvas hz (kairotic.treecanvas)."
  [b] (if (tree-box? b)
        (tree-view (mtb/tree-of (:data b)))
        (or (:data b) (:empty (comp/model-of b)) cv/empty)))

(defn canvas-dispatch!
  "A canvas event for a box: as it is for a canvas; for a tree box, as the edits of its tree that
   make it (kairotic.treecanvas/edit-ops; opts {:free true}: ⌘/Ctrl, out of the measures)."
  ([id ev] (canvas-dispatch! id ev {}))
  ([id ev opts]
   (let [b (need-box id)]
     (if (tree-box? b)
       (let [t (mtb/tree-of (:data b))
             ops (try (tc/edit-ops t ev opts) (catch :default e (fail (.-message e))))]
         (when (seq ops)
           (let [t2 (try (reduce mt/apply-op t ops) (catch :default e (fail (.-message e))))]
             (when-let [ps (seq (mt/errors t2))] (fail (first ps)))
             (dispatch! [:in id [:edit (vec ops)]]))))
       (dispatch! [:in id ev])))))

;; ───── musical trees shown live (Study 19) ─────
;; A canvas or score that receives a tree (kairotic.mt) shows it over its buffer, without
;; touching the history; (keep! :bN) writes it into the buffer, as one event.

(defonce live-trees (atom {}))   ; engine id → tree
;; trees kept (keep!) or put away (unlive!): the engine still remembers them as the last thing the box
;; received, so they are not shown again until a different tree arrives
(defonce dismissed-trees (atom {}))   ; engine id → tree

(defn live-tree [id] (get @live-trees (fid id)))

(defn shown-data
  "What a canvas draws: its buffer, or the tree it received (with the buffer's grids)."
  [id b]
  (let [d (canvas-data b)]
    (cond
      ;; a roll holds no music: the strokes of the tree it shows (#650)
      (= "roll" (box-class (:text b))) (if-let [t (live-tree id)] (tree-view t) d)
      (live-tree id)
      (let [t (live-tree id)]
        (try (if (cv/generic? d)
               (let [x (mt/->canvas t)] (assoc d :strokes (:strokes x) :ax (:ax x)))
               (assoc d :strokes (:strokes (mt/->strokes t))))
             (catch :default _ d)))
      :else d)))

(defn box-data
  "The buffer of a canvas: {:strokes {:t1 {:pts [[x y] ...]}} :ax axes :gx grid :gy grid or tuning}."
  [id] (canvas-data (need-canvas id)))

(defn need-stroke [id tid]
  (or (get-in (box-data id) [:strokes tid]) (fail (str id " has no stroke " tid))))

(defn need-pitch [a]
  (or (sc/pitch a) (fail (str "I do not understand the pitch " (pr-str a) ". Use 60, \"c4\", \"f#3\" or \"bb2\"."))))

(defn need-pts
  ([pts] (need-pts cv/empty pts))
  ([d pts]
   (or (cv/sane-pts-for d pts)
       (fail (if (cv/generic? d)
               "A stroke is at least two different points [x y], e.g. [[0 0] [8 1]]"
               "A stroke is at least two points [t hz] with increasing times, e.g. [[0 440] [1 440]]")))))

(defn need-hz [id]
  (when (cv/generic? (box-data id)) (fail (str id " is a free canvas: notes, degrees and tunings belong to a canvas hz")))
  id)

(defn stroke
  "Draws (or rewrites) a stroke: (stroke :b1 [[0 440] [1 440]]) or (stroke :b1 :t4 [[0 440] [2 660]]), and
   with how it looks: (stroke :b1 :t4 [[0 440] [2 660]] {:w 2 :pan -0.5 :tex :dash :tone :kairos})."
  ([id pts] (stroke id (cv/next-id (box-data id)) pts))
  ([id tid pts] (stroke id tid pts nil))
  ;; the fourth argument is how it looks (a map), or true / :free: drawn freehand (⌘/Ctrl), so that in a
  ;; measured tree box the note goes to its free voice
  ([id tid pts x]
   (need-canvas id)
   (when-not (keyword? tid) (fail "A stroke id is a keyword, e.g. :t3"))
   (let [look (when (map? x) x) free? (or (true? x) (= x :free))]
     (canvas-dispatch! id (if (cv/sane-look look)
                            [:stroke tid (need-pts (box-data id) pts) look]
                            [:stroke tid (need-pts (box-data id) pts)])
                       (if free? {:free true} {})))
   tid))

(defn note
  "A horizontal stroke on a canvas hz: (note :b1 t \"c4\" dur), with the pitch by name (a4) or in Hz (440)."
  [id t pch dur]
  (need-hz id)
  (when-not (and (number? t) (number? dur) (>= t 0) (pos? dur)) (fail "A note is (note box t pitch duration)"))
  (when (and (number? pch) (not (pos? pch))) (fail "A pitch in Hz is above 0"))
  (let [f (cv/round-to (if (number? pch) pch (cv/midi->hz (need-pitch pch))) 3)]
    (stroke id [[t f] [(+ t dur) f]])))

(defn degree
  "A horizontal stroke on degree n of the canvas tuning (0 = the reference)."
  [id t n dur]
  (let [gy (or (:gy (box-data id)) (fail (str id " has no tuning: use (tuning " id " \"12-tet\")")))
        f (cv/round-to (cv/degree->hz gy n) 3)]
    (when-not (and (number? t) (number? dur) (>= t 0) (pos? dur)) (fail "A degree is (degree box t n duration)"))
    (stroke id [[t f] [(+ t dur) f]])))

(defn melody
  "A line of notes from t0 (by default, where the canvas ends): \"c4/1 d4/.5 r/1 c4+e4/2\"."
  ([id txt] (melody id txt (cv/end-t (box-data id))))
  ([id txt t0]
   (need-canvas id)
   (need-hz id)
   (doall (for [[t a d] (sc/parse-melody txt t0)] (note id t (cv/midi->hz a) d)))))

(defn move-stroke
  "Shifts a stroke by dx along X and dy along Y (in cents on a canvas hz or a log axis). In a measured tree,
   :free (⌘/Ctrl) takes the note out of the measures."
  ([id tid dt dc] (move-stroke id tid dt dc nil))
  ([id tid dt dc free]
   (need-stroke id tid)
   (canvas-dispatch! id [:move tid dt dc] (if free {:free true} {}))
   tid))

(defn stretch
  "Lengthens (k > 1) or shortens (k < 1) a stroke in time, from its start."
  [id tid k]
  (need-stroke id tid)
  (when-not (and (number? k) (pos? k)) (fail "The stretch factor is a positive number"))
  (canvas-dispatch! id [:stretch tid k])
  tid)

(defn erase-stroke [id tid] (need-stroke id tid) (canvas-dispatch! id [:erase tid]) :ok)

(defn canvas-edit!
  "Several edits of a canvas as one event: (canvas-edit! :b1 [[:stroke :t5 [[0 1] [1 2]]] [:erase :t2]]).
   What the messages on the left inlet of a canvas become (issue #26)."
  [id evs]
  (need-canvas id)
  (when-not (and (sequential? evs) (every? vector? evs)) (fail "The edits are a vector of events: [[:stroke :t1 pts] …]"))
  (canvas-dispatch! id [:batch (vec evs)])
  (count evs))

(defn clear [id] (need-canvas id) (canvas-dispatch! id [:clear]) :ok)

(defn grid-x
  "Time grid: (grid-x :b1 0.25 [4]) · (grid-x :b1 0.5 \"3+3+2\") · (grid-x :b1 nil).
   The step quantizes while drawing; the cycles group (like bars, simple or additive)."
  ([id gx] (if (nil? gx) (do (need-canvas id) (canvas-dispatch! id [:grid-x nil]) :no-grid) (fail "Use (grid-x box step cycles) or nil")))
  ([id step-size cycles]
   (need-canvas id)
   (let [gx (cv/sane-gx {:step step-size :cycles cycles})]
     (when-not gx (fail "The step is a positive number"))
     (canvas-dispatch! id [:grid-x gx])
     gx)))

(defn tunings
  "Tunings available by name (besides any Scala .scl pasted as text)."
  [] (vec (sort (keys cv/tunings))))

(defn tuning
  "Frequency grid: a name from (tunings), the text of a .scl or {:name :cents}, and the
   reference frequency of degree 0 (by default C4 = 261.63 Hz). With nil, continuous frequency."
  ([id tun] (tuning id tun cv/default-ref))
  ([id tun ref]
   (need-canvas id)
   (need-hz id)
   (if (nil? tun)
     (do (canvas-dispatch! id [:tuning nil]) :continuous)
     (let [base (cond (map? tun) tun
                      (and (string? tun) (get cv/tunings (str/lower-case tun))) (get cv/tunings (str/lower-case tun))
                      (string? tun) (cv/parse-scl tun)
                      :else (fail "Use a name from (tunings), the text of a .scl or a map {:name :cents}"))
           gy (cv/sane-gy (assoc base :ref ref))]
       (when-not gy (fail "That tuning is not valid"))
       (canvas-dispatch! id [:tuning gy])
       (select-keys gy [:name :ref])))))

(defn read-at
  "What a canvas holds at x = v (or along :y): [[stroke value] ...], every crossing."
  ([id v] (read-at id :x v))
  ([id axis v] (cv/read-along (box-data id) axis v)))

(defn axis
  "Range and scale of an axis of a generic canvas: (axis :b1 :y -1 1) · (axis :b1 :x 20 20000 :log)."
  [id k lo hi & [scale]]
  (need-canvas id)
  (when-not (cv/generic? (box-data id)) (fail (str id " is a canvas hz: its axes are time and frequency")))
  (when-not (#{:x :y} k) (fail "The axis is :x or :y"))
  (let [ax (assoc (:ax (box-data id)) k {:lo lo :hi hi :log (= scale :log)})
        ok (cv/sane-ax ax)]
    (when-not (= (get ok k) (get ax k)) (fail "An axis goes from lo to hi (lo < hi; both positive if :log)"))
    (dispatch! [:in id [:axis ok]])
    (get ok k)))

(defn grid-y
  "A regular grid on Y (values snap to it while drawing): (grid-y :b1 0.25) · (grid-y :b1 nil)."
  [id step-size]
  (need-canvas id)
  (if (nil? step-size)
    (do (dispatch! [:in id [:grid-y nil]]) :no-grid)
    (let [gy (cv/sane-gy {:step step-size})]
      (when-not gy (fail "The step is a positive number"))
      (dispatch! [:in id [:grid-y gy]])
      gy)))

;; code boxes: their source is data of the work; each tab compiles it locally

(declare render-all!)

(defn need-code-box [id]
  (let [b (need-box id) d (box-def b)]
    (when-not (= :code (:display d)) (fail (str id " is not a code box (faust~, script…)")))
    d))

(declare tree! tree-data)

(defn inlet-moves
  "The events that keep the wires into box id on the inlets they were on when a new source gives it others (a class with
   :inlet-names, a pbind with holes: names from inlet 1 on): each follows its name; a hole given another name in the
   same place keeps its wire; one taken away loses it."
  [id source]
  (let [b (need-box id) f (:inlet-names (comp/lookup (klass (:text b))))]
    (when f
      (let [names (fn [src] (vec (f (assoc-in (comp/box-info b) [:data :source] src))))
            old (names (get-in b [:data :source])) new (names source)
            place (fn [i] (let [nm (nth old (dec i) nil) at (first (keep-indexed (fn [j x] (when (= x nm) (inc j))) new))]
                            (cond (nil? nm) i
                                  at at
                                  (and (= (count old) (count new)) (not (some #{(nth new (dec i))} old))) i)))
            moved (for [[_ _ to i :as l] (:lines (current)) :when (and (= to id) (pos? i)) :let [j (place i)] :when (not= i j)] [l j])]
        (concat (for [[l _] moved] (into [:disconnect] l))
                (for [[[a o _ _] j] moved :when j] [:connect a o id j]))))))

(defn code-source!
  "Writes the source of a code box (as one event). A class of an official package that has not come yet (a patch
  from a link or made by Claude, whose packages follow it) keeps its source until it does."
  [id source]
  (let [d (when-not (coming? (need-box id)) (need-code-box id))]
    (when-not (string? source) (fail "The source is a string"))
    (dispatch-all! (cons [:in id [:source source]] (when d (inlet-moves id source))))
    (if d (:status (cbox/compiled (:language d) source)) :coming)))

(defn data-source!
  "Writes the data of a box from its text, as its model reads it (a canvas or score: the EDN of its
   buffer). What changed, and only that, is one event of the history (discussion #30)."
  [id text]
  (let [b (need-box id) m (comp/model-of b)]
    (when-not (and (fn? (:read m)) (fn? (:diff m))) (fail (str id " has no data that can be written as text")))
    (when-not (string? text) (fail "The text is a string"))
    (let [d (or (:data b) (:empty m))
          d2 (try ((:read m) d text) (catch :default e (fail (.-message e))))
          evs ((:diff m) d d2)]
      (if (seq evs)
        (do (dispatch! [:in id [:batch (vec evs)]])
            (str (count evs) (if (= 1 (count evs)) " edit" " edits")))
        :unchanged))))

(def keep-limit
  "How long the code of a kept value may be (characters): it travels in the history, in links and to
   everyone in a room."
  65536)

(defn code
  "Writes the source of a code box: (code :b7 \"process = os.osc(440) * 0.1;\"). For a tree box the text
   is read as a tree, and what changed becomes edits of its nodes (tree!); a text with nothing of performing it
   (real times, wires, takes, the continuum: what the code window leaves out) keeps what the tree had of it. For a canvas or score
   it is the EDN of its buffer ((source :bN) gives it), and what changed becomes edits of its strokes."
  [id source]
  (let [b (need-box id)]
    (cond
      (= "tree" (box-class (:text b)))
      (do (when-not (string? source) (fail "The source is a string"))
          ;; the text as written (without the layers the code window hides: what belongs to performing it, what an
          ;; analysis wrote) is put back into the whole tree; a layer the text holds some of is the text's
          (let [t (try (mt/read-tree source) (catch :default e (fail (str "That is not EDN: " (.-message e)))))
                old (tree-data id)
                hide (when old (set (filter #(and (mt/has-layer? old %) (not (mt/has-layer? t %))) mt/layer-names)))]
            (tree! id (if (or (nil? old) (empty? hide)) t (mt/with-layers old t hide)))))
      (fn? (:read (comp/model-of b))) (data-source! id source)
      :else (code-source! id source))))

(defn source
  "The source of a code box, or the data of a canvas or score as EDN text."
  [id]
  (or (comp/source-of (need-box id)) (fail (str id " has no code (faust~, script, tree…) nor a buffer (canvas, score)"))))

(defn view
  "How a box is shown, among the views of its class: :next is the next
   one. Its data does not change, and its text opens from { } in its header (or (source :b2)). A tree is shown
   only as its continuum (#650): (view :b2 :continuum), or an older name of a view it had, leaves it so."
  [id k]
  (let [b (need-box id) vs (vec (comp/views-of b))]
    (when (and (< (count vs) 2) (not (some #{(comp/view-name b k)} vs))) (fail (str id " has one view only")))
    (when (and (= k :code) (tree-box? b))
      (fail (str "A tree is seen as its continuum; its code opens from { } in its header, in the code window")))
    (let [cur (view-of b)
          k (comp/view-name b k)
          k (if (= k :next)
              (nth vs (mod (inc (or (first (keep-indexed (fn [i v] (when (= v cur) i)) vs)) 0)) (count vs)))
              k)]
      (when-not (or (nil? k) (some #{k} vs))
        (fail (str id " can be shown as " (str/join " or " (map pr-str vs)))))
      (when-not (= (or k (first vs)) cur)
        (dispatch! [:view id (when-not (= k (first vs)) k)]))
      (or k (first vs)))))

(defn- layers-toggled
  "A set of layers turned from their default: what a box keeps as its :shows (the layers shown by default — the
   lyrics, mt/shown-by-default — are kept when hidden, the others when shown), and back."
  [s]
  (into (set (remove mt/shown-by-default s)) (remove (set s) mt/shown-by-default)))

(defn shown-layers
  "The layers a box shows of its tree: a set of :analysis, :performance, :lyrics (by default only the lyrics: its
   :shows keeps the layers it turned from their default)."
  [b]
  (layers-toggled (set (:shows b))))

(defn show-layers
  "The layers a tree box shows of its tree in its code window, or a score of the tree it shows (#650): (show-layers :b3 :analysis) its
   analysis (the figures under the bass, degrees, keys, why a rule is broken), :performance what belongs to playing it
   (real times, wires, takes), :lyrics the text its voices sing (shown until a box hides it); (show-layers :b3) none.
   Each box its own, kept in the work."
  [id & ks]
  (let [b (need-box id) ks (vec (sort (distinct ks)))]
    (when-not (#{"tree" "score"} (box-class (:text b))) (fail (str id " is neither a tree nor a score: only they have layers to show")))
    (when-let [bad (seq (remove #{:analysis :performance :lyrics} ks))] (fail (str "A tree's layers are :analysis, :performance and :lyrics, not " (str/join " " (map pr-str bad)))))
    (when-not (= (set ks) (shown-layers b))
      (let [kept (layers-toggled (set ks))] (dispatch! [:shows id (when (seq kept) (vec (sort kept)))])))
    (set ks)))

;; ───────── lenses (discussion #380): how a tree box writes its tree on staves ─────────
;; A tree holds only music; the staves, the order of the voices on them and the clefs are the lens's (kairotic.lens),
;; and the box keeps only which lens it shows. Its score is engraved through it.

(defn box-lens "The lens a box shows its tree through, as [name params] (the open score by default)." [b] (ln/spec (:lens b)))

(defn lens
  "The lens a tree box shows its tree through: (lens :b3 :closed) closed score (SA · TB), (lens :b3 [:closed {:upper 1}])
   with its parameters, (lens :b3 :open) or (lens :b3 nil) the open score again (each voice on its staff, from the
   highest to the lowest, its clef by its range), (lens :b3) the one it shows. Each box its own, kept in the work; the
   tree is not changed. (ln/layout tree lens) says what a lens makes of a tree."
  ([id] (box-lens (need-box id)))
  ([id x]
   (let [b (need-box id)]
     (when-not (#{"tree" "score"} (box-class (:text b))) (fail (str id " is not a tree or a score box: only a tree is written through a lens")))
     (let [sp (try (ln/spec x) (catch :default e (fail (.-message e))))]
       (when-not (= sp (box-lens b)) (dispatch! [:lens id (sane-lens x)]))
       sp))))

(defn lens-at!
  "A hand correction of the lens a tree box shows (#380), by note :id: (lens-at! :b3 \"n12\" \"lower\") draws that note
   (or the chord it begins) on that staff whatever the lens decides; (lens-at! :b3 \"n12\" nil) forgets it. Each lens
   keeps its own; the tree is not changed. The staves are the lens's: \"upper\" and \"lower\" in the grand staff,
   \"S A\" and \"T B\" in the closed score, the voices' names in the open score."
  [id note staff]
  (let [b (need-box id)
        _ (when-not (= "tree" (box-class (:text b))) (fail (str id " is not a tree box")))
        [k m] (box-lens b)
        s (when staff (if (keyword? staff) (name staff) (str staff)))
        names (set (map :name (:staves (ln/layout (tree-data id) [k m]))))]
    (when (and s (not (names s))) (fail (str "The staves of this lens are " (str/join ", " (map pr-str (sort names))) ": not " (pr-str s))))
    (let [m2 (if s (assoc-in m [:at note] s) (update m :at dissoc note))
          m2 (if (empty? (:at m2)) (dissoc m2 :at) m2)]
      (lens id [k m2]))))

(defn lens-status
  "What the lens a tree box shows is: (lens-status :b3) → \"grand · fixed at step 42 · 3 notes not fixed · 1 note to
   review\" (not fixed: added after it was fixed, placed live; to review: edited out of the staff it was fixed on)."
  [id]
  (let [b (need-box id) [k m :as sp] (box-lens b)]
    (let [t (mt/expand (tree-data id))
          notes (fn [n] (str n (if (= 1 n) " note" " notes")))
          rv (count (ln/review t sp))]
      (str (name k)
           (when-let [f (:fixed m)]
             (let [n (count (ln/unfixed t sp))]
               (str (if (:step f) (str " · fixed at step " (:step f)) " · fixed as the MEI it came from")
                    (when (pos? n) (str " · " (notes n) " not fixed")))))
           (when (and (seq (:at m)) (not (:fixed m))) (str " · " (count (:at m)) " by hand"))
           (when (pos? rv) (str " · " (notes rv) " to review"))))))

(defn fix-lens!
  "Fixes the lens a tree box shows (#380): what it does now — every note's staff, every clef change — frozen as an
   edition, with the step of the history it was fixed at. The notes it fixed keep their place when the tree is edited;
   the ones added later are placed by the live lens ((lens-status :b3) says how many). A tree whose notes have no :id is
   written out with them first (one edit). (lens :b3 :grand) makes it live again."
  [id]
  (let [b (need-box id)
        _ (when-not (= "tree" (box-class (:text b))) (fail (str id " is not a tree box")))
        t (tree-data id)
        named? (fn [t] (every? (fn [x] (or (not (and (vector? x) (= :note (first x)))) (and (map? (second x)) (some? (:id (second x))))))
                               (tree-seq vector? seq (mt/expand t))))
        _ (when-not (named? t) (tree! id (mei/with-note-ids t)))
        t (mt/expand-source (tree-data id) id)
        sp (ln/fix t (box-lens b) (depth-of (norm (:pos @world))))]
    (dispatch! [:lens id (sane-lens sp)])
    (lens-status id)))

;; musical trees (Study 19): mt/… are the functions on trees (mt/transpose, mt/events, mt/pp …)
;; A tree box keeps its tree and its history is made of node edits (Study 20): tree! writes the
;; difference with what it had; tree-edit! writes exact edits.

(defn need-tree-box [id]
  (let [b (need-box id)]
    (when-not (= "tree" (box-class (:text b))) (fail (str id " is not a tree box")))
    b))

(defn tree-data "The tree a tree box holds (as written)." [id] (mtb/tree-of (:data (need-tree-box id))))

(defn tree!
  "Writes a tree into a tree box: (tree! :b3 [:voice \"c4/1 e4 g4\"]). What changes is written as edits of
   its nodes, in one event of the history."
  [id t]
  (need-tree-box id)
  (when-let [ps (seq (mt/errors t))] (fail (first ps)))
  (doseq [w (mt/warnings t)] (repl-print! "out" (esc (str "; ⚠ " w))))
  ;; written, the tree no longer has the ghost it showed (#650)
  (drop-ghost! (cmd-path) (rid id))
  (let [old (tree-data id)
        ops (if (some? old) (mt/diff old t) [[:set [] t]])]
    (if (seq ops)
      (do (dispatch! [:in id [:edit ops]])
          (str (count ops) (if (= 1 (count ops)) " edit" " edits") " · " (mt/summary t)))
      :unchanged)))

(defn tree-edit!
  "Edits the nodes of a tree box, as one event: (tree-edit! :b2 [:attrs [0 1 2] {:pitch \"d4\" :dur 1}]).
   Edits: [:set path x] · [:attrs path {…}] · [:insert path x] · [:remove path]; a path is the list of child
   indices from the root (attributes are not counted)."
  [id & ops]
  (need-tree-box id)
  (drop-ghost! (cmd-path) (rid id))
  (let [t (tree-data id)
        t2 (try (reduce mt/apply-op t ops) (catch :default e (fail (.-message e))))]
    (when-let [ps (seq (mt/errors t2))] (fail (first ps)))
    (doseq [w (mt/warnings t2)] (repl-print! "out" (esc (str "; ⚠ " w))))
    (dispatch! [:in id [:edit (vec ops)]])
    (mt/summary t2)))

(declare preview! as-one-event!)

;; ───── what was changed by hand in a tree that came made (kairotic.retouch, #650) ─────

(defn layer!
  "What a tree box's tree was written on, beside it: (layer! :b3 {:layer t :touches […]}), the tree as it came (:same, as it
   still is) and what was changed by hand in it. The code of the work writes it after (tree! …); (layer! :b3 nil) forgets it."
  [id d]
  (need-tree-box id)
  (dispatch! [:in id [:layer (select-keys d [:layer :touches])]])
  (if (:layer d) :layer :none))

(defonce ^:private touch-reports (atom {}))   ; box → [its data, their report]: read again only when they change

(defn touched
  "What was changed by hand in the data d of tree box id (or of its ghost), as kairotic.retouch/report gives it."
  [id d]
  (if-not (:layer d) []
    (let [[d0 r] (get @touch-reports id)]
      (if (and d0 (identical? d d0)) r
        (let [r (try (rt/report d) (catch :default e (js/console.error e) []))]
          (swap! touch-reports (fn [m] (assoc (if (> (count m) 200) {} m) id [d r])))
          r)))))

(defn retouches
  "What was changed by hand in the tree of a tree box since it came made, one map each: (retouches :b3). :state :kept (the
   layer has not changed there), :asked (it has: yours stays, marked ✎?), :same (the layer writes it too) or :waiting (the
   layer has no place for it now); :why says it in words; :n is its number for (settle! :b3 n :mine)."
  [id]
  (touched id (or (get-in @ghost [:boxes id :data]) (:data (need-tree-box id)))))

(defn settle!
  "What to do with what was changed by hand, now that its layer was made again: (settle! :b3 2 :mine), number 2 of
   (retouches :b3) stays and is no longer asked about; (settle! :b3 2 :layer), it goes and the layer's notes come back;
   (settle! :b3 :mine), (settle! :b3 :layer): all of them. In a ghost, the ghost changes; written, one event."
  ([id how] (settle! id nil how))
  ([id n how]
   (let [b (need-tree-box id) g (get-in @ghost [:boxes id]) d (or (:data g) (:data b))]
     (when-not (#{:mine :layer} how) (fail "Say :mine (yours stays) or :layer (the layer's comes back)"))
     (when-not (:layer d) (fail (str id " holds no layer: its tree did not come on its inlet")))
     (when (and n (not (contains? (vec (rt/touches d)) n))) (fail (str "There is no " n " in (retouches " id ")")))
     (swap! ui assoc :ctouch nil)
     (let [d2 (rt/settle d how n) d2 (assoc d2 :source (mt/pp (:tree d2)))]
       (if (contains? g :data)
         (preview! {:data {id d2} :why (:why g) :by (:by g)})
         (as-one-event! (fn []
                          (when (not= (:tree d2) (tree-data id)) (tree! id (:tree d2)))
                          (layer! id d2))))
       (count (rt/touches d2))))))

(defn node-at "The node of a tree box at a path: (node-at :b2 [0 1])." [id path] (mt/node-at (tree-data id) path))

(defn as-tree
  "A box as a tree: a tree box, the tree a canvas or score is showing, or the strokes of its buffer."
  [id]
  (let [b (need-box id)]
    (cond
      (= "tree" (box-class (:text b))) (mt/expand (mtb/tree-of (:data b)))
      (live-tree id) (live-tree id)
      ;; a buffer kept from a tree, unchanged since: the tree itself, not an approximation of its strokes
      (and (:recipe b) (not (:stale (:recipe b)))) (:tree (:recipe b))
      (music? b) (mt/<-strokes (canvas-data b))
      :else (fail (str id " is not a tree, a canvas or a score")))))

(defn quantize
  "What a box's score shows, as a measured tree: a canvas hz's strokes quantized into measures (its meter
   from its bar grid), a tree without measures quantized, a measured tree as it is. Options:
   (quantize :b1 {:meter \"6/8\" :divs [1 2 3 4 6] :merge [] :grace false}); see kairotic.quantize."
  ([id] (quantize id {}))
  ([id opts]
   (let [b (need-box id)
         opts (if (map? opts) opts (fail "The options are a map: {:meter \"3/4\" :divs [1 2 3 4]}"))]
     (try
       (cond
         (or (= "tree" (box-class (:text b))) (live-tree id) (and (:recipe b) (not (:stale (:recipe b)))))
         (let [t (as-tree id)] (if (mt/measured? t) t (qz/quantize-tree t opts)))
         (and (music? b) (not (cv/generic? (canvas-data b)))) (qz/quantize (canvas-data b) (merge (:quant (canvas-data b)) opts))
         :else (fail (str id " is not a tree or a canvas hz")))
       (catch :default e (fail (.-message e)))))))

(defn- hz-data
  "The buffer of a canvas hz box (fails for anything else)."
  [id]
  (let [b (need-box id) d (canvas-data b)]
    (when-not (and (music? b) (not (cv/generic? d))) (fail (str id " is not a canvas hz")))
    d))

(defn- quant-src
  "What a box's score is quantized from, and where its options are kept: a canvas hz (its strokes, its
   buffer's :quant) or a tree box without measures (its notes, its root's :quant). {:q :gx :notes
   :quantize (fn [q] tree) :keep! (fn [q])}."
  [id]
  (let [b (need-box id)]
    (if (tree-box? b)
      (let [t (or (mtb/tree-of (:data b)) [:voice])
            root (mt/attrs t)]
        (when (mt/measured? t)
          (fail (str id " is written in measures: its divisions are written. (unquantize! " id ") makes it free time again")))
        {:q (:quant root) :gx (:grid root) :notes (qz/tree-notes t)
         :quantize (fn [q] (qz/quantize-tree (mt/with-attrs t (dissoc root :quant)) (or q {})))
         :keep! (fn [q] (dispatch! [:in id [:edit [[:attrs [] (if (seq q) (assoc root :quant q) (dissoc root :quant))]]]]))})
      (let [d (hz-data id)]
        {:q (:quant d) :gx (:gx d) :notes (qz/strokes->notes d)
         :quantize (fn [q] (qz/quantize d q))
         :keep! (fn [q] (dispatch! [:in id [:quantize q]]))}))))

(defn quant
  "How the score of a canvas hz (or of a tree box without measures) is quantized, kept in its data (one event
   of the history): (quant :b1 {:meter \"6/8\" :divs [1 2 3 4]}); (quant :b1) gives them; (quant :b1 nil)
   goes back to the defaults."
  ([id] (:q (quant-src id)))
  ([id opts]
   (let [src (quant-src id)]
     (when-not (or (nil? opts) (map? opts)) (fail "The options are a map: {:meter \"6/8\" :divs [1 2 3 4]}, or nil"))
     (try (qz/options opts nil) (catch :default e (fail (.-message e))))
     ((:keep! src) opts)
     (or opts :defaults))))

(defn track!
  "Finds the beats of a canvas hz (or a tree box without measures) played freely, in seconds or at any tempo
   (kairotic.tempo, issue #106), and keeps the time map in its :quant (one event of the history), so that its
   score is quantized through them and stays as it is while it is edited: (track! :b1), or with options
   for the quantizer, (track! :b1 {:meter \"6/8\"}). (quant :b1 {:time :track}) finds them each time
   instead; (track! :b1 nil) forgets them. → {:tempo bpm :beats n}."
  ([id] (track! id {}))
  ([id opts]
   (let [{:keys [q gx notes keep!]} (quant-src id)]
     (if (nil? opts)
       (do (keep! (not-empty (dissoc q :time))) :forgotten)
       (let [q2 (merge (dissoc q :time) opts)
             m (qz/time-map-of notes (qz/options (assoc q2 :time :track) gx))]
         (when-not m (fail (str id ": too few notes to find a beat in")))
         (keep! (assoc q2 :time m))
         {:tempo (js/Math.round (tm/tempo-of-map m)) :beats (count m)})))))

(defn downbeat!
  "Says that the note of a quantized score (a canvas hz's, a free tree box's) that starts at beat t starts a bar (issue
   #106): kept in its :quant as :downbeat (the note's own time, as played), one event of the history. Played freely and
   tracked, the beats are found again with that note on a downbeat; in beats already, the bars move so that it starts
   one (what comes before it is a pickup). (downbeat! :b1 2.5); (downbeat! :b1 nil) forgets it. → {:downbeat time}."
  [id t]
  (let [{:keys [q gx notes keep!]} (quant-src id)]
    (if (nil? t)
      (let [q2 (dissoc q :downbeat)
            q2 (if (vector? (:time q)) (assoc q2 :time (or (qz/time-map-of notes (qz/options (assoc q2 :time :track) gx)) (:time q))) q2)]
        (keep! (not-empty q2))
        :forgotten)
      (let [m (qz/time-map-of notes (qz/options q gx))
            src (if m (tm/->time m t) t)
            n (when (seq notes) (apply min-key (fn [n] (js/Math.abs (- (:on n) src))) notes))
            _ (when-not n (fail (str id " has no notes")))
            db (cv/round-to (:on n) 6)
            q2 (assoc q :downbeat db)
            ;; a time map kept (track!): found again, with the note on a downbeat
            q2 (if (vector? (:time q))
                 (assoc q2 :time (or (qz/time-map-of notes (qz/options (assoc q2 :time :track) gx)) (fail (str id ": too few notes to find a beat in"))))
                 q2)]
        (keep! q2)
        {:downbeat db}))))

(defn enharmonic!
  "Writes the note of a quantized score (a canvas hz's, or a free tree box's) that starts at beat t with MIDI
   pitch m another way (c#4 → db4 → b##3 → c#4 …), or with the name given; kept with its options (:quant
   :spell), one event of the history. (enharmonic! :b1 2 61), (enharmonic! :b1 2 61 \"db4\"),
   (enharmonic! :b1 2 61 nil): chosen again by the key."
  ([id t m] (enharmonic! id t m ::next))
  ([id t m nm]
   (let [{:keys [q quantize keep!]} (quant-src id) m (js/Math.round m)
         near? (fn [[[bt p] _]] (and (< (js/Math.abs (- bt t)) 1e-4) (= p m)))
         cur (or (some (fn [kv] (when (near? kv) (second kv))) (:spell q))
                 (some (fn [e] (when (and (< (js/Math.abs (- (:t e) t)) 1e-4) (= m (js/Math.round (:pitch e)))) (:name e)))
                       (mt/notes (quantize q))))
         names (mapv sp/->name (sp/spellings m))
         nm (cond (= nm ::next) (get names (mod (inc (max -1 (.indexOf names cur))) (count names)))
                  (nil? nm) nil
                  :else (or (some-> (sp/parse nm) (as-> w (when (= m (sp/->midi w)) (sp/->name w))))
                            (fail (str nm " does not sound " (mt/pitch-name m)))))
         spell (cond-> (into {} (remove near? (:spell q))) nm (assoc [t m] nm))]
     (keep! (not-empty (cond-> (dissoc q :spell) (seq spell) (assoc :spell spell))))
     nm)))

(defn divisions
  "The ways the beat that holds beat t of a quantized score (a canvas hz's, a free tree box's) can be
   divided, the current one first: n (n parts), [n1 n2] (in halves), [:merge n] (with the next beat)."
  [id t]
  (let [{:keys [q gx notes]} (quant-src id)]
    (qz/choices notes (qz/options q gx) t)))

(defn division!
  "Divides the beat that holds beat t of a quantized score the next way (see divisions), or the way
   given; the choice is kept with its options (:quant :fix), one event of the history. (division! :b1 2.5),
   (division! :b1 2.5 3), (division! :b1 2.5 nil) lets the quantizer choose again."
  ([id t]
   (let [{:keys [q gx notes keep!]} (quant-src id)
         {:keys [choice opts]} (qz/next-choice notes q gx t)]
     (keep! opts)
     choice))
  ([id t c]
   (let [{:keys [q gx notes keep!]} (quant-src id)
         {:keys [s pair]} (qz/choices notes (qz/options q gx) t)
         c (when (some? c) (or (qz/sane-choice c) (fail "A division is n, [n1 n2] or [:merge n]")))
         near? (fn [a b] (and a b (< (js/Math.abs (- a b)) 1e-6)))
         fix (into {} (remove (fn [[x _]] (or (near? x s) (near? x pair))) (:fix q)))
         fix (if c (assoc fix (if (and (vector? c) (= :merge (first c))) (or pair s) s) c) fix)]
     (keep! (not-empty (cond-> (dissoc q :fix) (seq fix) (assoc :fix fix))))
     c)))

(defn quantize!
  "Writes a tree box's free time in measures, as its score shows them (with its :quant, and opts): one
   event of the history (undo goes back). Its key, tuning, grid and name stay on the tree."
  ([id] (quantize! id {}))
  ([id opts]
   (let [b (need-box id)]
     (when-not (tree-box? b) (fail (str id " is not a tree box: (to-tree! " id ") makes one from a canvas hz")))
     (let [t (mtb/tree-of (:data b)) root (mt/attrs t)]
       (when (mt/measured? t) (fail (str id " is already written in measures")))
       (let [q (try (qz/quantize-tree t opts) (catch :default e (fail (.-message e))))
             q (mt/update-attrs q merge (select-keys root [:name :key :tuning :grid :tempo :accidentals]))]
         (dispatch! [:in id [:edit [[:set [] q]]]])
         (mt/summary q))))))

(defn unquantize!
  "Writes a tree box's notes in free time ([:voice [:par [:note {:at …}] …]]): one event of the history. A note
   that keeps where it really sounded (:tstamp.real, :dur.real) goes back there."
  [id]
  (let [b (need-box id)]
    (when-not (tree-box? b) (fail (str id " is not a tree box")))
    (let [f (tc/free-form (mtb/tree-of (:data b)) {:real true})]
      (dispatch! [:in id [:edit [[:set [] f]]]])
      (mt/summary f))))



(defn to-tree!
  "A new tree box beside a canvas hz with its strokes as notes in free time (and its grid, tuning and
   quantization as the tree's): the canvas hz's drawing, now as a tree, shown as its continuum."
  [id]
  (let [b (need-box id) d (hz-data id)
        ns (qz/strokes->notes d)
        t [:voice (cond-> {} (:gx d) (assoc :grid (:gx d)) (:gy d) (assoc :tuning (:gy d)) (:quant d) (assoc :quant (:quant d)))
           (into [:par] (for [n ns] [:note (assoc (:attrs n) :at (cv/round-to (:on n) 4) :dur (cv/round-to (- (:off n) (:on n)) 4))]))]
        [x y] [(:x b) (:y b)]
        nid (box "tree" (+ (or x 0) 40) (+ (or y 0) 40))]
    (tree! nid t)
    nid))

(declare patch->code)

(defn tree->buffer
  "The buffer d with the strokes of tree t (and, in a generic canvas, axes that fit it)."
  [d t]
  (if (cv/generic? d)
    (let [x (mt/->canvas t)] (assoc d :strokes (:strokes x) :ax (:ax x)))
    (assoc d :strokes (:strokes (mt/->strokes t)))))

(defn without-meta
  "x without metadata (a tree remembers where it was written; its recipe keeps only the tree)."
  [x]
  (cond (map? x) (into {} (map (fn [[k v]] [(without-meta k) (without-meta v)]) x))
        (vector? x) (mapv without-meta x)
        (seq? x) (apply list (map without-meta x))
        :else x))

(defn upstream-of
  "The boxes of patch p whose output reaches box id, through any chain of lines."
  [p id]
  (loop [front #{id} seen #{}]
    (let [new (set (for [[a _ b _] (:lines p) :when (and (front b) (not= a id) (not (seen a)))] a))]
      (if (empty? new) seen (recur new (into seen new))))))

(defn recipe-for
  "The recipe of tree t arriving at box id of the current patch: the tree, the boxes and lines upstream
   as code (their own recipes left out), and the box it came from."
  [id t]
  (let [p (current)
        up (upstream-of p id)
        sub {:boxes (into (sorted-map) (for [k up :let [b (get-in p [:boxes k])] :when b] [k (dissoc b :recipe)]))
             :lines (vec (filter (fn [[a _ b _]] (and (up a) (or (up b) (= b id)))) (:lines p)))}]
    (cond-> {:tree (without-meta t)}
      (seq up) (assoc :calls (patch->code sub))
      (some (fn [[a _ b _]] (when (= b id) a)) (:lines p)) (assoc :from (some (fn [[a _ b _]] (when (= b id) a)) (:lines p))))))

(declare keep-ghost!)
(defn keep!
  "Keeps what a box is showing, as its data, in one event of the history.
   (keep! :b3) of a box with a ghost (a number being dragged, an engine's proposal: preview!) writes the ghost, as
   its own gestures would; (keep!) every ghost (#650).
   (keep! :b5): the tree a canvas or score is showing, written into its buffer with the recipe that
   made it beside it (the tree and the boxes upstream).
   (keep! :b5 d): the whole data of a box that keeps what it found (a box with :tasks and a :model, such as
   fetch: (keep! :b5 {:url \"https://…\" :json {…}})); (keep! :b5 nil) empties it."
  ([] (keep-ghost!))
  ([id]
   (if (get-in @ghost [:boxes id])
     (keep-ghost! id)
   (let [b (need-canvas id) t (or (live-tree id) (fail (str id " is not showing a tree: send it one first")))]
     (dispatch! [:kept id (tree->buffer (canvas-data b) t) (recipe-for id t)])
     (swap! dismissed-trees assoc (fid id) t)
     (swap! live-trees dissoc (fid id))
     (mt/summary t))))
  ([id d]
   (let [b (need-box id) m (comp/model-of b)]
     (when-not m (fail (str id " keeps no data")))
     (when-not (or (nil? d) (map? d)) (fail "The data of a box is a map, or nil to empty it"))
     (if (= (when d ((:load m) d)) (:data b))
       :unchanged
       (do (dispatch! [:data id d]) :kept)))))

(defn values!
  "Keeps values of an html box in its data, in one event of the history (issue #146), as a knob keeps its
   value in its text: (values! :b5 {:freq 440 :name \"a\"}); nil forgets one. Its elements named so show
   them, and the work keeps them."
  [id m]
  (let [b (need-box id)]
    (when-not (= :html (display-of b)) (fail (str id " is not an html box")))
    (when-not (map? m) (fail "The values are a map: (values! :b5 {:freq 440})"))
    (let [vs (hic/clean-values m) old (hic/clean-values (get-in b [:data :values]))]
      (when (empty? vs) (fail "No value that can be kept: names are words, values numbers, texts, keywords or true/false"))
      (if (every? (fn [[k v]] (if (nil? v) (not (contains? old k)) (= v (get old k)))) vs)
        :unchanged
        (do (dispatch! [:in id [:values vs]]) :kept)))))

(defn recipe
  "The recipe kept beside a buffer: (recipe :b5) → {:tree … :calls … :from … :stale true if the buffer
   changed since}. (recipe :b5 r) sets it (the code of a work does), (recipe :b5 nil) removes it."
  ([id] (:recipe (need-box id)))
  ([id r] (need-box id) (dispatch! [:recipe id r]) (some? (sane-recipe r))))

(defn remake!
  "Writes the tree of a buffer's recipe back into the buffer (one event): what keep! wrote, without the
   changes made since."
  [id]
  (let [b (need-canvas id)
        r (or (:recipe b) (fail (str id " has no recipe: it was not kept from a tree")))]
    (dispatch! [:kept id (tree->buffer (canvas-data b) (:tree r)) r])
    (mt/summary (:tree r))))

(defn unlive!
  "Stops showing the tree a box received: its buffer again."
  [id]
  (when-let [t (live-tree id)] (swap! dismissed-trees assoc (fid id) t))
  (swap! live-trees dissoc (fid id))
  :ok)

(defn compilation
  "How the compilation of a code box went: {:status :error :info}."
  [id]
  (let [d (need-code-box id)]
    (select-keys (cbox/compiled (:language d) (source id)) [:status :error :info])))

(defn trust-scripts
  "Allows (or not) this tab to evaluate the script boxes of the open work. Solo and
   local works always allow it; in a shared room it has to be asked for, because a script runs the
   code of whoever wrote it inside this page."
  [on?]
  (reset! cbox/trust (boolean on?))
  (cbox/forget-language! "clojurescript")
  (cbox/forget-language! "component")
  (cbox/forget-language! "pattern")
  (render-all!)
  (boolean on?))

(defn components
  "The available box classes."
  [] (mapv first (comp/listing)))

(defn help
  "What a box class does: (help \"ramp\")."
  [cls-name]
  (let [d (or (comp/lookup (str cls-name))
              (when (seq (hlp/of (str cls-name))) (assoc (hlp/of (str cls-name)) :class (str cls-name)))
              (fail (str "There is no class " (pr-str cls-name) "; see (components)")))]
    (show-help! (:class d))
    (cond-> {:class (:class d) :doc (:doc d)}
      (:usage d) (assoc :usage (:usage d))
      (vector? (:io d)) (assoc :inlets (first (:io d)) :outlets (second (:io d))))))

(defn patch [] (current))

(defn boxes
  ([] (keys (:boxes (current))))
  ([s] (keep (fn [[id b]] (when (str/includes? (:text b) s) id)) (:boxes (current)))))

;; navigating the history (creates no events: it only changes where you are)

(defn here []
  (let [p (norm (:pos @world))]
    (if p {:segment (first p) :n (second p) :moment (depth-of p)} :no-events)))

(defn stop-follow! [] (when (:follow @ui) (swap! ui assoc :follow nil)))

(defn children-at [nid idx]
  (filter (fn [n] (and (= (:parent n) nid) (= (:at n) idx))) (vals (:nodes @hist))))

(defn leaf? [[nid idx]]
  (and (node nid) (= idx (count (:events (node nid)))) (empty? (children-at nid idx))))

(defn auto-advance!
  "With front on, moves forward to the newest tip that continues your line."
  []
  (let [{:keys [pos auto]} @world]
    (when (and auto pos (not (:follow @ui)))
      (let [p (norm pos) f (front-from p)]
        (when (and f (not= (norm f) p))
          (swap! world assoc :prev-pos p :pos f :jumped-at (js/Date.now)))))))

(defn front
  "Turns on or off moving forward with anyone's gestures."
  [on?]
  (swap! world assoc :auto (boolean on?) :prev-pos nil)
  (when on? (auto-advance!))
  (boolean on?))

(declare show-leave-dialog!)

(defn not-performing!
  "Travelling in the history leaves the take behind: in Perform, it is asked for first."
  [] (when @perf
       (show-leave-dialog!)
       (fail "You are in Perform: leave it first with (compose), keeping the take or not.")))

(defn perf-undo!
  "In Perform, ◀ and Ctrl+Z take back your last changes of the take (and ▶ brings them again)."
  [k]
  (swap! perf (fn [st]
                (loop [st st k k]
                  (let [e (peek (:own st))]
                    (if (or (zero? k) (nil? e) (<= (:t e) (or (:cut st) 0)))
                      (perf-recompute st)
                      (recur (-> st (update :own pop) (update :redo conj e)) (dec k)))))))
  (jam-push!)
  {:take (count (perf-events @perf))})

(defn perf-redo! [k]
  (swap! perf (fn [st]
                (loop [st st k k]
                  (let [e (peek (:redo st))]
                    (if (or (zero? k) (nil? e))
                      (perf-recompute st)
                      ;; brought again now: it takes its place at the end of the take
                      (recur (-> st (update :redo pop) (update :own conj (assoc e :t (work-now)))) (dec k)))))))
  (jam-push!)
  {:take (count (perf-events @perf))})

(defn goto [nid n]
  (not-performing!)
  (when-not (node nid) (fail (str "There is no segment " (pr-str nid))))
  (stop-follow!)
  (let [p (norm [nid n])]
    (swap! world assoc :pos p :auto (leaf? p) :prev-pos nil))
  (here))

(defn rewind
  ([] (rewind 1))
  ([k]
   (if @perf
     (perf-undo! k)
     (do (stop-follow!)
         (swap! world assoc :auto false :prev-pos nil)
         (dotimes [_ k]
           (let [p (norm (:pos @world))]
             (when (and p (pos? (second p)))
               (swap! world assoc :pos (norm [(first p) (dec (second p))])))))
         (here)))))

(defn undo [] (rewind 1))

(defn forward
  ([] (forward 1))
  ([k]
   (if @perf
     (perf-redo! k)
     (do (stop-follow!)
         (swap! world assoc :auto false :prev-pos nil)
         (dotimes [_ k]
           (let [p (norm (:pos @world))]
             (when p
               (let [[nid idx] p n (node nid)]
                 (if (< idx (count (:events n)))
                   (swap! world assoc :pos [nid (inc idx)])
                   (when-let [c (last (sort-by :t (children-at nid idx)))]
                     (swap! world assoc :pos [(:id c) 1])))))))
         (here)))))

(defn tip []
  (not-performing!)
  (stop-follow!)
  (when-let [p (norm (:pos @world))] (swap! world assoc :pos (tip-of (first p)) :auto true :prev-pos nil))
  (auto-advance!)
  (here))

(defn merge-from
  "Brings to where you are the events of the branch that goes through [segment n]. The merge is one more event."
  [nid n]
  (not-performing!)
  (when-not (node nid) (fail (str "There is no segment " (pr-str nid))))
  (when (#{:connecting :none} (:mode @hist)) (fail "Open a work before merging."))
  (let [src (norm [nid n]) tgt (norm (:pos @world))]
    (when-not tgt (fail "First place yourself at some point of the history."))
    (let [{:keys [error events renamed]} (plan-merge tgt src)]
      (when error (fail error))
      (stop-follow!)
      (let [id (with-tx {:via :merge} (fn [] (new-node! (first tgt) (second tgt) events src)))]
        (swap! world assoc :pos [id (count events)] :auto true :prev-pos nil))
      (cond-> {:events-merged (dec (count events))}
        (seq renamed) (assoc :renamed renamed)))))

(defn simultaneity
  "Interval (ms) below which two gestures are considered parallel and branch."
  ([] (:simul-ms @settings))
  ([ms]
   (when-not (and (number? ms) (<= 0 ms 10000)) (fail "Use a number of milliseconds between 0 and 10000."))
   (swap! settings assoc :simul-ms ms)
   (when (persist?)
     (let [path (work-base)]
       (enqueue! path (fn [] (.update (.doc @dbref path) (clj->js {:simultaneity_ms ms}))))))
   ms))

(defn branches []
  (let [ns (vals (:nodes @hist))
        parents (set (keep :parent ns))]
    {:segments (count ns)
     :tips (count (remove (fn [n] (parents (:id n))) ns))
     :events (reduce + (map (comp count :events) ns))}))

;; ───────────────────────── projections ─────────────────────────

(defn box-num [k] (let [m (re-matches #"b(\d+)" (name k))] (if m (js/parseInt (second m) 10) 1e9)))

(defonce code-style
  ;; how the Code tab writes the lines of the work: :chains (->, doto, to; the default, #433) or :flat (a connect
  ;; each), #407. Links, the clipboard, Claude and the agents always read and write the work flat (patch->code).
  (atom (or (try (some-> (.getItem js/localStorage "kairotic.code-style") keyword #{:flat :chains :data}) (catch :default _ nil)) :chains)))

(defn lines->chains
  "The lines of patch p written as chains where they follow each other in the work's order (#407, #380, #399): a
   line that leaves the box the one before it reached goes on its chain, (-> :b1 (to :b2) (to 1 :b3 0)); lines in a
   row from one box go together, (doto :b1 (to :b2) (to :b3)); a line alone is a connect. Boxes are called by their
   names if they have them. Applied, the lines come back in exactly the same order (the order messages fan out in)."
  [p]
  (let [ls (vec (:lines p)) n (count ls)
        nm (fn [id] (or (get-in p [:boxes id :name]) id))
        step (fn [[_ o b i]] (if (and (zero? o) (zero? i)) (str "(to " (nm b) ")") (str "(to " o " " (nm b) " " i ")")))
        run (fn [i same?] (loop [j i] (if (and (< (inc j) n) (same? (nth ls j) (nth ls (inc j)))) (recur (inc j)) j)))]
    (loop [i 0 out []]
      (if (>= i n)
        out
        (let [[a o b k :as l] (nth ls i)
              j (run i (fn [x y] (= (nth x 2) (first y))))
              d (run i (fn [_ y] (= a (first y))))]
          (cond
            (> j i) (recur (inc j) (conj out (str "(-> " (nm a) " " (str/join " " (map step (subvec ls i (inc j)))) ")")))
            (> d i) (recur (inc d) (conj out (str "(doto " (nm a) " " (str/join " " (map step (subvec ls i (inc d)))) ")")))
            :else (recur (inc i) (conj out (str "(connect " (nm a) " " o " " (nm b) " " k ")")))))))))

(defn clj-classes "The classes whose source is ClojureScript (script…)." []
  (vec (for [[k d] @comp/registry :when (= "clojurescript" (:language d))] k)))
(defn quote-sources
  "Code with each (fn …) written as the source of a box, [:script (fn [m] …)] or (code :b3 (fn [m] …)), turned into
   the string of its exact text, which is what the box keeps (#650; the walk is window.kairoticForms, index.html)."
  [code]
  (if-let [f (.-kairoticForms js/window)] (.quoteSources f (str code) (clj->js (clj-classes))) code))
(defn fn-form? "Whether a source is one (fn …), written as a form and not as a string." [src]
  (boolean (when-let [f (.-kairoticForms js/window)] (.fnForm f (str src)))))
(declare patch->code work->data-lines)
(defn shown-code "The work's code as the Code tab writes it (flat, in chains, or as data)." [p] (patch->code p @code-style))

(defn patch->code
  ([p] (patch->code p :flat))
  ([p style]
  (let [ids (sort-by box-num (keys (:boxes p)))]
    (str/join "\n"
              (concat (if (= style :data)
                        ;; the boxes and lines as data, and their places (#407, plan step 5)
                        (when (seq ids) (cons ";; boxes and lines, as data" (work->data-lines p)))
                        (cons ";; boxes"
                              (for [id ids :let [{:keys [text x y]} (get-in p [:boxes id])]]
                                (str "(box " id " " (pr-str text) " " x " " y ")"))))
                      ;; the names live code calls boxes by (#407)
                      (let [nm (filter (fn [id] (:name (get-in p [:boxes id]))) ids)]
                        (when (seq nm)
                          (concat ["" ";; names"]
                                  (for [id nm] (str "(name-box " id " " (get-in p [:boxes id :name]) ")")))))
                      (let [pr (filter (fn [id] (:present (get-in p [:boxes id]))) ids)]
                        (when (seq pr)
                          (concat ["" ";; presentation"]
                                  (for [id pr :let [[x y] (get-in p [:boxes id :present])]]
                                    (str "(present " id " " x " " y ")")))))
                      ;; (a view its class no longer has, from an older work, is not written: #650)
                      (let [vw (filter (fn [id] (let [b (get-in p [:boxes id]) vs (comp/views-of b) v (comp/view-name b (:view b))]
                                                  (and (:view b) (some #{v} vs) (not= v (first vs)))))
                                       ids)]
                        (when (seq vw)
                          (concat ["" ";; views"]
                                  (for [id vw] (str "(view " id " " (pr-str (get-in p [:boxes id :view])) ")")))))
                      (let [sh (filter (fn [id] (seq (get-in p [:boxes id :shows]))) ids)]
                        (when (seq sh)
                          (concat ["" ";; layers shown"]
                                  (for [id sh] (str "(show-layers " id (apply str (map #(str " " (pr-str %)) (sort (shown-layers (get-in p [:boxes id]))))) ")")))))
                      (let [ls (filter (fn [id] (get-in p [:boxes id :lens])) ids)]
                        (when (seq ls)
                          (concat ["" ";; lenses"]
                                  (for [id ls] (str "(lens " id " " (pr-str (get-in p [:boxes id :lens])) ")")))))
                      ;; the `patch @name` boxes pinned to a point of their line (#117)
                      (let [pn (filter (fn [id] (:pin (get-in p [:boxes id]))) ids)]
                        (when (seq pn)
                          (concat ["" ";; pinned lines"]
                                  (for [id pn] (str "(pin-ref " id " " (pr-str (get-in p [:boxes id :pin])) ")")))))
                      ;; the lab~ @name boxes muted, as channels of a mixer (#650)
                      (let [mu (filter (fn [id] (:mute (get-in p [:boxes id]))) ids)]
                        (when (seq mu)
                          (concat ["" ";; muted"]
                                  (for [id mu :let [m (get-in p [:boxes id :mute])]
                                        x (if (true? m) [id] (for [[a o i] (wire-mutes m)] [a o id i]))]
                                    (str "(mute " (pr-str x) ")")))))
                      (let [sz (filter (fn [id] (:size (get-in p [:boxes id]))) ids)]
                        (when (seq sz)
                          (concat ["" ";; sizes"]
                                  (for [id sz :let [[w h] (get-in p [:boxes id :size])]] (str "(resize " id " " w " " h ")")))))
                      (when (and (seq (:lines p)) (not= style :data)) ["" ";; lines"])
                      (case style
                        :data nil
                        :chains (lines->chains p)
                        (for [[a o b i] (:lines p)]
                          (str "(connect " a " " o " " b " " i ")")))
                      (mapcat (fn [id]
                                (let [b (get-in p [:boxes id])
                                      ls ((:code (data-model b)) id (:data b))
                                      ;; a ClojureScript source that is one (fn …) is written as code, not as a string (#650)
                                      src (get-in b [:data :source])
                                      ls (if (and (= "clojurescript" (:language (comp/lookup (box-class (:text b))))) (fn-form? src)
                                                  (= ls [(str "(code " id " " (pr-str src) ")")]))
                                           [(str "(code " id " " src ")")]
                                           ls)]
                                  (when (seq ls) (concat ["" (str ";; data of " id)] ls))))
                              (filter (fn [id] (let [b (get-in p [:boxes id])] (and (:data b) (:code (data-model b))))) ids))
                      ;; layers, their projections and marks
                      (when (or (:layers p) (:marks p) (:projections p))
                        (concat ["" ";; layers"]
                                (for [[id l] (sort-by key (:layers p)) :when (not= l layer-default)]
                                  (str "(layer " id " " (pr-str l) ")"))
                                (for [[id pr] (sort-by (comp box-num key) (:projections p))]
                                  (str "(project " id " " (:layer pr) " " (pr-str (:rect pr)) ")"))
                                (for [[id m] (:marks p)]
                                  (str "(mark " (:layer m) " " id " " (pr-str (dissoc m :layer)) ")"))))
                      ;; beside the data, the recipe that made it (keep!)
                      (mapcat (fn [id]
                                (when-let [r (get-in p [:boxes id :recipe])]
                                  ["" (str ";; recipe of " id (when (:stale r) " (stale: the buffer changed since)"))
                                   (str "(recipe " id " " (pr-str r) ")")]))
                              ids))))))

;; ───── the work as data, pretty: what the Data view of the Code tab shows ─────
;; Collections that fit in the width stay on one line; the others put one entry per line, aligned.
;; Keys come in a readable order: :text :x :y first, :data last, and :b2 before :b10.

(def edn-width 72)
(def key-rank {:class 0 :text 1 :x 2 :y 3 :present 4 :view 5 :size 6 :data 98 :recipe 99})

(defn natural-key
  "A sort key for map keys: the rank of known keys, then the name split into text and numbers."
  [k]
  (let [nm (if (keyword? k) (str (when (namespace k) (str (namespace k) "/")) (name k)) (pr-str k))]
    [(get key-rank k 50)
     (if (keyword? k) 0 1)
     (vec (map (fn [[_ txt num]] (if num [1 (js/parseInt num 10)] [0 txt]))
               (re-seq #"(\D+)|(\d+)" nm)))]))

(defn sorted-entries [m]
  (try (sort-by (comp natural-key key) m)
       (catch :default _ (seq m))))

(defn edn-line
  "EDN of x on one line, with the keys of its maps in the readable order."
  [x]
  (cond
    (map? x) (str "{" (str/join " " (for [[k v] (sorted-entries x)] (str (edn-line k) " " (edn-line v)))) "}")
    (vector? x) (str "[" (str/join " " (map edn-line x)) "]")
    (set? x) (str "#{" (str/join " " (map edn-line x)) "}")
    (seq? x) (str "(" (str/join " " (map edn-line x)) ")")
    :else (pr-str x)))

(defn pp-edn
  "EDN of x, at most `edn-width` wide where it can be, indented from column `col`."
  ([x] (pp-edn x 0))
  ([x col]
   (let [flat (edn-line x)]
     (if (or (<= (+ col (count flat)) edn-width) (not (coll? x)) (empty? x))
       flat
       (let [pad (fn [n] (apply str (repeat n " ")))]
         (cond
           (map? x)
           (str "{"
                (str/join (str "\n" (pad (inc col)))
                          (for [[k v] (sorted-entries x)]
                            (let [ks (edn-line k)
                                  vs (pp-edn v (+ col 2 (count ks)))]
                              (if (and (coll? v) (seq v) (str/includes? vs "\n") (> (count ks) 12))
                                (str ks "\n" (pad (+ col 2)) (pp-edn v (+ col 2)))
                                (str ks " " vs)))))
                "}")
           :else
           (let [[o c] (cond (vector? x) ["[" "]"] (set? x) ["#{" "}"] :else ["(" ")"])
                 inner (+ col (count o))]
             (str o (str/join (str "\n" (pad inner)) (map (fn [e] (pp-edn e inner)) x)) c))))))))

(defn patch->edn [p]
  (pp-edn {:boxes (:boxes p) :lines (vec (:lines p))}))

;; ───────────────────────── sub-patches ─────────────────────────
;; A `patch` box keeps a whole patch as its data, with its own history: editing inside it produces
;; events [:in :b5 [:box …]] in the history of the work, and its code is (inside :b5 …).

(comp/define! "patch"
  {:doc "An embedded sub-patch: ⌘/Ctrl+↓ goes inside it (Esc comes back). Its inlet / outlet boxes (numbered left to right) are its ports, as in every box with @ (patch @, grove @, lab~ @): added, taken away and moved as boxes, the signal ports (inlet~, outlet~) first; a new patch @ has none, a grove @ an inlet and an outlet, a lab~ @ an inlet~, an inlet and an outlet~. patch @name uses the line called name instead (its newest point, or the point it is pinned to), and makes it, empty, if the work has none; an embedded patch rewritten as patch @name takes its patch into that new line: double-click opens its tab."
   :usage "patch [label] · patch @line"
   ;; its ports: the inlet / outlet boxes of what it holds, or of the line it uses (patch @name, #117)
   :io (fn [b] (comp/patch-io (or (eng/inner-patch b) empty-patch)))
   :dynamic-io true
   ;; patch @name: a new line begins empty, and an embedded patch written so takes its patch into it (#117)
   :line {}
   :model {:empty empty-patch :step step :load sane-patch
           :code (fn [id d] (concat [(str "(inside " id)]
                                    (map (fn [l] (if (str/blank? l) l (str "  " l))) (str/split-lines (patch->code d)))
                                    [")"]))}})

(defn lab-template
  "How the line of a `lab~ @name` box begins (#117, #650): the inlet and outlet boxes that are its ports. A faust~ box
   rewritten as lab~ @name goes inside it (the line holds it as :b1, with its code and history), and the ports are
   made from its code: an inlet~ for each audio input, then an inlet for messages (parameters, Hz; and the voice ids
   of a polyphonic one) and an outlet~ for each output, wired to it. Any other box, or a new one, begins with an
   inlet~, an inlet and an outlet~, the inlet~ wired to the outlet~ (the sound goes through). Afterwards they are
   boxes like any others."
  [b]
  (let [fst? (and b (= "faust~" (comp/klass (:text b))))
        i (when fst? (kairotic.faust/info b))
        ins (if fst? (or (:ins i) 0) 1) outs (if fst? (max 1 (or (:outs i) 1)) 1) msgs (if (:poly i) 2 1)
        id (fn [n] (keyword (str "b" n)))
        x (fn [k] (+ 40 (* 90 k)))
        audio-in (for [k (range ins)] [(id (+ 2 k)) {:text "inlet~" :x (x k) :y 20} (when fst? [(id (+ 2 k)) 0 :b1 k])])
        msg-in (for [k (range msgs)] [(id (+ 2 ins k)) {:text "inlet" :x (x (+ ins k)) :y 20} (when fst? [(id (+ 2 ins k)) 0 :b1 k])])
        out (for [k (range outs)] [(id (+ 2 ins msgs k)) {:text "outlet~" :x (x k) :y 300} (when fst? [:b1 k (id (+ 2 ins msgs k)) 0])])
        all (concat audio-in msg-in out)]
    {:boxes (cond-> (into {} (map (fn [[k bx]] [k bx]) all)) fst? (assoc :b1 {:text "faust~" :x 40 :y 90}))
     :lines (if fst? (vec (keep peek all)) [[:b2 0 :b4 0]])}))

(comp/define! "lab~"
  {:doc "A signal-processing sub-patch with a line of its own, written lab~ @name (#117, #650): a piece of sound worked on and refined apart from the work, as a tree is a piece of musical data. Inside go faust~, osc~, gendy~, ring~, analysers, controls and other lab~ @; its inlet~, inlet and outlet~ boxes are its ports, and outside it shows only what is presented inside. A click on its @name enters it. A new one begins with an inlet~, an inlet for messages and an outlet~; a faust~ box rewritten as lab~ @name goes inside it, with its code and history, between ports made from its code. The faust~ boxes wired to one another inside it sound as one Faust program (each keeps its code and its controls; a loop between them, or a polyphonic one, stays apart); their variants (⌥+click a slider) are heard as the lab sounds, and ⇧⌥ on a slider of another of them crosses the two. Selected, it is played by the keys as an instrument (a w s e d…, z x the octave): the notes enter by its inlet for messages, as [hz] and [], and go where that inlet is wired inside; a midiin wired to it plays it too. Lines nest within one domain: a grove @ cannot go inside it, nor a patch @ that holds one. Its M mutes what comes out of it, as a channel of a mixer: a click on it, or (mute :bN) and (unmute :bN), (mute \"@name\") for every box using that line; inside, it goes on sounding, and muted is kept in the work. Its S puts it in solo, for listening (not kept): the other lab~ @ go silent; (solo :bN), (unsolo), and the S on its tab."
   :usage "lab~ @name"
   :line {:template lab-template :takes #{"faust~"} :holds :b1}})

;; grove @name: the sub-patch of musical data (#117, #650), lab~ @'s sibling. Its line begins with a tree between an
;; inlet and its one outlet; a tree box rewritten so goes inside, with its history, as that tree.
(comp/define! "grove"
  {:doc "A composition sub-patch with a line of its own, written grove @name (#117, #650): a piece of music worked on apart from the work, as lab~ @ is a piece of sound. Inside go trees, mt boxes, fn, quantize, judges and cameras (score, roll); its inlet and outlet boxes are its ports, and outside it shows only what is presented inside. A click on its @name enters it. A new one begins with a tree between an inlet and its one outlet (what comes out, checked: a tree that is not valid goes out all the same, with ⚠ and why; a reader~ wired from it plays it); more inlets and outlets are added inside, as boxes. A tree box rewritten as grove @name goes inside it, with its tree and its history. Lines nest within one domain: a lab~ @ cannot go inside it, nor a patch @ that holds one."
   :usage "grove @name"
   :line {:template {:boxes {:b1 {:text "inlet" :x 40 :y 20}
                             :b2 {:text "tree" :x 40 :y 70}
                             :b3 {:text "outlet" :x 40 :y 340}}
                     :lines [[:b1 0 :b2 0] [:b2 0 :b3 0]]}
          :takes #{"tree"} :holds :b2}})


(defn need-patch-box [id]
  (let [b (need-box id)]
    (when-not (embedded? b) (fail (str id " is not a patch box (create one with (box \"patch\" x y))")))
    id))

(defmacro inside
  "Runs the body inside the sub-patch :bN: (inside :b5 (box \"inlet\" 20 20) (connect …))."
  [id & body]
  `(do (need-patch-box ~id)
       (binding [*inside* (conj *inside* ~id)] ~@body)
       ~id))

(declare render-all!)

(defn enter
  "Opens the sub-patch :bN: the patch, the code and the commands now act inside it."
  [id]
  ;; a `patch @name` opens its line, in its tab (#117)
  (when (line-ref? (need-box id)) (fail (str id " uses a line: (open-ref " id ") opens it in its tab")))
  (need-patch-box id)
  (swap! view-path conj id)
  (swap! ui merge nothing-chosen {:dirty false})
  (render-all!)
  (cmd-path))

(defn up
  "Goes back to the patch that contains this one (or n levels up)."
  ([] (up 1))
  ([n] (swap! view-path (fn [p] (vec (drop-last (min n (count p)) p))))
       (swap! ui merge nothing-chosen {:dirty false})
       (render-all!)
       (cmd-path)))

(defn top "Goes back to the work itself." [] (up (count @view-path)))

(defn patch->source
  "A patch as EDN for the :patch of an abstraction."
  [p]
  (str "{:boxes {"
       (str/join "\n          " (for [id (sort-by box-num (keys (:boxes p)))] (str id " " (pr-str (get-in p [:boxes id])))))
       "}\n  :lines " (pr-str (:lines p)) "}"))

(defn abstract
  "Turns the sub-patch :bN into a class: a new component box defines it with :patch, and :bN becomes an
   instance of it. Write $1 $2 … in the texts inside to take the words of each instance."
  [id class-name]
  (need-patch-box id)
  (when-not (and (string? class-name) (re-matches #"[A-Za-z][A-Za-z0-9_~+*/<>=!?-]*" class-name))
    (fail "The class name is one word, e.g. \"voice\""))
  (when (comp/lookup class-name) (fail (str "«" class-name "» already exists")))
  (let [b (need-box id)
        src (str ";; " class-name " · an abstraction made from a patch\n"
                 "{:class " (pr-str class-name) "\n"
                 " :doc " (pr-str (str "Abstraction made from the sub-patch " id ".")) "\n"
                 " :usage " (pr-str class-name) "\n"
                 " :patch " (patch->source (or (:data b) empty-patch)) "}")
        nid (next-id)]
    (box nid "component" (+ (:x b) 180) (:y b))
    (code nid src)
    (text! id class-name)
    nid))

;; ───────────────────────── evaluation ─────────────────────────

(defn eval-str [code] (js/scittle.core.eval_string (quote-sources code)))

(def example "\n(box :b1 \"canvas\" 40 60)\n(box :b2 \"loadbang\" 40 15)\n(box :b3 \"ramp 0 1 10 loop\" 140 15)\n(box :b4 \"reader path\" 40 290)\n(box :b5 \"canvas hz\" 500 60)\n(box :b6 \"phasor~ 0.25\" 500 15)\n(box :b7 \"reader~ norm 2 gate\" 500 290)\n(box :b8 \"osc~\" 500 340)\n(box :b9 \"osc~\" 600 340)\n(box :b10 \"gain~ 0.4\" 500 500)\n(box :b13 \"gain~\" 500 450)\n(box :b14 \"gain~\" 600 450)\n(box :b15 \"adsr~ 30 200 0.6 400\" 700 340)\n(box :b16 \"adsr~ 5 120 0.4 900\" 870 340)\n(box :b11 \"space~ 0 1\" 240 330)\n(box :b12 \"dac~ 1 2\" 240 470)\n(connect :b2 0 :b3 0)\n(connect :b3 0 :b4 0)\n(connect :b1 1 :b4 1)\n(connect :b6 0 :b7 0)\n(connect :b5 1 :b7 1)\n(connect :b7 0 :b8 0)\n(connect :b7 1 :b9 0)\n(connect :b8 0 :b13 0)\n(connect :b9 0 :b14 0)\n(connect :b7 2 :b15 0)\n(connect :b7 3 :b16 0)\n(connect :b15 0 :b13 1)\n(connect :b16 0 :b14 1)\n(connect :b13 0 :b10 0)\n(connect :b14 0 :b10 0)\n(connect :b10 0 :b11 0)\n(connect :b4 0 :b11 0)\n(connect :b11 0 :b12 0)\n(connect :b11 1 :b12 1)\n(axis :b1 :x -1 1)\n(axis :b1 :y -1 1)\n(stroke :b1 [[0 0.9] [0.7 0.6] [0.9 -0.1] [0.5 -0.7] [-0.2 -0.85] [-0.8 -0.4] [-0.9 0.3] [-0.45 0.8] [0 0.9]])\n(stroke :b5 [[0 220] [1 220] [2 330] [2.5 293.66] [3 440] [4 220]])\n(stroke :b5 [[0 330] [1.5 392]])\n(stroke :b5 [[2 261.63] [3 293.66] [4 330]])\n(present :b1 0 0)\n(present :b5 430 0)\n(present :b11 0 210)")






(defn box-num-e [k] (cv/id-num k))

(declare top-forms playable? play-data!)
(defn try-code
  "Evaluates code (a string: calls) or applies events (a vector of them) on patch p, in a scratch patch,
   without touching the history: [the patch after, the events made]. The base of `with` (29-db.cljs)."
  [p code-or-evs]
  (let [prev-s @scratch prev-t @tried]
    (reset! scratch p)
    (reset! tried [])
    (try
      (if (string? code-or-evs)
        (if (re-find #"\(=>|\[:=>" code-or-evs)
          ;; a patch as data (#407): each form whose value is a chain or voices is put in the patch
          (doseq [[a b] (top-forms code-or-evs)]
            (let [v (eval-str (subs code-or-evs a b))] (when (playable? v) (play-data! v))))
          (eval-str (str "(do " code-or-evs "\n nil)")))
        (doseq [ev code-or-evs] (when (vector? ev) (dispatch-root! ev))))
      [@scratch @tried]
      (finally (reset! scratch prev-s) (reset! tried prev-t)))))

(defn build
  "Evaluates code in a scratch patch and returns the resulting patch, without touching the history."
  [code]
  (first (try-code empty-patch code)))

(defn same-data-code?
  "Whether box id keeps data that writes the same code in patches a and b (the code is the work as the Code tab
   reads it: data read back from it may differ in what the code does not say, as the text of a tree's source)."
  [a b id]
  (let [x (get-in a [:boxes id]) y (get-in b [:boxes id]) f (:code (comp/model-of y))]
    (boolean (and x f (= (:text x) (:text y)) (= (f id (:data x)) (f id (:data y)))))))

(defn code-events
  "The events that turn patch cur into p, the patch some code builds (boxes, lines, what they keep, layers and
   marks), leaving alone the data that already writes the same code; nil if the patch they give would not read
   as p's code."
  [cur p]
  (let [evs (vec (remove (fn [[op id]] (and (= op :data) (same-data-code? cur p id))) (rel/patch-diff cur p)))]
    (when (= (patch->code (reduce step cur evs)) (patch->code p)) evs)))

(defn run-code!
  "Applies the code to the patch on screen (discussion #407). Only what the code changes becomes the history:
   one event with its boxes, lines and texts (a [:batch …]), so what stays the same stays as it was, there and in
   the sound; a whole patch (:load) only if those changes could not rebuild it exactly. Returns how many
   changes it made (0: none), or :load."
  [code]
  (let [p (build code) evs (code-events (current) p)]
    (cond (nil? evs) (do (dispatch! [:load p]) :load)
          (empty? evs) 0
          ;; a box made or deleted starts from nothing, as when it is made or deleted by hand
          :else (do (doseq [[op id] evs :when (#{:box :delete} op)] (forget-box! id))
                    (dispatch-all! evs)
                    (count evs)))))

(defn load-example [] (run-code! example))

;; While a number of the Live view is dragged (#650), its form is evaluated as a preview: the changes it would make
;; are not written; those that only rewrite the text or the data (a source) of boxes are shown and heard as a ghost,
;; and the form is evaluated for real, as one event, when the number is let go (14-editor.cljs).
(defonce previewing (atom false))
(declare render-scene preview!)

(defn preview-events!
  "The events a form would write, as a preview: only rewritten texts and data are shown (a box made or taken away
   waits for the release). Returns whether any was shown."
  [evs]
  (let [texts (into {} (keep (fn [[op id t]] (when (= op :text) [id t])) evs))
        data (into {} (keep (fn [[op id d]] (when (= op :data) [id d])) evs))]
    (when (and (or (seq texts) (seq data)) (every? (fn [[op]] (#{:text :move :data} op)) evs))
      (preview! {:texts texts :data data :why "a number of the Live view, dragged"})
      true)))

(defn as-one-event!
  "Calls f, which makes the patch (box, connect…), on a copy of the patch on screen, and writes what it changed
   as one event of the history (discussion #407): what f makes is one gesture, one Ctrl+Z. Returns what f
   returns. Inside a scratch patch (the Code tab being applied), f just runs."
  [f]
  (if @scratch
    (f)
    (let [cur (current) prev-s @scratch prev-t @tried
          [p v] (try (reset! scratch cur) (reset! tried [])
                     (let [v (f)] [@scratch v])
                     (finally (reset! scratch prev-s) (reset! tried prev-t)))
          evs (or (code-events cur p) (fail "These changes cannot be written as one event."))]
      (if @previewing
        (preview-events! evs)
        (do (doseq [[op id] evs :when (#{:box :delete} op)] (forget-box! id))
            (dispatch-all! evs)))
      v)))

;; ───── the ghost (#650): preview!, keep!, discard!, preview ─────

(declare schedule-emit!)

(defn preview "The ghost now: {:path … :boxes {box {:text … :source … :data … :why …}}}, or nil." [] @ghost)

(defn- ghost-forget!
  "A ghost changes the text a box sounds with: [[id old new] …]; what it holds is kept or forgotten as by text!."
  [path changes]
  (when (= path (cmd-path))
    (doseq [[id old new] changes]
      (eng/retext! (fid id) old new)
      ;; already kept or forgotten here: the next sending of the trees must not forget it again (a ramp dragged with
      ;; ⌥ would stop a moment after each step)
      (swap! forgotten-now assoc (fid id) new))))

(defn- sounding-text
  "The text box id sounds with now on path: its ghost's, or its own."
  [path id]
  (let [g @ghost]
    (or (when (= path (:path g)) (get-in g [:boxes id :text]))
        (get-in (root-patch) (into (vec (mapcat (fn [i] [:boxes i :data]) path)) [:boxes id :text])))))

(defn preview!
  "Shows and plays what boxes would be, without writing it (a ghost): (preview! {:texts {:b3 \"osc~ 230\"}}),
   {:sources {:b4 \"(fn [m] …)\"}} for the source of a code box, {:data {:b2 tree}} for the data of a box; :why says
   what made it, :by who proposes it (:futures, the box a tree came from; nil if nobody: a number you drag) — both
   stay in the history if it is kept —, :path the sub-patch (the one on screen by default). It is added to the ghosts of other boxes, and
   takes the place of a box's own. (keep! :b3) writes it, (discard! :b3) forgets it. A new text forgets what the box
   held while it sounded; a new source or data keeps its state."
  [{:keys [path texts sources data why by new]}]
  (let [path (vec (or path (cmd-path)))
        g @ghost
        old (if (= path (:path g)) (:boxes g) {})
        ids (distinct (concat (keys texts) (keys sources) (keys data)))
        was (into {} (for [id (keys texts)] [id (sounding-text path id)]))
        boxes (reduce (fn [m id]
                        (assoc m id (cond-> {:why why}
                                      by (assoc :by by)
                                      (contains? texts id) (assoc :text (str (get texts id)))
                                      (contains? sources id) (assoc :source (str (get sources id)))
                                      (contains? data id) (assoc :data (get data id)))))
                      old ids)
        ;; boxes that are not there yet (#172): {id {:text :x :y :wire [from outlet inlet] :why :group}}
        boxes (reduce (fn [m [id n]]
                        (assoc m id (merge {:why why} (when by {:by by}) (select-keys n [:text :x :y :wire :why :group :tail-of]) {:new true})))
                      boxes new)]
    (reset! ghost {:path path :boxes boxes})
    (ghost-forget! path (for [id (keys texts)] [id (get was id) (str (get texts id))]))
    (render-scene (current))
    ;; what the ghost changes is sent again (a tree to a fn whose code changed)
    (schedule-emit!)
    (preview)))

(defn- ghost-take!
  "Takes the ghosts of ids (all with none) away; returns them, {box ghost}."
  [ids]
  (let [{:keys [path boxes]} @ghost ids (if (seq ids) (set ids) (set (keys boxes)))
        taken (select-keys boxes ids) left (apply dissoc boxes ids)]
    (reset! ghost (when (seq left) {:path path :boxes left}))
    [path taken]))

(defn discard!
  "(discard! :b3): forgets the ghost of box :b3, writing nothing; (discard!) every ghost."
  [& ids]
  (let [[path taken] (ghost-take! ids)]
    (ghost-forget! path (keep (fn [[id g]] (when (contains? g :text) [id (:text g) (sounding-text path id)])) taken))
    (render-scene (current))
    (schedule-emit!)
    (vec (keys taken))))

(defn- ghost-tx
  "The transaction of keeping ghosts gs (#382): the one there is, with why they were shown and who proposed them (if
   it was one). What an agent or Claude was asked says more than the ghost: it stays."
  [gs]
  (let [whys (distinct (filter seq (map (comp str :why) gs))) by (distinct (map :by gs))]
    (merge (when (seq whys) {:why (str/join " · " whys)})
           (when (and (= 1 (count by)) (first by)) {:proposed-by (first by)})
           @tx-now)))

(defn keep-ghost!
  "Writes the ghosts of ids (every ghost with none) as one event of the history, as their own gestures would
   (text!, code, tree!), and takes them away. Its transaction keeps their :why, and who proposed them. (keep! :b3) calls it for a box with a ghost. A new box (a futurible,
   #172) is made with its wire, and the other futuribles of its group go; its tail stays, a ghost still. A tail kept
   brings its futurible with it."
  [& ids]
  (let [gs (:boxes @ghost)
        ids (if (seq ids) (distinct (concat ids (keep (fn [id] (get-in gs [id :tail-of])) ids))) ids)
        [path taken] (ghost-take! ids)
        groups (set (keep (fn [[_ g]] (:group g)) taken))
        _ (when (seq groups)
            (ghost-take! (keep (fn [[id g]] (when (and (contains? groups (:group g)) (not (contains? taken (:tail-of g)))) id))
                               (:boxes @ghost))))
        taken (sort-by (fn [[_ g]] (if (:tail-of g) 1 0)) taken)]
    (when (and (seq taken) (not= path (cmd-path)))
      (fail "Keep a ghost from the sub-patch it was made in."))
    (when (seq taken)
      (with-tx (ghost-tx (map second taken)) (fn [] (as-one-event!
       (fn []
         (doseq [[id g] taken :when (and (:new g) (not (get-in (current) [:boxes id])) (get-in (current) [:boxes (first (:wire g))]))]
           (let [[a o i] (:wire g)]
             (box id (:text g) (:x g) (:y g))
             (connect a o id i)))
         (doseq [[id g] taken :when (and (not (:new g)) (get-in (current) [:boxes id]))]
           (when (contains? g :text) (text! id (:text g)))
           (when (contains? g :source) (code id (:source g)))
           (when (contains? g :data)
             (if (tree-box? (get-in (current) [:boxes id]))
               (let [d (:data g) was (:data (get-in (current) [:boxes id]))]
                 (tree! id (if (and (map? d) (contains? d :tree)) (:tree d) d))
                 ;; the layer it brings, and what was changed by hand on it (kairotic.retouch)
                 (when (or (:layer d) (:layer was)) (layer! id d)))
               (dispatch! [:data id (:data g)])))))))))
    (render-scene (current))
    (mapv first taken)))

(def to-gap "How far below its source `to` puts a new box." 60)

(defn to
  "A box below box a, fed by it, as one event; returns its id, so a chain reads as the signal goes (#407):
   (-> (box \"osc~ 220\") (to \"gain~ 0.2\") (to \"dac~ 1 2\")). Outlet 0 to inlet 0, or (to a o \"text\" i);
   with an id or a name instead of a text it connects a to that box: (to :b3 :b9). With a name and a text,
   (to a :amp \"gain~ 0.2\"), the box is the one live code calls :amp: made the first time, the same after (its
   text changed if it changed, left where it is), so a chain can be evaluated again and again:
   (-> (box :osc \"osc~ 220\") (to :amp \"gain~ 0.2\") (to :out \"dac~ 1 2\")). (to a o :amp \"text\" i) for other ports."
  ([a b] (to a 0 b 0))
  ([a nm text] (to a 0 nm text 0))
  ([a o b i]
   (as-one-event!
    (fn []
      (let [src (need-box a)
            id (if (keyword? b) (rid b) (box (str b) (:x src) (+ (:y src) to-gap)))]
        (connect a o id i)
        id))))
  ([a o nm text i]
   (when-not (live-name? nm) (fail "A name is a keyword that is not a box id: :amp, :out (not :b3)"))
   (as-one-event!
    (fn []
      (let [src (need-box a)
            ;; a box that already has the name stays where it is (it may have been moved by hand)
            id (if (get-in (current) [:boxes (rid nm)])
                 (named-box nm text nil nil)
                 (named-box nm text (:x src) (+ (:y src) to-gap)))]
        (connect a o id i)
        id)))))
