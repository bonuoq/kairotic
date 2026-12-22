;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 89 · tonal: keys, degrees and chords, as the cadence step reads them (discussion #731).
;;
;; A pitch class is a whole number 0…11 (C = 0). A key is {:tonic pc :mode "major"|"minor" :name "G major"}. Inside a
;; key every pitch class is read over its tonic: 0 the tonic, 7 the dominant, 11 the leading tone. A chord is the set of
;; pitch classes it holds, over the key's tonic.

(ns tonal)

(defn pc "A whole number's pitch class." [n] (mod (+ (mod n 12) 12) 12))

(def letter {"C" 0 "D" 2 "E" 4 "F" 5 "G" 7 "A" 9 "B" 11})

(defn tonic-pc
  "The pitch class of a tonic as it is written: \"F#\", \"Bb\", \"E-\"."
  [s]
  (reduce (fn [acc ch] (cond (or (== ch "#") (== ch "♯")) (inc acc)
                             (or (== ch "b") (== ch "♭") (== ch "-")) (dec acc)
                             :else acc))
          (get letter (subs s 0 1))
          (subs s 1)))

(def major-names ["C" "Db" "D" "Eb" "E" "F" "F#" "G" "Ab" "A" "Bb" "B"])
(def minor-names ["C" "C#" "D" "Eb" "E" "F" "F#" "G" "G#" "A" "Bb" "B"])

(defn key-of "A key from its tonic's pitch class and its mode." [t mode]
  (let [t (pc t)]
    {:tonic t :mode mode :name (str (get (if (== mode "minor") minor-names major-names) t) " " mode)}))

(defn read-key
  "A key as the corpus writes it: {:tonic \"G\" :mode \"major\"} or \"G major\". A church mode is read as the major or
   minor it is nearest (its :mode is what the edition gives: major or minor)."
  [k]
  (if (string? k)
    (let [[t m] (.split k " ")] (key-of (tonic-pc t) (if (== m "minor") "minor" "major")))
    (key-of (tonic-pc (:tonic k)) (if (== (:mode k) "minor") "minor" "major"))))

(defn relative "The relative key: a minor 3rd below a major tonic, above a minor one." [k]
  (if (== (:mode k) "major") (key-of (+ (:tonic k) 9) "minor") (key-of (+ (:tonic k) 3) "major")))

(defn fifth-up [k] (key-of (+ (:tonic k) 7) (:mode k)))
(defn fifth-down [k] (key-of (+ (:tonic k) 5) (:mode k)))

(defn neighbours
  "The keys a phrase of a chorale in key k may close in, each with its relation to k: k itself, its dominant, its
   subdominant, and the relative of each of the three."
  [k]
  (let [d (fifth-up k) s (fifth-down k)]
    [[:tonic k] [:dominant d] [:subdominant s]
     [:relative (relative k)] [:relative-dominant (relative d)] [:relative-subdominant (relative s)]]))

(defn relation
  "How key b stands to key a, as neighbours names it (nil when b is not one of a's neighbours)."
  [a b]
  (some (fn [[r k]] (when (and (== (:tonic k) (:tonic b)) (== (:mode k) (:mode b))) r)) (neighbours a)))

(defn over "Pitch class n read over key k's tonic." [k n] (pc (- n (:tonic k))))

(def scale
  "The pitch classes a key's music uses, over its tonic: in minor the 6th and 7th both ways."
  {"major" #{0 2 4 5 7 9 11}
   "minor" #{0 2 3 5 7 8 9 10 11}})

(def chords
  "The chords of a key, by name, as pitch classes over its tonic. V/V is the dominant's dominant. In minor, I is the
   major tonic a chorale may close on (the tierce de Picardie)."
  {"major" {:I #{0 4 7} :ii #{2 5 9} :iii #{4 7 11} :IV #{5 9 0} :V #{7 11 2} :vi #{9 0 4} :vii #{11 2 5} :V/V #{2 6 9}}
   "minor" {:i #{0 3 7} :I #{0 4 7} :ii #{2 5 8} :III #{3 7 10} :iv #{5 8 0} :IV #{5 9 0} :V #{7 11 2} :VI #{8 0 3}
            :vii #{11 2 5} :V/V #{2 6 9}}})

(defn chord "The pitch classes of chord name c in mode m." [m c] (get (get chords m) c))

(defn chords-over
  "The names of the chords of mode m that hold bass pitch class b."
  [m b]
  (vec (keep (fn [[c pcs]] (when (contains? pcs b) c)) (get chords m))))

(defn seventh
  "Chord c of mode m with its 7th: the scale's note a 3rd above its 5th (V's 7th the 4th degree; vii's the 6th). The V
   is left without it: its 7th is a figure the cadence asks for or not."
  [m c]
  (let [pcs (chord m c)]
    (if (== c :V)
      pcs
      (let [root (some (fn [r] (when (and (or (contains? pcs (pc (+ r 7))) (contains? pcs (pc (+ r 6)))) (or (contains? pcs (pc (+ r 3))) (contains? pcs (pc (+ r 4))))) r)) pcs)
            sev (when (some? root) (some (fn [d] (let [x (pc (+ root d))] (when (contains? (get scale m) x) x))) [10 11 9]))]
        (if (some? sev) (conj pcs sev) pcs)))))

(defn root "The root of chord c of mode m (its triad's), over the tonic." [m c]
  (let [pcs (chord m c)]
    (some (fn [r] (when (and (or (contains? pcs (pc (+ r 7))) (contains? pcs (pc (+ r 6))))
                             (or (contains? pcs (pc (+ r 3))) (contains? pcs (pc (+ r 4))))) r))
          pcs)))

(defn resolves-to
  "Where chord c of mode m, with its 7th, leads when it is of the V's family (IJzerman, ch. 6 and 7): a dominant 7th to
   the chord a 5th below its root, a diminished or half-diminished 7th to the one a semitone above; nil when it is
   not of that family. Their 7ths are semiconsonances: they need no preparation, but they need that resolution."
  [m c]
  (let [pcs (seventh m c)
        shape? (fn [r shape] (and (== (count pcs) 4) (every? #(contains? pcs (pc (+ r %))) shape)))]
    (some (fn [r] (cond (shape? r [0 4 7 10]) (pc (+ r 5))
                        (or (shape? r [0 3 6 9]) (shape? r [0 3 6 10])) (pc (+ r 1))))
          pcs)))
