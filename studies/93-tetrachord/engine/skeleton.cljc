;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 93 · tetrachord: the skeleton (discussions #353, #731). Four notes going down by step are given, in
;; the upper voice or in the lower one, a whole note each (two half bars; the last one, one); the other voice is found, a
;; note a half bar, by two sets of rules that are already in @kairotic/rules, used as they are:
;;
;;   counterpoint  canon-2 (canon.mjs), the rules of Studies 38–46: two voices, note against note, suspensions
;;   partimento    partimento-1 (rules.mjs), those of Studies 51–59: a voice over a bass, dissonances prepared, or
;;                 passing over a held bass
;;
;; Neither is asked for a whole piece: the rules of how one starts and ends are off, and the last vertical is the
;; style's (:ends). Four notes leave few enough lines to write them all, so nothing here is estimated: the lines each
;; set allows are listed, and each line knows which sets accept it. The Rule of the Octave is read as a mould (does each
;; bass note bear the chord it gives?), not as a law: what it asks and the style refuses — an unprepared 4/2 or 7 — is
;; refused by the rules on dissonance.
;;
;; Compiled by Squint to kairotic/skeleton.mjs (tools/compile.mjs). A note is a code (tonal.mjs: its degree and its
;; alteration in one number); g is what is given (givenOf); U is the other voice's line, a code a half bar; t, a half bar.
;; What is asked of every note of every line (tens of thousands of them) reads its arrays and fields as JavaScript does
;; (aget, .-field), which is faster than nth and a keyword.

(ns skeleton
  (:refer-clojure :exclude [mod name])
  (:require ["../../_shared/packages.mjs" :refer [load]]))

(def ^:private packages
  (js-await (js/Promise.all [(load "rules" "rules.mjs") (load "rules" "canon.mjs") (load "rules" "tonal.mjs") (load "rules" "soft.mjs")])))
(def ^:private rules-js (nth packages 0))
(def ^:private canon (nth packages 1))
(def ^:private tonal (nth packages 2))
(def ^:private soft (nth packages 3))

(def codeOf (.-codeOf tonal))
(def D "A code's degree." (.-codeDegree tonal))
(def A "A code's alteration." (.-codeAlter tonal))
(def mod (.-mod tonal))
(def ^:private fig-class (.-FIG_CLASS tonal))
(def ^:private class-fig (.-CLASS_FIG tonal))

(def N "Half bars." 7)
(def STRONG [0 2 4 6])
(def MODES "The modes by their final on the white keys."
  {:ionian "C" :dorian "D" :phrygian "E" :lydian "F" :mixolydian "G" :aeolian "A"})
(def LETTERS ["C" "D" "E" "F" "G" "A" "B"])
(def RULE_SETS ["counterpoint" "partimento"])

(defn plain [s] (.replace (.replace s "♯" "#") "♭" "b"))
(defn name [K c] (.name K (D c) (A c)))
(defn midi [K c] (.midi K (D c) (A c)))
(defn n-of "How many units g has: its own :n (a melody's), else the tetrachord's seven half bars." [g] (or (.-n g) N))
(defn strong-of "Where g's strong units are: its own :strong (a melody's), else every bar's first half." [g] (or (.-strong g) STRONG))
(defn- weak? "Is unit t of g weak (the second half of a bar, in the tetrachord)?" [g t] (not (.includes (strong-of g) t)))

(defn givenOf
  "What is given: a mode, on its white-key final; which four notes (line: \"tear\", A G F E, whatever the mode; \"final\",
   from the final down to its 5th); and where they are (place: \"above\", the upper voice; \"below\", the bass)."
  [spec]
  (let [{:keys [mode line place] :or {mode "aeolian" line "tear" place "above"}} spec
        final (get MODES mode)]
    (when-not final (throw (js/Error. (str "no such mode: " mode))))
    (let [key {:tonic final :mode mode}
          K (.keyOf tonal key)
          first-letter (if (== line "tear") "A" final)
          above (== place "above")
          ;; (above, from E4 up to C5's line; below, an octave and more under it)
          i (.indexOf LETTERS first-letter)
          octave (if above (if (<= i 2) 5 4) (if (<= i 2) 4 3))
          top (codeOf K (str first-letter octave))
          codes (mapv #(.codeOf3 tonal (- (D top) %) 0) [0 1 2 3])
          low (D (nth codes 3))
          high (D (nth codes 0))]
      {:mode mode :line line :place place :key key :K K :codes codes
       :units (conj (vec (mapcat (fn [c] [c c]) (take 3 codes))) (nth codes 3))
       ;; the other voice: an octave and a 3rd of room, meeting the given one at most in a unison
       :range (if above [(- low 11) (+ low 1)] [(- high 1) (+ high 11)])
       :names (mapv #(name K %) codes)
       :degrees (.join (vec (map-indexed (fn [j c] (let [d (inc (mod (D c) 7))] (if (and (== j 0) (== d 1)) 8 d))) codes)) " ")})))

(defn vertical
  "The interval between two codes, the lower first: its class in steps (0 the octave … 6 the 7th), its size, whether it
   is consonant (in two voices the 4th is not)."
  [K lo hi]
  (let [steps (- (D hi) (D lo))
        cls (mod steps 7)
        semis (- (midi K hi) (midi K lo))
        s (mod semis 12)
        consonant (case cls 0 (== s 0) 4 (== s 7) 2 (or (== s 3) (== s 4)) 5 (or (== s 8) (== s 9)) false)]
    {:steps steps :semis semis :cls cls :consonant consonant
     :perfect (and consonant (or (== cls 0) (== cls 4))) :says (aget class-fig cls)}))

(defn between "The interval between a given note x and the other voice's c, whichever is above." [g x c]
  (if (== (.-place g) "above") (vertical (.-K g) c x) (vertical (.-K g) x c)))

;; (a voice is a list of notes, {:code :on :len …} in eighths)
(defn tie "Adds a note to a voice, or its length to the last one's when it is the same note, held." [voice note]
  (let [before (aget voice (dec (.-length voice)))]
    (if (and before (== (:code before) (:code note)) (== (+ (:on before) (:len before)) (:on note)))
      (aset before "len" (+ (:len before) (:len note)))
      (.push voice note))
    voice))

(defn- low-high "Two lines, the lower voice's first: the given one's and the other's." [g theirs ours]
  (if (== (:place g) "above") [ours theirs] [theirs ours]))

;; ───────── the two sets of rules ─────────
;; each: judge (fn [U t c]) → {:rule :why} or nil, of the note c after the other voice's line U

(defn- counterpoint [g]
  (let [{:keys [units]} g
        [lo hi] (:range g)
        ds (mapv D units)
        voices (.canonVoices canon
                             {:tonic 0 :key (:key g) :k (if (== (:place g) "above") -7 7) :d 0 :b 2 :n (n-of g)
                              :lo (apply js/Math.min ds) :hi (apply js/Math.max ds) :clo lo :chi hi
                              :imitation 0 :given units :spacing (or (.-apart g) 16) :maxHold 2
                              :on {:start false :final false :approach false :cadence false}}
                             "imitation-2")
        comes (:solver (nth (:voices voices) 1))]
    (fn [U t c]
      (if-let [e (.check comes U t c)]
        {:rule "counterpoint/line" :why (.replace e "the comes: " "")}
        (let [X {:W [(.slice units 0 t) U] :t t :x [(nth units t) c]}]
          (some (fn [r]
                  (when-let [why (.check r X)]
                    {:rule (str "counterpoint/" (:id r))
                     :why (.replace (.replace why "the comes" "the other voice") "the dux" "the given voice")}))
                (:between voices)))))))

;; (its rules of a piece's edges off, the figures left to the moulds; ro false: no tritone unprepared)
(def ^:private partimento-rules
  (filterv #(not (.includes ["edges" "figures" "from-bass" "range"] %)) (mapv first (get-in rules-js ["STYLES" "partimento-1" "rules"]))))
;; (when the bass is what is found: the rules read the given upper voice over it, and the bass's own line keeps the
;; melodic ones: its notes in the mode, its intervals, its turn after a leap)
(def ^:private bass-rules ["scale" "hold" "intervals" "leaps" "ficta"])

(def ^:private rules-by-id (.-RULES rules-js))
(defn- rule-over "Rule id of rules.mjs over a bass's world." [id world opts]
  ((aget rules-by-id id) world opts))

(defn- bass-notes
  "A bass's codes as rules.mjs reads a bass: strong where g's units are, in the key g has there (a melody's :keys, the
   local key of each unit), struck where struck? says."
  [g codes struck?]
  (let [keys (.-keys g)]
    (.map codes (fn [c t] (cond-> {:d (D c) :r (A c) :strong (not (weak? g t)) :struck (struck? t c)}
                            keys (assoc :key (aget keys t)))))))

;; (a melody given above is given: of partimento-1 it is asked only what lies between it and the bass, not how it moves
;; itself — the tetrachord's four notes step, so for them the two are the same)
(def ^:private between-rules ["dissonance" "parallels"])

(defn- rules-over [g bass]
  (let [world (.overBassWorld rules-js (.-K g) bass {})
        ids (if (== (.-line g) "melody") between-rules partimento-rules)]
    {:world world :n (n-of g) :rules (mapv #(rule-over % world (if (== % "parallels") {:structural true} {})) ids)}))

(defn- ask
  "Every rule at t after U; \"the work does not end…\" is said only of the last unit: a prefix is not an end."
  [{:keys [world rules n]} U t c]
  (let [x (.at world U t c)]
    (some (fn [r]
            (let [why (.check r x)]
              (when (and why (not (and (< t (dec n)) (.includes why "does not end"))))
                {:rule (str "partimento/" (:id r)) :why why})))
          rules)))

(defn- in-chord? "Does an interval's class sound in a chord's figures (\"6/5/3\")?" [chord cls]
  (.some (.split chord "/") (fn [f] (== (fig-class (js/Number f)) cls))))

(defn- octave-chord
  "The chord a partimento player takes over a bass with no figures (rules.mjs's octaveDefault): the Rule of the Octave's
   where it goes by step, a 5/3 where it leaps, a 6/3 on the 7th degree. bass: its strong notes, one a bar."
  [K bass i]
  (let [notes (mapv (fn [c] {:d (D c) :r (A c)}) bass)]
    (.octaveDefault rules-js K (mapv (fn [_] {}) notes) notes i 3)))

(defn- figures-judge
  "The upper voice sounds in the chord of the Rule of the Octave on the strong half bars (a suspension stands for the
   note it goes to). A chord is known when the bass's next strong note is, so each is asked for a bar later."
  [g]
  (let [{:keys [K units]} g
        n (n-of g) S (strong-of g) last-bar (dec (count (filterv #(< % n) S)))]
    (fn [U t c]
      (let [end (== t (dec n)) bar (.indexOf S t)]
        (when (or end (pos? bar))
          (let [[lo hi] (low-high g units (conj U c))
                bass (mapv #(nth lo %) (filterv #(<= % t) S))
                ;; (the bar whose chord is known now: the one before a strong unit; at the end, the last as well)
                upto (count bass)]
            (some (fn [i]
                    (let [u (nth S i)
                          ;; (the first and the last bear a 5/3 in a piece; four notes are a tract of one, so there a 6/3 does as well)
                          chord (if (or (== i 0) (== i last-bar)) "6/5/3" (octave-chord K bass i))
                          v (vertical K (nth lo u) (nth hi u))
                          cls (if (or (:consonant v) (== u (dec n))) (:cls v) (:cls (vertical K (nth lo (inc u)) (nth hi (inc u)))))]
                      (when-not (or (== cls 0) (in-chord? chord cls))
                        {:rule "partimento/figures"
                         :why (str "over " (name K (nth lo u)) " a partimento player takes " chord ", with no " (aget class-fig cls))})))
                    (cond (and end (neg? bar)) [(dec upto)]
                        end (if (pos? bar) [(dec bar) bar] [bar])
                        :else [(dec bar)]))))))))

(defn- partimento [g]
  (let [{:keys [K units]} g
        [least most] (:range g)
        above (== (:place g) "above")
        figures (figures-judge g)
        far (fn [t c]
              (let [d (D c) gap (if above (- (D (nth units t)) d) (- d (D (nth units t))))]
                (cond (or (< d least) (> d most)) {:rule "partimento/range" :why "out of range"}
                      (< gap 0) {:rule "partimento/range" :why "the voices cross"}
                      (> gap (or (.-apart g) 16)) {:rule "partimento/range" :why "too far apart"})))]
    (if-not above
      (let [over (rules-over g (bass-notes g units (fn [t _] (not (weak? g t)))))]
        (fn [U t c] (or (far t c) (ask over U t c) (figures U t c))))
      (fn [U t c]
        (or (far t c)
            ;; (said at once, before its world is made: the upper voice is held on the weak half bar, so nothing passes there)
            (when (and (pos? t) (weak? g t) (not (== (nth U (dec t)) c)) (not (:consonant (between g (nth units t) c))))
              {:rule "partimento/dissonance" :why "a dissonance on a weak unit: over a held bass"})
            (figures U t c)
            (let [codes (conj U c)
                  bass (bass-notes g codes (fn [u x] (or (== u 0) (not (== (nth codes (dec u)) x)))))
                  own (.overBassWorld rules-js K bass {})
                  x (.at own U t c)]
              (or (some (fn [id]
                          (when-let [why (.check (rule-over id own {}) x)]
                            {:rule (str "partimento/" id) :why (str "the bass: " why)}))
                        bass-rules)
                  (ask (rules-over g bass) (.slice units 0 t) t (nth units t)))))))))

(defn- end-name [f] (case f 8 "an octave" 3 "a 3rd" (str "a " f "th")))

(defn judges
  "The rules of both sets for what is given, with the style's end: {:counterpoint :partimento}, each (fn [U t c]) →
   {:rule :why} | nil."
  [g style]
  (let [ends (mapv #(fig-class %) (:ends style))
        ending (fn [judge]
                 (fn [U t c]
                   (or (judge U t c)
                       (when (== t (dec (n-of g)))
                         (let [v (between g (nth (:units g) t) c)]
                           (when-not (and (:consonant v) (.includes ends (:cls v)))
                             {:rule "style/ends"
                              :why (str "it ends on " (.join (mapv end-name (:ends style)) ", ") ", not a " (:says v))}))))))]
    {:counterpoint (ending (counterpoint g)) :partimento (ending (partimento g))}))

(defn candidates
  "Every note the other voice may take: the mode's in its range, and those musica ficta alters (a melody's g brings its
   own, :others: those of the keys it passes through)."
  [g]
  (let [[lo hi] (:range g)]
    (or (.-others g)
        (vec (for [d (range lo (inc hi)) a [-1 0 1] :when (or (== a 0) (== (.ficta (:K g) d) a))]
               (.codeOf3 tonal d a))))))

;; ───────── what a line costs: soft.mjs's weights, the line's shape and the verticals it makes ─────────

(def ^:private line-weights (assoc (.defaultWeights soft) :alternation 0))

(defn- quality [l h]
  (case (mod (- h l) 7) (0 4) "perfect" (2 5) "imperfect" "dissonant"))

(defn sum "What some costs {rule cost} come to." [parts] (.reduce (js/Object.values parts) (fn [a b] (+ a b)) 0))

(defn costParts
  "What the note c costs after U, by rule. A note held through its bar is the skeleton at rest: it costs nothing, and
   moving inside the bar a little, since the movement between two notes is the diminution's to make."
  [g U t c style]
  (let [units (.-units g) weak (and (pos? t) (weak? g t)) n (n-of g)]
    (if (and weak (== (aget U (dec t)) c))
      {}
      (let [weights (or (:weights style) {})
            v (between g (aget units t) c)
            discord (not (:consonant v))
            ;; (the last 3rd is major where the mode can raise it: the lament closes on E with its G♯)
            minor (if (and (== t (dec n)) (== (:cls v) 2) (== (mod (:semis v) 12) 3)) (get weights "minor-third-at-the-end" 0) 0)
            ;; (Morley: "the perfect concordes doe not so well beare out the discords as the vnperfect doe")
            after (if (and weak (:perfect v) (not (:consonant (between g (aget units (dec t)) (aget U (dec t))))))
                    (get weights "imperfect-after-discord" 0) 0)
            ds (.map U (fn [x] (D x)))
            ctx {:N n :strong (fn [u] (not (weak? g u))) :quality quality
                 :lowerFirst (if (== (.-place g) "above") (fn [x y] [y x]) (fn [x y] [x y]))
                 :dissonant (fn [] discord) :suspension (and (not weak) discord)}]
        (js/Object.assign {}
                          (when-not (== minor 0) {"minor-third-at-the-end" minor})
                          (when-not (== after 0) {"imperfect-after-discord" after})
                          (.melodicParts soft ds (D c) line-weights)
                          (.verticalParts soft (.map (.slice units 0 t) (fn [x] (D x))) ds (D (aget units t)) (D c) ctx line-weights)
                          (when weak {"inside-the-bar" 2}))))))

;; ───────── what a mould's :when reads of a line ─────────

(defn- octave?
  "The Rule of the Octave (rules.mjs), on the bass's strong notes: does the upper voice sound in the chord it gives? It
   is a rule for a bass that goes by step."
  [g U]
  (let [{:keys [K units]} g
        [lo hi] (low-high g units U)
        S (strong-of g) n (n-of g)
        bass (.map S (fn [t] (aget lo t)))]
    (and (.every bass (fn [c i] (or (== i 0) (== 1 (js/Math.abs (- (D c) (D (aget bass (dec i)))))))))
         (every? (fn [i]
                   (let [t (nth S i)
                         v (vertical K (nth lo t) (nth hi t))
                         ;; (a suspension stands for the note it goes to)
                         cls (if (or (:consonant v) (== t (dec n))) (:cls v) (:cls (vertical K (nth lo (inc t)) (nth hi (inc t)))))]
                     (or (== cls 0) (in-chord? (octave-chord K bass i) cls))))
                 (range (count S))))))

(defn factsOf "What a mould's :when reads of a line." [g U]
  (let [units (.-units g)
        V (.map (strong-of g) (fn [t] (between g (aget units t) (aget U t))))
        bound (mapv #(.-says %) (.filter V (fn [v i] (and (> i 0) (not (.-consonant v))))))]
    {:mode (:mode g) :place (:place g) :line (:degrees g)
     :strong (.join (mapv #(.-says %) V) " ")
     :bound (if (seq bound) (.join bound " ") nil)
     :octave (octave? g U)}))

;; ───────── every line ─────────

(defn- lines-of
  "Every line one judge allows, found by depth: (found U cost) is called with each. fixed: {half-bar code}, the notes the
   musician fixed; free, they are not judged."
  [g judge codes fixed free style found]
  (let [U #js [] n (n-of g)
        go (fn go [cost]
             (let [t (.-length U)]
               (if (== t n)
                 (found U cost)
                 (let [pin (aget fixed t) pinned (some? pin)]
                   (doseq [c (if pinned [pin] codes)]
                     (when (or (and free pinned) (nil? (judge U t c)))
                       (let [cost (+ cost (sum (costParts g U t c style)))]
                         (.push U c)
                         (go cost)
                         (.pop U))))))))]
    (go 0)))

(defn lines
  "Every line of the other voice that a set of rules allows: [{:U codes, :cost, :sets (which allow it)}]. opts: :rules
   (a set's name, \"either\" or \"both\": the lines that both accept), :fixed {half-bar code}, the notes the musician
   fixed, where the rules are not asked (:free) or are (the default), :style."
  [g J opts]
  (let [{:keys [rules fixed free style] :or {rules "either" fixed {} free false style {}}} opts
        both (== rules "both")
        codes (candidates g)
        found (js/Map.)]
    (doseq [set-name (if (or both (== rules "either")) RULE_SETS [rules])]
      (lines-of g (get J set-name) codes fixed free style
                (fn [U cost]
                  (let [k (.join U) had (.get found k)]
                    (if had (.push (:sets had) set-name) (.set found k {:U (.slice U) :cost cost :sets [set-name]}))))))
    (filterv #(or (not both) (== (count (:sets %)) 2)) (js/Array.from (.values found)))))

;; ───────── a melody of any length given above: the bass found under it ─────────
;; (the tetrachord's four notes are few enough to write every line; under a chorale's phrase they are millions, so the
;; cheapest are kept, a unit at a time: a beam)

(defn givenOfLine
  "A melody given above, the bass to be found under it (a chorale's soprano, Study 89): spec {:key {:tonic :mode}, the
   home key; :midis, a note a unit; :strong, a boolean a unit; :keys, the key of each unit ({:tonic :mode}; else the
   home key); :low and :high, the bass's range in MIDI (40 and 62); :apart, how far the voices may be, in steps (20)}."
  [spec]
  (let [{:keys [key midis strong keys low high apart] :or {low 40 high 62 apart 20}} spec
        K (.keyOf tonal key)
        n (count midis)
        keys (or keys (mapv (fn [_] key) midis))
        code-in (fn [m L] (let [dr (.degreeIn tonal K m L)] (when dr (.codeOf3 tonal (:d dr) (:r dr)))))
        units (mapv (fn [m t] (code-in m (nth keys t))) midis (range n))
        lo (:d (.degreeOf tonal K low)) hi (:d (.degreeOf tonal K high))
        ;; (the bass's notes: those of every key the melody passes through, spelt as each spells them, in the range)
        codes (vec (sort (into #{} (for [L (into #{} (map #(str (:tonic %) " " (:mode %)) keys))
                                         :let [[tn md] (.split L " ") KL (.keyOf tonal {:tonic tn :mode md})]
                                         d (range -14 21) r (if (.mutable KL d) [0 1] [0])
                                         :let [m (.midi KL d r) c (code-in m {:tonic tn :mode md})]
                                         :when (and c (<= low m high))]
                                     c))))]
    {:mode (:mode key) :line "melody" :codes units :place "above" :key key :K K :n n :units units :keys keys :apart apart
     :strong (filterv #(nth strong %) (range n)) :range [lo hi] :others codes
     :names (mapv #(name K %) units) :degrees ""}))

(defn bestLines
  "The cheapest lines of the bass each set of rules allows under g (givenOfLine), found a unit at a time keeping the
   width cheapest ways so far (a beam: not every line, and a line it lets go may have been the cheapest in the end):
   [{:U codes, :cost, :sets}], cheapest first. opts: :width (200), :allow {unit [codes]}, what a unit may be (the
   cadence's notes, step 1's), :style, :rules (as lines')."
  [g J opts]
  (let [{:keys [width allow style rules] :or {width 200 allow {} style {} rules "either"}} opts
        both (== rules "both")
        codes (candidates g) n (n-of g)
        found (js/Map.)]
    (doseq [set-name (if (or both (== rules "either")) RULE_SETS [rules])]
      (let [judge (get J set-name)
            beam (loop [t 0 beam [{:U [] :cost 0}]]
                   (if (or (== t n) (empty? beam))
                     beam
                     (let [cs (or (get allow t) (aget allow t) codes)
                           next (vec (for [{:keys [U cost]} beam c cs
                                           :when (nil? (judge U t c))]
                                       {:U (conj U c) :cost (+ cost (sum (costParts g U t c style)))}))]
                       (recur (inc t) (vec (take width (sort-by :cost next)))))))]
        (doseq [{:keys [U cost]} beam]
          (let [k (.join U) had (.get found k)]
            (if had (.push (:sets had) set-name) (.set found k {:U U :cost cost :sets [set-name]}))))))
    (vec (sort-by :cost (filterv #(or (not both) (== (count (:sets %)) 2)) (js/Array.from (.values found)))))))
