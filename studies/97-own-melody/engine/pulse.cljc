;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 97 · pulse: in how many a beat is divided, and the patterns that a voice can have in it, as data (discussions #342, #353).
;; Time is in eighths of a binary beat, 2 a beat whatever its division, as in line.cljc.
;;
;;   a division   3, 4 or 6: a beat of triplets, of sixteenths or of sextuplets. The motives, the chords and the bass of each beat are the same in all
;;   a pattern    one beat of a voice, a letter a part: x where a note begins, - where it goes on: "x-xx". With - first, the voice holds what it had, or rests
;;   its weight   how often it comes beside the others: {"x-x" 3 "xxx" 1}
;;
;; Only the patterns in four are counted in Bach (motive.cljc). Those in three and in six, and how often each comes, are a proposal: to be changed by ear.

(ns pulse)

(def BEAT 2)
(def usual "The patterns of each division: how often each comes, by manner. In four, motive.cljc has its own, counted."
  {:3 {:varied {:x-x 0.34 :xxx 0.36 :-xx 0.18 :xx- 0.12} :airy {:x-x 0.6 :xxx 0.15 :-xx 0.15 :xx- 0.1} :running {:xxx 1}}
   :6 {:varied {:x-x-x- 0.24 :x--x-- 0.12 :x-xxxx 0.12 :x-x-xx 0.14 :x--xx- 0.1 :xxxxxx 0.16 :-xxxxx 0.12} :airy {:x--x-- 0.35 :x-x-x- 0.35 :x--xx- 0.3} :running {:xxxxxx 1}}})
(def four [:xxxx :x-x- :x-xx :xxx- :x--x :-xxx])
(def forms "What a voice that is late does with its beat (nuance.cljc), in three and in six: a proposal too, after what is counted in four."
  {:3 {:suspension {:-x- 0.5 :--x 0.2 :-xx 0.3} :seventh {:--- 0.12 :-x- 0.24 :--x 0.2 :-xx 0.44}}
   :6 {:suspension {:---x-- 0.46 :--x-x- 0.24 :---xxx 0.3} :seventh {:------ 0.12 :---x-- 0.3 :--x-x- 0.24 :---xxx 0.34}}})

;; every time a note begins or ends at is a twelfth of an eighth, always the same number, so that two can be compared
(defn snap [x] (/ (js/Math.round (* 12 x)) 12))
(defn ends "Where a note ends." [n] (snap (+ (:at n) (:len n))))
(defn per "In how many a result's beats are divided." [r] (or (:per r) 4))
(defn unit "A part of the beat." [r] (/ BEAT (per r)))
(defn part "The time i parts after another." [r from i] (snap (+ from (/ (* BEAT i) (per r)))))
(defn lens "How many parts each note of a pattern lasts, what is held before the first one too: \"x-xx\" [2 1 1], \"--x-\" [2 2]." [pattern]
  (reduce (fn [out c] (if (or (== c "x") (== (count out) 0)) (conj out 1) (conj (.slice out 0 -1) (inc (.at out -1))))) [] (.split pattern "")))
(defn late? "Does the voice begin after the beat?" [pattern] (.startsWith pattern "-"))
(defn ids "Every pattern a result can use, those written by hand too." [r]
  (let [own (or (:patterns r) []) n (per r)] (vec (js/Set. (.concat (if (== n 4) four (js/Object.keys (get (get usual n) :varied))) own)))))

(defn onto
  "A result with its beats divided in n, before anything moves in them. Where the beat has three, a melody's two eighths, or the bass's, are a long and a short. own: patterns
   written by hand that may be asked for, {pattern weight}."
  [r n own]
  (let [bend (fn [t] (let [b (* BEAT (js/Math.floor (/ t BEAT)))] (if (== (- t b) 1) (snap (+ b (/ 4 3))) t)))]
    (assoc r :per n :patterns (js/Object.keys (or own {}))
           :lines (if (== n 3) (mapv (fn [line] (mapv (fn [x] (let [a (bend (:at x))] (assoc x :at a :len (snap (- (bend (ends x)) a))))) line)) (:lines r)) (:lines r)))))

(defn read-patterns
  "Patterns written by hand, each with its weight or 1: \"x-x 3, xxx\" {:patterns {pattern weight} :wrong [what can not be read, and why]}."
  [text n]
  (let [out {} wrong []]
    (doseq [piece (filterv (fn [s] (not (== s ""))) (mapv (fn [s] (.trim s)) (.split text (js/RegExp. "[,;\\n]"))))]
      (let [[p w more] (.split piece (js/RegExp. "\\s+")) weight (if (nil? w) 1 (js/Number (.replace w "%" ""))) bad (fn [why] (.push wrong {:text piece :why why}))]
        (cond (or more (not (.test (js/RegExp. "^[x-]+$") p))) (bad "write x where a note begins and - where it goes on, then its weight")
              (not (== (count p) n)) (bad (str "it has " (count p) " parts, and the beat " n))
              (not (.includes p "x")) (bad "no note begins")
              (< (count (lens p)) 2) (bad "one note alone does not move")
              (not (and (js/Number.isFinite weight) (>= weight 0))) (bad "its weight is a number")
              (> weight 0) (aset out p (+ (or (aget out p) 0) weight)))))
    {:patterns out :wrong wrong}))
(defn written "Patterns as they are written by hand." [patterns] (.join (mapv (fn [[p w]] (str p " " (js/Math.round (* 100 w)))) (sort-by (fn [[p w]] (- w)) (js/Object.entries patterns))) ", "))
(defn shared "The two patterns that fill a beat between them, neither of them alone: [[a b]]." [ps]
  (let [full? (fn [a b] (every? (fn [i] (or (== (.charAt a i) "x") (== (.charAt b i) "x"))) (range (count a))))]
    (vec (mapcat (fn [i] (keep (fn [j] (let [a (nth ps i) b (nth ps j)] (when (and (full? a b) (not (full? a a)) (not (full? b b)) (not (and (late? a) (late? b)))) [a b]))) (range (inc i) (count ps)))) (range (count ps))))))
