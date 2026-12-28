;; SPDX-License-Identifier: MPL-2.0
;; khoomii · the sound as a throat singer or a jaw harp player uses it: the low note stays, and the mouth brings out one
;; harmonic after another, until they are heard as a melody
(let [n 16
      e2 (* 440 (js/Math.pow 2 (/ -29 12)))
      ;; the harmonics as written, on the nearest notes; 7, 11 and 13 fall between two
      names {5 "g#4" 6 "b4" 7 "d5" 8 "e5" 9 "f#5" 10 "g#5" 11 "a#5" 12 "b5" 13 "c#6"}
      ;; [[harmonic beats] …]: the same one in the next beat is one longer note
      runs (fn [melody] (mapv (fn [g] [(first g) (count g)]) (partition-by identity melody)))
      sung? (fn [[k]] (pos? k))
      silence (api/pbind-pattern {:freq :rest :dur n} {:repeat :inf})
      ;; the low note lasts as long as the breath: from a breath to the next
      breaths (fn [melody] (mapv (fn [g] [(first (first g)) (reduce + (map second g))]) (partition-by sung? (runs melody))))
      line (fn [events freq amp]
             (api/pbind-pattern {:freq (mapv (fn [e] (if (sung? e) (freq (first e)) :rest)) events)
                                 :dur (mapv second events) :sustain (mapv second events) :amp amp}
                                {:repeat :inf}))
      ;; the reed is plucked twice a beat; the mouth is already where the next harmonic is
      plucks (fn [melody]
               (api/pbind-pattern {:freq (vec (mapcat (fn [k] (let [f (if (pos? k) (* k e2) :rest)] [f f])) melody))
                                   :dur 0.5 :sustain 0.5 :amp [0.6 0.42]}
                                  {:repeat :inf}))
      ;; four bars of 4/4: a note over a bar line is tied
      bars (fn [events note]
             (loop [[[k len] & more] events at 0 bar [] acc []]
               (cond (nil? k) acc
                     :else (let [room (- 4 (mod at 4)) d (min room len) left (- len d) at2 (+ at d)
                                 bar (conj bar (if (pos? k) (note k d (pos? left)) [:rest {:dur d}]))
                                 more (if (pos? left) (cons [k left] more) more)]
                             (if (zero? (mod at2 4)) (recur more at2 [] (conj acc bar)) (recur more at2 bar acc))))))
      staff (fn [part events note] (into [:voice {:name part}] (map (fn [b] (into [:measure {:meter [4 4]}] b)) (bars events note))))
      score (fn [melody]
              [:par {:key "E"}
               (staff "harmonic" (runs melody)
                      (fn [k d tie?] [:note (cond-> {:pitch (names k) :dur d :text (str k)} tie? (assoc :tie true))]))
               (staff "low note" (breaths melody) (fn [_ d tie?] [:note (cond-> {:pitch "e2" :dur d} tie? (assoc :tie true))]))])
      out (fn [{:keys [melody by] :as st}]
            {:state st
             :out (when melody
                    (let [voice? (= by :voice)]
                      [[3 (score melody)]
                       [2 (if voice? silence (plucks melody))]
                       [1 (if voice? (line (runs melody) (fn [k] (* k e2)) 0.6) silence)]
                       [0 (if voice? (line (breaths melody) (constantly e2) 0.6) silence)]]))})]
  {:class "khoomii" :license "MPL-2.0"
   :doc "A low E held in one breath, and over it the melody of its harmonics that the mouth brings out: sung (khöömii), or on a jaw harp."
   :usage "khoomii" :io [1 4]
   :help {:inlets ["[:sound {:melody [harmonic …]}] · [:by :voice] · [:by :harp]"]
          :outlets ["the low note of the voice: a pattern, for a player" "the harmonics the voice brings out" "the jaw harp, both at once" "the score: a tree, for a score"]}
   :receive (fn [{:keys [value state]}]
              (let [st (merge {:by :voice} state) [k v] (if (vector? value) value [])]
                (cond (and (= k :sound) (map? v)) (out (assoc st :melody (:melody v)))
                      (and (= k :by) (#{:voice :harp} v)) (out (assoc st :by v))
                      :else {:state st})))})
