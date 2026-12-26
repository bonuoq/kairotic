;; SPDX-License-Identifier: MPL-2.0
;; Study 89 · step 4 counted on the held-out chorales (discussion #731): the alto and the tenor bach-4 writes between the
;; soprano and the line step 2 chose, its figures obeyed, beside Bach's. How many phrases have voices, how many lines
;; step 2 refuses because none fit under them, and how the inner voices move and lie (the cheapest realization, no draw).
;; Calibration only: what is habitual.
;; With --traits, how often Bach's voices do what step 4 lets as traits (voices.cljc's trait-rates), on the calibration
;; chorales, a quarter at a time: 7th chords, complete or with a tone left out, among them.
;;   node studies/89-elaboration/tools/voices.mjs [--limit N] [--chorales 5,10,15]
;;   node studies/89-elaboration/tools/voices.mjs --traits

(ns voices
  (:require ["./corpus.mjs" :refer [chorales heldOut]]
            ["../kairotic/plan.mjs" :as plan]
            ["../kairotic/bass.mjs" :as b]
            ["../kairotic/voices.mjs" :as v]
            ["../kairotic/core.mjs" :as core]
            ["../kairotic/cadence_tables.mjs" :refer [tables]]
            ["../kairotic/schemata.mjs" :as s]
            ["../../../packages/cac/assets/partimento.mjs" :as pm]))

(def argv js/process.argv)
(defn arg-after [flag] (let [i (.indexOf argv flag)] (when (pos? i) (nth argv (inc i)))))
(defn pc [x] (mod x 12))
(defn f1 [x] (.toFixed x 1))

;; --traits: Bach's voices, a quarter at a time

(def letter-pc {"C" 0 "D" 2 "E" 4 "F" 5 "G" 7 "A" 9 "B" 11})
(defn tonic [k]
  (let [[_ l alter] (.exec #"^([A-G])([#b]?)" k)]
    (pc (+ (get letter-pc l) (case alter "#" 1 "b" -1 0) 12))))

(defn seventh
  "The four voices' pitch classes read as a 7th chord, complete or with a tone left out: its inversion and what it lacks
   (\"6/5 without its 5th\"), or nil."
  [sq]
  (first (for [r (distinct (map pc sq))
               :let [iv (mapv #(pc (- % r)) (distinct (map pc sq)))
                     th (first (filter #(or (== % 3) (== % 4)) iv))
                     fi (first (filter #(or (== % 6) (== % 7) (== % 8)) iv))
                     sv (first (filter #(or (== % 10) (== % 11) (and (== % 9) (.includes iv 3) (.includes iv 6))) iv))]
               :when (and (some? sv) (or (some? th) (some? fi)) (every? #(.includes [0 th fi sv] %) iv))]
           (let [bass (pc (- (nth sq 3) r))]
             (str (cond (== bass sv) "4/2" (and (some? fi) (== bass fi)) "6/4/3" (and (some? th) (== bass th)) "6/5" :else "7")
                  " " (cond (nil? th) "without its 3rd" (nil? fi) "without its 5th" :else "complete"))))))

(defn quarter-traits "What Bach's four voices do on one quarter, in key k: the names of the traits." [[so a t bs :as sq] k]
  (let [lt (pc (+ (tonic k) 11))]
    (cond-> []
      (> t a) (conj "tenor-above-alto")
      (> a so) (conj "alto-above-soprano")
      (> (- so a) 12) (conj "soprano-alto-apart")
      (> (- a t) 12) (conj "alto-tenor-apart")
      (>= (count (filter #(== (pc %) lt) [so a t bs])) 2) (conj "leading-tone-doubled"))))

(defn traits! []
  (let [ps (vec (mapcat :phrases (remove #(heldOut (:chorale %)) (chorales))))
        quarters (vec (for [p ps [i sq] (map-indexed vector (:satb p))] [sq (nth (:keys p) i)]))
        q (count quarters)
        named (frequencies (mapcat (fn [[sq k]] (quarter-traits sq k)) quarters))
        sevenths (frequencies (keep (fn [[sq]] (seventh sq)) quarters))]
    (println (str (count ps) " phrases, " q " quarters (calibration)"))
    (doseq [[k n] (concat (map (fn [k] [k (get named k 0)])
                               ["tenor-above-alto" "alto-above-soprano" "soprano-alto-apart" "alto-tenor-apart" "leading-tone-doubled"])
                          sevenths)]
      (println (str "  " (.padEnd k 22) " " n " (" (.toFixed (/ n q) 5) ")")))
    (js/process.exit 0)))

(when (.includes argv "--traits") (traits!))

;; the engine's voices beside Bach's, on the held-out chorales

(def limit (if-let [n (arg-after "--limit")] (js/Number n) js/Infinity))
(def only (when-let [cs (arg-after "--chorales")] (mapv js/Number (.split cs ","))))
(def chosen (vec (.slice (filterv #(if only (.includes only (:chorale %)) (heldOut (:chorale %))) (chorales)) 0 limit)))
(def skeletons (s/skeletons pm))

(defn move-class [d] (cond (== d 0) "held" (<= d 2) "step" (<= d 4) "third" :else "wider"))
(defn moves "How the alto and the tenor move, quarter to quarter." [satb]
  (for [vc [1 2] t (range 1 (count satb))] (move-class (js/Math.abs (- (nth (nth satb t) vc) (nth (nth satb (dec t)) vc))))))
(defn apart "How far apart each voice lies from the one below it, quarter by quarter: [s–a a–t t–b]." [satb]
  (map (fn [[so a t bs]] [(- so a) (- a t) (- t bs)]) satb))

(defn chorale-run
  "One chorale run as the engine runs it: each phrase's voices (or why there are none) and how many lines step 2
   refused for want of them."
  [ch]
  (let [t0 (js/performance.now)
        pr (v/problem (b/problem (plan/problem (:key ch) (:phrases ch) tables)))
        _ (aset (:given pr) "partimento" pm)
        _ (aset (:given pr) "skeletons" skeletons)
        out (core/solve pr {:weights {} :off []} {})
        ms (- (js/performance.now) t0)
        bass-steps (filterv #(= "bass" (:step %)) (:trace out))
        refused-by (fn [rules e] (count (filter #(.includes rules (:rule (:refused %))) (:refused e))))
        rows (vec (map-indexed
                   (fn [i e]
                     (let [line (nth (:bass (:chosen out)) i nil)]
                       (cond
                         (not line) {:no-line true}
                         (nil? (:chosen e))
                         (let [f (v/inner-fit {:given (:given out) :fixed (:chosen out) :index i} (nth (:phrases ch) i) line)]
                           {:why (.replace (or (:why f) "?") #"^.*: quarter \d+, " "")})
                         :else
                         (let [c (:cand (get (:alternatives e) (:chosen e)))]
                           {:satb (:satb c) :bach (:satb (nth (:phrases ch) i)) :alts (:remain e)
                            :count (when (some? (:count c)) (js/Number (:count c)))}))))
                   (filterv #(= "voices" (:step %)) (:trace out))))]
    (.write js/process.stderr ".")
    {:ms ms :rows rows
     :refused (reduce + 0 (map #(refused-by ["bass/inner-voices" "bass/seventh-prepared"] %) bass-steps))
     :seventh (reduce + 0 (map #(refused-by ["bass/seventh-prepared"] %) bass-steps))
     :lines (reduce + 0 (map :remain bass-steps))}))

(def runs (mapv chorale-run chosen))
(def rows (vec (mapcat :rows runs)))
(def voiced (filterv :satb rows))

(defn total [f xs] (reduce + 0 (map f xs)))
(defn pct-of "Each key's share of a tally, in %." [o] (let [n (reduce + 0 (vals o))] (fn [k] (f1 (/ (* 100 (get o k 0)) n)))))
(defn median [xs] (let [s (vec (sort xs))] (if (seq s) (nth s (js/Math.floor (/ (count s) 2))) 0)))

(let [n (count rows) no-voices (filterv :why rows)
      counts (keep :count voiced)
      me (pct-of (frequencies (mapcat #(moves (:satb %)) voiced)))
      mb (pct-of (frequencies (mapcat #(moves (:bach %)) voiced)))
      lie (fn [k] (let [xs (mapcat k voiced)] (fn [j] (f1 (/ (total #(nth % j) xs) (count xs))))))
      le (lie #(apart (:satb %))) lb (lie #(apart (:bach %)))]
  (println (str "\n" (count chosen) " chorales (held out), " n " phrases, the cheapest of everything (no draw); "
                (.toFixed (/ (total :ms runs) (count chosen) 1000) 1) " s a chorale"))
  (println (str "alto and tenor written: " (count voiced) "; no line: " (count (filter :no-line rows))
                "; no voices under the line (none fitted any line): " (count no-voices)))
  (when (seq no-voices)
    (println (str "  where they stop: " (.join (mapv (fn [[k v]] (str k " " v)) (sort-by #(- (second %)) (frequencies (map :why no-voices)))) "; "))))
  (println (str "lines refused for want of voices: " (f1 (/ (total :refused runs) n)) " a phrase, " (f1 (/ (total :seventh runs) n))
                " of them a 7th no voice can prepare (bass/seventh-prepared) (" (f1 (/ (total :lines runs) n)) " left); realizations drawn "
                (f1 (/ (total :alts voiced) (max 1 (count voiced)))) ", counted in all: median " (median counts) " (" (count counts) " counted in time)"))
  (println "inner voices' moves   engine  Bach")
  (doseq [k ["held" "step" "third" "wider"]]
    (println (str "  " (.padEnd k 8) "          " (.padStart (me k) 6) " " (.padStart (mb k) 6) " %")))
  (println (str "apart (semitones), engine / Bach: soprano–alto " (le 0) " / " (lb 0) ", alto–tenor " (le 1) " / " (lb 1)
                ", tenor–bass " (le 2) " / " (lb 2))))
