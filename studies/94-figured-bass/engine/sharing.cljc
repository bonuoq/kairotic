;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 94 · figured bass: the figuration shared among all the voices (discussions #731, #353). Two steps,
;; the second under the first: who moves on each quarter (sharing.edn), and what each of those plays (Study 93's figures,
;; as figuration.cljc plays them on the bass). The voices' principal notes, the bass's figures and its chords are read and
;; never changed.
;;
;;   shared      a phrase shared in one way (a sharing), its figures and what is to be warned of
;;   proposals   one a sharing, each another music, the style's own recommended first
;;   options     what each voice can carry on each quarter, and those a rule refuses, with the rule and why
;;   system      the same, as Study 91's contract: a decision a quarter (who moves), then one a quarter and voice
;;
;; Every voice hears the others: figures played together are judged together (crossing, parallels, two dissonances
;; struck at once). A set of voices can move on a quarter only where some figures of theirs go together. Every quarter
;; begins on the principal notes, so what can be played on one does not depend on its neighbours, and the ways to figure
;; the phrase are counted, not estimated; who moves does depend on who was moving, and is chosen over the whole phrase
;; (the least cost, exactly).
;;
;; How much moves is a level (sharing.edn, :levels), for the whole phrase or one a quarter. What a voice already does is
;; heard and never changed: the notes of its own it brings inside a quarter (:own), and its silences (:silent).
;;
;; Compiled by Squint to kairotic/sharing.mjs (tools/compile.mjs). Pitches in and out are MIDI, times in quarters.

(ns sharing
  (:refer-clojure :exclude [mod])
  (:require ["../../_shared/packages.mjs" :refer [load]]
            ["../../75-voice/kairotic/edn.mjs" :refer [readEdn readText]]
            ["../../80-answer/kairotic/choose.mjs" :refer [holds]]
            ["../../93-tetrachord/kairotic/skeleton.mjs" :refer [givenOfLine D midi name mod]]
            ["../../93-tetrachord/kairotic/figures.mjs" :as G]
            ["./sharing-tables.mjs" :refer [SHARING_TABLES]]
            ["./figuration.mjs" :as F]))

(def ^:private tonal (js-await (load "rules" "tonal.mjs")))
(def ^:private data (readEdn (js-await (readText (js/URL. "../sharing.edn" js/import.meta.url)))))
(def sharings (:sharings data))
(def levels "How much moves, from the principal notes alone up." (:levels data))
(defn recommended "The sharing a style recommends." [style] (get (:recommends data) style))

(def HELD "figure/held/H")
(def GIVEN "What a voice plays on a quarter where it brings notes of its own." "given")

;; ───────── the voices ─────────

(defn- voices-of
  "The voices from the top down, [{:role :midis}]: the melody, those that fill (two: alto and tenor, or a right hand's
   two), the bass."
  [phrase l inner]
  (let [roles (if (== (count inner) 2) ["alto" "tenor"] (mapv (fn [_ i] (if (== i 0) "alto" (str "inner " (inc i)))) inner (range (count inner))))]
    (vec (concat [{:role "soprano" :midis (vec (:soprano phrase))}]
                 (map (fn [r ms] {:role r :midis (vec ms)}) roles inner)
                 [{:role "bass" :midis (vec (:bass l))}]))))

(defn- place "A voice on a quarter, as what is fixed names it: \"tenor:3\"." [role t] (str role ":" t))

;; ───────── what each voice can carry, by itself ─────────

(def ^:private own-rules "The surface rules that read one voice alone; the others are asked of every pair of voices (between)."
  (filterv #(.includes ["surface/interval" "surface/range" "surface/consonance" "surface/two-dissonances"] (:id %)) G/surface-rules))

(defn- voice-options
  "What a voice can carry on each quarter but the last: [[{:id :mould :cell :why :midis :names :at (when each note begins)
   :chordal (which of them are of the chord) :cost :refused} …] …]."
  [above phrase {:keys [role midis]} style]
  (let [{:keys [K n chord keys]} above
        units (:units (givenOfLine {:key (:key above) :midis midis :strong (:strong phrase) :keys keys}))
        [lo hi] (or (get (:ranges data) role) [47 76]) steps (mapv D units)
        ;; (the range in steps, from the voice's own notes: seven steps an octave)
        m0 (nth midis 0) d0 (nth steps 0) in-steps (fn [m] (+ d0 (js/Math.round (* (- m m0) (/ 7 12)))))
        g {:range [(+ 2 (min (in-steps lo) (apply min steps))) (- (max (in-steps hi) (apply max steps)) 2)]}
        chordal? (fn [t c] (.includes (nth chord t) (mod (midi K c) 12)))
        bound? (fn [u] (and (< 0 u n) (== (nth units u) (nth units (dec u)))
                            (if (== role "bass") (== (nth (:figure above) u) "4/2") (not (chordal? u (nth units u))))))]
    (vec
     (for [t (range (dec n))]
       (let [a (nth units t) b (nth units (inc t)) here t
             ctx {:steps (- (D b) (D a)) :suspended (bound? here) :held (bound? (inc here))}
             v (fn [c _] {:consonant (chordal? here c)})]
         (vec
          (for [f (filterv #(and (holds (:when %) ctx) (or (== role "bass") (not (== (:id %) "figure/octave")))) F/figures)
                one (G/variantsOf f)
                :let [shape (G/shapeOf (:notes one) (:steps ctx)) codes (F/codes-of above here shape a b)
                      x {:g g :K K :f f :shape shape :codes codes :b b :v v}
                      refused (when (> (count codes) 1)
                                (some (fn [r] (when (or (nil? (:asked r)) (js/Boolean (get (:rules style) (:asked r))))
                                                (when-let [why ((:fn r) x)] {:rule (:id r) :why why})))
                                      own-rules))]
                cell (:cells f)
                :let [ls (get F/lengths cell)
                      o {:id (str (:id one) "/" cell) :mould (:mould one) :cell cell :why (:why f)
                         :midis (mapv #(midi K %) codes) :names (mapv #(name K %) codes)
                         :at (mapv (fn [_ i] (reduce + 0 (.slice ls 0 i))) codes (range (count codes)))
                         :chordal (mapv #(chordal? here %) codes) :next (midi K b)
                         :seldom (F/seldom above (if (.startsWith role "inner") "tenor" role) here (:steps ctx) cell shape)
                         :refused (or refused nil)}]]
            (assoc o :cost (F/style-cost style o)))))))))

(defn- as-given
  "A voice's options, with what it brings of its own: on a quarter in own ([{:at :midi} …], the notes that begin inside
   it) those notes or none; on one it is silent on, or before a silence, nothing but its note: there is nowhere to lead."
  [above {:keys [role]} os own silent?]
  (let [{:keys [K chord keys]} above]
    (vec (map-indexed
          (fn [t here]
            (let [held (.find here (fn [o] (== (:id o) HELD))) after (silent? (inc t)) mine (get own (place role t))
                  held (assoc held :silent (silent? t) :next (if after nil (:next held)))]
              (cond (silent? t) [held]
                    mine (let [midis (into [(nth (:midis held) 0)] (mapv :midi mine))]
                           [held (assoc held :id GIVEN :mould GIVEN :cell GIVEN :why "What was given." :midis midis
                                        :names (into [(nth (:names held) 0)] (mapv (fn [x] (let [d (.degreeIn tonal K (:midi x) (nth keys t))] (name K (.codeOf3 tonal (:d d) (:r d))))) mine))
                                        :at (into [0] (mapv :at mine)) :chordal (mapv #(.includes (nth chord t) (mod % 12)) midis) :cost 0)])
                    after [held]
                    :else here)))
          os))))

(defn- lasting "How long each of an option's notes lasts, in quarters." [o]
  (mapv (fn [a i] (- (nth (:at o) (inc i) 1) a)) (:at o) (range (count (:at o)))))

;; ───────── two voices together ─────────

(defn- moments "Where either of two voices begins a note, and the next quarter: [[i j] …], the note of each sounding then." [p q]
  (let [ts (vec (sort (into #{} (concat (:at p) (:at q))))) at (fn [o x] (.findLastIndex (:at o) (fn [y] (<= y x))))]
    (mapv (fn [x] [(at p x) (at q x)]) ts)))

(def ^:private motion-cost
  "What it costs two voices to go one way or another together: half the logarithm of one in how many (the chorales')."
  (let [m (:motion SHARING_TABLES) all (reduce + 0 (js/Object.values m))]
    (into {} (for [[k n] (js/Object.entries m)] [k (/ (js/Math.log (/ all n)) 2)]))))

(defn- motion "How two voices that both move go, from the quarter's notes to the first that each adds." [p q]
  (let [a (nth (:midis p) 1) b (nth (:midis q) 1) da (- a (nth (:midis p) 0)) db (- b (nth (:midis q) 0)) i (mod (- a b) 12)]
    (cond (< (* da db) 0) "contrary" (== (* da db) 0) "oblique" (.includes [3 4 8 9] i) "parallel" :else "similar")))

(defn- together
  "Two voices' figures on one quarter, the upper's and the lower's: {:rule :why} where they do not go together, else
   {:cost}. Where neither moves nothing is asked: the principal notes are not this layer's."
  [p q pr qr]
  (let [pm (> (count (:midis p)) 1) qm (> (count (:midis q)) 1)]
    (if (or (not (or pm qm)) (:silent p) (:silent q))
      {:cost 0}
      (let [a0 (nth (:midis p) 0) b0 (nth (:midis q) 0) ms (moments p q)
            up (mapv (fn [[i _]] (nth (:midis p) i)) ms) low (mapv (fn [[_ j]] (nth (:midis q) j)) ms)
            ups (conj up (:next p)) lows (conj low (:next q)) k (count ms)
            both (str pr " and " qr)
            crossed (and (>= a0 b0) (or (nil? (:next p)) (nil? (:next q)) (>= (:next p) (:next q))) (some (fn [x] (< (nth up x) (nth low x))) (range k)))
            clash (some (fn [x]
                          (let [[i j] (nth ms x)]
                            (when (and (> i 0) (> j 0) (== (nth (:at p) i) (nth (:at q) j))
                                       (not (and (nth (:chordal p) i) (nth (:chordal q) j)))
                                       (.includes [1 2 6 10 11] (mod (- (nth up x) (nth low x)) 12)))
                              (str (nth (:names p) i) " and " (nth (:names q) j)))))
                        (range k))
            parallel (some (fn [x]
                             (let [y (inc x) heard (and (some? (nth ups y)) (some? (nth lows y)))
                                   i0 (mod (- (nth ups x) (nth lows x)) 12) i1 (mod (- (nth ups y) (nth lows y)) 12)
                                   principal (and (== (nth ups x) a0) (== (nth lows x) b0) (== y k))]
                               (when (and heard (not principal) (== i0 i1) (or (== i0 0) (== i0 7))
                                          (not (== (nth lows x) (nth lows y)))
                                          (== (js/Math.sign (- (nth ups y) (nth ups x))) (js/Math.sign (- (nth lows y) (nth lows x)))))
                                 (if (== i0 0) "octaves" "5ths"))))
                           (range k))]
        (cond
          (js/Boolean crossed) {:rule "sharing/crossing" :why (str both " cross")}
          (js/Boolean parallel) {:rule "sharing/parallels" :why (str both " make parallel " parallel)}
          (js/Boolean clash) {:rule "sharing/clash" :why (str both " strike " clash " together, a dissonance")}
          :else {:cost (if (and pm qm) (+ (get motion-cost (motion p q)) (if (== (:cell p) (:cell q)) 0 1)) 0)})))))

;; ───────── a quarter: the figures of a set of voices ─────────

(def ^:private FAULT "What a broken rule costs: more than anything else, so that it is broken only where the musician fixed it." 1000)

(defn- quarter
  "One quarter ready to be asked: :best (fn [set force]) → {:chosen [an option a voice] :cost :faults [{:rule :why}]}, the
   least dear figures for the voices of a set (a bit each), or nil where none go together; force: tell the least bad
   instead. :ways, how many ways the rules leave. dear: an option's cost. fixed: a voice → \"moves\", \"holds\", a figure."
  [voices os dear fixed]
  (let [n (count voices) roles (mapv :role voices)
        held (mapv (fn [v] (.find v (fn [o] (== (:id o) HELD)))) os)
        moving (mapv (fn [v] (vec (sort-by dear (filterv #(not (== (:cell %) "H")) v)))) os)
        free (mapv (fn [v] (filterv #(not (js/Boolean (:refused %))) v)) moving)
        mine (mapv (fn [v i] (.find v (fn [o] (== (:id o) (get fixed i))))) os (range n))
        kept (js/Map.)
        pair (fn [i p j q]
               (let [k (str i (:id p) j (:id q))]
                 (when-not (.has kept k) (.set kept k (together p q (nth roles i) (nth roles j))))
                 (.get kept k)))
        ;; (a voice's figures: the one fixed; those no rule refuses; and, where it is made to move and has none, the refused)
        can (fn [i in force]
              (cond (not in) [(nth held i)]
                    (js/Boolean (nth mine i)) [(nth mine i)]
                    (and (== (count (nth free i)) 0) (or force (== (get fixed i) "moves"))) (nth moving i)
                    :else (nth free i)))
        pinned (mapv (fn [i] (js/Boolean (get fixed i))) (range n))
        best (fn [set force]
               (let [cans (mapv (fn [i] (can i (not (== 0 (bit-and set (bit-shift-left 1 i)))) force)) (range n))
                     found #js {:cost js/Infinity :chosen nil :faults nil}
                     go (fn go [i chosen cost faults]
                          (if (== i n)
                            (when (< cost (.-cost found)) (set! (.-cost found) cost) (set! (.-chosen found) chosen) (set! (.-faults found) faults))
                            (doseq [o (nth cans i)]
                              (let [own (js/Boolean (:refused o))
                                    c0 (+ cost (dear o) (if own FAULT 0))]
                                (when (< c0 (.-cost found))
                                  (let [r (reduce (fn [acc j]
                                                    (when acc
                                                      (let [x (pair j (nth chosen j) i o)]
                                                        (cond (nil? (:rule x)) {:cost (+ (:cost acc) (:cost x)) :faults (:faults acc)}
                                                              (or force (nth pinned i) (nth pinned j)) {:cost (+ (:cost acc) FAULT) :faults (conj (:faults acc) x)}
                                                              :else nil))))
                                                  {:cost c0 :faults (if own (conj faults (:refused o)) faults)} (range i))]
                                    (when r (go (inc i) (conj chosen o) (:cost r) (:faults r)))))))))]
                 (go 0 [] 0 [])
                 (when (.-chosen found) {:chosen (.-chosen found) :cost (.-cost found) :faults (.-faults found)})))
        ;; (every way: a figure or the note held, in each voice, all going together two by two)
        all (mapv (fn [h f m] (if (and m (== (:id m) GIVEN)) [m] (into [h] f))) held free mine)
        fits (memoize (fn [i j] (mapv (fn [p] (mapv (fn [q] (nil? (:rule (pair i p j q)))) (nth all j))) (nth all i))))
        ways (fn ways [i chosen]
               (if (== i n)
                 1
                 (let [rows (mapv (fn [c j] (nth (fits j i) c)) chosen (range i))]
                   (loop [x 0 sum 0]
                     (if (== x (count (nth all i)))
                       sum
                       (let [at x]
                         (recur (inc x) (if (.every rows (fn [row] (nth row at))) (+ sum (ways (inc i) (conj chosen at))) sum))))))))]
    {:best best :ways (fn [] (ways 0 [])) :pair pair}))

;; ───────── who moves ─────────

(defn- way "A voice's way to its next note, as the tables name it." [semitones]
  (let [d (js/Math.abs semitones)] (cond (== d 0) "same" (<= d 2) "step" (<= d 4) "third" (<= d 7) "fourth-fifth" :else "more")))
(def ^:private way-words {:same "a note repeated" :step "a step to go" :third "a 3rd to fill" :fourth-fifth "a 4th or 5th to go" :more "a wide leap to go"})

(def ^:private by-way "How often each voice moves on each way, whatever else: {\"tenor|third\" [times moved, times]}."
  (reduce (fn [m [k [a n]]] (let [[v w] (.split k "|") kk (str v "|" w) [x y] (get m kk [0 0])] (assoc m kk [(+ x a) (+ y n)])))
          {} (js/Object.entries (:rates SHARING_TABLES))))

(defn rate
  "How often Bach's voice moves there: :p, from [:moved :times] where it has the same way to go, was moving or not, and as
   many voices below it move; leaning on the way alone where that was met seldom."
  [role semitones was below]
  (let [r (if (.startsWith role "inner") "tenor" role) w (way semitones)
        [a n] (get (:rates SHARING_TABLES) (str r "|" w "|" (if was "moved" "still") "|" (min 2 below)) [0 0])
        [x y] (get by-way (str r "|" w) [1 10])]
    {:p (/ (+ a (* 4 (/ (+ x 0.5) (+ y 1)))) (+ n 4)) :moved x :times y :way w}))

(defn- in? [set i] (not (== 0 (bit-and set (bit-shift-left 1 i)))))
(defn- size [set] (loop [s set n 0] (if (== s 0) n (recur (bit-shift-right s 1) (+ n (bit-and s 1))))))

(defn- counted
  "What a set of voices moving costs by the chorales' counts, after another: each voice asked from the bass up."
  [voices t before set]
  (loop [i (dec (count voices)) below 0 cost 0]
    (if (< i 0)
      cost
      (let [{:keys [role midis]} (nth voices i) moves (in? set i)
            {:keys [p]} (rate role (- (nth midis (inc t)) (nth midis t)) (in? before i) below)]
        (recur (dec i) (if moves (inc below) below) (- cost (/ (js/Math.log (if moves p (- 1 p))) 2)))))))

(defn- sharing-cost "What a set of voices moving costs on a quarter, after another, by a sharing and at a level (or none)." [sharing level voices t before set]
  (+ (* (:counted sharing) (counted voices t before set))
     (nth (or (:moving sharing) [0 0 0 0 0]) (min 4 (size set)))
     (nth (or (:moving level) [0 0 0 0 0]) (min 4 (size set)))
     (* (or (:again sharing) 0) (size (bit-and before set)))
     (reduce (fn [s i] (+ s (if (in? set i) (or (get (or (:voices sharing) {}) (:role (nth voices i))) 0) 0))) 0 (range (count voices)))))

(defn- who-moves
  "The voices that move on each quarter, a set each: the least cost over the whole phrase, among the sets some figures of
   theirs go together for. can: a quarter → {set best}."
  [sharing levels voices can]
  (let [n (count can)
        ;; (from the last quarter back: the least cost of the rest after each set, and the set that begins it)
        table (loop [t (dec n) rest nil out ()]
                (if (< t 0)
                  (vec out)
                  (let [at t after rest sets (mapv js/Number (js/Object.keys (nth can at)))
                        row (into {} (for [before (range (bit-shift-left 1 (count voices)))]
                                       [before (reduce (fn [m s]
                                                         (let [c (+ (sharing-cost sharing (nth levels at) voices at before s)
                                                                    (* FAULT (count (:faults (get (nth can at) s))))
                                                                    (if after (:cost (get after s)) 0))]
                                                           (if (< c (:cost m)) {:cost c :set s} m)))
                                                       {:cost js/Infinity :set 0} sets)]))]
                    (recur (dec t) row (cons row out)))))]
    (:sets (reduce (fn [{:keys [before sets]} t] (let [s (:set (get (nth table t) before))] {:before s :sets (conj sets s)}))
                   {:before 0 :sets []} (range n)))))

;; ───────── the phrase ─────────

(defn- prepare [phrase l k opts]
  (let [style (F/by-id F/styles (:style opts)) movement (F/by-id F/movements (or (:movement opts) (F/recommended (:id style))))
        voices (voices-of phrase l (or (:inner opts) [])) quarters-of (range (dec (count (:bass l))))
        ;; (a level a quarter, the last one going on; how those that move do is the level's, unless one is asked)
        level-at (fn [t] (let [x (:level opts) y (if (js/Array.isArray x) (nth x (min t (dec (count x)))) x)] (when (some? y) (.find levels (fn [z] (== (:level z) y))))))
        levels-of (mapv level-at quarters-of)
        movement-of (mapv (fn [z] (if (and z (:movement z) (nil? (:movement opts))) (F/by-id F/movements (:movement z)) movement)) levels-of)
        own (or (:own opts) {}) silent (or (:silent opts) []) silent? (fn [v] (fn [t] (.includes silent (place (:role v) t))))
        above (assoc (F/read-above phrase l k []) :key k)
        by-voice (mapv (fn [v] (as-given above v (voice-options above phrase v style) own (silent? v))) voices)
        ;; (a figure fixed that the quarter does not have, with another filling, is not asked for)
        fixed (into {} (for [[v i] (map vector voices (range (count voices))) t (range (dec (:n above)))
                             :let [p (place (:role v) t) asked (get (or (:fixed opts) {}) p) quiet (silent? v)
                                   x (cond (quiet t) "holds" (get own p) GIVEN (and (quiet (inc t)) asked) "holds" :else asked)]
                             :when (and x (or (== x "moves") (== x "holds") (some #(== (:id %) x) (nth (nth by-voice i) t))))]
                         [p x]))
        sets (range (bit-shift-left 1 (count voices)))
        quarters (vec (for [t (range (dec (:n above)))]
                        (let [here t]
                          (quarter voices (mapv #(nth % here) by-voice)
                                   (fn [o] (+ (:cost o) (F/movement-cost (nth movement-of here) (nth (:strong phrase) here) o)))
                                   (mapv (fn [v] (let [x (get fixed (place (:role v) here))] (if (== x HELD) "holds" x))) voices)))))
        can (vec (map-indexed
                  (fn [t q]
                    (into {} (for [s sets
                                   :when (every? (fn [i] (let [x (get fixed (place (:role (nth voices i)) t))]
                                                           (cond (nil? x) true (or (== x "holds") (== x HELD)) (not (in? s i)) :else (in? s i))))
                                                 (range (count voices)))
                                   :let [b ((:best q) s false)] :when b]
                               [s b])))
                  quarters))]
    {:style style :movement movement :movements movement-of :levels levels-of :fixed fixed :voices voices :above above :by-voice by-voice :quarters quarters :can can}))

(def ^:private last-prepared #js {:said nil :ready nil})
(defn- prepared
  "All that does not depend on the sharing: the voices, their options, and each quarter's sets with their best figures.
   The last one is kept: a page asks for the proposals, the one chosen and its options together."
  [phrase l k opts]
  (let [said (js/JSON.stringify [(vec (:soprano phrase)) (:strong phrase) (vec (:bass l)) (:figures l) (:chords l) (:keys l) k
                                 (:style opts) (:movement opts) (:inner opts) (:fixed opts) (:level opts) (:own opts) (:silent opts)])]
    (when-not (== said (.-said last-prepared))
      (set! (.-ready last-prepared) (prepare phrase l k opts))
      (set! (.-said last-prepared) said))
    (.-ready last-prepared)))

(defn- written-out [midis chosen]
  (let [n (count midis)]
    (conj (vec (mapcat (fn [o t] (let [ls (lasting o)]
                                   (map-indexed (fn [i m] {:t (+ t (nth (:at o) i)) :d (nth ls i) :midi m :t0 t :added (and (> i 0) (not (== (:id o) GIVEN)))}) (:midis o))))
                       chosen (range (dec n))))
          {:t (dec n) :d 1 :midi (nth midis (dec n)) :t0 (dec n) :added false})))

(defn- share [{:keys [voices quarters can movement movements levels]} sharing]
  (let [sets (who-moves sharing levels voices can) bests (mapv (fn [s t] (get (nth can t) s)) sets (range (count sets)))]
    {:sharing (:id sharing) :name (:name sharing) :why (:why sharing) :movement (:id (or (first movements) movement)) :sets sets
     :voices (vec (map-indexed (fn [i v] (let [chosen (mapv #(nth (:chosen %) i) bests)]
                                           {:role (:role v) :chosen (mapv :id chosen) :moving (mapv #(in? % i) sets) :notes (written-out (:midis v) chosen)}))
                               voices))
     :moving (reduce + 0 (map size sets))
     :warnings (vec (mapcat (fn [b t] (map (fn [f] {:t t :rule (:rule f) :why (:why f)}) (:faults b))) bests (range (count bests))))}))

(defn- all-ways [{:keys [quarters]}] (reduce (fn [p q] (* p (js/BigInt ((:ways q))))) (js/BigInt 1) quarters))

(defn shared
  "A phrase's movement shared among its voices: {:sharing :name :why :movement (the first quarter's, where a level sets it) :sets (who moves on each quarter, a bit a
   voice) :voices [{:role :chosen (each quarter's figure) :moving [bool …] :notes}] (from the top down) :moving (how many
   figures) :ways (a BigInt: how many ways the rules leave) :warnings [{:t :rule :why}]}. opts: :inner (the voices that
   fill it), :style (figuration.edn's), :movement (figuration.edn's, how those that move do; the style's without one),
   :sharing (an id; the style's without one), :level (sharing.edn's, a number, or one a quarter: how much moves), :own
   ({\"soprano:3\" [{:at 0.5 :midi 74}]}: notes of its own a voice brings inside a quarter, kept and heard by the others),
   :silent ([\"alto:0\"]: where a voice rests), :count (false: the ways are not counted), :fixed {\"tenor:3\" \"moves\" | \"holds\" | a figure's id}, the musician's: kept
   even where a rule refuses it, with a warning."
  [phrase l k opts]
  (let [ready (prepared phrase l k opts)]
    (assoc (share ready (F/by-id sharings (or (:sharing opts) (recommended (:id (:style ready)))))) :ways (when-not (== (:count opts) false) (all-ways ready)))))

(defn proposals
  "One a sharing, as shared gives it, each another music: the one the style recommends first (:recommended). One that moves
   nothing, or that is already there, is left out."
  [phrase l k opts]
  (let [ready (prepared phrase l k opts) ways (all-ways ready) best (recommended (:id (:style ready))) seen (js/Set.)]
    (filterv (fn [p] (let [s (js/JSON.stringify (mapv :chosen (:voices p)))]
                       (when-not (or (== (:moving p) 0) (.has seen s)) (.add seen s) true)))
             (mapv (fn [s] (assoc (share ready s) :recommended (== (:id s) best) :ways ways))
                   (sort-by #(if (== (:id %) best) 0 1) sharings)))))

(defn options
  "What each voice can carry on each quarter: [{:role :quarters [{:rate (how often Bach's voice moves there) :figures
   [option …]} …]} …]; a figure that no rule of its own refuses but that goes with none of what the other voices play in
   chosen (shared's) says so in :against {:rule :why}."
  [phrase l k opts]
  (let [{:keys [voices by-voice quarters can] :as ready} (prepared phrase l k opts)
        now (share ready (F/by-id sharings (or (:sharing opts) (recommended (:id (:style ready))))))
        on (mapv (fn [s t] (:chosen (get (nth can t) s))) (:sets now) (range (count (:sets now))))]
    (vec (map-indexed
          (fn [i v]
            {:role (:role v)
             :quarters (vec (map-indexed
                             (fn [t os]
                               (let [others (nth on t) pair (:pair (nth quarters t))
                                     below (count (filterv #(> (count (:midis %)) 1) (.slice others (inc i))))
                                     was (and (> t 0) (nth (:moving (nth (:voices now) i)) (dec t)))
                                     r (rate (:role v) (- (nth (:midis v) (inc t)) (nth (:midis v) t)) was below)]
                                 {:rate (assoc r :words (get way-words (:way r)))
                                  :figures (mapv (fn [o] (assoc o :against
                                                                (or (some (fn [j] (when-not (== j i)
                                                                                    (let [x (if (< j i) (pair j (nth others j) i o) (pair i o j (nth others j)))]
                                                                                      (when-not (nil? (:rule x)) x))))
                                                                          (range (count others)))
                                                                    nil)))
                                                 os)}))
                             (nth by-voice i)))})
          voices))))

;; ───────── as Study 91's contract ─────────

(defn- set-id [voices set] (let [in (filterv some? (map-indexed (fn [i v] (when (in? set i) (:role v))) voices))] (if (== (count in) 0) "nobody" (.join in "+"))))

(defn- voice-claims "Why a set costs what it costs, a claim a voice that moves." [voices t before set sharing cost]
  (let [at (str "quarter " (inc t))
        said (filterv some? (map-indexed (fn [i v]
                                           (when (in? set i)
                                             (let [r (rate (:role v) (- (nth (:midis v) (inc t)) (nth (:midis v) t)) (in? before i) 0)]
                                               (str "the " (:role v) " has " (get way-words (:way r)) ": there Bach's moves " (js/Math.round (* 100 (/ (:moved r) (:times r)))) " times in 100"))))
                                         voices))]
    [{:claim (str (set-id voices set) " moves") :by (:id sharing) :at at :rule (:id sharing) :cost cost
      :why (if (== (count said) 0) "every voice holds its note" (.join said "; "))}]))

(defn trace
  "The sharing as entries of the contract: who moves, one a quarter, and then each voice's figure on each quarter; what
   was chosen, among what, what was refused and why. opts: shared's."
  [phrase l k opts]
  (let [{:keys [voices by-voice quarters can style movements levels fixed] :as ready} (prepared phrase l k opts)
        sharing (F/by-id sharings (or (:sharing opts) (recommended (:id style)))) now (share ready sharing) sets (:sets now)
        warned (fn [t pred] (let [w (filterv #(and (== (:t %) t) (pred %)) (:warnings now))] (when (> (count w) 0) (.join (mapv :why w) "; "))))
        mine (fn [i t] (js/Boolean (get (or (:fixed opts) {}) (place (:role (nth voices i)) t))))
        all (range (bit-shift-left 1 (count voices)))]
    (into
     (vec (map-indexed
           (fn [t s]
             (let [before (if (> t 0) (nth sets (dec t)) 0) here (nth can t)
                   alt (fn [x] (let [c (sharing-cost sharing (nth levels t) voices t before x)]
                                 {:id (set-id voices x) :label (set-id voices x) :topos (:id sharing) :cost c :claims (voice-claims voices t before x sharing c)}))
                   ok (vec (sort-by :cost (mapv #(alt (js/Number %)) (js/Object.keys here))))
                   no (filterv #(not (js/Boolean (get here %))) all)
                   by-me (some #(mine % t) (range (count voices))) w (warned t (fn [_] true))]
               (cond-> {:step "sharing" :place {:id (str "who " (inc t)) :label (str "quarter " (inc t) ", who moves")}
                        :chosen (set-id voices s) :by (if by-me "musician" "engine") :remain (count ok)
                        :why (if by-me "as the musician fixed it, and the rest at the least cost" (str (:name sharing) (when (nth levels t) (str ", at level " (:level (nth levels t)))) ": the least cost over the phrase"))
                        :alternatives ok
                        :refused (mapv (fn [x]
                                         (let [f (first (or (:faults ((:best (nth quarters t)) x true)) []))
                                               fault (or f {:rule "sharing/fixed" :why "not what the musician fixed on this quarter"})]
                                           {:id (set-id voices x) :label (set-id voices x) :topos (:id sharing)
                                            :claims [{:claim (str (set-id voices x) " moves") :by (:id sharing) :at (str "quarter " (inc t))
                                                      :rule (:rule fault) :why (:why fault) :refused true}]}))
                                       no)}
                 (js/Boolean w) (assoc :warning w))))
           sets))
     (for [t (range (count sets)) i (range (count voices))]
       (let [v (nth voices i) moves (in? (nth sets t) i) os (nth (nth by-voice i) t) id (nth (:chosen (nth (:voices now) i)) t)
             claim (fn [o] (let [c {:claim (str (:mould o) " on " (:cell o)) :by (:id style) :at (str "quarter " (inc t) ", " (:role v))}]
                             (if (js/Boolean (:refused o)) (assoc c :rule (:rule (:refused o)) :why (:why (:refused o)) :refused true)
                                 (assoc c :rule (:mould o) :why (:why o) :cost (:cost o)))))
             alt (fn [o] {:id (:id o) :label (.join (:names o) " ") :topos (:mould o) :cost (:cost o) :claims [(claim o)]})
             of (if moves (filterv #(not (== (:id %) HELD)) os) (filterv #(== (:id %) HELD) os))
             left (filterv #(or (== (:id %) id) (not (js/Boolean (:refused %)))) of)
             own (.find of (fn [o] (== (:id o) id))) w (when (mine i t) (warned t (fn [_] true)))]
         (cond-> {:step "figuration" :place {:id (str (:role v) " " (inc t)) :label (str "quarter " (inc t) ", " (:role v))}
                  :chosen id :by (if (== (get fixed (place (:role v) t)) id) "musician" "engine") :remain (count left)
                  :why (cond (== id GIVEN) "what was given" (== (get fixed (place (:role v) t)) id) "fixed by the musician"
                             moves (str (:name (nth movements t)) ": the least cost in the style of " (:name style) ", together with the other voices")
                             :else "it holds while others move, or all rest")
                  :alternatives (mapv alt left) :refused (mapv alt (filterv #(not (.includes left %)) of))}
           (or (js/Boolean (:refused own)) (js/Boolean w)) (assoc :warning (or w (:why (:refused own))))))))))

(defn- pins-of "The contract's pins, {entry id}, as what is fixed: a quarter's set fixes every voice of it." [voices n pins]
  (let [m (count voices)]
    (reduce (fn [fixed [e id]]
              (let [e (js/Number e)]
                (if (< e n)
                  (let [who (.split id "+")]
                    (reduce (fn [f v] (let [p (place (:role v) e)] (if (nil? (get f p)) (assoc f p (if (.includes who (:role v)) "moves" "holds")) f))) fixed voices))
                  (assoc fixed (place (:role (nth voices (mod (- e n) m))) (js/Math.floor (/ (- e n) m))) id))))
            {} (js/Object.entries pins))))

(defn system "The figuration shared among the voices, as a system of Study 91's contract; :pins {entry id}." [phrase l k opts]
  (let [voices (voices-of phrase l (or (:inner opts) [])) n (dec (count (:bass l)))]
    {:id "figured-bass/sharing" :title "The figuration shared among the voices" :given (str (count voices) " voices of " (inc n) " principal notes, and their chords")
     :moment "written" :topoi [] :pins true
     :run (fn [o] (trace phrase l k (assoc (or opts {}) :fixed (pins-of voices n (or (:pins o) {})))))}))
