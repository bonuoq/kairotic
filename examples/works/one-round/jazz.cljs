;; SPDX-License-Identifier: MPL-2.0
;; jazz · the same round as four bars of 4/4 for bass, piano, a soloist and a ride cymbal: one pattern each
;; Twelve pulses are a bar of four swung beats, so the chords, four pulses long, come three to a bar of four.
(let [;; ── data ──
      ;; [pulse length steps above the note of the chord that sounds there]: the soloist in bars 1 and 3, the piano in 2 and 4
      solo   [[2 1 2] [3 2 4] [5 1 4] [6 2 6] [8 1 6] [9 2 4] [11 1 2] [12 4 7]
              [26 1 4] [27 2 7] [29 1 6] [30 2 4] [32 1 1] [33 2 2] [35 1 4] [36 5 9]]
      answer [[17 1 9] [18 2 7] [20 1 8] [21 3 6]
              [41 1 6] [42 2 4] [44 1 6] [45 3 4]]
      ;; the ride: every beat, and the last pulse of the second and the fourth
      ride   [[0 0.4] [3 0.55] [5 0.3] [6 0.4] [9 0.55] [11 0.3]]
      ;; the bass on every beat: the note of the chord if it is new, its fifth below if it is not
      major [0 2 4 5 7 9 11]
      first-hz 196
      ;; ── functions ──
      hz (fn [d] (* first-hz (js/Math.pow 2 (+ (js/Math.floor (/ d 7)) (/ (nth major (mod d 7)) 12)))))
      ;; the third pulse of a beat is the short note of the swing: ratio 1 is even, 2 a triplet, 3 a dotted eighth
      swung (fn [ratio p] (if (= 2 (mod p 3)) (+ (- p 2) (/ (* 3 ratio) (inc ratio))) p))
      ;; 3rd, 5th, 7th and 9th of the chord, brought into one octave: the hand hardly moves. Where the 9th would be a
      ;; semitone above the root (on the 3rd and 7th notes of the scale), the 11th.
      voicing (fn [root] (let [r (mod root 7)]
                           (vec (sort (map (fn [s] (+ 2 (mod (- (+ r s) 2) 7))) [2 4 6 (if (#{2 6} r) 10 8)])))))
      ;; events {:at pulse :len pulses :freq :amp} to a pattern that goes round in 48 pulses
      pattern (fn [events]
                (let [es (sort-by :at events)
                      es (if (pos? (:at (first es))) (cons {:at 0 :len 1 :freq :rest :amp 0} es) es)
                      gaps (map (fn [a b] (/ (- (:at b) (:at a)) 3)) es (concat (rest es) [{:at 48}]))]
                  (api/pbind-pattern {:freq (mapv (fn [e] (if (vector? (:freq e)) {:pat/gen :chord :pat/args (:freq e)} (:freq e))) es)
                                      :amp (mapv :amp es) :sustain (mapv (fn [e] (/ (:len e) 3)) es) :dur (vec gaps)}
                                     {:repeat :inf})))
      line (fn [{:keys [round swing]} late amp notes]
             (map (fn [[p len s]] {:at (+ late (swung swing p)) :len (* 0.92 len) :amp amp
                                   :freq (hz (+ s (nth round (quot p 4))))}) notes))
      bass-note (fn [round b] (let [i (quot (* 3 b) 4) same? (and (pos? b) (= i (quot (* 3 (dec b)) 4)))]
                                (+ (nth round i) (if same? -10 -14))))
      bass (fn [{:keys [round]}] (map (fn [b] {:at (* 3 b) :len 2.7 :amp 0.6 :freq (hz (bass-note round b))}) (range 16)))
      piano (fn [{:keys [round] :as st}]
              (concat (map-indexed (fn [i r] {:at (* 4 i) :len (if (even? i) 3.4 1.2) :amp (if (even? (quot i 3)) 0.3 0.42)
                                              :freq (mapv hz (voicing r))}) round)
                      (line st 0 0.55 answer)))
      ;; the score: four bars of 4/4 as jazz is written, even eighths under the word swing; the chords, three to a bar,
      ;; are a triplet of halves. The delay of the soloist is not written: it is how the line is played
      names ["g" "a" "b" "c" "d" "e" "f#"]
      symbols ["Gmaj9" "Am9" "Bm7(11)" "Cmaj9" "D9" "Em9" "F#m7b5(11)"]
      note-name (fn [d] (str (nth names (mod d 7)) (+ 3 (js/Math.floor (/ (+ d 4) 7)))))
      ;; the eighth of the round where a pulse is written: the first of its beat, or the second
      eighth (fn [p] (+ (* 2 (quot p 3)) (if (zero? (mod p 3)) 0 1)))
      measures (fn [part-name f] (into [:voice {:name part-name}] (for [bar (range 4)] (into [:measure {:meter [4 4]}] (f bar)))))
      line-staff (fn [round part-name notes swing?]
                   (measures part-name
                     (fn [bar]
                       (let [lo (* 8 bar) hi (+ lo 8)
                             es (vec (for [[p len s] notes :let [a (eighth p)] :when (and (<= lo a) (< a hi))]
                                       {:a a :z (min hi (max (inc a) (eighth (+ p len)))) :pitch (note-name (+ s (nth round (quot p 4))))}))
                             rest-of (fn [n] (when (pos? n) [[:rest {:dur (/ n 2)}]]))]
                         (loop [at lo es es acc []]
                           (if-let [{:keys [a z pitch]} (first es)]
                             (let [z (if-let [n (second es)] (min z (:a n)) z)]
                               (recur z (rest es) (into acc (concat (rest-of (- a at)) [[:note {:pitch pitch :dur (/ (- z a) 2)}]]))))
                             (let [all (into acc (rest-of (- hi at)))]
                               (if (and swing? (zero? bar))
                                 (let [i (count (take-while (fn [x] (= :rest (first x))) all))]
                                   (if (< i (count all)) (assoc-in all [i 1 :text] "swing") all))
                                 all))))))))
      score (fn [round]
              [:par {:key "G"}
               (line-staff round "soloist" solo true)
               (line-staff round "piano, answer" answer false)
               (measures "piano, chords"
                 (fn [bar] [(into [:tuplet {:ratio [3 2]}]
                                  (for [i (range 3) :let [r (nth round (+ i (* 3 bar)))]]
                                    (into [:chord {:dur 2 :text (nth symbols (mod r 7))}] (map (fn [d] [:note {:pitch (note-name d)}]) (voicing r)))))]))
               (measures "bass"
                 (fn [bar] (for [b (range (* 4 bar) (* 4 (inc bar)))] [:note {:pitch (note-name (bass-note round b)) :dur 1}])))])
      out (fn [st] (if (:round st)
                     {:state st :out [[4 (score (:round st))]
                                      [3 (pattern (for [bar (range 4) [p a] ride] {:at (+ (* 12 bar) (swung (:swing st) p)) :len 0.5 :amp a :freq 7000}))]
                                      [2 (pattern (line st (:behind st) 0.6 solo))]
                                      [1 (pattern (piano st))]
                                      [0 (pattern (bass st))]]}
                     {:state st}))]
  {:class "jazz" :license "MPL-2.0"
   :doc "A round of twelve chords as four bars of jazz: a walking bass, a piano with stacked chords that answers, a soloist and a ride cymbal. [:swing 1…3] is the ratio of long to short, [:behind 0…1] how many pulses the soloist lags."
   :usage "jazz" :io [1 5]
   :help {:inlets ["[:round [note …]] · [:swing 1…3] · [:behind 0…1]"]
          :outlets ["bass: a pattern, for a player" "piano" "soloist" "ride cymbal" "the score, without the cymbal: a tree, for a score"]}
   :receive (fn [{:keys [value state]}]
              (let [st (merge {:swing 2 :behind 0.3} state) [k v] (if (vector? value) value [])]
                (if (or (and (= k :round) (= 12 (count v))) (and (#{:swing :behind} k) (number? v)))
                  (out (assoc st k v))
                  {:state st})))})
