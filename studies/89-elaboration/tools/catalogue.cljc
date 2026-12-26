;; SPDX-License-Identifier: MPL-2.0
;; Study 89 · the catalogue of Bach's cadences (discussion #731, step 1b): every phrase of the chorales, its cadence read
;; from his four voices by engine/reading.cljc (the chord on each of the last three quarters, on the beat and its
;; eighth; what the V carries), figured, and the formula of IJzerman's it is an instance of, or none with its shape.
;; Writes data/catalogue.json (from the corpus: CC BY-NC-SA, it stays in the study) and prints the count by formula and
;; the shapes with no formula, commonest first, for the musician to name.
;;   node studies/89-elaboration/tools/catalogue.mjs [--check]

(ns catalogue
  (:require ["node:fs" :as fs]
            ["./corpus.mjs" :refer [PHRASES heldOut]]
            ["../kairotic/reading.mjs" :as r]
            ["../kairotic/tonal.mjs" :as t]))

(def phrases (filterv #(>= (count (:satb %)) 3) PHRASES))

;; the last phrase of each chorale, which closes in the chorale's key
(def last-of (reduce (fn [m p] (assoc m (:chorale p) (:id p))) {} phrases))

(def entries
  (mapv (fn [p]
          (let [c (r/read-cadence p (= (get last-of (:chorale p)) (:id p)))
                at (:at c) sop (mapv first (:satb p))]
            {:id (:id p) :chorale (:chorale p) :heldOut (heldOut (:chorale p)) :key (:name (:key c)) :mode (:mode (:key c))
             :soprano (mapv #(t/deg (:key c) (nth sop %)) [(dec at) at]) :bass (:bass c) :figured (:figured c)
             :figure (:figure c) :formula (or (:formula c) nil) :hold (:hold c) :shape (:shape c)}))
        phrases))

;; the fields in this order (a map of more than eight keys keeps none), an entry a line
(def fields ["about" "entries" "id" "chorale" "heldOut" "key" "mode" "soprano" "bass" "figured" "figure" "formula" "hold"
             "shape"])

(def text
  (.replaceAll (js/JSON.stringify
             {:about "Bach's chorale cadences as Study 89 reads them (tools/catalogue.mjs, engine/reading.cljc). From the chorales of studies/_shared/chorales (CC BY-NC-SA 4.0): this file is under the same licence and stays in the study."
              :entries entries}
             fields 0)
               "},{" "},\n{"))

(def file (js/URL. "../data/catalogue.json" js/import.meta.url))

(if (.includes js/process.argv "--check")
  (if (not= (fs/readFileSync file "utf8") (str text "\n"))
    (do (js/console.error "✗ data/catalogue.json is not what the reader reads: run tools/catalogue.mjs") (js/process.exit 1))
    (println "✓ data/catalogue.json up to date"))
  (fs/writeFileSync file (str text "\n")))

(defn commonest "Each value of xs and how often it comes, the commonest first (ties as they first come)." [xs]
  (sort-by #(- (second %)) (frequencies xs)))

(let [n (count entries) named (count (filter :formula entries))]
  (println (str n " phrases; " named " (" (.toFixed (/ (* 100 named) n) 1) " %) an instance of a formula")))
(doseq [[f n] (commonest (map #(or (:formula %) "none") entries))]
  (println (str "  " (.padEnd f 14) " " n)))
(println "no formula, by shape (the bass in movable do · his chords · the mode), commonest first:")
(doseq [[s n] (take 30 (commonest (map :shape (remove :formula entries))))]
  (println (str "  " (.padStart (str n) 3) "  " s)))
