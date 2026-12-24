;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · patterns
;; Patterns after SuperCollider's (Pbind, Pseq, Pwhite…), on Clojure's lazy sequences as Overtone does
;; (discussion #84). A pattern is a (possibly infinite) lazy sequence of event maps:
;;   {:degree 2 :dur 1/2 :amp 0.3}  →  played by a `player` box (@kairotic/patterns)
;;
;; Two layers, because the history, rooms and links of a work travel as data and a lazy seq does not:
;;   · the source travels: the text of a `pbind` (EDN) or a `pattern` (code) box, and a seed;
;;   · the stream is local: each tab makes the sequence from the source. The same seed gives the same
;;     music everywhere, and going back in the history plays the same again.
;; What goes along a line is a pattern value, a factory of streams ({:kairotic/pattern true :make (fn [] …)}),
;; never the sequence itself, so nothing infinite is printed or kept.
;;
;; A pbind is a map: a plain value is a constant, a vector a sequence, and an EDN tagged literal #pat/… a
;; generator. Every key goes round on its own: a pass is as many events as the longest sequence has, and the next
;; pass (repeat, loop) goes on where each key was, so five degrees over three durations meet again after fifteen
;; notes, as with SuperCollider's Pseq(…, inf):
;;   #pat/seq [a b c]        the same as a vector       #pat/choose [a b c]   one at random, each time
;;   #pat/shuffle [a b c]    every pass in a new order  #pat/white [lo hi]    random between lo and hi
;;   #pat/walk [x step lo hi]  a random walk            #pat/series [x step] or [x step n]
;;   #pat/hold [beats [a b]]   one value per `beats`    #pat/chord [0 4 7]    a vector as one value
;; and rhythms, as @kairotic/rhythm makes them (pulses: ones and zeros):
;;   #pat/euclid [k n]  [k n rotation]  [k n rotation pulse]   a Euclidean rhythm
;;   #pat/pulses [1 0 0 1 0 0 1 0]  or [[1 0 0 1 …] pulse]      #pat/necklace "x..x..x."  or ["x..x..x." pulse]
;;   #pat/chance [k n]  [k n pulse]   k onsets among n pulses, drawn again each pass (with the key's seed)
;; In :dur a rhythm gives the lengths between its onsets (from its first onset; a pulse is a written value:
;; the bar of n pulses lasts as necklace's does — 8 or 16 pulses a 4/4 bar, 12 a 12/8 one…), so every event
;; is an onset and the other keys go on note by note (talea and color). In any other key (:pulse by custom) it
;; gives the pulses one by one, 1 or 0, and an event whose :pulse is 0 is a silence (with :dur the pulse).
;; A generator can be an element of a vector: [1 #pat/choose [2 3]]. Each key has its own seed, made of
;; the box's seed and its name, so changing :dur does not change the randomness of :amp.
;;
;; A tree (discussion #450): :tree in a pbind is a musical tree — what cac partimento writes, a comes canon, a
;; transcription, a tree box — whose notes are its events ({:midinote :sustain :dur :amp :voice}, :dur the time to
;; the next onset, 0 for notes that start together). Every other key goes on over them note by note and says what
;; the tree does not, or says it again: {:tree … :dur #pat/euclid [3 8]} plays its pitches on a tresillo (a talea
;; over a color), {:tree … :pan #pat/white [-1 1]} each note somewhere else. {:tree {:of … :voices [0]} …} plays
;; only some of its voices (by their order in it).
;;
;; A hole (discussion #84): #pat/in [:pitches ["c4" "e4" "g4"]] in a pbind, (in :pitches ["c4" "e4" "g4"]) in a
;; pattern's code, is a value that a message changes while the pattern plays. It has a name and what it holds until
;; something fills it; the box has an inlet for each. What fills it is read for the key it is in (hole-value: a tree
;; gives its pitches to :note and its durations to :dur, a necklace its rhythm to :dur). The pattern value says what its
;; holes hold (:in) and which pattern it is without them (:live), so that a player given the same one with other values
;; goes on with its stream (refill) from the event it is on: a value is where it would be had it always been there, by
;; the number of events in any key, by the beat in :dur, so a rhythm changed stays in its bar.

(ns kairotic.patterns
  (:require [clojure.string :as str]
            [clojure.edn :as edn]
            [kairotic.score :as sc]
            [kairotic.canvas :as cv]
            [kairotic.mt :as mt]
            [kairotic.code :as code]))

(def max-period
  "The longest finite sequence a pattern treats as one (a lazy seq longer than this is a stream)."
  4096)

;; ───────── seeded randomness ─────────

(defn rng
  "A generator of numbers in [0, 1) from a seed (any value): the same seed gives the same numbers in
   every tab (mulberry32 over the hash of the seed)."
  [seed]
  (let [s (volatile! (bit-or (hash seed) 0))]
    (fn []
      (let [a (vswap! s (fn [a] (bit-or (+ a 0x6D2B79F5) 0)))
            t (js/Math.imul (bit-xor a (unsigned-bit-shift-right a 15)) (bit-or a 1))
            t (bit-xor (+ t (js/Math.imul (bit-xor t (unsigned-bit-shift-right t 7)) (bit-or t 61))) t)]
        (/ (unsigned-bit-shift-right (bit-xor t (unsigned-bit-shift-right t 14)) 0) 4294967296)))))

(defn whole? [x] (and (number? x) (== x (js/Math.floor x))))

(defn rand-in
  "A random number between lo and hi from r: a whole one (both ends included) when both are whole."
  [r lo hi]
  (if (and (whole? lo) (whole? hi))
    (+ (min lo hi) (js/Math.floor (* (r) (inc (js/Math.abs (- hi lo))))))
    (+ lo (* (r) (- hi lo)))))

(defn pick "One element of the vector xs, at random." [r xs] (nth xs (js/Math.floor (* (r) (count xs)))))

(defn shuffled "The vector xs in a random order (Fisher–Yates)." [r xs]
  (loop [v (vec xs) i (dec (count xs))]
    (if (pos? i)
      (let [j (js/Math.floor (* (r) (inc i)))]
        (recur (assoc v i (nth v j) j (nth v i)) (dec i)))
      v)))

;; ───────── generators: #pat/… in EDN ─────────

(def gen-names #{:seq :choose :shuffle :white :walk :series :hold :chord :euclid :pulses :necklace :chance :in})
(def rhythm-gens #{:euclid :pulses :necklace :chance})

(defn gen "A generator as data." [g args] {:pat/gen g :pat/args args})
(defn gen? [x] (and (map? x) (contains? x :pat/gen)))

(declare tree-arg filled holey?)   ; a pbind's :tree (below, with the streams)

(def readers (into {} (for [g gen-names] [(symbol "pat" (name g)) (fn [x] (gen g x))])))

(defn read-spec
  "The text of a pbind as data: #pat/… become generators. Throws on bad EDN or an unknown tag."
  [source]
  (edn/read-string {:readers readers
                    :default (fn [tag _]
                               (throw (js/Error. (str "unknown tag #" tag " (the generators are "
                                                      (str/join " " (map (fn [g] (str "#pat/" (name g))) (sort gen-names))) ")"))))}
                   (str source)))

(defn- nums? [xs n] (and (sequential? xs) (= n (count xs)) (every? number? xs)))

;; ───────── rhythm: pulses (as @kairotic/rhythm makes them) ─────────

(defn bjorklund
  "k ones spread as evenly as they can be among n (Bjorklund's algorithm, after Toussaint)."
  [k n]
  (cond (<= n 0) []
        (<= k 0) (vec (repeat n 0))
        (>= k n) (vec (repeat n 1))
        :else (loop [a (vec (repeat k [1])) b (vec (repeat (- n k) [0]))]
                (if (<= (count b) 1)
                  (vec (apply concat (concat a b)))
                  (let [m (min (count a) (count b))]
                    (recur (mapv into (subvec a 0 m) (subvec b 0 m))
                           (if (> (count a) m) (subvec a m) (subvec b m))))))))

(defn- rotate-pulses [xs r] (let [n (count xs)] (if (zero? n) xs (let [r (mod r n)] (vec (concat (subvec xs r) (subvec xs 0 r)))))))

(defn- box-notation "x..x..x. as pulses (x, X or 1 an onset; . - _ or 0 none), or nil." [s]
  (let [cs (remove #{" "} (map str (seq (str s))))]
    (when (and (seq cs) (every? #{"x" "X" "1" "." "-" "_" "0"} cs)) (mapv (fn [c] (if (#{"x" "X" "1"} c) 1 0)) cs))))

(defn- pulse-list? [x] (and (sequential? x) (seq x) (every? #{0 1} x)))

(defn pulse-beats
  "How long one of n pulses lasts, in beats, when none is asked: the bar of n pulses lasts as necklace's
   (4/4 for 8 or 16 pulses, 12/8 for 12 or 24, n/8 up to 12, else n/16)."
  [n]
  (let [pow2? (fn [x] (and (pos? x) (== x (js/Math.pow 2 (js/Math.round (js/Math.log2 x))))))
        [p q] (cond (and (>= n 4) (pow2? n)) [4 4]
                    (and (>= n 12) (zero? (mod n 3)) (pow2? (/ n 3))) [12 8]
                    (< n 4) [n 4]
                    (<= n 12) [n 8]
                    :else [n 16])]
    (/ (* p (/ 4 q)) n)))

(defn rhythm-args
  "A rhythm generator's arguments as {:pulses (or :k :n for chance) :unit}, or nil when they are not right."
  [g a]
  (let [unit-of (fn [n u] (if (and (number? u) (pos? u)) u (pulse-beats n)))
        whole (fn [x] (and (number? x) (== x (js/Math.round x))))]
    (case g
      :euclid (when (and (sequential? a) (<= 2 (count a) 4) (every? number? a) (whole (first a)) (whole (second a)) (pos? (second a)))
                (let [[k n r u] a n (min 128 (js/Math.round n))]
                  {:pulses (rotate-pulses (bjorklund (max 0 (min n (js/Math.round k))) n) (js/Math.round (or r 0))) :unit (unit-of n u)}))
      :pulses (cond (pulse-list? a) {:pulses (vec a) :unit (unit-of (count a) nil)}
                    (and (sequential? a) (= 2 (count a)) (pulse-list? (first a))) {:pulses (vec (first a)) :unit (unit-of (count (first a)) (second a))}
                    :else nil)
      :necklace (cond (string? a) (when-let [ps (box-notation a)] {:pulses ps :unit (unit-of (count ps) nil)})
                      (and (sequential? a) (= 2 (count a)) (string? (first a)))
                      (when-let [ps (box-notation (first a))] {:pulses ps :unit (unit-of (count ps) (second a))})
                      :else nil)
      :chance (when (and (sequential? a) (<= 2 (count a) 3) (every? number? a) (whole (first a)) (whole (second a)) (pos? (second a)))
                (let [[k n u] a n (min 128 (js/Math.round n))]
                  {:k (max 0 (min n (js/Math.round k))) :n n :unit (unit-of n u)}))
      nil)))

(defn chance-pulses "k onsets among n pulses, drawn with r (a shuffle stopped after k)." [r k n]
  (let [on (set (take k (loop [v (vec (range n)) i 0]
                          (if (< i k)
                            (let [j (+ i (js/Math.floor (* (r) (- n i))))] (recur (assoc v i (nth v j) j (nth v i)) (inc i)))
                            v))))]
    (mapv (fn [i] (if (on i) 1 0)) (range n))))

(defn rhythm-values
  "The values a rhythm gives to a key, one pass: in :dur the lengths between its onsets in beats (from
   its first onset), in any other key its pulses."
  [ps unit dur?]
  (if dur?
    (let [n (count ps) os (vec (keep-indexed (fn [i x] (when (= 1 x) i)) ps))]
      (if (empty? os) [(* n unit)] (mapv (fn [a b] (* unit (- b a))) os (conj (subvec os 1) (+ n (first os))))))
    ps))

(defn gen-problem
  "What is wrong with a generator's arguments, or nil."
  [{g :pat/gen a :pat/args}]
  (let [tag (str "#pat/" (name g))]
    (case g
      (:seq :choose :shuffle :chord) (when-not (and (sequential? a) (seq a)) (str tag " takes a vector of values: " tag " [0 2 4]"))
      :white (when-not (nums? a 2) (str tag " takes [lo hi]: " tag " [0 7]"))
      :walk (when-not (nums? a 4) (str tag " takes [start step lo hi]: " tag " [0 2 -7 7]"))
      :series (when-not (or (nums? a 2) (nums? a 3)) (str tag " takes [start step] or [start step n]: " tag " [0 2 8]"))
      :hold (when-not (and (sequential? a) (= 2 (count a)) (number? (first a)) (pos? (first a))
                           (sequential? (second a)) (seq (second a)))
              (str tag " takes [beats [values]]: " tag " [4 [:c :g :d]]"))
      :euclid (when-not (rhythm-args g a) (str tag " takes [k n], [k n rotation] or [k n rotation pulse]: " tag " [3 8]"))
      :pulses (when-not (rhythm-args g a) (str tag " takes ones and zeros, or [[ones and zeros] pulse]: " tag " [1 0 0 1 0 0 1 0]"))
      :necklace (when-not (rhythm-args g a) (str tag " takes box notation, or [\"x..x..x.\" pulse]: " tag " \"x..x..x.\""))
      :chance (when-not (rhythm-args g a) (str tag " takes [k n] or [k n pulse]: " tag " [5 16]"))
      :in (cond (not (and (sequential? a) (= 2 (count a)) (keyword? (first a))))
                (str tag " takes a name and the value it has until something fills it: " tag " [:pitches [\"c4\" \"e4\"]]")
                (#{:set :unset} (first a)) (str tag ": " (first a) " is an order of the box, not a name for a hole")
                (holey? (second a)) (str tag ": the value of " (first a) " cannot have a hole in it"))
      (str "unknown generator " tag))))

(defn- gens-of "Every generator in the values of a pbind map (its :tree aside)." [m]
  (->> (tree-seq (fn [x] (or (map? x) (sequential? x))) (fn [x] (if (map? x) (if (gen? x) [(:pat/args x)] (vals x)) x)) (dissoc m :tree))
       (filter gen?)))

(declare hole-value hole-takes pattern?)

(defn problems
  "What is wrong with a pbind map (a list of reasons, empty if nothing)."
  [m]
  (if-not (map? m)
    ["a pbind is a map {:key values …}: {:degree [0 2 4] :dur 1/2}"]
    (concat
     (for [k (keys m) :when (not (keyword? k))] (str "the keys of a pbind are keywords (" (pr-str k) " is not)"))
     (when (and (contains? m :tree) (not (tree-arg (:tree m))))
       [":tree takes a musical tree ([:voice \"c4/1 d4 e4\"], what a tree box sends) or {:of tree :voices [0]}"])
     (let [bad (keep gen-problem (filter (fn [g] (= :in (:pat/gen g))) (gens-of m)))]
       (if (seq bad)
         bad
         ;; the others as they are with what the holes hold until they are filled
         (concat (keep gen-problem (gens-of (filled m {})))
                 (for [k (keys m) x [(get m k)] g (gens-of {k x}) :when (= :in (:pat/gen g))
                       :let [[nm d] (:pat/args g)] :when (and (= x g) (nil? (hole-value k d)))]
                   (str "the hole " nm " in " k " takes " (hole-takes k)))))))))

;; ───────── a tree as events (discussion #450) ─────────

(defn tree-arg
  "What :tree holds: a tree, or {:of tree :voices [i …]}. → [tree voices], or nil if it is not a tree."
  [x]
  (cond (and (map? x) (mt/tree? (:of x)) (or (nil? (:voices x)) (and (sequential? (:voices x)) (every? integer? (:voices x)))))
        [(:of x) (seq (:voices x))]
        (and (not (map? x)) (mt/tree? x)) [x nil]
        :else nil))

(defn tree-events
  "The notes of a musical tree as event maps, in time order: {:midinote (MIDI, fractional for microtones)
   :sustain (beats it sounds) :dur (beats to the next onset: 0 for notes that start together, as a chord's or two
   voices') :voice (its voice, by its order in the tree) :amp (its :vel, if it has one)}, with a silence first when
   it does not begin at 0. voices: the voices to keep (by order), all if nil."
  ([t] (tree-events t nil))
  ([t voices]
   (let [ns (mt/notes t)
         ids (vec (distinct (map :voice ns)))
         index (fn [v] (first (keep-indexed (fn [i x] (when (= x v) i)) ids)))
         ns (if (seq voices) (let [keep (set voices)] (filterv (fn [n] (keep (index (:voice n)))) ns)) (vec ns))
         end (reduce max 0 (map (fn [n] (+ (:t n) (:dur n))) ns))
         t0 (:t (first ns))]
     (vec (concat
           (when (and t0 (pos? t0)) [{:type :rest :dur (cv/round-to t0 6)}])
           (map-indexed (fn [i n]
                          (let [nxt (get ns (inc i))]
                            (cond-> {:midinote (cv/round-to (:pitch n) 4) :sustain (:dur n)
                                     :dur (cv/round-to (- (if nxt (:t nxt) end) (:t n)) 6) :voice (index (:voice n))}
                              (number? (:vel n)) (assoc :amp (:vel n)))))
                        ns))))))

(defn tree-rows
  "The events of a pbind's :tree, or nil (an empty tree gives none)."
  [x]
  (when-let [[t voices] (tree-arg x)]
    (not-empty (tree-events t voices))))

;; ───────── streams: one per key ─────────
;; stream-of gives {:stream (lazy, infinite) :period n-or-nil}: a finite sequence of n values cycles (so a
;; shorter one starts again), an endless one has no period; a constant is :const and a hold is :held.

(declare stream-of)

(defn rng-for [ctx] (rng [(:seed ctx) (:key ctx) (:pass ctx) (:path ctx)]))

(defn- elements
  "The values of a vector, nested vectors flattened (as Overtone's pbind does); generators and lazy
   sequences stay one element each."
  [xs]
  (mapcat (fn [x] (if (vector? x) (elements x) [x])) xs))

(defn- cycle-or-stream
  "A lazy seq as a stream: a finite one round and round, an endless one as it is."
  [s]
  (if (<= (bounded-count (inc max-period) s) max-period) (if (seq s) (cycle s) (repeat nil)) s))

(defn- taker
  "A function that gives the next value of an element each time it is called: a generator or a lazy seq
   gives one of its values, anything else itself."
  [x ctx]
  (cond (gen? x) (let [s (volatile! (:stream (stream-of x ctx)))] (fn [] (let [v (first @s)] (vswap! s rest) v)))
        (seq? x) (let [s (volatile! (cycle-or-stream x))] (fn [] (let [v (first @s)] (vswap! s rest) v)))
        :else (constantly x)))

(defn- takers [xs ctx] (vec (map-indexed (fn [i x] (taker x (update ctx :path conj i))) xs)))

(defn- cycling
  "The elements of a vector, round and round (a generator in it gives a new value each time it comes round)."
  [xs ctx]
  (let [ts (takers xs ctx) n (count ts)]
    {:stream (map (fn [i] ((nth ts (mod i n)))) (range)) :period n}))

(defn stream-of
  "The values of one key of a pbind, given ctx {:seed :key :pass :path}."
  [x ctx]
  (let [ctx (update ctx :path (fnil identity []))]
    (cond
      (gen? x)
      (let [a (:pat/args x)]
        (case (:pat/gen x)
          :seq (stream-of (vec a) ctx)
          :chord {:stream (repeat (vec a)) :const true}
          :choose (let [r (rng-for ctx) ts (takers (vec (elements a)) ctx)]
                    {:stream (repeatedly (fn [] ((pick r ts))))})
          :shuffle (let [r (rng-for ctx) ts (takers (vec (elements a)) ctx)
                         pass (fn pass [] (lazy-seq (concat (map (fn [t] (t)) (shuffled r ts)) (pass))))]
                     {:stream (pass) :period (count ts)})
          :white (let [r (rng-for ctx) [lo hi] a] {:stream (repeatedly (fn [] (rand-in r lo hi)))})
          :walk (let [r (rng-for ctx) [x0 step lo hi] a
                      lo' (min lo hi) hi' (max lo hi)
                      reflect (fn [x] (cond (> x hi') (max lo' (- hi' (- x hi'))) (< x lo') (min hi' (+ lo' (- lo' x))) :else x))]
                  {:stream (iterate (fn [x] (reflect (+ x (rand-in r (- step) step)))) x0)})
          :series (let [[x0 step n] a s (iterate (fn [x] (+ x step)) x0)]
                    (if (and (number? n) (pos? n))
                      {:stream (cycle (take (js/Math.round n) s)) :period (js/Math.round n)}
                      {:stream s}))
          :hold (let [[beats xs] a] {:held {:beats beats :values (vec (elements xs))}})
          (:euclid :pulses :necklace) (let [{:keys [pulses unit]} (rhythm-args (:pat/gen x) a)
                                            vs (rhythm-values pulses unit (= :dur (:key ctx)))]
                                        {:stream (cycle vs) :period (count vs)})
          ;; a new draw each time round, from the key's seed
          :chance (let [{:keys [k n unit]} (rhythm-args :chance a) r (rng-for ctx) dur? (= :dur (:key ctx))
                        pass (fn pass [] (lazy-seq (concat (rhythm-values (chance-pulses r k n) unit dur?) (pass))))]
                    {:stream (pass) :period (if dur? (max 1 k) n)})
          (throw (js/Error. (str "unknown generator #pat/" (name (:pat/gen x)))))))
      (vector? x) (let [xs (vec (elements x))] (if (seq xs) (cycling xs ctx) {:stream (repeat nil) :const true}))
      ;; a lazy seq (from code): finite ones cycle like a vector, endless ones are a stream as they are
      (seq? x) (if (<= (bounded-count (inc max-period) x) max-period)
                 (if (seq x) (cycling (vec x) ctx) {:stream (repeat nil) :const true})
                 {:stream x})
      :else {:stream (repeat x) :const true})))

(defn static-period
  "How many events one key gives in a pass, without making it: a number, nil (endless), :const or :held.
   (A rhythm gives its onsets in :dur and its pulses in any other key.)"
  ([x] (static-period x nil))
  ([x k]
  (cond
    (gen? x) (case (:pat/gen x)
               (:euclid :pulses :necklace :chance)
               (let [{:keys [pulses] n :n kk :k} (rhythm-args (:pat/gen x) (:pat/args x))
                     n (or n (count pulses)) kk (or kk (count (filter #{1} pulses)))]
                 (if (= k :dur) (max 1 kk) n))
               (:seq) (static-period (vec (:pat/args x)))
               (:shuffle) (count (elements (:pat/args x)))
               (:series) (let [n (nth (:pat/args x) 2 nil)] (if (and (number? n) (pos? n)) (js/Math.round n) nil))
               (:chord) :const
               (:hold) :held
               nil)
    (vector? x) (if (seq x) (count (elements x)) :const)
    (seq? x) (let [n (bounded-count (inc max-period) x)] (if (<= n max-period) (if (pos? n) n :const) nil))
    :else :const)))

;; ───────── holes: values that change while the pattern plays ─────────

(defn holey? "Is there a hole in this value of a pbind?" [x]
  (cond (gen? x) (or (= :in (:pat/gen x)) (holey? (:pat/args x)))
        (vector? x) (boolean (some holey? x))
        :else false))

(defn hole-names
  "The names of the holes in a source, in the order they are written: the inlets of its box after the first. Read from
   the text, so they are there before it compiles, and while it has a mistake."
  [language source]
  (let [s (str/replace (str source) (js/RegExp. "\"(?:\\\\[\\s\\S]|[^\"\\\\])*\"|;[^\\n]*" "g") (fn [m] (if (str/starts-with? m ";") "" "\"\"")))
        re (js/RegExp. (str (if (= language "pbind") "#pat/in\\s*\\[" "\\(in\\s") "\\s*:([^\\s,;()\\[\\]{}\"]+)") "g")]
    (loop [acc []]
      (if-let [m (.exec re s)]
        (let [k (keyword (aget m 1))] (recur (if (some #{k} acc) acc (conj acc k))))
        acc))))

(defn- pulses-gen "A rhythm that arrives (box notation, pulses with a silence, what euclid or necklace send) as #pat/pulses, or nil." [v]
  (let [ps (cond (string? v) (box-notation v)
                 (map? v)
                 (let [{:keys [n onsets shares pulses]} v]
                   (cond (pulse-list? pulses) (vec pulses)
                         (and (whole? n) (<= 1 n 1024) (sequential? onsets)) (mapv (fn [i] (if (some #{i} onsets) 1 0)) (range n))
                         ;; an :rtm map: the intervals in pulses, a negative one a silence
                         (and (sequential? shares) (seq shares) (every? (fn [x] (and (whole? x) (not (zero? x)))) shares))
                         (vec (mapcat (fn [x] (if (pos? x) (cons 1 (repeat (dec x) 0)) (repeat (- x) 0))) shares))))
                 ;; only ones could be durations of a beat: they are, in a list
                 (and (pulse-list? v) (some #{0} v)) (vec v))]
    (when (seq ps) (gen :pulses [ps (pulse-beats (count ps))]))))

(defn- tree-values
  "What a tree gives to key k, one value for each onset (a chord is one value), or nil."
  [k t]
  (let [ns (try (mt/notes t) (catch :default _ nil))
        onsets (partition-by (fn [n] (cv/round-to (:t n) 6)) ns)
        one (fn [xs] (if (= 1 (count xs)) (first xs) (gen :chord (vec (sort xs)))))]
    (when (seq ns)
      (case k
        (:note :midinote) (mapv (fn [g] (one (map (fn [n] (cv/round-to (:pitch n) 4)) g))) onsets)
        :freq (mapv (fn [g] (one (map (fn [n] (cv/round-to (cv/midi->hz (:pitch n)) 3)) g))) onsets)
        ;; to the next onset; the last one to the end, and to where the first one is when it comes round
        :dur (let [ts (mapv (fn [g] (:t (first g))) onsets) end (reduce max (map (fn [n] (+ (:t n) (:dur n))) ns))]
               (mapv (fn [a b] (cv/round-to (- b a) 6)) ts (conj (subvec ts 1) (+ end (first ts)))))
        :sustain (mapv (fn [g] (reduce max (map :dur g))) onsets)
        :amp (when (every? (fn [n] (number? (:vel n))) ns) (mapv (fn [g] (reduce max (map :vel g))) onsets))
        nil))))

(defn hole-takes "What a hole in key k takes, in words." [k]
  (case k
    :dur "durations in beats (more than 0 in all) or a rhythm: a number, a list, \"x..x..x.\", a tree, what a necklace or a euclid sends"
    (:note :midinote :freq) "pitches: a number, a name, a list of them, a tree"
    "a value or a list of them"))

(defn hole-value
  "What arrives at a hole of key k as a value of a pbind, or nil when it says nothing to that key."
  [k v]
  (cond
    (nil? v) nil
    (gen? v) v
    (pattern? v) nil
    (mt/node? v) (tree-values k v)
    (= k :dur) (or (pulses-gen v)
                   (cond (number? v) (when (and (pos? v) (js/isFinite v)) v)
                         (and (sequential? v) (seq v) (some gen? v)) (vec v)
                         (and (sequential? v) (seq v) (every? (fn [x] (and (number? x) (>= x 0) (js/isFinite x))) v) (pos? (reduce + v))) (vec v)))
    (map? v) (pulses-gen v)
    (sequential? v) (when (seq v) (vec v))
    :else v))

(def ^:private plain-args "Generators whose arguments are numbers, not values of the key." #{:euclid :pulses :necklace :chance :white :walk :series})

(defn- fill
  "A value of key k with its holes filled: what fills has for them, read for the key; else what they hold as written."
  ([x fills k] (fill x fills k false))
  ([x fills k plain?]
   (cond (and (gen? x) (= :in (:pat/gen x)))
         (let [[nm d] (:pat/args x) v (get fills nm) as (fn [v] (if plain? (if (sequential? v) (vec v) v) (hole-value k v)))]
           (if-some [y (as v)] y (as d)))
         (gen? x) (update x :pat/args fill fills k (or plain? (contains? plain-args (:pat/gen x))))
         (vector? x) (mapv (fn [y] (fill y fills k plain?)) x)
         :else x)))

(defn filled "A pbind map with its holes filled." [m fills]
  (into {} (map (fn [[k x]] [k (if (holey? x) (fill x fills k) x)])) m))

(defn hole-problem
  "Why v cannot fill the hole nm of the pbind map m, or nil."
  [m nm v]
  (or (first (for [[k x] m g (gens-of {k x}) :when (and (= :in (:pat/gen g)) (= nm (first (:pat/args g))) (= x g) (nil? (hole-value k v)))]
               (str nm " in " k " takes " (hole-takes k))))
      (first (keep gen-problem (gens-of (filled m {nm v}))))))

(defn value-at
  "The value that x gives to event i, without making the ones before: a key with a hole takes its values one by one,
   each time from what the hole holds. The randomness is the event's own (its seed has i), so every tab draws the same
   whenever the hole changed there."
  [x i {:keys [path beat] :as ctx}]
  (let [r (fn [i] (rng [(:seed ctx) (:key ctx) path i]))
        at (fn [y i j] (value-at y i (assoc ctx :path (conj path j))))]
    (cond
      (gen? x)
      (let [a (:pat/args x)]
        (case (:pat/gen x)
          :seq (value-at (vec a) i ctx)
          :chord (vec a)
          :choose (let [xs (vec (elements a)) j (js/Math.floor (* ((r i)) (count xs)))] (at (nth xs j) i j))
          :shuffle (let [xs (vec (elements a)) n (count xs) p (quot i n) j (nth (shuffled (r p) (range n)) (mod i n))] (at (nth xs j) p j))
          :white (let [[lo hi] a] (rand-in (r i) lo hi))
          :series (let [[x0 step n] a] (+ x0 (* step (if (and (number? n) (pos? n)) (mod i (js/Math.round n)) i))))
          :hold (let [[beats xs] a xs (vec (elements xs))] (nth xs (mod (js/Math.floor (/ (+ beat 1e-9) beats)) (count xs))))
          (:euclid :pulses :necklace) (let [ps (:pulses (rhythm-args (:pat/gen x) a))] (nth ps (mod i (count ps))))
          :chance (let [{:keys [k n]} (rhythm-args :chance a)] (nth (chance-pulses (r (quot i n)) k n) (mod i n)))
          ;; a walk is where its steps took it
          (nth (:stream (stream-of x ctx)) i)))
      (vector? x) (let [xs (vec (elements x)) n (count xs)] (when (pos? n) (at (nth xs (mod i n)) (quot i n) (mod i n))))
      (seq? x) (if (<= (bounded-count (inc max-period) x) max-period) (value-at (vec x) i ctx) (nth x i nil))
      :else x)))

(defn- dur-round
  "A :dur that comes round in a fixed time — a list of durations, a rhythm — as {:total beats :pass (fn [p] {:at [where
   each onset is in the round] :ds [the time to the next one]})}, or nil (a number, a random one)."
  [x ctx]
  (let [of-pulses (fn [ps unit] (let [at (vec (keep-indexed (fn [i x] (when (= 1 x) (* i unit))) ps))]
                                  {:at (if (seq at) at [0]) :ds (rhythm-values ps unit true)}))]
    (cond
      (and (vector? x) (seq x) (every? number? x))
      (let [one {:at (vec (butlast (reductions + 0 x))) :ds x}] {:total (reduce + x) :pass (constantly one)})
      (gen? x)
      (case (:pat/gen x)
        :seq (dur-round (vec (:pat/args x)) ctx)
        (:euclid :pulses :necklace) (let [{:keys [pulses unit]} (rhythm-args (:pat/gen x) (:pat/args x)) one (of-pulses pulses unit)]
                                      {:total (* unit (count pulses)) :pass (constantly one)})
        :chance (let [{:keys [k n unit]} (rhythm-args :chance (:pat/args x))]
                  {:total (* unit n) :pass (fn [p] (of-pulses (chance-pulses (rng [(:seed ctx) (:key ctx) p]) k n) unit))})
        nil)
      :else nil)))

(defn- dur-step
  "The :dur of event i of a key with a hole, now holding v: [dur st], st with where in the round it is (:round {:v :p
   :j}) and what beat of the round the pattern began on (:origin). A new v joins where it would be at this beat: the
   event lasts until its next onset."
  [v i ctx {:keys [beat round origin] :as st}]
  (if-let [{:keys [total pass]} (when-let [d (dur-round v ctx)] (when (pos? (:total d)) d))]
    (let [begin? (zero? i)
          origin (if begin? (- (first (:at (pass 0))) beat) (or origin 0))
          go (fn [p j dur] (let [last? (>= (inc j) (count (:at (pass p))))]
                             [dur (assoc st :origin origin :round {:v v :p (if last? (inc p) p) :j (if last? 0 (inc j))})]))]
      (cond
        begin? (go 0 0 (first (:ds (pass 0))))
        (= v (:v round)) (go (:p round) (:j round) (nth (:ds (pass (:p round))) (:j round)))
        :else
        (let [t (+ beat origin) p (js/Math.floor (+ (/ t total) 1e-9)) in (- t (* p total)) at (:at (pass p))
              j (first (keep-indexed (fn [j x] (when (>= x (- in 1e-6)) j)) at))]
          (cond
            ;; on one of its onsets
            (and j (< (js/Math.abs (- (nth at j) in)) 1e-6)) (go p j (nth (:ds (pass p)) j))
            j [(cv/round-to (- (nth at j) in) 9) (assoc st :origin origin :round {:v v :p p :j j})]
            :else [(cv/round-to (- (+ total (first (:at (pass (inc p))))) in) 9)
                   (assoc st :origin origin :round {:v v :p (inc p) :j 0})]))))
    [(value-at v i ctx) (dissoc st :round)]))

;; A key with a hole is, in the events before they are filled, {:pat/live x :i i}: its value written, and which of
;; its values it is (counted from where its pbind began). These raw events do not depend on what the holes hold, so
;; filling them again from any one of them is all that a change takes.

(declare dur-of fill-stream)

(defn- fill-event [e look seed {:keys [n beat] :as st}]
  (reduce-kv (fn [[e st] k x]
               (let [live (cond (and (map? x) (contains? x :pat/live)) x
                                (holey? x) {:pat/live x :i n})]      ; written by hand in a pattern's code
                 (if-not live
                   [e st]
                   (let [v (look (:pat/live live) k) i (:i live)
                         ctx {:seed (or (:seed live) seed) :key k :path [] :beat beat}]
                     (if (= k :dur)
                       (let [[d st] (dur-step v i ctx st)] [(assoc e k d) st])
                       [(assoc e k (value-at v i ctx)) st])))))
             [e st] e))

(defn- fill-cells [raw look seed st]
  (lazy-seq
   (when-let [s (seq raw)]
     (let [[e st2] (fill-event (first s) look seed st)]
       (with-meta (cons e (fill-cells (rest s) look seed (-> st2 (update :n inc) (update :beat + (dur-of e)))))
         {:refill (fn [fills] (fill-stream s fills seed st))})))))

(defn- fill-stream
  "Raw events with their holes filled. Each cell of the stream can be filled again from there on with other values
   (its :refill), every other key going on as it was."
  ([raw fills seed] (fill-stream raw fills seed {:n 0 :beat 0}))
  ([raw fills seed st]
   (let [seen (volatile! {})]
     (fill-cells raw (fn [x k] (let [c [k x]] (if (contains? @seen c) (get @seen c) (let [v (fill x fills k)] (vswap! seen assoc c v) v)))) seed st))))

;; ───────── events ─────────

(defn dur-of "The length of an event in beats (:dur, 1 if it has none)." [e]
  (let [d (:dur e)] (if (and (number? d) (>= d 0) (js/isFinite d)) d 1)))

(defn sustain
  "How long the notes of an event sound, in beats: :sustain, or :dur × :legato (0.8)."
  [e]
  (let [s (:sustain e) l (:legato e)]
    (if (and (number? s) (pos? s)) s (* (dur-of e) (if (number? l) l 0.8)))))

(defn- timed
  "The events, each map with its #pat/hold keys filled in for the beat it starts on."
  [rows holds]
  (if (empty? holds)
    rows
    (letfn [(step [rows beat]
              (lazy-seq
               (when-let [e (first rows)]
                 (let [e (reduce (fn [e [k {:keys [beats values]}]]
                                   (assoc e k (nth values (mod (js/Math.floor (/ (+ beat 1e-9) beats)) (count values)))))
                                 e holds)]
                   (cons e (step (rest rows) (+ beat (dur-of e))))))))]
      (step rows 0))))

(defn pbind-events
  "The events of the pbind map m: a lazy seq of maps. opts {:seed :repeat} (repeat a number or :inf). As
   in Overtone, a pattern with an endless key is endless; otherwise it has `repeat` passes of as many events as
   its longest sequence. A new pass starts no key again: each one goes on from where it was. With holes in it, its
   events are raw (fill-stream fills them), and in: what the holes hold now says how long its pass is."
  [m {:keys [seed repeat in]}]
  (let [tree (tree-rows (:tree m))
        m (dissoc m :tree)
        ;; the keys with a hole; when :dur is one, a #pat/hold follows beats that are not known yet
        live (let [ks (filter (fn [k] (holey? (get m k))) (keys m))]
               (into (set ks) (when (some #{:dur} ks) (filter (fn [k] (= :hold (:pat/gen (get m k)))) (keys m)))))
        live-periods (map (fn [k] (static-period (fill (get m k) in k) k)) live)
        whole-m m
        m (apply dissoc m live)
        ks (sort-by str (keys m))
        holds (keep (fn [k] (let [v (get m k)] (when (and (gen? v) (= :hold (:pat/gen v))) [k (:held (stream-of v {:key k}))]))) ks)
        streamed (remove (set (map first holds)) ks)
        periods (map (fn [k] (static-period (get m k) k)) streamed)
        seqs (concat (remove #{:const :held} (concat periods live-periods)) (when tree [(count tree)]))
        endless? (some nil? seqs)
        n (if (seq seqs) (apply max seqs) 1)
        ss (map (fn [k] (:stream (stream-of (get m k) {:seed seed :key k :pass 0}))) streamed)
        all (cond->> (if (seq ss)
                       (apply map (fn [& vs] (zipmap streamed vs)) ss)
                       ;; (clojure.core's: repeat is the passes here)
                       (clojure.core/repeat {}))
              ;; the tree's notes under every key: what the keys say goes over what the tree says
              tree (map merge (cycle tree))
              (seq live) (map (fn [i e] (reduce (fn [e k] (assoc e k {:pat/live (get whole-m k) :i i :seed seed})) e live)) (iterate inc 0)))
        rows (if (or endless? (= repeat :inf)) all (take (* n (max 1 (or repeat 1))) all))]
    (timed rows holds)))

(defn summary
  "A few words about a pbind map: its keys and how many events a pass has."
  [m]
  (let [m (filled m {})
        tree (tree-rows (:tree m))
        periods (concat (keep (fn [[k v]] (let [p (static-period v k)] (when-not (#{:const :held} p) p))) (dissoc m :tree))
                        (when tree [(count tree)]))
        pass (cond (some nil? periods) "endless"
                   (seq periods) (str (apply max periods) " events a pass")
                   :else "1 event")]
    (str (count m) (if (= 1 (count m)) " key · " " keys · ") pass)))

;; ───────── pattern values: what travels along a line ─────────

(defn pattern
  "A pattern value: make gives a new stream (a lazy seq of event maps) each time; key tells whether two
   patterns are the same (the same source and seed)."
  [make key info]
  {:kairotic/pattern true :key key :make make :summary info})

(defn pattern? [x] (and (map? x) (true? (:kairotic/pattern x))))

(defn events "A new stream of the pattern p." [p] ((:make p)))

(defn live-pattern
  "A pattern with holes: key is the pattern's without them, in what they hold now."
  [make key in info]
  (assoc (pattern make (conj key in) info) :live key :in in))

(defn refill
  "The rest of a stream of the pattern old, going on with what the holes of p hold; nil when p is not the same pattern
   with other values in its holes, or the stream has ended."
  [old p stream]
  (when (and (:live p) (= (:live p) (:live old)))
    (when-let [f (:refill (meta (seq stream)))] (f (:in p)))))

(defn hole-message
  "What a message to a box with holes names says: [hole value], [hole] (back to what is written), or nil when it is not
   for one. names in order, from inlet 1; on the left, the name goes first: [:pitches [60 64]]."
  [names inlet v]
  (cond (and (number? inlet) (pos? inlet)) (when-let [nm (nth names (dec inlet) nil)]
                                             (cond (= v :clear) [nm] (= v :bang) nil :else [nm v]))
        (and (vector? v) (<= 1 (count v) 2) (some #{(first v)} names)) v
        :else nil))

(defn pbind-pattern
  "The pattern of a pbind map. opts {:seed n :repeat n|:inf :in {hole value}}."
  [m opts]
  (let [opts {:seed (or (:seed opts) 0) :repeat (or (:repeat opts) 1) :in (or (:in opts) {})}
        key [:pbind m (:seed opts) (:repeat opts)]]
    (if (some holey? (vals (dissoc m :tree)))
      (live-pattern (fn [] (fill-stream (pbind-events m opts) (:in opts) (:seed opts))) key (:in opts) (summary m))
      (pattern (fn [] (pbind-events m opts)) key (summary m)))))

;; ───────── patterns as code ─────────
;; The source of a `pattern` box is a Clojure expression evaluated inside
;;   (fn [{:keys [rand rand-int rand-nth shuffle pbind pseq pwhite …]}] …)
;; so its randomness is seeded, and the pattern functions are at hand (no other name of clojure.core is
;; replaced: macros such as `for` expand into them). It returns a sequence of event
;; maps (nested sequences are flattened, as phrases) or one map, which is read as a pbind. The passes of the
;; box (pattern 7 4, pattern 7 loop) go to its (pbind m); code that uses none, or that counts them itself
;; ((pbind m 1)), is evaluated again for each pass, its randomness going on.

(defn code-env
  "The names a pattern's code sees, with their randomness from r. A (pbind m), which takes the passes of the box
   (rep), sets the volatile taken. in: what its holes hold now. A generator given a hole is one more value for a pbind
   (or an event), as in #pat/…: what it draws from is not known until it plays."
  [r seed rep taken in]
  (let [or-gen (fn [g f] (fn [& xs] (if (some holey? (map (fn [x] (if (sequential? x) (vec (take 64 x)) x)) xs))
                                      (gen g (if (#{:choose :shuffle :seq} g) (let [x (first xs)] (if (gen? x) x (vec x))) (vec xs)))
                                      (apply f xs))))
        pb (fn ([m] (vreset! taken true) (pbind-events m {:seed seed :repeat rep :in in})) ([m n] (pbind-events m {:seed seed :in in :repeat (if (or (= n :inf) (= n js/Infinity)) :inf n)})))]
    {:rand (fn ([] (r)) ([n] (* n (r))))
     :rand-int (fn [n] (js/Math.floor (* n (r))))
     :rand-nth (fn [xs] (pick r (vec xs)))
     :shuffle (fn [xs] (shuffled r (vec xs)))
     :pbind pb
     :in (fn [nm value] (let [g (gen :in [nm value])] (if-let [p (gen-problem g)] (throw (js/Error. (str/replace p "#pat/in" "in"))) g)))
     :pseq (or-gen :seq (fn ([xs] (seq xs)) ([xs n] (if (or (= n :inf) (= n js/Infinity)) (cycle xs) (take (* n (count xs)) (cycle xs))))))
     :pwhite (or-gen :white (fn ([lo hi] (repeatedly (fn [] (rand-in r lo hi)))) ([lo hi n] (take n (repeatedly (fn [] (rand-in r lo hi)))))))
     :pchoose (or-gen :choose (fn [xs] (let [v (vec xs)] (repeatedly (fn [] (pick r v))))))
     :pshuffle (or-gen :shuffle (fn [xs] (let [v (vec xs)] ((fn pass [] (lazy-seq (concat (shuffled r v) (pass))))))))
     :pseries (or-gen :series (fn ([x step] (iterate (fn [x] (+ x step)) x)) ([x step n] (take n (iterate (fn [x] (+ x step)) x)))))
     :pwalk (or-gen :walk (fn [x0 step lo hi] (:stream (stream-of (gen :walk [x0 step lo hi]) {:seed [seed (r)]}))))
     ;; the notes of a tree as events (#450): (ptree t), (ptree t [0]) some of its voices
     :ptree (fn ([t] (tree-events t nil)) ([t voices] (tree-events t voices)))}))

(def code-names (sort (map name (keys (code-env (constantly 0) 0 1 (volatile! false) {})))))

(defn flat-events
  "The event maps of what a pattern's code returned: a map is one pbind, a sequence is flattened."
  ([x seed rep] (flat-events x seed rep {}))
  ([x seed rep in]
  (letfn [(fl [x] (cond (map? x) [x] (sequential? x) (mapcat fl x) :else []))]
    (if (map? x)
      (pbind-events x {:seed seed :repeat rep :in in})
      (fl x)))))

(defn code-events
  "The events of a compiled `pattern` source f, all its passes: a map or a (pbind m) makes them itself; anything
   else is evaluated again for each one, until a pass gives nothing. With holes in it (in: what they hold), raw."
  [f seed rep in]
  (let [taken (volatile! false)
        env (code-env (rng [seed :code]) seed rep taken in)
        go (fn go [n]                    ; n passes left
             (lazy-seq
              (let [x (f env) evs (flat-events x seed rep in)]
                (concat evs
                        (lazy-seq        ; only once this pass has ended: a lazy pbind has been called by then
                         (when-not (or (map? x) @taken (empty? evs) (<= n 1)) (go (dec n))))))))]
    (go (if (= rep :inf) js/Infinity rep))))

(defn code-pattern
  "The pattern of a compiled `pattern` source f. opts {:seed :repeat :source :in {hole value}}."
  [f opts]
  (let [seed (or (:seed opts) 0) rep (or (:repeat opts) 1) in (or (:in opts) {}) key [:code (:source opts) seed rep]]
    (if (seq (hole-names "pattern" (:source opts)))
      (live-pattern (fn [] (fill-stream (code-events f seed rep in) in seed)) key in "code")
      (pattern (fn [] (code-events f seed rep in)) key "code"))))

;; ───────── pitch: what an event plays ─────────

(def scales
  {:major [0 2 4 5 7 9 11] :ionian [0 2 4 5 7 9 11] :minor [0 2 3 5 7 8 10] :aeolian [0 2 3 5 7 8 10]
   :dorian [0 2 3 5 7 9 10] :phrygian [0 1 3 5 7 8 10] :lydian [0 2 4 6 7 9 11] :mixolydian [0 2 4 5 7 9 10]
   :locrian [0 1 3 5 6 8 10] :harmonic-minor [0 2 3 5 7 8 11] :melodic-minor [0 2 3 5 7 9 11]
   :pentatonic [0 2 4 7 9] :major-pentatonic [0 2 4 7 9] :minor-pentatonic [0 3 5 7 10] :blues [0 3 5 6 7 10]
   :whole-tone [0 2 4 6 8 10] :chromatic (vec (range 12)) :octatonic [0 2 3 5 6 8 9 11]})

(def rest-words #{:rest :_ :- :r "rest" "_" "-" "r"})

(defn rest?
  "Is the event a silence? {:type :rest}, :rest true, :pulse 0 (a rhythm's pulse without an onset), or :rest
   (:_ :- :r) or nil as its note, degree or freq."
  [e]
  (boolean (or (= :rest (:type e)) (true? (:rest e)) (= 0 (:pulse e))
               (some (fn [k] (and (contains? e k) (let [v (get e k)] (or (nil? v) (contains? rest-words v)))))
                     [:note :midinote :degree :freq]))))

(defn pitch-class
  "A pitch class: a number, or a name (:c :eb :f# \"Bb\") → 0…11 (nil if it is not one)."
  [x]
  (cond (number? x) x
        (or (keyword? x) (string? x) (symbol? x))
        (let [m (re-matches #"(?i)([a-g])(#|s|b)?" (if (symbol? x) (str x) (name x)))]
          (when m (+ (get sc/pcs (str/lower-case (nth m 1))) (case (nth m 2) "#" 1 "s" 1 "S" 1 "b" -1 "B" -1 0))))
        :else nil))

(defn scale-of [x]
  (cond (and (sequential? x) (seq x) (every? number? x)) (vec x)
        (or (keyword? x) (string? x) (symbol? x)) (get scales (keyword (if (keyword? x) (name x) (str x))) (:major scales))
        :else (:major scales)))

(defn degree->midi
  "A scale degree (0 = the root; fractional degrees glide between steps) as a MIDI pitch, as in
   SuperCollider's default event: :scale (a name or semitones), :root (a pitch class), :octave (5 → c4)."
  [d {:keys [scale root octave]}]
  (let [sc (scale-of scale) n (count sc)
        f (js/Math.floor d) frac (- d f)
        o (js/Math.floor (/ f n)) i (mod f n)
        s (+ (nth sc i) (* 12 o))
        s2 (if (pos? frac) (+ (if (< (inc i) n) (nth sc (inc i)) (+ 12 (first sc))) (* 12 o)) s)]
    (+ (* 12 (if (number? octave) octave 5)) (or (pitch-class root) 0) s (* frac (- s2 s)))))

(defn- as-vec [x] (if (sequential? x) (vec x) [x]))

(defn note->midi
  "A note as a MIDI pitch: a number, \"c4\" or :c4, or a name without octave (:c) in :octave."
  [x octave]
  (or (sc/pitch x)
      (when-let [pc (and (not (number? x)) (pitch-class x))] (+ (* 12 (if (number? octave) octave 5)) pc))))

(defn midis
  "The MIDI pitches an event plays (a vector, fractional for microtones), [] for a rest, nil when it says
   nothing about pitch. :freq is in Hz, so it gives nil here (see hz)."
  [e]
  (let [tr (if (number? (:transpose e)) (:transpose e) 0)]
    (cond (rest? e) []
          (some? (:freq e)) nil
          (some? (or (:midinote e) (:note e)))
          (vec (keep (fn [x] (some-> (note->midi x (:octave e)) (+ tr))) (as-vec (or (:midinote e) (:note e)))))
          (some? (:degree e))
          (mapv (fn [d] (+ tr (degree->midi d e))) (filter number? (as-vec (:degree e))))
          :else nil)))

(defn hz
  "The frequencies an event plays, in Hz: [] for a rest, nil when it has no pitch."
  [e]
  (cond (rest? e) []
        (some? (:freq e)) (vec (filter number? (as-vec (:freq e))))
        :else (some->> (midis e) (mapv (fn [m] (cv/round-to (cv/midi->hz m) 3))))))

;; ───────── render: a stretch of a pattern as a musical tree (discussion #93) ─────────
;; What a player at a position would play, worked out at once. A time map says which moment of the pattern
;; (y, its beats) is at each moment of the result (x, beats): the diagonal from `from` to `to` by default,
;; or the strokes of a canvas — a steeper line is faster, a flatter one slower, a line going down plays
;; backwards (each note from its end), a flat stretch holds the note it is in, a vertical step is a cut,
;; and several strokes are several layers of the same pattern (a canon, a canon by augmentation).
;; Every event is a span, [onset, onset + sustain): it sounds while the map's y is inside it, so a note of
;; the result lasts from where the map enters its span to where it leaves it. The result is a tree, so a
;; canvas hz shows it live, keep! writes it with its recipe, and a score quantizes it.

(def render-max 4096)

(defn- spans-of
  "The events of pattern p whose spans may meet [lo, hi]: [{:on :end :e :hz [..]} …] (rests left out)."
  [p lo hi]
  (loop [s (events p) on 0 acc [] n 0]
    (let [e (first s)]
      (if (or (nil? e) (> on (+ hi 1e-9)) (>= n 100000) (>= (count acc) render-max))
        acc
        (let [d (dur-of e) hz (hz e)
              acc (if (or (rest? e) (empty? hz) (< (+ on (max 0 (sustain e))) (- lo 1e-9)))
                    acc
                    (conj acc {:on on :end (+ on (max 0 (sustain e))) :e e :hz hz}))]
          (recur (rest s) (+ on d) acc (inc n)))))))

(defn- map-notes
  "The notes one time map makes: [[x0 x1 span back?] …] for the polyline pts ([[x y] …], in drawn order)."
  [pts spans]
  (let [eps 1e-9
        inside? (fn [sp y] (and (<= (:on sp) (+ y eps)) (< y (- (:end sp) eps))))
        instant? (fn [sp] (<= (- (:end sp) (:on sp)) eps))
        idx (vec spans)
        close (fn [[active out] i x] (if-let [[x0 back] (get active i)] [(dissoc active i) (conj out [x0 x (idx i) back])] [active out]))
        [x0 y0] (first pts)
        start [(into {} (for [i (range (count idx)) :when (inside? (idx i) y0)] [i [x0 false]])) []]]
    (loop [st start [[xa ya] & more :as ps] pts]
      (if (empty? more)
        ;; the end of the map: what still sounds ends there
        (let [[active out] st] (into out (for [[i [x0 back]] active] [x0 xa (idx i) back])))
        (let [[xb yb] (first more)
              st (cond
                   ;; a vertical step (or one back in x): a cut, as a seek — what still contains yb goes on
                   (<= xb (+ xa eps))
                   (let [[active out] (reduce (fn [st i] (if (inside? (idx i) yb) st (close st i xa))) st (keys (first st)))]
                     [(into active (for [i (range (count idx)) :when (and (inside? (idx i) yb) (not (contains? active i)))] [i [xb false]])) out])
                   ;; flat: what sounds is held
                   (< (js/Math.abs (- yb ya)) eps) st
                   :else
                   (let [up? (> yb ya)
                         x-at (fn [y] (+ xa (* (- xb xa) (/ (- y ya) (- yb ya)))))
                         lo (min ya yb) hi (max ya yb)]
                     (reduce
                      (fn [[active out :as st] i]
                        (let [sp (idx i) a (:on sp) b (:end sp)]
                          (cond
                            (or (> a (+ hi eps)) (< b (- lo eps))) st
                            ;; no length: it sounds where it is crossed, either way
                            (instant? sp)
                            (if (if up? (and (> a (+ ya eps)) (<= a (+ yb eps))) (and (< a (- ya eps)) (>= a (- yb eps))))
                              [active (conj out [(x-at a) (x-at a) sp (not up?)])]
                              st)
                            :else
                            (let [in0 (contains? active i) in1 (inside? sp yb)
                                  [enter leave] (if up? [a b] [b a])]
                              (cond
                                (and in0 in1) st
                                in0 (close st i (x-at leave))
                                in1 [(assoc active i [(x-at enter) (not up?)]) out]
                                ;; passed over entirely within the step
                                (if up? (and (< ya (- a eps)) (>= yb (- b eps))) (and (>= ya (- b eps)) (< yb (+ a eps))))
                                [active (conj out [(x-at enter) (x-at leave) sp (not up?)])]
                                :else st)))))
                      st (range (count idx)))))]
          (recur st more))))))

(def render-skip #{:degree :note :midinote :freq :dur :legato :sustain :octave :root :scale :transpose :type :amp :gain :pan})

(defn- look-of
  "How a note of event e is drawn: :amp as weight, :pan as a gradient, and the keys named in opts
   (:tex k, :tone k) as a texture and a colour, one for each value met (in order)."
  [e {:keys [tex tone]} seen]
  (let [a (or (:amp e) (:gain e))
        pick (fn [k choices] (when-let [v (and k (contains? e k) (get e k))]
                               (let [vs (get @seen k [])
                                     vs (if (some #{v} vs) vs (conj vs v))]
                                 (swap! seen assoc k vs)
                                 (nth choices (mod (first (keep-indexed (fn [i x] (when (= x v) i)) vs)) (count choices))))))]
    (cv/sane-look (cond-> {}
                    (number? a) (assoc :w (+ 0.4 (* 2.4 (max 0 (min 1 a)))))
                    (number? (:pan e)) (assoc :pan (:pan e))
                    tex (assoc :tex (pick tex [nil :dash :dot]))
                    tone (assoc :tone (pick tone [nil :kairos :ink :soft]))))))

(defn render-tree
  "A stretch of pattern p as a musical tree [:par [:note {:at x :dur d :hz h} …]]. opts: :from :to (beats,
   the identity map when there are no :maps), :maps (time maps: [[[x y] …] …]), :tex and :tone (the keys
   drawn as texture and colour). Each note keeps the event's other keys under :ev, :back true when it was
   entered from its end, and a :look for the canvas hz."
  [p {:keys [from to maps] :as opts}]
  (let [maps (if (seq maps) maps [[[(or from 0) (or from 0)] [(or to 16) (or to 16)]]])
        ys (map second (apply concat maps))
        spans (spans-of p (apply min ys) (apply max ys))
        seen (atom {})
        notes (for [[mi pts] (map-indexed vector maps)
                    :when (>= (count pts) 2)
                    [x0 x1 sp back] (map-notes pts spans)
                    ;; a span entered and left at the same x (a cut right at its edge) is not a note
                    :when (or (> (- x1 x0) 1e-6) (<= (- (:end sp) (:on sp)) 1e-9))
                    hz (:hz sp)
                    :let [e (:e sp) ev (apply dissoc e render-skip) look (look-of e opts seen)]]
                [x0 [:note (cond-> {:at (cv/round-to x0 4) :dur (cv/round-to (max 0.02 (- x1 x0)) 4) :hz hz}
                             back (assoc :back true)
                             (> (count maps) 1) (assoc :layer (inc mi))
                             look (assoc :look look)
                             (seq ev) (assoc :ev ev))]])]
    (into [:par {:render true}] (map second (sort-by first notes)))))

;; ───────── writing a pbind back as text ─────────

(defn write
  "A value of a pbind as EDN text, generators as #pat/…."
  [x]
  (cond (gen? x) (str "#pat/" (name (:pat/gen x)) " " (write (:pat/args x)))
        (map? x) (str "{" (str/join ", " (map (fn [[k v]] (str (write k) " " (write v))) x)) "}")
        (vector? x) (str "[" (str/join " " (map write x)) "]")
        (seq? x) (str "[" (str/join " " (map write (take max-period x))) "]")
        :else (pr-str x)))

(defn spec->source
  "A pbind map as the text of its box, one key per line."
  [m]
  (str "{" (str/join "\n " (map (fn [[k v]] (str (write k) " " (write v))) m)) "}"))

;; ───────── the languages of the two code boxes ─────────

(code/register-language! "pbind"
  (fn [source]
    (js/Promise.
     (fn [res rej]
       (try
         (let [m (read-spec source) ps (problems m)]
           (if (seq ps)
             (rej (js/Error. (first ps)))
             (res {:value m :info {:summary (summary m)}})))
         (catch :default e (rej e)))))))

(code/register-language! "pattern"
  (fn [source]
    (js/Promise.
     (fn [res rej]
       (if-not (code/allowed? source)
         (rej (js/Error. "not run: this work is shared; (trust-scripts true) to evaluate its patterns"))
         (try
           (let [f (js/scittle.core.eval_string (str "(fn [{:keys [" (str/join " " code-names) "]}]\n(do " source "\n))"))
                 ;; tried once, so a mistake is told now and not when it plays
                 first-events (take 2 (flat-events (f (code-env (rng 0) 0 1 (volatile! false) {})) 0 1))]
             (cond (not (fn? f)) (rej (js/Error. "a pattern is an expression"))
                   (empty? first-events) (rej (js/Error. "it gives no events: return event maps ({:degree 0 :dur 1}), a sequence of them, or a map to read as a pbind"))
                   :else (res {:value f :info {:summary (str "pattern · " (str/join " " (map name (sort (keys (first first-events))))))}})))
           (catch :default e (rej e))))))))
