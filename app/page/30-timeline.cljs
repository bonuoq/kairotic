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
  "The line a track box of patch p uses, or nil."
  [p box]
  (when-let [b (get-in p [:boxes box])]
    (when-let [r (eng/line-ref b)] (line-by-ref r))))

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
  "(key! :b5 :b1 4 [\"s1\" 7]): from step 4 of timeline :b5, the line track :b1 uses plays from that point of its
   history (nil: its newest point). One event."
  [id box t point]
  (need-timeline id)
  (let [lid (or (track-line (current) box) (fail (str box " is not a patch @name box beside " id)))]
    (when-not (and (number? t) (>= t 0)) (fail "A key's time is a step: a number from 0"))
    (when (some? point)
      (when-not (and (tl/point? point) (get (line-nodes lid) (first point)))
        (fail (str (pr-str point) " is not a point of " (line-name lid) ": [node n], or nil for its newest point"))))
    (dispatch! [:in id [:key box t point]])
    [box t point]))

(defn unkey!
  "(unkey! :b5 :b1 4): removes the key of track :b1 at step 4. One event."
  [id box t]
  (need-timeline id)
  (dispatch! [:in id [:unkey box t]])
  [box t])

(defn pin-refs
  "(pin-refs {:b1 [\"s1\" 7] :b2 :front}): pins several `patch @name` boxes at once, one event: each at that
   point of its line (:front, its newest point now)."
  [m]
  (let [evs (vec (for [[box point] m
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
  "(add-track! :b5 :b1): line box :b1 becomes a track of timeline :b5, playing its newest point from step 0 until other
   keys say otherwise. One event; nothing if it is a track already."
  [id box]
  (need-timeline id)
  (when-not (track-line (current) box) (fail (str box " is not a line box (patch @name) beside " id)))
  (if (contains? (:tracks (tl/sane (:data (need-box id)))) box)
    [box]
    (do (dispatch! [:in id [:key box 0 nil]]) [box])))

(defn remove-track!
  "(remove-track! :b5 :b1): line box :b1 is no longer a track of timeline :b5: its keys go, it plays from its own pin.
   One event."
  [id box]
  (need-timeline id)
  (dispatch! [:in id [:untrack box]])
  [box])

(defn- data-id [el k] (keyword (aget (.-dataset el) k)))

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
          (gesture! (str "(add-track! " from " " box ")"))
          (render-scene (current)))))))
