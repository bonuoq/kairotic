;; SPDX-License-Identifier: MPL-2.0
;; Study 89 · step 2 counted on the held-out chorales (discussion #731): the engine's whole bass beside Bach's, under
;; the cadences step 1 chose. What the line does (how it moves, where it lies, which member of the cadence's family it
;; takes before the cadence) and how near Bach's it comes where the cadence is his. Calibration only: what is habitual.
;; And the traits of the lines each source offers (the bridge's cheapest, the cheapest through a schema, the cheapest
;; with applied dominants, the cheapest carrying a figure of counterpoint) beside Bach's, read from his four voices.
;;   node studies/89-elaboration/tools/bass.mjs [--all] [--limit N] [--chorales 47,110,267]

(ns bass
  (:require ["./corpus.mjs" :refer [chorales heldOut]]
            ["../kairotic/plan.mjs" :as plan]
            ["../kairotic/bass.mjs" :as b]
            ["../kairotic/core.mjs" :as core]
            ["../kairotic/cadence_tables.mjs" :refer [tables]]
            ["../../76-continuo/kairotic/under.mjs" :refer [bassMovesOf]]
            ["../kairotic/schemata.mjs" :as s]
            ["../../../packages/cac/assets/partimento.mjs" :as pm]))

(def argv js/process.argv)
(defn arg-after [flag] (let [i (.indexOf argv flag)] (when (pos? i) (nth argv (inc i)))))
(def all? (.includes argv "--all"))
(def limit (if-let [n (arg-after "--limit")] (js/Number n) js/Infinity))
(def only (when-let [cs (arg-after "--chorales")] (mapv js/Number (.split cs ","))))
(def chosen (vec (.slice (filterv #(if only (.includes only (:chorale %)) (or all? (heldOut (:chorale %)))) (chorales)) 0 limit)))
(def skeletons (s/skeletons pm))

(defn pc [m] (mod m 12))
(def trait-names ["chromatic" "applied" "leaps" "octaves" "contrary" "parallel" "range" "pcs"])
(def sources ["bridge" "schema" "applied" "counterpoint" "Bach"])
(defn figure? [src] (.startsWith src "counterpoint/"))
(defn first-of "The index of the first alternative whose source passes f, or nil." [alts f]
  (let [i (.findIndex alts #(f (:source (:cand %))))] (when (>= i 0) i)))

(defn phrase-row
  "What one phrase's bass step did: the engine's line and Bach's, the traits of the cheapest line of each source, and
   how near the line comes to his where the cadence is his. {:none id} where there is no line."
  [pr out e i p]
  (let [alts (:alternatives e) a (get alts (:chosen e)) cad (nth (:cadences (:chosen out)) i nil)]
    (if-not (and a cad)
      {:none (:id p)}
      (let [line (:bass (:cand a)) bach (mapv #(nth % 3) (:satb p)) q (b/quarters (count line) (or (:hold cad) 0))
            bi (first-of alts #(= % "bridge"))
            si (first-of alts #(and (not= % "bridge") (not= % "join") (not (figure? %)) (not (.endsWith % "+applied"))))
            ai (first-of alts #(.endsWith % "+applied"))
            fi (first-of alts figure?)
            traits-of #(when % (:traits (:cand (nth alts %))))
            inside (every? #(== (pc (nth bach (nth q %))) (nth (:abs cad) %)) [0 1 2])
            before (range (nth q 0))]
        {:line line :bach bach :remain (:remain e) :loose (boolean (:loose (:cand a)))
         :traits {"bridge" (traits-of bi) "schema" (traits-of si) "applied" (traits-of ai) "counterpoint" (traits-of fi)
                  "Bach" (b/bach-traits (:key (:given pr)) (:satb p))}
         :schema-rank (when si (inc si)) :figure-rank (when fi (inc fi))
         :figures (vec (distinct (filter figure? (map #(:source (:cand %)) alts))))
         :kept-ante (== (pc (nth line (nth q 0))) (nth (:abs cad) 0))
         :family (count (b/family (nth (:steps pr) 1) {:given (:given pr) :fixed (:chosen out) :index i} p cad))
         :inside inside
         :quarters (if inside (count before) 0)
         :same-pc (if inside (count (filter #(== (pc (nth line %)) (pc (nth bach %))) before)) 0)
         :same-note (if inside (count (filter #(== (nth line %) (nth bach %)) before)) 0)
         :bach-drawn (and inside (boolean (some (fn [x] (every? (fn [[t m]] (== m (nth bach t))) (map-indexed vector (:bass (:cand x)))))
                                                alts)))}))))

(defn chorale-rows
  "One chorale run as the engine runs it: its phrases' rows, the joins across each fermata (the engine's and Bach's
   kinds) and the time it took."
  [ch]
  (let [t0 (js/performance.now)
        pr (b/problem (plan/problem (:key ch) (:phrases ch) tables))
        _ (aset (:given pr) "partimento" pm)
        _ (aset (:given pr) "skeletons" skeletons)
        out (core/solve pr {:weights {} :off []} {})
        ms (- (js/performance.now) t0)
        steps (filterv #(= "bass" (:step %)) (:trace out))
        ;; across each fermata: the engine's join and Bach's
        chosen-lines (mapv #(:bass (:cand (get (:alternatives %) (:chosen %)))) steps)
        joins (vec (for [i (range (dec (count chosen-lines)))
                         :let [l (nth chosen-lines i) r (nth chosen-lines (inc i))]
                         :when (and l r)]
                     [(b/join-class (last l) (first r))
                      (b/join-class (nth (last (:satb (nth (:phrases ch) i))) 3) (nth (first (:satb (nth (:phrases ch) (inc i)))) 3))]))
        rows (vec (map-indexed (fn [i e] (phrase-row pr out e i (nth (:phrases ch) i))) steps))]
    (.write js/process.stderr ".")
    {:ms ms :joins joins :rows rows}))

(def runs (mapv chorale-rows chosen))
(def rows (vec (mapcat :rows runs)))
(def lined (filterv :line rows))
(def joins (vec (mapcat :joins runs)))

(defn total [f xs] (reduce + 0 (map f xs)))
(defn f1 [x] (.toFixed x 1))
(defn per [x] (f1 (/ x (count lined))))
(defn trait-sums "Each source's traits summed over the phrases that have such a line, and how many do." [k]
  (let [ts (keep #(get (:traits %) k) lined)]
    {:n (count ts) :sum (into {} (map (fn [x] [x (total #(or (get % x) 0) ts)]) trait-names))}))

(let [n-ch (count chosen) none (filterv :none rows) n (count lined)
      me (:pct (apply bassMovesOf (mapv :line lined))) mb (:pct (apply bassMovesOf (mapv :bach lined)))
      rng #(- (apply max %) (apply min %))
      in (filterv :inside lined)
      qs (total :quarters in)
      schema (keep :schema-rank lined) figured (keep :figure-rank lined)
      je (frequencies (map first joins)) jb (frequencies (map second joins)) nj (count joins)
      figures (sort-by #(- (second %)) (frequencies (mapcat :figures lined)))]
  (println (str "\n" n-ch " chorales" (if all? "" " (held out)") ", " (count rows) " phrases, the cheapest of everything (no draw); "
                (.toFixed (/ (total :ms runs) n-ch 1000) 1) " s a chorale"))
  (println (str "no line: " (count none) " (" (.join (mapv :none none) ", ") "); chords freed (no line under step 1's chords): "
                (count (filter :loose lined)) "; lines a phrase: " (per (total :remain lined))))
  (println (str "before the cadence: step 1's bass kept in " (f1 (/ (* 100 (count (filter :kept-ante lined))) n))
                " % (family of " (per (total :family lined)) " notes on average)"))
  (println "moves      engine  Bach")
  (doseq [k ["held" "step" "third" "wider"]]
    (println (str "  " (.padEnd k 8) " " (.padStart (f1 (get me k)) 6) " " (.padStart (f1 (get mb k)) 6) " %")))
  (println (str "range (semitones) " (per (total #(rng (:line %)) lined)) " / " (per (total #(rng (:bach %)) lined))
                "; lowest " (per (total #(apply min (:line %)) lined)) " / " (per (total #(apply min (:bach %)) lined))
                "; highest " (per (total #(apply max (:line %)) lined)) " / " (per (total #(apply max (:bach %)) lined)) " (MIDI)"))
  (println (str "where the cadence is Bach's (" (count in) " phrases), before it: same pitch class "
                (f1 (/ (* 100 (total :same-pc in)) qs)) " %, same note " (f1 (/ (* 100 (total :same-note in)) qs))
                " %; his whole line among the lines drawn: " (count (filter :bach-drawn in))))
  (println (str "lines through a schema in " (count schema) " phrases (the first of them "
                (f1 (/ (apply + schema) (max 1 (count schema)))) ".º on average)"))
  (println (str "across the fermata (" nj " joins), engine / Bach %: "
                (.join (mapv (fn [k] (str k " " (f1 (/ (* 100 (get je k 0)) nj)) " / " (f1 (/ (* 100 (get jb k 0)) nj))))
                             ["same" "octave" "step" "third" "fourth-fifth" "sixth-seventh" "wider"]) ", ")))
  (println (str "lines carrying a figure of counterpoint in " (count figured) " phrases (the first of them "
                (f1 (/ (apply + figured) (max 1 (count figured)))) ".º on average); phrases with each: "
                (.join (mapv (fn [[k v]] (str (.replace k "counterpoint/" "") " " v)) figures) ", ")))
  (println (str "traits a phrase    " (.join (mapv #(.padStart % 9) trait-names) "")))
  (doseq [k sources]
    (let [{tn :n ts :sum} (trait-sums k)]
      (println (str "  " (.padEnd (get {"bridge" "bridge, cheapest" "schema" "schema, cheapest" "applied" "+ applied, cheapest"
                                        "counterpoint" "figure, cheapest"} k k) 20)
                    (.join (mapv #(.padStart (.toFixed (/ (get ts %) (max 1 tn)) 2) 9) trait-names) "")
                    "  (" tn " phrases)")))))
