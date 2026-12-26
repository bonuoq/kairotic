;; SPDX-License-Identifier: MPL-2.0
;; Study 89 · the corpus as the engine reads it (Node only): Bach's chorales phrase by phrase (studies/_shared/chorales,
;; CC BY-NC-SA: read here, never copied into the engine), grouped by chorale, with the split #353 used: a chorale whose
;; number is a multiple of 5 is held out (measured on), the others calibrate.

(ns corpus
  (:require ["node:fs" :as fs]))

(def PHRASES
  (.-phrases (js/JSON.parse (fs/readFileSync (js/URL. "../../_shared/chorales/phrases.json" js/import.meta.url) "utf8"))))

(defn heldOut [c] (== 0 (mod (js/Number c) 5)))

(defn chorales
  "The chorales, in order, each {chorale, key, phrases: [{id, soprano, strong, satb}]} (phrases of 3 quarters at least:
   a cadence needs three)."
  []
  (let [by (js/Map.)]
    (doseq [p PHRASES
            :when (>= (count (:satb p)) 3)]
      (when-not (.has by (:chorale p))
        (.set by (:chorale p) {:chorale (:chorale p) :key (:key p) :phrases []}))
      (.push (:phrases (.get by (:chorale p)))
             {:id (:id p) :soprano (mapv first (:satb p)) :strong (:strong p) :satb (:satb p) :keys (:keys p) :lines (:lines p)}))
    (vec (.values by))))
