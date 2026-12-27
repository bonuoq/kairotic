;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 97 · line: the chorale's own melody, quicker, against itself in whole notes (discussion #342). Time is
;; counted in eighths; a half note, 4 of them, has one chord.
;;
;;   a melody      its notes as steps: [{:midi :fifths :step (a letter and its octave: C4 is 28) :units (whole notes)}]
;;   a statement   the melody once more: {:source notes :id :rate 4|8 (times quicker) :from (steps up from its own first note, 0–6)
;;                 :turned (upside down) :above (over the cantus, or under it) :at (eighths)}
;;   its sounds    [{:at :len :step :low (octaves moved, in steps)}]: which letter it says and when. How the letter sounds
;;                 (F or F♯) is the chord's to say, so that the same line can turn the harmony
;;
;; The rules, of the third species, each with its name:
;;   strong        at each half note a note of the chord, or one held or said again from the chord before that falls a step
;;   weak          elsewhere a note of the chord, or one between two steps, next to notes of the chord
;;   seventh       the 7th of a dominant falls a step
;;   perfect       no 5th or octave with the cantus twice in a row, where both move
;;   leap          none of a 7th or a tritone
;;   room          it stays on its side of the cantus, between G3 and C6

(ns line
  (:require ["./harmony.mjs" :as h]
            ["../../89-elaboration/kairotic/tonal.mjs" :as t]))

(def HALF 4) (def WHOLE 8)
(def ^:private naturals [0 2 4 5 7 9 11])

(defn midi-of "A step sounded as a place on the line of fifths with its letter." [step f] (+ (nth naturals (mod step 7)) (* 12 (inc (js/Math.floor (/ step 7)))) (h/accidental f)))
(defn step-of [midi f] (let [n (- midi (h/accidental f))] (+ (h/letter f) (* 7 (dec (js/Math.floor (/ n 12)))))))
(defn named "A pitch as the key writes it." [midi key]
  (let [c (+ (:tonic key) (if (== (:mode key) "minor") 0.4 2)) pc (mod midi 12)]
    (first (sort-by (fn [f] (js/Math.abs (- f c))) (filterv (fn [f] (== (t/fifths_pc f) pc)) (range (- (:tonic key) 9) (+ (:tonic key) 12)))))))
(defn scale "The key's own place for a letter: in the minor, its 6th and 7th as they are." [key l]
  (let [lo (- (:tonic key) (if (== (:mode key) "minor") 4 1))] (some (fn [f] (when (== (h/letter f) l) f)) (range lo (+ lo 7)))))

(defn melody "Notes in quarters as the cantus reads them." [notes key]
  (mapv (fn [n] (let [f (named (:midi n) key)] {:midi (:midi n) :fifths f :step (step-of (:midi n) f) :units (:quarters n)})) notes))

(defn cantus-at "Which note of the cantus sounds at an eighth." [cantus at]
  (loop [i 0 q 0] (let [q2 (+ q (* WHOLE (:units (nth cantus i))))] (if (or (< at q2) (== i (dec (count cantus)))) i (recur (inc i) q2)))))
(defn eighths [cantus] (* WHOLE (reduce + 0 (map :units cantus))))

(defn id-of [st] (str "x" (:rate st) (if (:turned st) " upside-down" "") (if (:above st) " above" " below") " +" (:from st) " @" (:at st) " " (:source-id st)))

(defn sounds
  "What a statement says: its letters, set in the octave that leaves it on its side of the cantus, nearest to it; :low nil
   when no octave does."
  [st source cantus key]
  (let [unit (/ WHOLE (:rate st)) d0 (:step (nth source 0)) at (volatile! (:at st))
        raw (mapv (fn [n] (let [a @at len (* unit (:units n))] (vreset! at (+ a len))
                            {:at a :len len :step (+ (:from st) (if (:turned st) (- (* 2 d0) (:step n)) (:step n)))})) source)
        end @at
        ;; the cantus's notes that sound with each
        gaps (vec (mapcat (fn [x] (mapv (fn [i] (- (:step x) (:step (nth cantus i)))) (range (cantus-at cantus (:at x)) (inc (cantus-at cantus (dec (+ (:at x) (:len x)))))))) raw))
        shift (if (:above st) (* 7 (js/Math.ceil (/ (- (reduce min js/Infinity gaps)) 7))) (- (* 7 (js/Math.ceil (/ (reduce max (- js/Infinity) gaps) 7)))))
        out (mapv (fn [x] (assoc x :step (+ (:step x) shift))) raw)
        sound (fn [x] (midi-of (:step x) (scale key (mod (:step x) 7))))
        ps (mapv sound out)]
    {:notes out :end end :room (and (>= (reduce min js/Infinity ps) 55) (<= (reduce max 0 ps) 84))}))

(defn- same-perfect? "The same 5th or octave twice, both voices moving." [a1 c1 a2 c2]
  (let [k (mod (- a1 c1) 7) k2 (mod (- a2 c2) 7) up (>= a2 c2) perfect (if up [0 4] [0 3])]
    (and (== k k2) (.includes perfect k) (not (== a1 a2)) (not (== c1 c2)))))

(defn refusal
  "The rule a line breaks whatever the harmony, or nil."
  [{:keys [notes room]} cantus key]
  (let [n (count notes) sound (fn [i] (let [s (:step (nth notes i))] (midi-of s (scale key (mod s 7)))))]
    (cond
      (not room) "line/room"
      (some (fn [i] (let [d (js/Math.abs (- (:step (nth notes i)) (:step (nth notes (dec i))))) s (js/Math.abs (- (sound i) (sound (dec i))))]
                      (or (== d 6) (> d 7) (and (> d 1) (== s 6))))) (range 1 n)) "line/leap"
      (let [at (fn [e] (.findLast notes (fn [x] (<= (:at x) e)))) from (:at (nth notes 0)) end (let [x (.at notes -1)] (+ (:at x) (:len x)))
            c (fn [e] (:step (nth cantus (cantus-at cantus e))))]
        (some (fn [e] (or (and (> e from) (same-perfect? (:step (at (dec e))) (c (dec e)) (:step (at e)) (c e)))
                          (and (>= (- e WHOLE) from) (same-perfect? (:step (at (- e WHOLE))) (c (- e WHOLE)) (:step (at e)) (c e)))))
              (filterv (fn [e] (and (>= e from) (< e end))) (range 0 (eighths cantus) WHOLE)))) "line/perfect"
      :else nil)))

(defn- next-to? [a b] (== (js/Math.abs (- a b)) 1))

(defn wish
  "What a line asks of the harmony, a half note at a time (harmony.cljc). notes: a statement's sounds."
  [notes chords T]
  (let [ok (mapv (fn [_] (mapv (fn [_] true) chords)) (range T)) needs (mapv (fn [_] (mapv (fn [_] -1) chords)) (range T))
        n (count notes) end (let [x (.at notes -1)] (+ (:at x) (:len x))) step (fn [i] (:step (nth notes i)))
        ;; the next note that is another one
        turn (fn [i] (loop [j (inc i)] (cond (>= j n) nil (== (step j) (step i)) (recur (inc j)) :else j)))]
    (doseq [x (range T)]
      (let [lo (* HALF x) hi (+ lo HALF)
            here (filterv (fn [i] (let [a (nth notes i)] (and (< (:at a) hi) (> (+ (:at a) (:len a)) lo)))) (range n))]
        (when (seq here)
          (doseq [[c chord] (map-indexed vector chords)]
            (let [has (fn [i] (some? (aget (:letters chord) (mod (step i) 7)))) seventh (when (== (count (:tones chord)) 4) (h/letter (nth (:tones chord) 3)))
                  need (volatile! -1)
                  good (every? (fn [i]
                                 (let [strong (<= (:at (nth notes i)) lo) before (and (> i 0) (>= (:at (nth notes (dec i))) lo)) nxt (when (< (inc i) n) (inc i)) other (turn i)]
                                   (cond
                                     (has i) (or (not (== (mod (step i) 7) seventh)) (nil? other) (== (- (step other) (step i)) -1) (and (< (:at (nth notes other)) hi) (has other)))
                                     strong (let [held (< (:at (nth notes i)) lo) again (and (> i 0) (== (step (dec i)) (step i)))]
                                              (if (and (or held again) nxt (< (:at (nth notes nxt)) hi) (== (- (step nxt) (step i)) -1) (has nxt))
                                                (do (vreset! need (mod (step i) 7)) true)
                                                false))
                                     :else (and before nxt (next-to? (step (dec i)) (step i)) (next-to? (step nxt) (step i)) (has (dec i))
                                                (or (>= (:at (nth notes nxt)) hi) (has nxt))))))
                               here)]
              (when-not good (aset (nth ok x) c false))
              (aset (nth needs x) c @need))))))
    {:ok ok :needs needs}))

(defn sung
  "A line's notes with their pitch, over a way (a chord id a half note): the chord's own where it has the letter; if not
   the key's, moved so that no step between two notes is augmented. [{:at :len :midi :fifths :step :own}]."
  [notes ids chords key]
  (let [by (into {} (map (fn [c] [(:id c) c]) chords))
        chord (fn [x] (get by (nth ids (js/Math.floor (/ (:at x) HALF)))))
        own (mapv (fn [x] (let [f (aget (:letters (chord x)) (mod (:step x) 7))] (if (some? f) f nil))) notes)]
    (vec (map-indexed (fn [i x]
                        (let [f0 (nth own i) f1 (scale key (mod (:step x) 7)) at (fn [f] (midi-of (:step x) f))
                              near (fn [f] (reduce + 0 (map (fn [j] (let [g (nth own j nil)] (if (and (>= j 0) (some? g) (next-to? (:step (nth notes j)) (:step x)))
                                                                                                (let [d (js/Math.abs (- (midi-of (:step (nth notes j)) g) (at f)))] (if (or (== d 1) (== d 2)) 0 1)) 0))) [(dec i) (inc i)])))
                              f (if (some? f0) f0 (first (sort-by near [f1 (+ f1 7) (- f1 7)])))]
                          {:at (:at x) :len (:len x) :step (:step x) :midi (at f) :fifths f :own (some? f0)}))
                      notes))))
