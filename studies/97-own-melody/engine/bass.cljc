;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 97 · bass: which of its notes each chord of a way has in the bass (discussions #342, #353). A step under
;; the harmony, which it never changes, and over the voices, which sing it as it is.
;;
;;   a bass    a note a chord: 0 the root, 1 the 3rd, 2 the 5th, 3 the 7th
;;   a style   where its counts come from (bass.edn): "preludes", Bach's Orgelbüchlein, or "chorales". How often a chord has each
;;             of its notes in the bass, and how much more often than by chance the bass goes on as it does
;;
;; The rules, each with its name:
;;   seventh       the 7th in the bass falls a step
;;   leading-tone  the 3rd of a dominant 7th in the bass rises a semitone, or falls to the 5th of its tonic; before the 7th chord a
;;                 5th below it falls a semitone, to its 7th, and before another 7th chord it may go a tone up or down (counted in the chorales)
;;   six-four      a triad's 5th in the bass is come to and left by step, or held
;;   perfect       no 5th or octave with the cantus twice in a row, where both move
;;   doubled       in a 7th chord the cantus and the bass have the same note only if it is the root
;;   close         the last chord has its root
;;   voices        an alto and a tenor can go from this bass to the next (given by who asks: prelude.cljc)
;;
;; Every bass that keeps them is counted, and one is drawn, as often as its share: always the likeliest would be to have no
;; inversion of a 7th at all.

(ns bass
  (:require ["../../75-voice/kairotic/edn.mjs" :refer [readEdn readText]]
            ["./harmony.mjs" :as h]))

(def counts (readEdn (js-await (readText (js/URL. "../bass.edn" js/import.meta.url)))))
(def styles ["preludes" "chorales"])

(defn role "A chord as the bass sees it: the dominant of a degree is a dominant." [id] (nth (.split (h/own id) "/") 0))
(def motions "How a bass goes on, by its semitones up, whatever the octave."
  ["same" "up-step" "up-step" "up-3rd" "up-3rd" "4th-5th" "tritone" "4th-5th" "down-3rd" "down-3rd" "down-step" "down-step"])
(defn- by-step? [d] (contains? #{0 1 2 10 11} d))

(defn- smooth "Counts as shares, with k more counted as other shares say." [ns k others]
  (let [ns (or ns [0 0 0 0]) all (+ k (reduce + 0 ns))] (mapv (fn [n o] (/ (+ n (* k o)) all)) ns others)))
(defn shares
  "How often a chord has each of its notes in the bass. The preludes are few: five more are counted as the chorales have it.
   last?: the chord before the last."
  [style mode id last?]
  (let [r (role id) seven (== r "V7") any (if seven [0.25 0.25 0.25 0.25] [0.34 0.33 0.33 0])
        of (fn [st] (if last? (get (:last (get counts st)) r) (get (get (:notes (get counts st)) mode) r)))
        chorales (smooth (of "chorales") 1 any)]
    (if (== style "chorales") chorales (smooth (of style) 5 chorales))))
(defn pull "How many times more often than by chance the bass goes on so from a note of a chord." [style seven note d]
  (let [[n by] (or (get (get (:moves (get counts style)) (str (if seven "7th-chord " "triad ") note)) (nth motions d)) [0 0])] (/ (+ n 5) (+ by 5))))

(defn refusal
  "The rule a move of the bass breaks, or nil. a, b: chords; i, j: their notes in the bass; c, e: the cantus, pitch classes, as a is
   left and as b comes."
  [a i b j c e]
  (let [u (nth (:pcs a) i) v (nth (:pcs b) j) d (mod (- v u) 12) seven (== (count (:pcs a)) 4)]
    (cond
      (and seven (== i 3) (not (contains? #{10 11} d))) "bass/seventh"
      (and seven (== i 1) (not (contains? #{1 8} d)) (not (and (== (count (:pcs b)) 4) (if (== (mod (- (nth (:pcs b) 0) (nth (:pcs a) 0)) 12) 5) (== d 11) (contains? #{2 10} d))))) "bass/leading-tone"
      (and (or (and (not seven) (== i 2)) (and (== j 2) (== (count (:pcs b)) 3))) (not (by-step? d))) "bass/six-four"
      (and (not (== d 0)) (not (== c e)) (let [x (mod (- c u) 12)] (and (== x (mod (- e v) 12)) (or (== x 0) (== x 7))))) "bass/perfect"
      :else nil)))
(def rule-words
  {"bass/seventh" "the 7th in the bass falls a step" "bass/leading-tone" "the leading tone in the bass rises, or falls to the 5th of its tonic or to the 7th of the next chord"
   "bass/six-four" "a 6/4 is come to and left by step" "bass/perfect" "two 5ths or octaves in a row with the cantus" "bass/doubled" "the bass of a 7th chord doubles the cantus, and not at the root" "bass/close" "the last chord has its root"})

(defn figured "A chord's name with its figures." [name note]
  (let [[d of] (.split name "/") seven (.endsWith d "7")]
    (str (if seven (.slice d 0 -1) d) (nth (if seven ["⁷" "⁶₅" "⁴₃" "⁴₂"] ["" "⁶" "⁶₄"]) note) (if of (str "/" of) ""))))

(defn world
  "Every bass under a way of chords. xs: the chords that sound [{:id :pcs :at (quarter)}]; pcs: the cantus, a quarter at a time (one may say its own :mode, and that it is a :close, as the last chord always is);
   fixed: {place in xs, note}; sung, if given: (sung k i j), can the voices go from chord k with note i to the next with note j? {:count :xs :through [[{:note :count :mass} …] a chord]}, and the sums one is drawn from."
  [xs pcs mode style fixed sung]
  (let [n (count xs) make (fn [] (mapv (fn [x] (mapv (fn [_] [0 0]) (:pcs x))) xs)) B (make) F (make)
        doubled (fn [k i] (and (> i 0) (== (count (:pcs (nth xs k))) 4) (.includes (.slice pcs (:at (nth xs k)) (if (< k (dec n)) (:at (nth xs (inc k))) (count pcs))) (nth (:pcs (nth xs k)) i))))
        close? (fn [k] (or (== k (dec n)) (js/Boolean (:close (nth xs k)))))
        may (fn [k i] (and (not (doubled k i)) (or (nil? (aget fixed k)) (== (aget fixed k) i)) (or (not (close? k)) (== i 0)) (not (and (== k 0) (== i 2) (== (count (:pcs (nth xs 0))) 3)))))
        w (mapv (fn [x k] (let [s (shares style (or (:mode x) mode) (:id x) (and (< k (dec n)) (close? (inc k))))] (mapv (fn [i] (if (may k i) (nth s i) 0)) (range (count (:pcs x)))))) xs (range n))
        go (vec (for [k (range (dec n))]
                  (let [a (nth xs k) b (nth xs (inc k)) c (nth pcs (dec (:at b))) e (nth pcs (:at b))]
                    (mapv (fn [i] (mapv (fn [j] (if (or (== (nth (nth w k) i) 0) (== (nth (nth w (inc k)) j) 0) (refusal a i b j c e) (and sung (not (sung k i j)))) 0 (pull style (== (count (:pcs a)) 4) i (mod (- (nth (:pcs b) j) (nth (:pcs a) i)) 12)))) (range (count (:pcs b))))) (range (count (:pcs a)))))))]
    (doseq [i (range (count (nth w (dec n))))] (when (> (nth (nth w (dec n)) i) 0) (aset (nth B (dec n)) i [1 1])))
    (doseq [k (range (- n 2) -1 -1) i (range (count (nth w k)))]
      (when (> (nth (nth w k) i) 0)
        (aset (nth B k) i (reduce (fn [[c m] j] (let [g (nth (nth (nth go k) i) j) [c2 m2] (nth (nth B (inc k)) j)] (if (> g 0) [(+ c c2) (+ m (* g (nth (nth w (inc k)) j) m2))] [c m]))) [0 0] (range (count (nth w (inc k))))))))
    (doseq [i (range (count (nth w 0)))] (when (> (nth (nth w 0) i) 0) (aset (nth F 0) i [1 (nth (nth w 0) i)])))
    (doseq [k (range 1 n) j (range (count (nth w k)))]
      (when (> (nth (nth w k) j) 0)
        (aset (nth F k) j (reduce (fn [[c m] i] (let [g (nth (nth (nth go (dec k)) i) j) [c2 m2] (nth (nth F (dec k)) i)] (if (> g 0) [(+ c c2) (+ m (* g (nth (nth w k) j) m2))] [c m]))) [0 0] (range (count (nth w (dec k))))))))
    (let [sum (fn [t] (reduce + 0 (map-indexed (fn [i b] (* (nth b t) (if (== t 0) (if (> (nth (nth w 0) i) 0) 1 0) (nth (nth w 0) i)))) (nth B 0)))) all (sum 1)]
      {:count (sum 0) :xs xs :w w :go go :B B
       :through (mapv (fn [k] (vec (sort-by (fn [a] (- (:mass a)))
                                            (keep (fn [i] (let [[c m] (nth (nth F k) i) [c2 m2] (nth (nth B k) i)] (when (> (* c c2) 0) {:note i :count (* c c2) :mass (/ (* m m2) all)}))) (range (count (nth w k)))))))
                      (range n))})))

(defn draw "A bass, a note a chord, as often as its share; nil when there is none." [W rnd]
  (when (> (:count W) 0)
    (let [{:keys [w go B xs]} W
          pick (fn [ms] (let [r (* (rnd) (reduce + 0 ms))] (loop [i 0 s 0] (let [s (+ s (nth ms i))] (if (or (< r s) (== i (.findLastIndex ms (fn [m] (> m 0))))) i (recur (inc i) s))))))]
      (loop [k 1 out [(pick (mapv (fn [x b] (* x (nth b 1))) (nth w 0) (nth B 0)))]]
        (if (== k (count xs)) out
            (let [g (nth (nth go (dec k)) (nth out (dec k)))] (recur (inc k) (conj out (pick (mapv (fn [x y b] (* x y (nth b 1))) g (nth w k) (nth B k)))))))))))
