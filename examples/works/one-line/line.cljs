;; SPDX-License-Identifier: MPL-2.0
;; line · sixteen long notes in four groups of four: drag one up or down and everything made from the line follows
;; The notes are steps of a scale, 0 the lowest; which scale, each music says. As written, every group goes down four
;; steps, as the first notes of Dowland's "Flow, my tears" do; the line itself was made for this example.
(let [n 16
      top 6
      ks (mapv (fn [i] (keyword (str "n" i))) (range n))
      notes (fn [args state] (or (:notes state) (mapv args ks)))
      per-of (fn [state] (or (:per state) 4))
      ;; short notes a minute, the same however many go in a long one: more of them make the line slower
      short-notes 260
      outs (fn [args state] [[1 [:bpm (/ short-notes (per-of state))]] [0 [:line {:notes (notes args state) :per (per-of state)}]]])
      shown (fn [args state] {:notes (notes args state) :per (per-of state) :now (:now state)})
      ;; where note i on step d is drawn
      x (fn [i] (+ 18 (* 17 i) (* 6 (quot i 4))))
      y (fn [d] (- 122 (* 15 d)))]
  {;; ── about ──
   :class "line" :license "MPL-2.0"
   :doc "Sixteen long notes, as steps of a scale (0 … 6). Drag one up or down. Out: [:line {:notes [step …] :per short-notes-in-a-long-one}] and [:bpm b], which keeps the short notes at the same speed however many there are."
   :usage "line n0 … n15"
   :io [2 2] :size [310 150]
   :args (mapv vector ks [3 2 1 0  5 4 3 2  4 3 2 1  3 2 1 0])
   :help {:inlets ["[:note i step] · [:per 2 | 4 | 8]: how many short notes go in a long one · bang: sends it again"
                   "the beat of a player: lights the note it is on"]
          :outlets ["[:line {:notes [step …] :per n}]" "[:bpm b], for the players"]}
   ;; ── logic ──
   :retext (fn [{:keys [args state]}] (let [st (dissoc state :notes)] {:state st :out (outs args st) :show (shown args st)}))
   :receive (fn [{:keys [inlet value args state]}]
              (let [[k a b] (if (vector? value) value [value])
                    now (when (and (= inlet 1) (number? value)) (mod (js/Math.floor (+ 1e-6 value)) n))
                    st (cond (= inlet 1) (assoc state :now now)
                             (and (= k :note) (number? a) (number? b)) (assoc state :notes (assoc (notes args state) a (api/clamp b 0 top)))
                             (and (= k :per) (#{2 4 8} a)) (assoc state :per a)
                             (= k :bang) state)]
                (cond (= inlet 1) (if (= now (:now state)) {:state state} {:state st :show (shown args st)})
                      (or st (= k :bang)) {:state st :out (outs args st) :show (shown args st)}
                      :else {:state state})))
   :gesture (fn [{:keys [hit y]}] (when (number? hit) [:note hit (api/clamp (js/Math.round (/ (- 122 y) 15)) 0 top)]))
   :persist (fn [[k i d]] (if (= k :note) {(nth ks i) d} {}))
   ;; ── view ──
   :draw (fn [{:keys [shown args]}]
           (let [{:keys [notes now per]} (if (map? shown) shown {}) ds (or notes (mapv args ks))]
             (concat
              (for [d (range (inc top))] [:line {:x1 10 :y1 (y d) :x2 300 :y2 (y d) :stroke :grid :weight 1}])
              (mapcat (fn [i d]
                        [[:rect {:x (- (x i) 8) :y 24 :w 17 :h 106 :fill (if (= i now) :grid :bg) :opacity (if (= i now) 0.8 0.01) :hit i}]
                         [:circle {:cx (x i) :cy (y d) :r 6 :fill (if (= i now) :accent :ink) :hit i}]])
                      (range n) ds)
              [[:text {:x 10 :y 145 :size 11 :fill :soft} (str "drag a note · " (or per 4) " short notes in each")]])))})
