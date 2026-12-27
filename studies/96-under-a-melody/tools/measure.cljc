;; SPDX-License-Identifier: MPL-2.0
;; Study 96 · are Bach's own doors among those offered? Over the phrases of the chorales that start in one key and close
;; in another: whether the engine finds any way under the soprano, and whether one of its doors is where Bach goes into
;; the last key (the chord read again is the last of the old key or the first of the new one, so two places count),
;; against a place drawn at random among those a door could have. Nothing here was fitted to the chorales.
;;
;;   node studies/96-under-a-melody/tools/measure.mjs

(ns measure
  (:require ["node:fs" :as fs]
            ["../../95-modulation/kairotic/load.mjs" :refer [loadExamples]]
            ["../../95-modulation/kairotic/ways.mjs" :as w]
            ["../kairotic/melody.mjs" :as m]
            ["../kairotic/under.mjs" :as u]))

(def H (w/habits (js-await (loadExamples)) nil))
(def corpus (:phrases (js/JSON.parse (fs/readFileSync (js/URL. "../../_shared/chorales/phrases.json" js/import.meta.url) "utf8"))))
(def phrases (filterv (fn [p] (and (:entry p) (not (== (:from p) (:to p))))) (mapv m/phrase corpus)))
(defn- median [xs] (nth (.sort (.slice xs) (fn [a b] (- a b))) (js/Math.floor (/ (count xs) 2))))
(defn- pct [x] (str (.toFixed (* 100 x) 0) " %"))

(println (count phrases) "phrases of" (count corpus) "that start in one key and close in another")
(doseq [[label enharmonic rhythm turns] [["Reger, a chord a quarter at most" false "quarter" 1] ["with the enharmonies" true "quarter" 1] ["with the enharmonies, two rereadings" true "quarter" 2] ["with the enharmonies, on strong quarters only" true "strong" 1]]]
  (let [rows (vec (keep (fn [p]
                          (let [ss (u/slots (:notes p)) T (count ss) near (fn [t] (or (== t (:entry p)) (== t (dec (:entry p)))))
                                ;; the last key as Bach spells it is not always the one nearest the first: the same sound will do
                                sound (fn [k] (let [r (w/read_name k)] (str (:mode r) (mod (* 7 (+ 24 (:tonic r))) 12))))
                                to (.find (u/destinations (:from p) (:midi (.at ss -1))) (fn [k] (== (sound k) (sound (:to p)))))]
                            (when to
                              (let [W (u/world H {:slots ss :marks (u/marks ss rhythm []) :from (:from p) :to to :turns turns :enharmonic enharmonic}) ds (u/doors W)
                                    at (js/Set. (mapv :slot ds)) could (dec T)]
                                (when (or true (> (:count W) 0))
                                  {:count (:count W) :doors (count ds) :places (.-size at) :hit (some near (vec at))
                                   ;; the same two places wide, wherever they fall
                                   :chance (/ (count (filterv (fn [t] (or (.has at t) (.has at (dec t)))) (range 1 T))) could)
                                   :first (when (seq ds) (near (:slot (first (sort-by :cost ds)))))
                                   :first-chance (/ (if (> T 2) 2 1) could)})))))
                        phrases))
        some-way (filterv #(> (:count %) 0) rows) mean (fn [f] (/ (reduce + 0 (map f some-way)) (count some-way)))]
    (println (str "\n" label ": " (count rows) " whose last note is of the last key's tonic chord; a way under " (count some-way) " (" (pct (/ (count some-way) (count rows))) ")"))
    (println (str "  ways, median " (median (mapv :count some-way)) "; doors, median " (median (mapv :doors some-way)) " at " (median (mapv :places some-way)) " places"))
    (println (str "  a door where Bach has his: " (pct (mean #(if (:hit %) 1 0))) "; at a place drawn at random: " (pct (mean :chance))))
    (println (str "  the likeliest door is there: " (pct (mean #(if (:first %) 1 0))) "; drawn at random: about " (pct (mean :first-chance))))))
