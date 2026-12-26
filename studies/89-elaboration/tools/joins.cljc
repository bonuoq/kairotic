;; SPDX-License-Identifier: MPL-2.0
;; Study 89 · how Bach's bass goes on across a fermata (discussion #731): from each phrase's last bass to the next
;; phrase's first, by kind of leap, against chance (the same phrase end against the starts of the other phrases of its
;; chorale), on the calibration chorales; and how many final chords are inverted. Writes nothing: step 2's join-costs
;; (engine/bass.cljc) are these numbers, -ln(joins / chance) over the most favoured.
;;   node studies/89-elaboration/tools/joins.mjs

(ns joins
  (:require ["node:fs" :as fs]
            ["../kairotic/bass.mjs" :as b]))

(def phrases
  (.-phrases (js/JSON.parse (fs/readFileSync (js/URL. "../../_shared/chorales/phrases.json" js/import.meta.url) "utf8"))))

(defn pc [m] (mod m 12))

(def by-chorale (reduce (fn [m p] (update m (:chorale p) (fnil conj []) p)) {} phrases))

;; the final chords, of every chorale: how many are read as a chord, how many of those inverted
(def finals
  (keep (fn [p] (let [q (last (:satb p))]
                  (when-not (some nil? q)
                    (when-let [c (b/chord-of-pcs (mapv pc q))] (not= (pc (nth q 3)) (:root c))))))
        phrases))

;; each phrase end of a calibration chorale against the start of the phrase after it (a join) and of the others
;; (chance)
(def pairs
  (for [[c ps] by-chorale
        :when (not= 0 (mod (js/Number c) 5))
        i (range (dec (count ps)))
        :let [a (nth (last (:satb (nth ps i))) 3)]
        :when (some? a)
        k (range 1 (count ps))
        :let [x (nth (first (:satb (nth ps k))) 3)]
        :when (and (some? x) (not= k i))]
    [(== k (inc i)) (b/join-class a x)]))

(def adj (frequencies (keep (fn [[j x]] (when j x)) pairs)))
(def ind (frequencies (keep (fn [[j x]] (when-not j x)) pairs)))
(def na (apply + (vals adj)))
(def ni (apply + (vals ind)))
(def pmi (into {} (map (fn [k] [k (js/Math.log (/ (/ (get adj k) na) (/ (get ind k) ni)))]) (keys adj))))
(def top (apply max (vals pmi)))

(defn f1 [x] (.toFixed x 1))

(println (str na " joins (calibration); kind: joins % / chance % → cost"))
(doseq [k (sort-by #(- (get pmi %)) (keys adj))]
  (println (str "  " (.padEnd k 14) " " (.padStart (f1 (/ (* 100 (get adj k)) na)) 5) " / "
                (.padStart (f1 (/ (* 100 (get ind k)) ni)) 5) " → " (.toFixed (- top (get pmi k)) 2))))
(let [fin (count finals) inv (count (filter true? finals))]
  (println (str "final chords read: " fin ", inverted " inv " (" (f1 (/ (* 100 inv) fin)) " %)")))
