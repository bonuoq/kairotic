;; SPDX-License-Identifier: MPL-2.0
;; mbira · the round for two interlocking mbiras and a hosho (rattle): one pattern each
(let [;; ── data ──
      ;; three registers in turn, as steps above the note of the chord (4 its fifth, 7 its octave). Each part goes round
      ;; its three notes in six pulses while the chord changes every four: the threes and the fours never agree inside a part.
      figures {:kushaura   {:at 0 :steps [-7 4 7]  :amp [0.55 0.4 0.62]}
               :kutsinhira {:at 1 :steps [7 -7 0]  :amp [0.55 0.6 0.35]}}    ; one pulse behind, in the other's silences
      hosho [0.5 0.12 0.32]                                                ; three pulses a beat
      first-hz 196
      ;; the seven notes, in semitones: equal steps, and the major scale of the jazz box
      equal (mapv (fn [i] (/ (* 12 i) 7)) (range 7))
      major [0 2 4 5 7 9 11]
      ;; ── functions ──
      hz (fn [tuning d]
           (let [i (mod d 7) o (js/Math.floor (/ d 7)) a (nth equal i) b (nth major i)]
             (* first-hz (js/Math.pow 2 (+ o (/ (+ a (* tuning (- b a))) 12))))))
      part (fn [{:keys [round tuning]} {:keys [at steps amp]}]
             (let [ps (range at 48 2)
                   notes (map-indexed (fn [i p] (hz tuning (+ (nth round (quot p 4)) (nth steps (mod i 3))))) ps)
                   amps (map-indexed (fn [i _] (nth amp (mod i 3))) ps)]
               ;; the part that is behind waits its pulse at the head of each round, and its last note gives it back
               (api/pbind-pattern
                (if (zero? at)
                  {:freq (vec notes) :amp (vec amps) :dur (/ 2 3) :sustain 0.6}
                  {:freq (into [:rest] notes) :amp (into [0] amps) :sustain 0.6
                   :dur (vec (concat [(/ at 3)] (repeat (dec (count ps)) (/ 2 3)) [(/ (- 2 at) 3)]))})
                {:repeat :inf})))
      shaker (api/pbind-pattern {:freq 6000 :amp hosho :dur (/ 1 3) :sustain 0.05} {:repeat :inf})
      ;; the score: four bars of 12/8, a pulse an eighth. Written with the nearest notes of a staff, which has no sign for
      ;; seven equal steps. The number of each chord, as in the round, stands over the note where the chord comes in
      names ["g" "a" "b" "c" "d" "e" "f#"]
      note-name (fn [d] (str (nth names (mod d 7)) (+ 3 (js/Math.floor (/ (+ d 4) 7)))))
      staff (fn [round part-name {:keys [at steps]}]
              (into [:voice {:name part-name}]
                    (for [bar (range 4)]
                      (into [:measure {:meter [12 8]}]
                            (for [e (range 12) :let [p (+ e (* 12 bar)) i (quot (- p at) 2) c (nth round (quot p 4))]]
                              (if (= at (mod p 2))
                                [:note (cond-> {:pitch (note-name (+ c (nth steps (mod i 3)))) :dur 0.5}
                                         (and (zero? at) (zero? (mod p 4))) (assoc :text (str c)))]
                                [:rest {:dur 0.5}]))))))
      score (fn [round] (into [:par {:key "G"}] (for [k [:kushaura :kutsinhira]] (staff round (name k) (get figures k)))))
      out (fn [st] (if (:round st)
                     {:state st :out [[3 (score (:round st))] [2 shaker] [1 (part st (:kutsinhira figures))] [0 (part st (:kushaura figures))]]}
                     {:state st}))]
  {:class "mbira" :license "MPL-2.0"
   :doc "A round of twelve chords as two interlocking mbira parts, a pulse apart, and a hosho. [:tuning 0] seven equal steps to the octave, [:tuning 1] the major scale."
   :usage "mbira" :io [1 4]
   :help {:inlets ["[:round [note …]] · [:tuning 0…1]"]
          :outlets ["kushaura, the part that leads: a pattern, for a player" "kutsinhira, one pulse behind" "hosho" "the score of the two mbiras: a tree, for a score"]}
   :receive (fn [{:keys [value state]}]
              (let [st (merge {:tuning 0} state) [k v] (if (vector? value) value [])]
                (if (or (and (= k :round) (= 12 (count v))) (and (= k :tuning) (number? v)))
                  (out (assoc st k v))
                  {:state st})))})
