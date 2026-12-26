;; SPDX-License-Identifier: MPL-2.0
;; Study 89 · coverage (discussion #731, how it is measured, 1): of Bach's cadences, how many the catalogue can say at
;; all. For every phrase, the candidates whose notes are his (cadences.cljc's matches?, the reader the engine judges
;; with); a phrase is covered when one of them passes every hard rule. The rest are listed by why: no formula of the
;; catalogue sounds his notes, or a hard rule refuses each that does (named). Hard rules only: costs play no part.
;;   node studies/89-elaboration/tools/coverage.mjs [calibration|held-out|all] [examples]

(ns coverage
  (:require ["./corpus.mjs" :refer [chorales heldOut]]
            ["../kairotic/cadences.mjs" :as c]
            ["../kairotic/core.mjs" :as core]
            ["../kairotic/tonal.mjs" :as t]))

(def which (or (nth js/process.argv 2 nil) "calibration"))
(def shown (js/Number (or (nth js/process.argv 3 nil) 0)))
(def chosen (filterv #(or (= which "all") (= (= which "held-out") (heldOut (:chorale %)))) (chorales)))
(def style {:weights {} :off []})

(defn ends [xs v] (.join (mapv #(nth % v) xs) " "))

(defn phrase-said
  "How the catalogue does with one phrase: {} when it says Bach's cadence; else why not (:why), an example, and where no
   formula sounds it, the shape of his bass over the key the corpus reads."
  [problem home p i]
  (let [mine (filterv #(c/matches? % (:satb p)) (c/candidates home (:soprano p)))
        ctx {:given (:given problem) :place p :index i :chosen []}
        judged (mapv #(core/judge c/all-hard-rules style ctx %) mine)]
    (if (some #(not (:refused %)) judged)
      {}
      (let [end (take-last 3 (:satb p)) lk (t/read-key (last (:keys p)))]
        {:why (if (seq mine) (str "refused by " (.join (vec (distinct (map #(:rule (:refused %)) judged))) " / "))
                  "no formula sounds it")
         :shape (when (empty? mine) (str (:mode lk) "|" (.join (mapv #(t/deg lk (nth % 3)) end) ",")))
         :example (str (:id p) " (" (last (:keys p)) "): bass " (ends end 3) ", soprano " (ends end 0))}))))

(def said
  (vec (for [ch chosen
             :let [problem (c/problem (:key ch) (:phrases ch) {}) home (t/read-key (:key ch))]
             [i p] (map-indexed vector (:phrases ch))]
         (phrase-said problem home p i))))

(defn commonest [xs] (sort-by #(- (second %)) (frequencies xs)))
(defn pct [v n] (.toFixed (/ (* 100 v) n) 1))

(let [n (count said) covered (count (remove :why said))]
  (println (str which ": " (count chosen) " chorales, " n " phrases; Bach's cadence said by the catalogue in " covered
                " (" (pct covered n) "%)"))
  (doseq [[k v] (commonest (keep :why said))]
    (println (str "  " v " (" (pct v n) "%) " k))
    (doseq [e (take shown (keep #(when (= k (:why %)) (:example %)) said))]
      (println (str "      " e))))
  (let [shapes (commonest (keep :shape said))]
    (when (seq shapes)
      (println (str "  the bass of those no formula sounds, over the key the corpus reads (kern.mjs), most common first:\n    "
                    (.join (mapv (fn [[s v]] (str s " " v)) (take 15 shapes)) "; "))))))
