;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 89 · step 2's third source: figures of counterpoint against the given soprano (discussion #731).
;;
;; The partimento's schemata are named ways for a stretch of bass in itself; these are named ways for a bass *against
;; this soprano*: it takes up the soprano's notes (imitation), exchanges them with it (voice exchange), opens or
;; closes against it by step (the wedge), or carries a figure of its own that the old teachers of musical rhetoric
;; named (catabasis and anabasis, the passus duriusculus). Each is found where the soprano allows it, its notes
;; checked against the soprano (consonant on every strong quarter, on all the weak ones but one), and the bridge then
;; writes the line through them, as for a schema. Each line says which figure it carries, where, and why: the figure
;; is the argument the line makes; its cost only says how rare it is.

(ns figures
  (:require ["./tonal.mjs" :as t]))

(def degree-of
  "Each syllable's degree, 0 do … 6 ti, whatever its alteration."
  {:do 0 :di 0 :ra 1 :re 1 :ri 1 :me 2 :mi 2 :fa 3 :fi 3 :se 4 :sol 4 :si 4 :le 5 :la 5 :li 5 :te 6 :ti 6})

(def circled "①②③④⑤⑥⑦")

(defn sop-degree
  "A soprano note (MIDI) as a degree of key k counted from the tonic in its octave: do 0, the do above 7."
  [k s]
  (let [tp (t/tonic-pc k)]
    (+ (get degree-of (t/deg k s)) (* 7 (js/Math.floor (/ (- s tp) 12))))))

(defn degree-pcs
  "The pitch class of each degree of a stretch ds in key k: in minor ⑥ and ⑦ raised going up a step, and ⑦ before ①."
  [k ds]
  (let [tp (t/tonic-pc k) minor? (== (:mode k) "minor")
        sc (if minor? [0 2 3 5 7 8 10] [0 2 4 5 7 9 11]) n (count ds)]
    (vec (map-indexed (fn [i d]
                        (let [dd (mod d 7) nx (when (< (inc i) n) (nth ds (inc i)))
                              up? (and minor? (some? nx) (== nx (inc d)) (contains? #{5 6} dd))]
                          (t/pc (+ tp (nth sc dd) (if up? 1 0)))))
                      ds))))

(def consonant "Interval classes over the bass (semitones) that are consonant: 8ve, 3rds, 5th, 6ths." #{0 3 4 7 8 9})

(defn misses
  "How many quarters of a stretch from at, of pitch classes pcs, are dissonant against the soprano, or nil when a
   strong quarter is, or more than one weak one."
  [soprano strong at pcs]
  (let [ms (keep-indexed (fn [j pc] (let [q (+ at j)] (when-not (contains? consonant (t/pc (- (nth soprano q) pc))) q))) pcs)]
    (when (and (<= (count ms) 1) (not-any? #(nth strong % false) ms)) (count ms))))

(defn- deg-text [ds] (.join (clj->js (map #(nth circled (mod % 7)) ds)) "–"))

(defn- quarters-text [at len] (str "quarters " (inc at) "–" (+ at len)))

;; ───────── the figures ─────────
;; Each finds its placements under a soprano in key k before quarter end: [{:at :len :ds :pcs :why :moves?} …];
;; :ds the bass's degrees (its steps and repeats are what the line keeps), or :moves, the exact semitones it moves by.

(defn imitations
  "The bass takes up a motive of the soprano (three to five notes that move) one to three quarters later: at the octave,
   the same notes; at the 5th or the 4th below, the same degrees moved."
  [k soprano end]
  (let [n (count soprano)]
    (for [len [5 4 3] a (range 0 n) dl [1 2 3] [tr how] [[0 "at the octave"] [-4 "at the 5th below"] [-3 "at the 4th below"]]
          :let [b (+ a dl)]
          :when (<= (+ b len) end)
          :let [motive (subvec soprano a (+ a len)) sd (mapv #(sop-degree k %) motive)]
          :when (and (> (count (distinct sd)) 2) (some #(not= 0 %) (map - (rest sd) sd)))
          :let [ds (mapv #(+ % tr) sd)]]
      {:at b :len len :ds ds :pcs (if (zero? tr) (mapv t/pc motive) (degree-pcs k ds))
       :figure "imitation" :how how
       :why (str "the bass takes up the soprano's " (deg-text sd) " (quarters " (inc a) "–" (+ a len) ") " dl
                 (if (== dl 1) " quarter" " quarters") " later, " how ", " (quarters-text b len))})))

(defn exchanges
  "The bass sings the soprano's notes the other way round: a step of three notes (mi–re–do under do–re–mi), or a 3rd."
  [k soprano end]
  (concat
   (for [q (range 0 (- end 2))
         :let [sd (mapv #(sop-degree k (nth soprano %)) [q (+ q 1) (+ q 2)]) [x y z] sd]
         :when (and (== 1 (js/Math.abs (- y x))) (== (- y x) (- z y)))]
     {:at q :len 3 :ds [z y x] :pcs (degree-pcs k [z y x]) :figure "voice-exchange"
      :why (str "the bass sings the soprano's " (deg-text sd) " the other way, " (deg-text [z y x]) ", " (quarters-text q 3))})
   (for [q (range 0 (- end 1))
         :let [sd (mapv #(sop-degree k (nth soprano %)) [q (+ q 1)]) [x y] sd]
         :when (== 2 (js/Math.abs (- y x)))]
     {:at q :len 2 :ds [y x] :pcs (degree-pcs k [y x]) :figure "voice-exchange"
      :why (str "the bass sings the soprano's 3rd " (deg-text sd) " the other way, " (deg-text [y x]) ", " (quarters-text q 2))})))

(defn wedges
  "While the soprano steps one way (three notes or more), the bass steps the other, from an octave or a 10th below it."
  [k soprano end]
  (for [len [6 5 4 3] q (range 0 (inc (- end len)))
        :let [sd (mapv #(sop-degree k (nth soprano %)) (range q (+ q len))) dirs (map - (rest sd) sd)]
        :when (and (every? #(== 1 (js/Math.abs %)) dirs) (every? #(== % (first dirs)) dirs))
        [from how] [[0 "an octave"] [2 "a 10th"]]
        :let [b0 (- (first sd) from) ds (mapv #(- b0 (- % (first sd))) sd)]]
    {:at q :len len :ds ds :pcs (degree-pcs k ds) :figure "wedge"
     :why (str "the bass steps " (if (pos? (first dirs)) "down" "up") " as the soprano steps " (if (pos? (first dirs)) "up" "down")
               ", from " how " below it, " (quarters-text q len) ": the voices " (if (pos? (first dirs)) "open" "close"))}))

(defn basis
  "Catabasis and anabasis: the bass falls or rises by step, five quarters or more (a figure of lowering or of rising,
   as Kircher and Bernhard named them)."
  [k soprano end]
  (for [len [8 7 6 5] q (range 0 (inc (- end len))) d0 (range 7) dir [-1 1]
        :let [ds (mapv #(+ d0 (* dir %)) (range len))]]
    {:at q :len len :ds ds :pcs (degree-pcs k ds) :figure (if (neg? dir) "catabasis" "anabasis")
     :why (str "the bass " (if (neg? dir) "falls" "rises") " by step " (deg-text ds) ", " (quarters-text q len)
               (if (neg? dir) ": a figure of lowering (catabasis)" ": a figure of rising (anabasis)"))}))

(defn passus
  "The passus duriusculus: the bass falls by semitones from ① to ⑤ (in minor; its lament)."
  [k soprano end]
  (when (== (:mode k) "minor")
    (let [tp (t/tonic-pc k) pcs (mapv #(t/pc (- tp %)) (range 6))]
      (for [q (range 0 (inc (- end 6)))]
        {:at q :len 6 :pcs pcs :moves (vec (repeat 5 -1)) :figure "passus-duriusculus"
         :why (str "the bass falls by semitones from ① to ⑤, " (quarters-text q 6) ": the lament's chromatic fourth (passus duriusculus)")}))))

(def catalogue
  "The figures, as data: id, name, where the name comes from, and how each is found."
  [{:id "imitation" :name "imitation" :ref "imitatio; Bernhard, Tractatus" :find imitations}
   {:id "voice-exchange" :name "voice exchange" :ref "Stimmtausch" :find exchanges}
   {:id "wedge" :name "wedge" :ref "contrary motion by step" :find wedges}
   {:id "catabasis" :name "catabasis" :ref "Kircher, Musurgia (1650)" :find basis}
   {:id "anabasis" :name "anabasis" :ref "Kircher, Musurgia (1650)" :find nil}
   {:id "passus-duriusculus" :name "passus duriusculus" :ref "Bernhard, Tractatus" :find passus}])

(defn score "How well a placement fits: its length, less a weak quarter off it." [pl] (- (:len pl) (* 1.5 (:misses pl))))

(defn placements
  "Every placement of every figure under the soprano in key k, before quarter end, that its notes allow against the
   soprano: as {:schema {:id :name :ref} :key :at :len :ds :pcs :misses :why :shift} (the shape step 2 writes a
   schema's line from)."
  [k soprano strong end]
  (let [names (into {} (map (fn [f] [(:id f) f]) catalogue))]
    (vec (for [f catalogue :when (:find f) pl ((:find f) k soprano end)
               :let [m (misses soprano strong (:at pl) (:pcs pl))]
               :when (some? m)
               :let [fid (:figure pl) fig (get names fid)]]
           (assoc pl :schema {:id (str "counterpoint/" fid) :name (:name fig) :ref (:ref fig)}
                  :key k :misses m :shift 0
                  :why (str (:name fig) " (" (:ref fig) ") in " (:name k) ": " (:why pl)
                            (if (zero? m) ", consonant with every soprano note" ", one weak soprano note against it")))))))

(defn chosen
  "The placements to write under a phrase: the best of each figure (and way: imitation at the octave and at the 5th
   are two) in each key, the best max of them."
  [keys soprano strong end max]
  (let [all (for [k keys pl (placements k soprano strong end)] pl)
        best (vals (reduce (fn [m pl] (let [id (str (:id (:schema pl)) "|" (:how pl) "|" (:name (:key pl)))]
                                        (if (and (contains? m id) (>= (score (get m id)) (score pl))) m (assoc m id pl))))
                           {} all))]
    (vec (take max (sort-by #(- (score %)) best)))))

(defn realizes?
  "Does a bass line (MIDI a quarter) carry the placement's figure: the exact semitones where the figure has them, else
   a step where it steps, the same way, and the same note where it repeats one (its other moves, by any octave)."
  [pl bass]
  (let [at (:at pl)]
    (if-let [mv (:moves pl)]
      (every? (fn [j] (== (nth mv j) (- (nth bass (+ at j 1)) (nth bass (+ at j))))) (range (count mv)))
      (let [ds (:ds pl)]
        (every? (fn [j]
                  (let [dd (- (nth ds (inc j)) (nth ds j)) dm (- (nth bass (+ at j 1)) (nth bass (+ at j)))]
                    (cond (== dd 0) (== dm 0)
                          (== 1 (js/Math.abs dd)) (and (<= 1 (js/Math.abs dm) 2) (== (js/Math.sign dd) (js/Math.sign dm)))
                          :else (not= dm 0))))
                (range (dec (count ds))))))))
