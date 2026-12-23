;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 89 · tonal: keys, degrees and chords in movable do (discussion #731).
;;
;; Everything a cadence says is said in movable do, whatever the key: a degree is a syllable over the key's tonic, and
;; the minor is read from do, as the major (do re me fa sol le te, with la and ti raised): the V is sol-ti-re in both
;; modes, and a rule is written once for every key. Under the syllables lies the line of fifths, as kairotic.spell
;; keeps it (C 0, G 1, F −1, F# 6, Bb −2): a key's tonic is its place there, and a syllable is a place over the tonic
;; (do 0, sol 1, fa −1, ti 5, fi 6, te −2, me −3, le −4…). Transposing is adding, a key signature is the tonic's place
;; (less three in minor), and how far two keys are apart is how far their signatures are. A pitch class (0…11, C 0) is
;; only what a sounding note is compared by.
;;
;;   a key     {:tonic fifths :mode "major"|"minor" :name "G" | "f#m" | "Gb"}: majors with a capital, minors small
;;   a degree  a syllable: :do :di :ra :re :ri :me :mi :fa :fi :se :sol :si :le :la :li :te :ti
;;   a chord   a set of degrees, by name in its mode: {:V #{:sol :ti :re}}

(ns tonal)

(defn pc "A whole number's pitch class." [n] (mod (+ (mod n 12) 12) 12))

;; ───────── the line of fifths ─────────

(def letters ["c" "d" "e" "f" "g" "a" "b"])
(def letter-fifths {"c" 0 "d" 2 "e" 4 "f" -1 "g" 1 "a" 3 "b" 5})

(defn fifths-pc "The pitch class of a place on the line of fifths." [f] (pc (* 7 f)))

(defn spelled-fifths
  "Where a written tonic is on the line of fifths: \"F#\" 6, \"Bb\" −2, \"E♭\" −3, \"E-\" −3 (the edition's flats)."
  [s]
  (reduce (fn [acc ch] (cond (or (== ch "#") (== ch "♯")) (+ acc 7)
                             (or (== ch "b") (== ch "♭") (== ch "-")) (- acc 7)
                             :else acc))
          (get letter-fifths (.toLowerCase (subs s 0 1)))
          (subs s 1)))

(defn fifths-name
  "A place on the line of fifths as kairotic.spell writes its letter: 0 \"c\", 6 \"f#\", −3 \"eb\"."
  [f]
  (let [alter (js/Math.floor (/ (inc f) 7))
        base (- f (* 7 alter))
        letter (some (fn [[l v]] (when (== v base) l)) letter-fifths)]
    (str letter (case alter 2 "##" 1 "#" -1 "b" -2 "bb" ""))))

;; ───────── keys ─────────

(defn key-of
  "A key from its tonic's place on the line of fifths and its mode; its name as a musician writes it, a major key with
   a capital and a minor one in small letters (\"Eb\" for E♭ major, \"c#m\" for C♯ minor): kairotic.spell's parse-key
   reads both, and its key-text writes them so."
  [f mode]
  (let [n (fifths-name f)]
    {:tonic f :mode mode :name (if (== mode "minor") (str n "m") (str (.toUpperCase (subs n 0 1)) (subs n 1)))}))

(defn read-key
  "A key as the corpus writes it: {:tonic \"G♭\" :mode \"major\"} or \"G♭ major\". A church mode is read as the major
   or minor the edition gives."
  [k]
  (if (string? k)
    (let [[t m] (.split k " ")] (key-of (spelled-fifths t) (if (== m "minor") "minor" "major")))
    (key-of (spelled-fifths (:tonic k)) (if (== (:mode k) "minor") "minor" "major"))))

(defn same-key? [a b] (and (== (:tonic a) (:tonic b)) (== (:mode a) (:mode b))))

(defn tonic-pc "The pitch class of a key's tonic." [k] (fifths-pc (:tonic k)))

(defn signature "A key's signature: sharps +, flats −." [k] (if (== (:mode k) "minor") (- (:tonic k) 3) (:tonic k)))

(defn relative "The relative key: the same signature, the other mode." [k]
  (if (== (:mode k) "major") (key-of (+ (:tonic k) 3) "minor") (key-of (- (:tonic k) 3) "major")))

(defn neighbours
  "The keys a phrase of a chorale in key k may close in, each with its relation to k: those whose signature is k's or
   one sharp or flat away, in either mode (k, its dominant, its subdominant and the relative of each), and the tonic's
   and the dominant's other mode (Bach's modal exchanges: G minor and D minor in a chorale in G). How often each is
   chosen is the counted rules' (key-by-position): the modal ones are rare, so they win where the soprano asks."
  [k]
  (let [d (key-of (inc (:tonic k)) (:mode k)) s (key-of (dec (:tonic k)) (:mode k))
        other (fn [x] (key-of (:tonic x) (if (== (:mode x) "minor") "major" "minor")))]
    [[:tonic k] [:dominant d] [:subdominant s]
     [:relative (relative k)] [:relative-dominant (relative d)] [:relative-subdominant (relative s)]
     [:parallel (other k)] [:dominant-parallel (other d)]]))

(defn relation
  "How key b stands to key a, as neighbours names it (nil when b is not one of a's neighbours)."
  [a b]
  (some (fn [[r k]] (when (same-key? k b) r)) (neighbours a)))

(defn distance
  "How far key b is from key a: steps between neighbours (a 5th either way, or to the relative). 0 the same key; 1 its
   dominant, subdominant or relative; 2 the relatives of those two, or the key a whole tone away."
  [a b]
  (if (same-key? a b)
    0
    (let [ds (js/Math.abs (- (signature a) (signature b)))]
      (+ ds (if (== (:mode a) (:mode b)) 0 1)))))

;; ───────── degrees: movable do, the minor from do ─────────

(def syllables
  "Each syllable's place on the line of fifths over the tonic."
  {:se -6 :ra -5 :le -4 :me -3 :te -2 :fa -1 :do 0 :sol 1 :re 2 :la 3 :mi 4 :ti 5 :fi 6 :di 7 :si 8 :ri 9 :li 10})

(def by-fifths (into {} (map (fn [[s f]] [f s]) syllables)))

(defn semis "A degree's distance above the tonic, in semitones (0…11)." [d] (fifths-pc (get syllables d)))

(defn deg
  "A sounding pitch (MIDI) as a degree of key k: the syllable whose pitch class it has, from ra to fi (the window the
   chorales spell in: in C, D♭ E♭ A♭ B♭ and F♯, never C♯ D♯ G♯ A♯ or G♭)."
  [k midi]
  (let [r (pc (- midi (tonic-pc k)))]
    (some (fn [f] (when (== (fifths-pc f) r) (get by-fifths f))) [0 1 -1 2 -2 3 -3 4 -4 5 -5 6])))

(def chromatic
  "The twelve degrees deg reads, one for each pitch class: the approach to a cadence may come from any of them."
  [:do :ra :re :me :mi :fa :fi :sol :le :la :te :ti])

(defn interval "Semitones from degree a up to degree b (0…11)." [a b] (pc (- (semis b) (semis a))))

(def scale
  "The degrees a key's music uses. In minor, from do: do re me fa sol le te, with le and te raised to la and ti."
  {"major" #{:do :re :mi :fa :sol :la :ti}
   "minor" #{:do :re :me :fa :sol :le :la :te :ti}})

(def chords
  "The chords of a key, by name, as degrees. V/V is the dominant's dominant. In minor, I is the major tonic a chorale
   may close on (the tierce de Picardie), IV the one under a raised la, VII the one on te (the V of III)."
  {"major" {:I #{:do :mi :sol} :ii #{:re :fa :la} :iii #{:mi :sol :ti} :IV #{:fa :la :do} :V #{:sol :ti :re}
            :vi #{:la :do :mi} :vii #{:ti :re :fa} :V/V #{:re :fi :la}}
   "minor" {:i #{:do :me :sol} :I #{:do :mi :sol} :ii #{:re :fa :le} :III #{:me :sol :te} :iv #{:fa :le :do}
            :IV #{:fa :la :do} :V #{:sol :ti :re} :VI #{:le :do :me} :VII #{:te :re :fa} :vii #{:ti :re :fa}
            :V/V #{:re :fi :la}}})

(def sevenths
  "The 7th each chord may carry: the scale's note a 7th over its root (in minor the diminished 7th of vii°, le). The
   V's (fa) is read and chosen before the cadence (V6/5 over ti, V4/3 over re); on the cadence's own V it is the
   figure the cadence asks for or not. IV in minor has none."
  {"major" {:I :ti :ii :do :iii :re :IV :mi :V :fa :vi :sol :vii :la :V/V :do}
   "minor" {:i :te :I :te :ii :do :III :re :iv :me :V :fa :VI :sol :VII :le :vii :le :V/V :do}})

(def roots
  "Each chord's root."
  {:I :do :i :do :ii :re :iii :mi :III :me :IV :fa :iv :fa :V :sol :vi :la :VI :le :VII :te :vii :ti :V/V :re})

(defn chord "The degrees of chord name c in mode m." [m c] (get (get chords m) c))

(defn chords-over
  "The names of the chords of mode m that hold bass degree b."
  [m b]
  (vec (keep (fn [[c ds]] (when (contains? ds b) c)) (get chords m))))

(defn seventh "Chord c of mode m with its 7th (as it is, where it takes none)." [m c]
  (let [s (get (get sevenths m) c)] (if (some? s) (conj (chord m c) s) (chord m c))))

(defn resolves-to
  "Where chord c of mode m, with its 7th, leads when it is of the V's family (IJzerman, ch. 6 and 7): a dominant 7th to
   the chord whose root is a 5th below its own, a diminished or half-diminished 7th to the one a semitone above; nil
   when it is not of that family. Their 7ths are semiconsonances: they need no preparation, but that resolution."
  [m c]
  (let [ds (seventh m c) r (get roots c)
        shape (set (map #(interval r %) ds))
        is? (fn [xs] (and (== (count ds) 4) (every? #(contains? shape %) xs)))]
    (cond (is? [0 4 7 10]) (pc (+ (semis r) 5))
          (or (is? [0 3 6 9]) (is? [0 3 6 10])) (pc (+ (semis r) 1)))))

(defn root-semis "A chord's root, in semitones over the tonic." [c] (semis (get roots c)))

(defn figured
  "A chord as a continuo player names it over its bass: its name and the figure of its inversion (ii6/5 over fa, V4/3
   over re, IV over fa, I6 over mi); sev? with its 7th."
  [m c sev? bass]
  (let [iv (interval (get roots c) bass)
        fig (if sev?
              (cond (== iv 0) "7" (contains? #{3 4} iv) "6/5" (contains? #{6 7 8} iv) "4/3" :else "4/2")
              (cond (== iv 0) "" (contains? #{3 4} iv) "6" :else "6/4"))]
    (if (== c :V/V) (str "V" fig "/V") (str (name c) fig))))
