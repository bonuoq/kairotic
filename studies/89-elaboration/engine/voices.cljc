;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 89 · step 4: the inner voices, the alto and the tenor between the soprano and the bass (discussion
;; #731).
;;
;; The voices come from bach-4, Study 76's voices over a given soprano and bass (studies/76-continuo/kairotic/rules.mjs,
;; fromOuter): its rules are hard (no parallel 5ths or octaves, the 7th down by step, the leading tone not doubled…)
;; and its costs are Bach's (how his alto and tenor take the tones of each chord, move, lie apart). The figures step 2
;; wrote under its line are obeyed: the voices play the chord the line asks, and do not change it (the order of the
;; ladder: a later step never alters what an earlier one chose). So step 2 asks first whether alto and tenor fit under
;; a line at all (inner-fit, its rule :bass/inner-voices), and step 4 draws among the ways they do.
;;
;; A candidate is one realization of a phrase: {:id :alto :tenor :satb :parts}; how many there are in all is counted
;; exactly, and the alternatives are draws among them, judged by named rules that group bach-4's costs.

(ns voices
  (:require ["./cadences.mjs" :as cad]
            ["../../76-continuo/kairotic/rules.mjs" :as v76]
            ["../../76-continuo/kairotic/realize.mjs" :as real]
            ["../../76-continuo/kairotic/tonal.mjs" :as tonal76]))

;; the chords as bach-4 names them (realize.mjs's ENGINE)
(def engine-figure {"5/3" "5/3" "6/3" "6/3" "6/4" "6/4" "7" "7" "6/5" "6/5" "4/3" "6/4/3" "4/2" "4/2"})

(def no-key {:name ""})

(defn units
  "A line of step 2 as bach-4 reads a bass: a note a quarter, with its key and the chord its figure asks (fig, and the
   chord's pitch classes)."
  [cand place]
  (vec (map-indexed (fn [t m]
                      (let [ch (nth (or (:chords cand) []) t nil)
                            fig (when ch (get engine-figure (:figure ch)))
                            pcs (when ch (real/pcsOf ch))]
                        (cond-> {:midi m :units 1 :strong [(boolean (nth (:strong place) t nil))] :key (nth (:keys cand) t)}
                          fig (assoc :fig fig)
                          pcs (assoc :pcs pcs))))
                    (:bass cand))))

(defn soprano "The phrase's soprano as bach-4 reads it." [place]
  (vec (map-indexed (fn [t m] {:midi m :units 1 :strong [(boolean (nth (:strong place) t nil))]}) (:soprano place))))

;; ───────── a mould's tie: the 7th step 2 wrote held ─────────

(def ranges "Where the alto and the tenor may hold a 7th (MIDI)." {"A" [55 74] "T" [48 67]})

(defn tie-inners
  "The ways an inner voice can hold the 7th of a line's mould (its :tie, step 2's): for alto and tenor (the one Bach's
   holds it most first), each octave of the 7th inside the voice's range, under the soprano and over the bass, held
   from the quarter before and falling to its resolution. Each an inner spec for fromOuter ({:alto [midi or nil a
   quarter]}). None where the line has no tie, or the soprano or the bass holds it."
  [cand place]
  (let [{:keys [from at to pc res voice voices] :as tie} (:tie cand)]
    (when (and tie (nil? voice) (some? res))
      (let [n (count (:bass cand)) sop (:soprano place) bass (:bass cand)
            d (mod (- pc res) 12)]
        (vec (for [v (or (seq voices) ["A" "T"])
                   :let [[lo hi] (get ranges v)]
                   m (range lo (inc hi))
                   :when (and (== (mod m 12) pc)
                              (every? (fn [q] (and (< (nth bass q) m) (< m (nth sop q)))) [from at])
                              (< (nth bass to) (- m d) (nth sop to)))]
               {(if (= v "A") :alto :tenor) (vec (for [q (range n)] (cond (or (== q from) (== q at)) m (== q to) (- m d) :else nil)))}))))))

(defn outer
  "bach-4's voices between the phrase's soprano and a line of step 2, its figures obeyed (nil where bach-4 cannot read
   the line). Kept a line."
  [ctx place cand]
  (cad/per-place ctx place (str "voices " (:id cand)) no-key
                 (fn [] (let [spec {:bass (units cand place) :soprano (soprano place)
                                    :key (last (:keys cand)) :figuresWeight 0 :style style}
                              ties (tie-inners cand place)]
                          (if (seq ties)
                            ;; a mould's 7th held by an inner voice: the first way of holding it under which alto and
                            ;; tenor go on (else the first, where step 2 hears that they stop)
                            (let [obs (keep (fn [inner] (try (v76/fromOuter (assoc spec :inner inner)) (catch :default _ nil))) ties)]
                              (or (first (filter (fn [ob] (let [k (.countWithin ob 4000)] (or (nil? k) (> k 0)))) obs))
                                  (first obs)))
                            (try (v76/fromOuter spec) (catch :default _ nil)))))))

(defn dead-end-why
  "Where alto and tenor cannot go on under a line: its quarter and what bach-4's rules refuse there most."
  [ob]
  (let [d (try (.deadEnd ob) (catch :default _ nil))
        r (when d (first (filter #(not= (first %) "the soprano is given") (:reasons d))))]
    (if d
      (str "quarter " (inc (:unit d)) (when r (str ", " (first r))))
      "further on than bach-4 looks")))

(defn inner-fit
  "Do alto and tenor fit under a line of step 2, its figures obeyed? {:fits true :count n} (n nil when there are too many
   to count in time), or {:fits false :why …}. Kept a line."
  [ctx place cand]
  (cad/per-place ctx place (str "voices fit " (:id cand)) no-key
                 (fn []
                   (let [ob (outer ctx place cand)
                         k (when ob (.countWithin ob 4000))]
                     (cond (nil? ob) {:fits false :why "bach-4 cannot read this line"}
                           (or (nil? k) (> k 0)) {:fits true :count k}
                           :else {:fits false :why (str "no alto and tenor under it obey its figures: " (dead-end-why ob))})))))

;; ───────── a 7th no voice can prepare ─────────
;; Bach prepares the 7th of a chord outside the dominant's family and the diminished 7th's (1 107 prepared dissonances
;; resolved down a step in 1 833 calibration phrases). When its tone is in no voice of the chord before, no voice can
;; hold it in: under such a line (12 held-out chorales, 2 865 lines) the voices fail 9 times in 10 (679 of 745), and
;; at that very 7th in 478 of them.

(defn- pc [x] (mod (mod x 12) 12))

(defn unprepared
  "The quarters of a line of step 2 whose 7th chord, outside the dominant's family and the diminished 7th's, has its
   7th in no tone of the chord before (in the phrase): [{:quarter t :figure f}]."
  [cand]
  (let [chs (or (:chords cand) [])]
    (vec (keep (fn [t]
                 (let [c (nth chs t nil) q (nth chs (dec t) nil)
                       p (when c (real/pcsOf c)) pq (when q (real/pcsOf q))]
                   (when (and p pq (>= (count p) 4))
                     (let [r (pc (nth p 0)) th (pc (- (nth p 1) r)) fi (pc (- (nth p 2) r)) sv (pc (- (nth p 3) r))
                           free (or (and (== th 4) (== sv 10)) (and (== th 3) (== fi 6) (== sv 9)))]
                       (when (and (not free) (not (some #(== (pc %) (pc (nth p 3))) pq)))
                         {:quarter t :figure (:figure c)})))))
               (range 1 (count chs))))))

;; ───────── traits, not faults: what Bach does seldom ─────────
;; bach-4 refuses outright some things Bach's own voices do (its hard rules refuse his real alto and tenor in 43 % of
;; his phrases, his eighths as licence: the leading tone doubled 125, the tenor above the alto 118, alto and tenor more
;; than an octave apart 94 — the first rule refusing each, 2 272 phrases). Here they are traits: each time one sounds
;; it costs −log of how often Bach's voices do it, a quarter at a time. Counted on the calibration chorales (14 516
;; quarters of 1 832 phrases; the chorales corpus, CC BY-NC-SA, whose counts these are: see THIRD_PARTY.md): the tenor
;; above the alto 1.343 %, the alto above the soprano 0.172 %, soprano and alto more than an octave apart 0.427 %, alto
;; and tenor 1.082 %, the leading tone of the quarter's key twice among the four voices 4.051 % (tools/voices.mjs --traits).
;; A 7th chord inverted with a tone left out, which bach-4 refuses (four voices play all of a 6/5, a 6/4/3, a 4/2): the 6/5
;; without its 5th 0.138 %, the 4/2 without its 5th 0.186 %, the 6/4/3 without its 3rd 0.117 % of the quarters (complete:
;; 6.448, 3.362, 2.480 %; a 7 in root position may leave out its 5th in bach-4 already, as Bach does in 2.411 %).
;; (Bach's style for this step is bach-4 with these three as costs: the rules package does not change. A voice under the
;; bass, and the dissonances' resolutions, stay hard: they are bach-4's voice rules, read on quarters.)

(def trait-rates {:tenor-above-alto 0.01343 :alto-above-soprano 0.00172 :soprano-alto-apart 0.00427
                  :alto-tenor-apart 0.01082 :leading-tone-doubled 0.04051
                  :six-five-without-fifth 0.00138 :four-two-without-fifth 0.00186 :six-four-three-without-third 0.00117})

(defn trait-cost [k] (- (js/Math.log (get trait-rates k))))

(defn crossing-cost [N {:keys [x]}]
  (let [c (+ (if (> (.D N (nth x 1)) (.D N (nth x 0))) (trait-cost :alto-above-soprano) 0)
             (if (> (.D N (nth x 2)) (.D N (nth x 1))) (trait-cost :tenor-above-alto) 0))]
    (if (pos? c) {"bach89-crossing" c} {})))

(defn apart-cost [N {:keys [x]}]
  (let [c (+ (if (> (- (.D N (nth x 0)) (.D N (nth x 1))) 7) (trait-cost :soprano-alto-apart) 0)
             (if (> (- (.D N (nth x 1)) (.D N (nth x 2))) 7) (trait-cost :alto-tenor-apart) 0))]
    (if (pos? c) {"bach89-apart" c} {})))

(defn leading-tone-cost [N {:keys [t x]}]
  (let [u (aget (.-B N) t)
        ls (map #(.loc N t %) (into [(tonal76/codeOf3 (.-d u) (or (.-r u) 0))] x))]
    (if (v76/leadingToneDoubled (vec ls) (.. (aget (.-keys N) t) -key -mode) {:sequence (boolean (.-sequence u)) :bassDeg (.locB (aget (.-V N) 0) t)})
      {"bach89-leading-tone" (trait-cost :leading-tone-doubled)}
      {})))

(def left-out
  "The tone an inverted 7th chord may leave out (its interval above the bass, 0 the octave, 2 the 3rd, 5 the 6th), with
   the trait it is."
  {"6/5" [2 :six-five-without-fifth] "4/2" [5 :four-two-without-fifth] "6/4/3" [5 :six-four-three-without-third]})

(defn classes-of [N t x] (js/Set. (map-indexed (fn [i c] (.-cls (.vertical (aget (.-V N) i) t c))) x)))

(defn chord-check
  "bach-4's chord asked, four voices (rules.mjs's `chord`), but an inverted 7th chord may leave out one tone (left-out)."
  [N {:keys [t x]}]
  (when-let [ch (.asked N t)]
    (let [have (classes-of N t x)
          fig (.-chord (aget (.-B N) t))
          left (first (get left-out fig))
          sounds (fn [c] (or (= c 0) (.has have c)))]
      (when (or (not (every? #(or (= % left) (sounds %)) (.-need ch)))
                ;; (left out, the four voices double another tone: the bass's, as Bach does)
                (not (every? #(or (.includes (.-ok ch) %) (and left (= % 0) (not (.has have left))))
                             (js/Array.from have))))
        (str "the chord asked is " fig)))))

(defn incomplete-cost [N {:keys [t x]}]
  (let [ch (.asked N t)
        [left trait] (when ch (get left-out (.-chord (aget (.-B N) t))))]
    (if (and left (not (.has (classes-of N t x) left)))
      {"bach89-incomplete" (trait-cost trait)}
      {})))

;; registered in bach-4's catalogue of costs between the voices (as canon.mjs registers its own), so a style can name them
(aset v76/SOFT_BETWEEN "bach89-crossing" (fn [N] {:id "bach89-crossing" :cost (fn [xx] (crossing-cost N xx))}))
(aset v76/SOFT_BETWEEN "bach89-apart" (fn [N] {:id "bach89-apart" :cost (fn [xx] (apart-cost N xx))}))
(aset v76/SOFT_BETWEEN "bach89-leading-tone" (fn [N] {:id "bach89-leading-tone" :cost (fn [xx] (leading-tone-cost N xx))}))
(aset v76/SOFT_BETWEEN "bach89-incomplete" (fn [N] {:id "bach89-incomplete" :cost (fn [xx] (incomplete-cost N xx))}))
(aset v76/BETWEEN "bach89-chord" (fn [N] {:id "bach89-chord" :check (fn [xx] (chord-check N xx))}))

(def style
  "Step 4's voices: bach-4, the voices free to cross, to lie more than an octave apart, to double the leading tone and to
   leave a tone out of an inverted 7th chord, each paying how seldom Bach does it."
  {:style "bach-4-traits" :version "0.2.0" :extends ["bach-4" "1.20.0"]
   :between [["order" {:within nil :cross true :unison true}] ["leading-tone-doubled" false]
             ["chord" false] ["bach89-chord"]]
   :softBetween [["bach89-crossing"] ["bach89-apart"] ["bach89-leading-tone"] ["bach89-incomplete"]]})

;; ───────── the candidates: realizations ─────────

(def draws "How many realizations a phrase draws (the alternatives; how many there are in all is counted)." 12)

(defn parts-of
  "What each of bach-4's soft rules charges a realization R ({:soprano :alto :tenor}, codes a quarter), summed over its
   quarters: the same costs its engine draws by."
  [ob R]
  (let [P (:P ob) W #js [#js [] #js [] #js []] tot #js {} n (count (:alto R))]
    (loop [t 0]
      (when (< t n)
        (let [x [(nth (:soprano R) t) (nth (:alto R) t) (nth (:tenor R) t)]
              f (.fan P W false)
              c (.find f (fn [y] (and (== (aget (:x y) 0) (nth x 0)) (== (aget (:x y) 1) (nth x 1)) (== (aget (:x y) 2) (nth x 2)))))]
          (when c
            (doseq [k (js/Object.keys (:parts c))]
              (aset tot k (+ (or (aget tot k) 0) (aget (:parts c) k)))))
          (.push (aget W 0) (nth x 0)) (.push (aget W 1) (nth x 1)) (.push (aget W 2) (nth x 2))
          (recur (inc t)))))
    tot))

(defn realizations
  "A phrase's candidates under the line step 2 chose: draws of bach-4's engine (seeded, so told again alike), each
   once, the cheapest first."
  [ctx place cand]
  (cad/per-place ctx place (str "voices draws " (:id cand)) no-key
                 (fn []
                   (let [ob (outer ctx place cand)
                         fit (inner-fit ctx place cand)]
                     (if (and ob (:fits fit))
                       (let [seed (+ 89 (* 7 (count (:soprano place))) (reduce + 0 (:bass cand)))
                             ;; the engine's way (nearly its cheapest, then freer) and some drawn evenly among all the
                             ;; realizations: the engine alone tells nearly the same voices again
                             Rs (keep (fn [j] (try (let [r (real/rng (+ seed j))]
                                                     (cond (zero? j) (.engine ob {:temp 0.05 :r r})
                                                           (< j 5) (.engine ob {:temp 1 :r r})
                                                           (< j 8) (.engine ob {:temp 4 :r r})
                                                           :else (.sample ob r)))
                                                   (catch :default _ nil)))
                                      (range draws))
                             one (fn [R]
                                   (let [alto (vec (map #(.midi ob %) (:alto R)))
                                         tenor (vec (map #(.midi ob %) (:tenor R)))
                                         ps (parts-of ob R)]
                                     {:id (str (.join alto " ") " | " (.join tenor " "))
                                      :alto alto :tenor tenor
                                      :satb (vec (map-indexed (fn [t s] [s (nth alto t) (nth tenor t) (nth (:bass cand) t)]) (:soprano place)))
                                      :chords (.chords ob R)
                                      :parts ps :count (:count fit)}))]
                         (vec (sort-by (fn [c] (reduce + 0 (js/Object.values (:parts c))))
                                       (vals (reduce (fn [m c] (if (contains? m (:id c)) m (assoc m (:id c) c))) {} (map one Rs))))))
                       [])))))

;; ───────── the named rules ─────────
;; Each groups some of bach-4's costs (its soft rules' names, rules.mjs; a voice's own after its name, "alto/motion")
;; under what a musician would call them.

(def groups
  [{:id :voices/spacing :doc "How far apart the voices lie: Bach's spacings of soprano, alto and tenor, neighbours meeting on the unison, the open position."
    :features #{"bach-spacing" "unison" "open"}}
   {:id :voices/roles :doc "Which tone of the chord the alto and the tenor take, as Bach's take them from chord to chord over the bass's move."
    :features #{"bach-roles"}}
   {:id :voices/doubling :doc "Which tone of the chord is doubled."
    :features #{"doubling"}}
   {:id :voices/lines :doc "How the alto and the tenor move: their turns, steps and leaps as Bach's inner voices take them, notes held, returns, hovering, a climax."
    :features #{"bach-turns" "motion" "bach-motion" "leap-size" "tie" "return" "hover" "climax" "novelty"}}
   {:id :voices/against-outer :doc "The inner voices against the soprano and the bass: the intervals they make with them and the perfect ones reached by direct motion."
    :features #{"bach-vertical" "direct-perfect"}}
   {:id :voices/dissonance :doc "The dissonances the inner voices sound, strong and weak, as often as Bach's."
    :features #{"dissonance-map"}}
   {:id :voices/crossing :doc "A voice above the one over it (the tenor above the alto, the alto above the soprano): a trait, as seldom as Bach's (the tenor above the alto in 1.3 % of his quarters)."
    :features #{"bach89-crossing"}}
   {:id :voices/apart :doc "Neighbouring upper voices more than an octave apart: a trait, as seldom as Bach's (alto and tenor in 1.1 % of his quarters, soprano and alto 0.4 %)."
    :features #{"bach89-apart"}}
   {:id :voices/leading-tone :doc "The leading tone doubled: a trait, as seldom as Bach's (4.1 % of his quarters)."
    :features #{"bach89-leading-tone"}}
   {:id :voices/incomplete :doc "An inverted 7th chord with a tone left out (a 6/5 or a 4/2 without its 5th, a 6/4/3 without its 3rd): a trait, as seldom as Bach's (0.1 to 0.2 % of his quarters)."
    :features #{"bach89-incomplete"}}])

(defn feature "A cost's name without its voice: \"alto/motion\" → \"motion\"." [k]
  (let [i (.indexOf k "/")] (if (neg? i) k (.slice k (inc i)))))

(def known (reduce into #{} (map :features groups)))

(defn group-rule
  "A soft rule from a group of bach-4's costs: what they charge the realization (its why: the costs that weigh most)."
  [g]
  {:id (:id g) :kind :soft :doc (:doc g)
   :fn (fn [_ctx cand]
         (let [ps (:parts cand)
               xs (keep (fn [k] (let [v (aget ps k)] (when (and (contains? (:features g) (feature k)) (not (zero? v))) [k v])))
                        (js/Object.keys ps))
               c (reduce + 0 (map second xs))]
           (when (seq xs)
             {:cost c
              :why (fn [] (str "bach-4's "
                               (.join (vec (map (fn [[f v]] (str f " " (.toFixed v 2)))
                                                (take 3 (sort-by #(- (js/Math.abs (second %))) xs))))
                                      ", ")))})))})

(def other-rule
  {:id :voices/other :kind :soft :doc "bach-4's other costs, those no rule above names."
   :fn (fn [_ctx cand]
         (let [ps (:parts cand)
               xs (keep (fn [k] (let [v (aget ps k)] (when (and (not (contains? known (feature k))) (not (zero? v))) [k v])))
                        (js/Object.keys ps))]
           (when (seq xs)
             {:cost (reduce + 0 (map second xs))
              :why (fn [] (str "bach-4's " (.join (vec (map (fn [[f v]] (str f " " (.toFixed v 2))) (take 3 xs))) ", ")))})))})

(def rules (conj (vec (map group-rule groups)) other-rule))

;; ───────── the step ─────────

(defn line-of "The line step 2 chose under phrase i (nil where it chose none)." [ctx i]
  (nth (or (:bass (:fixed ctx)) []) i nil))

(def step
  {:id :voices
   :doc "Under each phrase, between its soprano and the bass step 2 chose, the alto and the tenor: the chord each figure asks, voiced."
   :places (fn [ctx] (:phrases (:given ctx)))
   :candidates (fn [ctx place]
                 (if-let [line (line-of ctx (:index ctx))]
                   (realizations ctx place line)
                   []))
   :rules rules})

(defn problem
  "A chorale's problem with step 4 after the ones it is given (the plan, the cadences and the bass: bass/problem's)."
  [p]
  (update p :steps #(conj (vec %) step)))

(defn count-of
  "How many realizations there are under phrase i's line (nil when too many to count in time, or no line)."
  [ctx i]
  (let [line (line-of ctx i) place (nth (:phrases (:given ctx)) i nil)]
    (when (and line place) (:count (inner-fit (assoc ctx :index i) place line)))))
