;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 97 · motive: the voices that have no line move with a motive of the phrase itself (discussions #342, #353).
;; The last step of the ladder: chords, bass and voices stand, and are only gone between. Time in eighths, as in line.cljc.
;;
;;   a motive   the phrase's first notes that move, a beat of them in sixteenths: {:lens (sixteenths) :moves (steps, to the note after them
;;              too) :shape (their signs)}
;;   a figure   one voice for one beat, from its own note to its next one: {:id "2:1 1 -2 1" :voice :moves :kind :notes}. Its rhythm is
;;              the motive's; its :kind is "same" shape, "turned" upside down, or "near", with one move the other way; how far
;;              each move goes is free
;;   a filling  a figure for each beat, or none: one voice at a time
;;
;; How strict to be is counted in Bach (39 preludes of the Orgelbüchlein, 27 December 2026, the median of the pieces): with a piece's
;; commonest rhythm, its commonest shape comes 51 % of the times and the same upside down 13 %, and the intervals are exactly the same 29 %; a beat after a voice has the
;; motive, the same voice has it again 87 % of the times. Something begins on 98 % of the quarters of a beat, so every beat is
;; filled where a figure fits.
;;
;; The rules, each with its name:
;;   passing    a note that is not of the chord is come to and left by step, between notes of the chord
;;   leap       none of a 7th, a tritone or more than an octave, nor a step that is augmented
;;   room       a voice keeps to its range
;;   crossing   a voice stays between its neighbours, and does not strike their note
;;   perfect    no 5th or octave twice in a row with another voice, where both move
;;   clash      against a passing note of the line that is struck with it, a consonance
;; What a beat can have does not depend on the beats beside it, since one voice moves at a time and lands on its own note: so
;; the fillings are counted exactly.

(ns motive
  (:require ["./harmony.mjs" :as h]
            ["./line.mjs" :as l]))

(def SIXTEENTH 0.5) (def PER-BEAT 4)
(def shares "What each kind weighs where a voice can have it, and, of the same shape, the one with the same intervals. The first two are as counted; \"near\" weighs
   little, as it is nearly always possible and the others often are not: it still comes more than in Bach (README)." {:same 0.51 :turned 0.13 :near 0.08 :exact 0.57})
(def goes-on "What it weighs that the same voice goes on. Bach has 0.87; a voice that can go on well comes so more often by itself." 0.75)
(def in-voice "How often the motive is in the alto, the tenor and the bass." [0 0.31 0.46 0.23])
(def kind-words {"same" "the motive's shape" "turned" "the motive upside down" "near" "the motive with one move turned" "none" "nothing moves here"})
(def ^:private room "Alto, tenor and bass, in MIDI, the bass down to an organ pedal's C." [[0 127] [53 77] [46 69] [36 62]])
(def voice-words ["" "alto" "tenor" "bass"])

(defn- sign [x] (cond (> x 0) 1 (< x 0) -1 :else 0))

(defn motive
  "The phrase's motive, or nil when it never moves twice in a beat. It starts at the first note from which it does."
  [P]
  (let [ns (:cantus P) n (count ns)]
    (loop [i 0]
      (when (< i (dec n))
        (let [m (loop [j i left PER-BEAT lens [] moves []]
                  (cond (== left 0) {:lens lens :moves moves :from i}
                        (>= (inc j) n) nil
                        :else (let [u (min left (:units (nth ns j)))] (recur (inc j) (- left u) (conj lens u) (conj moves (- (:step (nth ns (inc j))) (:step (nth ns j))))))))]
          (if (and m (>= (count (filterv (fn [d] (not (== d 0))) (:moves m))) 2))
            (assoc m :shape (mapv sign (:moves m)))
            (recur (inc i))))))))

(defn kind-of "What moves are to the motive: \"same\", \"turned\", \"near\" or nil." [M moves]
  (let [off (fn [k] (count (filterv (fn [i] (not (== (sign (nth moves i)) (* k (nth (:shape M) i))))) (range (count moves))))) a (off 1) b (off -1)]
    (cond (== a 0) "same" (== b 0) "turned" (or (== a 1) (== b 1)) "near" :else nil)))

(defn note-at "The note of a line that sounds at a time." [line at] (some (fn [n] (when (and (<= (:at n) at) (> (+ (:at n) (:len n)) at)) n)) line))
(defn- pc-perfect [a b] (let [d (mod (- a b) 12)] (if (or (== d 0) (== d 7)) d -1)))
(defn- consonant? [a b] (.includes [0 3 4 5 7 8 9] (mod (- a b) 12)))

(defn- figures-of
  "Every figure voice v can have on beat q."
  [P r M v q]
  (let [{:keys [ids lines]} r line (nth lines v) from (* l/BEAT q) to (+ from l/BEAT) x (note-at line from) y (note-at line to) by (into {} (map (fn [c] [(:id c) c]) (:chords P))) chord (get by (nth ids q))]
    (if (or (nil? x) (nil? y) (nil? (:midi x)) (nil? (:midi y)) (:kind x) (< (+ (:at x) (:len x)) to) (nil? (aget (:letters chord) (h/letter (:fifths x)))))
      []
      (let [k (count (:lens M)) starts (reduce (fn [a n] (conj a (+ (.at a -1) (* SIXTEENTH n)))) [from] (:lens M))
            s0 (l/step-of (:midi x) (:fifths x)) s-end (l/step-of (:midi y) (:fifths y))
            others (filterv (fn [w] (not (== w v))) (range (count lines)))
            sounding (fn [w at] (note-at (nth lines w) at))
            has (fn [s] (some? (aget (:letters chord) (mod s 7))))
            out []
            ;; the pitches, and what they say against the voices that sound with them
            judge (fn [steps]
                    (let [ns (l/sung (vec (map-indexed (fn [i s] {:at (nth starts i) :len (* SIXTEENTH (nth (:lens M) i)) :step s}) steps)) ids (:chords P) (:key P))
                          all (conj ns {:at to :midi (:midi y) :fifths (:fifths y) :step s-end})]
                      (when (every? (fn [i]
                                      (let [a (nth all (dec i)) b (nth all i) semis (js/Math.abs (- (:midi b) (:midi a))) d (js/Math.abs (- (:step b) (:step a))) inner (< i k)]
                                        (and (or (not inner) (and (>= (:midi b) (nth (nth room v) 0)) (<= (:midi b) (nth (nth room v) 1))))
                                             (case d 0 (== semis 0) 1 (or (== semis 1) (== semis 2)) (not (or (== semis 6) (== semis 10) (== semis 11) (> semis 12))))
                                             (every? (fn [w]
                                                       (let [o (sounding w (:at b)) before (sounding w (- (:at b) 0.25))]
                                                         (or (nil? o) (nil? (:midi o))
                                                             (and (or (not inner) (== w 4) (if (< w v) (< (:midi b) (:midi o)) (> (:midi b) (:midi o))))
                                                                  ;; (a note struck with one of the line that is not of the chord)
                                                                  (or (not inner) (not (:kind o)) (not (== (:at o) (:at b))) (has (l/step-of (:midi o) (:fifths o))) (consonant? (:midi b) (:midi o)))
                                                                  (or (nil? before) (nil? (:midi before)) (== (:midi before) (:midi o)) (== (:midi a) (:midi b))
                                                                      (let [p (pc-perfect (:midi a) (:midi before))] (or (== p -1) (not (== p (pc-perfect (:midi b) (:midi o)))))))))))
                                                     others))))
                                    (range 1 (inc k)))
                        ns)))]
        ;; a step at a time, leaving out what no longer resembles the motive or does not go on
        (letfn [(go [steps moves off-same off-turned]
                  (let [i (count moves) here (.at steps -1)]
                    (if (== i (dec k))
                      (let [moves (conj moves (- s-end here)) kind (kind-of M moves) last-in (has here)]
                        (when (and kind (or last-in (== (js/Math.abs (- s-end here)) 1)))
                          (when-let [ns (judge steps)] (.push out {:id (str v ":" (.join moves " ")) :voice v :beat q :kind kind :moves moves :notes ns}))))
                      (doseq [d (range -5 6)]
                        (let [sg (sign d) a (+ off-same (if (== sg (nth (:shape M) i)) 0 1)) b (+ off-turned (if (== sg (- (nth (:shape M) i))) 0 1)) s (+ here d) step? (== (js/Math.abs d) 1)]
                          (when (and (<= (min a b) 1)
                                     (or (has here) step?)                 ; a passing note is left by step
                                     (or (has s) (and step? (has here))))  ; and come to by step, from a note of the chord
                            (go (conj steps s) (conj moves d) a b)))))))]
          (go [s0] [] 0 0))
        out))))

(defn- weighed
  "A voice's figures with their weight: each kind has its share, of which the ones nearer to the motive's own intervals have more, and those
   that leap less."
  [M figs]
  (let [far (fn [f] (let [k (if (== (:kind f) "turned") -1 1)] (reduce + 0 (map-indexed (fn [i d] (js/Math.abs (- d (* k (nth (:moves M) i))))) (:moves f))))) like (fn [f] (js/Math.pow 2 (- (+ (far f) (* 2 (reduce + 0 (map (fn [d] (max 0 (dec (js/Math.abs d)))) (:moves f)))))))) out []]
    (doseq [kind ["same" "turned" "near"]]
      (let [fs (filterv (fn [f] (== (:kind f) kind)) figs) exact (when (== kind "same") (some (fn [f] (when (== (far f) 0) f)) fs)) rest-of (filterv (fn [f] (not (== f exact))) fs)
            all (reduce + 0 (map (fn [f] (like f)) rest-of)) part (if exact (if (seq rest-of) (- 1 (:exact shares)) 0) 1)]
        (when exact (.push out (assoc exact :exact true :weight (* (get shares kind) (- 1 part)))))
        (doseq [f rest-of] (.push out (assoc f :exact false :weight (* (get shares kind) part (/ (like f) all)))))))
    out))

(defn world
  "Every filling of a phrase that has its voices (prelude.cljc's result r). pins {beat, a figure's id or \"none\"}. {:motive :beats [[figures], \"none\" the last] :count
   :through [[{… :mass}] a beat, the likeliest first]}. A beat where the line runs in sixteenths, and those of the last chord, stay as they are."
  [P r pins]
  (let [M (motive P) pins (or pins {}) end (- (:T P) (:last P)) ran (filterv (fn [n] (and (:kind n) (<= (:len n) SIXTEENTH))) (vec (mapcat identity (:lines r))))
        none (fn [q w] {:id "none" :voice 0 :beat q :kind "none" :moves [] :notes [] :weight w})
        beats (mapv (fn [q]
                      (let [runs (some (fn [n] (== (js/Math.floor (/ (:at n) l/BEAT)) q)) ran)
                            figs (if (or (nil? M) (nil? (:voices (:setting r))) (>= q end) runs) [] (vec (mapcat (fn [v] (mapv (fn [f] (assoc f :weight (* (nth in-voice v) (:weight f)))) (weighed M (figures-of P r M v q)))) [1 2 3])))
                            all (conj figs (none q (if (seq figs) 0.0001 1))) fixed (filterv (fn [f] (== (:id f) (aget pins q))) all)]
                        (if (seq fixed) (mapv (fn [f] (assoc f :weight 1)) fixed) all)))
                    (range (:T P)))
        turn (fn [u v] (cond (or (== u 0) (== v 0)) 1 (== u v) goes-on :else (/ (- 1 goes-on) 2)))
        by-voice (mapv (fn [fs] (mapv (fn [v] (reduce + 0 (map :weight (filterv (fn [f] (== (:voice f) v)) fs)))) (range 4))) beats)
        n (count beats) scaled (fn [xs] (let [s (reduce + 0 xs)] (mapv (fn [x] (/ x s)) xs)))
        ;; what comes after each voice of a beat, and what comes before, a constant apart
        after (loop [q (dec n) acc [[1 1 1 1]]]
                (if (== q 0) acc
                    (recur (dec q) (into [(scaled (mapv (fn [u] (reduce + 0 (map (fn [v] (* (turn u v) (nth (nth by-voice q) v) (nth (nth acc 0) v))) (range 4)))) (range 4)))] acc))))
        before (loop [q 1 acc [[1 1 1 1]]]
                 (if (== q n) acc
                     (recur (inc q) (conj acc (scaled (mapv (fn [v] (reduce + 0 (map (fn [u] (* (turn u v) (nth (nth by-voice (dec q)) u) (nth (nth acc (dec q)) u))) (range 4)))) (range 4)))))))]
    {:motive M :beats beats :after after :turn turn
     :count (reduce (fn [a fs] (* a (max 1 (count (filterv (fn [f] (not (== (:id f) "none"))) fs))))) 1 beats)
     :through (mapv (fn [q] (let [ms (mapv (fn [f] (* (:weight f) (nth (nth before q) (:voice f)) (nth (nth after q) (:voice f)))) (nth beats q)) all (reduce + 0 ms)]
                              (vec (sort-by (fn [f] (- (:mass f))) (map (fn [f m] (assoc f :mass (/ m all))) (nth beats q) ms)))))
                    (range n))}))

(defn draw "A filling, each as often as its share: a figure a beat." [W rnd]
  (let [{:keys [beats after turn]} W]
    (loop [q 0 u 0 out []]
      (if (== q (count beats)) out
          (let [fs (nth beats q) ws (mapv (fn [f] (* (:weight f) (turn u (:voice f)) (nth (nth after q) (:voice f)))) fs) x (* (rnd) (reduce + 0 ws))
                f (nth fs (loop [i 0 s 0] (let [s (+ s (nth ws i))] (if (or (< x s) (== i (dec (count ws)))) i (recur (inc i) s)))))]
            (recur (inc q) (:voice f) (conj out f)))))))

(defn filled
  "The result with a filling written in its lines: {… :lines :filling}. A voice's own note gives its beat to the figure, and is struck
   again after it if it goes on."
  [r filling]
  (assoc r :filling filling
         :lines (vec (map-indexed
                      (fn [v line]
                        (reduce (fn [acc f]
                                  (if (or (== (:id f) "none") (not (== (:voice f) v))) acc
                                      (let [from (* l/BEAT (:beat f)) to (+ from l/BEAT)]
                                        (vec (mapcat (fn [n]
                                                       (let [a (:at n) b (+ a (:len n))]
                                                         (if (or (<= b from) (> a from)) [n]
                                                             (vec (concat (if (< a from) [(assoc n :len (- from a))] [])
                                                                          (mapv (fn [x] (assoc n :at (:at x) :len (:len x) :midi (:midi x) :fifths (:fifths x) :tie false :kind (str "motive beat-" (:beat f)))) (:notes f))
                                                                          (if (> b to) [(assoc n :at to :len (- b to) :tie false)] []))))))
                                                     acc)))))
                                line filling))
                      (:lines r)))))
