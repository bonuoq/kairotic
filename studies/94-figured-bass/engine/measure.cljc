;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 94 · figured bass: what the engines are measured by (discussions #731, #353). Their costs are each
;; engine's own, so they are not ranked in one list; what is counted is what can be read of any figured bass: how many
;; phrases an engine answers, whether alto and tenor fit under its first bass and under any of its basses, how its
;; first bass ends and moves, how long it takes, and how far apart the engines' first basses are.
;;
;; Compiled by Squint to kairotic/measure.mjs; tools/measure.mjs runs it in Node on the melodies and the held-out
;; chorales.

(ns measure
  (:require ["../../75-voice/kairotic/edn.mjs" :refer [readEdn readText]]
            ["./challenge.mjs" :as ch]))

(defn ^:async loadMelodies
  "The melodies of melodies.edn: [{:id :name :ref :key :phrases [{:soprano :strong}]}]."
  []
  (readEdn (js-await (readText (js/URL. "../melodies.edn" js/import.meta.url)))))

(defn- mean [xs] (if (seq xs) (/ (reduce + 0 xs) (count xs)) 0))

(defn written
  "Every engine's basses under every phrase of the melodies: [{:melody :phrase :key :soprano :strong :by {engine
   {:lines :ms}}}]. opts: :engines, :each (called with each phrase written, to tell how far it has gone)."
  [melodies opts]
  (let [out #js []]
    (doseq [m melodies [i p] (map-indexed vector (:phrases m))]
      (let [k (or (:key p) (:key m))
            w (ch/write p k opts)
            row {:melody (:id m) :phrase i :key k :soprano (:soprano p) :strong (:strong p) :by w}]
        (.push out row)
        (when-let [f (:each opts)] (f row))))
    (vec out)))

(defn summary
  "What the rows of written say of each engine: {engine {:phrases :answered :lines :first-fits :any-fits :ends-root
   :steps :leaps :held :range :ms}} and :apart {\"a|b\" share of quarters whose pitch class differs, first basses}."
  [rows]
  (let [ids (mapv :id ch/ENGINES)
        of (fn [id] (keep #(get (:by %) id) rows))
        firsts (fn [id] (keep #(first (:lines %)) (of id)))]
    {:engines
     (into {} (for [id ids]
                (let [es (of id) fs (firsts id) mv (map :moves fs)]
                  [id {:phrases (count es)
                       :answered (count (filter #(seq (:lines %)) es))
                       :lines (mean (map #(count (:lines %)) es))
                       :first-fits (count (filter #(:fits (:fit %)) fs))
                       :any-fits (count (filter (fn [e] (some #(:fits (:fit %)) (:lines e))) es))
                       :ends-root (count (filter #(== (:ends %) "root") fs))
                       :steps (mean (map :steps mv)) :leaps (mean (map :leaps mv)) :held (mean (map :held mv)) :range (mean (map :range mv))
                       :ms (mean (map :ms es))}])))
     :apart
     (into {} (for [a ids b ids :when (< (.indexOf ids a) (.indexOf ids b))
                    :let [ds (keep (fn [r] (let [x (first (:lines (get (:by r) a))) y (first (:lines (get (:by r) b)))]
                                             (when (and x y) (ch/apart x y))))
                                   rows)]
                    :when (seq ds)]
                [(str a "|" b) (mean ds)]))}))

(defn toEdn
  "Data as EDN text: maps' keys as keywords, strings quoted, nil for nothing."
  [x]
  (cond (nil? x) "nil"
        (== (js/typeof x) "bigint") (str x)
        (or (== (js/typeof x) "number") (== (js/typeof x) "boolean")) (str x)
        (string? x) (js/JSON.stringify x)
        (js/Array.isArray x) (str "[" (.join (mapv toEdn x) " ") "]")
        (fn? x) "nil"
        :else (str "{" (.join (mapv (fn [[k v]] (str ":" k " " (toEdn v))) (js/Object.entries x)) " ") "}")))
