;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · the page: timeline boxes (discussion #172, Study 86)
;; The page's ClojureScript, in the order it is evaluated (app/index.html lists the files).

(in-ns 'user)
(require '[kairotic.timeline :as tl])

;; A timeline box sequences the lines its patch uses: each `patch @name` box beside it is a track, and its keys
;; say from which point of its history the line plays at each step (kairotic.timeline). While it plays it moves
;; the lines outside the history, as Perform holds the lines it follows: the page keeps where each one stands
;; (timeline-pins, 18-lines.cljs) only for the run of the engine it was set in, so ■ gives every line back.
;; Writing is a gesture: (key! …) and (unkey! …) change its keys, (pin-refs …) writes where the lines stand
;; as the pins of their boxes, one event, as :keep on the box asks.

(defn host-of
  "The patch the box with engine id f is in, as the engine plays it (lines resolved), and f's own id there."
  [f]
  (let [path (pst/path-of f)]
    [(reduce (fn [p id] (or (eng/inner-patch (get-in p [:boxes id])) (reduced nil))) (engine-patch) (butlast path))
     (last path)]))

(defn need-timeline [id]
  (let [b (need-box id)]
    (when-not (= "timeline" (box-class (:text b))) (fail (str id " is not a timeline box")))
    b))

(defn track-line
  "The line a track plays: k its name (\"@bass\"), or a box id of patch p (an older timeline, or a box written in
   a command): the line that box uses. Or nil."
  [p k]
  (if (string? k)
    (line-by-ref (subs k 1))
    (when-let [b (get-in p [:boxes k])]
      (when-let [r (eng/line-ref b)] (line-by-ref r)))))

(defn track-name
  "How a track is named, by its line as its boxes write it: \"@bass\" for box :b1 of patch p that uses it (or for
   \"@bass\" itself); nil if it uses no line."
  [p k]
  (if (string? k)
    (when (tl/track-key? k) k)
    (when-let [r (some-> (get-in p [:boxes k]) eng/line-ref)] (str "@" r))))

(defn track-boxes
  "The boxes of patch p a track plays through: every box using its line (k \"@bass\"), or box k."
  [p k]
  (if (string? k)
    (vec (keep (fn [[id b]] (when (= k (some->> (eng/line-ref b) (str "@"))) id)) (:boxes p)))
    (if (get-in p [:boxes k]) [k] [])))

(defn timeline-write!
  "Writes ev, an event of timeline id's data, as one event; a timeline whose tracks are still named by box ids is
   renamed by their lines in the same event."
  [id ev]
  (let [d (:data (need-box id))]
    (dispatch! (if (tl/by-box? d)
                 [:batch [[:in id [:store (tl/by-line d (fn [k] (track-name (current) k)))]] [:in id ev]]]
                 [:in id ev]))))

(defn track-pos
  "A key's point on line lid: the point itself when the line has it, its newest point for :front or nil."
  [lid point]
  (let [ns (line-nodes lid)]
    (if (and (vector? point) (get ns (first point))) point (nodes-front ns))))

(defonce timeline-render (atom false))

(defn timeline-moved! []
  ;; what the engine plays is flattened again (its lines read at their new points); a box that comes in with
  ;; another text starts empty (a * 10 that becomes * 2 forgets the 10), the controls that changed send their
  ;; value (as when a line changes: emit-trees!), and the badges are drawn again
  (reset! eng/flat-cache [nil nil])
  (forget-entering!)
  (schedule-emit!)
  (when-not @timeline-render
    (reset! timeline-render true)
    (js/requestAnimationFrame (fn [_] (reset! timeline-render false) (render-scene (current))))))

(defn timeline-pins!
  "Where timeline f holds its lines now: {track point}. The lines it held before and no longer does go back."
  [f pins]
  (let [[host _] (host-of f)
        run (:timer @eng/rt)
        held (into {} (for [[box point] pins :let [lid (when host (track-line host box))] :when lid]
                        [lid {:pos (track-pos lid point) :by f :run run}]))]
    (swap! timeline-pins (fn [m] (merge (into {} (remove (fn [[_ v]] (= f (:by v))) m)) held)))
    (timeline-moved!)))

(defn timeline-release! [f]
  (swap! timeline-pins (fn [m] (into {} (remove (fn [[_ v]] (= f (:by v))) m))))
  (timeline-moved!))

(defn key!
  "(key! :b5 :b1 4 [\"s1\" 7]): from step 4 of timeline :b5, the line box :b1 uses (or \"@bass\", a line by the
   name its boxes write) plays from that point of its history (nil: its newest point). The track is kept by the
   line's name, so every box that uses it follows. One event."
  [id box t point]
  (need-timeline id)
  (let [lid (or (track-line (current) box) (fail (str box " is not a patch @name box beside " id)))
        k (track-name (current) box)]
    (when-not (and (number? t) (>= t 0)) (fail "A key's time is a step: a number from 0"))
    (when (some? point)
      (when-not (and (tl/point? point) (get (line-nodes lid) (first point)))
        (fail (str (pr-str point) " is not a point of " (line-name lid) ": [node n], or nil for its newest point"))))
    (timeline-write! id [:key k t point])
    [k t point]))

(defn unkey!
  "(unkey! :b5 :b1 4): removes the key of track :b1 at step 4. One event."
  [id box t]
  (need-timeline id)
  (let [k (or (track-name (current) box) box)]
    (timeline-write! id [:unkey k t])
    [k t]))

(defn pin-refs
  "(pin-refs {:b1 [\"s1\" 7] \"@osc\" :front}): pins several `patch @name` boxes at once, one event: each at that
   point of its line (:front, its newest point now); \"@osc\", every box that uses that line."
  [m]
  (let [evs (vec (for [[k point] m
                       box (if (string? k) (track-boxes (current) k) [k])
                       :let [b (need-ref box) lid (line-by-ref (eng/line-ref b))]]
                   [:pin box (vec (or (track-pos lid point) (fail (str (line-name lid) " has no history yet: nothing to pin"))))]))]
    (when (seq evs) (dispatch! [:batch evs]))
    (count evs)))

(defn on-screen-id
  "The id, in the patch on screen, of the box the engine knows as f; or nil."
  [f]
  (some (fn [[id _]] (when (= f (fid id)) id)) (:boxes (current))))

(defn timeline-effect!
  "What a timeline box (engine id f) asked for: to move its lines (now), or to write (a gesture, in the patch on
   screen)."
  [f [k [op & xs]] _]
  (if (= k :timeline)
    (case op :pins (timeline-pins! f (first xs)) :release (timeline-release! f) nil)
    (js/setTimeout
     (fn []
       (try
         (let [id (or (on-screen-id f) (fail "write from the patch on screen: the timeline is not in it"))]
           (case op
             :keep (gesture! (str "(pin-refs " (pr-str (first xs)) ")"))
             :key (let [[box t point] xs] (gesture! (str "(key! " id " " box " " t " " (pr-str point) ")")))
             :unkey (let [[box t] xs] (gesture! (str "(unkey! " id " " box " " t ")")))
             nil))
         (catch :default e
           (repl-print! "err" (esc (str "; timeline " (name f) ": " (or (.-message e) e)))))))
     0)))

;; the page receives the effects of boxes: the timeline's here, the rest as before (15-presets.cljs)
(let [prev (:effect-hook @eng/rt)]
  (swap! eng/rt assoc :effect-hook
         (fn [f [k _ :as e] at] (if (#{:timeline :timeline-keep} k) (timeline-effect! f e at) (prev f e at)))))

;; ───── the time threads (#172): which lines a timeline governs, seen and drawn on the patch ─────
;; Each timeline draws a dashed thread to every line box it governs (02-patch-view.cljs, time-threads-svg). Drag
;; from its ◷ handle to a line box to make it a track (a key at 0, its newest point: it plays as it is until keys
;; say otherwise); select a thread and press Delete to take the track away. Threads take no inlet.

(defn add-track!
  "(add-track! :b5 :b1): the line box :b1 uses (or \"@bass\") becomes a track of timeline :b5, playing its newest
   point from step 0 until other keys say otherwise. One event; nothing if it is a track already."
  [id box]
  (need-timeline id)
  (when-not (track-line (current) box) (fail (str box " is not a line box (patch @name) beside " id)))
  (let [k (track-name (current) box)
        d (tl/by-line (:data (need-box id)) (fn [b] (track-name (current) b)))]
    (when-not (contains? (:tracks d) k) (timeline-write! id [:key k 0 nil]))
    [k]))

(defn remove-track!
  "(remove-track! :b5 :b1): line box :b1 is no longer a track of timeline :b5: its keys go, it plays from its own pin.
   One event."
  [id box]
  (need-timeline id)
  (let [k (or (track-name (current) box) box)]
    (timeline-write! id [:untrack k])
    [k]))

(defn- data-id [el k] (let [v (aget (.-dataset el) k)] (if (str/starts-with? v "@") v (keyword v))))

;; pressing the ◷ handle starts a thread; pressing a thread selects it (before the patch's own gestures)
(.addEventListener svg "pointerdown"
  (fn [e]
    (cond
      (and (closest e ".time-handle") (not (locked?)))
      (let [[x y] (pt e)]
        (.stopPropagation e) (.preventDefault e)
        (reset! time-drag {:from (data-id (closest e ".time-handle") "timeline") :x x :y y})
        (render-scene (current)))
      (closest e ".timethread-hit")
      (let [el (closest e ".timethread-hit")]
        (.stopPropagation e) (.preventDefault e)
        (swap! ui assoc :sel [:thread (data-id el "timeline") (data-id el "track")] :nsel nil :tsel nil :insp nil)
        (render-scene (current)))))
  true)

(.addEventListener js/window "pointermove"
  (fn [e] (when @time-drag
            (let [[x y] (pt e)] (swap! time-drag assoc :x x :y y) (render-scene (current))))))

(.addEventListener js/window "pointerup"
  (fn [e]
    (when-let [{:keys [from]} @time-drag]
      (reset! time-drag nil)
      (let [el (some-> (js/document.elementFromPoint (.-clientX e) (.-clientY e)) (.closest ".box"))
            [box _] (when el (el-box el))]
        (if (and box (not= box from) (track-line (current) box))
          (gesture! (str "(add-track! " from " " (pr-str (track-name (current) box)) ")"))
          (render-scene (current)))))))
