;; SPDX-License-Identifier: MPL-2.0
;; divisions · the line as a lute strain of Dowland's time: plain first, and then its repeat broken into short notes
(let [;; ── data ──
      ;; a short note is a step from its long one; k is the way the line goes to the next (1 up, -1 down). :run arrives
      ;; at the next long note by step, through the three steps before it
      ;; :step for a line that repeats or moves by step, :leap for one that jumps
      figures {2 {:step [[0 :away]]                       :leap [[0 :before]]}
               4 {:step [[0 :run] [0 :run] [0 -1 0 1] [0 :run]] :leap [[0 :run]]}
               8 {:step [[0 -1 0 1 0 :run] [0 -3 -2 -1 0 1 2 0]] :leap [[0 -1 0 1 0 :run]]}}
      ;; the scale of the strain: the white notes from e, where each group of the line ends its fall by a half step
      semitones [0 1 3 5 7 8 10]
      names ["e" "f" "g" "a" "b" "c" "d"]
      first-hz (* 440 (js/Math.pow 2 (/ -5 12)))
      ;; ── functions ──
      oct (fn [d] (js/Math.floor (/ d 7)))
      hz (fn [d] (* first-hz (js/Math.pow 2 (+ (oct d) (/ (nth semitones (mod d 7)) 12)))))
      note-name (fn [d] (str (nth names (mod d 7)) (+ 4 (js/Math.floor (/ (+ d 2) 7)))))
      ;; the short notes of long note i
      broken (fn [notes per i]
               (let [a (nth notes i) s (- (nth notes (inc i)) a) k (if (pos? s) 1 -1)
                     kinds (get-in figures [per (if (<= (js/Math.abs s) 1) :step :leap)])]
                 (vec (mapcat (fn [f] (case f
                                        :run (map (fn [j] (+ a s (* k (- j)))) [3 2 1])
                                        :before [(+ a (- s k))]
                                        :away [(- a k)]
                                        [(+ a (* k f))]))
                              (nth kinds (mod i (count kinds)))))))
      ;; [[step length-in-long-notes] …]: the plain strain, and the broken one, whose last note is held
      plain (fn [notes] (mapv (fn [d] [d 1]) notes))
      divided (fn [notes per] (conj (vec (mapcat (fn [i] (map (fn [d] [d (/ 1 per)]) (broken notes per i))) (range 15))) [(nth notes 15) 1]))
      ;; the lower voice a tenth below, and an octave where a group ends
      bass (fn [notes] (map-indexed (fn [i d] [(- d (if (= 3 (mod i 4)) 7 9)) 1]) notes))
      pattern (fn [events amp]
                (api/pbind-pattern {:freq (mapv (comp hz first) events) :dur (mapv second events) :sustain (mapv (comp (partial * 0.95) second) events)
                                    :amp (mapv amp events)}
                                   {:repeat :inf}))
      ;; four long notes to a bar; a short note is always written as a sixteenth
      staff (fn [part per labels events]
              (loop [es events at 0 bars [] bar []]
                (cond (empty? es) (into [:voice {:name part}] (if (seq bar) (conj bars bar) bars))
                      (= 0 (count bar)) (recur es at bars [:measure {:meter (get {2 [2 4] 4 [4 4] 8 [4 2]} per)}])
                      :else (let [[d len] (first es) at2 (+ at len)
                                  note [:note (cond-> {:pitch (note-name d) :dur (/ (* len per) 4)} (labels at) (assoc :text (labels at)))]
                                  bar (conj bar note)]
                              (if (zero? (mod at2 4)) (recur (rest es) at2 (conj bars bar) []) (recur (rest es) at2 bars bar))))))
      out (fn [{:keys [notes per]}]
            (let [upper (into (plain notes) (divided notes per)) lower (concat (bass notes) (bass notes))]
              [[2 [:par {} (staff "lute" per {0 "plain" 16 "broken"} upper) (staff "lower voice" per {} lower)]]
               [1 (pattern lower (constantly 0.45))]
               [0 (pattern upper (fn [[_ len]] (if (= 1 len) 0.6 0.48)))]]))]
  {:class "divisions" :license "MPL-2.0"
   :doc "A line of sixteen long notes as a strain of Dowland's time: plain, then repeated with each long note broken into 2, 4 or 8 short ones that leave from it; a lower voice in tenths."
   :usage "divisions" :io [1 3]
   :help {:inlets ["[:line {:notes [step …] :per n}]"]
          :outlets ["the upper voice, plain and then broken: a pattern, for a player" "the lower voice" "the score: a tree, for a score"]}
   :receive (fn [{:keys [value state]}]
              (if (and (vector? value) (= :line (first value))) {:state state :out (out (second value))} {:state state}))})
