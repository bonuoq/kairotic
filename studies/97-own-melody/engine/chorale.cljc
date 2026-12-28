;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 97 · chorale: a whole chorale, its phrases one after another with nothing between them, as in Bach's Orgelbüchlein
;; (discussions #342, #353). The ladder, each step under the ones above it:
;;
;;   the plan      how each phrase closes: its key and its last two chords, among those Bach ends with on that note (plan.edn)
;;   the harmony   a way of chords a phrase (harmony.cljc). It begins in the key the last phrase closed in, or in its own, and turns once,
;;                 at a chord that both keys have
;;   the bass      one, over the joins too (bass.cljc); each close has its root
;;   the voices    alto, tenor and bass, one after another over the joins
;;
;; The plan has no memory in Bach's chorales: with the last note of a phrase its close is guessed 69 times in 100, and with the closes before
;; it and its place in the chorale, 71. So each phrase says its closes by itself, and changing one leaves the others.

(ns chorale
  (:require ["../../75-voice/kairotic/edn.mjs" :refer [readEdn readText]]
            ["../../95-modulation/kairotic/ways.mjs" :as w]
            ["./harmony.mjs" :as h]
            ["./bass.mjs" :as b]
            ["./line.mjs" :as l]
            ["./motive.mjs" :as m]
            ["./prelude.mjs" :as p]))

(def counts (readEdn (js-await (readText (js/URL. "../plan.edn" js/import.meta.url)))))
(def lengths "How long a note of the chorale can be, in quarters. In the Orgelbüchlein, one beat." [1 2 4])
(def ^:private on-the-beat "How many chords begin on a beat under a note of so many: prelude.cljc's begin-under, without those off the beat." {:1 0.75 :2 1.4 :4 2.6})
(def ^:private TRIES "How many ways are drawn for a phrase until one has voices." 24)

;; ───────── the chorale ─────────

(defn chorale
  "A chorale made ready: {:id :name :home :phrases [{:notes :T :from (its first quarter) :last}] :cantus :pcs :T :meter}. x: {:phrases
   [{:id :notes :upbeat}] :home (its key's name) :beats}; length: the quarters a note of one quarter takes. The last note of all holds to the end of its bar."
  [x length]
  (let [home (w/read_name (:home x)) beats (or (:beats x) 4) n (count (:phrases x)) up (mod (* length (:upbeat (nth (:phrases x) 0))) beats) from (volatile! 0)
        phrases (vec (map-indexed (fn [i ph]
                                    (let [own (mapv (fn [x] {:midi (:midi x) :quarters (* length (:quarters x))}) (:notes ph)) at @from T (reduce + 0 (map :quarters own))
                                          rest-of (if (== i (dec n)) (mod (- up (+ at T)) beats) 0) notes (vec (map-indexed (fn [k x] (if (== k (dec (count own))) (assoc x :quarters (+ rest-of (:quarters x))) x)) own))]
                                      (vswap! from + T rest-of)
                                      {:id (:id ph) :from at :T (+ T rest-of) :last (:quarters (.at notes -1)) :size (count notes) :units (reduce + 0 (map :quarters (:notes ph)))
                                       :notes (mapv (fn [x] {:midi (:midi x) :quarters (/ (:quarters x) 4)}) notes) :pcs (vec (mapcat (fn [x] (mapv (fn [_] (mod (:midi x) 12)) (range (:quarters x)))) notes))}))
                                  (:phrases x)))]
    {:id (:id x) :name (:name x) :home home :length length :phrases phrases :T @from :pcs (vec (mapcat :pcs phrases)) :cantus (l/melody (vec (mapcat :notes phrases)) home) :meter {:beats beats :upbeat up}}))

(defn melodies "The chorales kept out of the count (one in five), whole: those of three phrases or more." [phrases]
  (let [by (js/Map.)]
    (doseq [x phrases :when (== (mod (:chorale x) 5) 0)] (when-not (.has by (:chorale x)) (.set by (:chorale x) [])) (.push (.get by (:chorale x)) x))
    (vec (keep (fn [xs]
                 (let [x (nth xs 0) k (:key x)]
                   (when (and (>= (count xs) 3) (every? (fn [y] (>= (count (:satb y)) 3)) xs))
                     {:id (str "chorale-" (:chorale x)) :name (str "Chorale " (:chorale x) ", " (:title x)) :home (p/corpus_key (str (:tonic k) " " (:mode k))) :beats (js/Number (nth (.split (:meter x) "/") 0)) :phrases (mapv p/chorale_phrase xs)})))
               (.values by)))))

;; ───────── the plan ─────────

(defn closes
  "How a phrase of the chorale can close: [{:id \"Eb V I\" :key :before :last (chords' ids) :on (the chord it closes on, its root in fifths and its 3rd) :n
   :share}], the most frequent in Bach first. Those that its last two notes are not in are left out, and those counted once, if there are others."
  [C i]
  (let [ph (nth (:phrases C) i) home (:home C) pcs (:pcs ph) pc (.at pcs -1) pc-before (nth pcs (- (:T ph) (:last ph) 1))
        T (or (get (get (get counts (if (== i (dec (count (:phrases C)))) "last" "inner")) (:mode home)) (str (mod (- pc (* 7 (:tonic home))) 12))) {})
        all (vec (keep (fn [[k n]]
                         (let [[far mode a b] (.split k " ") key (h/key_named home (js/Number far) mode) by (fn [own] (first (filterv (fn [c] (== (:own c) own)) (h/chords_in key)))) before (by a) final (by b)]
                           (when (and before final (== (count (:tones final)) 3) (.includes (:pcs final) pc) (.includes (:pcs before) pc-before))
                             {:id (str (:name key) " " a " " b) :key key :before (:id before) :last (:id final) :root (nth (:tones final) 0) :minor (== (- (nth (:tones final) 1) (nth (:tones final) 0)) -3) :n n})))
                       (js/Object.entries T)))
        often (filterv (fn [c] (> (:n c) 1)) all) all (if (seq often) often all)
        sum (reduce + 0 (map :n all))]
    (vec (sort-by (fn [c] (- (:n c))) (mapv (fn [c] (assoc c :share (/ (:n c) sum))) all)))))

(defn- drawn-of "One of some closes, as often as its share." [xs rnd]
  (let [r (* (rnd) (reduce + 0 (map :share xs)))] (loop [i 0 s 0] (let [s (+ s (:share (nth xs i)))] (if (or (< r s) (== i (dec (count xs)))) (nth xs i) (recur (inc i) s))))))
;; ───────── the harmony of a phrase ─────────

(defn question
  "What is asked of a phrase's harmony: it begins in the key the last phrase closed in, the chorale's for the first, or in its own, and it closes as the plan
   says. pins: {quarter of the chorale, a chord's id}."
  [C pl i pins]
  (let [ph (nth (:phrases C) i) c (nth pl i) key (:key c) from (if (== i 0) (:home C) (:key (nth pl (dec i)))) turns (not (== (:name from) (:name key))) own (h/chords_in key)]
    {:chords (if turns (vec (concat own (h/chords_in from))) own) :key key :from (if turns from nil) :settled true :pcs (:pcs ph) :last (:last ph) :close {:before (:before c) :last (:last c)} :wish nil :rhythm nil
     :pins (into {} (keep (fn [[x id]] (let [q (- (js/Number x) (:from ph))] (when (and (>= q 0) (< q (:T ph))) [q id]))) (js/Object.entries (or pins {}))))}))

(defn plan
  "A close a phrase: the ones that are fixed ({phrase id}), and for the rest Bach's most frequent, or, with a seed, one drawn as often as he has
   it; of those that some way of chords goes to from the close before. nil where no close counted ends on that note."
  [C fixed seed]
  (loop [i 0 out []]
    (if (== i (count (:phrases C))) out
        (let [cs (closes C i) kept (first (filterv (fn [c] (== (:id c) (aget (or fixed {}) i))) cs)) before (or (== i 0) (some? (nth out (dec i))))
              go (if (or kept (not before)) cs (filterv (fn [c] (> (:count (h/stand (question C (conj out c) i {}) true)) 0)) cs)) go (if (seq go) go cs)]
          (recur (inc i) (conj out (cond kept kept (== (count go) 0) nil (nil? seed) (nth go 0) :else (drawn-of go (h/random (+ (* 7919 seed) i))))))))))

(defn usual-number "The chords recommended for a phrase: as many as begin on a beat in Bach's preludes, by how long the chorale's notes are; one under the last." [C i]
  (let [ph (nth (:phrases C) i)] (inc (js/Math.round (* (get on-the-beat (str (:length C))) (dec (:units ph)))))))

(defn ways
  "The closes of a phrase as they stand in the plan, each with how many ways of chords go to it from the key the last one closed in, and how many the next phrase has then:
   [{… :count :next}]."
  [C pl i pins]
  (mapv (fn [c] (let [pl2 (assoc pl i c)]
                  (assoc c :count (:count (h/stand (question C pl2 i pins) true)) :next (when (and (< (inc i) (count pl)) (nth pl (inc i))) (:count (h/stand (question C pl2 (inc i) pins) true))))))
        (closes C i)))

(defn- phrase-spans
  "A phrase's way as the chords that sound, from the quarter the phrase begins. Where it turns, the last chord of the old key says what it is in the new one too."
  [Q ids i from]
  (let [cs (:chords Q) xs (h/spans (:key Q) cs ids) of (fn [id] (nth (.split id ".") 0)) by (fn [id] (first (filterv (fn [c] (== (:id c) id)) cs)))]
    (vec (map-indexed (fn [k x]
                        (let [nxt (nth xs (inc k) nil) turns (and nxt (not (== (of (:id x)) (of (:id nxt))))) new (when turns (h/door cs (by (:id x)) (:key Q)))]
                          (assoc x :slot (+ from (:slot x)) :phrase i :close (== k (dec (count xs))) :read (when new (:id new)))))
                      xs))))
(defn- signs [name] (let [minor (.endsWith name "m") n (if minor (.slice name 0 -1) name)] (str (.slice n 0 1) (.replaceAll (.replaceAll (.slice n 1) "b" "♭") "#" "♯") (if minor "m" ""))))
(defn- named "Each chord's name, with its key where that is a new one, and both where a phrase turns: \"E♭: IV\", \"i = E♭: vi\"." [xs]
  (let [now (volatile! nil)]
    (mapv (fn [x] (let [of (nth (.split (:id x) ".") 0) before @now]
                    (vreset! now (if (:read x) (nth (.split (:read x) ".") 0) of))
                    (assoc x :label (str (if (== before of) "" (str (signs of) ": ")) (h/label (:id x)) (if (:read x) (str " = " (signs @now) ": " (h/label (:read x))) "")))))
          xs)))

(defn- stretch "Some phrases as prelude.cljc's steps read one, from the last note of the one before the first of them. spans: from there on." [C spans i j]
  (let [phs (.slice (:phrases C) i (inc j)) before (when (> i 0) (nth (:phrases C) (dec i))) lead (if before (:last before) 0) from (- (:from (nth phs 0)) lead)
        notes (vec (concat (if before [(.at (:notes before) -1)] []) (mapcat :notes phs))) pcs (vec (.slice (:pcs C) from (+ (:from (.at phs -1)) (:T (.at phs -1)))))
        seen (js/Map.)]
    (doseq [x spans c (h/chords_in (w/read_name (nth (.split (:id x) ".") 0)))] (.set seen (:id c) c))
    {:key (:home C) :chords (vec (.values seen)) :cantus (l/melody notes (:home C)) :pcs pcs :T (count pcs) :from from
     :spans (mapv (fn [x] (let [a (max from (:slot x))] (assoc x :slot (- a from) :len (- (+ (:slot x) (:len x)) a)))) (named (filterv (fn [x] (> (+ (:slot x) (:len x)) from)) spans)))}))
(defn- within "The basses fixed in a stretch." [bass from T] (into {} (keep (fn [[x at]] (let [q (- (js/Number x) from)] (when (and (>= q 0) (< q T)) [q at]))) (js/Object.entries (or bass {})))))

(def USED "How many motives a chorale has at work unless others are asked for. In the Orgelbüchlein the four commonest of the rest of a piece explain 54 % of a phrase's
   moving beats, and those of another piece 16 %: one stock for the whole, not one a phrase." 4)
(def LINKS "How many of the pairs are free links here, asked of motive.cljc. More than on one phrase, since a chord a beat leaves fewer beats that they fit: so 31 % of the moving
   voices have no motive (tools/moving.mjs); in Bach 44 % have none of their piece's four commonest." 0.6)
(defn motives
  "The motives of a whole chorale, as motive.cljc has a phrase's: four moves in a row within a phrase, each shape once, and one with it upside down, the way that comes more. Those
   said the most often first, each with :times, and the :phrase that says it first."
  [C]
  (let [all (vec (mapcat (fn [i] (mapv (fn [x] (assoc x :phrase i)) (m/moves_of (l/melody (:notes (nth (:phrases C) i)) (:home C))))) (range (count (:phrases C))))) long (reduce max 0 (map (fn [x] (count (:moves x))) all))
        said (fn [x k] (.join (mapv (fn [s] (if (== s 0) 0 (* k s))) (:shape x)) " ")) found []]
    (doseq [x (filterv (fn [x] (== (count (:moves x)) long)) all)]
      (let [had (some (fn [f] (when (or (== (said f 1) (said x 1)) (== (said f 1) (said x -1))) f)) found)]
        (cond (nil? had) (.push found (assoc x :upright 1 :times 1 :other nil))
              (== (said had 1) (said x 1)) (do (aset had "upright" (inc (:upright had))) (aset had "times" (inc (:times had))))
              :else (do (aset had "times" (inc (:times had))) (when (nil? (:other had)) (aset had "other" x))))))
    (vec (sort-by (fn [f] (- (:times f)))
                  (mapv (fn [f] (if (and (:other f) (> (- (:times f) (:upright f)) (:upright f))) (merge f {:moves (:moves (:other f)) :shape (:shape (:other f)) :from (:from (:other f)) :notes (:notes (:other f)) :phrase (:phrase (:other f))}) f)) found)))))

(defn compose
  "The whole chorale: harmony, bass and voices, as prelude.cljc's compose has a phrase. Each phrase is drawn by itself, up to 24 times until its voices can be sung from the last
   note of the one before, so what is changed in one leaves the harmony of those before it as it was. how: {:pins {quarter id} :bass {quarter \"Eb.V:1\"} :style :seeds [a number a phrase]
   :numbers {phrase chords}}. {:stuck i} when no way goes with a phrase; else :ids :chords :lines :basses …, and :phrases [{:number :numbers :count :tried}]."
  [BH C pl how]
  (let [{:keys [pins bass style seeds numbers]} how all-pins (p/with_chords pins bass) spans [] told []
        stuck (loop [i 0]
                (cond (== i (count pl)) nil
                      (nil? (nth pl i)) i
                      :else
                      (let [Q (question C pl i all-pins) W (h/world Q) ns (:numbers W) want (or (when numbers (aget numbers i)) (usual-number C i))]
                        (if (== (count ns) 0) i
                            (let [n (:number (reduce (fn [a x] (if (< (js/Math.abs (- (:number x) want)) (js/Math.abs (- (:number a) want))) x a)) ns)) before (.slice spans) ph (nth (:phrases C) i)
                                  done (loop [t 0 kept nil]
                                         (let [rnd (h/random (+ (* 7919 (or (nth (or seeds []) i nil) 1)) (* 104729 (inc i)) t)) ids (h/way W n false rnd) xs (vec (concat before (phrase-spans Q ids i (:from ph))))
                                               S (stretch C xs i i) low (p/sung_basses BH S [] nil (or style "preludes") (within bass (:from S) (:T S))) clean (and (== (:sung low) "clean") (> (:count (:low low)) 0))
                                               r (if clean {:ids ids :spans xs :tried (inc t) :sung true} (or kept {:ids ids :spans xs :tried (inc t) :sung false}))]
                                           (if (or clean (== t (dec TRIES))) r (recur (inc t) r))))]
                              (doseq [x (.slice (:spans done) (count before))] (.push spans x))
                              (.push told {:number n :numbers ns :count (:total W) :tried (:tried done) :sung (:sung done) :asked (usual-number C i)})
                              (recur (inc i)))))))]
    (if (some? stuck) {:stuck stuck}
        (let [S (stretch C spans 0 (dec (count pl))) ids (vec (mapcat (fn [x] (mapv (fn [_] (:id x)) (range (:len x)))) spans)) {:keys [low sung]} (p/sung_basses BH S [] nil (or style "preludes") (or bass {}))
              ;; a number a chord, by its place in its phrase, so that a phrase that changes leaves the basses of the others
              dice (fn [t] (let [k (volatile! -1)] (fn [] (vswap! k inc) (let [x (nth spans (min @k (dec (count spans)))) i (:phrase x)] ((h/random (+ (* 7919 (or (nth (or seeds []) i nil) 1)) (* 1299709 (inc i)) (* 613 (- (:slot x) (:from (nth (:phrases C) i)))) t)))))))
              r (loop [t 0 kept nil]
                  (let [bs (b/draw low (dice t)) r (assoc (p/set_voices BH S [] ids bs) :bass bs) ok (js/Boolean (:voices (:setting r)))]
                    (if (or ok (== t 11)) (if ok r (or kept r)) (recur (inc t) r))))]
          (merge r {:piece (assoc S :last (:last (.at (:phrases C) -1)) :motives (motives C) :keys (vec (mapcat (fn [x] (let [k (w/read_name (nth (.split (:id x) ".") 0))] (mapv (fn [_] k) (range (:len x))))) spans)))
                    :basses low :sung sung :phrases told :meter (:meter C) :plan pl})))))

(defn through "What each quarter of a phrase could have, with what is fixed: [[{:id :count :mass}]]." [C pl i pins bass] (:through (h/stand (question C pl i (p/with_chords pins bass)) false)))
