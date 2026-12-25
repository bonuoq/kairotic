;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 93 · tetrachord: rhythm and diminution over a skeleton, in either voice (discussions #353, #342).
;; Study 64's figures, there functions over the upper voice, are read here from data (moulds.edn, :figures) and written
;; on whichever voice moves; its rhythms (CELLS, RHYTHM, tieOk) are used as they are.
;;
;; A half bar goes from a note of the skeleton to the next. Its cell says how many notes it has; its figure, which. A
;; figure's new notes are consonant with the other voice unless the figure frees them, and the surface is judged again:
;; what was right in the skeleton can be wrong once it moves.
;;
;; Compiled by Squint to kairotic/figures.mjs (tools/compile.mjs).

(ns figures
  (:refer-clojure :exclude [mod name])
  (:require ["../../80-answer/kairotic/choose.mjs" :refer [holds]]
            ["../../64-florid/kairotic/florid.mjs" :as florid]
            ["./skeleton.mjs" :refer [between D A midi name mod]]))

(def CELLS florid/CELLS)
(def ^:private prefers florid/RHYTHM)

;; ───────── the figures, from data ─────────

(defn shapeOf
  "A figure's notes, as steps from its first one: from the data (0, −1, [:toward 1], :next) and s, the steps to the next
   note."
  [notes s]
  (mapv (fn [x] (cond (== x "next") s
                      (js/Array.isArray x) (+ (* (nth x 1) (js/Math.sign s)) 0)
                      :else x))
        notes))

(defn variantsOf "A figure's variants, each with its id (the figure's, and the variant's after a +)." [f]
  (if (:variants f)
    (mapv (fn [v] (assoc f :id (str (:id f) "+" (:id v)) :mould (:id f) :notes (:notes v))) (:variants f))
    [(assoc f :mould (:id f))]))

(defn contextOf
  "Each half bar of the skeleton as the figures' :when reads it: :steps from its note to the next; :suspended, its note
   is a suspension (held over the bar line, dissonant there); :held, its note is held into one."
  [g U]
  (let [bound? (fn [t c] (and (== 0 (bit-and t 1)) (== (nth U t) c) (not (:consonant (between g (nth (:units g) t) c)))))]
    (mapv (fn [t]
            (let [a (nth U t)]
              {:steps (- (D (nth U (inc t))) (D a))
               :suspended (and (> t 0) (== (nth U (dec t)) a) (bound? t a))
               :held (bound? (inc t) a)}))
          (range (dec (count U))))))

(defn- spell
  "A new note as the mode has it, raised where it leads up by step (musica ficta: tonal.mjs's), as the skeleton's rules
   ask."
  [K d next]
  (let [degree (mod d 7)]
    (if (and (== (D next) (inc d)) (> (.ficta K d) 0) (not (.fictaAtEnd K d))
             (or (== degree 6) (and (== degree 5) (== (A next) 1))))
      (+ (* 3 d) 2)
      (+ (* 3 d) 1))))

(defn- codes-of
  "A shape's notes from a, on the way to b: from the last one back, since a raised one is known by the note it leads to."
  [K shape a b]
  (loop [j (dec (count shape)) next b codes []]
    (if (< j 0)
      codes
      (let [step (nth shape j) d (+ (D a) step)
            c (cond (== step 0) a (== d (D b)) b :else (spell K d next))]
        (recur (dec j) c (into [c] codes))))))

;; ───────── the surface judged again ─────────
;; Each rule reads what a half bar would carry — {:g :K :style :f (the figure) :t :shape :codes, a (the skeleton's note),
;; b (the next one), v (fn [c o] → the interval) :other :after (the other voice's notes, now and next) :U} — and is nil or
;; says why it refuses it.

(defn- kind "A perfect interval's name, in the plural." [v] (if (== (:cls v) 0) "octaves" "5ths"))

(def surface-rules
  [{:id "surface/interval"
    :fn (fn [{:keys [K codes b]}]
          (let [line (conj codes b)]
            (some (fn [j]
                    (let [p (nth line (dec j)) q (nth line j)
                          semis (js/Math.abs (- (midi K q) (midi K p))) steps (js/Math.abs (- (D q) (D p)))]
                      (when (or (== semis 6) (== semis 10) (== semis 11) (> semis 12) (and (== steps 1) (== semis 3)))
                        (str (name K p) "–" (name K q) ": a tritone, a 7th, an augmented 2nd or wider than an octave"))))
                  (range 1 (count line)))))}
   {:id "surface/range"
    :fn (fn [{:keys [g codes]}]
          (let [[lo hi] (:range g)]
            (when (some #(or (< (D %) (- lo 2)) (> (D %) (+ hi 2))) codes) "out of range")))}
   ;; (the voices do not cross; the note itself may be a unison)
   {:id "surface/crossing"
    :fn (fn [{:keys [K codes v other]}]
          (some #(when (< (:steps (v % other)) 0) (str (name K %) " crosses the other voice")) codes))}
   {:id "surface/consonance"
    :fn (fn [{:keys [K f shape codes v other]}]
          (some (fn [i]
                  (when (and (not (== (nth shape i) 0)) (not (.includes (:free f) i)) (not (:consonant (v (nth codes i) other))))
                    (str (name K (nth codes i)) " is dissonant, and this figure does not free it")))
                (range 1 (count codes))))}
   {:id "surface/two-dissonances" :asked "two-dissonances"
    :fn (fn [{:keys [K codes v other]}]
          (some (fn [i]
                  (let [p (nth codes (dec i)) q (nth codes i)]
                    (when (and (not (== p q)) (not (:consonant (v q other))) (not (:consonant (v p other))))
                      (str (name K p) " and " (name K q) ": two dissonances together"))))
                (range 1 (count codes))))}
   ;; (the last note into the next bar: no parallel perfects on the surface either)
   {:id "surface/parallels"
    :fn (fn [{:keys [K t codes b v other after]}]
          (when (== 1 (bit-and t 1))
            (let [l (nth codes (dec (count codes))) p (v l other) q (v b after)]
              (when (and (not (== l b)) (:perfect p) (:perfect q) (== (:cls p) (:cls q))
                         (== (js/Math.sign (- (D b) (D l))) (js/Math.sign (- (D after) (D other)))))
                (str (name K l) "–" (name K b) ": parallel " (kind p) " made by the diminution")))))}
   ;; (a dissonance between two perfects of a kind does not part them, Ornithoparchus, Morley: read on the strong half
   ;; bars, the second one reached through dissonances alone)
   {:id "surface/dissonance-under-parallels" :asked "dissonance-under-parallels"
    :fn (fn [{:keys [U t codes b v other after]}]
          (when (== 1 (bit-and t 1))
            (let [before (nth U (dec t)) p (v before other) q (v b after)
                  way (filterv #(not (== % before)) (into [(nth U t)] (rest codes)))]
              (when (and (:perfect p) (:perfect q) (== (:cls p) (:cls q)) (not (== before b))
                         (seq way) (every? #(not (:consonant (v % other))) way))
                (str "a dissonance alone between two " (kind p) " does not save them")))))}])

(defn- judge "The first rule that refuses it, {:rule :why}, or nil. A rule the style can ask for (:asked) is off unless it does." [x style]
  (some (fn [r]
          (when (or (nil? (:asked r)) (js/Boolean (get (:rules style) (:asked r))))
            (when-let [why ((:fn r) x)] {:rule (:id r) :why why})))
        surface-rules))

(defn optionsAt
  "What a half bar can carry: every figure whose :when holds, with its notes, and the rule it breaks if it breaks one:
   [{:id :mould :cell :names :codes :shape :ties :last :refused {:rule :why} | nil}]."
  [g U t ctx figures style]
  (let [K (:K g) a (nth U t) b (nth U (inc t))
        other (nth (:units g) t) after (nth (:units g) (inc t))
        v (fn [c o] (between g o c))]
    (vec (for [f (filterv #(holds (:when %) ctx) figures)
               one (variantsOf f)
               :let [shape (shapeOf (:notes one) (:steps ctx))
                     codes (codes-of K shape a b)
                     refused (or (judge {:g g :K K :f f :U U :t t :shape shape :codes codes :b b :v v :other other :after after} style) nil)]
               cell (:cells f)]
           {:id (str (:id one) "/" cell) :mould (:mould one) :why (:why f) :cell cell :codes codes
            :names (mapv #(name K %) codes) :shape shape :ties (== (nth codes (dec (count codes))) b)
            :last (peek (get CELLS cell)) :refused refused}))))

(defn follows "Whether a half bar's figure can be followed by the next one's cell (Study 64's rule for ties)." [o cell]
  (florid/tieOk o cell))

;; ───────── the rhythm: a cell a half bar, Study 64's preferences (RHYTHM: GTTM's) ─────────

(def ^:private beat-weight "How strong each eighth of a bar is." [1 0 0.3 0 0.6 0 0.3 0])

(defn- onsets "A bar's notes, [when, how long] in eighths." [bar]
  (let [out #js []]
    (reduce (fn [p len] (.push out [p len]) (+ p len)) 0 (.concat (get CELLS (nth bar 0)) (get CELLS (nth bar 1))))
    out))

(defn- activity [bar] (/ (- (+ (count (get CELLS (nth bar 0))) (count (get CELLS (nth bar 1)))) 2) 4))

(defn rhythmParts
  "What a rhythm costs (six cells, three bars), by preference: density is how busy its middle is (0 … 1); cell-costs, the
   style's."
  [cells density cell-costs]
  (let [bars (mapv (fn [i] [(nth cells i) (nth cells (inc i))]) [0 2 4])
        said (mapv #(.join %) bars)
        parts {}
        add (fn [k x] (when-not (== x 0) (aset parts k (+ (get parts k 0) x))))]
    (doseq [c cells] (add "style-rhythm" (get cell-costs c 0)))
    (dotimes [i 3]
      (let [bar (nth bars i) notes (onsets bar) one (nth said i)
            before (when (> i 0) (nth said (dec i))) before-that (when (> i 1) (nth said (- i 2)))]
        (doseq [[at len] (rest notes)]
          (when (> len (nth (nth notes 0) 1))
            (add "longer-on-the-beat" (* (:mpr5 prefers) (- 1 (/ (nth beat-weight at) 2))))))
        (when (> (count (get CELLS (nth bar 0))) (count (get CELLS (nth bar 1)))) (add "calm-then-busy" (:inner prefers)))
        (cond (and (== before one) (not (== one "H,H"))) (add "again" (if (== before-that one) (:third prefers) (:again prefers)))
              (== before-that one) (add "again" (:aba prefers)))
        (add "arc" (* (:arc prefers) (js/Math.abs (- (activity bar) (* density (js/Math.sin (/ (* js/Math.PI (+ i 0.5)) 3)))))))))
    parts))

(def RHYTHM_WORDS
  {"longer-on-the-beat" "a longer note off the beat than on it"
   "calm-then-busy" "the bar's first half busier than its second"
   "style-rhythm" "what the style makes these rhythms cost"
   "again" "a bar like the one before (once it draws, a third time it tires)"
   "arc" "how far from the arc of activity asked"})
