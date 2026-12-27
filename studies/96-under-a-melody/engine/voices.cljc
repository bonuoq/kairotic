;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 96 · voices: a way under its melody, to be heard (discussions #731, #353). The steps below the way,
;; which never change it, by Study 95's sound (its basses, its voicings, its motion):
;;
;;   chorale      the melody is the soprano, and three voices go with it, moving least
;;   accompanied  the melody is free, and four voices of its own go under it, as a keyboard would play
;;
;; Study 94's fillings are not used: they write in one key, or with a figure a chord, and a chord read again by an
;; enharmony is in two keys at once.

(ns voices
  (:require ["../../95-modulation/kairotic/ways.mjs" :as w]
            ["../../95-modulation/kairotic/sound.mjs" :as s]
            ["../../89-elaboration/kairotic/tonal.mjs" :as t]))

(defn bass-trace
  "The bass of a way as entries of a trace, by Study 95's; pins {chord number \"root\" | \"six\"}."
  [BH chords pins]
  (filterv (fn [e] (not (== (:id (:place e)) "cadence"))) (s/bass_trace BH (mapv :place chords) pins)))

(defn spans
  "What sounds, one after another: Study 95's sonorities, each with the slots it takes: [{… :slot :len :top :leaves}]. top
   is the melody's note where it starts, leaves the last one over it. A V with its 6/4 gives its first slot to the 6/4. A chord
   that has its own :bass, a tone, keeps it, one that has a :spare tone may be set without it, and one with :resolves says itself where its
   tones go (Study 95's sound, resolves)."
  [chords ss BH pins]
  (let [places (mapv :place chords) sixes (set (keep (fn [[i c]] (when (:six-four (:place c)) i)) (map-indexed vector chords)))]
    (mapv (fn [x]
            (let [c (nth chords (:chord-number x)) two? (contains? sixes (:chord-number x))
                  [from len] (cond (:six-four x) [(:slot c) 1] two? [(inc (:slot c)) (dec (:len c))] :else [(:slot c) (:len c)])]
              (assoc x :basses (if (some? (:bass c)) [(:bass c)] (:basses x)) :spare (:spare c) :resolves (or (:resolves c) (:resolves x)) :slot from :len len :top (:midi (nth ss from)) :leaves (:midi (nth ss (dec (+ from len)))))))
          (s/sonorities places (bass-trace BH chords pins) sixes))))

(defn- split
  "The spans of a chorale: a chord that is held is set again where the melody goes to another of its notes, over the same
   bass. pass: the slots whose note only passes. A chord written twice is by then in its new key."
  [xs ss pass]
  (vec (mapcat
        (fn [x]
          (let [own (fn [m] (some? (first (filterv #(== (t/fifths_pc %) (mod m 12)) (:tones x)))))
                cuts (filterv (fn [k] (let [a (:midi (nth ss (dec k))) m (:midi (nth ss k))] (and (not (== a m)) (own m) (not (nth pass k)))))
                              (range (inc (:slot x)) (+ (:slot x) (:len x))))
                starts (vec (concat [(:slot x)] cuts)) n (count starts)]
            (mapv (fn [k]
                    (let [from (nth starts k) to (if (< (inc k) n) (nth starts (inc k)) (+ (:slot x) (:len x)))
                          y (assoc x :slot from :len (- to from) :top (:midi (nth ss from)) :leaves (:midi (nth ss (dec to))) :within (> k 0))
                          y (if (and (> k 0) (:again x)) (assoc y :tones (:again x) :again nil) y)]
                      ;; (what must resolve does so out of the chord, not inside it)
                      (if (< (inc k) n) (assoc y :resolves nil) y)))
                  (range n))))
        xs)))

(defn- left "How a span is left: its soprano is by then the melody's last note over it." [x v]
  (let [so (nth v 0)] (if (== (:top x) (:leaves x)) v (.concat [[(:leaves x) (nth so 1) (nth so 2 nil)]] (.slice v 1)))))

(defn singable
  "Which basses the voices can go with, a chord and the next at a time, and nothing of what comes before or after: (may k i j) says if
   chord k with its tone i in the bass can be sung, and go on to the next one with its tone j. chords as spans has them, each with its
   :bass still to be chosen: tone i of a chord c is (with c i). hear: set-chorale's; a move it charges for by limit or more is not taken."
  [BH chords ss pass with hear limit]
  (let [n (count chords) xs-of (fn [f] (split (spans (vec (map-indexed f chords)) ss BH (into {} (map (fn [i] [(str (inc i)) "root"]) (range n)))) ss pass))
        every-bass (mapv (fn [i] (xs-of (fn [_ c] (with c (min i (dec (count (:tones c)))))))) (range 4))
        xs (nth every-bass 0) seen (js/Map.)
        once (fn [k f] (if (.has seen k) (.get seen k) (let [r (f)] (.set seen k r) r)))
        cost (fn [x a b] (if hear (hear x a b) 0))
        layer (fn [at i] (once (str "v" at ":" i) (fn [] (let [x (nth (nth every-bass i) at)] (s/voicings (assoc x :soprano (:top x)))))))
        ;; from span at, with tone i, to the next, with tone j
        goes (fn [at i j] (let [a (nth (nth every-bass i) at) b (nth (nth every-bass j) (inc at)) within (:within b)]
                           (js/Boolean (some (fn [v] (let [u (left a v)]
                                                       (some (fn [y] (and (or (not within) (== (nth (nth y 3) 0) (nth (nth u 3) 0)))
                                                                          (< (s/move_cost u y nil (:resolves a) true) js/Infinity) (< (cost b u y) limit))) (layer (inc at) j)))) (layer at i)))))
        first-of (fn [k] (.findIndex xs (fn [x] (== (:chord-number x) k)))) last-of (fn [k] (.findLastIndex xs (fn [x] (== (:chord-number x) k))))]
    (fn [k i j]
      (and (once (str "in" k ":" i) (fn [] (every? (fn [at] (goes at i i)) (range (first-of k) (last-of k)))))
           (once (str k ":" i ":" j) (fn [] (goes (last-of k) i j)))))))

(defn- set-chorale
  "The voices that move least with the melody on top, a span at a time; nil when none fit. hear, when given, is what
   another line that sounds with them has to say of each move (Study 97): (hear span before now), a cost, before nil at the start."
  [xs hear]
  (let [layers (mapv (fn [x] (s/voicings (assoc x :soprano (:top x)))) xs)]
    (when (every? #(> (count %) 0) layers)
      (loop [k 1 costs (mapv (fn [v] (+ (if hear (hear (nth xs 0) nil v) 0) (reduce + 0 (map (fn [i m] (* 0.5 (js/Math.abs (- (nth (nth v i) 0) m)))) [1 2 3] [64 57 48])))) (nth layers 0)) backs []]
        (if (< k (count xs))
          (let [ls (mapv #(left (nth xs (dec k)) %) (nth layers (dec k))) before (nth xs (dec k)) within (:within (nth xs k)) back [] now []]
            (doseq [y (nth layers k)]
              (loop [i 0 b js/Infinity from -1]
                (if (< i (count ls))
                  (if (and (< (nth costs i) b) (or (not within) (== (nth (nth y 3) 0) (nth (nth (nth ls i) 3) 0))))
                    ;; (the melody is given: its own steps are not judged, only its parallels)
                    (let [c (+ (nth costs i) (s/move_cost (nth ls i) y nil (:resolves before) true) (if hear (hear (nth xs k) (nth ls i) y) 0))] (if (< c b) (recur (inc i) c i) (recur (inc i) b from)))
                    (recur (inc i) b from))
                  (do (.push now b) (.push back from)))))
            (recur (inc k) now (conj backs back)))
          (let [m (reduce min js/Infinity costs)]
            (when (< m js/Infinity)
              (loop [k (dec (count layers)) i (.indexOf costs m) out []]
                (.unshift out (nth (nth layers k) i))
                (if (== k 0) out (recur (dec k) (nth (nth backs (dec k)) i) out))))))))))

(defn- turned
  "Other basses than the habit's, the likeliest first: one chord turned over, then two; never one the musician fixed."
  [trace pins]
  (let [free (filterv some? (mapv (fn [e] (let [id (:id (:place e)) alts (:alternatives e)]
                                            (when (and (== (count alts) 2) (not (aget pins id)))
                                              (let [odds (fn [o] (inc (:odds (nth (:claims (.find alts (fn [a] (== (== (:id a) (:chosen e)) o)))) 0))))
                                                    other (:id (.find alts (fn [a] (not (== (:id a) (:chosen e))))))]
                                                {:id id :to other :loss (js/Math.log2 (/ (odds true) (odds false)))}))))
                                  trace))
        ones (mapv (fn [a] {:loss (:loss a) :turn [a]}) free)
        twos (vec (for [a free b free :when (< (js/Number (:id a)) (js/Number (:id b)))] {:loss (+ (:loss a) (:loss b)) :turn [a b]}))]
    (vec (concat (sort-by :loss ones) (sort-by :loss twos)))))

(defn chorale
  "A way as a chorale: {:spans :voices :bass (the pins its bass was made with) :turned [chord ids]}. The bass is the
   habit's; where no voices fit over it, the likeliest one that takes them, with one chord or two turned over, and :turned
   says which. :voices is nil when none does. hear: another line's say (set-chorale's)."
  [BH chords ss pass pins hear]
  (let [pins (or pins {}) make (fn [p] (let [xs (split (spans chords ss BH p) ss pass)] {:spans xs :voices (set-chorale xs hear) :bass p :turned []}))
        first-try (make pins)]
    (if (:voices first-try)
      first-try
      (loop [os (turned (bass-trace BH chords pins) pins) i 0]
        (if (< i (count os))
          (let [o (:turn (nth os i)) r (make (reduce (fn [p a] (assoc p (:id a) (:to a))) pins o))]
            (if (:voices r) (assoc r :turned (mapv :id o)) (recur os (inc i))))
          first-try)))))

(defn accompanied "Four voices of their own under a melody that is free: the same, with the melody left out of them." [BH chords ss pins]
  (let [xs (spans chords ss BH pins)] {:spans xs :voices (s/voices xs nil) :bass (or pins {}) :turned []}))
