;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 97 · passing: a chord that passes inside a beat, made by the figures, the bass and the voices that stay (discussions #342, #353).
;;
;; What stands: the chord and the bass of each beat, which are heard on it. Between one beat and the next the voices may together say another chord, whole:
;; it is not put there by a plan, it is what the figures make, and here it is found, named, and weighed so that it comes about as often as in Bach.
;;
;;   it counts   when the three notes of another triad sound, with its 7th or not, and one of the written chord's three is gone. A note added to
;;               the written chord, its 7th or a neighbour, is not another chord
;;   where       on the half of the beat, or beside it, on its second sixteenth or its last ("quarter")
;;   which       by how far its root is from the written one's: a 4th up (I–IV–I over a bass that stays), a 3rd down (I–vi), a 4th down (I–V), or another
;;
;; Counted in 35 preludes of the Orgelbüchlein (2080 beats, 29 December 2026; README): 24.1 every 100 beats have one.

(ns passing
  (:require ["./bass.mjs" :as b]
            ["./harmony.mjs" :as h]
            ["./pulse.mjs" :as p]))

(def counted "How many every 100 beats have in Bach, by where and which."
  {"half" {"3rd down" 4.0 "4th down" 1.4 "4th up" 3.3 "other" 2.6} "quarter" {"3rd down" 3.4 "4th down" 1.9 "4th up" 3.1 "other" 4.4}})
(def weights "By how much the figures that make each weigh more, or less, than they would: set on 49 chorales so that each comes about as often as in Bach (tools/passing.mjs)."
  {"half" {"3rd down" 1.65 "4th down" 2.4 "4th up" 8 "other" 2} "quarter" {"3rd down" 0.16 "4th down" 6 "4th up" 1.1 "other" 2}})
(def amounts "How they are weighed. \"free\": not at all, those that the figures make by themselves." {:none 1e-9 :free nil :bach 1 :more 3})

(defn- pc [m] (mod m 12))
(defn- bits [pcs] (reduce (fn [a x] (bit-or a (bit-shift-left 1 (mod x 12)))) 0 pcs))
(def ^:private found
  "Every set of notes, as bits, that is a triad or one with its 7th: {:root :kind \"\"|\"m\"|\"°\" :seventh :full (three minor 3rds: any of its notes could be the root)}."
  (let [out {}]
    (doseq [root (range 12) [kind tri] [["" [0 4 7]] ["m" [0 3 7]] ["°" [0 3 6]]] seventh [nil 10 11 9]]
      (when (or (not (== seventh 9)) (== kind "°"))
        (let [k (bits (mapv (fn [x] (+ x root)) (if seventh (conj tri seventh) tri)))]
          (when-not (aget out k) (aset out k {:root root :kind kind :seventh (some? seventh) :full (== seventh 9)})))))
    out))

(defn- midi-at "What a line has at a time, or nil." [line at] (let [n (some (fn [n] (when (and (<= (:at n) at) (> (p/ends n) at)) n)) line)] (when n (:midi n))))
(defn- which [d] (case (mod d 12) 5 "4th up" 7 "4th down" (8 9) "3rd down" "other"))

(defn ground
  "A beat made ready: its chord, and what each of the four voices has on each of its parts, before anything moves. nil where there are no voices or no chord."
  [P r q]
  (let [chord (some (fn [c] (when (== (:id c) (nth (:ids r) q)) c)) (:chords P)) n (p/per r)]
    (when (and chord (:voices (:setting r)))
      (let [tri (mapv (fn [f] (pc (* 7 (+ 84 f)))) (.slice (:tones chord) 0 3)) root (nth tri 0)]
        {:n n :root root :tri (bits tri) :own (bits (concat tri [(+ root 10) (+ root 11)]))
         :voices (mapv (fn [v] (mapv (fn [i] (midi-at (nth (:lines r) v) (p/part r (* 2 q) i))) (range n))) (range 4))}))))
(defn passes
  "The chords that a beat's figure, with the one it has beside it, makes with the voices that are there: [{:part :where :which :root :kind :seventh :bass}]. g: `ground`'s."
  [g f]
  (let [out [] sung (fn [v i] (let [x (cond (== (:voice f) v) f (and (:with f) (== (:voice (:with f)) v)) (:with f) :else nil)]
                                (if (and x (:sounds x)) (aget (:midi (:sounds x)) i) (aget (aget (:voices g) v) i))))]
    (when g
      (loop [i 1]
        (when (< i (:n g))
          (let [low (sung 3 i) all (loop [v 0 a 0] (if (== v 4) a (let [m (sung v i)] (recur (inc v) (if (nil? m) a (bit-or a (bit-shift-left 1 (mod m 12))))))))
                k (aget found all)]
            (when (and k (or (:full k) (not (== (:root k) (:root g)))) (not (== (bit-and all (:tri g)) (:tri g))) (not (== (bit-or all (:own g)) (:own g))))
              (.push out {:part i :where (if (== (* 2 i) (:n g)) "half" "quarter") :which (if (:full k) "other" (which (- (:root k) (:root g)))) :root (:root k) :kind (:kind k) :seventh (:seventh k) :full (:full k) :pcs all :bass (when (some? low) (pc low))})))
          (recur (inc i)))))
    out))
(defn main "The one a beat is known by: on its half, or else the first." [ks] (or (some (fn [k] (when (== (:where k) "half") k)) ks) (nth ks 0 nil)))
(defn weigher
  "What a figure of a beat weighs for the chord that it makes pass: a function of the figure, or nil where nothing is asked."
  [P r q amount own]
  (let [much (get amounts (or amount "free")) W (or own weights) g (when (some? much) (ground P r q))]
    (when g (fn [f] (let [k (main (passes g f))] (cond (nil? k) 1 (< much 1) much :else (* much (get (get W (:where k)) (:which k)))))))))

(def ^:private letters ["C" "D" "E" "F" "G" "A" "B"])
(defn- spelled "The notes that a passing chord has, each as it is written in the beat: {pitch class, its place in fifths}." [r q k f]
  (let [from (* 2 q) out {}]
    (doseq [n (concat (:notes f) (if (:with f) (:notes (:with f)) []) (filterv (fn [n] (and (< (:at n) (+ from 2)) (> (p/ends n) from))) (vec (mapcat identity (:lines r)))))]
      (when (and n (some? (:midi n)) (some? (:fifths n)) (nil? (aget out (pc (:midi n)))) (> (bit-and (:pcs k) (bit-shift-left 1 (pc (:midi n)))) 0)) (aset out (pc (:midi n)) (:fifths n))))
    out))
(defn named
  "A passing chord's name: in the key of the beat with its figures (\"IV⁶₄\") if the key has it, or by its notes (\"A♭m\"). f: the figure that makes it."
  [P r q k f]
  (let [written (spelled r q k f) key (if (:keys P) (nth (:keys P) q) (:key P)) mine (filterv (fn [c] (or (nil? (:of c)) (== (:of c) (:name key)))) (:chords P))
        ;; (a whole diminished 7th is read from its leading note, the one written with the most sharps)
        root (if (:full k) (js/Number (nth (reduce (fn [a b] (if (> (nth b 1) (nth a 1)) b a)) (js/Object.entries written)) 0)) (:root k))
        c (or (some (fn [c] (when (== (bits (:pcs c)) (:pcs k)) c)) mine)
              (some (fn [c] (when (and (== (count (:pcs c)) 3) (== (pc (nth (:pcs c) 0)) root) (== (bit-and (bits (:pcs c)) (:pcs k)) (bits (:pcs c)))) c)) mine))
        third (if (== (:kind k) "") 4 3) fifth (if (== (:kind k) "°") 6 7) place (if (nil? (:bass k)) 0 (let [d (pc (- (:bass k) root))] (cond (== d 0) 0 (== d third) 1 (== d fifth) 2 :else 3)))]
    (if c
      (let [[d of] (.split (h/label (:id c)) "/")] (b/figured (str d (if (and (:seventh k) (not (.endsWith d "7"))) "7" "") (if of (str "/" of) "")) place))
      (let [f (aget written root) n (h/accidental f)] (str (nth letters (h/letter f)) (.repeat (if (< n 0) "♭" "♯") (js/Math.abs n)) (:kind k) (if (:seventh k) "7" ""))))))
(defn told
  "The chords that pass in a result whose voices move (motive.cljc's `filled`): [{:beat :part :at (in quarters) :where :which :name}], at most one a beat."
  [P r]
  (vec (keep (fn [q] (when-let [k (main (passes (ground P r q) {:voice 0}))]
                       {:beat q :part (:part k) :at (+ q (/ (:part k) (p/per r))) :where (:where k) :which (:which k) :name (named P r q k {:notes []})}))
             (range (:T P)))))
(def words {"4th up" "a 4th above" "3rd down" "a 3rd below" "4th down" "a 4th below" "other" "away from"})
