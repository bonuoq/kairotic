;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 97 · motive: the voices that have no line move with a motive of the phrase itself (discussions #342, #353).
;; The last step of the ladder: chords, bass and voices stand, and are only gone between. Time in eighths, as in line.cljc.
;;
;;   a motive   a beat of the phrase in sixteenths, from any of its notes: {:lens (sixteenths) :moves (steps, to the note after them
;;              too) :shape (their signs) :from (which note)}. Each shape once, in the order the phrase says them
;;   a rhythm   where in the beat a voice begins, "x-xx": as many notes as it has are taken from the beginning of a motive
;;   a figure   one voice for one beat, from its own note to its next one: {:id "2:xxxx:1 1 -2 1" :voice :rhythm :motive :moves :kind :notes}.
;;              Its :kind is "same" shape as its motive's, "turned" upside down, or "near", with one move of four the other way; how far
;;              each move goes is free
;;   a filling  a figure for each beat, or none: one voice at a time. A note held from a beat where its voice was still is not struck again
;;
;; How strict and how varied to be is counted in Bach (39 preludes of the Orgelbüchlein, 27 and 28 December 2026, the median of the pieces):
;; with a piece's commonest rhythm, its commonest shape comes 51 % of the times and the same upside down 13 %, and the intervals are
;; exactly the same 29 %; a beat after a voice has the motive, the same voice has it again 87 % of the times. But a voice that goes on moving has
;; the same rhythm on the next beat only 51 % of the times, and the same rhythm and shape 13 %.
;;
;; The rules, each with its name:
;;   passing    a note that is not of the chord is come to and left by step, between notes of the chord
;;   leap       none of a 7th, a tritone or more than an octave, nor a step that is augmented
;;   room       a voice keeps to its range
;;   crossing   a voice stays between its neighbours, and does not strike their note
;;   perfect    no 5th or octave twice in a row with another voice, where both move
;;   clash      a note struck together with one of the line, where the line's is passing, or held as passing while the line strikes: a consonance
;; What a beat can have does not depend on the beats beside it, since one voice moves at a time and lands on its own note: so
;; the fillings are counted exactly.

(ns motive
  (:require ["./harmony.mjs" :as h]
            ["./line.mjs" :as l]))

(def SIXTEENTH 0.5) (def PER-BEAT 4)
(def shares "What each kind weighs where a voice can have it, and, of the same shape, the one with the same intervals. The first two are as counted; \"near\" weighs
   little, as it is nearly always possible and the others often are not: it still comes more than in Bach (README)." {:same 0.51 :turned 0.13 :near 0.03 :exact 0.57})
(def rhythms "Where a voice begins in a beat, x, and how many sixteenths each note lasts." {:xxxx [1 1 1 1] :x-x- [2 2] :x-xx [2 1 1] :xxx- [1 1 2] :x--x [3 1]})
(def manners
  "How often each rhythm comes, and how often a beat has nothing. \"varied\" is as counted: of a voice's moving beats, the ones that begin tied or
   after a rest with the rhythm they have after it. \"airy\" is a proposal, not counted; \"running\" fills every sixteenth."
  {:varied {:rhythms {:xxxx 0.4 :x-x- 0.38 :x-xx 0.11 :xxx- 0.07 :x--x 0.04} :still 0.02 :keeps 0.2 :says "varied, as in Bach's Orgelbüchlein"}
   :airy {:rhythms {:xxxx 0.15 :x-x- 0.4 :x-xx 0.2 :xxx- 0.15 :x--x 0.1} :still 0.3 :keeps 0.2 :says "airy, with beats of rest"}
   :running {:rhythms {:xxxx 1} :still 0 :keeps 1 :says "all in sixteenths"}})
(def goes-on "How often the same voice simply goes on; else any has it, the same one too. Bach's has it again on 0.87 of the next beats." 0.75)
(def in-voice "How often the motive is in the alto, the tenor and the bass." [0 0.31 0.46 0.23])
(def kind-words {"same" "in the shape of" "turned" "upside down," "near" "with one move turned," "none" "nothing moves here"})
(def ^:private room "Alto, tenor and bass, in MIDI, the bass down to an organ pedal's C." [[0 127] [53 77] [46 69] [36 62]])
(def voice-words ["" "alto" "tenor" "bass"])

(defn- sign [x] (cond (> x 0) 1 (< x 0) -1 :else 0))

(defn- cell "A beat of the phrase from its note i, or nil when it does not move twice." [ns i]
  (let [m (loop [j i left PER-BEAT lens [] moves []]
            (cond (== left 0) {:lens lens :moves moves :from i}
                  (>= (inc j) (count ns)) nil
                  :else (let [u (min left (:units (nth ns j)))] (recur (inc j) (- left u) (conj lens u) (conj moves (- (:step (nth ns (inc j))) (:step (nth ns j))))))))]
    (when (and m (>= (count (filterv (fn [d] (not (== d 0))) (:moves m))) 2)) (assoc m :shape (mapv sign (:moves m))))))

(defn motives "The phrase's motives, from its beginning to its end, each shape once." [P]
  (reduce (fn [ms i] (let [m (cell (:cantus P) i)] (if (and m (not (some (fn [x] (== (.join (:shape x) " ") (.join (:shape m) " "))) ms))) (conj ms m) ms)))
          [] (range (count (:cantus P)))))

(defn motive "The first of them, or nil when the phrase never moves twice in a beat." [P] (nth (motives P) 0 nil))

(defn- off "How many of the moves do not go as the motive's first ones do; k -1, as they do upside down." [M moves k]
  (let [shape (:shape M) n (js/Math.min (count moves) (count shape))]
    (loop [i 0 a 0] (if (== i n) a (recur (inc i) (if (== (sign (aget moves i)) (* k (aget shape i))) a (inc a)))))))
(defn kind-of "What moves are to the beginning of a motive: \"same\", \"turned\", \"near\" (only of four) or nil." [M moves]
  (let [a (off M moves 1) b (off M moves -1)]
    (cond (== a 0) "same" (== b 0) "turned" (and (>= (count moves) 4) (or (== a 1) (== b 1))) "near" :else nil)))
(defn- far "How far the moves are from the motive's own, in steps." [M moves kind]
  (let [k (if (== kind "turned") -1 1)] (reduce + 0 (map-indexed (fn [i d] (js/Math.abs (- d (* k (or (nth (:moves M) i nil) 0))))) moves))))
(defn- of-which "The motive that moves are the nearest to: {:motive (its place in Ms) :kind :far}, or nil." [Ms moves]
  (reduce (fn [best [i M]]
            (let [kind (kind-of M moves) x (when kind {:motive i :kind kind :far (far M moves kind)}) rank (fn [y] (+ (* 100 (.indexOf ["same" "turned" "near"] (:kind y))) (:far y)))]
              (if (and x (or (nil? best) (< (rank x) (rank best)))) x best)))
          nil (map-indexed vector Ms)))

(defn note-at "The note of a line that sounds at a time." [line at] (some (fn [n] (when (and (<= (:at n) at) (> (+ (:at n) (:len n)) at)) n)) line))
(defn- pc-perfect [a b] (let [d (mod (- a b) 12)] (if (or (== d 0) (== d 7)) d -1)))
(defn- consonant? [a b] (.includes [0 3 4 5 7 8 9] (mod (- a b) 12)))

(defn- figures-of
  "Every figure voice v can have on beat q in a rhythm, from any of the motives."
  [P r Ms rhythm v q]
  (let [{:keys [ids lines]} r line (nth lines v) from (* l/BEAT q) to (+ from l/BEAT) x (note-at line from) y (note-at line to) by (into {} (map (fn [c] [(:id c) c]) (:chords P))) chord (get by (nth ids q))]
    (if (or (nil? x) (nil? y) (nil? (:midi x)) (nil? (:midi y)) (:kind x) (< (+ (:at x) (:len x)) to) (nil? (aget (:letters chord) (h/letter (:fifths x)))))
      []
      (let [lens (get rhythms rhythm) k (count lens) starts (reduce (fn [a n] (conj a (+ (.at a -1) (* SIXTEENTH n)))) [from] lens) spare (if (>= k 4) 1 0)
            s0 (l/step-of (:midi x) (:fifths x)) s-end (l/step-of (:midi y) (:fifths y))
            others (filterv (fn [w] (not (== w v))) (range (count lines)))
            sounding (fn [w at] (note-at (nth lines w) at))
            has (fn [s] (some? (aget (:letters chord) (mod s 7))))
            out []
            ;; the pitches, and what they say against the voices that sound with them
            judge (fn [steps]
                    (let [ns (l/sung (vec (map-indexed (fn [i s] {:at (nth starts i) :len (* SIXTEENTH (nth lens i)) :step s}) steps)) ids (:chords P) (:key P))
                          all (conj ns {:at to :midi (:midi y) :fifths (:fifths y) :step s-end})]
                      (when (every? (fn [i]
                                      (let [a (nth all (dec i)) b (nth all i) semis (js/Math.abs (- (:midi b) (:midi a))) d (js/Math.abs (- (:step b) (:step a))) inner (< i k)]
                                        (and (or (not inner) (and (>= (:midi b) (nth (nth room v) 0)) (<= (:midi b) (nth (nth room v) 1))))
                                             (case d 0 (== semis 0) 1 (or (== semis 1) (== semis 2)) (not (or (== semis 6) (== semis 10) (== semis 11) (> semis 12))))
                                             ;; (while it is held, the line may go on)
                                             (every? (fn [at]
                                                       (let [o (note-at (nth lines 4 []) at)]
                                                         (or (nil? o) (nil? (:midi o)) (not inner) (has (:step b)) (not (== (:at o) at)) (consonant? (:midi b) (:midi o)))))
                                                     (if inner (mapv (fn [j] (+ (:at b) (* SIXTEENTH j))) (range 1 (nth lens i))) []))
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
        ;; a step at a time, leaving out what no longer resembles any motive or does not go on
        (letfn [(go [steps moves]
                  (let [here (.at steps -1)]
                    (if (== (count moves) (dec k))
                      (let [moves (conj moves (- s-end here)) of (of-which Ms moves)]
                        (when (and of (some (fn [d] (not (== d 0))) moves) (or (has here) (== (js/Math.abs (- s-end here)) 1)))
                          (when-let [ns (judge steps)] (.push out {:id (str v ":" rhythm ":" (.join moves " ")) :voice v :beat q :rhythm rhythm :motive (:motive of) :kind (:kind of) :far (:far of) :moves moves :notes ns}))))
                      (doseq [d (range -5 6)]
                        (let [s (+ here d) step? (== (js/Math.abs d) 1) to (conj moves d)]
                          (when (and (or (has here) step?)                 ; a passing note is left by step
                                     (or (has s) (and step? (has here)))   ; and come to by step, from a note of the chord
                                     (some (fn [M] (or (<= (off M to 1) spare) (<= (off M to -1) spare))) Ms))
                            (go (conj steps s) to)))))))]
          (go [s0] []))
        out))))

(defn- weighed
  "Figures of one voice in one rhythm with their weight, 1 in all: of each motive, each kind has its share, of which the ones nearer to the motive's own
   intervals have more, and those that leap less."
  [Ms figs]
  (let [like (fn [f] (js/Math.pow 2 (- (+ (:far f) (* 2 (reduce + 0 (map (fn [d] (max 0 (dec (js/Math.abs d)))) (:moves f)))))))) out []]
    (doseq [m (range (count Ms)) kind ["same" "turned" "near"]]
      (let [fs (filterv (fn [f] (and (== (:motive f) m) (== (:kind f) kind))) figs) exact (when (== kind "same") (some (fn [f] (when (== (:far f) 0) f)) fs)) rest-of (filterv (fn [f] (not (== f exact))) fs)
            all (reduce + 0 (map (fn [f] (like f)) rest-of)) part (if exact (if (seq rest-of) (- 1 (:exact shares)) 0) 1)]
        (when exact (.push out (assoc exact :exact true :weight (* (get shares kind) (- 1 part)))))
        (doseq [f rest-of] (.push out (assoc f :exact false :weight (* (get shares kind) part (/ (like f) all)))))))
    (let [sum (reduce + 0 (map :weight out))] (mapv (fn [f] (assoc f :weight (/ (:weight f) sum))) out))))

(defn world
  "Every filling of a phrase that has its voices (prelude.cljc's result r). pins {beat, a figure's id or \"none\"}. how {:manner (of manners, or
   \"varied\") :motives (the places in (motives P) of those that are used, or all)}. {:motives :beats [[figures], \"none\" the last] :count
   :through [[{… :mass}] a beat, the likeliest first]}. A beat where the line runs in sixteenths, and those of the last chord, stay as they are.
   A figure that is fixed stays whatever the manner and the motives."
  [P r pins how]
  (let [Ms (motives P) pins (or pins {}) used (or (:motives how) (vec (range (count Ms)))) manner (get manners (or (:manner how) "varied")) names (js/Object.keys rhythms)
        end (- (:T P) (:last P)) ran (filterv (fn [n] (and (:kind n) (<= (:len n) SIXTEENTH))) (vec (mapcat identity (:lines r))))
        none (fn [q w] {:id "none" :voice 0 :beat q :kind "none" :moves [] :notes [] :weight w :state 0})
        n-r (count names) state (fn [f] (+ 1 (* n-r (dec (:voice f))) (.indexOf names (:rhythm f))))
        all-of (fn [q which rs] (vec (mapcat (fn [v] (mapcat (fn [rh] (mapv (fn [f] (assoc f :motive (nth which (:motive f)) :state (state f) :weight (* (nth in-voice v) (or (get (:rhythms manner) rh) 1) (:weight f))))
                                                                            (let [mine (mapv (fn [i] (nth Ms i)) which)] (weighed mine (figures-of P r mine rh v q))))) rs)) [1 2 3])))
        beats (mapv (fn [q]
                      (let [runs (some (fn [n] (== (js/Math.floor (/ (:at n) l/BEAT)) q)) ran) moves? (and (seq Ms) (:voices (:setting r)) (< q end) (not runs)) pin (aget pins q)
                            fixed (when pin (if (== pin "none") (none q 1) (when moves? (some (fn [f] (when (== (:id f) pin) (assoc f :weight 1))) (all-of q (vec (range (count Ms))) [(nth (.split pin ":") 1)])))))]
                        (if fixed [fixed]
                            (let [figs (if (and moves? (seq used)) (all-of q used (filterv (fn [x] (get (:rhythms manner) x)) names)) []) s (:still manner) sum (reduce + 0 (map :weight figs))]
                              (conj figs (none q (if (seq figs) (max (* 0.0001 sum) (/ (* s sum) (- 1 s))) 1)))))))
                    (range (:T P)))
        ;; from one beat to the next: does the voice go on, and the rhythm? So often the same again, and else any, as often as it comes:
        ;; each keeps so its share in the whole
        S (inc (* 3 n-r)) keeps (:keeps manner) again (fn [much a b share] (+ (- 1 much) (if (== a b) (/ much (share b)) 0)))
        turns (mapv (fn [u] (mapv (fn [v] (if (or (== u 0) (== v 0)) 1
                                              (let [a (dec u) b (dec v)]
                                                (* (again goes-on (js/Math.floor (/ a n-r)) (js/Math.floor (/ b n-r)) (fn [v] (nth in-voice (inc v))))
                                                   (again keeps (mod a n-r) (mod b n-r) (fn [i] (or (get (:rhythms manner) (nth names i)) 1)))))))
                                  (range S))) (range S))
        turn (fn [u v] (nth (nth turns u) v))
        by-state (mapv (fn [fs] (reduce (fn [a f] (aset a (:state f) (+ (nth a (:state f)) (:weight f))) a) (vec (map (fn [_] 0) (range S))) fs)) beats)
        n (count beats) scaled (fn [xs] (let [s (reduce + 0 xs)] (mapv (fn [x] (/ x s)) xs))) ones (mapv (fn [_] 1) (range S))
        ;; what comes after each voice and rhythm of a beat, and what comes before, a constant apart
        after (loop [q (dec n) acc [ones]]
                (if (== q 0) acc
                    (recur (dec q) (into [(scaled (mapv (fn [u] (reduce (fn [a v] (+ a (* (turn u v) (nth (nth by-state q) v) (nth (nth acc 0) v)))) 0 (range S))) (range S)))] acc))))
        before (loop [q 1 acc [ones]]
                 (if (== q n) acc
                     (recur (inc q) (conj acc (scaled (mapv (fn [v] (reduce (fn [a u] (+ a (* (turn u v) (nth (nth by-state (dec q)) u) (nth (nth acc (dec q)) u)))) 0 (range S))) (range S)))))))]
    {:motives Ms :used used :beats beats :after after :turn turn
     :count (reduce (fn [a fs] (* a (max 1 (- (count fs) (if (> (:still manner) 0) 0 1))))) 1 beats)
     :through (mapv (fn [q] (let [ms (mapv (fn [f] (* (:weight f) (nth (nth before q) (:state f)) (nth (nth after q) (:state f)))) (nth beats q)) all (reduce + 0 ms)]
                              (vec (sort-by (fn [f] (- (:mass f))) (map (fn [f m] (assoc f :mass (/ m all))) (nth beats q) ms)))))
                    (range n))}))

(defn draw "A filling, each as often as its share: a figure a beat." [W rnd]
  (let [{:keys [beats after turn]} W]
    (loop [q 0 u 0 out []]
      (if (== q (count beats)) out
          (let [fs (nth beats q) ws (mapv (fn [f] (* (:weight f) (turn u (:state f)) (nth (nth after q) (:state f)))) fs) x (* (rnd) (reduce + 0 ws))
                f (nth fs (loop [i 0 s 0] (let [s (+ s (nth ws i))] (if (or (< x s) (== i (dec (count ws)))) i (recur (inc i) s)))))]
            (recur (inc q) (:state f) (conj out f)))))))

(defn filled
  "The result with a filling written in its lines: {… :lines :filling}. A voice's own note gives its beat to the figure, and is struck
   again after it if it goes on; held from a beat where the voice was still, it is tied to the figure."
  [r filling]
  (assoc r :filling filling
         :lines (vec (map-indexed
                      (fn [v line]
                        (reduce (fn [acc f]
                                  (if (or (== (:id f) "none") (not (== (:voice f) v))) acc
                                      (let [from (* l/BEAT (:beat f)) to (+ from l/BEAT)]
                                        (vec (mapcat (fn [n]
                                                       (let [a (:at n) b (+ a (:len n))]
                                                         (if (or (<= b from) (> a from)) [(if (and (== a to) (:tie n)) (assoc n :tie false) n)]
                                                             (vec (concat (if (< a from) [(assoc n :len (- from a))] [])
                                                                          (map-indexed (fn [i x] (assoc n :at (:at x) :len (:len x) :midi (:midi x) :fifths (:fifths x) :tie (and (== i 0) (< a from) (== (:midi x) (:midi n)) (== (:fifths x) (:fifths n))) :kind (str "motive beat-" (:beat f)))) (:notes f))
                                                                          (if (> b to) [(assoc n :at to :len (- b to) :tie false)] []))))))
                                                     acc)))))
                                line filling))
                      (:lines r)))))
