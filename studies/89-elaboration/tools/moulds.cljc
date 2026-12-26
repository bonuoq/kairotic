;; SPDX-License-Identifier: MPL-2.0
;; Study 89 · how often Bach writes each of step 2's moulds of dissonance (discussion #731), on the calibration
;; chorales: the mould's chord on a quarter, read from his four voices (its 5th may be left out), the bass on the
;; mould's tone of it, its 7th held in the same voice from the quarter before and falling a step (or a semitone) on the
;; quarter after. Writes nothing: engine/moulds.cljc's :bach, :cadence, :strong and :voices are these numbers.
;;   node studies/89-elaboration/tools/moulds.mjs

(ns moulds-count
  (:require ["./corpus.mjs" :refer [chorales heldOut]]
            ["../kairotic/moulds.mjs" :as md]))

(def letter-pc {"C" 0 "D" 2 "E" 4 "F" 5 "G" 7 "A" 9 "B" 11})
(defn pc [x] (mod (mod x 12) 12))
(defn tonic [k]
  (let [[_ l alter] (.exec #"^([A-G])([#b]?)" k)]
    (pc (+ (get letter-pc l) (case alter "#" 1 "b" -1 0)))))

(def kind-intervals {"7" [0 4 7 10] "m7" [0 3 7 10] "maj7" [0 4 7 11] "ø7" [0 3 6 10]})

(defn spells?
  "Do a quarter's four voices spell the chord of root r and kind (its 5th may be left out)?"
  [sq r kind]
  (let [want (mapv #(pc (+ r %)) (get kind-intervals kind)) ps (set (map pc sq))]
    (and (every? #(some (fn [w] (== w %)) want) ps)
         (every? #(contains? ps (nth want %)) [0 1 3]))))

(defn found
  "The mould a phrase's quarter t sounds, and the voice (0 soprano … 3 bass) that holds its 7th, or nil."
  [satb keys t]
  (let [k (nth keys t) tp (tonic k) mode (if (.includes k "minor") "minor" "major") sq (nth satb t)]
    (first (for [m md/moulds
                 :let [r (pc (+ tp (:root m)))
                       kind (first (filter #(spells? sq r %) (get (:kinds m) mode)))]
                 :when kind
                 :let [ivs (mapv #(pc (+ r %)) (get kind-intervals kind)) sev (nth ivs 3)]
                 :when (== (pc (nth sq 3)) (nth ivs (:bass m)))
                 :let [v (first (filter (fn [v] (let [x (nth sq v)]
                                                  (and (== (pc x) sev) (== (nth (nth satb (dec t)) v) x)
                                                       (<= 1 (- x (nth (nth satb (inc t)) v)) 2))))
                                        [0 1 2 3]))]
                 :when (some? v)]
             [(:id m) v]))))

(def phrases (vec (mapcat :phrases (remove #(heldOut (:chorale %)) (chorales)))))

(def tally
  (reduce (fn [acc p]
            (let [n (count (:satb p))]
              (reduce (fn [acc t]
                        (if-let [[id v] (found (:satb p) (:keys p) t)]
                          (-> acc
                              (update-in [id :n] (fnil inc 0))
                              (update-in [id :cadence] (fnil + 0) (if (>= t (- n 3)) 1 0))
                              (update-in [id :strong] (fnil + 0) (if (nth (:strong p) t false) 1 0))
                              (update-in [id :voices (nth ["S" "A" "T" "B"] v)] (fnil inc 0)))
                          acc))
                      acc (range 1 (dec n)))))
          {} phrases))

(println (str (count phrases) " calibration phrases"))
(doseq [m md/moulds]
  (let [x (get tally (:id m)) n (or (:n x) 0) share (fn [k] (.toFixed (/ (or (get x k) 0) (max n 1)) 2))]
    (println (str (.padEnd (:id m) 7) " " n "  cadence " (share :cadence) "  strong " (share :strong) "  " (js/JSON.stringify (clj->js (:voices x)))
                  (when (not= n (:bach m)) (str "  (moulds.cljc says " (:bach m) ")"))))))
