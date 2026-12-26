;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 94 · the blind listening deck (deck.edn): which phrase each trial is, which engine is behind each
;; letter, and, once every trial is answered, what was chosen. Fixed before it is heard: the deck says its variants,
;; its trials and its stopping rule, and this file only reads them.
(ns deck
  (:require ["../../75-voice/kairotic/edn.mjs" :refer [readEdn readText]]))

(defn ^:async loadDecks "The decks of deck.edn, in order." []
  (readEdn (js-await (readText (js/URL. "../deck.edn" js/import.meta.url)))))

(defn- rng "A small seeded generator (mulberry32): the same seed, the same draws." [seed]
  (let [a (atom (bit-or seed 0))]
    (fn []
      (swap! a #(bit-or (+ % 0x6D2B79F5) 0))
      (let [t (js/Math.imul (bit-xor @a (unsigned-bit-shift-right @a 15)) (bit-or 1 @a))
            t (bit-xor t (+ t (js/Math.imul (bit-xor t (unsigned-bit-shift-right t 7)) (bit-or 61 t))))]
        (/ (unsigned-bit-shift-right (bit-xor t (unsigned-bit-shift-right t 14)) 0) 4294967296)))))

(defn- shuffled [r xs]
  (reduce (fn [v i] (let [j (js/Math.floor (* (r) (inc i))) a (nth v i) b (nth v j)] (assoc v i b j a)))
          (vec xs) (range (dec (count xs)) 0 -1)))

(def ^:private williams "A balanced Latin square of four (Williams): each engine at each letter once a row set, and
  each one after each other once." [[0 1 3 2] [1 2 0 3] [2 3 1 0] [3 0 2 1]])

(defn trials
  "The deck's trials in its order: [{:n :melody :phrase :order [engine ids, A first]}]. Which engine is which number,
   and which trial takes which row of a balanced square (each row once every four trials, never twice running), are
   drawn from the seed, the same every time: so each engine
   is at each letter about as often as the others (ten trials: two or three times), and no letter is any engine's. A
   deck whose :letters is \"reversed\" draws the same, and reverses each trial's letters: its A is the other's D."
  [deck engine-ids]
  (let [r (rng (:seed deck)) ids (shuffled r engine-ids) n (count (:trials deck))
        rows (->> (range (js/Math.ceil (/ n 4)))
                  (reduce (fn [acc _] (let [c (shuffled r (range 4))
                                            c (if (= (first c) (peek acc)) (vec (concat (rest c) [(first c)])) c)]
                                        (into acc c)))
                          [])
                  (take n) vec)]
    (vec (map-indexed (fn [i [m p]] (let [o (mapv #(nth ids %) (nth williams (nth rows i)))]
                                      {:n i :melody m :phrase p :order (if (= "reversed" (:letters deck)) (vec (reverse o)) o)}))
                      (:trials deck)))))

(defn letters "The letters of a trial, A first, for the engines that wrote a bass under it." [t has?]
  (vec (keep-indexed (fn [i id] (when (has? id) {:letter (nth "ABCD" i) :engine id})) (:order t))))

(defn done? "Every trial answered: only then is anything shown." [ts answers]
  (every? (fn [t] (some? (get answers (str (:n t))))) ts))

(defn tally
  "Once the deck is done: how many times each engine's bass was chosen, and in which trials. Before, nil: the deck
   is not read in pieces."
  [ts answers engine-ids]
  (when (done? ts answers)
    (into {} (for [id engine-ids]
               [id (vec (keep (fn [t] (when (= id (:engine (get answers (str (:n t))))) (inc (:n t)))) ts))]))))
