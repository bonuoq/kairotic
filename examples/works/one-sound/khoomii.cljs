;; SPDX-License-Identifier: MPL-2.0
;; khoomii · the sound as a throat singer or a jaw harp player uses it: the low note stays, and the mouth brings out one
;; harmonic after another, until they are heard as a melody
(let [n 16
      e2 (* 440 (js/Math.pow 2 (/ -29 12)))
      ;; harmonic k as written: the nearest quarter tone, x how far it has drifted (the same rule as partiels)
      note-names ["c" "c#" "d" "d#" "e" "f" "f#" "g" "g#" "a" "a#" "b"]
      pitch (fn [x k]
              (let [q (/ (js/Math.round (* 2 (+ 40 (* 12 (+ 1 (* 0.04 x)) (js/Math.log2 k))))) 2) m (js/Math.floor q)]
                (cond-> {:pitch (str (nth note-names (mod m 12)) (dec (js/Math.floor (/ m 12))))} (> q m) (assoc :cents 50))))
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
      ;; when the reed is plucked: how each beat of the breath is divided, in quarters of a beat, a bar a line
      ;; (written for this example)
      strokes [[2 2] [2 1 1] [3 1] [2 2]
               [1 1 2] [3 1] [2 1 1] [4]
               [2 1 1] [1 1 2] [3 1] [1 1 1 1]
               [3 1] [4] [4] [4]]
      ;; [[harmonic beats loudness] …]: the first pluck of a beat is the strongest, then its longer ones; a breath is silent
      plucked (fn [melody]
                (vec (mapcat (fn [k cell] (if (pos? k) (map-indexed (fn [i q] [k (/ q 4) (cond (zero? i) 0.62 (> q 1) 0.48 :else 0.36)]) cell) [[0 1 0]]))
                             melody strokes)))
      plucks (fn [melody]
               (let [ps (plucked melody)]
                 (api/pbind-pattern {:freq (mapv (fn [[k]] (if (pos? k) (* k e2) :rest)) ps) :dur (mapv second ps) :sustain (mapv second ps) :amp (mapv peek ps)}
                                    {:repeat :inf})))
      ;; four bars of 4/4: a note over a bar line is tied
      bars (fn [events note]
             (loop [[[k len number?] & more] events at 0 bar [] acc []]
               (cond (nil? k) acc
                     :else (let [room (- 4 (mod at 4)) d (min room len) left (- len d) at2 (+ at d)
                                 bar (conj bar (if (pos? k) (note k d (pos? left) number?) [:rest {:dur d}]))
                                 more (if (pos? left) (cons [k left] more) more)]
                             (if (zero? (mod at2 4)) (recur more at2 [] (conj acc bar)) (recur more at2 bar acc))))))
      staff (fn [part events note] (into [:voice {:name part}] (map (fn [b] (into [:measure {:meter [4 4]}] b)) (bars events note))))
      ;; the harmonics with their numbers: the notes of the voice, or every pluck of the jaw harp (the number once a beat)
      score (fn [melody voice? x]
              [:par {:key "E"}
               (staff (if voice? "harmonic" "jaw harp") (if voice? (mapv (fn [r] (conj r true)) (runs melody)) (mapv (fn [[k d a]] [k d (= a 0.62)]) (plucked melody)))
                      (fn [k d tie? number?] [:note (cond-> (assoc (pitch x k) :dur d) number? (assoc :text (str k)) tie? (assoc :tie true))]))
               (staff "low note" (breaths melody) (fn [_ d tie? _] [:note (cond-> {:pitch "e2" :dur d} tie? (assoc :tie true))]))])
      out (fn [{:keys [melody by drift] :as st}]
            {:state st
             :out (when melody
                    (let [voice? (= by :voice)]
                      [[3 (score melody voice? drift)]
                       [2 (if voice? silence (plucks melody))]
                       [1 (if voice? (line (runs melody) (fn [k] (* k e2)) 0.6) silence)]
                       [0 (if voice? (line (breaths melody) (constantly e2) 0.6) silence)]]))})]
  {:class "khoomii" :license "MPL-2.0"
   :doc "A low E held in one breath, and over it the melody of its harmonics that the mouth brings out: sung (khöömii), or on a jaw harp. [:drift -1…1] stretches the series (above 0) or compresses it (below): harmonic k at k^(1 + 0.04 drift) times the low note, in the score (the sounds take it on their own)."
   :usage "khoomii" :io [1 4]
   :help {:inlets ["[:sound {:melody [harmonic …]}] · [:by :voice] · [:by :harp] · [:drift -1…1]"]
          :outlets ["the low note of the voice: a pattern, for a player" "the harmonics the voice brings out" "the jaw harp, both at once" "the score: a tree, for a score"]}
   :receive (fn [{:keys [value state]}]
              (let [st (merge {:by :voice :drift 0} state) [k v] (if (vector? value) value [])]
                (cond (and (= k :sound) (map? v)) (out (assoc st :melody (:melody v)))
                      (and (= k :by) (#{:voice :harp} v)) (out (assoc st :by v))
                      (and (= k :drift) (number? v))
                      (let [st (assoc st :drift v)] {:state st :out (when (:melody st) [[3 (score (:melody st) (= :voice (:by st)) v)]])})
                      :else {:state st})))})
