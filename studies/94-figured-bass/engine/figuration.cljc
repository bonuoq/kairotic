;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 94 · figured bass: the figuration of a bass already chosen (discussions #731, #353), the last layer
;; of four: the bass's principal notes, their figures, the filling, the figuration. A quarter goes from its principal
;; note to the next one's; a figure of Study 93 (moulds.edn) is played on the way. The layers above are read and never
;; changed: every quarter still begins on its own note, under its own chord.
;;
;;   options     what each quarter can carry: every figure that fits, and those a rule refuses, with the rule and why
;;   figured     the bass figured in one movement (figuration.edn), a style's least dear figure on each quarter
;;   proposals   one a movement, each another bass, the style's own recommended first
;;   system      the same, as Study 91's contract: a decision a quarter
;;
;; A figure's note is of the chord, unless the figure frees it. The rules are Study 93's surface rules (figures.cljc),
;; read against the melody, with the chord saying what is dissonant; and two more against the voices that fill it.
;; What a quarter carries does not depend on its neighbours, since the principal notes stand: so the ways to figure a
;; bass are the product of each quarter's, counted and not estimated, and fixing one quarter leaves the others.
;;
;; Compiled by Squint to kairotic/figuration.mjs (tools/compile.mjs). Pitches in and out are MIDI, times in quarters; a
;; phrase, a line and a key are challenge.cljc's.

(ns figuration
  (:refer-clojure :exclude [mod])
  (:require ["../../_shared/packages.mjs" :refer [load]]
            ["../../75-voice/kairotic/edn.mjs" :refer [readEdn readText]]
            ["../../80-answer/kairotic/choose.mjs" :refer [holds]]
            ["../../63-bridges/kairotic/diminution-tables.mjs" :refer [DIMINUTION_TABLES]]
            ["../../76-continuo/kairotic/realize.mjs" :as real]
            ["../../93-tetrachord/kairotic/skeleton.mjs" :refer [givenOfLine between D A midi name mod]]
            ["../../93-tetrachord/kairotic/figures.mjs" :as G]))

(def ^:private tonal (js-await (load "rules" "tonal.mjs")))
(def ^:private rules-js (js-await (load "rules" "rules.mjs")))
(def ^:private M93 (readEdn (js-await (readText (js/URL. "../../93-tetrachord/moulds.edn" js/import.meta.url)))))
(def ^:private data (readEdn (js-await (readText (js/URL. "../figuration.edn" js/import.meta.url)))))

(def figures "Study 93's figures, and a bass's own." (into (vec (:figures M93)) (:figures data)))
(def styles "The styles: Bach's basses, counted; and Study 93's." (into (vec (:styles data)) (:styles M93)))
(def movements (:movements data))
(defn by-id "The one of xs with an id, or the first." [xs id] (or (.find xs (fn [x] (== (:id x) id))) (nth xs 0)))
(defn recommended "The movement a style recommends." [style] (get (:recommends data) style))

;; ───────── the layers above, read ─────────

(defn- key-at "A quarter's key as {:tonic :mode}: the line's (\"G major\"), else the phrase's." [l k t]
  (if-let [s (nth (or (:keys l) []) t nil)]
    (let [[tonic mode] (.split s " ")] {:tonic tonic :mode (or mode "major")})
    k))

(defn- figured-pcs
  "The pitch classes of a figure over a bass note where no chord is named (the Rule of the Octave's): the local key's,
   its leading tone raised in minor over ⑤ and beside ②."
  [KL bass figure]
  (let [d (:d (.degreeOf tonal KL bass))
        ok (:ok (or (get (.-CHORDS4 rules-js) figure) (get (.-CHORDS4 rules-js) "5/3")))
        there (mapv #(mod (+ d %) 7) (into [0] ok))
        dominant (or (and (== (mod d 7) 4) (.includes there 6)) (and (.includes there 6) (.includes there 1)))]
    (mapv (fn [x] (mod (.midi KL x (if (and dominant (== x 6) (== (:mode KL) "minor")) 1 0)) 12)) there)))

(defn read-above
  "What the layers above give, each quarter: {:g (Study 93's given, the melody) :n :bass (codes) :chord (pitch classes)
   :spelt (the chord's degree → its pitch class) :KL (the local key) :keys :strong :figure :inner (MIDI)}."
  [phrase l k inner]
  (let [n (count (:bass l)) keys (mapv #(key-at l k %) (range n))
        given (fn [midis] (givenOfLine {:key k :midis midis :strong (:strong phrase) :keys keys}))
        g (given (:soprano phrase)) K (:K g)
        KL (mapv #(.keyOf tonal %) keys)
        chord (mapv (fn [t] (or (when-let [ch (nth (or (:chords l) []) t nil)] (real/pcsOf ch))
                                (figured-pcs (nth KL t) (nth (:bass l) t) (nth (:figures l) t))))
                    (range n))]
    {:g (assoc g :range [(:d (.degreeOf tonal K 40)) (:d (.degreeOf tonal K 60))])
     :K K :n n :bass (:units (given (:bass l))) :KL KL :keys keys :strong (:strong phrase) :chord chord
     :spelt (mapv (fn [pcs key] (into {} (keep (fn [pc] (when-let [x (.degreeIn tonal K (+ 48 pc) key)] [(mod (:d x) 7) pc])) pcs))) chord keys)
     :figure (:figures l) :inner (or inner [])}))

(defn- context
  "A quarter as the figures' :when reads it (Study 93's contextOf): a bass is suspended where it is held into a 4/2."
  [{:keys [bass figure n]} t]
  (let [bound? (fn [u] (and (< 0 u n) (== (nth bass u) (nth bass (dec u))) (== (nth figure u) "4/2")))]
    {:steps (- (D (nth bass (inc t))) (D (nth bass t))) :suspended (bound? t) :held (bound? (inc t))}))

;; ───────── a figure's notes ─────────

(defn- spell
  "The note s steps from code a, on the way to next: as the chord has it, else as the local key does; in minor ⑥ and ⑦
   raised on the way up and not on the way down."
  [{:keys [K KL keys spelt]} t a s next]
  (let [L (nth KL t) d (+ (D a) s)
        ld (+ (:d (.degreeOf tonal L (midi K a))) s)
        pc (get (nth spelt t) (mod d 7))
        r (cond (some? pc) (or (.find [0 1 -1] (fn [r] (== (mod (.midi L ld r) 12) pc))) 0)
                (and (== (:mode (nth keys t)) "minor") (>= (mod ld 7) 5) (> (D next) d)) 1
                :else 0)
        x (.degreeIn tonal K (.midi L ld r) (nth keys t))]
    (.codeOf3 tonal (:d x) (:r x))))

(defn codes-of "A shape's notes from a to b, from the last one back: a raised one is known by where it leads." [above t shape a b]
  (loop [j (dec (count shape)) next b codes []]
    (if (< j 0)
      codes
      (let [s (nth shape j) c (cond (== s 0) a (== (+ (D a) s) (D b)) b :else (spell above t a s next))]
        (recur (dec j) c (into [c] codes))))))

;; ───────── the rules ─────────

(def filling-rules
  "Against the voices that fill the bass: :inner, theirs, [[now, next] …] in MIDI."
  [{:id "figuration/crossing"
    :fn (fn [{:keys [K codes inner]}]
          (some (fn [c] (when (some #(> (midi K c) (nth % 0)) inner) (str (name K c) " goes above a voice that fills it"))) codes))}
   {:id "figuration/parallels"
    :fn (fn [{:keys [K codes b inner]}]
          (let [x (midi K (peek codes)) y (midi K b)]
            (some (fn [[p q]]
                    (let [i (mod (- p x) 12) j (mod (- q y) 12)]
                      (when (and (not (== x y)) (== i j) (or (== i 0) (== i 7)) (== (js/Math.sign (- y x)) (js/Math.sign (- q p))))
                        (str (name K (peek codes)) "–" (name K b) ": parallel " (if (== i 0) "octaves" "5ths") " with a voice that fills it"))))
                  inner)))}])

(def ^:private rules (into (vec G/surface-rules) filling-rules))
(def ^:private into-next "The rules that read the last note into the next: not asked where it is the principal note's own way."
  ["surface/parallels" "surface/dissonance-under-parallels" "figuration/parallels"])

(defn- judge "The first rule that refuses a figure, {:rule :why}, or nil." [x style]
  (let [back (== (peek (:codes x)) (nth (:codes x) 0))]
    (some (fn [r]
            (when (and (or (nil? (:asked r)) (js/Boolean (get (:rules style) (:asked r))))
                       (not (and back (.includes into-next (:id r)))))
              (when-let [why ((:fn r) x)] {:rule (:id r) :why why})))
          rules)))

;; ───────── what a figure costs ─────────

(def lengths "Each cell's notes, in quarters." (into {} (for [[c ls] (js/Object.entries G/CELLS)] [c (mapv #(/ % 4) ls)])))

(defn seldom
  "How seldom Bach's basses (or another of his voices) take a figure there: half the logarithm of one in how many (Study 63's tables, a note's
   accidental left aside); a figure not met, as if met half a time."
  [{:keys [strong keys]} voice t steps cell shape]
  (let [there (get (:tables DIMINUTION_TABLES) (str voice "|" (if (nth strong t) "strong" "weak") "|" (:mode (nth keys t)) "|" steps))
        id (if (== cell "H") "-" (str (.join (get lengths cell) " ") "|" (.join shape ",")))
        all (js/Object.entries (or there {}))
        sum (fn [es] (reduce (fn [s [_ n]] (+ s n)) 0 es))
        met (sum (filterv (fn [[f _]] (== (.replace f (js/RegExp. "[#b]" "g") "") id)) all))]
    (/ (js/Math.log (/ (max 1 (sum all)) (max 0.5 met))) 2)))

(defn style-cost "What a figure costs in a style." [style o]
  (if (:counts style)
    (:seldom o)
    ;; (where the style says nothing, all cost the same, and what Bach's basses take oftener goes first)
    (+ (get (:figures style) (:mould o) (:figure-cost style)) (get (:cells style) (:cell o) 0) (* 0.01 (:seldom o)))))

(defn movement-cost "What a movement adds to it." [movement strong o]
  (+ (get (or (when strong (:strong movement)) (:cells movement)) (:cell o) 0)
     (get (:figures movement) (:mould o) 0)))

;; ───────── what each quarter can carry ─────────

(defn options
  "What each quarter but the last can carry: [[{:id :mould :cell :why :midis :names :cost (the style's) :refused {:rule
   :why} | nil} …] …]. opts: :style (an id), :inner (the voices that fill it, [[midi a quarter] …])."
  [phrase l k opts]
  (let [style (by-id styles (:style opts))
        {:keys [g K n bass chord inner] :as above} (read-above phrase l k (:inner opts))]
    (vec
     (for [t (range (dec n))]
       (let [a (nth bass t) b (nth bass (inc t)) ctx (context above t) here (nth chord t)
             other (nth (:units g) t) after (nth (:units g) (inc t))
             v (fn [c o] (assoc (between g o c) :consonant (.includes here (mod (midi K c) 12))))
             around (mapv (fn [w] [(nth w t) (nth w (inc t))]) inner)]
         (vec
          (for [f (filterv #(holds (:when %) ctx) figures)
                one (G/variantsOf f)
                :let [shape (G/shapeOf (:notes one) (:steps ctx)) codes (codes-of above t shape a b)
                      ;; (Study 93's rules read a half bar going into a strong one: t 1, the note before as :U's first)
                      x {:g g :K K :f f :t 1 :U [(if (> t 0) (nth bass (dec t)) a) a] :shape shape :codes codes :b b :v v
                         :other other :after after :inner around}
                      refused (when (> (count codes) 1) (judge x style))]
                cell (:cells f)
                :let [o {:id (str (:id one) "/" cell) :mould (:mould one) :cell cell :why (:why f)
                         :midis (mapv #(midi K %) codes) :names (mapv #(name K %) codes)
                         :seldom (seldom above "bass" t (:steps ctx) cell shape) :refused (or refused nil)}]]
            (assoc o :cost (style-cost style o)))))))))

;; ───────── the figuration ─────────

(defn- one-figure
  "The figure (and its rhythm) that fits the most quarters, the commoner first; the one the musician fixed, if any."
  [allowed fixed]
  (let [ways (js/Map.)
        mine (first (keep (fn [[t id]] (when-not (.startsWith id "figure/held") (some #(when (== (:id %) id) %) (nth allowed (js/Number t)))))
                          (js/Object.entries fixed)))
        key (fn [o] (str (:mould o) "/" (:cell o)))]
    (doseq [os allowed]
      (let [seen (js/Set.)]
        (doseq [o os :when (not (== (:cell o) "H"))]
          (let [w (or (.get ways (key o)) {:n 0 :cost 0})]
            (when-not (.has seen (key o))
              (.add seen (key o))
              (.set ways (key o) {:n (inc (:n w)) :cost (+ (:cost w) (:cost o))}))))))
    (if mine
      (key mine)
      (first (first (sort-by (fn [[_ w]] (- (/ (:cost w) (:n w) 100) (:n w))) (js/Array.from (.entries ways))))))))

(defn- choose
  "A movement's figure on each quarter: the musician's where fixed, else the least dear of those no rule refuses."
  [phrase opts-by-quarter movement fixed]
  (let [allowed (vec (map-indexed (fn [t os] (filterv #(or (not (js/Boolean (:refused %))) (== (:id %) (get fixed t))) os)) opts-by-quarter))
        one (when (:one movement) (one-figure allowed fixed))
        dear (fn [t o]
               (+ (:cost o) (movement-cost movement (nth (:strong phrase) t) o)
                  (if (and (:one movement) (not (== (:cell o) "H"))) (if (== one (str (:mould o) "/" (:cell o))) -20 20) 0)))]
    {:allowed allowed
     :chosen (vec (map-indexed (fn [t os]
                                 (or (.find os (fn [o] (== (:id o) (get fixed t))))
                                     (reduce (fn [x o] (if (< (dear t o) (dear t x)) o x)) os)))
                               allowed))}))

(defn- written-out "The bass as notes, [{:t :d (in quarters) :midi :t0 (its quarter) :added}]: the principal ones, and those a figure adds." [l chosen]
  (let [n (count (:bass l))]
    (conj (vec (mapcat (fn [o t]
                         (let [ls (get lengths (:cell o))]
                           (map-indexed (fn [i m] {:t (reduce + t (.slice ls 0 i)) :d (nth ls i) :midi m :t0 t :added (> i 0)}) (:midis o))))
                       chosen (range (dec n))))
          {:t (dec n) :d 1 :midi (nth (:bass l) (dec n)) :t0 (dec n) :added false})))

(defn- figured-by [phrase l os movement fixed]
  (let [{:keys [allowed chosen]} (choose phrase os movement fixed)]
    {:movement (:id movement) :name (:name movement) :why (:why movement)
     :notes (written-out l chosen) :chosen (mapv :id chosen) :moving (count (filterv #(not (== (:cell %) "H")) chosen))
     :ways (reduce (fn [p a] (* p (js/BigInt (count a)))) (js/BigInt 1) allowed)
     :warnings (vec (keep-indexed (fn [t o] (when (js/Boolean (:refused o)) {:t t :rule (:rule (:refused o)) :why (:why (:refused o))})) chosen))}))

(defn figured
  "A chosen bass figured: {:movement :name :why :notes (written-out) :chosen (each quarter's figure) :moving (how many
   quarters move) :ways (a BigInt: how many ways the rules leave) :warnings [{:t :rule :why}]}. opts: options', and
   :movement (an id; the style's without one), :fixed {quarter figure-id}, the musician's: kept even where a rule
   refuses it, with a warning."
  [phrase l k opts]
  (let [style (by-id styles (:style opts))]
    (figured-by phrase l (options phrase l k opts) (by-id movements (or (:movement opts) (recommended (:id style)))) (or (:fixed opts) {}))))

(defn proposals
  "One figuration a movement, as figured gives it, each another bass: the one the style recommends first
   (:recommended). A movement that moves nothing under this bass, or gives a bass already there, is left out."
  [phrase l k opts]
  (let [style (by-id styles (:style opts)) best (recommended (:id style)) os (options phrase l k opts) seen (js/Set.)]
    (filterv (fn [p] (let [s (.join (mapv #(str (:t %) ":" (:midi %)) (:notes p)) " ")] (when-not (or (== (:moving p) 0) (.has seen s)) (.add seen s) true)))
             (mapv (fn [m] (assoc (figured-by phrase l os m (or (:fixed opts) {})) :recommended (== (:id m) best)))
                   (sort-by #(if (== (:id %) best) 0 1) movements)))))

;; ───────── as Study 91's contract ─────────

(defn- claim "What is said of a figure on quarter t: its cost, or the rule that refuses it." [o t style]
  (let [c {:claim (str (:mould o) " on " (:cell o)) :by (:id style) :at (str "quarter " (inc t))}]
    (if (js/Boolean (:refused o))
      (assoc c :rule (:rule (:refused o)) :why (:why (:refused o)) :refused true)
      (assoc c :rule (:mould o) :why (:why o) :cost (:cost o)))))

(defn trace
  "The figuration as entries of the contract, one a quarter: what was chosen among what no rule refuses, and what was
   refused, with its rule and why. opts: figured's."
  [phrase l k opts]
  (let [style (by-id styles (:style opts)) movement (by-id movements (or (:movement opts) (recommended (:id style))))
        fixed (or (:fixed opts) {}) os (options phrase l k opts) {:keys [allowed chosen]} (choose phrase os movement fixed)
        alt (fn [t o] {:id (:id o) :label (.join (:names o) " ") :topos (:mould o) :cost (:cost o) :claims [(claim o t style)]})]
    (vec (map-indexed
          (fn [t o]
            (let [mine (== (:id o) (get fixed t))]
              (cond-> {:step "figuration" :place {:id (str "quarter " (inc t)) :label (str "quarter " (inc t))}
                       :chosen (:id o) :by (if mine "musician" "engine") :remain (count (nth allowed t))
                       :why (if mine "fixed by the musician" (str (:name movement) ": the least cost in the style of " (:name style)))
                       :alternatives (mapv #(alt t %) (nth allowed t))
                       :refused (mapv #(alt t %) (filterv #(not (.includes (nth allowed t) %)) (nth os t)))}
                (js/Boolean (:refused o)) (assoc :warning (:why (:refused o))))))
          chosen))))

(defn system "The figuration of a chosen bass as a system of Study 91's contract; :pins {quarter figure-id}." [phrase l k opts]
  {:id "figured-bass/figuration" :title "The figuration of a chosen bass" :given (str (count (:bass l)) " principal notes and their chords")
   :moment "written" :topoi [] :pins true
   :run (fn [o] (trace phrase l k (assoc (or opts {}) :fixed (or (:pins o) {}))))})
