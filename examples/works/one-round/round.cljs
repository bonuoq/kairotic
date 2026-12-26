;; SPDX-License-Identifier: MPL-2.0
;; round · twelve chords in a circle, each four pulses long, with no first one: click where it begins
;; The numbers are the note each chord stands on, 0 the first of a seven-note scale. As written they are the
;; standard sequence of Shona mbira music that Andrew Tracey describes: each chord is a 3rd or a 4th above the last.
(let [n 12
      chords (fn [args] (mapv (fn [i] (get args (keyword (str "c" i)))) (range n)))
      start-of (fn [state] (or (:start state) 0))
      turned (fn [args state] (let [c (chords args) s (start-of state)] [:round (vec (concat (drop s c) (take s c)))]))
      ;; the place of chord i, chord 0 at the top
      place (fn [i r] (let [a (* 2 js/Math.PI (/ i n))] [(+ 90 (* r (js/Math.sin a))) (- 90 (* r (js/Math.cos a)))]))]
  {;; ── about ──
   :class "round" :license "MPL-2.0"
   :doc "Twelve chords in a circle, each four pulses long. A click on one makes the round begin there. Out: [:round [note …]], from where it begins."
   :usage "round c0 … c11"
   :io [2 1] :size [180 190]
   :args [[:c0 0] [:c1 2] [:c2 4] [:c3 0] [:c4 2] [:c5 5] [:c6 0] [:c7 3] [:c8 5] [:c9 1] [:c10 3] [:c11 5]]
   :help {:inlets ["[:start i]: the round begins at chord i · bang: sends it again" "the beat of a player: lights the chord that sounds"]
          :outlets ["[:round [note …]]"]}
   ;; ── logic ──
   :sends (fn [{:keys [args state]}] (turned args state))
   :retext (fn [{:keys [args state]}] {:state state :out [[0 (turned args state)]]})
   :receive (fn [{:keys [inlet value args state]}]
              (cond (and (= inlet 1) (number? value))
                    ;; a beat is three pulses and a chord four
                    (let [i (mod (+ (start-of state) (js/Math.floor (+ 1e-6 (/ (* 3 value) 4)))) n)]
                      {:state (assoc state :now i) :show {:start (start-of state) :now i}})
                    (and (vector? value) (= :start (first value)) (number? (second value)))
                    (let [st (assoc state :start (mod (second value) n))]
                      {:state st :out [[0 (turned args st)]] :show {:start (:start st) :now (:now st)}})
                    (= value :bang) {:state state :out [[0 (turned args state)]]}
                    :else {:state state}))
   :on-press true
   :gesture (fn [{:keys [hit]}] (when (number? hit) [:start hit]))
   ;; ── view ──
   :draw (fn [{:keys [shown args]}]
           (let [{:keys [start now]} (if (map? shown) shown {}) start (or start 0)]
             (into [[:circle {:cx 90 :cy 90 :r 66 :stroke :grid :weight 2}]
                    [:text {:x 90 :y 86 :anchor :middle :size 11 :fill :soft} "click:"]
                    [:text {:x 90 :y 101 :anchor :middle :size 11 :fill :soft} "begin here"]]
                   (mapcat (fn [i c]
                             (let [[x y] (place i 66)]
                               [[:circle {:cx x :cy y :r 13 :hit i :stroke (if (= i start) :accent :soft) :weight (if (= i start) 3.5 1)
                                          :fill (if (= i now) :grid :bg)}]
                                [:text {:x x :y (+ y 4) :anchor :middle :size 12 :fill :ink :hit i} (str c)]]))
                           (range n) (chords args)))))})
