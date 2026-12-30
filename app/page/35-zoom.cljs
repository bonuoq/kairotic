;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · the page: zoom, one more way of moving through the patch (#650)
;; It is the canvas's viewBox and size (size-paper!, 02-patch-view.cljs): the paper goes on scrolling as it does. The zoom
;; is yours, not in the work nor in its history, and each line remembers its own. Coming closer never enters a box with @.

(in-ns 'user)

(declare zoom-tip!)
(def zoom-min 0.08)
(def zoom-max 3)
(defn zoom-pane [] ($ "canvas-wrap"))

(defn patch-bounds "[x0 y0 x1 y1] of the boxes on screen, or nil." []
  (let [bs (:boxes (scene-of (current)))]
    (when (seq bs)
      (reduce (fn [[ax ay bx by] [id b]]
                (let [[x y] (box-pos id b) [w h] (box-dims id b)]
                  [(min ax x) (min ay y) (max bx (+ x w)) (max by (+ y h))]))
              [js/Infinity js/Infinity (- js/Infinity) (- js/Infinity)] bs))))

(defn zoom-set!
  "The patch at scale z, the point [px py] of it staying at [cx cy], pixels inside the pane."
  [z [px py] [cx cy]]
  (let [w (zoom-pane) z (max zoom-min (min zoom-max z)) z0 (zoom-now)
        ;; what floats over the patch (a field, the inspector) stays by its box, at its own size
        floats (doall (for [el (array-seq (.-children w)) :when (and (not (identical? el svg)) (seq (.. el -style -left)))]
                        [el (/ (js/parseFloat (.. el -style -left)) z0) (/ (js/parseFloat (.. el -style -top)) z0)]))]
    (swap! line-zoom assoc (active-line) z)
    (let [[_ _ mx my] (patch-bounds)] (size-paper! (or mx 0) (or my 0)))
    (doseq [[el x y] floats] (set! (.. el -style -left) (str (* x z) "px")) (set! (.. el -style -top) (str (* y z) "px")))
    (set! (.-scrollLeft w) (- (* px z) cx))
    (set! (.-scrollTop w) (- (* py z) cy))
    nil))

(defn zoom-at "A point of the screen → [the patch point under it, its place in the pane]." [x y]
  (let [w (zoom-pane) r (.getBoundingClientRect w) c [(- x (.-left r)) (- y (.-top r))] z (zoom-now)]
    [[(/ (+ (.-scrollLeft w) (first c)) z) (/ (+ (.-scrollTop w) (second c)) z)] c]))

;; ───── the wheel ─────
;; One ladder: the patch comes closer up to 100 %, and from there, over a tree, it is its time that opens. Away, the same
;; steps back: the tree's time whole first, then the patch. A gesture belongs to what it began on until it pauses, and it
;; stops at 100 % on its way. The point of the patch it began over stays under the pointer: near an edge of the paper it
;; may leave it for some steps, and it comes back.

(defonce zoom-gesture (atom nil))   ; {:on :tree|:patch :t ms :held bool :at [x y] :p a point of the patch}

(defn tree-under [e]
  (when-let [root (or (closest e ".ct-root") (closest e ".mus-body"))]
    (let [[id b] (el-box root)] (when (and b (= "tree" (box-class (:text b)))) id))))

(defn zoom-wheel! [e]
  (when (or (.-ctrlKey e) (.-metaKey e))
    (let [now (js/performance.now) unit (case (.-deltaMode e) 1 33 2 400 1) dy (* (.-deltaY e) unit)
          x (.-clientX e) y (.-clientY e)
          {:keys [on t held at p]} @zoom-gesture
          same (and on (< (- now t) 260))
          z (zoom-now) id (tree-under e)
          on (if same on
                 (if (and id (>= z 0.999) (or (neg? dy) (get (:ctview @ui) id))) :tree :patch))
          held (and same held)
          [here c] (zoom-at x y)
          still (and same at (< (+ (js/Math.abs (- x (first at))) (js/Math.abs (- y (second at)))) 3))
          p (if still p here)]
      (.preventDefault e)
      (reset! zoom-gesture {:on on :t now :held held :at (if still at [x y]) :p p})
      (cond
        (= on :tree) (ct-zoom! e)
        held nil
        :else
        (let [z2 (* z (js/Math.exp (* -0.0025 (max -120 (min 120 dy)))))
              crosses (or (< z 1 z2) (> z 1 z2) (and (not= z 1) (= z2 1)))]
          (zoom-set! (if crosses 1 z2) p c)
          (when crosses (swap! zoom-gesture assoc :held true))
          (zoom-tip! e))))))

;; ───── the keys and the control ─────

(defonce zoom-pointer (atom nil))   ; where the pointer is over the pane
(defonce zoom-back (atom nil))      ; where the patch was before it was seen whole

(defn zoom-focus "Around what: the pointer over the patch, or the box selected, or the middle of the pane." [key?]
  (let [w (zoom-pane) r (.getBoundingClientRect w) z (zoom-now) [k v] (:sel @ui) b (when (= k :box) (get-in (current) [:boxes v]))
        mid [(/ (.-clientWidth w) 2) (/ (.-clientHeight w) 2)]]
    (cond
      (and key? @zoom-pointer) (apply zoom-at @zoom-pointer)
      b (let [[x y] (box-pos v b) [bw bh] (box-dims v b)] [[(+ x (/ bw 2)) (+ y (/ bh 2))] mid])
      :else (zoom-at (+ (.-left r) (first mid)) (+ (.-top r) (second mid))))))

(defn zoom-to! [z key?] (let [[p c] (zoom-focus key?)] (zoom-set! z p c)))

(defn zoom-whole? [] (when-let [a (:at @zoom-back)] (= a [(active-line) (zoom-now)])))

(defn zoom-whole!
  "The whole patch in the pane (a small one is not made bigger); again, back to where you were."
  []
  (let [w (zoom-pane)]
    (if (zoom-whole?)
      (let [{:keys [z l t]} @zoom-back]
        (reset! zoom-back nil) (zoom-set! z [0 0] [0 0]) (set! (.-scrollLeft w) l) (set! (.-scrollTop w) t))
      (when-let [[x0 y0 x1 y1] (patch-bounds)]
        (let [cw (.-clientWidth w) ch (.-clientHeight w) pad 24
              z (min 1 (/ (- cw (* 2 pad)) (- x1 x0)) (/ (- ch pad 62) (- y1 y0)))
              was {:z (zoom-now) :l (.-scrollLeft w) :t (.-scrollTop w)}]
          (zoom-set! z [x0 y0] [pad pad])
          (reset! zoom-back (assoc was :at [(active-line) (zoom-now)])))))))

(defn zoom-key! [e]
  (when (and (or (.-ctrlKey e) (.-metaKey e)) (or (= "Digit0" (.-code e)) (= "Numpad0" (.-code e)))
             (not (#{"INPUT" "TEXTAREA"} (.. js/document -activeElement -tagName))))
    (cond
      (.-shiftKey e) (do (.preventDefault e) (.stopImmediatePropagation e) (zoom-whole!))
      ;; ⌘0: the patch at 100 %; if it is, the tree whose time was opened, whole (as today)
      (not= 1 (zoom-now)) (do (.preventDefault e) (.stopImmediatePropagation e) (zoom-to! 1 true)))))

;; ───── far away, the text of the box under the pointer at a size that is read ─────

(def zoom-tip ($ "zoom-tip"))
(defn zoom-tip! [e]
  (let [el (when (and (< (zoom-now) 0.6) (zero? (or (.-buttons e) 0)) (not (:insp @ui))) (under e "#canvas .box"))
        id (when el (keyword (.. el -dataset -box)))
        b (when id (get-in (current) [:boxes id]))]
    (if (nil? b)
      (set! (.-hidden zoom-tip) true)
      (do (set! (.-textContent zoom-tip) (let [t (str (:text b))] (if (> (count t) 60) (str (subs t 0 60) "…") t)))
          (set! (.-hidden zoom-tip) false)
          (let [x (.-clientX e) y (.-clientY e) over (> (+ x 14 (.-offsetWidth zoom-tip)) (.-innerWidth js/window))]
            (set! (.. zoom-tip -style -left) (str (if over (- x 14 (.-offsetWidth zoom-tip)) (+ x 14)) "px"))
            (set! (.. zoom-tip -style -top) (str (+ y 16) "px")))))))

(defn zoom-forget! "Another work opens at its own size." []
  (reset! line-zoom {}) (reset! zoom-back nil))
(add-watch work ::zoom (fn [_ _ o n] (when (not= (select-keys o [:kind :id]) (select-keys n [:kind :id])) (zoom-forget!))))

(def zoom-steps [0.1 0.25 0.5 0.75 1 1.5 2 3])
(when-not embed-mode
  (.addEventListener ($ "zoom-out") "click" (fn [_] (zoom-to! (or (last (filter #(< % (- (zoom-now) 0.001)) zoom-steps)) zoom-min) false)))
  (.addEventListener ($ "zoom-in") "click" (fn [_] (zoom-to! (or (first (filter #(> % (+ (zoom-now) 0.001)) zoom-steps)) zoom-max) false)))
  (.addEventListener ($ "zoom-pct") "click" (fn [_] (zoom-to! 1 false)))
  (.addEventListener ($ "zoom-all") "click" (fn [_] (zoom-whole!)))
  (.addEventListener (zoom-pane) "wheel" zoom-wheel! #js {:passive false})
  (.addEventListener (zoom-pane) "pointermove" (fn [e] (reset! zoom-pointer [(.-clientX e) (.-clientY e)]) (zoom-tip! e)))
  ;; while something is dragged over the patch, the buttons over its corner let it through
  (let [busy! (fn [on] (.toggle (.-classList ($ "zoom-ctl")) "through" on))]
    (.addEventListener (zoom-pane) "pointerdown" (fn [_] (set! (.-hidden zoom-tip) true) (busy! true)) true)
    (doseq [k ["pointerup" "pointercancel"]] (.addEventListener js/window k (fn [_] (busy! false)) true)))
  (.addEventListener (zoom-pane) "pointerleave" (fn [_] (reset! zoom-pointer nil) (set! (.-hidden zoom-tip) true)))
  (.addEventListener js/document "keydown" zoom-key! true))
