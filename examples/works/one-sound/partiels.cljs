;; SPDX-License-Identifier: MPL-2.0
;; partiels · the sound as the opening of Grisey's Partiels uses it: a trombone's low E, and then its harmonics, each given
;; to an instrument, that enter one after another from low to high until they are heard as one timbre
(let [e2-midi 40
      e2 (* 440 (js/Math.pow 2 (/ -29 12)))
      ;; when harmonic k comes in, in beats: low to high, much slower than in a real attack; all leave at beat 14, and
      ;; two beats of rest follow (breath in, breath out, rest)
      enters (fn [k] (+ 2 (/ (- k 2) 2)))
      leaves 14
      n 16
      ;; the third harmonic is a clarinet and the fifth a cello in the score; the rest of the sharing out is ours
      winds [3 7 9 11 13 15]
      strings [2 4 5 6 8 10 12 14 16]
      loud (fn [levels k] (* 0.075 (nth levels (dec k))))
      group (fn [ks levels]
              (let [at (mapv enters ks) gaps (mapv - (conj (subvec at 1) n) at)]
                (api/pbind-pattern {:freq (into [:rest] (map (fn [k] (* k e2)) ks)) :dur (into [(first at)] gaps)
                                    :sustain (into [1] (map (fn [a] (- leaves a)) at)) :amp (into [0] (map (partial loud levels) ks))}
                                   {:repeat :inf})))
      ;; a sforzando of the double bass an octave below, three times, while the trombone lasts
      low (fn [levels]
            (api/pbind-pattern {:freq [{:pat/gen :chord :pat/args [(/ e2 2) e2]} (/ e2 2) (/ e2 2) :rest] :dur [1 1 1 13]
                                :sustain [4.5 0.9 0.9 1] :amp [0.7 0.6 0.5 0]}
                               {:repeat :inf}))
      ;; the pitch an instrument plays: the nearest quarter tone, as the sounds do (sounds.edn has the same rule)
      note-names ["c" "c#" "d" "d#" "e" "f" "f#" "g" "g#" "a" "a#" "b"]
      pitch (fn [x k]
              (let [q (/ (js/Math.round (* 2 (+ e2-midi (* 12 (+ 1 (* 0.08 x)) (js/Math.log2 k))))) 2) m (js/Math.floor q)]
                (cond-> {:pitch (str (nth note-names (mod m 12)) (dec (js/Math.floor (/ m 12))))} (> q m) (assoc :cents 50))))
      voice (fn [part bars] (into [:voice {:name part}] (map (fn [b] (into [:measure {:meter [4 4]}] b)) bars)))
      ;; each harmonic where it comes in, with its number, and the whole chord once they are all there
      staff (fn [part x ks]
              (let [at (into {} (map (fn [k] [(* 2 (enters k)) k]) ks))
                    eighths (mapv (fn [i] (if-let [k (at i)] [:note (assoc (pitch x k) :dur 0.5 :text (str k))] [:rest {:dur 0.5}])) (range 20))
                    chord (fn [d tie?] (into [:chord (cond-> {:dur d} tie? (assoc :tie true))] (map (fn [k] [:note (pitch x k)]) ks)))]
                (voice part [(subvec eighths 0 8) (subvec eighths 8 16) (conj (subvec eighths 16 20) (chord 2 true)) [(chord 2 false) [:rest {:dur 2}]]])))
      score (fn [x]
              [:par {}
               (staff "winds" x winds)
               (staff "strings" x strings)
               (voice "trombone" [[[:note {:pitch "e2" :dur 4}]] [[:rest {:dur 4}]] [[:rest {:dur 4}]] [[:rest {:dur 4}]]])
               (voice "double bass" [(conj (vec (repeat 3 [:note {:pitch "e1" :dur 1}])) [:rest {:dur 1}]) [[:rest {:dur 4}]] [[:rest {:dur 4}]] [[:rest {:dur 4}]]])])]
  {:class "partiels" :license "MPL-2.0"
   :doc "The harmonics of a low E shared out among instruments, that enter one by one from low to high, sound together as one timbre, and leave: a breath of sixteen beats. [:drift -1…1] stretches the series (above 0) or compresses it (below): harmonic k at k^(1 + 0.08 drift) times the low note, in the score (the sounds take it on their own)."
   :usage "partiels" :io [1 4]
   :help {:inlets ["[:sound {:levels [level …]}] · [:drift -1…1]"]
          :outlets ["trombone and double bass: a pattern, for a player" "winds" "strings" "the score: a tree, for a score"]}
   :receive (fn [{:keys [value state]}]
              (let [st (merge {:drift 0} state) [k v] (if (vector? value) value [])]
                (cond (and (= k :sound) (map? v))
                      (let [ls (:levels v)]
                        {:state (assoc st :levels ls)
                         :out (into (if (:levels state) [] [[3 (score (:drift st))]])
                                    [[2 (group strings ls)] [1 (group winds ls)] [0 (low ls)]])})
                      (and (= k :drift) (number? v))
                      {:state (assoc st :drift v) :out [[3 (score v)]]}
                      :else {:state st})))})
