;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 97 · figure: the few figures a piece is made of, with their exact intervals, and an alto and a tenor that go where they lead
;; (discussions #342, #353). It comes after the bass and before the nuances and the motives, in the whole chorale.
;;
;;   a figure   a pattern and its moves in steps, the last one to the next beat: "xxxx 1 -1 -1 -1", a neighbour and a tetrachord down. One that
;;              begins after the beat, "-xxx -1 -1 -1", says nothing of how it is come to
;;   to lead    the melody, the chords and each beat's bass stand. The alto and the tenor have a note of the chord on each beat, and which one
;;              is chosen for the whole piece at once, so that the figures have where to go: before, those notes were there first, and a
;;              figure had to fit between them
;;   its part   how many of the beats have each: the first figure the most, then the others
;;
;; Counted in the Orgelbüchlein (25 preludes with 20 figures of three or four notes or more, 28 December 2026; README): two figures of one
;; rhythm have the same intervals 14 times in 100 in one piece, and 3 in two pieces. The commonest is 19 % of a piece's figures, the next three
;; 12, 8 and 6; 54 % of the beats that have a figure have one of those four. A figure upside down is seldom another of them (5 pieces of 25), so none is
;; turned here unless it is asked for as a figure of its own. The same figure does not come on the next beat more than by its part.
;;
;;   a phrase   four of them in an order, [0 0 2 1], said by one voice without a stop, that comes again on other notes. In the Orgelbüchlein 26 % of the groups
;;              of three beats of a voice come again in the same order and shape, and 5 % would by chance (35 preludes, 30 December 2026; README)

(ns figure
  (:require ["./harmony.mjs" :as h]
            ["./line.mjs" :as l]
            ["./motive.mjs" :as m]
            ["./pulse.mjs" :as p]))

(def PARTS "Of a piece's figures, the commonest and those after it: the medians." [19 12 8 6 5 4])
(def USED "How many figures a piece has unless others are asked for." 4)
(def amounts "On how many of the beats one leads: in Bach 93 % have a figure, and 54 % of them one of the four commonest." {:none 0 :bach 0.5 :more 0.8})
(def known "The figures that are among the four commonest of two preludes or more, and which (BWV)."
  [["xxxx 1 -1 -1 -1" [600 606 609 610 628 630 635 638 644]] ["-xxx -1 -1 -1" [606 610 613 628 630 637 638 644]] ["xxxx -1 1 1 1" [600 606 620 628 644]]
   ["-xxx -1 1 -2" [602 625 627 643]] ["xxxx 2 -1 -1 -1" [600 609 638]] ["xxxx -1 -1 -1 -1" [601 613 644]] ["xxxx 1 -2 1 -2" [602 609 625]] ["-xxx 1 1 1" [627 628 630]]
   ["xxxx 1 -1 1 -2" [602 625]] ["xxxx -1 1 -1 -1" [603 620]] ["-xxx -1 -1 1" [606 630]] ["xxxx -1 -1 -1 1" [613 623]] ["x-xx -4 1 1" [620 637]] ["x-xx 1 -1 -1" [621 629]]
   ["x-xx 2 -1 1" [623 627]] ["-xxx -2 1 -2" [625 627]] ["x-xx -1 1 1" [629 637]]])
(def ^:private room [[0 127] [53 77] [46 69] [36 62]])

(defn- pc [x] (mod x 12))
(defn- perfect [a b] (let [d (mod (- a b) 12)] (if (or (== d 0) (== d 7)) d -1)))

;; ───────── the figures there are to choose from ─────────

(defn id-of [pattern moves] (str pattern " " (.join moves " ")))
(defn moves-in "How many moves a pattern has: one a note, the last to the next beat." [pattern] (count (filterv (fn [c] (== c "x")) (.split pattern ""))))
(defn read-figure "A figure from its id, or why it can not be read: {:id :pattern :moves} or {:why}. n: the parts of the beat." [text n]
  (let [[pattern & moves] (.split (.trim text) (js/RegExp. "\\s+")) moves (mapv (fn [x] (js/Number (.replace x "−" "-"))) (or moves []))]
    (cond (not (.test (js/RegExp. "^[x-]+$") pattern)) {:why "write its pattern, x where a note begins and - where it goes on, then its moves in steps"}
          (not (== (count pattern) n)) {:why (str "its pattern has " (count pattern) " parts, and the beat " n)}
          (< (moves-in pattern) 2) {:why "a figure has two notes or more"}
          (not (== (count moves) (moves-in pattern))) {:why (str "a pattern of " (moves-in pattern) " notes has " (moves-in pattern) " moves, the last to the next beat")}
          (not (every? (fn [x] (and (js/Number.isInteger x) (not (== x 0)) (<= (js/Math.abs x) 7) (not (== (js/Math.abs x) 6)))) moves)) {:why "a move is a number of steps, up or down (-): 1 to 5, or 7"}
          (> (js/Math.abs (reduce + 0 moves)) 7) {:why "it goes further than an octave"}
          :else {:id (id-of pattern moves) :pattern pattern :moves moves})))
(defn read-figures "Figures written by hand, with a comma between them: {:figures :wrong [{:text :why}]}." [text n]
  (let [out [] wrong []]
    (doseq [piece (filterv (fn [s] (not (== (.trim s) ""))) (.split (or text "") (js/RegExp. "[,;\\n]")))]
      (let [f (read-figure piece n)] (cond (:why f) (.push wrong {:text (.trim piece) :why (:why f)}) (not (some (fn [x] (== (:id x) (:id f))) out)) (.push out f))))
    {:figures out :wrong wrong}))

(defn- patterns-for "The whole pattern of a division, and the one that has lost its first note." [n] (case n 3 ["xxx" "-xx"] 6 ["x-x-xx" nil] ["xxxx" "-xxx"]))
(defn own "The figures that the chorale's own motives say, whole and without their first note: [{:id :pattern :moves :times (the melody says it) :from \"melody\"}]." [P n]
  (let [[whole late] (patterns-for n) k (moves-in whole) out [] add (fn [pattern moves M] (let [f (read-figure (id-of pattern moves) n)] (when (and (not (:why f)) (not (some (fn [x] (== (:id x) (:id f))) out))) (.push out (assoc f :times (or (:times M) 1) :from "melody")))))]
    (doseq [M (m/motives P)] (when (>= (count (:moves M)) k) (add whole (.slice (:moves M) 0 k) M)))
    (when late (doseq [M (m/motives P)] (when (>= (count (:moves M)) k) (add late (.slice (:moves M) 1 k) M))))
    out))
(defn offered "Every figure there is to choose from, the melody's own first and then Bach's: with :of, the preludes that have it among their commonest." [P n]
  (let [mine (own P n) of (fn [id] (some (fn [[k ps]] (when (== k id) ps)) known))]
    (vec (concat (mapv (fn [f] (assoc f :of (of (:id f)))) mine)
                 (if (== n 4) (keep (fn [[id ps]] (when-not (some (fn [f] (== (:id f) id)) mine) (assoc (read-figure id 4) :of ps :from "bach"))) known) [])))))

;; ───────── the notes an alto and a tenor can have on a beat ─────────

(defn- midi-in "A step as the chord has it." [chord s] (l/midi_of s (aget (:letters chord) (mod s 7))))
(defn- places "A beat's voicings: [{:s (steps, by voice) :m (MIDI) :cost}], the likeliest first. At 50 a chord lacks what it needs." [chord top under low key]
  (let [out [] tones (mapv (fn [f] (pc (* 7 (+ 84 f)))) (:tones chord)) third (nth tones 1) seventh (nth tones 3 nil) leading (pc (+ (* 7 (+ 84 (:tonic key))) 11)) dominant (== (- (nth (:tones chord) 1) (nth (:tones chord) 0)) 4)
        notes (fn [v hi] (filterv some? (mapv (fn [s] (when (some? (aget (:letters chord) (mod s 7))) (let [x (midi-in chord s)] (when (and (>= x (nth (nth room v) 0)) (<= x (nth (nth room v) 1)) (<= x hi)) [s x])))) (range 20 46))))]
    (doseq [[a am] (notes 1 under) [t tm] (notes 2 am)]
      (when (and (>= tm low) (or (not (== a t)) (== am tm)))
        (let [ps [(pc top) (pc am) (pc tm) (pc low)] times (fn [x] (count (filterv (fn [y] (== x y)) ps)))]
          (.push out {:s [nil a t nil] :m [top am tm low]
                      :cost (+ (if (== (times third) 0) 50 0) (if (== (times (nth tones 0)) 0) 3 0) (if (and seventh (== (times seventh) 0)) 3 0) (if (and seventh (> (times seventh) 1)) 50 0)
                               (if (and dominant (> (times third) 1)) (if (== third leading) 50 1.5) 0) (if (and (not (== third leading)) (> (times leading) 1)) 50 0)
                               (if (> (- top am) 12) 2 0) (if (> (- am tm) 12) 2 0) (if (== am tm) 1 0) (if (== tm low) 2 0))}))))
    (let [out (sort-by :cost out) best (:cost (nth out 0 {:cost 0}))] (.slice (vec (filterv (fn [x] (< (:cost x) (+ best 8))) out)) 0 90))))

(def STAYS "What it costs an inner voice to have the same note on the next beat, whether it moves in between or not: with it and `motive/HOME`, set on 12 chorales that are not in the measure (tools/figures.mjs). Bach's has it again on 24 % of the beats." 1)
(def RETURNS "What it costs more that a figure which leads brings its voice back to the note it left." 2.5)
(defn- way-of "What it costs a voice to go on to its next note, when nothing leads it." [from to semis stays]
  (let [d (js/Math.abs (- to from)) x (js/Math.abs semis)] (cond (== d 0) (if (== x 0) stays 9) (or (== x 6) (> x 9) (and (== d 1) (> x 2))) 9 (== d 1) 0.1 (== d 2) 0.6 (== d 3) 1.6 :else 2.6)))

(defn- ground
  "What each beat has before anything leads: the melody, the bass and every voicing. {:beats [{:chord :places :top :end (the melody's last note in the beat) :low}] :end (the last beats, that are still)}."
  [P r]
  (let [by (into {} (map (fn [c] [(:id c) c]) (:chords P))) [tune _ _ bass] (:lines r) at (fn [line t] (m/note_at line t))]
    {:end (- (:T P) (:last P))
     :beats (mapv (fn [q] (let [t (* l/BEAT q) chord (get by (nth (:ids r) q)) top (at tune t) end (at tune (+ t 1.75)) low (at bass t)]
                            {:chord chord :top (:midi top) :end (:midi end) :low low :low-step (l/step-of (:midi low) (:fifths low)) :places (places chord (:midi top) (min (:midi top) (:midi end)) (:midi low) (if (:keys P) (nth (:keys P) q) (:key P)))}))
                  (range (:T P)))}))

(defn- goings
  "A figure on beat q, in every voice and from every note that it can go from: [{:voice :from :to :moves :lo :hi (its notes after the first, in MIDI) :last :come}]. Judged against the melody and the bass, which stand."
  [P r G f q graces?]
  (let [here (nth (:beats G) q) next (nth (:beats G) (inc q)) late (p/late? (:pattern f)) out [] has (:letters (:chord here)) then (:letters (:chord next))]
    (doseq [v [1 2 3]]
      (let [B (m/beat_of P r (:pattern f) v q) steps-of (fn [b] (if (== v 3) [(:low-step b)] (vec (js/Set. (mapv (fn [x] (nth (:s x) v)) (:places b))))))
            new-bass (and (== v 3) (== (:at (:low here)) (* l/BEAT q))) to-notes (steps-of next)]
        (when-not (and late new-bass)
          ;; (one that begins after the beat comes from the voice's own note, or, after a rest, on it)
          (doseq [s0 (steps-of here) come (if late (if (== v 3) [1 -1 2 -2] [0 1 -1 2 -2 3 -3 4 -4]) [nil])]
            (let [moves (if late (into [come] (:moves f)) (:moves f)) steps (reduce (fn [acc d] (conj acc (+ (.at acc -1) d))) [s0] moves) to (.at steps -1)]
              (when (and (.includes to-notes to) (m/proper? B steps graces?))
                (let [y {:midi (if (== v 3) (:midi (:low next)) (midi-in (:chord next) to)) :fifths (aget then (mod to 7))} hits []
                      ns (when (some? (:fifths y)) (m/judged B (.slice steps 0 -1) y hits (if (== v 3) [0] [0 3])))]
                  (when (and ns (empty? hits))
                    (let [ms (mapv (fn [n] (:midi n)) (.slice ns 1))]
                      (.push out {:voice v :from s0 :to to :moves moves :lo (reduce min 999 ms) :hi (reduce max 0 ms) :last (.at ms -1) :open (nil? (aget has (mod (.at steps -2) 7))) :late late :strain (or (:strain f) 0) :come (js/Math.abs (or come 0))}))))))))))
    out))

(defn fits
  "On how many of the piece's beats a figure could go, each by itself, and of how many: {:on :of}."
  [P r f graces?]
  (let [G (ground P r)] {:of (:end G) :on (count (filterv (fn [q] (seq (goings P r G f q graces?))) (range (:end G))))}))

(defn- home? "Does it land on the note it left?" [f] (and (not (p/late? (:pattern f))) (== (reduce + 0 (:moves f)) 0)))

(defn usual
  "The figures a piece has when none is chosen: the four of its own melody that go on the most beats and are said the most, the first and two more whole, and one that has lost its first
   note, since of Bach's next three 61 % have the first one's rhythm. One that lands on the note it left is worth less, 0.3. Fewer where fewer go on a tenth of the beats; then Bach's take their place."
  [P r graces? n]
  (let [worth (fn [f] (let [x (fits P r f graces?)] (assoc f :on (:on x) :beats (:of x) :worth (* (/ (:on x) (:of x)) (js/Math.sqrt (or (:times f) 1)) (if (home? f) 0.3 1))))) good (fn [fs] (vec (sort-by (fn [f] (- (:worth f))) (filterv (fn [f] (>= (:on f) (* 0.1 (:beats f)))) (mapv worth fs)))))
        mine (good (own P n)) whole (filterv (fn [f] (not (p/late? (:pattern f)))) mine)
        tail (fn [f] (.join (.slice (:moves f) (if (p/late? (:pattern f)) 0 1)) " ")) first3 (.slice whole 0 3) late (filterv (fn [f] (and (p/late? (:pattern f)) (not (some (fn [x] (== (tail x) (tail f))) first3)))) mine)
        chosen (vec (concat first3 (.slice late 0 (- USED (count first3)))))]
    (if (or (>= (count chosen) USED) (not (== n 4))) chosen
        (vec (concat chosen (.slice (filterv (fn [f] (not (some (fn [x] (== (:id x) (:id f))) chosen))) (good (mapv (fn [[id ps]] (assoc (read-figure id 4) :from "bach" :times (count ps))) known))) 0 (- USED (count chosen))))))))

;; ───────── the way through the piece ─────────

(defn- crossings
  "Every way from a voicing of beat q to one of the next, alone and with each figure: flat arrays {:a :b :cost :figure (-1, none) :go}. Of the ways that a figure has between two voicings, the smoothest."
  [P r G q goes stays returns]
  (let [here (nth (:beats G) q) next (nth (:beats G) (inc q)) as (:places here) bs (:places next) still (>= q (:end G)) chord (:chord here) changes (not (== (:id chord) (:id (:chord next)))) seventh (when (> (count (:tones chord)) 3) (pc (* 7 (+ 84 (nth (:tones chord) 3)))))
        A [] B [] cost [] figure [] go [] by {} put (fn [a b c f g] (.push A a) (.push B b) (.push cost c) (.push figure f) (.push go g))]
    (doseq [[i gs] (map-indexed vector goes) g gs] (let [k (str (:voice g) " " (:from g) " " (:to g))] (.push (or (aget by k) (aset by k [])) (assoc g :figure i))))
    (doseq [[ia a] (map-indexed vector as) [ib b] (map-indexed vector bs)]
      (let [am (:m a) bm (:m b)
            ;; no 5th or octave twice in a row, from what the voices had (the melody's and the bass's are not of this step)
            clean (fn [from] (loop [i 0 j 1] (cond (== i 3) true (== j 4) (recur (inc i) (+ i 2)) (and (== i 0) (== j 3)) (recur i (inc j))
                                                   (and (not (== (aget from i) (aget bm i))) (not (== (aget from j) (aget bm j))) (>= (perfect (aget from i) (aget from j)) 0) (== (perfect (aget from i) (aget from j)) (perfect (aget bm i) (aget bm j)))) false
                                                   :else (recur i (inc j)))))]
        (when (and (clean am) (or (== (:top here) (:end here)) (clean [(:end here) (aget am 1) (aget am 2) (aget am 3)])))
          (let [ways (mapv (fn [v] (if (== v 0) 0 (way-of (nth (:s a) v) (nth (:s b) v) (- (aget bm v) (aget am v)) stays))) [0 1 2])
                falls (reduce + 0 (mapv (fn [v] (if (and changes (some? seventh) (== (pc (aget am v)) seventh) (not (.includes [0 1 2] (- (aget am v) (aget bm v))))) 6 0)) [1 2]))
                base (+ (:cost b) falls (if still (* 4 (+ (nth ways 1) (nth ways 2))) 0))]
            (put ia ib (+ base (nth ways 1) (nth ways 2)) -1 nil)
            (when-not still
              (let [best {}]
                (doseq [v [1 2 3]]
                  (doseq [g (or (aget by (str v " " (if (== v 3) (:low-step here) (nth (:s a) v)) " " (if (== v 3) (:low-step next) (nth (:s b) v)))) [])]
                    (when (and (or (== v 1) (> (aget am 1) (:hi g)) (== v 3)) (or (== v 2) (< (aget am 2) (:lo g)) (== v 3)) (or (not (== v 3)) (> (aget am 2) (:hi g)))
                               (every? (fn [u] (or (== u v) (== (aget am u) (aget bm u)) (== (:last g) (aget bm v)) (let [x (perfect (:last g) (aget am u))] (or (== x -1) (not (== x (perfect (aget bm v) (aget bm u)))))))) [1 2]))
                      (let [c (+ base (if (== v 1) 0 (nth ways 1)) (if (== v 2) 0 (nth ways 2)) (:strain g) (* 0.25 (:come g)) (if (== v 3) 0.5 0) (if (== (:from g) (:to g)) returns 0)) k (+ (* 4 (:figure g)) v) had (aget best k)]
                        (when (or (nil? had) (< c (:cost had))) (aset best k {:cost c :go g}))))))
                (doseq [x (js/Object.values best)] (put ia ib (:cost x) (:figure (:go x)) (:go x)))))))))
    {:a A :b B :cost cost :figure figure :go go :size (count bs)}))

;; A phrase of figures is an order of them, [0 0 1 2], that one voice says without a stop, and that comes again on other notes, in the same voice or in another. The walk
;; knows where in a phrase it is: 0, in none; else 1 + (which, voice, place), when it has begun one and has yet to end it.

(defn- walk
  "The cheapest way, with what each figure is worth on each beat: the crossings taken, one a beat, or nil. orders: the phrases of figures; each beat in one is worth `bonus` more. {:way [crossing] :in [state after the beat]}"
  [beats first-costs worth orders bonus kin]
  (let [n (count beats) back [] long (reduce max 1 (map count orders)) places (inc (* (count orders) 3 long)) S (* 4 places) state (fn [o v p] (+ 1 (* (+ (* o 3) (dec v)) long) p))]
    (loop [q 0 now (vec (mapcat (fn [c] (into [c] (.fill (js/Array. (dec S)) js/Infinity))) first-costs))]
      (if (== q n)
        (let [end (reduce (fn [b i] (if (and (< (mod i S) 4) (< (aget now i) (aget now b))) i b)) 0 (range (count now)))]
          (when (js/Number.isFinite (aget now end))
            (loop [q (dec n) at end way [] in []]
              (if (< q 0) {:way (vec (.reverse way)) :in (vec (.reverse in))}
                  (let [[from came] (aget back q) k (aget from at)] (.push way k) (.push in (js/Math.floor (/ (mod at S) 4))) (recur (dec q) (+ (* S (aget (:a (nth beats q)) k)) (aget came at)) way in))))))
        (let [X (nth beats q) A (:a X) B (:b X) C (:cost X) F (:figure X) go (:go X) w (worth q) size (* S (:size X)) then (.fill (js/Array. size) js/Infinity) from (.fill (js/Array. size) -1) came (.fill (js/Array. size) 0) m (count A)
              
              ;; the best way to a crossing from a place in the phrases. A state is a place and the voice that ended its beat on a note foreign to the chord, or 0: that voice has to land, so no figure that would begin again on the same note after a rest
              best (fn [k s0] (let [g (aget go k) shut (if (and g (:late g) (== (:come g) 0)) (:voice g) -1) a (+ (* S (aget A k)) (* 4 s0))] (loop [i 0 b -1] (if (== i 4) b (recur (inc i) (if (and (not (== i shut)) (js/Number.isFinite (aget now (+ a i))) (or (< b 0) (< (aget now (+ a i)) (aget now (+ a b))))) i b))))))
              reach (fn [k worth s0 s1] (let [o (best k s0)] (when (>= o 0) (let [c (- (+ (aget now (+ (* S (aget A k)) (* 4 s0) o)) (aget C k)) worth) g (aget go k) b (+ (* S (aget B k)) (* 4 s1) (if (and g (:open g)) (:voice g) 0))] (when (< c (aget then b)) (aset then b c) (aset from b k) (aset came b (+ (* 4 s0) o)))))))]
          (loop [k 0]
            (when (< k m)
              (let [x (aget F k) n-f (count w) own (< x n-f) f (if own x (- x n-f)) mine (if (< f 0) 0 (if own (aget w f) (- kin)))]
                (when own (reach k mine 0 0))
                (when (>= f 0)
                  (let [v (:voice (aget go k))]
                    (loop [o 0]
                      (when (< o (count orders))
                        (let [order (aget orders o) L (count order)]
                          (loop [p 0]
                            (when (< p L)
                              (when (and (== (aget order p) f) (not (and (== (aget order (inc p)) f) (== (:from (aget go k)) (:to (aget go k))))))
                                (reach k (+ mine bonus) (if (== p 0) 0 (state o v (dec p))) (if (== p (dec L)) 0 (state o v p))))
                              (recur (inc p)))))
                        (recur (inc o)))))))
              (recur (inc k))))
          (.push back [from came]) (recur (inc q) then))))))

(def STRAINS "What it costs more that a figure in a phrase has a step made a 3rd, or goes on to the next beat the other way: its leaps are free." {:step 1 :way 0.5})
(defn kin-of
  "A figure as a phrase can have it where it does not go as it is: its leaps, a 3rd or more, are of another size, the same way, and it leaves for another note; or, at a cost (`:strain`), one of its steps is a 3rd. It
   never lands on the note it left. (Of the figures with a leap that come again in a prelude of the Orgelbüchlein with other sizes, 85 % have changed only leaps; a step inside a figure keeps its size 89 times in 100, a 3rd 67, a wider leap 49.)"
  [f]
  (let [ms (:moves f) n (count ms) end (nth ms (dec n)) out []
        add (fn [xs strain] (let [y (read-figure (id-of (:pattern f) xs) (count (:pattern f))) strain (+ strain (if (> (* end (.at xs -1)) 0) 0 (:way STRAINS)))]
                              (when (and (not (:why y)) (not (== (:id y) (:id f))) (not (home? y)) (not (some (fn [x] (== (:id x) (:id y))) out))) (.push out (assoc y :strain strain)))))
        lands [end 1 -1 2 -2 3 -3 4 -4] sizes (fn [x] (if (>= (js/Math.abs x) 2) (mapv (fn [d] (* d (js/Math.sign x))) [1 2 3 4 5 7]) [x])) inner (.slice ms 0 -1)]
    (doseq [xs (reduce (fn [acc x] (vec (mapcat (fn [had] (mapv (fn [d] (conj had d)) (sizes x))) acc))) [[]] inner) last lands] (add (conj xs last) 0))
    (doseq [[i x] (map-indexed vector inner)] (when (== (js/Math.abs x) 1) (add (assoc ms i (* 2 x)) (:step STRAINS))))
    out))
(def LONG "How many beats a phrase of figures lasts, unless it is written by hand." 4)
(def BONUS "What each beat of a phrase is worth more; set on seven chorales that are not in the measure (README)." 3)
(def KIN "What it costs a phrase that one of its figures does not go as it is." 0.5)
(def OFFERED "How many phrases are offered, those that go in the most places." 8)
(defn- phrases-in "Where the phrases are: [{:from (a beat) :voice}]. in: the walk's state after each beat." [in lead]
  (vec (keep (fn [q] (when (and (> (nth in q) 0) (or (== q 0) (== (nth in (dec q)) 0))) {:from q :voice (:voice (nth lead q))})) (range (count in)))))
(defn orders-of
  "The phrases of figures there could be, those that go in the most places first: [{:order [a figure's place] :on (how many times it goes, one after another)}]. The first figure is in every one, more often than any other (or as often,
   where there is no such order that goes twice), as it is the commonest in a piece; none says twice running a figure that lands on the note it left, nor one that begins late, nor a figure, another and the first again, which would come back to its notes."
  [goes figs end long]
  (let [n (count figs) late (mapv (fn [f] (p/late? (:pattern f))) figs) tos (mapv (fn [gs] (let [by {}] (doseq [[f xs] (map-indexed vector gs) g xs] (doseq [k (into [(str f " " (:voice g) " " (:from g))] (if (and (:late g) (== (:come g) 0)) [] [(str f " " (:voice g) " " (+ (:from g) 0.5))]))] (.add (or (aget by k) (aset by k (js/Set.))) (+ (:to g) (if (:open g) 0.5 0))))) by)) goes)
        froms (mapv (fn [gs] (let [by {}] (doseq [[f xs] (map-indexed vector gs) g xs] (let [k (str f " " (:voice g))] (.add (or (aget by k) (aset by k (js/Set.))) (:from g)))) by)) goes)
        goes-on (fn [order q v] (loop [p 0 at (get (nth froms q) (str (nth order 0) " " v))]
                                  (cond (or (nil? at) (== (.-size at) 0)) false (== p (count order)) true
                                        :else (let [next (js/Set.)]   ; (a half more: it ended on a note foreign to the chord, which can not be followed by a rest)
                                                (doseq [s at t (or (get (nth tos (+ q p)) (str (nth order p) " " v " " s)) [])] (.add next t)) (recur (inc p) next)))))
        all (loop [i 0 acc [[]]] (if (== i long) acc (recur (inc i) (vec (mapcat (fn [o] (mapv (fn [f] (conj o f)) (range n))) acc)))))
        often (fn [o f] (count (filterv (fn [x] (== x f)) o)))
        good (filterv (fn [o] (and (.includes o 0) (> (.-size (js/Set. o)) 1) (every? (fn [f] (<= (often o f) (often o 0))) (range 1 n)) (every? (fn [i] (not (and (nth late (nth o i)) (nth late (nth o (mod (inc i) long)))))) (range long)) (every? (fn [i] (or (== (nth o i) (nth o (inc i))) (not (== (nth o i) (nth o (+ i 2)))))) (range (- long 2))))) all)
        times (fn [o] (loop [q 0 k 0] (if (> (+ q long) end) k (if (some (fn [v] (goes-on o q v)) [1 2 3]) (recur (+ q long) (inc k)) (recur (inc q) k)))))]
    (let [found (vec (sort-by (fn [x] (- (:on x))) (mapv (fn [o] {:order o :on (times o)}) good))) main (filterv (fn [x] (every? (fn [f] (< (often (:order x) f) (often (:order x) 0))) (range 1 n))) found)]
      (if (some (fn [x] (> (:on x) 1)) main) main found))))

(defn parts-of "On how many beats each of some figures is to lead." [n beats amount]
  (let [ps (.slice PARTS 0 n) all (reduce + 0 ps)] (mapv (fn [x] (/ (* beats (get amounts amount) x) all)) ps)))

(defn led
  "The result with an alto and a tenor that the figures lead. figures: [{:id :pattern :moves}], the first the piece's main one. how {:amount \"none\" | \"bach\" | \"more\" :graces (may they have double neighbours and
   notes come to by leap?) :seed :order (the phrase that they make: nil, the usual one; \"none\"; or [a figure's place …], by hand)}. {… :lines :lead [a beat: {:figure (its place) :kin (it does not go
   as it is) :voice :rhythm :moves} or nil] :order (the phrase, or nil) :orders (`orders-of`, the first ones) :phrased [{:from :voice}] :told [{:id :on (beats it leads as it is) :all (those too where a phrase has changed one of its moves) :asked}]}. As it was, where no way goes through."
  [P r figures how]
  (let [{:keys [amount seed]} how graces? (not (== (:graces how) false)) figs (.slice (or figures []) 0 (count PARTS)) T (:T P)]
    (if (or (empty? figs) (nil? (:voices (:setting r))) (== (get amounts (or amount "bach")) 0) (> (count (:lines r)) 4)) (assoc r :lead nil :order nil :orders [] :phrased [] :told [])
        (let [G (ground P r) end (:end G) n (count figs) by-hand (js/Array.isArray (:order how)) phrased (if by-hand (and (> (count (:order how)) 1) (every? (fn [f] (and (js/Number.isInteger f) (>= f 0) (< f n))) (:order how))) (and (not (== (:order how) "none")) (> n 1)))
              kins (if phrased (mapv kin-of figs) [])
              goes-of (mapv (fn [q] (if (< q end) (into (mapv (fn [f] (goings P r G f q graces?)) figs) (mapv (fn [ks] (vec (mapcat (fn [f] (goings P r G f q graces?)) ks))) kins)) [])) (range (dec T)))
              beats (mapv (fn [q] (crossings P r G q (nth goes-of q) (if (nil? (:stays how)) STAYS (:stays how)) (if (nil? (:returns how)) RETURNS (:returns how)))) (range (dec T)))
              could (if phrased (.slice (vec (filterv (fn [x] (> (:on x) 1)) (orders-of (mapv (fn [gs] (if (empty? gs) gs (mapv (fn [i] (into (vec (nth gs i)) (nth gs (+ n i)))) (range n)))) goes-of) figs end LONG))) 0 OFFERED) [])
              order (cond (not phrased) nil by-hand (vec (:order how)) :else (:order (nth could 0 nil))) orders (if order [order] []) bonus (if (nil? (:bonus how)) BONUS (:bonus how))
              asked (parts-of (count figs) end (or amount "bach")) firsts (mapv :cost (:places (nth (:beats G) 0)))
              ;; one way of all those there are: each figure is worth a little more or less on each beat, by chance
              luck (mapv (fn [q] (let [rnd (h/random (+ (* 7919 (or seed 1)) (* 613 (inc q))))] (mapv (fn [_] (- (js/Math.log (- (js/Math.log (max 1e-9 (rnd))))))) figs))) (range (dec T)))
              count-in (fn [way] (reduce (fn [out [q k]] (let [f (aget (:figure (nth beats q)) k)] (when (and (>= f 0) (< f n)) (aset out f (inc (nth out f)))) out)) (mapv (fn [_] 0) figs) (map-indexed vector way)))
              ;; and all of them so much that each leads on as many beats as is asked
              found (loop [i 0 much (mapv (fn [_] 1.5) figs) best nil]
                      (let [way (walk beats firsts (fn [q] (mapv (fn [w x] (+ w (* 0.7 x))) much (nth luck q))) orders bonus KIN) in (when way (:in way)) way (when way (:way way)) had (when way (count-in way)) miss (when way (reduce + 0 (mapv (fn [a b] (js/Math.abs (- a b))) had asked))) best (if (and way (or (nil? best) (< miss (:miss best)))) {:way way :in in :had had :miss miss} best)]
                        (if (or (nil? way) (== i 11) (< (:miss best) (* 0.5 (count figs)))) best
                            (recur (inc i) (mapv (fn [w a b] (max -8 (min 9 (+ w (* (if (< i 6) 1 0.5) (js/Math.log (/ (+ b 0.5) (+ a 0.5)))))))) much had asked) best))))]
          (if (nil? found) (assoc r :lead nil :order nil :orders [] :phrased [] :told [])
              (let [way (:way found) places-at (fn [q] (if (== q 0) (aget (:a (nth beats 0)) (nth way 0)) (aget (:b (nth beats (dec q))) (nth way (dec q)))))
                    lead (mapv (fn [q] (when (< q (dec T)) (let [X (nth beats q) k (nth way q) x (aget (:figure X) k) f (if (< x n) x (- x n)) g (aget (:go X) k)] (when (>= f 0) {:figure f :kin (>= x n) :voice (:voice g) :rhythm (:pattern (nth figs f)) :moves (:moves g) :rests (and (p/late? (:pattern (nth figs f))) (== (nth (:moves g) 0) 0))})))) (range T))
                    line-of (fn [v]
                              (reduce (fn [out q]
                                        (let [b (nth (:beats G) q) x (nth (:places b) (places-at q)) s (nth (:s x) v) midi (nth (:m x) v) k (.findLastIndex (:chords r) (fn [c] (<= (:slot c) q))) had (.at out -1) L (nth lead q)]
                                          (if (and had (== (:midi had) midi) (== (:chord had) k) (not (and L (== (:voice L) v) (:rests L)))) (do (aset had "len" (+ (:len had) l/BEAT)) out)
                                              (do (.push out {:midi midi :chord k :at (* l/BEAT q) :len l/BEAT :fifths (aget (:letters (:chord b)) (mod s 7)) :tie false}) out))))
                                      [] (range T)))]
                (assoc r :lead lead :order order :orders could :phrased (phrases-in (:in found) lead) :told (mapv (fn [f a b i] {:id (:id f) :on a :asked b :all (count (filterv (fn [x] (and x (== (:figure x) i))) lead))}) figs (:had found) asked (range n))
                       :lines (vec (map-indexed (fn [v line] (if (or (== v 1) (== v 2)) (line-of v) line)) (:lines r))))))))))
