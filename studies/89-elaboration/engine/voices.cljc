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
            ["../../76-continuo/kairotic/realize.mjs" :as real]))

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

(defn outer
  "bach-4's voices between the phrase's soprano and a line of step 2, its figures obeyed (nil where bach-4 cannot read
   the line). Kept a line."
  [ctx place cand]
  (cad/per-place ctx place (str "voices " (:id cand)) no-key
                 (fn [] (try (v76/fromOuter {:bass (units cand place) :soprano (soprano place)
                                             :key (last (:keys cand)) :figuresWeight 0})
                             (catch :default _ nil)))))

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
    :features #{"dissonance-map"}}])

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
