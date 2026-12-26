;; SPDX-License-Identifier: MPL-2.0
;; Study 89 · how habitual the engine's cadences are on the held-out chorales (discussion #731): each chorale run as the
;; engine runs it; for each phrase, how many times Bach closes a calibration phrase with the engine's choice (the same
;; mode, the soprano's last two notes, the bass's three notes and their figures, from data/catalogue.json), and where the
;; first candidate that sounds Bach's own notes is in the ranking. A cadence Bach writes at least twice there is habitual.
;;   node studies/89-elaboration/tools/habitual.mjs [--plan] [rule-id …]   (--plan: the plan of the chorale first, plan.cljc)

(ns habitual
  (:require ["node:fs" :as fs]
            ["./corpus.mjs" :refer [chorales heldOut]]
            ["../kairotic/cadences.mjs" :as c]
            ["../kairotic/core.mjs" :as core]
            ["../kairotic/plan.mjs" :as plan]
            ["../kairotic/cadence_tables.mjs" :refer [tables]]))

;; node tools/habitual.mjs [rule-id …]: optional rules to switch on (each in place of the rule it replaces)
(def args (vec (drop 2 js/process.argv)))
(def with-plan (.includes args "--plan"))
(def on (filterv #(not= % "--plan") args))

(def catalogue (:entries (js/JSON.parse (fs/readFileSync (js/URL. "../data/catalogue.json" js/import.meta.url) "utf8"))))

(defn shape [mode sop bass figured] (.join [mode (.join sop ",") (.join bass "-") (.join figured " ")] "|"))

;; how many times Bach closes a calibration phrase with each cadence
(def seen (frequencies (map #(shape (:mode %) (:soprano %) (:bass %) (:figured %)) (remove :heldOut catalogue))))

;; each held-out phrase: how many times Bach writes the engine's cadence, and the rank of his own (nil if none is left)
(def phrases
  (vec (for [ch (filter #(heldOut (:chorale %)) (chorales))
             :let [{:keys [trace]} (core/solve ((if with-plan plan/problem c/problem) (:key ch) (:phrases ch) tables)
                                               {:weights {} :off [] :on on} {})]
             [i e] (map-indexed vector (filter #(= "cadences" (:step %)) trace))
             :let [a (get (:alternatives e) (:chosen e))]
             :when a]
         (let [cand (:cand a) place (nth (:phrases ch) i)
               s (c/sop {:given {:memo (js/Map.)} :place place} cand)
               b (.findIndex (:alternatives e) #(c/matches? (:cand %) (:satb place)))]
           {:times (get seen (shape (:mode (:key cand)) [(nth s 1) (nth s 2)] (:bass cand) (c/figured-bass cand)) 0)
            :rank (when (>= b 0) b)}))))

(let [n (count phrases) pct #(.toFixed (/ (* 100 %) n) 1)
      ranks (vec (sort (keep :rank phrases)))]
  (println (str (if with-plan "with the plan: " "") (if (seq on) (str (.join on " + ") " on: ") "")
                n " held-out phrases: the engine's cadence habitual (Bach ≥ 2 times there) "
                (pct (count (filter #(>= (:times %) 2) phrases))) " %, never in Bach "
                (pct (count (filter #(== 0 (:times %)) phrases))) " %; Bach's own in the top 3 "
                (pct (count (filter #(< % 3) ranks))) " %, his median rank " (inc (nth ranks (bit-shift-right (count ranks) 1))))))
