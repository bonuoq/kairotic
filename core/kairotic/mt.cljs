;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · mt (musical trees)
;; Musical-temporal data as EDN trees, in the hiccup style: [:tag {attributes} & children].
;; It is the common language of notation, composition and CAC in Kairotic: components take trees and
;; return trees, and a canvas or a score can show one. Like bach's llll it nests freely;
;; unlike it, attributes have names, so any extra data (bach's slots) is just one more key.
;;
;; Time is in beats (a quarter note = 1); :tempo (beats per minute, 60 by default) turns it into seconds.
;;
;;   sequential  :seq :voice :section :measure {:meter [3 4]} :tuplet {:ratio [3 2]}   children one after another
;;               a measure groups its units with {:meter [5 8] :groups [2 3]}, or {:meter "5/8[2+3]"}
;;   simultaneous :par :piece :chord                                                 children at once
;;   leaves      :note {:pitch "c4" | 60.5 | :hz 440, :dur 1}   :rest {:dur 1}
;;               :param {:name :cutoff :value 400 :to 2000 :dur 4}   a parameter change (a ramp with :to)
;;               :dyn {:mark "mf"} · {:mark "<" :dur 2}           a dynamic, or a hairpin
;;               :text {:text "dolce"}                            a text indication
;;               :use {:ref :motif :transpose 5}                  a fragment defined in :defs, varied
;;               :rtm {:shares [1 [1 [1 1 1]] -1 2] :pitches "c4 d4 e4"}   proportional rhythm: shares of
;;                    its :dur (or of its measure); note values and tuplets follow from shares and meter
;;   strings     "c4/1 e4/.5 r/1 c4+e4+g4/2"                      melody shorthand inside any container
;;
;; Any node may carry :at (an offset from the start of its parent; it does not move the parent's
;; cursor), :id, and any other key. Notes also take :art [:staccato :accent], :dyn "p", :text "…",
;; :gliss [[0 0] [1 -150]] (cents over the note's duration), :env [[0 0] [0.1 1] [1 0]], :vel 0.8.
;; A written name may carry :cents (its deviation: {:pitch "c4" :cents 50} is a quarter tone above c4).
;; :tie true goes on into the next note of the same pitch (across a barline or into a tuplet: one sound,
;; tied in the score); :grace true is a grace note before the next one (it takes no time in its container).
;; A :voice with :staff "name" is written as a layer of that staff (voices that share it, layers 1, 2 …).
;; A :voice with :clef "G", "F", "G8" (the tenor's treble clef an octave down), "C3" or "C4" sets its staff's clef;
;; "G8va" / "G15ma" a treble clef one or two octaves up, "F8vb" / "F15mb" a bass clef one or two octaves down (the
;; ottava staves of a very wide range). An empty :measure with :silent true is a bar of space, not a rest.
;; A note or a chord with :cross "name" is drawn on that other staff while it stays in its voice (cross-staff notation,
;; MEI's @staff on the note); a voice with :staff-label false leaves its staff unnamed, and two such staves are joined by
;; a brace, as a keyboard's grand staff; a :measure with :clef "G" changes its staff's clef there (written at the start
;; of the bar, and back when a bar has none). (These are what a lens writes, kairotic.lens: not kept in a tree.)
;; A note may carry the text it sings (the lyrics layer, #192): :syl the syllable it begins, :wordpos :i :m :t (its place
;; in its word), :con (:d, :u, where not derived), :verses [{:syl …} …] the verses after the first; the notes after it
;; with no :syl sing it on (a melisma), and the piece a tie goes on into never has one. What prosody knows of the
;; syllable goes with it: :accent its class in its language's own words (:S, :U… in German; :acute, :grave,
;; :circumflex in Greek; :H, :L… in Japanese), :qty its quantity (:long, :short, or its morae), :lend true where a
;; line of the text ends, :lang the language, where it is not the voice's (#536).
;; A note without :dur lasts as long as the previous one of its container (1 at first). :defs (a map
;; of fragments) can sit in the attributes of any container; [:use {:ref k}] takes them from there.

(ns kairotic.mt
  (:require [clojure.string :as str]
            [clojure.edn :as edn]
            [kairotic.canvas :as cv]
            [kairotic.score :as sc]
            [kairotic.spell :as sp]))

;; ───────── nodes ─────────

(def seq-tags #{:seq :voice :measure :tuplet})
(def par-tags #{:par :chord})
;; a work: in a :piece or a :section, voices (and :par) sound together from its start, and anything
;; else — sections in a piece, measures in a section — follows in order
(def block-tags #{:piece :section})
(def mark-tags #{:param :dyn :text})
;; an open form (kairotic.paths, Study 70): fragments and the rules that join them, read by a paths box
(def open-tags #{:open :frag})
(def known-tags (into (into (into (into (into #{:note :rest :use :rtm} seq-tags) par-tags) block-tags) mark-tags) open-tags))

(defn node? [x] (and (vector? x) (keyword? (first x))))
(defn tag [n] (when (node? n) (first n)))
(defn attrs [n] (let [a (second n)] (if (map? a) a {})))
(defn kids [n] (if (map? (second n)) (subvec n 2) (subvec n 1)))
(defn make [t a ks] (into (if (seq a) [t a] [t]) ks))
;; a node keeps its metadata (where it comes from in the written tree) when it changes
(defn with-attrs [n a] (with-meta (make (tag n) a (kids n)) (meta n)))
(defn with-kids [n ks] (with-meta (make (tag n) (attrs n) ks) (meta n)))
(defn update-attrs [n f & args] (with-attrs n (apply f (attrs n) args)))

(defn tree? "Is x a musical tree (or a string of melody)?" [x] (or (node? x) (string? x)))

;; ───────── pitch ─────────

(def pc-names ["c" "c#" "d" "d#" "e" "f" "f#" "g" "g#" "a" "a#" "b"])

(defn midi-of
  "The pitch of a note as a MIDI number (with decimals for microtones), or nil."
  [a]
  (cond
    (number? (:hz a)) (when (pos? (:hz a)) (cv/hz->midi (:hz a)))
    (some? (:pitch a)) (when-let [m (sc/pitch (:pitch a))] (+ m (/ (or (:cents a) 0) 100)))
    :else nil))

(defn pitch-name
  "60 → \"c4\"; a fractional pitch stays a number."
  [m]
  (if (and (number? m) (= m (js/Math.round m)))
    (str (nth pc-names (mod m 12)) (dec (js/Math.floor (/ m 12))))
    m))

(defn spelling-of
  "How a note's pitch is written ({:step :alter :oct}, kairotic.spell), when it is a name; nil for numbers and Hz."
  [a]
  (when-not (number? (:hz a)) (sp/parse (:pitch a))))

(defn respell
  "A name for MIDI pitch m (an integer) like the name it had: a natural when there is one, else a flat for
   a flat and a sharp for a sharp (bb4 + 1 = b4, eb4 - 1 = d4, db4 + 3 = e4, eb4 + 3 = gb4)."
  [m was]
  (let [sign (if was (js/Math.sign (:alter was)) 1)]
    (first (sort-by (fn [x] [(js/Math.abs (:alter x)) (if (= (js/Math.sign (:alter x)) sign) 0 1)])
                    (filter (fn [x] (<= (js/Math.abs (:alter x)) 1)) (sp/spellings m))))))

(defn set-midi
  "Writes a new pitch in the attributes of a note, in the same kind of value it had (name, number or Hz);
   a name keeps the way it was written as far as it can (see respell)."
  [a m]
  (cond
    (number? (:hz a)) (assoc a :hz (cv/round-to (cv/midi->hz m) 3))
    (and (or (string? (:pitch a)) (keyword? (:pitch a))) (== m (js/Math.round m)))
    (assoc (dissoc a :cents) :pitch (sp/->name (respell (js/Math.round m) (spelling-of a))))
    (string? (:pitch a)) (assoc (dissoc a :cents) :pitch (pitch-name (cv/round-to m 3)))
    (keyword? (:pitch a)) (assoc (dissoc a :cents) :pitch (pitch-name (cv/round-to m 3)))
    :else (assoc (dissoc a :cents) :pitch (cv/round-to m 3))))

;; ───────── melody shorthand ─────────

(defn melody
  "\"c4/1 d4/.5 r/1 c4+e4+g4/2 f4\" → nodes. A token without /dur keeps the previous duration."
  [txt]
  (loop [toks (remove str/blank? (str/split (str/trim (str txt)) #"\s+")) prev 1 out []]
    (if (empty? toks)
      out
      (let [[p d] (str/split (first toks) #"/" 2)
            dur (if (seq d) (let [x (js/parseFloat d)] (if (js/isNaN x) prev x)) prev)
            node (if (= "r" (str/lower-case p))
                   [:rest {:dur dur}]
                   (let [ps (str/split p #"\+")]
                     (doseq [x ps] (when-not (sc/pitch x) (throw (js/Error. (str "I don't understand the note «" x "» (use c4, f#3, bb2)")))))
                     (if (= 1 (count ps))
                       [:note {:pitch (str/lower-case (first ps)) :dur dur}]
                       (into [:chord {:dur dur}] (for [x ps] [:note {:pitch (str/lower-case x)}])))))]
        (recur (rest toks) dur (conj out node))))))

;; ───────── numbers: exact fractions [n d] ─────────

(defn- gcd [a b] (if (zero? b) (js/Math.abs a) (recur b (mod a b))))
(defn- lcm [a b] (/ (* a b) (gcd a b)))
(defn- r-norm [[n d]] (let [g (gcd n d)] [(/ n g) (/ d g)]))

(defn- rat
  "x as a fraction [n d] (d > 0): exact for the beats music uses (halves, thirds, fifths, eighths…)."
  [x]
  (let [s (if (neg? x) -1 1) x (js/Math.abs x)]
    (loop [h1 1 h0 0 k1 0 k0 1 y x i 0]
      (let [a (js/Math.floor y) h (+ (* a h1) h0) k (+ (* a k1) k0)]
        (if (or (< (js/Math.abs (- x (/ h k))) 1e-9) (> i 40) (== y a))
          [(* s h) k]
          (recur h h1 k k1 (/ 1 (- y a)) (inc i)))))))

(defn- r+ [[a b] [c d]] (r-norm [(+ (* a d) (* c b)) (* b d)]))
(defn- r- [[a b] [c d]] (r-norm [(- (* a d) (* c b)) (* b d)]))
(defn- r-div [[a b] [c d]] (r-norm [(* a d) (* b c)]))
(defn- r< [[a b] [c d]] (< (* a d) (* c b)))

(defn- prime-factors "12 → [2 2 3] (smallest first: a span halves before it thirds)." [n]
  (loop [n n f 2 out []]
    (cond (< n 2) out
          (> (* f f) n) (conj out n)
          (zero? (mod n f)) (recur (/ n f) f (conj out f))
          :else (recur n (inc f) out))))

;; ───────── meters: groups and metric weight ─────────
;; A meter is [p q] (p units of 1/q), and a measure may group its units: {:meter [5 8] :groups [2 3]},
;; also written "5/8[2+3]". Groups say where the beats fall (beams, metric weight); without them a
;; meter groups as it is usually read (6/8 in two dotted quarters, 3/4 in three quarters).
;;
;; Metric level (after Rastrum, smoge/Rastrum): 0 at the start of the bar, 1 at the start of a group,
;; and deeper for each division of a group (or of the bar) by the prime factors of its units, twos
;; first, then halving. Indispensability: Clarence Barlow's ranking of how much each pulse is needed
;; for the meter to be heard as itself (N−1 the downbeat … 0 the most dispensable). It is composition
;; data, not notation: 3/4 and 6/8 hold the same six eighths and rank them differently. For a grouped
;; meter Kairotic ranks by metric level, then by Barlow inside each group, then the earlier group.

(defn parse-meter
  "\"5/8[2+3]\" → {:meter [5 8] :groups [2 3]}; \"3/4\" → {:meter [3 4]}; nil if it is not a meter."
  [s]
  (when-let [[_ p q g] (re-matches #"\s*(\d+)\s*/\s*(\d+)\s*(?:\[\s*([\d\s+]+?)\s*\])?\s*" (str s))]
    (cond-> {:meter [(js/parseInt p 10) (js/parseInt q 10)]}
      g (assoc :groups (mapv (fn [x] (js/parseInt x 10)) (str/split (str/trim g) #"\s*\+\s*"))))))

(defn meter-of
  "A meter as {:meter [p q] :groups [a b …]} (no :groups when it has none), from [5 8], \"5/8[2+3]\",
   {:meter … :groups …} or a measure."
  [x]
  (cond
    (node? x) (meter-of (attrs x))
    (string? x) (or (parse-meter x)
                    (throw (js/Error. (str "a meter is [p q], \"p/q\" or \"p/q[a+b…]\", not " (pr-str x)))))
    (map? x) (let [m (meter-of (or (:meter x) [4 4]))]
               (if (seq (:groups x)) (assoc m :groups (vec (:groups x))) m))
    (and (vector? x) (= 2 (count x)) (every? number? x) (every? pos? x)) {:meter x}
    :else (throw (js/Error. (str "a meter is [p q], \"p/q\" or \"p/q[a+b…]\", not " (pr-str x))))))

(defn- with-meter-attrs
  "The attributes of a measure with its meter read: :meter \"5/8[2+3]\" → :meter [5 8] :groups [2 3]."
  [a]
  (if (string? (:meter a))
    (let [m (meter-of (:meter a))]
      (cond-> (assoc a :meter (:meter m)) (and (:groups m) (not (:groups a))) (assoc :groups (:groups m))))
    a))

(defn meter-level
  "The metric level of a position (beats from the start of the bar): 0 the bar, 1 a group, then deeper;
   20 for a position no division reaches (inside a tuplet)."
  [meter pos]
  (let [{[p q] :meter g :groups} (meter-of meter)
        bar (* p (/ 4 q))
        x (rat (let [m (mod pos bar)] (if (< (js/Math.abs (- m bar)) 1e-9) 0 m)))]
    (if (zero? (first x))
      0
      (loop [gs (or (seq g) [p]) start [0 1]]
        (if (empty? gs)
          20
          (let [n (first gs) span (r-norm [(* 4 n) q]) local (r- x start)]
            (if-not (r< local span)
              (recur (rest gs) (r+ start span))
              (if (zero? (first local))
                1
                (loop [fs (concat (prime-factors n) (repeat 16 2)) step span i 1]
                  (if (empty? fs)
                    20
                    (let [step (r-div step [(first fs) 1])]
                      (if (= 1 (second (r-div local step)))
                        (+ (if (seq g) 1 0) i)
                        (recur (rest fs) step (inc i))))))))))))))

(declare barlow-basic)

(defn- barlow
  "Barlow's indispensability ψ of pulse n (from 1) in a stratification (prime factors, top first)."
  [n strata]
  (let [z (count strata) total (reduce * 1 strata) ps (vec (concat [1] strata [1]))]
    (reduce + 0 (for [r (range z)]
                  (let [inner (reduce * 1 (map (fn [k] (ps (- (inc z) k))) (range (inc r))))
                        outer (reduce * 1 (map ps (range (- z r))))
                        m (ps (- z r))
                        digit (inc (mod (inc (quot (mod (- n 2) total) inner)) m))]
                    (* outer (barlow-basic digit m)))))))

(defn- barlow-basic
  "Barlow's basic indispensability Ψ of pulse n (from 1) in a prime p; primes above 3 build on p−1."
  [n p]
  (if (<= p 3)
    (mod (+ p n -2) p)
    (let [w (fn [x] (if (zero? x) 0 1))
          q (barlow (+ n -1 (w (- p n))) (vec (reverse (prime-factors (dec p)))))
          quarter (quot p 4)
          beyond (w (- p n 1))]
      (+ (* (+ q (w (quot q quarter))) beyond) (* quarter (- 1 beyond))))))

(defn- pulse-count
  "How many pulses of `pulse` beats fit in a unit of the meter (nil: the unit itself)."
  [q pulse]
  (let [per (if pulse (/ (/ 4 q) pulse) 1)]
    (when-not (and (>= per 1) (< (js/Math.abs (- per (js/Math.round per))) 1e-9))
      (throw (js/Error. (str "a pulse of " pulse " beats does not divide the unit of a " q "-meter"))))
    (js/Math.round per)))

(defn pulses
  "The pulses of a bar, in beats from its start: one per unit, or per `pulse` beats."
  ([meter] (pulses meter nil))
  ([meter pulse]
   (let [{[p q] :meter} (meter-of meter) per (pulse-count q pulse) pb (/ (/ 4 q) per)]
     (mapv (fn [i] (* i pb)) (range (* p per))))))

(defn indispensability
  "Barlow's indispensability of every pulse of a bar (one per unit, or per `pulse` beats), in order:
   3/4 in eighths → [5 0 3 1 4 2]; 6/8 → [5 0 2 4 1 3]. The downbeat is the highest."
  ([meter] (indispensability meter nil))
  ([meter pulse]
   (let [{[p q] :meter g :groups :as m} (meter-of meter)
         per (pulse-count q pulse)
         n (* p per)
         strata (fn [units] (vec (concat (prime-factors units) (prime-factors per))))]
     (if-not (seq g)
       (let [s (strata p)] (mapv (fn [i] (barlow (inc i) s)) (range n)))
       (let [pb (/ (/ 4 q) per)
             group-of (vec (mapcat (fn [gi k] (repeat (* k per) gi)) (range) g))
             within (vec (mapcat (fn [k] (let [s (strata k)] (map (fn [i] (barlow (inc i) s)) (range (* k per))))) g))
             order (sort-by (fn [i] [(meter-level m (* i pb)) (- (within i)) (group-of i)]) (range n))
             rank (into {} (map-indexed (fn [r i] [i (- n 1 r)]) order))]
         (mapv rank (range n)))))))

(defn indispensability-at
  "The indispensability of a position (beats from the start of the bar), or nil off the pulses."
  ([meter pos] (indispensability-at meter pos nil))
  ([meter pos pulse]
   (let [{[_ q] :meter} (meter-of meter) pb (/ (/ 4 q) (pulse-count q pulse)) x (/ pos pb) i (js/Math.round x)]
     (when (< (js/Math.abs (- x i)) 1e-6) (get (indispensability meter pulse) i)))))

;; ───────── transformations (tree → tree) ─────────

(defn walk-notes
  "Applies f to the attributes of every note."
  [f n]
  (cond
    (not (node? n)) n
    (= :note (tag n)) (with-attrs n (f (attrs n)))
    :else (with-kids n (mapv (fn [k] (walk-notes f k)) (kids n)))))

(defn first-pitch [n]
  (cond (not (node? n)) nil
        (= :note (tag n)) (midi-of (attrs n))
        :else (some first-pitch (kids n))))

(declare expand)

(defn- spelled-notes [t] (keep (fn [x] (when (and (node? x) (= :note (tag x))) (spelling-of (attrs x)))) (tree-seq node? kids t)))

(defn transpose
  "Moves every pitch by n semitones (decimals: microtones), or by an interval (\"M3\", \"-P5\", \"A4\",
   [steps semitones]). Written names move by that interval and keep their spelling (c4 e4 g4 by \"m3\" is
   eb4 g4 bb4); by a number of semitones they move by the interval it is usually written as (1 a minor
   second, 6 the augmented fourth or the diminished fifth, whichever needs fewer alterations). Its keys
   (:key) move by the same interval."
  [n tree]
  (let [t (expand tree)
        iv (cond (and (number? n) (== n (js/Math.round n)))
                 (if (= 6 (mod n 12))
                   (let [alts (fn [iv] (reduce + (map (fn [s] (js/Math.abs (:alter (sp/transpose-spelling s iv)))) (spelled-notes t))))
                         a (sp/interval-of-semitones n false) d (sp/interval-of-semitones n true)]
                     (if (< (alts d) (alts a)) d a))
                   (sp/interval-of-semitones n))
                 (number? n) nil
                 :else (or (sp/interval n) (throw (js/Error. (str "An interval is a number of semitones or a name like M3, -P5, A4: not " (pr-str n))))))
        semis (if iv (second iv) n)
        ;; keys move with the notes (by a number with decimals, a microtone, they stay)
        keys-moved (fn keys-moved [x]
                     (if-not (node? x)
                       x
                       (let [x (if (and iv (contains? (attrs x) :key)) (update-attrs x update :key sp/transpose-key iv) x)]
                         (if (= :note (tag x)) x (with-kids x (mapv keys-moved (kids x)))))))]
    (keys-moved
     (walk-notes (fn [a]
                   (if-let [s (and iv (spelling-of a))]
                     (assoc a :pitch (sp/->name (sp/transpose-spelling s iv)))
                     (if-let [m (midi-of a)] (set-midi a (+ m semis)) a)))
                 t))))

(defn invert
  "Mirrors every pitch around a pivot (by default, the first pitch)."
  ([tree] (invert nil tree))
  ([pivot tree]
   (let [t (expand tree)
         p (or (if (or (string? pivot) (keyword? pivot)) (sc/pitch pivot) pivot) (first-pitch t) 60)
         ;; a written pivot (or the first written note) mirrors names on the line of fifths too
         ps (or (when (or (string? pivot) (keyword? pivot)) (sp/parse pivot))
                (when (nil? pivot) (first (spelled-notes t))))]
     (walk-notes (fn [a] (if-let [m (midi-of a)]
                           (cond-> (if-let [s (and ps (spelling-of a))]
                                     (assoc a :pitch (sp/->name (sp/invert-spelling s ps)))
                                     (set-midi a (- (* 2 p) m)))
                             (:gliss a) (assoc :gliss (mapv (fn [[x c]] [x (- c)]) (:gliss a))))
                           a))
                 t))))

(defn explicit
  "Writes in every note, rest and chord of a sequence the duration it takes from the previous one."
  [n]
  (if-not (node? n)
    n
    (let [seqy (seq-tags (tag n))]
      (with-kids n
        (loop [ks (kids n) prev 1 out []]
          (if (empty? ks)
            out
            (let [k (first ks)
                  durable (and (node? k) (#{:note :rest :chord} (tag k)) (not (:at (attrs k))) (not (:grace (attrs k))))
                  d (when durable (or (:dur (attrs k)) prev))
                  k (explicit (if (and durable seqy) (update-attrs k assoc :dur d) k))]
              (recur (rest ks) (if (and durable seqy) d prev) (conj out k)))))))))

(defn with-meters
  "Writes in every measure the meter (and groups) it takes from the previous one (4/4 at first); a
   meter written as \"5/8[2+3]\" becomes :meter [5 8] :groups [2 3]. A new meter without groups has none;
   groups without a meter keep the meter."
  [tree]
  (let [last-m (atom {:meter [4 4]})]
    (letfn [(go [n]
              (cond
                (not (node? n)) n
                (= :measure (tag n))
                (let [a (with-meter-attrs (attrs n))
                      cur (cond (:meter a) (cond-> {:meter (:meter a)} (seq (:groups a)) (assoc :groups (vec (:groups a))))
                                (seq (:groups a)) (assoc @last-m :groups (vec (:groups a)))
                                :else @last-m)]
                  (reset! last-m cur)
                  (with-meta (make :measure (merge (dissoc a :groups) cur) (mapv go (kids n))) (meta n)))
                :else (with-kids n (mapv go (kids n)))))]
      (go tree))))

(defn scale-meter
  "The meter of a measure whose durations are multiplied by f: 4/4 × 2 = 8/4, 3/4 × 0.5 = 3/8."
  [[p q] f]
  (let [p2 (* p f) q2 (/ q f)]
    (cond (= p2 (js/Math.round p2)) [p2 q]
          (and (= q2 (js/Math.round q2)) (pos? q2)) [p q2]
          :else [p2 q])))

(defn augment
  "Multiplies every duration (and offset) by f: 2 doubles, 0.5 halves. Measures change their meter."
  [f tree]
  (letfn [(go [n]
            (if-not (node? n)
              n
              (let [a (attrs n)
                    a (cond-> a
                        (number? (:dur a)) (update :dur * f)
                        (number? (:at a)) (update :at * f)
                        (and (= :measure (tag n)) (vector? (:meter a))) (update :meter scale-meter f))
                    ;; groups count units: they grow with the numerator
                    a (let [p0 (first (:meter (attrs n))) p1 (first (:meter a))]
                        (if (and (seq (:groups a)) (number? p0) (not= p0 p1))
                          (update a :groups (fn [g] (mapv (fn [x] (* x (/ p1 p0))) g)))
                          a))]
                (make (tag n) a (mapv go (kids n))))))]
    (go (with-meters (explicit (expand tree))))))

(defn retrograde
  "Plays it backwards: the children of every sequence in reverse order (glissandi too)."
  [tree]
  (letfn [(go [n]
            (cond
              (not (node? n)) n
              (= :note (tag n)) (let [a (attrs n)]
                                  (if (:gliss a)
                                    (let [g (:gliss a) end (second (peek g))]
                                      (with-attrs n (-> (set-midi a (+ (midi-of a) (/ end 100)))
                                                        (assoc :gliss (vec (reverse (mapv (fn [[x c]] [(- 1 x) (- c end)]) g)))))))
                                    n))
              (seq-tags (tag n)) (with-kids n (vec (reverse (mapv go (kids n)))))
              (block-tags (tag n)) (let [ks (mapv go (kids n))
                                         together? (fn [k] (or (not (node? k)) (#{:voice :par} (tag k)) (some? (:at (attrs k)))))
                                         slots (vec (keep-indexed (fn [i k] (when-not (together? k) i)) ks))
                                         moved (zipmap slots (reverse (map ks slots)))]
                                     (with-kids n (vec (map-indexed (fn [i k] (get moved i k)) ks))))
              :else (with-kids n (mapv go (kids n)))))]
    (go (with-meters (explicit (expand tree))))))

(defn rotate
  "Moves the first k elements of the top sequence to its end (negative k: the other way)."
  [k tree]
  (let [t (with-meters (explicit (expand tree))) ks (kids t) n (count ks)]
    (if (zero? n) t (let [k (mod k n)] (with-kids t (vec (concat (drop k ks) (take k ks))))))))

(declare measured? duration)

(defn as-voice [t nm] (if (= :voice (tag t)) (update-attrs t assoc :name nm) [:voice {:name nm} t]))

(defn- canon*
  "The tree (the dux) against the comes, entering `delay` beats later. When the dux is written in measures and
   the delay is a whole number of them, the comes enters after rest bars."
  [delay t comes]
  (let [first-m (first (filter (fn [x] (and (node? x) (= :measure (tag x)))) (tree-seq node? kids t)))
        [p q] (when first-m (:meter (attrs first-m)))
        bar (when p (* p (/ 4 q)))
        bars (when bar (/ delay bar))]
    (if (and bars (pos? bars) (= bars (js/Math.round bars)))
      (let [v2 (as-voice comes "comes")
            rests (vec (repeat bars [:measure {:meter [p q]} [:rest {:dur bar}]]))]
        [:par {:name "canon"} (as-voice t "dux") (with-kids v2 (into rests (kids v2)))])
      [:par {:name "canon"} (as-voice t "dux") [:voice {:name "comes"} [:seq {:at delay} comes]]])))

(defn canon
  "The tree against itself, entering `delay` beats later and transposed by `interval`. When it is
   written in measures and the delay is a whole number of them, the second voice enters after rest bars.
   With a map, the words of the heads (discussion \"Heads on a span of time\"): {:d beats later, :k an
   interval (semitones or a name, M3, -P5), :speed of the comes (0.5 twice as slow, 2 twice as fast, −1
   backwards: a crab), :inversion (upside down, around the dux's first pitch)}."
  ([delay tree]
   (if (map? delay)
     (let [{:keys [d k speed inversion]} delay
           t (with-meters (explicit (expand tree)))
           s (if (and (number? speed) (not (zero? speed))) speed 1)
           comes (cond->> t
                   inversion (invert nil)
                   (neg? s) retrograde
                   (not= 1 (js/Math.abs s)) (augment (/ 1 (js/Math.abs s)))
                   true (transpose (or k 0)))]
       (canon* (or d 1) t comes))
     (canon delay 0 tree)))
  ([delay interval tree]
   (let [t (with-meters (explicit (expand tree)))]
     (canon* delay t (transpose interval t)))))

(defn distinct-pitches
  "The distinct pitches of a fragment (MIDI), in the order they first come."
  [t]
  (vec (distinct (keep (fn [x] (when (and (node? x) (= :note (tag x))) (midi-of (attrs x)))) (tree-seq node? kids t)))))

(defn repitch
  "The fragment over other pitches: its distinct pitches, in the order they first come, become `ps` (names or
   numbers), and every note of each takes its new pitch — a figure (a broken chord, an Alberti bass) said again
   over another chord. Pitches beyond the ones given stay."
  [ps tree]
  (let [t (expand tree)
        order (distinct-pitches t)
        to (zipmap order ps)]
    (walk-notes (fn [a] (let [p (get to (midi-of a))]
                          (cond (nil? p) a
                                (number? p) (set-midi a p)
                                :else (assoc (dissoc a :cents :hz) :pitch (name p)))))
                t)))

(defn apply-ops
  "The variations a [:use …] or a box can ask for, in a fixed order."
  [a tree]
  (cond->> tree
    (:pitches a) (repitch (:pitches a))
    (:transpose a) (transpose (:transpose a))
    (some? (:invert a)) (invert (if (true? (:invert a)) nil (:invert a)))
    (:retrograde a) retrograde
    (:augment a) (augment (:augment a))))

;; ───────── expansion: strings and references ─────────

(def op-keys #{:ref :voices :pitches :transpose :invert :retrograde :augment})

(defn- from [x src] (if (node? x) (with-meta x src) x))

;; ───────── proportional rhythm (:rtm) ─────────
;; A rhythm written as shares, as in the RTM trees of OpenMusic and PWGL (and Rastrum, for
;; SuperCollider): a number is a share, a negative number a silence, and [weight [shares …]] divides a
;; share further. Shares are relative (a common factor changes nothing); the :rtm lasts its :dur, or
;; fills its measure. Note values and tuplets are not written: they follow from shares and meter. When
;; the equal unit of a level is a written value (a power of two of a beat: 1, 1/2, 2…) the notes take
;; it as it is; when not, the level becomes a tuplet of the smallest written value that is not shorter.
;; Three shares of a 3/4 bar are quarters; three of a 4/4 bar, a 3:2 of halves.
;; Pitches go to the notes in order and start again when they run out (talea and color).

(defn- pow2? [d] (loop [d d] (cond (= d 1) true (or (< d 1) (odd? d)) false :else (recur (/ d 2)))))

(defn- pow2-at-least
  "The smallest power of two (of a beat) that is not shorter than the fraction [n d], as a fraction."
  [[n d]]
  (let [ge (fn [[a b]] (>= (* a d) (* n b)))]
    (if (ge [1 1])
      (loop [p [1 1]] (let [h [(first p) (* 2 (second p))]] (if (ge h) (recur h) p)))
      (loop [p [2 1]] (if (ge p) p (recur [(* 2 (first p)) 1]))))))

(defn- read-shares [s] (if (string? s) (edn/read-string s) s))

(defn- rtm-item [x]
  (cond
    (and (number? x) (not (zero? x))) {:w (js/Math.abs x) :rest (neg? x)}
    (and (sequential? x) (= 2 (count x)) (number? (first x)) (pos? (first x)) (sequential? (second x)))
    {:w (first x) :subs (second x)}
    :else (throw (js/Error. (str "rtm: a share is a number (negative: a rest) or [weight [shares …]], not " (pr-str x))))))

(defn- integer-weights
  "Weights as whole numbers without a common factor: [2 2 2] → [1 1 1], [0.5 1] → [1 2]."
  [ws]
  (let [rs (mapv rat ws)
        l (reduce lcm 1 (map second rs))
        is (mapv (fn [[n d]] (* n (/ l d))) rs)
        g (reduce gcd 0 is)]
    (mapv (fn [i] (/ i g)) is)))

(defn- rtm-nodes
  "The nodes of shares that last total (a fraction of written beats); next-leaf makes each note."
  [shares total next-leaf depth]
  (let [shares (read-shares shares)]
    (when (> depth 16) (throw (js/Error. "rtm: shares nested too deep")))
    (when-not (and (sequential? shares) (seq shares))
      (throw (js/Error. (str "rtm: :shares is a list of shares, like [1 [1 [1 1 1]] -1 2], not " (pr-str shares)))))
    (let [items (mapv rtm-item shares)
          ws (integer-weights (map :w items))
          s (reduce + ws)
          unit (r-norm [(first total) (* (second total) s)])
          tup? (not (pow2? (second unit)))
          u (if tup? (pow2-at-least unit) unit)
          nodes (vec (mapcat (fn [it w]
                               (let [d (r-norm [(* w (first u)) (second u)])
                                     beats (/ (first d) (second d))]
                                 (cond (:subs it) (rtm-nodes (:subs it) d next-leaf (inc depth))
                                       (:rest it) [[:rest {:dur beats}]]
                                       :else [(next-leaf beats)])))
                             items ws))]
      (if tup?
        ;; s written units in the time of total: s:(total/u)
        (let [[a b] (r-norm [(* (first total) (second u)) (* (second total) (first u))])
              ratio (if (= b 1) [s a] (let [g (gcd (* s b) a)] [(/ (* s b) g) (/ a g)]))]
          [(into [:tuplet {:ratio ratio}] nodes)])
        nodes))))

(defn- rtm-leaves
  "A function that gives the next note of an :rtm, with a duration: its :pitches in turn (a melody
   string, or a list of pitches), starting again when they run out; \"r\" there is a rest."
  [a]
  (let [src (:pitches a)
        pool (vec (cond (string? src) (melody src)
                        (sequential? src) (mapcat (fn [p] (cond (string? p) (melody p)
                                                                (number? p) [[:note {:pitch p}]]
                                                                (node? p) [p]
                                                                :else []))
                                                  src)
                        :else []))
        default [:note {:pitch (or (:pitch a) "c4")}]
        i (volatile! 0)]
    (fn [beats]
      (let [n (if (seq pool) (nth pool (mod @i (count pool))) default)]
        (vswap! i inc)
        (update-attrs n assoc :dur beats)))))

(defn- rtm-expand
  "The nodes an :rtm stands for. Its notes remember the :rtm they come from ({:src path :rtm true})."
  [n path bar]
  (let [a (attrs n)
        total (cond (some? (:dur a)) (:dur a)
                    bar (let [[p q] bar] (* p (/ 4 q)))
                    :else 4)
        _ (when-not (and (number? total) (pos? total))
            (throw (js/Error. (str "rtm: :dur is a positive number of beats, not " (pr-str total)))))
        src (if path {:src path :rtm true} (meta n))
        mark (fn mark [x] (if (node? x) (from (with-kids x (mapv mark (kids x))) src) x))
        nodes (mapv mark (rtm-nodes (:shares a) (rat total) (rtm-leaves a) 0))
        extra (dissoc a :shares :pitches :pitch :dur)]
    (if (seq extra) [(from (into [:seq extra] nodes) src)] nodes)))

;; ───────── proportional rhythm: cells (share lists → share lists) ─────────

(defn cell-retrograde
  "Shares backwards, at every level: [1 [2 [1 3]]] → [[2 [3 1]] 1]."
  [shares]
  (vec (reverse (map (fn [x] (if (sequential? x) [(first x) (cell-retrograde (second x))] x)) (read-shares shares)))))

(defn cell-rotate
  "Moves the first k shares to the end (negative k: the other way)."
  [k shares]
  (let [xs (vec (read-shares shares)) n (count xs)]
    (if (zero? n) xs (let [k (mod k n)] (vec (concat (drop k xs) (take k xs)))))))

(defn cell-at
  "The share at path: [i] is the i-th share; [i j] the j-th inside the i-th, when it is divided."
  [shares path]
  (loop [xs (read-shares shares) p (seq path)]
    (if (nil? p)
      xs
      (let [x (nth (vec xs) (first p) nil)]
        (cond (nil? (next p)) x
              (and (sequential? x) (sequential? (second x))) (recur (second x) (next p))
              :else nil)))))

(defn cell-replace-at
  "Divides the share at path into cell, keeping its weight: a cell can grow inside itself
   ((cell-replace-at seed [1] seed))."
  [shares path cell]
  (let [xs (vec (read-shares shares)) [i & more] path x (nth xs i nil)]
    (when (nil? x) (throw (js/Error. (str "cell-replace-at: no share at " (pr-str path)))))
    (assoc xs i
           (if (seq more)
             (if (and (sequential? x) (sequential? (second x)))
               [(first x) (cell-replace-at (second x) more cell)]
               (throw (js/Error. (str "cell-replace-at: the share at " (pr-str (vec (take 1 path))) " is not divided"))))
             [(if (sequential? x) (first x) (js/Math.abs x)) (vec (read-shares cell))]))))

;; ───────── expansion ─────────

(defn expand*
  "Expands n; every node remembers where it was written: {:src path} (and {:sub [i …]} inside a
   melody string, {:rtm true} for what an :rtm stands for); nodes that come from :defs have no :src.
   ctx carries the meter in force (as :with-meters reads it) so that an :rtm can fill its measure."
  ([n defs depth] (expand* n defs depth nil))
  ([n defs depth path] (expand* n defs depth path {:meter (volatile! [4 4]) :bar nil :last (volatile! {})}))
  ([n defs depth path ctx]
  (cond
    (string? n) (vec (map-indexed (fn [i x]
                                    (let [x (if (= :chord (tag x))
                                              (with-kids x (vec (map-indexed (fn [j k] (from k (when path {:src path :sub [i j]}))) (kids x))))
                                              x)]
                                      (from x (when path {:src path :sub [i]}))))
                                  (melody n)))
    (not (node? n)) []
    (= :use (tag n))
    (let [a (attrs n) r (:ref a) k (if (string? r) (keyword r) r) d (get defs k)]
      (when (> depth 24) (throw (js/Error. (str "Fragments that use each other without end (" r ")"))))
      (when-not d (throw (js/Error. (str "No fragment " (pr-str r) " in :defs"))))
      (let [xs (expand* d defs (inc depth) nil ctx)
            body (if (= 1 (count xs)) (first xs) (into [:seq] xs))
            ;; :voices — each voice's step from the same voice of the fragment's use before (the first time, from the
            ;; fragment as written): said as the :pitches it gives
            last (:last ctx)
            a (if-let [vs (:voices a)]
                (let [before (or (when last (get @last k)) (distinct-pitches body))]
                  (assoc (dissoc a :voices) :pitches (mapv (fn [p s] (+ p s)) before vs)))
                a)
            varied (apply-ops a body)
            extra (apply dissoc a op-keys)]
        (when last (vswap! last assoc k (distinct-pitches varied)))
        [(from (if (seq extra) [:seq extra varied] varied) (if path {:src path :use true} (meta n)))]))
    (= :rtm (tag n)) (rtm-expand n path (:bar ctx))
    :else
    (let [measure? (= :measure (tag n))
          a (cond-> (attrs n) measure? with-meter-attrs)
          defs (merge defs (:defs a))
          _ (when (and measure? (vector? (:meter a))) (vreset! (:meter ctx) (:meter a)))
          ;; only the direct children of a measure fill it
          kctx (assoc ctx :bar (when measure? @(:meter ctx)))]
      [(from (make (tag n) (dissoc a :defs)
                   (vec (apply concat (mapv (fn [i k] (expand* k defs depth (when path (conj path i)) kctx))
                                            (range) (kids n)))))
             (if path {:src path} (meta n)))]))))

(defn- one-node [xs] (if (<= (count xs) 1) (first xs) (into [:seq] xs)))

(defn expand
  "Strings become notes, [:use …] the fragments they name, varied, and [:rtm …] its notes, rests and
   tuplets. A list of nodes becomes a :seq."
  [x]
  (cond
    (string? x) (into [:seq] (melody x))
    (and (sequential? x) (not (node? x))) (expand (into [:seq] x))
    :else (one-node (expand* x {} 0 nil))))

(defn expand-source
  "Expands a written tree remembering, in each node's metadata, where it was written ({:src path},
   {:sub [i]} inside a melody string) and in which box ({:box :b2}), and in the root which box it comes from
   ({:from :b2}): a score that shows it can then edit the written tree, and a note that went through mt par
   or mt seq with notes of another tree still knows its own (a grove @'s linked views, #650)."
  [t box-id]
  (letfn [(mark [n] (if (node? n)
                      (cond-> (with-kids n (mapv mark (kids n))) (:src (meta n)) (vary-meta assoc :box box-id))
                      n))]
    (vary-meta (mark (one-node (expand* t {} 0 []))) assoc :from box-id)))

;; ───────── time: flattening ─────────

(defn- add-ev [acc ev] (conj! acc ev))

(defn place
  "Places node n at t (beats) with a time scale; adds its events to acc and returns where it ends."
  [n t scale ctx acc]
  (let [tg (tag n) a (attrs n)]
    (cond
      ;; a grace note sounds briefly where it is, and the time goes on as if it were not there
      (and (= :note tg) (:grace a))
      (let [m (midi-of a)]
        (when m
          (add-ev acc (merge (dissoc a :pitch :hz :cents :dur :at :id)
                             {:kind :note :t t :dur (* scale (or (:dur a) 0.125)) :pitch m :voice (:voice ctx) :path (:path ctx)}
                             (when-let [w (spelling-of a)] {:name (sp/->name w)}))))
        t)

      (= :note tg)
      (let [d (* scale (or (:dur a) (:dur ctx) 1)) m (midi-of a)]
        (when m
          (add-ev acc (merge (dissoc a :pitch :hz :cents :dur :at :id)
                             {:kind :note :t t :dur d :pitch m :voice (:voice ctx) :path (:path ctx)}
                             (when (:id a) {:id (:id a)})
                             (when-let [w (spelling-of a)] {:name (sp/->name w)}))))
        (+ t d))

      ;; a rest is silence; one with a :wire (discussion #217) is an event for the electronics: it sounds nothing,
      ;; and what its wire sends goes at its time (mt play, follow)
      (= :rest tg) (let [d (* scale (or (:dur a) (:dur ctx) 1))]
                     (when (some? (:wire a))
                       (add-ev acc (merge (dissoc a :dur :at) {:kind :event :t t :dur d :voice (:voice ctx) :path (:path ctx)})))
                     (+ t d))

      (mark-tags tg)
      (do (add-ev acc (merge (dissoc a :at) {:kind tg :t t :dur (* scale (or (:dur a) 0)) :voice (:voice ctx) :path (:path ctx)}))
          t)

      (= :chord tg)
      (let [d (* scale (or (:dur a) (:dur ctx) 1))]
        (doseq [[i k] (map-indexed vector (kids n)) :when (node? k)]
          (place k t 1 {:voice (:voice ctx) :dur d :path (conj (:path ctx) i)} acc))
        (+ t d))

      (block-tags tg)
      (let [ctx (cond-> ctx (:tempo a) (assoc :tempo (:tempo a)))]
        (loop [ks (map-indexed vector (kids n)) cur t end t]
          (if (empty? ks)
            (max cur end)
            (let [[i k] (first ks)]
              (if-not (node? k)
                (recur (rest ks) cur end)
                (let [ka (attrs k) c2 (assoc ctx :path (conj (:path ctx) i) :dur nil)]
                  (cond
                    (some? (:at ka)) (recur (rest ks) cur (max end (place k (+ t (* scale (:at ka))) scale c2 acc)))
                    (#{:voice :par} (tag k)) (recur (rest ks) cur (max end (place k t scale c2 acc)))
                    :else (let [e (place k cur scale c2 acc)] (recur (rest ks) e (max end e))))))))))

      (par-tags tg)
      (let [ctx ctx]
        (reduce (fn [end [i k]]
                  (if (node? k)
                    (let [at (:at (attrs k))
                          s (+ t (* scale (or at 0)))
                          e (place k s scale (assoc ctx :path (conj (:path ctx) i) :dur nil) acc)]
                      (max end e))
                    end))
                t (map-indexed vector (kids n))))

      (seq-tags tg)
      (let [scale (cond
                    (and (= :tuplet tg) (vector? (:ratio a))) (let [[p q] (:ratio a)] (* scale (/ q p)))
                    :else scale)
            voice (if (= :voice tg) (or (:name a) (:id a) (str "v" (count (:path ctx)) "-" (last (:path ctx)))) (:voice ctx))]
        ;; a child placed :at a time does not move the sequence on, but the sequence lasts until it ends (a canon's
        ;; comes, [:voice [:seq {:at 2} …]], ends 2 beats after the dux)
        (loop [ks (map-indexed vector (kids n)) cur t prev nil end t]
          (if (empty? ks)
            (max cur end)
            (let [[i k] (first ks)]
              (if-not (node? k)
                (recur (rest ks) cur prev end)
                (let [ka (attrs k)
                      durable (and (#{:note :rest :chord} (tag k)) (not (:grace ka)))
                      prev (if (and durable (:dur ka)) (:dur ka) prev)
                      c2 {:voice voice :dur (when durable prev) :path (conj (:path ctx) i) :tempo (:tempo ctx)}]
                  (if (some? (:at ka))
                    (let [e (place k (+ t (* scale (:at ka))) scale c2 acc)] (recur (rest ks) cur prev (max end e)))
                    (recur (rest ks) (place k cur scale c2 acc) prev end))))))))

      :else t)))

(defn- join-ties
  "Events in time order with every tied note (:tie) joined to the note it goes on in: the next note of
   its voice with the same pitch that starts where it ends. One sound, one event (it keeps the first's keys)."
  [evs]
  (let [same? (fn [a b] (< (js/Math.abs (- a b)) 1e-6))]
    (loop [es evs out (transient []) open {}]
      (if (empty? es)
        (mapv (fn [e] (if (= :note (:kind e)) (dissoc e :tie) e)) (persistent! out))
        (let [e (first es)]
          (if-not (and (= :note (:kind e)) (not (:grace e)))
            (recur (rest es) (conj! out e) open)
            (let [k [(:voice e) (cv/round-to (:pitch e) 4)]
                  [i end] (get open k)]
              (if (and i (same? end (:t e)))
                (let [prev (nth out i)
                      joined (assoc prev :dur (cv/round-to (+ (:dur prev) (:dur e)) 6))]
                  (recur (rest es) (assoc! out i joined)
                         (if (:tie e) (assoc open k [i (+ (:t e) (:dur e))]) (dissoc open k))))
                (let [idx (count out)]
                  (recur (rest es) (conj! out e)
                         (if (:tie e) (assoc open k [idx (+ (:t e) (:dur e))]) (dissoc open k))))))))))))

(defn events
  "The flat list of events of a tree, in time order: {:kind :note|:param|:dyn|:text|:event (a rest with a :wire), :t :dur (beats),
   :pitch (MIDI) for notes, :voice, :path (where it is in the tree), and every other key of the node}."
  [tree]
  (let [t (expand tree) acc (transient [])]
    (place t 0 1 {:path [] :voice nil} acc)
    (->> (persistent! acc)
         (map (fn [e] (-> e (update :t cv/round-to 6) (update :dur cv/round-to 6))))
         (sort-by (juxt :t (fn [e] (- (or (:pitch e) 0)))))
         join-ties)))

(defn duration "How long a tree lasts, in beats." [tree]
  (let [t (expand tree) acc (transient [])] (cv/round-to (place t 0 1 {:path []} acc) 6)))

(defn tempo-of [tree] (or (:tempo (attrs (expand tree))) 60))

(defn notes [tree] (filterv (fn [e] (= :note (:kind e))) (events tree)))

(defn pitches "The pitches, in time order: as they are written (names), or names for whole numbers." [tree]
  (mapv (fn [e] (if (and (:name e) (== (:pitch e) (js/Math.round (:pitch e)))) (:name e) (pitch-name (:pitch e)))) (notes tree)))

(defn summary [tree]
  (try
    (let [es (events tree) ns (filter (fn [e] (= :note (:kind e))) es)
          vs (count (distinct (keep :voice ns)))]
      (str (count ns) " notes" (when (> vs 1) (str " · " vs " voices")) " · " (cv/fmt (duration tree)) " beats"
           (let [k (count (remove (fn [e] (= :note (:kind e))) es))] (when (pos? k) (str " · " k " marks")))))
    (catch :default e (str "error: " (.-message e)))))

;; ───────── checking ─────────

(defn problems
  "What is wrong in a tree (unknown tags, notes without pitch, measures that do not add up): a list of texts."
  [tree]
  (let [out (atom [])
        say (fn [& xs] (swap! out conj (apply str xs)))
        ;; keys that are not keys, said last: the tree is still read (with no signature there)
        bad-keys (atom [])]
    (letfn [(go [n path]
              (cond
                (string? n) (try (melody n) (catch :default e (say (.-message e))))
                (not (node? n)) (say "not a node at " (pr-str path) ": " (pr-str n))
                :else
                (let [tg (tag n)
                      a (if (= :measure tg)
                          (try (with-meter-attrs (attrs n))
                               (catch :default e (say (.-message e) " at " (pr-str path)) (dissoc (attrs n) :meter)))
                          (attrs n))]
                  (when-not (known-tags tg) (say "unknown tag " tg " at " (pr-str path)))
                  (when (and (= :note tg) (nil? (midi-of a))) (say "a note without a pitch I understand at " (pr-str path) ": " (pr-str a)))
                  (when (and (:dur a) (not (and (number? (:dur a)) (>= (:dur a) 0)))) (say "a duration is a number of beats at " (pr-str path)))
                  (when-let [kp (sp/key-problem (:key a))] (swap! bad-keys conj (str "key at " (pr-str path) ": " kp)))
                  (when (and (= :measure tg) (vector? (:meter a)))
                    (let [[p q] (:meter a) want (* p (/ 4 q))
                          ;; the measure itself, so that an :rtm in it fills its meter
                          got (try (duration (make :measure (dissoc a :at) (kids n))) (catch :default _ nil))]
                      (when (and got (> (js/Math.abs (- got want)) 1e-6))
                        (say "measure " (pr-str path) " lasts " (cv/fmt got) " beats; its meter " p "/" q " asks for " (cv/fmt want)))))
                  (doseq [[i k] (map-indexed vector (kids n))] (go k (conj path i))))))]
      (go tree [])
      ;; groups must add up to the meter they group (inherited meters included)
      (letfn [(gs [n path]
                (when (node? n)
                  (let [{[p q] :meter g :groups} (attrs n)]
                    (when (and (= :measure (tag n)) (seq g))
                      (cond (not (every? (fn [x] (and (number? x) (pos? x) (== x (js/Math.round x)))) g))
                            (say "groups are whole numbers of units, at " (pr-str path) ": " (pr-str g))
                            (not= p (reduce + g))
                            (say "groups " (pr-str g) " at " (pr-str path) " add up to " (reduce + g) "; the meter " p "/" q " has " p " units"))))
                  (doseq [[i k] (map-indexed vector (kids n))] (gs k (conj path i)))))]
        (when (empty? @out) (try (gs (with-meters tree) []) (catch :default e (say (.-message e))))))
      (when (empty? @out)
        (try (expand tree) (catch :default e (say (.-message e))))))
    (into @out @bad-keys)))

(defn warning? "A problem that does not stop the tree from being read and played (a measure that does not add up, a key
  that is not one: it is read with no signature)." [msg]
  (or (str/starts-with? msg "measure ") (str/starts-with? msg "key at ")))

(defn errors "The problems that make a tree unusable." [t] (vec (remove warning? (problems t))))
(defn warnings "The problems a tree can live with while it is being written." [t] (vec (filter warning? (problems t))))

;; ───────── reading (EDN text → tree) and writing (tree → text) ─────────

(defn read-tree
  "EDN text → tree (one form; several become a :seq). Only reads data: nothing is evaluated."
  [text]
  (let [forms (edn/read-string (str "[" text "\n]"))]
    (cond (empty? forms) nil
          (= 1 (count forms)) (first forms)
          :else (into [:seq] forms))))

(defn pp
  "A tree as text, one container per line, indented."
  ([tree] (pp tree 0))
  ([n depth]
   (if-not (node? n)
     (pr-str n)
     (let [a (attrs n) ks (kids n)
           head (str "[" (pr-str (tag n)) (when (seq a) (str " " (pr-str a))))
           nested? (some (fn [k] (and (node? k) (seq (kids k)))) ks)]
       (if (or (not nested?) (empty? ks))
         (str head (apply str (map (fn [k] (str " " (pp k 0))) ks)) "]")
         (str head
              (apply str (map (fn [k] (str "\n" (apply str (repeat (inc depth) " ")) (pp k (inc depth)))) ks))
              "]"))))))

;; ───────── conversions: canvas, score ─────────

(defn ->strokes
  "A tree as canvas hz data: one stroke per note (Hz over beats), with its glissando and its :look (weight,
   gradient, texture, colour), if the note has one."
  [tree]
  (let [ns (notes tree)]
    {:strokes (into {}
                    (for [[i e] (map-indexed vector ns)
                          :let [t0 (:t e) d (max 0.01 (:dur e)) hz (cv/midi->hz (:pitch e))
                                g (or (:gliss e) [[0 0] [1 0]])
                                g (if (< (count g) 2) [[0 0] [1 0]] g)]]
                      [(keyword (str "t" (inc i)))
                       (cv/with-look {:pts (mapv (fn [[x c]] [(cv/round-to (+ t0 (* d x)) 4) (cv/round-to (cv/cents->hz c hz) 3)]) g)}
                                     (:look e))]))
     :gx nil :gy nil}))

(defn ->canvas
  "A tree as data for a generic canvas: time along X, pitch along a log Y."
  [tree]
  (let [d (->strokes tree)
        ys (mapcat (fn [[_ s]] (map second (:pts s))) (:strokes d))
        lo (if (seq ys) (/ (apply min ys) 1.2) 100) hi (if (seq ys) (* (apply max ys) 1.2) 1000)]
    (assoc d :ax {:x {:lo 0 :hi (max 1 (duration tree)) :log false} :y {:lo lo :hi hi :log true}})))

(defn <-strokes
  "Freqt (or canvas) data as a tree: one note per stroke, placed with :at; bends become :gliss."
  [d]
  (into [:voice {:name "strokes"}]
        [(into [:par]
               (for [[_ s] (cv/sorted-strokes d)
                     :let [pts (:pts s) [t0 f0] (first pts) [t1 _] (peek pts)
                           m (cv/hz->midi f0) mr (js/Math.round m)
                           dur (max 0.01 (- t1 t0))
                           g (mapv (fn [[t f]] [(cv/round-to (/ (- t t0) dur) 3) (cv/round-to (cv/hz->cents f (cv/midi->hz mr)) 1)]) pts)
                           flat? (every? (fn [[_ c]] (< (js/Math.abs (- c (second (first g)))) 1)) g)]]
                 [:note (cond-> {:at (cv/round-to t0 4) :dur (cv/round-to dur 4)
                                 :pitch (if (< (js/Math.abs (- m mr)) 0.02) (pitch-name mr) (cv/round-to m 2))}
                          (not flat?) (assoc :pitch (pitch-name mr) :gliss g))]))]))

(defn ->voice
  "A tree as the voice data kairotic.score draws approximately (a sixteenth grid)."
  [tree]
  (let [ns (notes tree)]
    {:tempo (tempo-of tree) :meter [4 4]
     :events (into {} (for [[i e] (map-indexed vector ns)
                            :let [m (:pitch e) mr (js/Math.round m) dv (js/Math.round (* 100 (- m mr)))]]
                        [(keyword (str "e" (inc i)))
                         (cond-> {:t (:t e) :pitch (max 0 (min 127 mr)) :dur (max 0.25 (:dur e))}
                           (>= (js/Math.abs dv) 5) (assoc :txt (str (when (pos? dv) "+") dv)))]))}))

;; ───────── measured notation (MEI) ─────────
;; When a voice is written in :measure nodes, each one becomes a bar: notes, rests, chords and tuplets
;; as written, with dynamics, articulations and texts. Outside tuplets each value is written where the
;; beats can be seen (metric-split); :tie and :grace notes are written as ties and grace notes. A tree
;; without measures (or a canvas hz's strokes) is first quantized into measures by kairotic.quantize.

(def mei-durs [[8 "breve" 0] [6 "1" 1] [4 "1" 0] [3 "2" 1] [2 "2" 0] [1.5 "4" 1] [1 "4" 0] [0.75 "8" 1] [0.5 "8" 0]
               [0.375 "16" 1] [0.25 "16" 0] [0.1875 "32" 1] [0.125 "32" 0] [0.0625 "64" 0]])

(declare split-dur)

(defn written-value
  "The single written value (plain or dotted) that lasts d beats, as [beats mei-dur dots], or nil."
  [d]
  (first (filter (fn [[b]] (< (js/Math.abs (- b d)) 1e-6)) mei-durs)))

(defn metric-split
  "How a note (or a rest) of d beats that starts at pos (beats from the start of its bar) is written:
   written values [beats mei-dur dots] …, tied, cut where the meter has to be seen. bounds are where the
   beats (or groups) of the bar start, from its start. A note may run over a beat when it starts at least
   as strong as every beat it covers (a half note on the downbeat of 4/4, a dotted quarter on beat 2 of
   3/4) or, not a rest, as a syncopation centred on one beat and as long as that beat's unit (eighth –
   quarter – eighth; quarter – half – quarter). Inside a beat any written value goes (a sixteenth and a
   dotted eighth). In a simple meter a rest over a beat is not dotted."
  [meter bounds pos d rest?]
  (let [{[p q] :meter g :groups :as m} (meter-of meter)
        bar (* p (/ 4 q))
        eps 1e-6
        lv (fn [x] (meter-level m x))
        bs (vec (sort (filter (fn [b] (< eps b (- bar eps))) bounds)))
        ends (conj bs bar)
        unit-at (fn [b] (- (or (first (filter (fn [x] (and (> x (+ b eps)) (<= (lv x) (lv b)))) ends)) bar) b))
        simple? (and (<= q 4) (empty? g))
        allowed? (fn [a e]
                   (let [wv (written-value (- e a))
                         crossed (filter (fn [b] (< (+ a eps) b (- e eps))) bs)]
                     (and wv
                          (or (empty? crossed)
                              (and (every? (fn [b] (<= (lv a) (lv b))) crossed)
                                   (not (and rest? simple? (pos? (nth wv 2)))))
                              (and (not rest?) (= 1 (count crossed))
                                   (let [b (first crossed)]
                                     (and (< (js/Math.abs (- (- b a) (- e b))) eps)
                                          (< (js/Math.abs (- (- e a) (unit-at b))) eps))))))))]
    (if (or (> (+ pos d) (+ bar eps)) (neg? pos))
      (split-dur d)
      (loop [a pos out []]
        (let [left (- (+ pos d) a)]
          (if (or (< left 0.03) (> (count out) 16))
            (if (empty? out) (split-dur d) out)
            (let [e (+ a left)
                  hit (first (filter (fn [x] (allowed? a x))
                                     (cons e (reverse (filter (fn [b] (< (+ a eps) b (- e eps))) bs)))))]
              (if hit
                (recur hit (conj out (written-value (- hit a))))
                ;; nothing written reaches a beat: the longest value that fits before the next one
                (let [nb (min e (or (first (filter (fn [b] (> b (+ a eps))) bs)) e))
                      [b du dots] (or (first (filter (fn [[b]] (<= b (+ (- nb a) eps))) mei-durs)) (peek mei-durs))]
                  (recur (+ a b) (conj out [b du dots])))))))))))

(defn split-dur
  "A duration in beats as written values ([beats mei-dur dots] …), tied when it needs more than one."
  [d]
  (loop [left d out []]
    (if (or (< left 0.03) (> (count out) 8))
      (if (empty? out) [[d "64" 0]] out)
      (let [[b du dots] (or (first (filter (fn [[b]] (<= b (+ left 1e-6))) mei-durs)) (peek mei-durs))]
        (recur (- left b) (conj out [b du dots]))))))

(def artic-names {:staccato "stacc" :accent "acc" :tenuto "ten" :marcato "marc" :staccatissimo "stacciss"
                  :fermata nil :spiccato "spicc" :up-bow "upbow" :down-bow "dnbow"})

(defn esc-xml [s] (-> (str s) (str/replace "&" "&amp;") (str/replace "<" "&lt;") (str/replace ">" "&gt;") (str/replace "\"" "&quot;")))

(defn measured? [tree] (boolean (some (fn [x] (and (node? x) (= :measure (tag x)))) (tree-seq node? kids (expand tree)))))

(defn voices-of
  "The voices of a tree: its :voice nodes, or the whole tree as one voice."
  [t]
  (let [vs (filter (fn [x] (and (node? x) (= :voice (tag x)))) (tree-seq node? kids t))]
    (if (seq vs) (vec vs) [[:voice t]])))

(defn measures-of [v]
  (letfn [(go [n] (cond (not (node? n)) []
                        (= :measure (tag n)) [n]
                        :else (mapcat go (kids n))))]
    (vec (go v))))

;; ───────── the notes of a voice, barred ─────────

(def leaf-tags #{:note :rest :chord})

(defn flat-tuplet?
  "A tuplet with a ratio whose children are notes, rests, chords and tuplets like it (the grid's cells divided again,
   #650)."
  [n]
  (and (node? n) (= :tuplet (tag n)) (vector? (:ratio (attrs n)))
       (every? (fn [k] (and (node? k) (or (leaf-tags (tag k)) (flat-tuplet? k)))) (kids (explicit n)))))

(defn leaves-of
  "The notes, rests and chords of a voice in the order they are written, through its measures and sequences (each
   with its duration written in; a tuplet of them, or of tuplets like it, is one), or nil when it holds something
   written otherwise (parallel voices, a fragment, an :rtm)."
  [v]
  (let [ok (atom true) out (atom [])]
    (letfn [(go [n] (cond (string? n) (doseq [m (melody n)] (go m))
                          (not (node? n)) nil
                          (leaf-tags (tag n)) (swap! out conj n)
                          ;; a tuplet of notes, rests and chords (the grid's divisions, #650) is one item, as long as it sounds
                          (flat-tuplet? n) (swap! out conj n)
                          (#{:seq :measure :voice} (tag n)) (doseq [k (kids (explicit n))] (go k))
                          :else (reset! ok false)))]
      (go (explicit (expand v))))
    (when @ok (mapv explicit @out))))

(defn tuplet-scale
  "How long a beat written in tuplet n sounds: [3 2] (three in the time of two) ⅔."
  [n]
  (let [[p q] (:ratio (attrs n))] (/ q p)))

(defn written-dur
  "How long a note, rest or chord lasts (its :dur, 1 by default); a tuplet, what its children last, scaled."
  [n]
  (if (= :tuplet (tag n))
    (* (tuplet-scale n) (reduce + 0 (map written-dur (kids n))))
    (or (:dur (attrs n)) 1)))

(defn split-at-beat
  "A note, rest or chord of duration d cut at beat k (0 < k < d): [the part before, the part after]; a note's or a chord's
   first part is tied to the second."
  [n k]
  (let [d (written-dur n) a (attrs n) tie (fn [x] (if (= :rest (tag x)) x (update-attrs x assoc :tie true)))]
    (case (tag n)
      ;; (a tuplet is not cut by a bar line: the voice is not barred again, rewrite-voice gives nil)
      :tuplet (throw (ex-info "a tuplet across a bar line" {:tuplet n}))
      :chord [(make :chord (assoc a :dur k) (mapv tie (kids n))) (make :chord (assoc a :dur (- d k)) (vec (kids n)))]
      [(tie (make (tag n) (assoc a :dur k) [])) (make (tag n) (cond-> (assoc a :dur (- d k)) (:id a) (dissoc :id)) [])])))

(defn rebar
  "Notes, rests and chords packed into measures: meters [[p q] …] (the last one goes on) and the attributes each
   measure keeps (those past the end start bare). A note that crosses a bar line is cut there and tied over it (cut:
   split-at-beat by default); the last measure is filled with a rest, so that every measure is whole (a score draws it
   as written)."
  [meters mattrs items & [cut]]
  (let [beats (fn [k] (let [[p q] (or (get meters k) (last meters) [4 4])] (* p (/ 4 q))))
        bar (fn [k ns] (make :measure (get mattrs k {}) ns))
        eps 1e-6]
    (loop [items (seq items) k 0 cur [] used 0 out []]
      (cond
        (empty? items) (if (seq cur)
                         (let [room (- (beats k) used)]
                           (conj out (bar k (if (> room eps) (conj cur (make :rest {:dur room} [])) cur))))
                         out)
        (>= used (- (beats k) eps)) (recur items (inc k) [] 0 (conj out (bar k cur)))
        :else (let [n (first items) d (written-dur n) room (- (beats k) used)]
                (if (> d (+ room eps))
                  (let [[a b] ((or cut split-at-beat) n room)]
                    (recur (cons b (rest items)) k (conj cur a) (beats k) out))
                  (recur (rest items) k (conj cur n) (+ used d) out)))))))

;; what a note says once, where it begins: not again on the piece of it tied over a bar line
(declare layer-keys late-by)

(defn bars-of
  "The measures of a tree, those of its first voice that has them: [{:t :dur (beats, what is written in it: an upbeat is as
   short as it is) :attrs (its :meter, written out, :groups, :key…)} …], [] for a tree without measures."
  [tree]
  (let [t (with-meters (explicit (expand tree)))
        v (first (filter measured? (voices-of t)))
        written (when v (measures-of (first (filter measured? (voices-of (explicit (expand tree)))))))]
    (if-not v
      []
      (first (reduce (fn [[out at] [m w]]
                       (let [[p q] (or (:meter (attrs m)) [4 4]) d (duration (make :seq {} (vec (kids m)))) d (if (pos? d) d (* p (/ 4 q)))]
                         [(conj out {:t at :dur d :meter [p q] :attrs (dissoc (attrs w) :id :at)}) (+ at d)]))
                     [[] (or (late-by v) 0)]
                     (map vector (measures-of v) written))))))

(defn in-bars
  "The tree with its voices without measures written in bars (bars-of another tree of the same length, or the start of
   it): a note over a bar line is cut and tied, and what it says once (its syllable, its figures) stays on its first
   part. Past the last bar, measures of its meter. A voice already in measures, or one that cannot be barred (a tuplet over
   a bar line, voices inside it), stays as it is."
  [tree bars]
  (let [once (into [:art :dyn :text :verses] (concat (layer-keys :lyrics) (layer-keys :analysis)))
        cut (fn [n k] (let [[a b] (split-at-beat n k)] [a (apply update-attrs b dissoc once)]))
        [p q] (:meter (peek bars)) whole (when p (* p (/ 4 q)))
        ;; (a piece of a bar left at the end is filled up to that bar's own length)
        at (fn [k] (or (get bars k) {:dur whole :attrs {}}))
        write (fn [items]
                (loop [items (seq items) k 0 cur [] used 0 out []]
                  (let [{:keys [dur] :as bar} (at k) room (- dur used) close (fn [ns] (conj out (make :measure (:attrs bar) ns)))]
                    (cond
                      (empty? items) (cond (empty? cur) out
                                           (> room 1e-6) (close (conj cur (make :rest {:dur room} [])))
                                           :else (close cur))
                      (<= room 1e-6) (recur items (inc k) [] 0 (close cur))
                      :else (let [n (first items) d (written-dur n)]
                              (if (> d (+ room 1e-6))
                                (let [[a b] (cut n room)] (recur (cons b (rest items)) k (conj cur a) dur out))
                                (recur (rest items) k (conj cur n) (+ used d) out)))))))
        go (fn go [n] (cond (not (node? n)) n
                            (and (= :voice (tag n)) (not (measured? n)))
                            (or (when-let [ls (leaves-of n)] (when-not (some #(or (:grace (attrs %)) (:at (attrs %))) ls) (try (with-kids n (write ls)) (catch :default _ nil)))) n)
                            :else (with-kids n (mapv go (kids n)))))]
    (if (or (empty? bars) (pos? (:t (first bars)))) tree (with-meta (go (expand tree)) (meta tree)))))

(defn late-by
  "How many beats late a voice in measures begins, when all it holds is placed there ([:voice a [:seq {:at 2} …]]), or
   nil."
  [v]
  (when (and (node? v) (= :voice (tag v)))
    (let [ks (kids v) k (first ks) at (when (node? k) (:at (attrs k)))]
      (when (and (= 1 (count ks)) (number? at) (pos? at) (measured? k)) at))))

(defn late-voices-written
  "The tree with each voice that begins late — [:voice a [:seq {:at 2} …]], the comes of a canon that enters inside a
   measure — written as notation draws it: rests until it enters, its notes barred again and tied over the bar lines.
   For drawing only: how it sounds, and the tree itself, stay as they are, and each note still says where it was written
   (its :src). A voice that cannot be barred again (a tuplet over a bar line, grace notes, parallel voices) is left as it
   was. t: expanded, explicit, with its meters."
  [t]
  (let [;; (what is written once under or over a note goes with its first part)
        cut (fn [n k] (let [[a b] (split-at-beat n k)]
                        [(with-meta a (meta n)) (with-meta (update-attrs b dissoc :syl :verses :art) (meta n))]))
        write (fn [v at]
                (let [ls (leaves-of (update-attrs (first (kids v)) dissoc :at))
                      ms (mapv attrs (measures-of v))]
                  (or (when (and ls (not-any? (fn [n] (or (:grace (attrs n)) (:at (attrs n)))) ls))
                        (try (with-meters (with-kids v (rebar (mapv :meter ms) (mapv #(select-keys % [:meter :groups]) ms)
                                                              (cons (make :rest {:dur at} []) ls) cut)))
                             (catch :default _ nil)))
                      v)))]
    (letfn [(go [n] (cond (not (node? n)) n
                          (late-by n) (write n (late-by n))
                          :else (with-kids n (mapv go (kids n)))))]
      (go t))))

;; ───────── spelling: names for notes written as numbers (issue #88) ─────────

(declare update-at node-at)

(defn key-times
  "Where a tree says its key: [[beat key] …] — the :key of the tree (or of a section or voice) from 0,
   and a measure's :key from where that measure starts (in the first voice)."
  [t]
  (let [t (with-meters t)
        root (some (fn [x] (when (and (node? x) (not= :measure (tag x)) (some? (:key (attrs x)))) (:key (attrs x))))
                   (tree-seq node? kids t))
        ms (measures-of (first (voices-of t)))
        starts (reductions + 0 (map (fn [m] (let [[p q] (or (:meter (attrs m)) [4 4])] (* p (/ 4 q)))) ms))]
    (vec (concat (when (some? root) [[0 root]])
                 (keep (fn [[m st]] (when (some? (:key (attrs m))) [st (:key (attrs m))])) (map vector ms starts))))))

(defn- note-base
  "The integer pitch a note is written from, and what is left in cents: 60.5 → [60 50] (a quarter tone
   above), 60.3 → [60 30], 60.7 → [61 -30]."
  [m]
  (let [f (js/Math.floor m) frac (- m f)
        b (if (< (js/Math.abs (- frac 0.5)) 0.08) f (js/Math.round m))]
    [b (js/Math.round (* 100 (- m b)))]))

(defn spellings-for
  "Names for the notes of an expanded tree that have none (numbers, Hz), chosen by kairotic.spell:
   {path spelling} (paths as mt/events gives them). The key is the tree's (key-times) where it says it;
   where not, it is estimated bar by bar (or every 4 beats) from the notes around."
  [t]
  (let [evs (filterv (fn [e] (= :note (:kind e))) (events t))]
    (if (empty? evs)
      {}
      (let [kt (key-times t)
            bar-len (if-let [m (first (measures-of (first (voices-of (with-meters t)))))]
                      (let [[p q] (or (:meter (attrs m)) [4 4])] (* p (/ 4 q)))
                      4)
            ;; a key is only estimated from four pitch classes or more that fit one clearly: around the bar,
            ;; else the whole tree, else none (C)
;; each note counts once, however long (Temperley's flat input)
            weights (fn [es] (reduce (fn [v e] (update v (mod (first (note-base (:pitch e))) 12) + 1))
                                     (vec (repeat 12 0)) es))
            enough? (fn [w] (>= (count (filter pos? w)) 4))
            whole (let [w (weights evs)] (if (enough? w) (or (sp/estimate-sig w) 0) 0))
            estimated (fn [t0]
                        (let [w (weights (filter (fn [e] (and (< (:t e) (+ t0 (* 1.5 bar-len))) (> (+ (:t e) (:dur e)) (- t0 (* 0.5 bar-len))))) evs))]
                          (if (enough? w) (or (sp/estimate-sig w) whole) whole)))
            sig-at (memoize (fn [bar]
                              (let [t0 (* bar bar-len)
                                    k (last (filter (fn [[b _]] (<= b (+ t0 1e-6))) kt))]
                                (if k (or (:sig (sp/parse-key (second k))) 0) (estimated t0)))))
            steps (->> evs
                       (group-by (fn [e] (cv/round-to (:t e) 4)))
                       (sort-by key)
                       (mapv (fn [[t0 es]]
                               {:sig (sig-at (js/Math.floor (/ (+ t0 1e-6) bar-len)))
                                :notes (mapv (fn [e] (let [a (attrs (node-at t (:path e)))]
                                                       {:id (:path e) :voice (:voice e)
                                                        :midi (first (note-base (:pitch e)))
                                                        :fixed (spelling-of a)}))
                                             es)})))]
        (into {} (remove (fn [[p _]] (spelling-of (attrs (node-at t p)))) (sp/spell-steps steps)))))))

(defn spell
  "The tree with names for its notes written as numbers: 61 → \"c#4\" or \"db4\", by the key and the line
   (kairotic.spell); a quarter tone keeps it as :cents (60.5 → \"c4\" :cents 50). Names already written,
   and notes in Hz, stay as they are."
  [tree]
  (let [t (expand tree)
        names (spellings-for t)]
    (reduce (fn [t [path s]]
              (update-at t path (fn [n] (let [a (attrs n)]
                                          (if (number? (:pitch a))
                                            (let [[_ c] (note-base (:pitch a))]
                                              (with-attrs n (cond-> (assoc a :pitch (sp/->name s)) (not (zero? c)) (assoc :cents c))))
                                            n)))))
            t names)))

;; ───────── lyrics: the text a voice sings (discussion #192) ─────────
;; A syllable is on the note (or the chord: the chord sings it, not one of its notes) that begins it (:syl, :wordpos,
;; :con; the verses after the first in :verses); the notes and chords after it with none sing it on (a melisma). Its :con is derived where it is not written: :d (a hyphen) after a word's
;; first or middle syllable, :u (an extender) after its last one, or a word of one, when the next note struck sings it
;; on (a note or a chord, not a rest, with no syllable of that verse; the piece a tie goes on into and a grace note are
;; no new note). A canonical tree writes :con only where it is not the derived one.

;; What a syllable is: its text and place in its word (MEI's <syl>), and what prosody knows of it (#536). A
;; language's own file says what its classes of :accent weigh; the tree keeps the class.
(def syllable-keys [:syl :wordpos :con :accent :qty :lend :lang])

(defn syllables-of
  "The syllables a note's attributes begin, a verse each: [verse-1 verse-2 …], nil where a verse has none here."
  [a]
  (let [v1 (when (some? (:syl a)) (select-keys a syllable-keys))
        vs (into [v1] (:verses a))]
    (loop [vs vs] (if (and (seq vs) (nil? (peek vs))) (recur (pop vs)) vs))))

(defn- token-value [v] (if (keyword? v) (name v) (str v)))

(defn syl-type
  "What prosody knows of a syllable as the tokens of its <syl>'s @type (MEI has no attribute of its own for it):
   \"accent:S qty:long lend:true\", in that order; nil when it knows nothing."
  [x]
  (let [ts (keep (fn [k] (let [v (get x k)] (when (some? v) (str (name k) ":" (token-value v))))) [:accent :qty :lend])]
    (when (seq ts) (str/join " " ts))))

(defn lyrics-xml
  "A note's or a chord's syllables as MEI's <verse n><syl wordpos con type xml:lang>, verse by verse."
  [a]
  (apply str (map-indexed (fn [k x]
                            (when x
                              (str "<verse n=\"" (inc k) "\"><syl"
                                   (when-let [w (:wordpos x)] (str " wordpos=\"" (name w) "\""))
                                   (when-let [c (:con x)] (str " con=\"" (name c) "\""))
                                   (when-let [ty (syl-type x)] (str " type=\"" (esc-xml ty) "\""))
                                   (when-let [l (:lang x)] (str " xml:lang=\"" (esc-xml (token-value l)) "\""))
                                   ">" (esc-xml (:syl x)) "</syl></verse>")))
                          (syllables-of a))))

(defn- leaf-paths
  "The paths of the leaves of a tree that take time (notes, rests, chords), in order."
  [t]
  (letfn [(go [n path]
            (cond (not (node? n)) []
                  (#{:note :rest :chord} (tag n)) [path]
                  :else (let [off (if (map? (second n)) 2 1)]
                          (vec (mapcat (fn [i k] (go k (conj path (+ i off)))) (range) (kids n))))))]
    (go t [])))

(defn- derived-con [syl nxt k]
  (let [wp (some-> (:wordpos syl) name)]
    (cond (#{"i" "m"} wp) :d
          (and nxt (#{:note :chord} (tag nxt)) (nil? (get (syllables-of (attrs nxt)) k))) :u)))

(defn- map-cons
  "Each syllable of each voice of t through (f syllable derived-con)."
  [t f]
  (let [voice (fn [v]
                (let [ps (leaf-paths v)
                      leaves (mapv #(get-in v %) ps)
                      ;; the leaves struck: not a grace note, not the piece a tie goes on into
                      struck (loop [i 0 prev-tie false out []]
                               (if (= i (count leaves))
                                 out
                                 (let [n (nth leaves i) a (attrs n)
                                       sounds? (#{:note :chord} (tag n))
                                       ;; (a chord goes on into the next when it is tied, or all its notes are)
                                       tie? (boolean (and sounds? (or (:tie a)
                                                                      (and (= :chord (tag n))
                                                                           (let [ms (filter #(and (node? %) (= :note (tag %))) (kids n))]
                                                                             (and (seq ms) (every? #(:tie (attrs %)) ms)))))))]
                                   (cond (:grace a) (recur (inc i) prev-tie out)
                                         (and prev-tie sounds?) (recur (inc i) tie? out)
                                         :else (recur (inc i) tie? (conj out i))))))
                      next-of (into {} (map vector struck (concat (rest struck) [nil])))]
                  (reduce (fn [v i]
                            (let [n (nth leaves i) a (attrs n) ss (syllables-of a)]
                              (if (or (not (#{:note :chord} (tag n))) (empty? (remove nil? ss)))
                                v
                                (let [nxt (some->> (get next-of i) (nth leaves))
                                      ss (vec (map-indexed (fn [k x] (when x (f x (derived-con x nxt k)))) ss))
                                      a (cond-> (apply dissoc a :verses syllable-keys)
                                          (first ss) (merge (first ss))
                                          (seq (rest ss)) (assoc :verses (vec (rest ss))))]
                                  (update-in v (nth ps i) with-attrs a)))))
                          v (filter #(contains? next-of %) (range (count leaves))))))
        go (fn go [n] (cond (not (node? n)) n
                            (= :voice (tag n)) (voice n)
                            :else (with-kids n (mapv go (kids n)))))]
    (if (some #(and (node? %) (= :voice (tag %))) (tree-seq node? kids t)) (go t) (voice t))))

(defn with-cons
  "The tree with every syllable's :con where it is derived (as MEI writes it)."
  [t]
  (map-cons t (fn [x c] (if (or (:con x) (nil? c)) x (assoc x :con c)))))

(defn without-derived-cons
  "The tree with the :con of each syllable left out where it is the derived one (canonical)."
  [t]
  (map-cons t (fn [x c] (if (and (:con x) (= (name (:con x)) (some-> c name))) (dissoc x :con) x))))

(defn clef-parse
  "A clef as a voice or a measure names it — \"G\", \"F\", \"C3\", \"G8\" (an octave down), \"G8va\", \"G15ma\", \"F8vb\",
   \"F15mb\" — as [shape line dis place] (dis \"8\" or \"15\", place \"above\" or \"below\"), or nil."
  [own]
  (let [[_ shape line dis suf] (re-matches #"([GFC])(?:([1-5])(?![0-9]))?(?:(8|15)(va|vb|ma|mb)?)?" (str own))]
    (when shape
      [shape (js/parseInt (or line ({"G" "2" "F" "4" "C" "3"} shape)) 10) dis
       (when dis (if (#{"va" "ma"} suf) "above" "below"))])))

(defn ->mei
  "Measured notation of a tree. Returns {:mei text :pieces [{:id :t :staff}]} (ids → beats, for cursors; a note's
   :why and :cost, where the analysis layer has them)."
  [tree pre]
  (let [t (with-cons (late-voices-written (with-meters (explicit (expand tree)))))
        ;; names for the notes written as numbers (kairotic.spell), beside their pitch: :spelled
        t (reduce (fn [t [path s]] (update-at t path (fn [n] (update-attrs n assoc :spelled (sp/->name s)))))
                  t (spellings-for t))
        ;; the work in sections (or one), each with its voices; a voice is a staff, by name, across sections
        sections (letfn [(go [n] (cond (not (node? n)) []
                                       (= :section (tag n)) [n]
                                       :else (mapcat go (kids n))))]
                   (let [ss (vec (go t))] (if (seq ss) ss [t])))
        sec-voices (mapv (fn [sc] (vec (map-indexed (fn [i v] [(or (:name (attrs v)) (str "voice " (inc i))) v]) (voices-of sc))))
                         sections)
        ;; a voice is a staff, or a layer of one: voices with the same :staff share it (layer 1, 2 …)
        voice-staff (reduce (fn [m [k v]] (if (contains? m k) m (assoc m k (str (or (:staff (attrs v)) k)))))
                            {} (apply concat sec-voices))
        voice-order (vec (distinct (mapcat (fn [vs] (map first vs)) sec-voices)))
        staves (vec (distinct (map voice-staff voice-order)))
        layers-of (into {} (for [sk staves] [sk (filterv (fn [k] (= sk (voice-staff k))) voice-order)]))
        staff-of (zipmap staves (map inc (range)))
        ;; the lines of text under each staff: as many as the most verses a note of its voices sings (the lyrics
        ;; layer: :syl verse 1, :verses the ones after it); the cents a note is off its name go on the line after them
        verse-count (fn [a] (max (if (some? (:syl a)) 1 0) (if (seq (:verses a)) (inc (count (:verses a))) 0)))
        staff-lines (into {} (for [sk staves]
                               [(staff-of sk)
                                (reduce max 0 (for [vs sec-voices [k v] vs :when (= sk (voice-staff k))
                                                    n (tree-seq node? kids v) :when (#{:note :chord} (tag n))]
                                                (verse-count (attrs n))))]))
        cur-layer (atom 1)
        bar-list (vec (mapcat (fn [si vs]
                                (let [mss (mapv (fn [[k v]] [k (measures-of v)]) vs)
                                      n (reduce max 1 (map (comp count second) mss))]
                                  (for [i (range n)]
                                    {:cells (into {} (for [[k ms] mss :let [m (get ms i)] :when m] [k m]))
                                     :label (when (and (zero? i) (> (count sections) 1)) (:name (attrs (nth sections si))))
                                     :end (and (= i (dec n)) (< si (dec (count sections))))})))
                              (range) sec-voices))
        nbars (count bar-list)
        ;; [meter groups] of a bar (every measure carries them: with-meters)
        mg-at (fn [i] (or (some (fn [j] (some (fn [m] (let [a (attrs m)] (when (:meter a) [(:meter a) (seq (:groups a))])))
                                              (vals (:cells (nth bar-list j)))))
                                (reverse (range (inc (max 0 (min i (dec nbars)))))))
                          [[4 4] nil]))
        meter-at (fn [i] (first (mg-at i)))
        ;; the key of a bar: a measure's :key from there on, else the tree's (or a section's, a voice's);
        ;; :none, or :accidentals :every anywhere above the measures, writes every accidental
        root-key (some (fn [x] (when (and (node? x) (not= :measure (tag x)) (some? (:key (attrs x)))) (:key (attrs x))))
                       (tree-seq node? kids t))
        every-all (boolean (some (fn [x] (and (node? x) (#{:every "every"} (:accidentals (attrs x))))) (tree-seq node? kids t)))
        key-at (memoize (fn [i] (let [raw (or (some (fn [j] (some (fn [m] (:key (attrs m))) (vals (:cells (nth bar-list j)))))
                                                     (reverse (range (inc (max 0 (min i (dec nbars)))))))
                                               root-key)
                                      k (sp/parse-key raw)]
                                  {:sig (or (:sig k) 0) :every (or every-all (boolean (:none k)))})))
        ;; a grouped meter is written as its groups: 2+3/8
        meter-count (fn [i] (let [[[p _] g] (mg-at i)] (if g (str/join "+" g) p)))
        counter (atom 0)
        nid (fn [] (str "m-" pre (swap! counter inc)))
        pieces (atom [])
        ctrl (atom {})                       ; bar → control events (dynam, dir, hairpin, tie)
        ctl! (fn [bar x] (swap! ctrl update bar (fnil conj []) x))
        acc-mem (atom {})                    ; [staff bar] → {[step oct] alteration shown}
        open-gliss (atom {})                 ; [staff layer] → {:id :bar :end :c} of a note that bends into the next
        gliss-dir (fn [staff gl] (str "<dir staff=\"" staff "\" startid=\"#" (:id gl) "\" place=\"above\"><rend fontstyle=\"italic\">gliss. "
                                     (if (pos? (:c gl)) "↗ +" "↘ ") (js/Math.round (:c gl)) "¢</rend></dir>"))
        open-ties (atom {})                  ; [staff layer pitch] → [id bar] of a note tied (:tie) to the next one
        bar-start (atom {})
        _ (reduce (fn [acc i] (swap! bar-start assoc i acc) (let [[p q] (meter-at i)] (+ acc (* p (/ 4 q))))) 0 (range (inc nbars)))
        tstamp (fn [bar beat] (let [[_ q] (meter-at bar)] (cv/round-to (inc (* beat (/ q 4))) 4)))
        ;; where beams may run in a bar: its groups, or its beats (dotted in 6/8, 9/8, 12/8; the whole
        ;; bar in 2/8 and 3/8), as [start end] in absolute beats
        beam-spans (fn [i]
                     (let [[[p q] g] (mg-at i) u (/ 4 q) len (* p u)
                           lens (cond g (map (fn [k] (* k u)) g)
                                      (<= q 4) (repeat (js/Math.ceil len) 1)
                                      (and (zero? (mod p 3)) (> p 3)) (repeat (quot p 3) (* 3 u))
                                      (<= p 3) [len]
                                      :else (concat (repeat (js/Math.floor len) 1)
                                                    (let [r (- len (js/Math.floor len))] (when (> r 1e-9) [r]))))
                           starts (reductions + (get @bar-start i) lens)]
                       (vec (map vector starts (rest starts)))))
        ;; consecutive notes and chords of an eighth or shorter, inside one span, under one <beam>
        beam-join (fn [items spans]
                    (let [inside (fn [x] (if (= spans :all)
                                           0
                                           (first (keep-indexed (fn [i [s0 e0]]
                                                                  (when (and (> (:t0 x) (- s0 1e-6)) (< (:t0 x) (- e0 1e-6))
                                                                             (<= (:t1 x) (+ e0 1e-6)))
                                                                    i))
                                                                spans))))
                          flush-run (fn [out run] (if (>= (count run) 2)
                                                (str out "<beam>" (apply str (map :xml run)) "</beam>")
                                                (str out (apply str (map :xml run)))))]
                      (loop [xs items run [] sp nil out ""]
                        (if (empty? xs)
                          (flush-run out run)
                          (let [x (first xs) i (when (:beam x) (inside x))]
                            (cond
                              (nil? i) (recur (rest xs) [] nil (str (flush-run out run) (:xml x)))
                              (or (empty? run) (= i sp)) (recur (rest xs) (conj run x) i out)
                              :else (recur (rest xs) [x] i (flush-run out run))))))))
        ;; a note or chord drawn on another staff (:cross, a staff's name): MEI's @staff
        cross-attr (fn [a staff] (when-let [c (:cross a)]
                                   (when-let [n (staff-of (str c))] (when (not= n staff) (str " staff=\"" n "\"")))))
        where (fn [abs]                      ; absolute beat → [bar beat-in-bar]
                (let [bar (or (last (filter (fn [i] (<= (get @bar-start i) (+ abs 1e-6))) (range nbars))) 0)]
                  [bar (- abs (get @bar-start bar))]))
        note-xml (fn [a staff abs id durattr art? src]
                   (let [m (midi-of a)
                         [b _] (where abs)
                         {:keys [sig every]} (key-at b)
                         ;; the written name (or the one spell chose), and what is left of the pitch in cents
                         written (or (spelling-of a) (sp/parse (:spelled a)))
                         [base dv] (if written
                                     [written (js/Math.round (* 100 (- m (sp/->midi written))))]
                                     (let [[bm c] (note-base m)]
                                       [(first (sort-by (fn [x] (js/Math.abs (- (sp/fifths x) (sp/key-center sig)))) (sp/spellings bm))) c]))
                         ;; half-way between two semitones (± 8 cents): a quarter-tone accidental
                         qtr (cond (< (js/Math.abs (- dv 50)) 8) 1 (< (js/Math.abs (+ dv 50)) 8) -1)
                         dv (- dv (* 50 (or qtr 0)))
                         alter (:alter base)
                         sym (if qtr
                               (get {[0 1] "1qs" [1 1] "3qs" [-1 1] "1qf" [-2 1] "3qf" [0 -1] "1qf" [-1 -1] "3qf" [1 -1] "1qs" [2 -1] "3qs"} [alter qtr])
                               (get {2 "x" 1 "s" 0 "n" -1 "f" -2 "ff"} alter))
                         ;; an accidental lasts to the end of the bar, for its staff, step and octave: shown when
                         ;; it changes what the key (or the bar so far) says, and as a courtesy after a bar that
                         ;; changed it; not on a note a tie goes on into
                         k [(:step base) (:oct base)]
                         cont? (or (not art?) (contains? @open-ties [staff @cur-layer (cv/round-to m 3)]))
                         here (get-in @acc-mem [[staff b] k])
                         before (get-in @acc-mem [[staff (dec b)] k])
                         state (if qtr [alter qtr] alter)
                         expected (if (some? here) here (sp/key-alter sig (:step base)))
                         show? (cond cont? false
                                     qtr true
                                     every (or (not (zero? alter)) (not= alter (sp/key-alter sig (:step base))))
                                     (not= state expected) true
                                     (and (nil? here) (some? before) (not= before state)) true
                                     :else false)
                         _ (swap! acc-mem assoc-in [[staff b] k] state)
                         arts (when art? (let [x (:art a) xs (if (sequential? x) x (when x [x]))]
                                           (seq (keep (fn [k] (get artic-names (keyword k))) xs))))]
                     (swap! pieces conj (cond-> {:id id :t abs :staff staff :src src :midi m :name (sp/->name base)}
                                          ;; what a judgement wrote on it (the analysis layer): for the score to mark it, with its why
                                          (:why a) (assoc :why (str (:why a)) :cost (:cost a))))
                     (str "<note xml:id=\"" id "\" pname=\"" (sp/letters (:step base)) "\" oct=\"" (:oct base) "\""
                          (cross-attr a staff)
                          (cond show? (str " accid=\"" sym "\"")
                                (and sym (not= sym "n")) (str " accid.ges=\"" sym "\""))
                          durattr
                          (when arts (str " artic=\"" (str/join " " arts) "\""))
                          (let [;; its syllables (the lyrics layer), on its first piece only; then its cents, on the line after them
                                lyr (when art? (lyrics-xml a))
                                cts (when (>= (js/Math.abs dv) 5)
                                      (str "<verse n=\"" (inc (get staff-lines staff 0)) "\" type=\"cents\"><syl>" (when (pos? dv) "+") dv "</syl></verse>"))
                                inner (str lyr cts)]
                            (if (seq inner) (str ">" inner "</note>") "/>")))))
        marks! (fn [a staff bar id]
                 (when-let [d (:dyn a)] (ctl! bar (str "<dynam staff=\"" staff "\" startid=\"#" id "\">" (esc-xml d) "</dynam>")))
                 (when-let [x (:text a)] (ctl! bar (str "<dir staff=\"" staff "\" startid=\"#" id "\"><rend fontstyle=\"italic\">" (esc-xml x) "</rend></dir>")))
                 ;; the motive a note begins (the analysis layer's :motif, kairotic.motif), above it: its label, and how a
                 ;; return is related to the statement
                 (when-let [m (:motif a)]
                   (ctl! bar (str "<dir place=\"above\" staff=\"" staff "\" startid=\"#" id "\"><rend fontweight=\"bold\">" (esc-xml m) "</rend>"
                                  (when-let [r (:motif.rel a)] (str "<rend fontstyle=\"italic\" fontsize=\"small\">\u00a0" (esc-xml r) "</rend>")) "</dir>")))
                 ;; a note's figures (:fig "6/5", the analysis layer's or the bass's own), under it as figured bass
                 (when-let [f (:fig a)]
                   (let [fs (remove str/blank? (str/split (str f) #"/"))]
                     (when (seq fs)
                       (ctl! bar (str "<harm place=\"below\" staff=\"" staff "\" startid=\"#" id "\"><fb>"
                                      (apply str (map (fn [x] (str "<f>" (esc-xml x) "</f>")) fs)) "</fb></harm>"))))))
        ;; writes the children of a container; scale converts written beats to sounding beats (tuplets);
        ;; spans: where beams may run (:all inside a tuplet)
        layer (fn layer [ks staff bar start scale spans]
                (loop [ks ks abs start items []]
                  (if (empty? ks)
                    [(beam-join items spans) abs]
                    (let [k (first ks) a (attrs k) tg (tag k)]
                      (cond
                        (not (node? k)) (recur (rest ks) abs items)
                        (mark-tags tg)
                        ;; where it is written, or :at beats from the start of what holds it; on its voice's layer
                        (let [t0 (if (:at a) (+ start (* scale (:at a))) abs)
                              [b beat] (where t0)
                              staff (str staff (when (> @cur-layer 1) (str "\" layer=\"" @cur-layer)))]
                          (case tg
                            :dyn (let [mk (str (:mark a))]
                                   (if (#{"<" ">"} mk)
                                     (let [[b2 beat2] (where (+ t0 (* scale (or (:dur a) 1))))]
                                       (ctl! b (str "<hairpin staff=\"" staff "\" form=\"" (if (= "<" mk) "cres" "dim") "\" tstamp=\"" (tstamp b beat)
                                                    "\" tstamp2=\"" (- b2 b) "m+" (tstamp b2 beat2) "\"/>")))
                                     (ctl! b (str "<dynam staff=\"" staff "\" tstamp=\"" (tstamp b beat) "\">" (esc-xml mk) "</dynam>"))))
                            :text (ctl! b (str "<dir staff=\"" staff "\" tstamp=\"" (tstamp b beat) "\"><rend fontstyle=\"italic\">" (esc-xml (:text a)) "</rend></dir>"))
                            nil)
                          (recur (rest ks) abs items))
                        (= :tuplet tg)
                        (let [[p q] (or (:ratio a) [3 2])
                              [inner end] (layer (kids k) staff bar abs (* scale (/ q p)) :all)]
                          (recur (rest ks) end
                                 (conj items {:t0 abs :t1 end
                                              :xml (str "<tuplet num=\"" p "\" numbase=\"" q "\" bracket.visible=\"true\" num.visible=\"true\">" inner "</tuplet>")})))
                        (#{:seq :section :voice} tg)
                        (let [[inner end] (layer (kids k) staff bar abs scale spans)]
                          (recur (rest ks) end (conj items {:t0 abs :t1 end :xml inner})))
                        ;; a grace note: small, before the next note, and it takes no time
                        (and (= :note tg) (:grace a) (midi-of a))
                        (let [id (nid)
                              x (note-xml (dissoc a :art) staff abs id " dur=\"8\" grace=\"unacc\"" true (meta k))]
                          (recur (rest ks) abs (conj items {:t0 abs :t1 abs :xml x})))
                        ;; a rest that fills its bar: a bar rest
                        (and (= :rest tg) (not= spans :all)
                             (let [[b beat] (where abs) [[p q]] (mg-at b)]
                               (and (< (js/Math.abs beat) 1e-6) (< (js/Math.abs (- (* scale (or (:dur a) 1)) (* p (/ 4 q)))) 1e-6))))
                        (let [id (nid)]
                          (swap! pieces conj {:id id :t abs :staff staff :src (meta k)})
                          (recur (rest ks) (+ abs (* scale (or (:dur a) 1)))
                                 (conj items {:t0 abs :t1 abs :xml (str (if (> @cur-layer 1) "<mSpace xml:id=\"" "<mRest xml:id=\"") id "\"/>")})))
                        (#{:note :rest :chord} tg)
                        (let [d (or (:dur a) 1)
                              [b beat] (where abs)
                              ;; outside a tuplet a note is cut where the meter has to be seen
                              parts (if (not= spans :all)
                                      (let [[mtr g] (mg-at b)]
                                        (metric-split (cond-> {:meter mtr} g (assoc :groups (vec g)))
                                                      (map (fn [[s _]] (- s (get @bar-start b))) (beam-spans b))
                                                      beat (* scale d) (= :rest tg)))
                                      (split-dur d))
                              chord-ns (when (= :chord tg)
                                         (vec (filter (fn [n] (and (node? n) (= :note (tag n)) (midi-of (attrs n)))) (kids k))))
                              ;; the notes of this one, with their pitches: a tie may come into them, or go on from them
                              members (case tg :note [a] :chord (mapv attrs chord-ns) [])
                              tie-key (fn [m] [staff @cur-layer (cv/round-to (midi-of m) 3)])
                              part-items
                              (loop [ps parts pabs abs prev-ids nil acc []]
                                (if (empty? ps)
                                  (do (when prev-ids
                                        (doseq [[m id] (map vector members prev-ids)]
                                          (if (or (:tie a) (:tie m))
                                            (swap! open-ties assoc (tie-key m) [id b])
                                            (swap! open-ties dissoc (tie-key m))))
                                        ;; a note that bends (:gliss, more than 30 cents) glides into the next one
                                        (when-let [g (and (= :note tg) (not (:tie a)) (seq (:gliss a)))]
                                          (let [c0 (second (first g)) c1 (second (last g))]
                                            (when (>= (js/Math.abs (- c1 c0)) 30)
                                              (swap! open-gliss assoc [staff @cur-layer]
                                                     {:id (last prev-ids) :bar b :end (+ (midi-of a) (/ c1 100)) :c (- c1 c0)})))))
                                      acc)
                                  (let [[pb du dots] (first ps)
                                        durattr (str " dur=\"" du "\"" (when (pos? dots) " dots=\"1\""))
                                        first? (nil? prev-ids)
                                        [x ids] (case tg
                                                  :rest (let [id (nid)] (swap! pieces conj {:id id :t pabs :staff staff :src (meta k)})
                                                          [(str "<rest xml:id=\"" id "\"" durattr "/>") nil])
                                                  :note (let [id (nid)] [(note-xml a staff pabs id durattr first? (meta k)) [id]])
                                                  :chord (let [cid (nid)
                                                               ns chord-ns
                                                               ids (mapv (fn [_] (nid)) ns)]
                                                           [(str "<chord xml:id=\"" cid "\"" durattr (cross-attr a staff)
                                                                 (let [x (:art a) xs (if (sequential? x) x (when x [x]))
                                                                       arts (seq (keep (fn [kk] (get artic-names (keyword kk))) xs))]
                                                                   (when (and first? arts) (str " artic=\"" (str/join " " arts) "\"")))
                                                                 ">"
                                                                 (apply str (map (fn [n id] (note-xml (attrs n) staff pabs id "" first? (meta n))) ns ids))
                                                                 ;; the syllable the chord sings, on its first piece
                                                                 (when first? (lyrics-xml a))
                                                                 "</chord>")
                                                            ids]))]
                                    (when (and first? (seq ids)) (marks! a staff b (first ids)))
                                    ;; a tie from the note before (:tie), across a barline or into a tuplet
                                    (when first?
                                      (when-let [gl (get @open-gliss [staff @cur-layer])]
                                        (let [hit (and (= :note tg) (seq ids) (< (js/Math.abs (- (midi-of a) (:end gl))) 0.5))]
                                          (ctl! (:bar gl) (if hit
                                                            (str "<gliss startid=\"#" (:id gl) "\" endid=\"#" (first ids) "\"/>")
                                                            (gliss-dir staff gl)))
                                          (swap! open-gliss dissoc [staff @cur-layer])))
                                      (doseq [[m id] (map vector members (or ids []))]
                                        (when-let [[s sb] (get @open-ties (tie-key m))]
                                          (ctl! sb (str "<tie startid=\"#" s "\" endid=\"#" id "\"/>"))))
                                      ;; a tie only goes into the very next note of its staff
                                      (swap! open-ties (fn [o] (into {} (remove (fn [[[st ly _] _]] (and (= st staff) (= ly @cur-layer))) o)))))
                                    (when (and prev-ids ids)
                                      (doseq [[s e] (map vector prev-ids ids)]
                                        (ctl! b (str "<tie startid=\"#" s "\" endid=\"#" e "\"/>"))))
                                    (recur (rest ps) (+ pabs (* scale pb)) ids
                                           (conj acc {:t0 pabs :t1 (+ pabs (* scale pb)) :xml x
                                                      :beam (and (not= :rest tg) (contains? #{"8" "16" "32" "64"} du))})))))]
                          (recur (rest ks) (+ abs (* scale d)) (into items part-items)))
                        :else (recur (rest ks) abs items))))))
        ;; a staff's clef: the one a voice on it asks for (:clef "G", "F", "G8" the tenor's treble clef an octave
        ;; down, "C3", "C4"), else treble or bass by the mean of its notes
        clefs (mapv (fn [k] (let [own (some (fn [[kk v]] (when (= (voice-staff kk) k) (:clef (attrs v)))) (apply concat sec-voices))
                                  c (when own (clef-parse own))]
                              (if c
                                c
                                (let [ps (for [vs sec-voices [kk v] vs :when (= (voice-staff kk) k)
                                               n (tree-seq node? kids v) :when (= :note (tag n))
                                               :let [m (midi-of (attrs n))] :when m] m)
                                      mean (if (seq ps) (/ (reduce + ps) (count ps)) 64)]
                                  (if (< mean 57) ["F" 4] ["G" 2])))))
                    staves)
        ;; a clef changed in a bar (a measure's :clef, as a lens writes it): the staff's clef in every bar, and where it
        ;; changes a <clef> at the start of the bar
        clef-shape (fn [own] (when own (clef-parse own)))
        bar-clef (fn [si i] (let [sk (nth staves si) cells (:cells (nth bar-list i))]
                              (or (some (fn [k] (clef-shape (:clef (attrs (get cells k))))) (get layers-of sk)) (nth clefs si))))
        clef-change (fn [si i] (let [c (bar-clef si i) before (if (zero? i) (nth clefs si) (bar-clef si (dec i)))]
                                 (when (not= c before)
                                   (let [[shape line dis place] c]
                                     (str "<clef shape=\"" shape "\" line=\"" line "\"" (when dis (str " dis=\"" dis "\" dis.place=\"" place "\"")) "/>")))))
        ;; every bar's staves first, then the measures with their control events: a tie into the next
        ;; bar is written in the bar where it starts, once that one is done
        staff-xmls (vec (for [i (range nbars)
                              :let [{:keys [cells]} (nth bar-list i)]]
                          (apply str
                                               (for [sk staves
                                                     :let [staff (staff-of sk)]]
                                                 (str "<staff n=\"" staff "\">"
                                                      (apply str
                                                             (for [[li k] (map-indexed vector (get layers-of sk))
                                                                   :let [m (get cells k)
                                                                         _ (reset! cur-layer (inc li))
                                                                         [xml _] (if m (layer (kids m) staff i (get @bar-start i) 1 (beam-spans i)) ["" 0])]
                                                                   ;; a second layer with nothing in this bar is not written
                                                                   :when (or (zero? li) (seq xml))]
                                                               (str "<layer n=\"" (inc li) "\">"
                                                                    (when (zero? li) (clef-change (dec staff) i))
                                                                    (if (seq xml) xml (str (if (some-> m attrs :silent) "<mSpace xml:id=\"" "<mRest xml:id=\"") (nid) "\"/>"))
                                                                    "</layer>")))
                                                      "</staff>")))))
        ;; a bend at the very end goes nowhere: a text says it
        _ (doseq [[[st _] gl] @open-gliss] (ctl! (:bar gl) (gliss-dir st gl)))
        bars (vec (for [i (range nbars)
                        :let [{:keys [label end]} (nth bar-list i)]]
                    (do (when (seq label)
                          (ctl! i (str "<dir staff=\"1\" tstamp=\"1\" place=\"above\"><rend fontweight=\"bold\">" (esc-xml label) "</rend></dir>")))
                        (str "<measure n=\"" (inc i) "\"" (when end " right=\"dbl\"") ">"
                             (nth staff-xmls i)
                             (apply str (get @ctrl i))
                             "</measure>"))))
        [_ q0] (meter-at 0)]
    {:mei (str "<?xml version=\"1.0\" encoding=\"UTF-8\"?>"
               "<mei xmlns=\"http://www.music-encoding.org/ns/mei\" meiversion=\"5.0\">"
               "<meiHead><fileDesc><titleStmt><title>Kairotic</title></titleStmt><pubStmt/></fileDesc></meiHead>"
               "<music><body><mdiv><score>"
               "<scoreDef meter.count=\"" (meter-count 0) "\" meter.unit=\"" q0 "\" key.sig=\"" (sp/mei-key-sig (:sig (key-at 0))) "\">"
               (let [unnamed (fn [k] (some (fn [[kk v]] (and (= (voice-staff kk) k) (false? (:staff-label (attrs v))))) (apply concat sec-voices)))
                     grand? (and (>= (count staves) 2) (every? unnamed staves))]
                 (str "<staffGrp" (cond grand? " symbol=\"brace\" bar.thru=\"true\"" (> (count staves) 1) " bar.thru=\"false\"") ">"))
               (apply str (for [[i [shape line dis place]] (map-indexed vector clefs)
                                :let [k (nth staves i)]]
                            (str "<staffDef n=\"" (inc i) "\" lines=\"5\" clef.shape=\"" shape "\" clef.line=\"" line "\""
                                 (when dis (str " clef.dis=\"" dis "\" clef.dis.place=\"" place "\""))
                                 (when (and (or (> (count staves) 1) (not (str/starts-with? k "voice ")))
                                            (not (some (fn [[kk v]] (and (= (voice-staff kk) k) (false? (:staff-label (attrs v))))) (apply concat sec-voices))))
                                   (str " label=\"" (esc-xml k) "\""))
                                 "/>")))
               "</staffGrp></scoreDef><section>"
               (apply str
                      (map-indexed (fn [i x]
                                     ;; a change of meter or key is written before its bar
                                     (let [mc (and (pos? i) (not= (mg-at i) (mg-at (dec i))))
                                           kc (and (pos? i) (not= (:sig (key-at i)) (:sig (key-at (dec i)))))]
                                       (if (or mc kc)
                                         (let [[_ q] (meter-at i)]
                                           (str "<scoreDef" (when mc (str " meter.count=\"" (meter-count i) "\" meter.unit=\"" q "\""))
                                                (when kc (str " key.sig=\"" (sp/mei-key-sig (:sig (key-at i))) "\"")) "/>" x))
                                         x)))
                                   bars))
               "</section></score></mdiv></body></music></mei>")
     :pieces (vec (sort-by :t @pieces))}))

(defn ->score
  "MEI for a tree: measured when it has measures, an approximation on a sixteenth grid if not (kept for
   older code: kairotic.quantize/->score quantizes a tree without measures, and the page uses that one)."
  [tree pre]
  (if (measured? tree) (->mei tree pre) (sc/->mei-voice (->voice tree) pre)))

;; ───────── playing: change points for a synth and parameters ─────────

(defn schedule
  "What a player sends, in seconds: [[sec [[outlet value] …]] …]. Outlet 0: the Hz of the notes sounding
   (a list), sent after outlet 1: their ids (one voice per note, for synth~); outlet 2: parameters
   [name value] (ramps in small steps); outlet 3: marks [:dyn \"mf\"] [:text \"…\"]; outlet 4: what the wires of
   notes and rests send ([:note {… :wire {:send x}}], [:rest {:dur 4 :wire {:send x}}]), at their time."
  [tree]
  (let [k (/ 60 (tempo-of tree))
        es (events tree)
        ns (filter (fn [e] (= :note (:kind e))) es)
        nid (into {} (map-indexed (fn [i e] [e (keyword (str "n" (inc i)))]) ns))
        hz-at (fn [e t] (let [u (if (pos? (:dur e)) (/ (- t (:t e)) (:dur e)) 0)
                              g (:gliss e)
                              c (if (and g (>= (count g) 2))
                                  (let [[[x0 c0] [x1 c1]] (or (first (filter (fn [[[a] [b]]] (<= a u b)) (partition 2 1 g)))
                                                              [(first g) (peek g)])]
                                    (if (= x0 x1) c1 (+ c0 (* (- c1 c0) (/ (- u x0) (- x1 x0))))))
                                  0)]
                          (cv/round-to (cv/cents->hz c (cv/midi->hz (:pitch e))) 3)))
        points (sort (distinct (concat (mapcat (fn [e] (concat [(:t e) (+ (:t e) (:dur e))]
                                                               (when (:gliss e) (map (fn [[x]] (+ (:t e) (* x (:dur e)))) (:gliss e)))))
                                               ns)
                                       [0])))
        sound (for [t points
                    :let [on (filter (fn [e] (and (<= (:t e) (+ t 1e-9)) (< (+ t 1e-9) (+ (:t e) (:dur e))))) ns)]]
                [(* k t) [[1 (mapv nid on)] [0 (mapv (fn [e] (hz-at e t)) on)]]])
        params (mapcat (fn [e]
                         (let [nm (:name e) v0 (:value e) v1 (:to e) d (:dur e)]
                           (if (and (number? v0) (number? v1) (pos? d))
                             (for [i (range 21)] [(* k (+ (:t e) (* d (/ i 20)))) [[2 [nm (cv/round-to (+ v0 (* (- v1 v0) (/ i 20))) 4)]]]])
                             [[(* k (:t e)) [[2 [nm v0]]]]])))
                       (filter (fn [e] (= :param (:kind e))) es))
        marks (for [e es :when (#{:dyn :text} (:kind e))]
                [(* k (:t e)) [[3 [(:kind e) (or (:mark e) (:text e))]]]])
        ;; what the wires of notes and rests send (discussion #217), at their written time: in fixed time there is no
        ;; performer to wait for, so rigid, elastic and led wires all go at the time written
        wires (for [e es :when (some? (:wire e))
                    :let [ws (let [w (:wire e)] (cond (map? w) [w] (sequential? w) (filter map? w) :else []))]
                    :when (seq ws)]
                [(* k (:t e)) (mapv (fn [w] [4 (:send w)]) ws)])]
    (->> (concat sound params marks wires)
         (group-by first)
         (sort-by key)
         (mapv (fn [[t xs]] [t (vec (mapcat second xs))])))))

;; ───────── editing: operations on paths, and the difference between two trees ─────────
;; A path is the list of child indices from the root ([] is the root; attributes are not counted).
;; These operations are the events of a tree box's history (Study 20), so an edit is one node:
;;   [:set path x]        replaces the node (or string) at path
;;   [:attrs path {…}]    replaces its attributes
;;   [:insert path x]     inserts x so that it ends up at path
;;   [:remove path]       removes the node at path

(defn node-at "The node (or string) at path, or nil." [t path]
  (reduce (fn [n i] (when (and (node? n) (integer? i)) (get (kids n) i))) t path))

(defn- update-at [t path f]
  (if (empty? path)
    (f t)
    (let [i (first path) ks (kids t)]
      (if (and (node? t) (integer? i) (< -1 i (count ks)))
        (with-kids t (assoc ks i (update-at (get ks i) (rest path) f)))
        (throw (js/Error. (str "no node at " (pr-str path))))))))

(defn apply-op
  "The tree after one edit operation (or an error if its path does not exist)."
  [t [op path x]]
  (let [path (vec path)]
    (case op
      :set (update-at t path (constantly x))
      :attrs (update-at t path (fn [n] (if (node? n) (with-attrs n (or x {})) n)))
      :insert (do (when (empty? path) (throw (js/Error. "insert needs a parent")))
                  (update-at t (pop path)
                             (fn [n] (let [ks (kids n) i (max 0 (min (peek path) (count ks)))]
                                       (with-kids n (into (conj (subvec ks 0 i) x) (subvec ks i)))))))
      :remove (do (when (empty? path) (throw (js/Error. "the root cannot be removed")))
                  (update-at t (pop path)
                             (fn [n] (let [ks (kids n) i (peek path)]
                                       (if (< -1 i (count ks)) (with-kids n (into (subvec ks 0 i) (subvec ks (inc i)))) n)))))
      (throw (js/Error. (str "unknown edit " (pr-str op)))))))

(defn- lcs-pairs
  "Pairs [i j] of equal elements of a and b, in order (longest common subsequence)."
  [a b]
  (let [n (count a) m (count b)
        dp (make-array (* (inc n) (inc m)))
        at (fn [i j] (or (aget dp (+ (* i (inc m)) j)) 0))]
    (doseq [i (range (dec n) -1 -1) j (range (dec m) -1 -1)]
      (aset dp (+ (* i (inc m)) j)
            (if (= (nth a i) (nth b j)) (inc (at (inc i) (inc j))) (max (at (inc i) j) (at i (inc j))))))
    (loop [i 0 j 0 out []]
      (cond (or (>= i n) (>= j m)) out
            (= (nth a i) (nth b j)) (recur (inc i) (inc j) (conj out [i j]))
            (>= (at (inc i) j) (at i (inc j))) (recur (inc i) j out)
            :else (recur i (inc j) out)))))

(declare diff)

(defn- diff-kids [a b path]
  (let [anchors (lcs-pairs a b)
        bounds (concat [[-1 -1]] anchors [[(count a) (count b)]])
        segments (map (fn [[[i0 j0] [i1 j1]]] [(inc i0) i1 (inc j0) j1]) (partition 2 1 bounds))]
    ;; from right to left, so that the indices of what is still to do do not move
    (vec (mapcat (fn [[os oe ns ne]]
                   (let [olds (subvec a os oe) news (subvec b ns ne) k (min (count olds) (count news))]
                     (concat
                      (for [i (range (dec (count olds)) (dec k) -1)] [:remove (conj path (+ os i))])
                      (for [i (range k (count news))] [:insert (conj path (+ os i)) (nth news i)])
                      (mapcat (fn [i] (diff (nth olds i) (nth news i) (conj path (+ os i)))) (range (dec k) -1 -1)))))
                 (reverse segments)))))

(defn diff
  "The edit operations that turn tree a into tree b, node by node (as few as it reasonably can)."
  ([a b] (diff a b []))
  ([a b path]
   (cond
     (= a b) []
     (and (node? a) (node? b) (= (tag a) (tag b)))
     (vec (concat (diff-kids (kids a) (kids b) path)
                  (when (not= (attrs a) (attrs b)) [[:attrs path (attrs b)]])))
     :else [[:set path b]])))

(defn ops-summary "A short description of an edit, for the history and the REPL." [[op path x]]
  (str (name op) " " (pr-str path)
       (case op
         (:set :insert) (str " " (let [t (pr-str x)] (if (> (count t) 60) (str (subs t 0 57) "…") t)))
         :attrs (str " " (pr-str x))
         "")))

;; ───────── metric weight in a tree ─────────

(defn- leaf-onsets
  "[[path onset] …] of the notes and chords of a measure (onsets in beats from its start)."
  [m]
  (let [acc (transient [])]
    (place m 0 1 {:path [] :voice nil} acc)
    (->> (persistent! acc)
         (filter (fn [e] (= :note (:kind e))))
         (map (fn [e] (let [p (:path e)] [(if (= :chord (tag (node-at m (pop p)))) (pop p) p) (:t e)])))
         distinct
         vec)))

(defn- thin-measure [amount m]
  (let [ls (leaf-onsets m)
        n (count ls)
        k (if (< amount 1) (js/Math.round (* amount n)) (min n (js/Math.round amount)))
        {[_ q] :meter :as mtr} (meter-of (attrs m))
        unit (/ 4 q)
        ;; the coarsest pulse (the unit, halved up to six times) that holds every onset: Barlow ranks there
        pulse (first (filter (fn [pb] (every? (fn [[_ t]] (let [x (/ t pb)] (< (js/Math.abs (- x (js/Math.round x))) 1e-6))) ls))
                             (map (fn [e] (/ unit (js/Math.pow 2 e))) (range 7))))
        ranks (when pulse (indispensability mtr pulse))
        weight (fn [[_ t]] [(meter-level mtr t)
                            (- (if ranks (nth ranks (js/Math.round (/ t pulse)) -1) -1))
                            t])
        kept (set (map first (take k (sort-by weight ls))))]
    (reduce (fn [mm [path _]]
              (if (kept path)
                mm
                (apply-op mm [:set path [:rest {:dur (:dur (attrs (node-at mm path)))}]])))
            m ls)))

(defn thin
  "Keeps, in every measure, the notes on its strongest positions (metric level, then Barlow's
   indispensability) and turns the others into rests: amount is a share of the notes (0.5) or how many
   (3). Without measures, the whole tree is weighed as one bar of quarters."
  [amount tree]
  (let [t (with-meters (explicit (expand tree)))
        measured (some (fn [x] (and (node? x) (= :measure (tag x)))) (tree-seq node? kids t))]
    (letfn [(go [n]
              (cond (not (node? n)) n
                    (= :measure (tag n)) (thin-measure amount n)
                    :else (with-kids n (mapv go (kids n)))))]
      (if measured
        (go t)
        (first (kids (thin-measure amount [:measure {:meter [(max 1 (js/Math.ceil (duration t))) 4]} t])))))))

;; ───────── the text's accent against the metre (discussion #536) ─────────
;; Where a sung syllable falls in its bar, and whether its accent agrees with that place. A place's weight is its
;; metric level, then Barlow's indispensability (as thin weighs it): [level rank], the smaller the stronger. How
;; prominent each class of :accent is is the language's (a map such as {:S 3 :C 2 :S2 1 :F 0 :U 0 :Ue 0}), given
;; by whoever asks: the tree keeps the class, not the number. Each disagreement is a claim with the rule that found
;; it, so that a view can show why, and a rule can be switched off (discussion #650: nothing without its why).

(defn- measure-weights
  "{path [level rank]} for the notes and chords of a measure (paths from the measure), as thin weighs them."
  [m]
  (let [ls (leaf-onsets m)
        {[_ q] :meter :as mtr} (meter-of (attrs m))
        unit (/ 4 q)
        pulse (first (filter (fn [pb] (every? (fn [[_ t]] (let [x (/ t pb)] (< (js/Math.abs (- x (js/Math.round x))) 1e-6))) ls))
                             (map (fn [e] (/ unit (js/Math.pow 2 e))) (range 7))))
        ranks (when pulse (indispensability mtr pulse))]
    (into {} (map (fn [[path t]] [path {:pos t :level (meter-level mtr t)
                                        :rank (- (if ranks (nth ranks (js/Math.round (/ t pulse)) -1) -1))}])
                  ls))))

(defn sung-syllables
  "The syllables a tree sings, voice by voice and verse by verse, each where it falls: [{:voice i :verse k :path
   (kid indices, as node-at reads them, in the tree with-meters, explicit and expanded, as thin writes it) :src (where it was written, when known) :bar
   (which measure of its voice) :pos (beats into the bar) :level :rank (its place's weight) and the syllable's own
   keys (:syl :wordpos :accent :qty :lend :lang)} …], in time order within each voice and verse."
  [tree]
  (let [t (with-meters (explicit (expand tree)))
        voice-paths (let [acc (transient [])]
                      (letfn [(go [n path] (when (node? n)
                                             (if (= :voice (tag n))
                                               (conj! acc path)
                                               (doseq [[i k] (map-indexed vector (kids n))] (go k (conj path i))))))]
                        (go t []))
                      (let [vs (persistent! acc)] (if (seq vs) vs [[]])))]
    (vec (for [[vi vp] (map-indexed vector voice-paths)
               :let [v (node-at t vp)
                     ms (let [acc (transient [])]
                          (letfn [(go [n path] (when (node? n)
                                                 (if (= :measure (tag n))
                                                   (conj! acc [path n])
                                                   (doseq [[i k] (map-indexed vector (kids n))] (go k (conj path i))))))]
                            (go v []))
                          (persistent! acc))
                     found (vec (for [[bi [mp m]] (map-indexed vector ms)
                                      :let [ws (measure-weights m)]
                                      [lp w] (sort-by (comp :pos val) ws)
                                      :let [n (node-at m lp) ss (syllables-of (attrs n))]
                                      :when (seq (remove nil? ss))]
                                  {:path (vec (concat vp mp lp)) :src (:src (meta n)) :bar bi :w w :ss ss}))
                     verses (reduce max 0 (map (comp count :ss) found))]
               k (range verses)
               x found
               :let [sy (get (:ss x) k)]
               :when sy]
           (merge sy {:voice vi :verse k :path (:path x) :bar (:bar x)} (select-keys (:w x) [:pos :level :rank])
                  (when (:src x) {:src (:src x)}))))))

(defn- weaker? "Is place a weaker than place b?" [a b]
  (pos? (compare [(:level a) (:rank a)] [(:level b) (:rank b)])))

(defn- metric-distance
  "How much weaker place a is than place b: the metric levels between them (a tuplet's place counted as one level
   below the bar's deepest, 4), or ½ when they share a level and only Barlow's rank sets them apart."
  [a b]
  (let [lv (fn [x] (min 4 (:level x))) d (- (lv a) (lv b))]
    (if (pos? d) d 0.5)))

(def prosody-rules
  "The rules that judge a text's accent against the metre: each finds, among the syllables of one voice and verse
   (sung-syllables), the ones that disagree, says why, and how much it costs (:cost, the contract's for a judgement that pushes away, Study 91; what it is made of
   in :cost-of).
   :find gets the syllables and {:prom (class → prominence) :pair (class, class → weight)}. A view lists them; a
   caller may leave any out."
  {:stress-on-weaker
   {:doc "a syllable more prominent than the one beside it (in the same line) falls on a weaker place in the bar"
    :cost "the prominence between the two syllables × the metric levels between their places × the pair's weight"
    :find (fn [ss {:keys [prom pair]}]
            (for [[a b] (concat (partition 2 1 ss) (map reverse (partition 2 1 ss)))
                  :let [pa (prom (:accent a)) pb (prom (:accent b))]
                  :when (and (some? pa) (some? pb) (> pa pb) (weaker? a b))
                  :let [m (metric-distance a b) w (pair (:accent a) (:accent b)) d (* (- pa pb) m w)]
                  :when (pos? d)]
              {:at (:path a) :against (:path b)
               :cost d :cost-of {:prominence (- pa pb) :meter m :pair w}
               :why (str (pr-str (:syl a)) " (" (name (:accent a)) ") is more prominent than " (pr-str (:syl b))
                         " (" (name (:accent b)) ") but falls on a weaker place in the bar")}))}})

(defn prosody-claims
  "Where a tree's text and its metre disagree: [{:claim :prosody/clash :rule id :by :prosody :at path :against path
   :voice :verse :cost :cost-of :why} …], one for each syllable a rule finds (paths as sung-syllables gives them).
   prominence: how much each class of :accent weighs ({:S 3 :C 2 :S2 1 :F 0 :U 0 :Ue 0}: the language's, not the
   tree's); a class it does not weigh is not judged. rules: the ids of prosody-rules to apply (all of them by
   default). opts: {:pairs {[:C :F] 0.5}}, a weight for a kind of clash (the more prominent class first), 1 for
   any pair it does not name; a pair weighed 0 is no clash."
  ([tree prominence] (prosody-claims tree prominence (keys prosody-rules) {}))
  ([tree prominence rules] (prosody-claims tree prominence rules {}))
  ([tree prominence rules {:keys [pairs]}]
   (let [ctx {:prom (fn [c] (when c (get prominence c)))
              :pair (fn [a b] (get pairs [a b] 1))}
         groups (vals (group-by (juxt :voice :verse) (sung-syllables tree)))]
     (vec (for [id rules
                :let [r (get prosody-rules id)]
                :when r
                ss groups
                ;; (a rule looks within a line: the syllables after a line's end begin another)
                line (reduce (fn [acc x] (let [acc (conj (pop acc) (conj (peek acc) x))] (if (:lend x) (conj acc []) acc))) [[]] ss)
                :when (seq line)
                c ((:find r) line ctx)]
            (merge {:claim :prosody/clash :rule id :by :prosody :voice (:voice (first line)) :verse (:verse (first line))} c))))))

;; A judgement written where it falls (#536): each clash's why on its syllable's note, in the analysis layer (:why, as
;; cac judge writes a broken rule), so a tree box that shows the analysis says it there.

(defn prosody-annotate
  "The tree with each claim's :why, and its :cost, on the note it falls on (the analysis layer; a note's own :why kept
   before it, a verse after the first named): claims as prosody-claims gives them, on this same tree. The tree comes back explicit
   and expanded, with its meters, as the claims' paths read it."
  [tree claims]
  (let [t (with-meters (explicit (expand tree)))
        by-at (group-by :at claims)]
    (reduce (fn [t [at cs]]
              (let [why (str/join "; " (for [c cs] (str (when (pos? (or (:verse c) 0)) (str "verse " (inc (:verse c)) ": ")) (:why c)
                                                (when (:cost c) (str " (cost " (/ (js/Math.round (* 100 (:cost c))) 100) ")")))))]
                (try (update-at t at (fn [n] (update-attrs n (fn [a] (cond-> (assoc a :why (if (:why a) (str (:why a) "; " why) why))
                                                                       (some :cost cs) (assoc :cost (+ (or (:cost a) 0) (reduce + 0 (keep :cost cs)))))))))
                     (catch :default _ t))))
            t by-at)))

;; How much a corpus avoids each kind of clash: of the neighbours (in one line) whose classes weigh differently and
;; whose places differ in strength, how often the more prominent falls on the weaker place. Placed at random, half
;; would. What a corpus avoids most, a clash of that kind means most: so a language's :pairs can be counted from the
;; music set to it, instead of guessed (#536).

(defn prosody-avoidance
  "{[more less] {:n neighbours :against how many with the more prominent on the weaker place}} over trees, for each
   kind of pair (the more prominent class first). prominence as prosody-claims reads it; opts {:verse k} counts one
   verse only."
  ([trees prominence] (prosody-avoidance trees prominence {}))
  ([trees prominence {:keys [verse]}]
   (let [place (juxt :level :rank)]
     (reduce (fn [acc [hi lo against?]]
               (-> acc (update-in [[(:accent hi) (:accent lo)] :n] (fnil inc 0))
                   (update-in [[(:accent hi) (:accent lo)] :against] (fnil + 0) (if against? 1 0))))
             {}
             (for [t trees
                   ss (vals (group-by (juxt :voice :verse) (cond->> (sung-syllables t) verse (filter #(= verse (:verse %))))))
                   line (reduce (fn [acc x] (let [acc (conj (pop acc) (conj (peek acc) x))] (if (:lend x) (conj acc []) acc))) [[]] ss)
                   [a b] (partition 2 1 line)
                   :let [pa (get prominence (:accent a)) pb (get prominence (:accent b))]
                   :when (and (some? pa) (some? pb) (not= pa pb) (not= (place a) (place b)))
                   :let [[hi lo] (if (> pa pb) [a b] [b a])]]
               [hi lo (weaker? hi lo)])))))

(defn avoidance-pairs
  "A :pairs map from prosody-avoidance: each kind weighs how far below chance (½) the corpus puts it against the metre,
   (½ − against/n) / ½, as a share of what the reference kind weighs (opts :ref, the kind with most neighbours by
   default), rounded to 0.05 and never below 0. A kind seen fewer than :min-n times (50) is left out: it weighs 1."
  ([avoid] (avoidance-pairs avoid {}))
  ([avoid {:keys [ref min-n] :or {min-n 50}}]
   (let [below (fn [{:keys [n against]}] (/ (- 0.5 (/ against n)) 0.5))
         ref (or ref (key (apply max-key (comp :n val) avoid)))
         r (below (get avoid ref))]
     (into (sorted-map) (for [[k v] avoid :when (>= (:n v) min-n)]
                          [k (max 0 (/ (js/Math.round (* 20 (/ (below v) r))) 20))])))))

;; ───────── the written tree and the performed one (discussion #308) ─────────
;; A tree holds what is written (notes, rests, measures, keys, tempo…) and what belongs to performing it: where its
;; notes really sounded (:tstamp.real :dur.real :vel), its wires to the electronics (:wire), what is to be heard there (:listen), its takes (:takes), its
;; continuum (:continuum), what rehearsals learned of how it sounds (:profiles), and the ids notes have only so that
;; takes point at them. The code window shows the
;; written tree; what is written there is put back into the whole tree, each node keeping what it had of the rest.

;; ───────── the schema: what each attribute of a tree is (discussion #382, idea 5) ─────────
;; As in Datomic, the attributes are data: each one says which layer it belongs to (nil: the written tree) and,
;; where it matters, on which nodes (:on, a set of tags). The layers below, the code window and the lenses
;; (#380) read from here what a layer is; a new key of a layer is a new entry here, not a change to their code.

(def attr-schema
  {:tstamp.real {:layer :performance :doc "where the note really sounded: its onset, in seconds"}
   :dur.real    {:layer :performance :doc "how long it really sounded, in seconds"}
   :vel         {:layer :performance :doc "how strongly it was played (0…1)"}
   :wire        {:layer :performance :doc "a wire from the note to the electronics (#217)"}
   :listen      {:layer :performance :doc "what is to be heard at the event (#308)"}
   :takes       {:layer :performance :doc "the takes of the tree, by note :id (#289)"}
   :continuum   {:layer :performance :doc "how the continuum draws the tree (#217)"}
   :profiles    {:layer :performance :doc "what rehearsals learned of how each note sounds (#308)"}
   :id          {:layer :performance :on #{:note} :doc "a note's id: what takes and wires point at"}
   :fig         {:layer :analysis :doc "the figures over a bass note"}
   :deg         {:layer :analysis :doc "the degree of a bass note"}
   :local       {:layer :analysis :doc "the key a note is read in"}
   :figure      {:layer :analysis :doc "the figure a note was added in, between two principal notes (cac figuration)"}
   :why         {:layer :analysis :doc "why a rule was broken there"}
   :cost        {:layer :analysis :doc "how much what was broken there costs (prosody-annotate): a score marks it redder the more"}
   :harmony     {:layer :analysis :doc "a chord's name"}
   :motif       {:layer :analysis :doc "the motive a note begins (a, b…; kairotic.motif)"}
   :motif.rel   {:layer :analysis :doc "how that return of the motive is related to its statement"}
   :compression {:layer :analysis :doc "how much of the tree its own formulas say, in bits (kairotic.compress)"}
   :syl         {:layer :lyrics :doc "the syllable a note begins (verse 1); the notes after it with none sing it on: a melisma"}
   :wordpos     {:layer :lyrics :doc "the syllable's place in its word: :i, :m, :t (none: a word of one syllable)"}
   :con         {:layer :lyrics :doc "what follows the syllable, where it is not the one derived: :d a hyphen, :u an extender (MEI's @con)"}
   :accent      {:layer :lyrics :doc "the syllable's accent, as its language names its classes (:S, :U… :acute… :H, :L…); what each weighs is the language's (#536)"}
   :qty         {:layer :lyrics :doc "the syllable's quantity: :long, :short, or how many morae it has"}
   :lend        {:layer :lyrics :doc "true where a line of the text ends on this syllable"}
   :lang        {:layer :lyrics :doc "the language the syllable is in, where it is not the voice's (a voice's or the root's own :lang is written)"}
   :verses      {:layer :lyrics :doc "the syllables of the verses after the first: [{:syl :wordpos :con :accent …} …] (a strophe's antistrophe)"}})

(defn layer-of
  "The layer attribute k of a node tagged tg belongs to (:performance, :analysis…), or nil: what is written."
  [tg k]
  (when-let [s (get attr-schema k)]
    (when (or (nil? (:on s)) (contains? (:on s) tg)) (:layer s))))

(defn layer-keys
  "The attributes of layer l that belong to it on any node (a key that does only on some, as a note's :id, is not
   among them)."
  [l]
  (set (for [[k s] attr-schema :when (and (= l (:layer s)) (nil? (:on s)))] k)))

(def performative-keys (layer-keys :performance))

(defn- performative-key? [tg k] (= :performance (layer-of tg k)))

(defn performative-attrs "What a node has of performing it." [n]
  (let [tg (tag n)] (into {} (filter (fn [[k _]] (performative-key? tg k))) (attrs n))))

(defn descriptive
  "The tree as it is written, without what belongs to performing it (see performative-keys)."
  [t]
  (if (node? t)
    (let [tg (tag t)]
      (make tg (into {} (remove (fn [[k _]] (performative-key? tg k))) (attrs t)) (map descriptive (kids t))))
    t))

(defn performative? "Does the tree hold anything of performing it?" [t]
  (boolean (some (fn [n] (and (node? n) (seq (performative-attrs n)))) (tree-seq node? kids t))))

(defn with-performative
  "The written tree w, edited from old's written form (descriptive), with what old's nodes had of performing them
   put back where those nodes are: an edit of a node's attributes keeps its performative ones, a node replaced by
   one of the same kind keeps them, a new node has none."
  [old w]
  (reduce (fn [t [op path x :as o]]
            (case op
              :attrs (apply-op t [:attrs path (merge (performative-attrs (node-at t path)) x)])
              :set (let [n (node-at t path)]
                     (apply-op t (if (and (node? x) (node? n) (= (tag x) (tag n)))
                                   [:set path (with-attrs x (merge (performative-attrs n) (attrs x)))]
                                   o)))
              (apply-op t o)))
          old (diff (descriptive old) w)))


;; ───────── layers: what is written, and what lies over it (discussions #308, #323) ─────────
;; Over the written tree lie layers a code window may show or hide: :performance (performative-keys above: how it was
;; played, its wires, its takes) and :analysis (what an analysis wrote on its notes: the figures over a bass, :fig; the
;; degree of a bass note, :deg; the key it is read in, :local; why a rule was broken there, :why; a chord's name,
;; :harmony). Hidden, a layer is kept: what is written is put back into the whole tree, each node keeping its hidden
;; keys (as with-performative does for one layer).

(def analysis-keys (layer-keys :analysis))
;; the text a voice sings (discussion #192): data on the notes, as the analysis is; a box shows it unless it hides it
;; (a layer shown by default: shown-by-default)
(def lyrics-keys (layer-keys :lyrics))
(def shown-by-default #{:lyrics})
(def layer-names [:performance :analysis :lyrics])

(defn- layer-key? [layer tg k] (= layer (layer-of tg k)))

(defn- in-layers? [ls tg k] (some (fn [l] (layer-key? l tg k)) ls))

(defn layer-attrs "What a node has of the layers ls." [n ls]
  (let [tg (tag n)] (into {} (filter (fn [[k _]] (in-layers? ls tg k))) (attrs n))))

(defn without-layers
  "The tree without the keys of the layers ls (a set of :performance, :analysis)."
  [t ls]
  (if (and (node? t) (seq ls))
    (let [tg (tag t)]
      ;; (each node keeps its metadata: a score's pieces point back at the nodes they come from by it)
      (with-meta (make tg (into {} (remove (fn [[k _]] (in-layers? ls tg k))) (attrs t)) (map #(without-layers % ls) (kids t)))
                 (meta t)))
    t))

(defn has-layer? "Does the tree hold anything of the layer l?" [t l]
  (boolean (some (fn [n] (and (node? n) (seq (layer-attrs n #{l})))) (tree-seq node? kids t))))

(defn with-layers
  "The written tree w, edited from old without the layers ls, with what old's nodes had of those layers put back where
   those nodes are (see with-performative)."
  [old w ls]
  (if (empty? ls)
    w
    (reduce (fn [t [op path x :as o]]
              (case op
                :attrs (apply-op t [:attrs path (merge (layer-attrs (node-at t path) ls) x)])
                :set (let [n (node-at t path)]
                       (apply-op t (if (and (node? x) (node? n) (= (tag x) (tag n)))
                                     [:set path (with-attrs x (merge (layer-attrs n ls) (attrs x)))]
                                     o)))
                (apply-op t o)))
            old (diff (without-layers old ls) w))))
