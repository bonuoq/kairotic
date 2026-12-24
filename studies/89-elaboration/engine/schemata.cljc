;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 89 · step 2's second source: the partimento's schemata under a given soprano (discussion #731).
;;
;; The bridge's lines are the commonest ways under each quarter; the schemata of a partimento are named ways for a
;; whole stretch of bass (Job IJzerman, Harmony, Counterpoint, Partimento, chapters 1, 2 and 5, as @kairotic/cac's
;; partimento.mjs has them as data). Here each schema is read as a skeleton (its bass degree by degree, what sounds
;; above each) and placed under the soprano wherever the soprano's notes fit what it puts above its bass: every
;; strong quarter, and all the weak ones but one at most. A placement then asks the bridge for the line through those
;; notes (any octave), so the rest of the phrase and the cadence step 1 chose are written as before; the line says
;; which schema it comes from, where, and why it was placed there.
;;
;; The partimento module is given (:partimento of the problem's :given): the engine does not load packages.

(ns schemata
  (:require ["./tonal.mjs" :as t]))

;; ───────── the skeletons ─────────

(def degree-of
  "Each syllable's degree, 0 do … 6 ti, whatever its alteration."
  {:do 0 :di 0 :ra 1 :re 1 :ri 1 :me 2 :mi 2 :fa 3 :fi 3 :se 4 :sol 4 :si 4 :le 5 :la 5 :li 5 :te 6 :ti 6})

(defn classes
  "What a figure puts above its bass, as interval classes (0 the octave, 2 a 3rd, 4 a 5th …): a two-part schema's
   numbers (3, 6, 7–6), or a chord's figures (\"5/3\", \"6/3\", \"7/3\", \"4/2\"; a lone 6 has its 3rd, a lone 7 its
   3rd and 5th)."
  [fig]
  (if (number? fig)
    #{(mod (dec fig) 7)}
    (let [ns (map js/Number (or (.match (str fig) (js/RegExp. "\\d+" "g")) []))
          cs (set (conj (map #(mod (dec %) 7) ns) 0))]
      (cond (and (== 1 (count ns)) (== 6 (first ns))) (conj cs 2)
            (and (== 1 (count ns)) (== 7 (first ns))) (conj cs 2 4)
            :else cs))))

(defn events->notes
  "A schema's events as one bass note a quarter: {:d degree :above #{classes} :key-on degree-or-nil}. A pedal (a bass
   held under chords of its own) is a note a chord; any other event is one note, whatever its length."
  [events galant?]
  (vec (mapcat (fn [e]
                 (let [d (aget e 0) chords (aget e 2) o (or (aget e 3) {})]
                   (if (and galant? (:pedal o))
                     (map-indexed (fn [j ch] {:d d :above (classes ch) :key-on (when-let [k (nth (or (:keys o) []) j nil)] (:on k))}) chords)
                     [{:d d :above (reduce into #{} (map classes (if (js/Array.isArray chords) chords [chords])))
                       :key-on (when-let [k (nth (or (:keys o) []) 0 nil)] (:on k))}])))
               events)))

(def plain-scales "Scales in parallel 3rds or 6ths: the bridge's own lines already." #{"thirds" "sixths"})

(defn skeletons
  "Every schema of the partimento module P as a skeleton: {:id :name :ref :about :notes :sequence :modes}. The
   two-part and three-part schemata of chapters 1–2 are sequences (any stretch of four notes or more, on any degree);
   the Galant schemata of chapter 5 are whole and on their own degrees, but for the leaping and Monte Romanescas."
  [P]
  (let [sk (fn [prefix id s galant? sequence?]
             (let [mode (:mode s)
                   minor-twin (aget (.-GALANT P) (str id "-minor"))]
               {:id (str prefix id) :name (:name s) :ref (:ref s) :about (:about s)
                :notes (events->notes (:events s) galant?) :sequence sequence?
                :modes (cond (== mode "minor") #{"minor"} (and galant? minor-twin) #{"major"} :else #{"major" "minor"})}))]
    (vec (concat
          (for [[id s] (js/Object.entries (.-SCHEMATA P)) :when (not (contains? plain-scales id))] (sk "partimento/" id s false true))
          (for [[id s] (js/Object.entries (.-SCHEMATA3 P)) :when (not= id "tied-bass")] (sk "partimento/" id s false true))
          (for [[id s] (js/Object.entries (.-GALANT P))]
            (sk "galant/" id s true (contains? #{"leaping-romanesca" "leaping-romanesca-minor" "monte-romanesca" "monte-romanesca-minor"} id)))))))

;; ───────── placing a skeleton under the soprano ─────────

(defn bass-pcs
  "The pitch class of each note of a stretch of degrees ds in key k (P's key K): in minor ⑥ and ⑦ raised going up a
   step, and ⑦ before ①."
  [K k ds]
  (let [tp (t/tonic-pc k) n (count ds)]
    (vec (map-indexed (fn [i d]
                        (let [nx (when (< (inc i) n) (nth ds (inc i)))
                              r (if (and (.mutable K d) (some? nx) (== nx (inc d))) 1 0)]
                          (t/pc (+ tp (.semi K d r)))))
                      ds))))

(defn fits
  "Where the soprano's notes fit what a stretch of a skeleton puts above its bass: [quarter …] that fit, or nil when a
   strong quarter does not or more than one weak one does not."
  [k soprano strong at notes]
  (let [misses (keep-indexed
                (fn [j nt]
                  (let [q (+ at j) s (nth soprano q)
                        sd (get degree-of (t/deg k s))
                        ic (mod (- sd (mod (:d nt) 7)) 7)]
                    (when-not (contains? (:above nt) ic) q)))
                notes)]
    (when (and (<= (count misses) 1) (not-any? #(nth strong % false) misses))
      (count misses))))

(defn placements
  "Every way a skeleton fits under the soprano before quarter end (the cadence's), in key k: {:schema :at :shift :key
   :notes :pcs :misses}. A sequence is tried on every stretch of four notes or more and on every degree; a Galant schema
   whole, as written."
  [P skel k soprano strong end]
  (when (contains? (:modes skel) (:mode k))
    (let [K (.keyOf P {:tonic (nth ["C" "C#" "D" "Eb" "E" "F" "F#" "G" "Ab" "A" "Bb" "B"] (t/tonic-pc k)) :mode (:mode k)})
          ns (:notes skel) n (count ns)
          spans (if (:sequence skel)
                  (for [from (range n) len (range 4 (inc (- n from)))] [from len])
                  [[0 n]])]
      (vec (for [[from len] spans
                 shift (if (:sequence skel) (range 7) [0])
                 at (range 0 (inc (- end len)))
                 :let [part (mapv #(update % :d + shift) (subvec ns from (+ from len)))
                       m (fits k soprano strong at part)]
                 :when (some? m)]
             {:schema skel :at at :len len :shift shift :key k :notes part :misses m
              :pcs (bass-pcs K k (mapv :d part))})))))

(defn applied
  "The same placement with applied dominants, where its bass moves allow them: over a note whose next is a 4th up or a
   5th down, the chord a dominant on that note (a V7 of the next, as Bach makes a Fifth Down Fourth Up chromatic); under
   a note whose next is a step up, the leading tone of the next, and over it the next's V6/5 (the Monte). Each such
   quarter asks the bridge for its root and a dominant's kind ({quarter root-pc} :roots). Nil where nothing changes."
  [pl]
  (let [ds (mapv :d (:notes pl)) pcs (:pcs pl) n (count ds)
        ch (keep (fn [j]
                   (let [dd (- (nth ds (inc j)) (nth ds j)) nxt (nth pcs (inc j))]
                     (cond (contains? #{3 -4} dd) [j (nth pcs j) (nth pcs j)]
                           (== dd 1) [j (t/pc (dec nxt)) (t/pc (+ nxt 7))]
                           :else nil)))
                 (range (dec n)))]
    (when (>= (count ch) 2)
      (assoc pl :applied true
             :pcs (reduce (fn [v [j b _]] (assoc v j b)) pcs ch)
             :roots (into {} (map (fn [[j _ r]] [(+ (:at pl) j) r]) ch))))))

(defn score "How well a placement fits: longer and with fewer misses first." [pl] (- (:len pl) (* 1.5 (:misses pl))))

(defn chosen-placements
  "The placements to write under a phrase: the best of each schema in each key, the best max of them."
  [P skels keys soprano strong end max]
  (let [all (for [k keys skel skels pl (placements P skel k soprano strong end)] pl)
        best (vals (reduce (fn [m pl] (let [id (str (:id (:schema pl)) "|" (:name (:key pl)))]
                                        (if (and (contains? m id) (>= (score (get m id)) (score pl))) m (assoc m id pl))))
                           {} all))]
    (let [top (vec (take max (sort-by #(- (score %)) best)))]
      ;; and each with its applied dominants, where its moves allow them
      (into top (keep applied top)))))

(defn realizes?
  "Does a bass line (MIDI a quarter) move as the placement's skeleton does: a step where it steps, the same way, and
   the same note where it repeats one (its other moves, by any octave)."
  [pl bass]
  (let [ds (mapv :d (:notes pl)) at (:at pl)]
    (every? (fn [j]
              (let [dd (- (nth ds (inc j)) (nth ds j)) dm (- (nth bass (+ at j 1)) (nth bass (+ at j)))]
                (cond (== dd 0) (== dm 0)
                      (== 1 (js/Math.abs dd)) (and (<= 1 (js/Math.abs dm) 2) (== (js/Math.sign dd) (js/Math.sign dm)))
                      :else (not= dm 0))))
            (range (dec (count ds))))))

(def circled "①②③④⑤⑥⑦")

(defn why
  "Why a placement's line is there, in words."
  [pl]
  (let [s (:schema pl)]
    (str (:name s) " (" (:ref s) ") in " (:name (:key pl)) ", quarters " (inc (:at pl)) "–" (+ (:at pl) (:len pl)) ": "
         (.join (clj->js (map #(nth circled (mod (:d %) 7)) (:notes pl))) " ")
         (if (zero? (:misses pl)) ", every soprano note fits it" ", one weak soprano note off it")
         (when (:applied pl) "; with applied dominants on its way"))))
