;; SPDX-License-Identifier: MPL-2.0
;; sound · a low E and its first sixteen harmonics over sixteen beats, drawn as a spectrogram: time goes right, pitch up
;; The dots are the harmonic a mouth brings out in each beat; the bars, how loud each harmonic is in the sound itself.
(let [n 16
      hs (range 1 17)
      ms (mapv (fn [i] (keyword (str "m" i))) (range n))
      ls (mapv (fn [k] (keyword (str "l" k))) hs)
      ;; the harmonics a mouth is asked for: under the lowest, the singer breathes (0)
      low 5
      high 13
      sound (fn [args state] {:melody (or (:melody state) (mapv args ms)) :levels (or (:levels state) (mapv args ls))})
      ;; how high harmonic k is, in times the low note: k in the series, and further when it drifts (the sounds' own rule)
      bend (fn [drift] (+ 1 (* 0.04 (or drift 0))))
      height (fn [k drift] (js/Math.pow k (bend drift)))
      ;; that height is a row (there is room above for the sixteenth stretched), beat i a column, as wide as a beat of the
      ;; spectrogram~ under it
      y (fn [h] (- 190 (* 10 h)))
      x (fn [i] (+ 82 (* 20 i)))
      harmonic-at (fn [py drift] (let [k (js/Math.round (js/Math.pow (max 0 (/ (- 190 py) 10)) (/ 1 (bend drift))))] (if (< k low) 0 (min k high))))
      level-at (fn [px] (api/clamp (js/Math.round (/ (- px 22) 4)) 0 9))
      ;; the beats of the breath, silent: for a player that only says which one it is
      beats (api/pbind-pattern {:freq :rest :dur 1} {:repeat :inf})
      outs (fn [args state] [[1 beats] [0 [:sound (sound args state)]]])
      shown (fn [args state] (assoc (sound args state) :now (:now state) :drift (or (:drift state) 0)))]
  {;; ── about ──
   :class "sound" :license "MPL-2.0"
   :doc "A low E and its first sixteen harmonics over sixteen beats. Drag a dot: the harmonic brought out in that beat (5 … 13; lower, a breath). Drag a bar: how loud that harmonic is (0 … 9). [:drift -1…1] draws every harmonic where it goes, stretched or squeezed, and in grey where it was. Out: [:sound {:melody [harmonic …] :levels [level …]}]."
   :usage "sound m0 … m15 l1 … l16"
   :io [2 2] :size [398 210]
   ;; the levels follow what is said of the trombone's low E that Grisey had analysed: the fifth and the ninth harmonics
   ;; louder than the lower ones, and the higher ones trailing off
   :args (into (mapv vector ms [8 8 9 10 12 12 10 9 10 8 9 6 8 8 0 0])
               (mapv vector ls [6 6 6 5 9 6 5 5 8 5 4 4 3 3 2 2]))
   :help {:inlets ["[:melody beat harmonic] · [:level harmonic level] · [:drift -1…1] · bang: sends it again" "the beat of a player: lights where it is"]
          :outlets ["[:sound {:melody [harmonic …] :levels [level …]}]" "its beats, silent: a pattern, for the player that goes back to the inlet on the right"]}
   ;; ── logic ──
   :retext (fn [{:keys [args state]}] (let [st (dissoc state :melody :levels)] {:state st :out (outs args st) :show (shown args st)}))
   :receive (fn [{:keys [inlet value args state]}]
              (if (= inlet 1)
                (let [now (when (number? value) (mod (js/Math.floor (+ 1e-6 value)) n)) st (assoc state :now now)]
                  (if (= now (:now state)) {:state state} {:state st :show (shown args st)}))
                (let [[k a b] (if (vector? value) value [value]) s (sound args state)
                      st (cond (and (= k :melody) (number? a) (number? b)) (assoc state :melody (assoc (:melody s) a b))
                               (and (= k :level) (number? a) (number? b)) (assoc state :levels (assoc (:levels s) (dec a) b))
                               :else state)]
                  (cond
                    (and (= k :drift) (number? a)) (let [st (assoc state :drift a)] {:state st :show (shown args st)})
                    (#{:melody :level :bang} k)
                    {:state st :out (outs args st) :show (shown args st)}
                    :else {:state state}))))
   :gesture (fn [{:keys [hit x y start]}]
              (cond (not (number? hit)) nil
                    (< hit 100) [:melody hit (harmonic-at y (:drift start))]
                    :else [:level (- hit 100) (level-at x)]))
   :persist (fn [[k i v]] (case k :melody {(nth ms i) v} :level {(nth ls (dec i)) v} {}))
   ;; ── view ──
   :draw (fn [{:keys [shown args]}]
           (let [{:keys [melody levels now drift]} (if (:melody shown) shown (sound args {}))
                 off? (not (zero? (or drift 0))) at (fn [k] (y (height k drift)))]
             (remove nil? (concat
              (when now [[:rect {:x (- (x now) 10) :y 8 :w 20 :h 176 :fill :grid :opacity 0.7}]])
              (mapcat (fn [k l]
                        [(when off? [:line {:x1 72 :y1 (y k) :x2 392 :y2 (y k) :stroke :grid :weight 1}])
                         [:line {:x1 62 :y1 (y k) :x2 72 :y2 (at k) :stroke :soft :weight (+ 0.3 (/ l 5)) :opacity 0.45}]
                         [:line {:x1 72 :y1 (at k) :x2 392 :y2 (at k) :stroke :soft :weight (+ 0.3 (/ l 5)) :opacity 0.45}]
                         [:rect {:x 20 :y (- (y k) 5) :w 42 :h 10 :fill :bg :opacity 0.01 :hit (+ 100 k)}]
                         [:rect {:x 22 :y (- (y k) 3.5) :w (max 1.5 (* 4 l)) :h 7 :fill :soft :hit (+ 100 k)}]
                         [:text {:x 19 :y (+ (y k) 3) :anchor :end :size 9 :fill :soft} (str k)]])
                      hs levels)
              (mapcat (fn [i k]
                        [[:rect {:x (- (x i) 10) :y 8 :w 20 :h 176 :fill :bg :opacity 0.01 :hit i}]
                         (when (and off? (pos? k)) [:circle {:cx (x i) :cy (y k) :r 4 :fill :grid}])
                         [:circle (cond-> {:cx (x i) :cy (if (zero? k) 190 (at k)) :r (if (zero? k) 2.5 5) :hit i :fill (if (= i now) :accent :ink)})]])
                      (range n) melody)
              [[:text {:x 72 :y 204 :size 10 :fill :soft} "drag a dot, or a bar"]]))))})
