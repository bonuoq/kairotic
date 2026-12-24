;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 89 · step 2, the whole bass (discussion #731).
;;
;; Under each phrase, the bass from its first quarter to the fermata, inside what step 1 chose: the cadence's key, the
;; bass of its last two quarters and the chords over them. What step 1 left as holes this step fills: the quarter before
;; the cadence (any bass the cadence's formula admits there: its family) and the register of every note (step 1 chose
;; pitch classes, not octaves).
;;
;; The candidates come from the bridge of Study 63 (studies/76-continuo/kairotic/under.mjs): the lattice of every bass
;; and chord under the soprano, with the costs counted from Bach's chorales, step 1's choices given to it as what each
;; quarter must be (allowAt, keysAt). Its best lines, drawn, are this step's candidates; the named rules below read what
;; each of the bridge's costs weighs along a line, grouped as a musician would name them, so each can be weighed or
;; switched off on the page. A rule's weight re-ranks the lines the bridge drew; it does not draw new ones (that is the
;; bridge's own weights, which this step leaves as Study 76 tuned them).

(ns bass
  (:require ["./core.mjs" :as core]
            ["./tonal.mjs" :as t]
            ["./cadences.mjs" :as cad]
            ["../../76-continuo/kairotic/under.mjs" :as under]
            ["../../76-continuo/kairotic/continuo.mjs" :as continuo]))

(def names
  "The bridge's names of the twelve tonics (a key is written \"F# major\", \"Bb minor\")."
  ["C" "C#" "D" "Eb" "E" "F" "F#" "G" "Ab" "A" "Bb" "B"])

(defn key-text "A key as the bridge writes it." [k] (str (nth names (t/tonic-pc k)) " " (:mode k)))

(defn bridge-key "A key as the bridge reads it." [k] {:tonic (nth names (t/tonic-pc k)) :mode (:mode k)})

(defn root-pc "The pitch class of chord name ch's root in key k (nil for a name with no root in tonal.cljc)." [k ch]
  (when-let [r (get t/roots ch)] (t/pc (+ (t/semis r) (t/tonic-pc k)))))

;; ───────── what step 1 left open ─────────

(defn quarters
  "The quarters of a phrase of n quarters that a cadence fills, its last chord arriving hold quarters before the end:
   [antepenultimate penultimate last …held]."
  [n hold]
  (vec (range (- n 3 hold) n)))

(defn members
  "The cadences of cad's family: every candidate of step 1 of the same formula (same key, type, figure, hold and last
   two basses), which is what step 1 chose; which member, this step's."
  [ctx place c]
  (let [home (:key (:given ctx))
        all (cad/per-place ctx place "candidates" home (fn [] (cad/candidates home (:soprano place))))
        same? (fn [x] (and (== (:name (:key x)) (:name (:key c))) (== (:type x) (:type c)) (== (:formula x) (:formula c))
                           (== (:figure x) (:figure c)) (== (:hold x) (:hold c))
                           (== (nth (:bass x) 1) (nth (:bass c) 1)) (== (nth (:bass x) 2) (nth (:bass c) 2))))]
    (filterv same? all)))

(defn step1-ctx
  "The context step 1 judged phrase i in (what the cadences before it chose, the plan), for judging its members again."
  [ctx place style]
  (let [i (:index ctx)]
    (assoc ctx :chosen (subvec (vec (:cadences (:fixed ctx))) 0 i) :pinned {} :place place :style style)))

(defn member-costs
  "What step 1 charges each member of cad's family, by the pitch class of its bass before the cadence: the cheapest
   member over that note, judged again by step 1's rules (cstep's) in style; a member a hard rule refuses is left out.
   {pc cost}, kept for the phrase, the cadence and the style."
  [cstep ctx place c style]
  (cad/per-place ctx place (str "members " (:id c) " " (js/JSON.stringify (clj->js style))) (:key c)
                 (fn []
                   (let [cx (step1-ctx ctx place style)
                         st (core/effective style (:rules cstep))]
                     (reduce (fn [m x]
                               (let [j (core/judge (:rules cstep) st cx x) pc (first (:abs x))]
                                 (if (or (:refused j) (and (contains? m pc) (<= (get m pc) (:cost j)))) m (assoc m pc (:cost j)))))
                             {} (members ctx place c))))))

(defn family
  "The pitch classes the bass may take on the quarter before the cadence: those of the members of cad's family that
   step 1's rules do not refuse (as the style has them by default), and cad's own."
  [cstep ctx place c]
  (vec (distinct (conj (map js/Number (keys (member-costs cstep ctx place c {:weights {} :off [] :on []}))) (first (:abs c))))))

(defn constraints
  "What each of the cadence's quarters must be for the bridge: {quarter (fn [state] → bool)}, and their keys. With
   loose, the bass alone (no chord over it): where the bridge has no line under the chords step 1 chose."
  [cstep ctx place c loose]
  (let [n (count (:soprano place)) h (or (:hold c) 0) [q0 q1 q2 & held] (quarters n h)
        k (:key c) [_ p f] (:abs c)
        pen-roots (set (keep #(root-pc k %) (nth (:chords c) 1)))
        fin-root (root-pc k (first (nth (:chords c) 2)))
        fam (set (family cstep ctx place c))
        pc-of (fn [st] (t/pc (:b st)))
        allow (into {q0 (fn [st] (contains? fam (pc-of st)))
                     q1 (fn [st] (and (== (pc-of st) p) (or loose (empty? pen-roots) (contains? pen-roots (:root st)))))
                     q2 (fn [st] (and (== (pc-of st) f) (or loose (nil? fin-root) (== (:root st) fin-root))))}
                    (map (fn [q] [q (fn [st] (== (pc-of st) f))]) held))
        kt (key-text k)]
    {:allowAt allow :keysAt (into {} (map (fn [q] [q kt]) (quarters n h))) :family fam}))

;; ───────── the bridge's lines ─────────

(def draws "How many lines the bridge draws for a phrase (the distinct ones are the candidates)." 32)

(defn line-cost "What a line costs in the bridge, under its weights w: each part times its weight." [w parts]
  (reduce (fn [acc [k v]] (+ acc (* (or (aget w k) 0) v))) 0 (js/Object.entries parts)))

(defn lines
  "The bridge's lines under a phrase, inside cadence c: drawn with a fixed seed, the same bass once (its cheapest
   reading), cheapest first. Each {:id :bass :figures :chords :keys :parts :weights :cost :loose}."
  [cstep ctx place c]
  (let [home (:key (:given ctx))
        build (fn [loose]
                (let [{:keys [allowAt keysAt]} (constraints cstep ctx place c loose)]
                  (under/underBridge {:soprano (:soprano place) :key (bridge-key home) :strong (or (:strong place) [])
                                      :continuo continuo :allowAt allowAt :keysAt keysAt :learn true})))
        u0 (build false)
        loose (not (.-possible u0))
        u (if loose (build true) u0)]
    (if (not (.-possible u))
      []
      (let [r (core/rng 89) w (.-weights u) best (js/Map.)]
        (dotimes [_ draws]
          (when-let [d (.draw u r)]
            (let [id (.join (.-bass d) " ") cost (line-cost w (.-parts d))]
              (when (or (not (.has best id)) (< cost (:cost (.get best id))))
                (.set best id {:id id :bass (vec (.-bass d)) :figures (vec (.-figures d)) :chords (vec (.-chords d))
                               :keys (vec (.-keys d)) :parts (.-parts d) :weights w :cost cost :loose loose})))))
        (vec (sort-by :cost (vec (.values best))))))))

;; ───────── the named rules ─────────
;; Each groups some of the bridge's costs (its weights' names, under.mjs) under what a musician would call them.

(def groups
  [{:id :bass/chord :doc "The chord over each bass note: how often Bach puts it over that degree, there in the phrase."
    :features ["chord" "kind" "position" "applied" "appliedRoot" "sameChord"]}
   {:id :bass/against-soprano :doc "The bass against the soprano: the intervals between them and how they move together."
    :features ["vertical" "pair" "follow" "par36" "beat"]}
   {:id :bass/motion :doc "How the bass moves: steps, 3rds and leaps as Bach's basses take them."
    :features ["move" "motion" "held" "leap" "mstep" "third" "wide"]}
   {:id :bass/register :doc "Where the bass lies: its height over the phrase and its tilt."
    :features ["height0" "height1" "height2" "height3" "height4" "height5" "height6" "tilt"]}
   {:id :bass/keys :doc "The keys under the phrase and the functions of its chords: how they change and resolve."
    :features ["keys" "functions" "resolve" "leading"]}
   {:id :bass/dissonance :doc "The dissonances: sevenths and suspensions, and how they are prepared and resolved."
    :features ["dissonance" "sevHeld" "sevStepW" "sevStepS" "sevFree" "sevSopRes" "sevSopFree"]}
   {:id :bass/ends :doc "How the phrase begins and comes to its fermata (the cadence's notes are step 1's)."
    :features ["start" "end" "endChord" "endCue" "finish" "cadence" "cadenceSteps" "cadenceTable" "cad3"]}])

(defn group-rule
  "A soft rule from a group of the bridge's costs: what they weigh along the line (its why: the costs that weigh most)."
  [g]
  {:id (:id g) :kind :soft :doc (:doc g)
   :fn (fn [_ctx cand]
         (let [w (:weights cand) ps (:parts cand)
               xs (keep (fn [f] (let [v (aget ps f)] (when (and (some? v) (not (zero? v))) [f (* (or (aget w f) 0) v)]))) (:features g))
               c (reduce + 0 (map second xs))]
           (when (seq xs)
             {:cost c
              :why (fn [] (str "the bridge's "
                               (.join (vec (map (fn [[f v]] (str f " " (.toFixed v 2)))
                                                    (take 3 (sort-by #(- (js/Math.abs (second %))) xs))))
                                      ", ")))})))})

(defn kept-cadence [cstep]
  {:id :bass/cadence-kept :kind :hard
   :doc "The line keeps step 1's cadence: the bass of its last two quarters, and one of its family before them."
   :fn (fn [ctx cand]
         (let [c (nth (:cadences (:fixed ctx)) (:index ctx)) place (:place ctx)
               n (count (:soprano place)) [q0 q1 q2] (quarters n (or (:hold c) 0)) b (:bass cand)
               [_ p f] (:abs c)]
           (cond (not= (t/pc (nth b q1)) p) {:why "its penultimate bass is not the cadence's"}
                 (not= (t/pc (nth b q2)) f) {:why "its last bass is not the cadence's"}
                 (not (some #(== % (t/pc (nth b q0))) (family cstep ctx place c))) {:why "its bass before the cadence is not of the cadence's family"}
                 :else nil)))})

(defn cadence-weight [cstep]
  {:id :bass/cadence-member :kind :soft
   :doc "The member of the cadence's family the line takes, as step 1 weighs it: what step 1 charges the cadence with that bass before it, beyond what it charges the cadence it chose."
   :fn (fn [ctx cand]
         (let [c (nth (:cadences (:fixed ctx)) (:index ctx)) place (:place ctx)
               q0 (first (quarters (count (:soprano place)) (or (:hold c) 0)))
               pc (t/pc (nth (:bass cand) q0))
               cs (member-costs cstep ctx place c (:style ctx))
               own (get cs (first (:abs c))) x (get cs pc)]
           (when (and (some? x) (some? own) (not (== pc (first (:abs c)))))
             {:cost (- x own)
              :why (fn [] (str "before the cadence " (t/fifths-name (+ (:tonic (:key c)) (get t/syllables (t/deg (:key c) (+ 60 pc)))))
                               " where step 1 chose " (t/fifths-name (+ (:tonic (:key c)) (get t/syllables (nth (:bass c) 0))))
                               ": step 1 charges it " (.toFixed (- x own) 2) " more"))})))})

(defn rules "Step 2's rules, those that read step 1's judgements with its step cstep." [cstep]
  (into [(kept-cadence cstep) (cadence-weight cstep)] (map group-rule groups)))

;; ───────── the step ─────────

(defn step
  "Step 2 of a chorale, the whole bass, under the cadences step 1 chose (cstep, step 1: its rules weigh the member of
   each cadence's family the bass takes)."
  [cstep]
  {:id :bass
   :doc "Under each phrase, the whole bass to its fermata, inside its cadence: the quarter before it and every register."
   :places (fn [ctx] (:phrases (:given ctx)))
   :candidates (fn [ctx place]
                 (if-let [c (nth (:cadences (:fixed ctx)) (:index ctx))]
                   (cad/per-place ctx place (str "bass " (:id c)) (:key c) (fn [] (lines cstep ctx place c)))
                   []))
   :rules (rules cstep)})

(defn problem
  "A chorale's problem with step 2 after the ones it is given (the plan and the cadences: plan/problem's)."
  [p]
  (let [cstep (first (filter #(== (:id %) :cadences) (:steps p)))]
    (update p :steps #(conj (vec %) (step cstep)))))
