;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 97 · nuance: an inner voice that is late to its note, so that the chord says something the plan did not (discussions #342, #353).
;; It comes after the voices and before the motives. Time in eighths, as in line.cljc.
;;
;; What stands and what flows (Llorenç Prats, 28 December 2026): the melody, the closes, and each beat's chord and bass stay as they are; what the alto and the
;; tenor sing over them may be late, or stay.
;;
;;   a suspension  the voice keeps a note of the chord before, which is not of this one, and goes down a step to its own
;;   a held 7th    it keeps a note that is the 7th of this chord instead of its own, and is a step below on the next beat
;;   prepared      the note was there on the beat before: the voice's own, or one it goes to halfway
;;   a form        what the voice does with the beat, "~-x-": ~ held from before, x where it begins a note. A plain one resolves and is still; a
;;                 figured one goes on, and in "~xxx" its three last moves can be a motive that has lost its first note
;;
;; Counted in 35 preludes of the Orgelbüchlein (2123 beats, 28 December 2026; README): of the times an inner voice could be late to a note a step below,
;; it is 19 %; 91 % of the held 7ths are a step below within two beats, and 47 % of the notes that could have been held and were not.

(ns nuance
  (:require ["./harmony.mjs" :as h]
            ["./line.mjs" :as l]
            ["./motive.mjs" :as m]
            ["./pulse.mjs" :as p]))

(def forms "How often each form comes, of a suspension (69) and of a held 7th (160); those that Bach has less than 4 % of the times are left out."
  {:suspension {:--x- 0.46 :--xx 0.16 :-xx- 0.16 :-xxx 0.22}
   :seventh {:---- 0.12 :--x- 0.23 :--xx 0.11 :-xx- 0.14 :-xxx 0.4}})
(defn- forms-in "The forms of a result's beats: counted in four, and in three and six as pulse.cljc proposes." [r] (if (== (p/per r) 4) forms (get p/forms (p/per r))))
(defn- plain-form "The one that resolves and is still." [r] (case (p/per r) 3 "-x-" 6 "---x--" "--x-"))
(def RATES "How often a place that could have one does: set on 49 chorales so that 100 beats have as many as Bach's inner voices do (tools/nuance.mjs): 3.3 suspensions, 54 % of them to the chord's root,
   38 % to its 3rd and 9 % to its 5th, and 7.1 held 7ths." {:root 0.15 :third 0.08 :fifth 0.04 :seventh 0.75})
(def MOTIVES "Of the forms with three notes after the held one, how many are motives of the piece: in Bach 59 % of the figures that have lost their first note." 0.59)
(def amounts "How many there are, beside Bach's." {:none 0 :bach 1 :more 2.5})
(def LED "By how much more often a place has one where figures lead the voices, since those are not late: set on 49 chorales so that there are about as many as before." 4)
(def ^:private room [[0 127] [53 77] [46 69] [36 62]])
(def ^:private voice-words ["" "alto" "tenor" "bass"])

(defn- pc [x] (mod x 12))
(defn- step-of [n] (l/step-of (:midi n) (:fifths n)))
(defn- consonant? [a b] (.includes [0 3 4 5 7 8 9] (mod (- a b) 12)))
(defn- perfect [a b] (let [d (mod (- a b) 12)] (if (or (== d 0) (== d 7)) d -1)))

(defn- written "A voice with its two beats, the one of the preparation and the one that is late, taken by other notes. The note that follows goes on if it is the same."
  [line from to ns]
  (vec (concat (mapcat (fn [n] (cond (<= (p/ends n) from) [n] (< (:at n) from) [(assoc n :len (p/snap (- from (:at n))))] :else [])) line)
               ns
               (mapcat (fn [n] (cond (>= (:at n) to) [n] (> (p/ends n) to) (let [had (.at ns -1)] [(assoc n :at to :len (p/snap (- (p/ends n) to)) :tie (== (:midi had) (:midi n)))]) :else [])) line))))

(defn- right?
  "Do the voices go together from the beat of the preparation to the one after the late one? No voice over another, no two 5ths or octaves in a row, and
   two notes struck together, one of them not of the chord, are consonant."
  [r lines v from to has-at]
  (let [line (nth lines v) others (filterv (fn [w] (not (== w v))) (range (min 4 (count lines)))) at (fn [w e] (m/note_at (nth lines w) e))]
    (every? (fn [k]
              (let [e (p/part r from k) b (m/note_at line e) a (m/note_at line (p/part r from (dec k)))]
                (or (nil? b) (nil? (:midi b))
                    (every? (fn [w]
                              (let [o (at w e) before (at w (p/part r from (dec k)))]
                                (or (nil? o) (nil? (:midi o))
                                    (and (if (< w v) (< (:midi b) (:midi o)) (> (:midi b) (:midi o)))
                                         (or (not (== (:at o) e)) (not (== (:at b) e)) (:tie b) (:tie o) (and (has-at e b) (has-at e o)) (consonant? (:midi b) (:midi o)))
                                         (or (nil? a) (nil? before) (nil? (:midi a)) (nil? (:midi before)) (== (:midi a) (:midi b)) (== (:midi before) (:midi o))
                                             (== (perfect (:midi a) (:midi before)) -1) (not (== (perfect (:midi a) (:midi before)) (perfect (:midi b) (:midi o)))))))))
                            others))))
            (range (inc (js/Math.round (/ (- to from) (p/unit r))))))))

(defn- easy? "None of a 7th, a tritone or more than an octave, nor a step that is augmented." [a b]
  (let [d (js/Math.abs (- (step-of a) (step-of b))) semis (js/Math.abs (- (:midi a) (:midi b)))]
    (case d 0 (== semis 0) 1 (or (== semis 1) (== semis 2)) (not (or (== semis 6) (== semis 10) (== semis 11) (> semis 12))))))

(defn- beats-of
  "What a voice can sing on a late beat, from the held note to the one on the next beat: [[{:at :len :step}]]. A suspension goes first to its own note. A note that is
   not of the chord is between two steps; the 7th is left as one of the chord."
  [r form held own-step seventh? end-step has from]
  (let [ls (p/lens form) k (count ls) out [] has? (fn [s] (or (has s) (and seventh? (== (mod (- s held) 7) 0))))]
    (letfn [(go [steps]
              (let [here (.at steps -1) n (count steps)]
                (if (== n k)
                  (when (and (not (and (== here end-step) (> k 2))) (or (has? here) (== (js/Math.abs (- end-step here)) 1))) (.push out steps))
                  (doseq [d (if (and (== n 1) (not seventh?)) [(- own-step held)] [-5 -4 -3 -2 -1 1 2 3 4 5])]
                    (let [s (+ here d) step? (== (js/Math.abs d) 1)]
                      (when (and (or step? (has? here) (and (== n 1) seventh?)) (or (has? s) (and step? (has? here) (< (nth ls n) 2)))) (go (conj steps s))))))))]
      (go [held]))
    (mapv (fn [steps] (let [at (volatile! 0)] (vec (map-indexed (fn [i s] (let [a @at n (nth ls i)] (vswap! at + n) {:at (p/part r from a) :len (p/snap (* n (p/unit r))) :step s})) steps)))) out)))

(defn- giving-way
  "The lines with another note of a beat's chord for a voice, a step below the one it was held on, where the chord does not miss the one it had: the 3rd is still there, a 7th
   stays, and the leading note is not twice. nil if it can not be; the lines as they are if it has that note already."
  [r by v q step end key]
  (let [lines (:lines r) line (nth lines v) from (* l/BEAT q) to (+ from l/BEAT) x (m/note_at line from) next (m/note_at line to) chord (get by (nth (:ids r) q nil)) f (when chord (aget (:letters chord) (mod step 7)))]
    (cond (or (nil? x) (nil? (:midi x)) (:kind x) (< (p/ends x) to)) nil
          (== (step-of x) step) lines
          (or (nil? f) (>= q end)) nil
          :else (let [pcs (mapv (fn [t] (pc (* 7 (+ 84 t)))) (:tones chord)) had (pc (:midi x)) y {:midi (l/midi_of step f) :fifths f} new (pc (:midi y)) third (nth pcs 1) leading (pc (+ (* 7 (+ 84 (:tonic key))) 11))
                      others (vec (keep (fn [w] (when-not (== w v) (let [n (m/note_at (nth lines w) from)] (when (and n (some? (:midi n))) (pc (:midi n)))))) (range 4)))]
                  (when (and (or (== new third) (.includes others third)) (not (and (== new leading) (.includes others new)))
                             (or (< (count pcs) 4) (and (not (== had (nth pcs 3))) (not (== new (nth pcs 3))))) (or (not (== had (nth pcs 0))) (.includes others had))
                             (or (nil? next) (nil? (:midi next)) (easy? y next)))
                    (vec (map-indexed (fn [i ln] (if (== i v) (written ln from to [(assoc x :at from :len l/BEAT :midi (:midi y) :fifths f :tie false)]) ln)) lines)))))))

(defn- interval "A note over the bass, as the figures say it: 8 for an octave, 9 for a 2nd." [step low] (let [n (inc (mod (- step low) 7))] (cond (== n 1) 8 (== n 2) 9 :else n)))

(defn- leads? "Does a figure lead a voice on a beat?" [r q v] (let [x (nth (or (:lead r) []) q nil)] (and x (== (:voice x) v))))
(defn- leads-on? "Do the figures that lead near a beat still go, over other lines, whatever moves with them?" [P r lines q]
  (or (nil? (:lead r)) (every? (fn [b] (or (nil? (nth (:lead r) b nil)) (let [f (m/leader P (assoc r :lines lines) b)] (and f (empty? (:hits f)))))) [(dec q) q (inc q)])))
(defn options
  "Every nuance that beat q can have over the lines that are there: [{:id \"1 suspension --x- -1\" :voice :kind \"suspension\"|\"seventh\" :form :beat :held (the note)
   :own (the voice's note, that waits or is left) :name \"4–3\"|\"7\" :moves :motive (true: its last moves are one of the piece's) :notes :lines}]."
  [P r q]
  (let [{:keys [ids lines]} r all-forms (forms-in r) plain (plain-form r) half (if (== (p/per r) 3) (/ 4 3) 1) end (- (:T P) (:last P)) from (* l/BEAT q) back (- from l/BEAT) to (+ from l/BEAT) out [] by (into {} (map (fn [c] [(:id c) c]) (:chords P)))
        Ms (m/motives P) key (if (:keys P) (nth (:keys P) q) (:key P))]
    (when (and (:voices (:setting r)) (> q 0) (<= q end) (< q (:T P)) (not (== (nth ids q) (nth ids (dec q)))))
      (let [chord (get by (nth ids q)) was (get by (nth ids (dec q))) has (fn [s] (some? (aget (:letters chord) (mod s 7)))) root (h/letter (nth (:tones chord) 0)) third (pc (* 7 (+ 84 (nth (:tones chord) 1)))) root-pc (pc (* 7 (+ 84 (nth (:tones chord) 0))))
            low (m/note_at (nth lines 3) from) pcs-at (fn [e v] (vec (keep (fn [w] (when-not (== w v) (let [n (m/note_at (nth lines w) e)] (when (and n (some? (:midi n))) (pc (:midi n)))))) (range 4))))
            has-at (fn [e n] (let [c (cond (< e from) was (< e to) chord :else (get by (nth ids (min (dec (:T P)) (js/Math.floor (/ e l/BEAT))))))] (.includes (:pcs c) (pc (:midi n)))))]
        ;; (a voice that a figure leads there, or to there, is not late: figure.cljc)
        (doseq [v (filterv (fn [v] (not (or (leads? r q v) (leads? r (dec q) v)))) [1 2])]
          (let [line (nth lines v) x0 (m/note_at line from) y0 (m/note_at line to) w (m/note_at line (p/part r from -1))]
            (when (and x0 w low (some? (:midi x0)) (some? (:midi w)) (not (:kind x0)) (>= (p/ends x0) to) (== (js/Math.max back (:at w)) (if (:kind w) (:at w) back)) (>= (- from (:at w)) (- 1.99 half)))
              (doseq [[l f] (js/Object.entries (:letters was)) oct [-1 0 1]]
                (let [step (+ (js/Number l) (* 7 (+ oct (js/Math.floor (/ (step-of w) 7))))) held {:midi (l/midi_of step f) :fifths f} foreign (not (.includes (:pcs chord) (pc (:midi held)))) seventh? (== (mod (- step root) 7) 6)
                      down (- step 1) kept (== (:midi held) (:midi w))
                      ;; the lines with the note it goes to, which may take the place of the one the voice had
                      led (when (and foreign (not (and seventh? (leads? r (inc q) v)))) (giving-way r by v (if seventh? (inc q) q) down end key)) line2 (when led (nth led v)) x (when led (m/note_at line2 from)) y (when led (m/note_at line2 to)) own (when led (step-of x))
                      other (when led (not (== (step-of (if seventh? y0 x0)) down)))]
                  (when (and foreign led (or kept (and (nil? (:kind w)) (easy? w held))) (>= (:midi held) (nth (nth room v) 0)) (<= (:midi held) (nth (nth room v) 1))
                             (if seventh?
                               ;; the chord keeps its root and its 3rd in other voices, and the 7th has where to go
                               (let [there (pcs-at from v)] (and (< q end) y (some? (:midi y)) (== (step-of y) down) (easy? held y) (.includes there third) (.includes there root-pc)))
                               ;; the note of the resolution is in no other upper voice while it waits
                               (and (== own down) (easy? held x) (not (.includes (.slice (vec (map (fn [w] (let [n (when-not (== w v) (m/note_at (nth lines w) from))] (if n (pc (:midi n)) -1))) [0 1 2])) 0) (pc (:midi x)))))))
                    (let [kind (if seventh? "seventh" "suspension") share (get all-forms kind)]
                      (doseq [form (js/Object.keys share)]
                        (when (or (< q end) (== form plain))
                          (doseq [ss (beats-of r form step own seventh? (if y (step-of y) own) has from)]
                            (let [ns (l/sung ss ids (:chords P) key) ns (mapv (fn [n i] (if (== i 0) (assoc n :midi (:midi held) :fifths (:fifths held)) n)) ns (range (count ns)))
                                  all (if (and y (some? (:midi y))) (conj ns y) ns) moves (mapv (fn [i] (- (step-of (nth all (inc i))) (step-of (nth all i)))) (range (dec (count all)))) of (str "motive nuance beat-")
                                  before (if (or kept (:kind w)) [(assoc w :at (js/Math.max back (:at w)) :len (p/snap (- from (js/Math.max back (:at w)))) :tie (if (< (:at w) back) true (:tie w)))]
                                             [(assoc w :at back :len (p/snap half) :kind (str of q) :tie (< (:at w) back)) (assoc w :at (p/snap (+ back half)) :len (p/snap (- l/BEAT half)) :midi (:midi held) :fifths (:fifths held) :kind (str of q) :tie false)])
                                  notes (vec (concat before (map-indexed (fn [i n] {:at (:at n) :len (:len n) :midi (:midi n) :fifths (:fifths n) :chord (:chord x) :tie (== i 0) :kind (str of q)}) ns)))
                                  lines2 (vec (map-indexed (fn [i ln] (if (== i v) (written ln (:at (nth before 0)) to notes) ln)) led))]
                              (when (and (every? (fn [i] (easy? (nth all i) (nth all (inc i)))) (range (dec (count all)))) (every? (fn [n] (and (>= (:midi n) (nth (nth room v) 0)) (<= (:midi n) (nth (nth room v) 1)))) ns)
                                         (right? r lines2 v back (if (and seventh? other) (+ to l/BEAT) to) has-at) (leads-on? P r lines2 q))
                                (.push out {:id (str v " " kind " " (if kept "" "to ") (if other "other " "") form " " (.join moves " ")) :voice v :kind kind :to (if seventh? "seventh" (nth ["root" "third" "fifth" "seventh"] (.indexOf (vec (map (fn [t] (h/letter t)) (:tones chord))) (mod down 7)))) :form form :beat q :held held :own {:midi (:midi x) :fifths (:fifths x)} :kept kept :other (when other (let [n (if seventh? y0 x0)] {:midi (:midi n) :fifths (:fifths n)})) :moves moves :notes (vec ns)
                                            :name (if seventh? "7" (str (interval step (step-of low)) "–" (let [n (interval down (step-of low))] n)))
                                            :motive (js/Boolean (and (== (count moves) m/MOVES) (some (fn [M] (.includes ["same" "turned"] (m/kind_of M moves true))) Ms))) :lines lines2})))))))))))))))
    out))

(defn weighed
  "The options of a beat with their :weight, together how likely it is that the beat has one: each voice and held note has the rate of where it goes, each form its share of
   it, and of a form the smoother, and the motives of the piece, the more."
  [os rates forms]
  (let [place (fn [o] (str (:voice o) (:kind o) (:midi (:held o)))) smooth (fn [o] (js/Math.pow 2 (- (reduce + 0 (map (fn [d] (max 0 (dec (js/Math.abs d)))) (:moves o)))))) out []]
    (doseq [p (vec (js/Set. (mapv place os)))]
      (let [mine (filterv (fn [o] (== (place o) p)) os) there (vec (js/Set. (mapv :form mine))) share (get forms (:kind (nth mine 0))) all (reduce + 0 (map (fn [f] (get share f)) there))]
        (doseq [f there]
          (let [fs (filterv (fn [o] (== (:form o) f)) mine) sum (fn [a b] (reduce + 0 (map (fn [o] (if (== (:motive o) a) (smooth o) 0)) fs))) a (sum true) b (sum false)]
            (doseq [o fs] (.push out (assoc o :weight (* (or (get rates (:to o)) 0) (/ (get share f) all) (if (:motive o) (* (if (> b 0) MOTIVES 1) (/ (smooth o) a)) (* (if (> a 0) (- 1 MOTIVES) 1) (/ (smooth o) b)))))))))))
    (let [sum (reduce + 0 (map :weight out)) most 0.95] (if (> sum most) (mapv (fn [o] (assoc o :weight (/ (* most (:weight o)) sum))) out) out))))

(defn- marked "A result with a nuance's name beside its chord's." [r o]
  (assoc r :chords (let [k (.findLastIndex (:chords r) (fn [c] (<= (:slot c) (:beat o))))] (vec (map-indexed (fn [i c] (if (== i k) (assoc c :plain (or (:plain c) (:label c)) :label (str (or (:plain c) (:label c)) " " (if (== (:kind o) "seventh") "+7" (:name o)))) c)) (:chords r))))))

(defn nuanced
  "The result with its voices late where it is drawn or fixed. how: {:amount \"none\" | \"bach\" | \"more\" :pins {beat, an option's id or \"none\"} :seed :rates}. {… :lines :chords
   (their labels say it: \"V 4–3\") :nuances [{… :fixed :why}, one a beat that has it] :could [the options of each beat, weighed, with what is before it as it is]}.
   Each beat is drawn by itself, so what is changed in one leaves the others as they were, where they still fit."
  [P r how]
  (let [{:keys [amount pins seed]} how rates (or (:rates how) RATES) much (* (get amounts (or amount "bach")) (if (:lead r) LED 1)) pins (or pins {})]
    (loop [q 0 r (assoc r :plain-lines (:lines r)) had [] could []]
      (if (== q (:T P)) (assoc r :nuances had :could could)
          (let [os (weighed (options P r q) rates (forms-in r)) pin (aget pins q) kept (when pin (some (fn [o] (when (== (:id o) pin) o)) os))
                x (/ ((h/random (+ (* 7919 (or seed 1)) (* 613 (inc q))))) (max much 1e-9))
                drawn (when-not (or kept (== pin "none") (== much 0)) (loop [i 0 s 0] (when (< i (count os)) (let [s (+ s (:weight (nth os i)))] (if (< x s) (nth os i) (recur (inc i) s))))))
                o (or kept drawn) lean (mapv (fn [o] (dissoc o :lines)) os)]
            (recur (inc q) (if o (marked (assoc r :lines (:lines o)) o) r) (if o (conj had (assoc (dissoc o :lines) :fixed (js/Boolean kept))) had) (conj could lean)))))))

(defn why "What a nuance is, in words." [o]
  (str "The " (nth voice-words (:voice o)) (if (:kept o) " keeps" " goes halfway to")
       (if (== (:kind o) "seventh") " a note that is the 7th of this chord, and is a step below on the next beat"
           " a note of the chord before, and is late to its own, a step below")
       (cond (:motive o) ". What it does next is a motive that has lost its first note." :else ".")))
