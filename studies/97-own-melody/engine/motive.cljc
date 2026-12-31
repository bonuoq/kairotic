;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 97 · motive: the voices that have no line move with a motive of the phrase itself (discussions #342, #353).
;; The last step of the ladder: chords, bass and voices stand, and are only gone between. Time in eighths, as in line.cljc.
;;
;;   a motive   four moves of the phrase, from any of its notes, one said again being one note: {:moves (steps) :shape (their signs) :from (which
;;              note) :notes}. Each shape once, in the order the phrase says them
;;   a rhythm   where in the beat a voice begins, "x-xx": as many notes as it has are taken from the beginning of a motive
;;   headless   in the rhythm "-xxx" a voice begins a sixteenth after the beat, held from before or after a rest, with a motive that has lost its first note:
;;              its three last moves. Only while another voice is on the beat
;;   a figure   one voice for one beat, from its own note to its next one: {:id "2:xxxx:1 1 -2 1" :voice :rhythm :motive :moves :kind :notes}.
;;              Its :kind is "same" shape as its motive's, "turned" upside down, or "near", with one move of four the other way; how far
;;              each move goes is free
;;   a leap     of a 4th or more: it leaves one line and goes on with another (`leaps`)
;;   a counter-  a figure of another voice on the same beat, all through the phrase in one rhythm and shape: under the motive or over it, as the
;;   motive     two are judged both ways
;;   a link     two free figures that share a beat's sixteenths, of no motive: what joins one motive to the next. Most often one voice has two eighths
;;              and the other begins a sixteenth after the beat, "-xxx" (the suspirans): held from before, or after a rest
;;   a filling  a figure for each beat, with its countermotive or alone, or none. A note held from a beat where its voice was still is not struck again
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
            ["./line.mjs" :as l]
            ["./passing.mjs" :as pass]
            ["./pulse.mjs" :as p]))

(def SIXTEENTH 0.5) (def MOVES "How many moves a motive has, however the beat is divided." 4)
(def shares "What each kind weighs where a voice can have it, and, of the same shape, the one with the same intervals. The first two are as counted; \"near\" weighs
   little, as it is nearly always possible and the others often are not: it still comes more than in Bach (README)." {:same 0.51 :turned 0.13 :near 0.03 :exact 0.57})
(def late-again "What it weighs that a voice begins after the beat twice in a row: of 514 times in the Orgelbüchlein, once." 0.02)
(def CUT "What it weighs that a voice falls silent on a note that is not of the chord. A figure that ends on one lands on the next beat: one that begins there late has then the note of the beat in place of its rest, and one that
   would say that note twice does not follow. Of the silences of a voice in the Orgelbüchlein, 1.7 in 100 come after such a note (35 preludes)." 1e-9)
(def manners
  "How often each rhythm comes, and how often a beat has nothing. \"varied\" is as counted: of a voice's moving beats, the ones that begin tied or
   after a rest with the rhythm they have after it. Bach has 1.9 dactyls (x-xx) for each anapest (xxx-), counting
   those struck on the beat: an anapest fits more often than it is wanted, so the two weigh what makes them come out so. A third of the figures of four have lost their first note, and 59 % of those are motives of their piece. \"airy\" is a proposal, not counted; \"running\" fills every sixteenth."
  {:varied {:rhythms {:xxxx 0.28 :-xxx 0.12 :x-x- 0.38 :x-xx 0.14 :xxx- 0.04 :x--x 0.04} :still 0.02 :keeps 0.2 :ends {:empty 0.12 :stuck 0.05} :says "varied, as in Bach's Orgelbüchlein"}
   :airy {:rhythms {:xxxx 0.1 :-xxx 0.05 :x-x- 0.4 :x-xx 0.24 :xxx- 0.1 :x--x 0.11} :still 0.3 :keeps 0.2 :ends {:empty 1 :stuck 0.05} :says "airy, with beats of rest"}
   :running {:rhythms {:xxxx 1} :still 0 :keeps 1 :says "all in sixteenths"}})
(defn manner-of
  "A manner for a result: the counted ones where its beats are in four; in three and six, those of pulse.cljc; and with patterns written by hand, only those, as often as they weigh."
  [r how]
  (let [name (or (:manner how) "varied") base (get manners name) own (:patterns how) n (p/per r) given (if (seq (js/Object.keys (or own {}))) own nil)
        rh (or given (if (== n 4) (:rhythms base) (get (get p/usual n) name))) sum (reduce + 0 (js/Object.values rh))]
    (assoc base :own (some? given) :rhythms (if (and (== n 4) (nil? given)) rh (into {} (map (fn [[k w]] [k (/ w sum)]) (js/Object.entries rh)))))))
;; The beat is heard as the rhythm that all the voices make together (after listening, 28 December 2026): an anapest of one voice is covered where another
;; begins on the last sixteenth, and only where none does the beat stops short. In Bach 96 % of a voice's anapests are covered (README): so what is
;; weighed is the whole beat, by a manner's :ends: :empty, that nothing begins on its last sixteenth; :stuck, that it is an anapest of all together.
(defn together
  "The rhythm that a beat's figures make with the other voices: \"xxxx\", x where any of them begins a note."
  [r q f]
  (let [struck (fn [g i] (and g (:sounds g) (aget (:struck (:sounds g)) i))) moving (if (:with f) [(:voice f) (:voice (:with f))] [(:voice f)])
        others (fn [i] (some (fn [[v line]] (and (not (.includes moving v)) (some (fn [n] (and (some? (:midi n)) (not (:tie n)) (== (:at n) (p/part r (* l/BEAT q) i)))) line))) (map-indexed vector (:lines r))))]
    (.join (mapv (fn [i] (if (or (struck f i) (struck (:with f) i) (others i)) "x" "-")) (range (p/per r))) "")))
(defn- heard-on? "Does another voice begin a note on the beat?" [r q v]
  (some (fn [[w line]] (and (not (== w v)) (some (fn [n] (and (some? (:midi n)) (not (:tie n)) (== (:at n) (* l/BEAT q)))) line))) (map-indexed vector (:lines r))))
(def goes-on "How often the same voice simply goes on; else any has it, the same one too. Bach's has it again on 0.87 of the next beats." 0.75)
(def both-go-on "The same with the countermotive beside it: a proposal, so that the two are changed over every few beats." 0.6)
(def in-voice "How often the motive is in the alto, the tenor and the bass." [0 0.31 0.46 0.23])
(def kind-words {"same" "in the shape of" "turned" "upside down," "near" "with one move turned," "free" "a free link" "figure" "a figure of the piece," "none" "nothing moves here"})
(def ^:private room "Alto, tenor and bass, in MIDI, the bass down to an organ pedal's C." [[0 127] [53 77] [46 69] [36 62]])
(def voice-words ["" "alto" "tenor" "bass"])

(defn- sign [x] (cond (> x 0) 1 (< x 0) -1 :else 0))

(defn- fused "The phrase's notes, one that is said again joined to the one before." [ns]
  (reduce (fn [out n] (if (and (seq out) (== (:step (.at out -1)) (:step n))) out (conj out n))) [] ns))

(defn moves-of "Every four moves in a row of a phrase's notes, from its beginning to its end: motives, before any is left out for being there already. A phrase
   of fewer than five different notes in a row has shorter ones." [cantus]
  (let [ns (fused cantus) n (count ns) long (js/Math.min MOVES (dec n))]
    (if (< long 2) []
        (mapv (fn [i] (let [notes (vec (.slice ns i (+ i long 1))) moves (mapv (fn [j] (- (:step (nth notes (inc j))) (:step (nth notes j)))) (range long))]
                        {:moves moves :shape (mapv sign moves) :from i :notes notes}))
              (range (- n long))))))
(defn motives "The phrase's motives, each shape once; a whole chorale says its own (chorale.cljc)." [P]
  (or (:motives P)
      (reduce (fn [ms m] (if (some (fn [x] (== (.join (:shape x) " ") (.join (:shape m) " "))) ms) ms (conj ms m))) [] (moves-of (:cantus P)))))

(defn said-most
  "The motives of a whole melody, from its phrases as line.cljc's `melody` reads them: four moves in a row within a phrase, each shape once, and one with it upside down, the way that comes more. Those
   said the most often first, each with :times, and the :phrase that says it first."
  [phrases]
  (let [all (vec (mapcat (fn [i] (mapv (fn [x] (assoc x :phrase i)) (moves-of (nth phrases i)))) (range (count phrases)))) long (reduce max 0 (map (fn [x] (count (:moves x))) all))
        said (fn [x k] (.join (mapv (fn [s] (if (== s 0) 0 (* k s))) (:shape x)) " ")) found []]
    (doseq [x (filterv (fn [x] (== (count (:moves x)) long)) all)]
      (let [had (some (fn [f] (when (or (== (said f 1) (said x 1)) (== (said f 1) (said x -1))) f)) found)]
        (cond (nil? had) (.push found (assoc x :upright 1 :times 1 :other nil))
              (== (said had 1) (said x 1)) (do (aset had "upright" (inc (:upright had))) (aset had "times" (inc (:times had))))
              :else (do (aset had "times" (inc (:times had))) (when (nil? (:other had)) (aset had "other" x))))))
    (vec (sort-by (fn [f] (- (:times f)))
                  (mapv (fn [f] (if (and (:other f) (> (- (:times f) (:upright f)) (:upright f))) (merge f {:moves (:moves (:other f)) :shape (:shape (:other f)) :from (:from (:other f)) :notes (:notes (:other f)) :phrase (:phrase (:other f))}) f)) found)))))

(defn motive "The first of them, or nil when the phrase never moves twice." [P] (nth (motives P) 0 nil))

(defn- off "How many of the moves do not go as the motive's first ones do; k -1, as they do upside down. In a late figure the first move is not the motive's." [M moves k late]
  (let [shape (:shape M) n (js/Math.min (count moves) (count shape))]
    (loop [i (if late 1 0) a 0] (if (== i n) a (recur (inc i) (if (== (sign (aget moves i)) (* k (aget shape i))) a (inc a)))))))
(defn kind-of "What moves are to the beginning of a motive: \"same\", \"turned\", \"near\" (only of four) or nil." [M moves late]
  (let [a (off M moves 1 late) b (off M moves -1 late)]
    (cond (== a 0) "same" (== b 0) "turned" (and (not late) (== (count moves) MOVES) (or (== a 1) (== b 1))) "near" :else nil)))
(defn- far "How far the moves are from the motive's own, in steps." [M moves kind late]
  (let [k (if (== kind "turned") -1 1)] (reduce + 0 (map-indexed (fn [i d] (if (or (and late (== i 0)) (>= i MOVES)) 0 (js/Math.abs (- d (* k (or (nth (:moves M) i nil) 0)))))) moves))))
(defn- of-which "The motive that moves are the nearest to: {:motive (its place in Ms) :kind :far}, or nil." [Ms moves late]
  (reduce (fn [best [i M]]
            (let [kind (kind-of M moves late) x (when kind {:motive i :kind kind :far (far M moves kind late)}) rank (fn [y] (+ (* 100 (.indexOf ["same" "turned" "near"] (:kind y))) (:far y)))]
              (if (and x (or (nil? best) (< (rank x) (rank best)))) x best)))
          nil (map-indexed vector Ms)))

(defn note-at "The note of a line that sounds at a time." [line at]   ; (asked for thousands of times: a plain loop)
  (let [k (count line)] (loop [i 0] (when (< i k) (let [n (aget line i)] (if (and (<= (.-at n) at) (> (p/ends n) at)) n (recur (inc i))))))))
(defn- pc-perfect [a b] (let [d (mod (- a b) 12)] (if (or (== d 0) (== d 7)) d -1)))
(defn- consonant? [a b] (.includes [0 3 4 5 7 8 9] (mod (- a b) 12)))

(defn- sounds-of "A figure part by part of the beat, to the note after it: {:midi :struck :chord (is it a note of the chord?)}." [ns has to unit]
  (let [out {:midi [] :struck [] :chord []}]
    (doseq [n ns j (range (js/Math.round (/ (:len n) unit)))] (.push (:midi out) (:midi n)) (.push (:struck out) (== j 0)) (.push (:chord out) (has (:step n))))
    (.push (:midi out) to) (.push (:struck out) true) (.push (:chord out) true)
    out))

;; ───────── the graces: notes that are not of the chord, come to by leap ─────────
;; A passing note and a neighbour are come to and left by step. Three others are not, and a figure may have them where it is asked for them:
;;   turn      a double neighbour: from a note of the chord a step to one side, a 3rd to the other, and back to it (C D B C)
;;   lean      an appoggiatura: a leap from a note of the chord to one that is not, and a step to one that is
;;   seventh   the same, where the note is the 7th that the chord does not have
;; They are never a beat's first note, which stays the voice's own: the chord is heard before its grace.

(def graces "Of the beats that can have it, how many have each, beside 1 that have none: so that they come out about as often as in 35 preludes of the Orgelbüchlein (tools/graces.mjs): 5.8, 6.4 and 5.4 every 100 beats."
  {:inner {:turn 0.068 :lean 0.053 :seventh 0.22} :bass {:turn 0.01 :lean 0.004 :seventh 0.012}})
(def grace-ways "Of those come to by leap, what those weigh that go on the same way, and a 7th that goes up. In Bach 20 % go on; 58 % of the 7ths go down." {:on 0.25 :up 0.15})
(def grace-amounts "By how much those shares are multiplied." {:none 0 :bach 1 :more 3})
(def grace-words {"turn" "a double neighbour" "lean" "an appoggiatura" "seventh" "a 7th by leap"})
(defn plain "A stock without the figures that have a grace." [S] (mapv (fn [fs] (filterv (fn [f] (empty? (:graces f))) fs)) S))
(defn- graces-of
  "The graces of a figure: [{:kind :at (which of its notes) :on (it goes on the same way) :up (it is left upwards)}]. steps: its notes and the one after; has: is one of the chord? root: the chord's letter."
  [steps has root]
  (let [out [] end (dec (count steps))]
    (loop [i 1]
      (if (>= i end) out
          (let [s (nth steps i) in (- s (nth steps (dec i))) to (- (nth steps (inc i)) s)]
            (cond (has s) (recur (inc i))
                  (and (== (js/Math.abs in) 1) (== (js/Math.abs to) 2)) (do (.push out {:kind "turn" :at i}) (recur (+ i 2)))
                  (> (js/Math.abs in) 1) (do (.push out {:kind (if (== (mod (- s root) 7) 6) "seventh" "lean") :at i :on (== (sign in) (sign to)) :up (> to 0)}) (recur (inc i)))
                  :else (recur (inc i))))))))
(defn- grace-led "What a figure's graces weigh beside others of their kind." [f]
  (reduce (fn [a g] (* a (if (:on g) (:on grace-ways) 1) (if (and (:up g) (== (:kind g) "seventh")) (:up grace-ways) 1))) 1 (or (:graces f) [])))
(defn- grace-of "The figure of a beat's two that has a grace, or nil." [f] (cond (seq (:graces f)) f (and (:with f) (seq (:graces (:with f)))) (:with f) :else nil))
(defn grace-says "The graces of a figure in words: \"a double neighbour round G4\"." [f name]
  (mapv (fn [g] (let [ns (:notes f) n (nth ns (:at g))] (str (get grace-words (:kind g)) (if (== (:kind g) "turn") (str " round " (name (nth ns (dec (:at g))))) (str " on " (name n)))))) (or (:graces f) [])))

(defn beat-of "What a voice's figures on a beat are judged with, in a rhythm: {:starts :lens :k :unit :to :key :has (is a step of the chord?) …}." [P r rhythm v q]
  (let [{:keys [ids lines]} r from (* l/BEAT q) lens (p/lens rhythm) begins (reduce (fn [a n] (conj a (+ (.at a -1) n))) [0] lens) chord (some (fn [c] (when (== (:id c) (nth ids q)) c)) (:chords P))]
    {:r r :v v :q q :rhythm rhythm :ids ids :chords (:chords P) :lines lines :to (+ from l/BEAT) :lens lens :k (count lens) :starts (mapv (fn [i] (p/part r from i)) begins) :unit (p/unit r)
     :key (if (:keys P) (nth (:keys P) q) (:key P)) :has (fn [s] (some? (aget (:letters chord) (mod s 7)))) :root (h/letter (nth (:tones chord) 0))}))
(defn judged
  "The notes of a figure, from its steps, if no rule is against them, or nil. y: the note it lands on. others: the voices it is judged against; those that it can not go with while they are still are added to hits."
  [B steps y hits others]
  (let [{:keys [r v ids chords lines to lens k starts unit key has]} B s-end (l/step-of (:midi y) (:fifths y)) sounding (fn [w at] (note-at (nth lines w) at))
        ns (l/sung (vec (map-indexed (fn [i s] {:at (nth starts i) :len (p/snap (* unit (nth lens i))) :step s}) steps)) ids chords key)
        all (conj ns {:at to :midi (:midi y) :fifths (:fifths y) :step s-end})]
    (when (every? (fn [i]
                    (let [a (nth all (dec i)) b (nth all i) semis (js/Math.abs (- (:midi b) (:midi a))) d (js/Math.abs (- (:step b) (:step a))) inner (< i k)]
                      (and (or (not inner) (and (>= (:midi b) (nth (nth room v) 0)) (<= (:midi b) (nth (nth room v) 1))))
                           (case d 0 (== semis 0) 1 (or (== semis 1) (== semis 2)) (not (or (== semis 6) (== semis 10) (== semis 11) (> semis 12))))
                           ;; (while it is held, the line may go on)
                           (every? (fn [at]
                                     (let [o (note-at (nth lines 4 []) at) c (note-at (nth lines 0) at)]
                                       (and (or (nil? o) (nil? (:midi o)) (not inner) (has (:step b)) (not (== (:at o) at)) (consonant? (:midi b) (:midi o)))
                                            ;; (and so may the melody, inside its quarter)
                                            (or (not inner) (not (:kind c)) (and (> (:midi c) (:midi b)) (or (has (:step b)) (not (== (:at c) at)) (consonant? (:midi b) (:midi c))))))))
                                   (if inner (mapv (fn [j] (p/part r (:at b) j)) (range 1 (nth lens i))) []))
                           (every? (fn [w]
                                     (let [o (sounding w (:at b)) before (sounding w (- (:at b) 0.25))]
                                       (or (nil? o) (nil? (:midi o))
                                           (and (or (not inner) (== w 4) (if (< w v) (< (:midi b) (:midi o)) (> (:midi b) (:midi o))))
                                                ;; (a note struck with one of the line that is not of the chord)
                                                (or (not inner) (not (:kind o)) (not (== (:at o) (:at b))) (has (l/step-of (:midi o) (:fifths o))) (consonant? (:midi b) (:midi o)))
                                                ;; (a note held late over the chord is a dissonance already: another that is not of the chord goes with it only as a consonance)
                                                (or (not inner) (not (:kind o)) (has (:step b)) (has (l/step-of (:midi o) (:fifths o))) (consonant? (:midi b) (:midi o)))
                                                (or (nil? before) (nil? (:midi before)) (== (:midi before) (:midi o)) (== (:midi a) (:midi b))
                                                    (let [p (pc-perfect (:midi a) (:midi before))] (or (== p -1) (not (== p (pc-perfect (:midi b) (:midi o))))))))
                                           ;; against an inner voice or the bass, only while that voice is still
                                           (when (and (> w 0) (< w 4)) (when-not (.includes hits w) (.push hits w)) true))))
                                   others))))
                  (range 1 (inc k)))
      ns)))

(defn- hanging? "Has voice v, as its line is, a note foreign to its chord just before beat q, that ends there?" [B]
  (let [{:keys [r v q ids chords]} B x (when (> q 0) (note-at (nth (:lines r) v) (- (* l/BEAT q) 0.01))) chord (when x (some (fn [c] (when (== (:id c) (nth ids (dec q))) c)) chords))]
    (js/Boolean (and x (some? (:midi x)) (== (p/ends x) (* l/BEAT q)) (nil? (aget (:letters chord) (h/letter (:fifths x))))))))
(defn- figure-from "A figure from its steps and its moves, the last one to the note y it lands on, or nil if a rule is against it." [B y steps moves others grace?]
  (let [{:keys [v q rhythm has root unit]} B hits [] gs (if grace? (graces-of (conj steps (l/step-of (:midi y) (:fifths y))) has root) []) ns (judged B steps y hits others) late (p/late? rhythm) lands (and late (hanging? B))]
    (when (and ns (not (and lands (== (nth moves 0) 0))) (every? (fn [g] (or (not (== (:kind g) "turn")) (and (> (js/Math.abs (- (:midi (nth ns (:at g))) (:midi (nth ns (inc (:at g)))))) 2) (== (:midi (nth ns (dec (:at g)))) (:midi (nth ns (+ (:at g) 2) y)))))) gs))
      {:graces gs :id (str v ":" rhythm ":" (.join moves " ")) :voice v :hits hits :late late :lands lands :open (not (has (.at steps -1))) :sounds (let [heard (sounds-of ns has (:midi y) unit)] (when late (aset (:struck heard) 0 false)) heard) :beat q :rhythm rhythm :moves moves :notes ns})))

(defn- figures-of
  "Every figure voice v can have on beat q in a rhythm, from any of the motives, or, with Ms nil, free: by step or by 3rd. No note is said again. :hits are the voices it can not go with while
   they are still. With grace?, those with a grace too."
  [P r Ms rhythm v q grace?]
  (let [{:keys [ids lines]} r line (nth lines v) from (* l/BEAT q) to (+ from l/BEAT) x (note-at line from) y (note-at line to) by (into {} (map (fn [c] [(:id c) c]) (:chords P))) chord (get by (nth ids q))]
    ;; (a bass that changes is there on the beat; a note that is held into the next beat, late, stays: nuance.cljc)
    (if (or (and (p/late? rhythm) (== v 3) x (== (:at x) from)) (nil? x) (nil? y) (nil? (:midi x)) (nil? (:midi y)) (:kind x) (and (:kind y) (:tie y)) (< (p/ends x) to) (nil? (aget (:letters chord) (h/letter (:fifths x)))))
      []
      (let [B (beat-of P r rhythm v q) {:keys [k has]} B late (p/late? rhythm) spare (if (and (== k 4) (not late)) 1 0)
            s0 (l/step-of (:midi x) (:fifths x)) s-end (l/step-of (:midi y) (:fifths y))
            others (filterv (fn [w] (not (== w v))) (range (count lines)))
            out []
            ;; a note that is not of the chord, after another: the second of a double neighbour, which goes back to the note before the two
            second? (fn [steps] (let [n (count steps)] (and grace? (> n 2) (not (has (nth steps (- n 1)))) (not (has (nth steps (- n 2)))))))]
        ;; (five notes in a beat or six leap a 4th at most, and past a motive's four moves go on by step)
        ;; a step at a time, leaving out what no longer resembles any motive or does not go on
        (letfn [(go [steps moves]
                  (let [here (.at steps -1)]
                    (if (== (count moves) (dec k))
                      (let [moves (conj moves (- s-end here)) of (if Ms (of-which Ms moves late) {:motive -1 :kind "free" :far 0})]
                        (when (and of (or Ms (.includes [1 2] (js/Math.abs (- s-end here)))) (or (has here) (== (js/Math.abs (- s-end here)) 1)) (or (not (second? steps)) (== s-end (.at steps -3))))
                          (when-let [f (figure-from B y steps moves others grace?)] (.push out (merge f {:id (str (if Ms "" "~") (:id f)) :motive (:motive of) :kind (:kind of) :far (:far of)})))))
                      (doseq [d (cond (and Ms (< (count moves) MOVES)) (if (> k MOVES) [-3 -2 -1 1 2 3] [-5 -4 -3 -2 -1 1 2 3 4 5]) (> k MOVES) [-1 1] :else [-2 -1 1 2])]
                        (let [s (+ here d) step? (== (js/Math.abs d) 1) to (conj moves d)]
                          (when (and (or (has here) step?                 ; a passing note is left by step
                                         (and grace? (> (count steps) 1) (has (.at steps -2)) (== (js/Math.abs (.at moves -1)) 1) (== d (* -2 (.at moves -1))) (not (has s))))   ; (the first of a double neighbour, by a 3rd)
                                     (or (not (second? steps)) (== s (.at steps -3)))
                                     (or (has s) (and (or step? (and grace? (<= k MOVES))) (or (has here) (not step?)) (not (and late (== (count moves) 0)))))   ; and come to by step, from a note of the chord that sounds; a grace, by leap
                                     (or (nil? Ms) (some (fn [M] (or (<= (off M to 1 late) spare) (<= (off M to -1 late) spare))) Ms)))
                            (go (conj steps s) to)))))))]
          (go [s0] []))
        out))))

;; ───────── a figure that leads (figure.cljc): its intervals are given, and the voices were led by it ─────────

(defn proper?
  "Is every note of some steps one of the chord, or one that goes by step between two that are? Two may pass in a row, the same way; with grace?, a double neighbour or a note come to by leap too."
  [B steps grace?]
  (let [{:keys [has rhythm k]} B late (p/late? rhythm) n (dec (count steps)) move (fn [i] (- (nth steps (inc i)) (nth steps i)))]
    (loop [i (if late 1 0)]
      (cond (>= i n) true
            (has (nth steps i)) (recur (inc i))
            (== i (if late 1 0)) false
            :else (let [in (move (dec i)) to (move i) small (== (js/Math.abs in) 1) next? (or (== (inc i) n) (has (nth steps (inc i))))]
                    (cond (and small (== (js/Math.abs to) 1) (or next? (== in to))) (recur (inc i))
                          (and grace? small (== to (* -2 in)) (< (inc i) n) (== (move (inc i)) in)) (recur (+ i 2))
                          (and grace? (<= k MOVES) (not small) (== (js/Math.abs to) 1) next? (has (nth steps (dec i)))) (recur (inc i))
                          :else false))))))
(defn leader "The figure that leads a beat, over the lines as they are, or nil if they have changed and it no longer goes." [P r q]
  (when-let [x (nth (or (:lead r) []) q nil)]
    (let [v (:voice x) line (nth (:lines r) v) from (* l/BEAT q) a (note-at line from) y (note-at line (+ from l/BEAT))]
      (when (and a y (some? (:midi a)) (some? (:midi y)) (nil? (:kind a)) (not (and (:kind y) (:tie y))) (>= (p/ends a) (+ from l/BEAT)))
        (let [B (beat-of P r (:rhythm x) v q) s0 (l/step-of (:midi a) (:fifths a)) steps (reduce (fn [out d] (conj out (+ (.at out -1) d))) [s0] (:moves x))]
          (when (and (== (.at steps -1) (l/step-of (:midi y) (:fifths y))) ((:has B) s0) (proper? B steps true))
            (when-let [f (figure-from B y (.slice steps 0 -1) (:moves x) (filterv (fn [w] (not (== w v))) (range (count (:lines r)))) true)]
              (assoc f :motive (:figure x) :kind "figure" :far 0))))))))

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

;; ───────── two voices at once: the motive and its countermotive ─────────
;; Motivic convolution, as an allegory: each beat of the line sets off a response, here of two figures that sound together. A
;; countermotive is a rhythm and a shape, from the beginning of a motive of the phrase or of one upside down; how far each move goes is free, as in a figure.

(defn- together?
  "Can figure f and figure g of another voice sound at once? Whichever is over the other: they are judged as they would be changed over too."
  [f g]
  (let [[hi lo] (if (< (:voice f) (:voice g)) [f g] [g f]) a (:sounds hi) b (:sounds lo) x (:midi a) y (:midi b) sa (:struck a) sb (:struck b) ca (:chord a) cb (:chord b) n (dec (count x))]
    (loop [i 1]
      (if (> i n) true
          (let [p (aget x i) q (aget y i) sp (aget sa i) sq (aget sb i) d (mod (- p q) 12) p0 (aget x (dec i)) q0 (aget y (dec i))]
            (cond (and (< i n) (<= p q)) false                                  ; crossing
                  ;; clash: a note struck against one that is not of the chord, or both struck and one of them not
                  (and (< i n) (or (and sp (not (aget cb i))) (and sq (not (aget ca i))) (and sp sq (or (not (aget ca i)) (not (aget cb i))))) (not (consonant? p q))) false
                  ;; perfect: no two 5ths or octaves in a row, nor 4ths, which are 5ths when the voices are changed over
                  (and sp sq (not (== p p0)) (not (== q q0)) (or (== d 0) (== d 5) (== d 7)) (== d (mod (- p0 q0) 12))) false
                  :else (recur (inc i))))))))
(def linking "The rhythms of a link, two that fill the four sixteenths between them and neither has them all, and how often each two come. Counted in the 486 beats of the Orgelbüchlein
   that are shared so: in 84 % the second sixteenth is of a voice that begins there, with two eighths in the other most often, and in 16 % of an anapest; those weigh less, as they fit more often."
  {"-xxx x-x-" 0.73 "-xxx x-xx" 0.12 "-xxx x--x" 0.06 "x-xx xxx-" 0.07 "x--x xxx-" 0.02})
(defn- links-in
  "The rhythms of the links there can be: those counted in four; in three and six, or with patterns written by hand, any two that fill the beat between them, all as often."
  [r own] (if (and (== (p/per r) 4) (nil? own)) linking (into {} (map (fn [ab] [(.join (.sort ab) " ") 1]) (p/shared (or own (p/ids r)))))))
(defn- linkers "The patterns that links use, those that begin late first." [r]
  (let [all (vec (mapcat (fn [k] (.split k " ")) (js/Object.keys (into (links-in r nil) (links-in r (p/ids r)))))) used (filterv (fn [x] (.includes all x)) (p/ids r))]
    (.concat (filterv p/late? used) (filterv (fn [x] (not (p/late? x))) used))))
(defn- rhythms-for "The rhythms that motives can have: a short one can not lose its first note." [Ms r] (filterv (fn [rh] (or (not (p/late? rh)) (every? (fn [M] (== (count (:shape M)) MOVES)) Ms))) (p/ids r)))
(defn- linked-as [f g] (.join (.sort [(:rhythm f) (:rhythm g)]) " "))
(defn- may-with? "Is the figure right against every voice but w, which moves with it?" [f w] (every? (fn [h] (== h w)) (:hits f)))
(defn- pair? [f g] (and (not (== (:voice f) (:voice g))) (may-with? f (:voice g)) (may-with? g (:voice f)) (together? f g)))
(defn- shape-id [f] (str (:rhythm f) " " (.join (mapv sign (.slice (:moves f) (if (:late f) 1 0) MOVES)) " ")))

;; ───────── the leaps: a line that is left, and taken up ─────────
;; A single line of Bach's says two or more: a leap leaves one, which stays in the ear, and goes on with another that was there before (Kurth's apparent
;; voices, 1917, ch. VIII; Davis 2011). So a leap here is asked what it goes on with, and a figure how it lands on the voice's next note.

(def LEAP "From how many steps a move leaves its line: a 4th, as in Davis." 3)
(def landing "What it weighs that a figure lands on the next beat by step, by 3rd or by a leap: in the alto and the tenor, and in the bass."
  {:inner [1 0.2 0.2] :bass [1 0.7 1.6]})
(def leaping "What a leap weighs that takes up a line by step or leaves one that then goes on by step (\"line\"), that turns back by step (\"back\"), that only comes to a
   note it had before (\"same\"), or none of these (\"loose\")."
  {:inner {:line 1 :back 1.3 :same 0.4 :loose 0.3} :bass {:line 1 :back 0.8 :same 0.08 :loose 0.3}})
(def EASE "How far a rhythm keeps its share where all its figures leap badly: 1, wholly; 0, it loses what they do." 0.5)
(defn leaps
  "The leaps of a figure, each with what it goes on with, among the voice's own notes two beats before and after: [{:at (which move) :how \"line\" | \"back\" | \"same\" | \"loose\"
   :with (the note it takes up, or that goes on with the one it leaves)}]. A voice that has a rest on the next beat has not landed."
  [r f]
  (let [line (nth (:lines r) (:voice f)) from (* l/BEAT (:beat f)) to (+ from l/BEAT) step (fn [n] (l/step-of (:midi n) (:fifths n))) heard (fn [lo hi] (filterv (fn [n] (and (some? (:midi n)) (< (:at n) hi) (> (p/ends n) lo))) line))
        past (filterv (fn [n] (< (:at n) from)) (heard (- from (* 2 l/BEAT)) from)) next (heard to (+ to (* 2 l/BEAT)))
        ns (vec (concat past (:notes f) next)) n0 (count past) out []]
    (doseq [k (range (count (:moves f)))]
      (let [i (+ n0 k 1) d (nth (:moves f) k)]
        (when (and (>= (js/Math.abs d) LEAP) (not (== (js/Math.abs d) 7)) (< i (count ns)) (or (< k (dec (count (:moves f)))) (<= (:at (nth ns i)) to)))
          (let [x (step (nth ns (dec i))) y (step (nth ns i)) mid (/ (+ x y) 2) there (fn [n] (if (> d 0) (> (step n) mid) (< (step n) mid)))
                had (loop [j (- i 2)] (cond (< j 0) nil (there (nth ns j)) (nth ns j) :else (recur (dec j))))
                then (loop [j (inc i)] (cond (>= j (count ns)) nil (not (there (nth ns j))) (nth ns j) :else (recur (inc j))))
                after (nth ns (inc i) nil) near (fn [n s] (and n (== (js/Math.abs (- (step n) s)) 1)))
                how (cond (near had y) "line" (near then x) "line"
                          (and (near after y) (== (sign (- (step after) y)) (- (sign d)))) "back"
                          (and had (== (step had) y)) "same" :else "loose")]
            (.push out {:at k :how how :with (cond (near had y) had (near then x) then (== how "back") after (== how "same") had :else nil)})))))
    out))
(defn place-of "Where a note begins, as a whole number: in twelfths of an eighth." [n] (js/Math.round (* 12 (:at n))))
(defn placed "The result with where each note begins in its :kind, \"at-voice-place\", so that a score can be asked for it." [r]
  (assoc r :lines (vec (map-indexed (fn [v line] (mapv (fn [n] (assoc n :kind (str (if (:kind n) (str (:kind n) " ") "") "at-" v "-" (place-of n)))) line)) (:lines r)))))
(defn- led "A figure with its leaps, and what they and its landing weigh together." [r f]
  (let [part (if (== (:voice f) 3) :bass :inner) ls (leaps r f) end (js/Math.abs (.at (:moves f) -1))]
    (assoc f :leaps ls :led (reduce (fn [a x] (* a (get (get leaping part) (:how x)))) (nth (get landing part) (cond (<= end 1) 0 (== end 2) 1 :else 2)) ls))))

(defn- with-leader "A beat's figures with their leaps, and the one that leads first, in the place of the same one of a motive." [f r figs]
  (mapv (fn [x] (led r x)) (if f (into [f] (filterv (fn [x] (not (== (:id x) (:id f)))) figs)) figs)))
(defn stock
  "Every figure of every beat, from all the motives in all the rhythms, and the free ones: what `world` and `counters` choose from. A beat where the line runs in sixteenths,
   and those of the last chord, have none. from, to: only these beats, the others empty, so that a long piece can be asked for in parts. grace?: those with a grace too."
  [P r from to grace?]
  (let [Ms (motives P) free (linkers r) end (- (:T P) (:last P)) ran (filterv (fn [n] (and (:kind n) (.startsWith (:kind n) "line") (<= (:len n) SIXTEENTH))) (vec (mapcat identity (:lines r))))]
    (mapv (fn [q] (if (or (empty? Ms) (and (some? from) (or (< q from) (>= q to))) (not (:voices (:setting r))) (>= q end) (some (fn [n] (== (js/Math.floor (/ (:at n) l/BEAT)) q)) ran)) []
                      (with-leader (leader P r q) r (mapcat (fn [v] (.concat (vec (mapcat (fn [rh] (figures-of P r Ms rh v q grace?)) (rhythms-for Ms r))) (vec (mapcat (fn [rh] (figures-of P r nil rh v q grace?)) free)))) [1 2 3]))))
          (range (:T P)))))

(defn- fit "The figures as figures of the motives that are used: each with its motive and its kind; the others are left out." [Ms used all]
  (let [figs (filterv (fn [f] (not (.includes ["free" "figure"] (:kind f)))) all) mine (mapv (fn [i] (nth Ms i)) used)]
    (if (== (count used) (count Ms)) figs
        (vec (keep (fn [f] (when-let [of (of-which mine (:moves f) (:late f))] (assoc f :motive (nth used (:motive of)) :kind (:kind of) :far (:far of)))) figs)))))

(def answered "Counted in the Orgelbüchlein: of the beats, those on which two voices or more move (the median); and of two that do, how often they have the same rhythm, and
   how often between them something begins on every sixteenth, and the rhythms the voices of a pair have, those that begin tied with the rhythm they have after it." {:beats 0.85 :same 0.2 :full 0.8 :rhythms {:xxxx 0.19 :-xxx 0.1 :x-x- 0.44 :x-xx 0.12 :xxx- 0.07 :x--x 0.08}})
(def links "Of the beats with two voices, how many are free links: figures of no motive, by step or by 3rd, that share the four sixteenths. In Bach 44 % of the moving voices have none of
   the four commonest motives of their piece, and 24 % none of the eight; no more where the chord stays than where it changes. This is between the two." 0.34)
(def again-the-same "What it weighs that every voice says on the next beat the same rhythm and shape again. In Bach 3 % of the beats do." 0.1)
(defn- rhythm-with "What a motive's rhythm weighs beside the countermotive's." [a b]
  (let [full? (every? (fn [i] (or (== (.charAt a i) "x") (== (.charAt b i) "x"))) (range (count a)))]
    (* (if (== a b) (:same answered) (- 1 (:same answered))) (if full? (:full answered) (- 1 (:full answered))))))

(defn counters
  "The countermotives there could be, each with the beats on which it can go under a figure of the motives and over one: [{:id \"x-x- 1 -1\" :rhythm :shape
   :motive (whose beginning it is) :turned :under :over :of (beats that move)}]. First those that go both ways the most often, each rhythm as often as it comes."
  [P S how r]
  (let [Ms (motives P) used (or (:motives how) (vec (range (count Ms)))) manner (manner-of r how) counted (and (== (p/per r) 4) (not (:own manner))) found {}
        beats (filterv (fn [fs] (seq fs)) (plain S))]
    (doseq [[m M] (map-indexed vector Ms) rh (filterv (fn [x] (or (not (:own manner)) (get (:rhythms manner) x))) (rhythms-for Ms r)) k [1 -1]]
      (let [shape (mapv (fn [s] (if (== s 0) 0 (* k s))) (.slice (:shape M) (if (p/late? rh) 1 0) (count (p/lens rh)))) id (str rh " " (.join shape " "))]
        (when (and (some (fn [s] (not (== s 0))) shape) (nil? (aget found id))) (aset found id {:id id :rhythm rh :shape shape :motive m :turned (== k -1) :under 0 :over 0 :of (count beats)}))))
    (doseq [fs beats]
      (let [by {} mine (filterv (fn [f] (get (:rhythms manner) (:rhythm f))) (fit Ms used fs))]
        (doseq [g fs] (let [id (shape-id g)] (when (and (aget found id) (not (.includes ["free" "figure"] (:kind g)))) (.push (or (aget by id) (aset by id [])) g))))
        (doseq [[id gs] (js/Object.entries by)]
          (let [c (aget found id) goes (fn [under] (some (fn [g] (some (fn [f] (and (== under (< (:voice f) (:voice g))) (not (and (:late f) (:late g))) (pair? f g))) mine)) gs))]
            (when (goes true) (aset c "under" (inc (:under c)))) (when (goes false) (aset c "over" (inc (:over c))))))))
    (let [worth (fn [c] (* (min (:under c) (:over c)) (js/Math.sqrt (if counted (get (:rhythms answered) (:rhythm c)) (or (get (:rhythms manner) (:rhythm c)) 0.01)))))]
      (vec (sort-by (fn [c] (- (worth c))) (filterv (fn [c] (> (+ (:under c) (:over c)) 0)) (js/Object.values found)))))))

(def SAME "What it weighs that a voice says on the next beat the same rhythm and shape from the same note: heard as a motive that is stuck." 0.05)
(def HOME "What it weighs that a figure brings its voice back to the note it left, on the next beat, where that is asked." 0.15)
(defn- home? [f] (and (> (count (:moves f)) 0) (== (reduce + 0 (:moves f)) 0)))
(defn held "A stock without what a voice was asked not to do: asks {beat {voice \"holds\" | \"moves\" | a figure's id}}." [S asks]
  (mapv (fn [fs q] (let [a (aget (or asks {}) q)] (if a (filterv (fn [f] (not (== (aget a (:voice f)) "holds"))) fs) fs))) S (range (count S))))
(defn own-id "A figure's own id, without that of the one it moves with." [f] (nth (.split (:id f) "+") 0))
(defn- musts "The figures of a beat in which every voice that is asked to does what it is asked, or nil: nothing is asked, or none has it all." [figs a]
  (let [want (filterv (fn [[v x]] (not (== x "holds"))) (js/Object.entries (or a {})))
        does (fn [f [v x]] (let [g (cond (== (str (:voice f)) v) f (and (:with f) (== (str (:voice (:with f))) v)) (:with f) :else nil)] (and g (or (== x "moves") (== (own-id g) x)))))]
    (when (seq want) (let [out (filterv (fn [f] (every? (fn [w] (does f w)) want)) figs)] (when (seq out) out)))))
(defn world
  "Every filling of a phrase that has its voices (prelude.cljc's result r). pins {beat, a figure's id, two joined by + or \"none\"}. how {:manner (of manners, or
   \"varied\") :motives (the places in (motives P) of those that are used, or all) :counter (a countermotive's id, or nil for one voice at a time) :side (\"under\"
   or \"over\" the motive, or nil for both) :lines (false: leaps and landings are not asked what they go on with) :together (false: what a beat's voices make together is not weighed) :graces (how many: \"none\", \"bach\" or \"more\"; with a stock that has them) :links (how many of the pairs are free links; `links`, if it does not say) :home (true: a voice comes back to its note less often) :same (false: a motive said twice running from the same note weighs what any other does) :passing (the chords that pass inside a beat: \"none\", \"bach\" or \"more\"; if it does not say, those the figures make by themselves) :stock (this phrase's, if it is already there) :asks (what a voice is asked on a beat, `held`)}. {:motives :beats [[figures], \"none\" the last] :count
   :through [[{… :mass}] a beat, the likeliest first]}. A figure with a countermotive has it in :with. One that is fixed stays whatever is asked for."
  [P r pins how]
  (let [asks (or (:asks how) {}) home (when (:home how) (if (== (:home how) true) HOME (:home how))) Ms (motives P) pins (or pins {}) used (or (:motives how) (vec (range (count Ms)))) manner (manner-of r how) names (rhythms-for Ms r) linking (links-in r (when (:own manner) (filterv (fn [x] (get (:rhythms manner) x)) (p/ids r)))) parts (range (p/per r)) stuck (str (.repeat "x" (dec (p/per r))) "-") counter (:counter how) side (:side how) linked (or (:links how) (if (== (:links how) 0) 0 links))
        amount (or (:graces how) "none") with-graces (> (get grace-amounts amount) 0) all-of (or (:stock how) (stock P r nil nil with-graces)) S (held (if with-graces all-of (plain all-of)) asks)
        led (fn [f] (* (grace-led f) (if (== (:lines how) false) 1 (:led f))))
        none (fn [q w] {:id "none" :voice 0 :beat q :kind "none" :moves [] :notes [] :weight w :told {:voice 0 :says ""}})
        ;; what the next beat hears of a figure: the voice that has the motive, its rhythm, the voice of the countermotive or 0, and all they say
        told (fn [f g] (let [free (== (:kind f) "free")] {:voice (:voice f) :rhythm (:rhythm f) :with (if g (:voice g) 0) :late (cond (:late f) (:voice f) (and g (:late g)) (:voice g) :else 0) :free free :says (str (:voice f) " " (shape-id f) (if g (str " + " (:voice g) " " (shape-id g)) ""))}))
        joined (fn [f g weight] (assoc f :id (str (:id f) "+" (:id g)) :with g :weight weight :told (told f g)))
        ;; every voice and rhythm has its share, whatever number of figures it has
        shared (fn [figs] (let [mine (mapv (fn [i] (nth Ms i)) used)]
                            (vec (mapcat (fn [v] (mapcat (fn [rh] (let [fs (filterv (fn [f] (and (== (:voice f) v) (== (:rhythm f) rh))) figs)]
                                                                    (if (empty? fs) []
                                                                        (let [ws (weighed mine (mapv (fn [f] (assoc f :motive (.indexOf used (:motive f)))) fs)) all (reduce + 0 (map (fn [f] (* (led f) (:weight f))) ws))]
                                                                          (mapv (fn [f] (assoc f :motive (nth used (:motive f)) :told (told f nil) :weight (/ (* (nth in-voice v) (get (:rhythms manner) rh) (led f) (:weight f)) (js/Math.pow all EASE)))) ws)))))
                                                         (filterv (fn [x] (get (:rhythms manner) x)) names))) [1 2 3]))))
        pairs-of (fn [figs gs]
                   (let [quiet (fn [g] (* (led g) (js/Math.pow 2 (- (reduce + 0 (map (fn [d] (max 0 (dec (js/Math.abs d)))) (:moves g))))))) sums [0 0 0 0] out []]
                     (doseq [g gs] (aset sums (:voice g) (+ (nth sums (:voice g)) (quiet g))))
                     (doseq [f (shared figs) g gs]
                       (when (and (or (nil? side) (== (== side "under") (< (:voice f) (:voice g)))) (not (and (:late f) (:late g))) (pair? f g))
                         (let [x (:midi (:sounds f)) y (:midi (:sounds g)) sweet (count (filterv (fn [i] (.includes [3 4 8 9] (mod (js/Math.abs (- (aget x i) (aget y i))) 12))) parts))]
                           (.push out (joined f g (* (:weight f) (rhythm-with (:rhythm f) (:rhythm g)) (nth in-voice (:voice g)) (/ (quiet g) (nth sums (:voice g))) (inc sweet)))))))
                     out))
    links-of (fn [all]
                   (let [free (filterv (fn [f] (== (:kind f) "free")) all) quiet (fn [g] (* (led g) (js/Math.pow 2 (- (reduce + 0 (map (fn [d] (dec (js/Math.abs d))) (:moves g))))))) out [] sums {}]
                     (doseq [f free g free]
                       (when (and (< (:voice f) (:voice g)) (get linking (linked-as f g)) (every? (fn [i] (or (aget (:struck (:sounds f)) i) (aget (:struck (:sounds g)) i))) parts) (pair? f g))
                         (let [x (:midi (:sounds f)) y (:midi (:sounds g)) sweet (count (filterv (fn [i] (.includes [3 4 8 9] (mod (- (aget x i) (aget y i)) 12))) parts))]
                           (.push out (joined f g (* (nth in-voice (:voice f)) (nth in-voice (:voice g)) (quiet f) (quiet g) (inc sweet)))))))
                     ;; each two rhythms have their share, whatever number of figures they have
                     (doseq [x out] (let [k (linked-as x (:with x))] (aset sums k (+ (or (aget sums k) 0) (:weight x)))))
                     (mapv (fn [x] (let [k (linked-as x (:with x))] (assoc x :weight (/ (* (get linking k) (:weight x)) (aget sums k))))) out)))
        total (fn [xs] (reduce (fn [a x] (+ a (:weight x))) 0 xs)) scaled-to (fn [xs t] (let [s (total xs)] (mapv (fn [x] (assoc x :weight (/ (* t (:weight x)) s))) xs)))
        heard-together (fn [q figs]
                         (let [ends (or (:ends manner) {}) weighs (fn [f] (let [t (together r q f)] (cond (== t stuck) (or (:stuck ends) 1) (and counter (.endsWith t "-")) (or (:empty ends) 1) :else 1)))]   ; (a voice that moves alone may rest there)
                           (if (and (seq figs) (not (== (:together how) false))) (scaled-to (mapv (fn [f] (assoc f :weight (* (weighs f) (:weight f)))) figs) 1) figs)))
        ;; a beat with a figure that leads has it, alone or with any other that goes with it: the countermotive first
        led-by (fn [q x all]
                 (let [quiet (fn [g] (* (led g) (js/Math.pow 2 (- (reduce + 0 (map (fn [d] (max 0 (dec (js/Math.abs d)))) (:moves g))))))) a (:midi (:sounds x))
                       ;; (one that is a motive's and free too, once)
                       had (js/Set.) all (filterv (fn [g] (when-not (.has had (:id g)) (.add had (:id g)) true)) all)
                       two (if (not counter) []
                               (vec (keep (fn [g] (when (and (not (== (:voice g) (:voice x))) (get (:rhythms manner) (:rhythm g)) (not (and (:late x) (:late g))) (pair? x g))
                                                    (let [b (:midi (:sounds g)) sweet (count (filterv (fn [i] (.includes [3 4 8 9] (mod (js/Math.abs (- (aget a i) (aget b i))) 12))) parts))]
                                                      (joined x g (* (nth in-voice (:voice g)) (quiet g) (inc sweet) (if (== (shape-id g) counter) 3 1))))))
                                          all)))
                       ;; (each rhythm has its share, whatever number of figures it has)
                       sums (reduce (fn [acc y] (let [k (:rhythm (:with y))] (aset acc k (+ (or (aget acc k) 0) (:weight y))) acc)) {} two)
                       two (mapv (fn [y] (let [k (:rhythm (:with y))] (assoc y :weight (/ (* (rhythm-with (:rhythm x) k) (get (:rhythms manner) k) (:weight y)) (aget sums k))))) two)
                       one (if (and (empty? (:hits x)) (not (and (:late x) (not (heard-on? r q (:voice x)))))) [(assoc x :weight 1 :told (told x nil))] [])]
                   (heard-together q (cond (empty? two) one (empty? one) (scaled-to two 1) :else (.concat (scaled-to two (:beats answered)) (scaled-to one (- 1 (:beats answered))))))))
        pinned (fn [q pin] (if (== pin "none") (none q 1)
                               (let [[a b] (.split pin "+") get-it (fn [id] (some (fn [f] (when (== (:id f) id) f)) (nth all-of q))) f (get-it a) g (when b (get-it b))]
                                 (cond (and f g (pair? f g)) (joined f g 1)
                                       (and f (not b) (empty? (:hits f))) (assoc f :weight 1 :told (told f nil))))))
        ;; figures asked for by their ids that no filling has (a free link alone): by themselves, if no rule is against them
        by-hand (fn [q] (let [ids (filterv (fn [x] (not (.includes ["holds" "moves"] x))) (js/Object.values (or (aget asks q) {})))]
                          (when (and (seq ids) (< (count ids) 3)) (when-let [f (pinned q (.join ids "+"))] [f]))))
        options (fn [q all]
                            (let [figs (if (seq used) (fit Ms used all) []) one (shared (filterv (fn [f] (and (empty? (:hits f)) (not (:late f)))) figs))
                                  of-motives (if counter (pairs-of figs (filterv (fn [g] (and (== (shape-id g) counter) (not (.includes ["free" "figure"] (:kind g))))) all)) []) free (if (and counter (> linked 0)) (links-of all) [])
                                  two (cond (empty? free) of-motives (empty? of-motives) free :else (.concat (scaled-to of-motives (- 1 linked)) (scaled-to free linked)))
                                  figs (cond (empty? two) (if (seq one) (scaled-to one 1) []) (empty? one) (scaled-to two 1) :else (.concat (scaled-to two (:beats answered)) (scaled-to one (- 1 (:beats answered)))))
                                  figs (heard-together q figs)]
                              figs))
        ;; those that have a grace come beside the others, each kind with its share, so that the motives and the links keep theirs,
        ;; or less where the best there is leaps badly
        graced (fn [figs all]
                 (let [by {} times (get grace-amounts amount)]
                   (doseq [f figs] (when-let [g (grace-of f)] (let [k (str (if (== (:voice g) 3) "bass" "inner") " " (:kind (nth (:graces g) 0)))] (.push (or (aget by k) (aset by k [])) f))))
                   (vec (mapcat (fn [[k fs]] (let [[part kind] (.split k " ")] (scaled-to fs (* all times (get (get graces part) kind) (apply max (mapv (fn [f] (min 1 (led (grace-of f)))) fs)))))) (js/Object.entries by)))))
        beats (mapv (fn [q]
                      (let [pin (aget pins q) fixed (when pin (pinned q pin))]
                        (if fixed [fixed]
                            (let [plain-ones (options q (if with-graces (filterv (fn [f] (empty? (:graces f))) (nth S q)) (nth S q)))
                                  x (some (fn [f] (when (== (:kind f) "figure") f)) (nth all-of q)) lead (if x (led-by q x (nth S q)) [])
                                  figs (if with-graces (.concat plain-ones (graced (options q (nth S q)) (if (seq plain-ones) 1 0.0001))) plain-ones) s (if (seq lead) 1e-6 (:still manner))
                                  ;; (the others can still be asked for)
                                  figs (if (seq lead) (.concat lead (if (seq figs) (scaled-to figs 1e-6) [])) figs)
                                  ;; (what the voices say together inside the beat: passing.cljc)
                                  weighs (pass/weigher P r q (:passing how) (:passes how)) figs (if weighs (mapv (fn [f] (assoc f :weight (* (weighs f) (:weight f)))) figs) figs)
                                  figs (if home (mapv (fn [f] (assoc f :weight (* (if (home? f) home 1) (if (and (:with f) (home? (:with f))) home 1) (:weight f)))) figs) figs)]
                              ;; (a voice that is asked to move, or to have a figure, does, where a filling has it)
                              (if-let [must (or (musts figs (aget asks q)) (by-hand q))] (scaled-to must 1)
                              (.concat figs [(none q (if (seq figs) (max (if (seq lead) 1e-6 0.0001) (/ s (- 1 s))) 1))]))))))
                    (range (:T P)))
        ;; from one beat to the next: does the voice go on, and the rhythm? So often the same again, and else any, as often as it comes:
        ;; each keeps so its share in the whole. The countermotive stays in its voice too, or the two are changed over
        ;; A link leaves the next beat free. What says all the same again weighs little
        keeps (:keeps manner) again (fn [much a b share] (+ (- 1 much) (if (== a b) (/ much (share b)) 0)))
        ;; the voices whose note is the same on beat q and on the next
        stands (mapv (fn [q] (mapv (fn [v] (let [a (note-at (nth (:lines r) v) (* l/BEAT q)) b (note-at (nth (:lines r) v) (* l/BEAT (inc q)))] (js/Boolean (and a b (some? (:midi a)) (== (:midi a) (:midi b)))))) [0 1 2 3])) (range (count beats)))
        ;; what a figure says without its last move, which goes to the next beat's note (once a group: there are thousands of pairs)
        bare (fn [t] (filterv (fn [s] (not (== s ""))) (mapv (fn [s] (.slice s 0 (.lastIndexOf s " "))) (.split (:says t) " + "))))
        stuck-at (fn [q x y] (if (== (:same how) false) 1 (let [now (.-bare x) then (.-bare y)] (if (.some now (fn [s] (and (.includes then s) (aget (aget stands q) (js/Number (aget s 0)))))) SAME 1))))
        ;; the voices of a figure that end on a note foreign to the chord, which the next beat has to answer
        open-in (fn [f] (.join (mapv (fn [g] (:voice g)) (filterv (fn [g] (and g (:open g))) [f (:with f)])) ""))
        again-in (fn [f] (.join (mapv (fn [g] (:voice g)) (filterv (fn [g] (and g (:late g) (== (nth (:moves g) 0) 0))) [f (:with f)])) ""))
        cut-at (fn [x y] (if (or (== (.-again y) "") (== (.-open x) "")) 1 (if (some (fn [v] (.includes (.-open x) v)) (.split (.-again y) "")) CUT 1)))
        turn (fn [x y] (if (or (== (.-voice x) 0) (== (.-voice y) 0)) 1
                           (* (if (== (.-says x) (.-says y)) again-the-same 1) (if (and (> (.-late x) 0) (== (.-late x) (.-late y))) late-again 1)
                              (if (or (.-free x) (.-free y)) 0.6                    ; (as much as the others come to, so that links keep their share)
                                  (let [v (.-voice x) w (.-with x) v2 (.-voice y) w2 (.-with y)]
                                    (* (again (if (and (> w 0) (> w2 0)) both-go-on goes-on) v v2 (fn [v] (nth in-voice v))) (again keeps (.-rhythm x) (.-rhythm y) (fn [rh] (or (get (:rhythms manner) rh) 1)))
                                       (cond (or (== w 0) (== w2 0)) 1 (== v v2) (if (== w w2) 1.7 0.3) (== v2 w) (if (== w2 v) 3 0.3) :else 0.5)))))))
        ;; the figures of a beat that say the same to the next one, together: {:told :weight :figures}
        groups (mapv (fn [fs] (let [by (js/Map.)] (doseq [f fs] (let [o (open-in f) again (again-in f) k (.join [(:says (:told f)) o again] "|") g (.get by k)] (if g (do (aset g "weight" (+ (:weight g) (:weight f))) (.push (:figures g) f)) (.set by k {:told (:told f) :bare (bare (:told f)) :open o :again again :weight (:weight f) :figures [f]})))) (vec (.values by)))) beats)
        n (count beats) scaled (fn [xs] (let [s (reduce + 0 xs)] (mapv (fn [x] (/ x s)) xs))) ones (fn [gs] (mapv (fn [_] 1) gs))
        facing (mapv (fn [q] (let [then (nth groups (inc q))] (.map (nth groups q) (fn [a] (let [x (:told a)] (.map then (fn [b] (* (cut-at a b) (stuck-at q a b) (turn x (.-told b)))))))))) (range (dec n)))
        sum-over (fn [k f] (loop [i 0 s 0] (if (== i k) s (recur (inc i) (+ s (f i))))))
        ;; what comes after each group of a beat, and what comes before, a constant apart
        after (loop [q (- n 2) acc [(ones (nth groups (dec n)))]]
                (if (< q 0) acc
                    (let [next (nth groups (inc q)) then (nth acc 0) k (count next)]
                      (recur (dec q) (into [(scaled (mapv (fn [row] (sum-over k (fn [i] (* (aget row i) (:weight (aget next i)) (aget then i))))) (nth facing q)))] acc)))))
        before (loop [q 1 acc [(ones (nth groups 0))]]
                 (if (== q n) acc
                     (let [past (nth groups (dec q)) then (nth acc (dec q)) rows (nth facing (dec q)) k (count past)]
                       (recur (inc q) (conj acc (scaled (mapv (fn [j] (sum-over k (fn [i] (* (aget (aget rows i) j) (:weight (aget past i)) (aget then i))))) (range (count (nth groups q))))))))))]
    {:motives Ms :used used :beats beats :groups groups :facing facing :after after
     :count (reduce (fn [a fs] (* a (max 1 (- (count fs) (if (> (:still manner) 0) 0 1))))) 1 beats)
     :through (mapv (fn [q] (let [xs (vec (mapcat (fn [g a b] (mapv (fn [f] (assoc f :mass (* (:weight f) a b))) (:figures g))) (nth groups q) (nth before q) (nth after q))) all (reduce (fn [a x] (+ a (:mass x))) 0 xs)]
                              (vec (sort-by (fn [f] (- (:mass f))) (mapv (fn [x] (assoc x :mass (/ (:mass x) all))) xs)))))
                    (range n))}))

(defn draw "A filling, each as often as its share: a figure a beat." [W rnd]
  (let [{:keys [groups after facing]} W
        pick (fn [xs weights] (let [x (* (rnd) (reduce + 0 weights))] (loop [i 0 s 0] (let [s (+ s (nth weights i))] (if (or (< x s) (== i (dec (count xs)))) i (recur (inc i) s))))))]
    (loop [q 0 was nil out []]
      (if (== q (count groups)) out
          (let [gs (nth groups q) i (pick gs (vec (map-indexed (fn [i g] (* (:weight g) (if (nil? was) 1 (aget (aget (nth facing (dec q)) was) i)) (nth (nth after q) i))) gs))) fs (:figures (nth gs i))]
            (recur (inc q) i (conj out (nth fs (pick fs (mapv (fn [f] (:weight f)) fs))))))))))

(defn filled
  "The result with a filling written in its lines: {… :lines :filling}. A voice's own note gives its beat to the figure, and is struck
   again after it if it goes on; held from a beat where the voice was still, it is tied to the figure. A figure that comes in late has a rest there, if it is not tied; but where
   the voice's figure of the beat before ends on a note foreign to the chord, it lands first."
  [r filling]
  (let [lands (fn [f] (some (fn [x] (and x (== (:beat x) (dec (:beat f))) (some (fn [g] (and g (== (:voice g) (:voice f)) (:open g))) [x (:with x)]))) filling))]
  (assoc r :filling filling
         :lines (vec (map-indexed
                      (fn [v line]
                        (reduce (fn [acc [f part]]
                                  (if (or (== (:id f) "none") (not (== (:voice f) v))) acc
                                      (let [from (* l/BEAT (:beat f)) to (+ from l/BEAT)]
                                        (vec (mapcat (fn [n]
                                                       (let [a (:at n) b (p/ends n)]
                                                         (if (or (<= b from) (> a from)) [(if (and (== a to) (:tie n)) (assoc n :tie false) n)]
                                                             (vec (concat (if (< a from) [(assoc n :len (p/snap (- from a)))] [])
                                                                          (map-indexed (fn [i x] (assoc n :at (:at x) :len (:len x) :midi (if (and (:late f) (== i 0) (== a from) (not (or (:lands f) (lands f)))) nil (:midi x)) :fifths (:fifths x) :tie (and (== i 0) (< a from) (== (:midi x) (:midi n)) (== (:fifths x) (:fifths n))) :kind (str part " beat-" (:beat f)))) (:notes f))
                                                                          (if (> b to) [(assoc n :at to :len (p/snap (- b to)) :tie false)] []))))))
                                                     acc)))))
                                line (vec (mapcat (fn [f] (if (:with f) [[f "motive"] [(:with f) "motive counter"]] [[f "motive"]])) filling))))
                      (:lines r))))))
