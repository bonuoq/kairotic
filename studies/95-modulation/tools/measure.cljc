;; SPDX-License-Identifier: MPL-2.0
;; Study 95 · how near the order of Reger's habits puts his own way, each of his 100 numbers left out of the habits it is
;; judged by; and against the order by length alone.
;;
;;   node studies/95-modulation/tools/measure.mjs

(ns measure
  (:require ["../kairotic/load.mjs" :refer [loadExamples]]
            ["../kairotic/ways.mjs" :as w]))

(def examples (js-await (loadExamples)))
(defn- median [xs] (let [s (.sort (.slice xs) (fn [a b] (- a b)))] (nth s (js/Math.floor (/ (count s) 2)))))

(defn rank
  "The place of a way among all of a world's, each chord sequence once, in the order of the habits; nil past the first
   100, or when it is not among them."
  [W places]
  (let [s (w/sounding places) i (.findIndex (w/best W 100 nil) (fn [x] (== (w/sounding (:places x)) s)))]
    (when (>= i 0) (inc i))))

(let [rows (vec (for [e examples]
                  (let [own (first (filter #(== (:id %) (:id e)) (w/own_ways examples (:from e) (:to e))))
                        q {:from (:from e) :to (:to e) :chords 9 :again 5} H (w/habits examples (w/number_of e))
                        W (w/world H q)
                        there (w/heard_QMARK_ H (:places own))
                        shorter (:count (w/world H (assoc q :chords (dec (count (:places own))))))
                        no-longer (:count (w/world H (assoc q :chords (count (:places own)))))]
                    {:id (:id e) :there there :rank (rank W (:places own)) :all (:count W) :shorter shorter :same (- no-longer shorter)})))
      known (filterv :rank rows) up-to (fn [n] (count (filterv #(<= (:rank %) n) known)))]
  (println (count rows) "modulations, each number left out in turn")
  (println "his way, read as he reads it, uses only what his other numbers do:" (count (filterv :there rows)))
  (println "his chords in the order of his habits: first" (up-to 1) "· in the first 3" (up-to 3) "· 8" (up-to 8) "· 20" (up-to 20) "· 100" (count known)
           "· median place" (median (mapv :rank known)))
  (println "in the order of length: readings shorter than his, median" (median (mapv :shorter rows)) "· as long, median" (median (mapv :same rows)))
  (println "ways in all, up to 9 chords and 5 read again: median" (median (mapv :all rows)))
  (when (.includes js/process.argv "--rows") (doseq [r rows] (println (js/JSON.stringify r)))))
