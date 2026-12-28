;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 97 · harmony: what the chords under a chorale's long notes can be, a chord a quarter at most
;; (discussions #342, #353). The chords are Study 95's readings in one key, and the dominants of its other degrees; how
;; often one follows another is counted in Bach's chorales (steps.edn).
;;
;;   a chord   {:id "V7/V" :place [key degree] :target the chord it is the dominant of, or nil :tones [fifths] :pcs}
;;   a wish    what a line asks of the harmony, a quarter at a time: {:ok [[may chord c go on sounding here?]]
;;             :begins [[may it begin here?]] :needs [[the letter the chord before must have, for a suspension, or -1]]}
;;   a lean    where the melody has more than one note in a quarter, which of them the chord has: "both", the "first" (the second
;;             passes) or the "second" (the first is an appoggiatura)
;;   a rhythm  how readily the chord changes at each quarter: 1 on a beat, less off it, 0 where it may not
;;   a world   every way that keeps the wishes, counted exactly, by its number of chords: from it a way is the
;;             likeliest, or is drawn, each way as often as its share
;;
;; The likeliest way of all is made of the likeliest steps, and in tonal music these are V–I and I–V: with many chords
;; under a long note it goes round in them, which Bach does not. A way that is drawn goes back as often as he does.

(ns harmony
  (:require ["../../75-voice/kairotic/edn.mjs" :refer [readEdn readText]]
            ["../../95-modulation/kairotic/ways.mjs" :as w]
            ["../../95-modulation/kairotic/sound.mjs" :as s]
            ["../../89-elaboration/kairotic/tonal.mjs" :as t]))

(def steps (readEdn (js-await (readText (js/URL. "../steps.edn" js/import.meta.url)))))

(def ^:private degrees
  "Where the other keys are: a degree → [its place over the tonic in fifths, its mode]."
  {"major" {"ii" [2 "minor"] "iii" [4 "minor"] "IV" [-1 "major"] "V" [1 "major"] "vi" [3 "minor"]}
   "minor" {"iv" [-1 "minor"] "III" [-3 "major"] "V" [1 "major"] "VI" [-4 "major"] "VII" [-2 "major"]}})

(defn letter "The letter of a place on the line of fifths, C 0 … B 6." [f] (mod (* 4 f) 7))
(defn accidental "Its sharps, or its flats below 0." [f] (js/Math.floor (/ (inc f) 7)))

(defn- chord-of-id "A chord of a key, from its name in it." [key id]
  (let [mode (:mode key) [d of] (.split id "/")
        place (cond of (let [[f m] (get (get degrees mode) of)] [(:name (t/key_of (+ (:tonic key) f) m)) d])
                    (and (== mode "minor") (== id "I")) [(:name (t/key_of (:tonic key) "major")) "I"]
                    :else [(:name key) d])
        tones (s/tones (w/chord_of (w/read_name (nth place 0)) (nth place 1)))]
    {:id id :place place :target (or of nil) :tones tones :pcs (mapv t/fifths_pc tones)
     :letters (into {} (map (fn [f] [(letter f) f]) tones))}))
(defn chords "The chords of a key that the chorales have in it. key as read-name gives it." [key]
  (let [T (get steps (:mode key)) names (js/Set. (js/Object.keys (:steps T)))]
    (doseq [m (js/Object.values (:steps T)) k (js/Object.keys m)] (.add names k))
    (mapv (fn [id] (chord-of-id key id)) (vec names))))

(defn own "A chord's name in its own key: \"V\" of \"Eb.V\", as chords-in names it." [id] (.at (.split id ".") -1))
(defn chords-in "The chords of a key, each with the key in its id (\"Eb.V\"), so that two keys can be asked for at once." [key]
  (let [cs (chords key)
        ;; the tonic of a minor key with its major 3rd, to close on
        cs (if (and (== (:mode key) "minor") (not (some (fn [c] (== (:id c) "I")) cs))) (conj cs (chord-of-id key "I")) cs)]
    (mapv (fn [c] (assoc c :id (str (:name key) "." (:id c)) :own (:id c) :of (:name key) :mode (:mode key))) cs)))
(defn key-named "The key so many fifths from another, with its mode." [home far mode] (w/read_name (:name (t/key_of (+ (:tonic home) far) mode))))
(defn door
  "What a chord of the key a phrase comes from is in the key it goes to: the chord of those with the same notes, the one Bach has most, or nil."
  [cs c to]
  (let [same (filterv (fn [d] (and (== (:of d) (:name to)) (not (== (:of c) (:of d))) (== (count (:tones d)) (count (:tones c))) (every? (fn [f] (.includes (:tones d) f)) (:tones c)) (== (nth (:tones d) 0) (nth (:tones c) 0)))) cs)
        had (fn [d] (reduce + 0 (js/Object.values (or (get (:steps (get steps (:mode d))) (:own d)) {}))))]
    (when (seq same) (reduce (fn [a b] (if (> (had b) (had a)) b a)) same))))
(def TURN "How much a way that begins in the key the last phrase closed in weighs, against one that is in its own key from the start. In the Orgelbüchlein
   they are 50 and 32 in 100 of the phrases that close in another key than the last (the rest begin elsewhere)." 1)

(defn closes
  "How a phrase can end: [{:id \"V I\" :last :before :n :share}], the most frequent in Bach first; its last chord a triad that
   has the last note, and the one before with the note that sounds then. Under three times in all the chorales counted, it is left out."
  [key cs pc pc-before]
  (let [T (get steps (:mode key)) by (into {} (map (fn [c] [(:id c) c]) cs))
        all (filterv (fn [[k n]] (let [[a b] (.split k " ") c (get by b)] (and (get by a) c (== (count (:tones c)) 3) (>= n 3) (.includes (:pcs c) pc) (.includes (:pcs (get by a)) pc-before)))) (js/Object.entries (:closes T)))
        sum (reduce + 0 (map (fn [e] (nth e 1)) all))]
    (vec (sort-by (fn [x] (- (:n x))) (mapv (fn [[k n]] (let [[a b] (.split k " ")] {:id k :before a :last b :n n :share (/ n sum)})) all)))))

(defn both "Two wishes at once." [a b]
  (cond (nil? a) b (nil? b) a
        :else {:ok (mapv (fn [x y] (mapv (fn [p q] (and p q)) x y)) (:ok a) (:ok b))
               :begins (mapv (fn [x y] (mapv (fn [p q] (and p q)) x y)) (:begins a) (:begins b))
               :needs (mapv (fn [x y] (mapv (fn [p q] (max p q)) x y)) (:needs a) (:needs b))}))

;; ───────── the ways ─────────

(defn follows?
  "May chord b come after a? A dominant with its 7th goes where the 7th can fall a step and its leading tone can rise, or
   fall to the 5th: Bach's quarters also have a 7th that only passed, whose chord these longer ones would leave hanging."
  [a b]
  (or (< (count (:tones a)) 4)
      (let [[_ third _ seventh] (:pcs a) has (fn [pc] (.includes (:pcs b) (mod pc 12)))]
        (and (or (has (+ seventh 11)) (has (+ seventh 10))) (or (has (inc third)) (has (+ third 8)))))))

(def LEANS "How much a chord weighs that has both notes of the melody's in a quarter, only the first, or only the second, so that they come as often as in Bach:
   18, 75 and 7 in 100 (1,379 quarters of the chorales counted, against the chord of their other voices on the beat)."
  {:both 7 :first 1 :second 0.03})
(defn lean "Which of the notes that the melody has in a quarter (pitch classes, the one on the beat first) a chord has: \"both\", \"first\", \"second\" or nil." [chord notes]
  (let [has (fn [pc] (.includes (:pcs chord) pc))]
    (cond (every? has notes) "both" (has (nth notes 0)) "first" (has (.at notes -1)) "second")))

(defn- preparing "From one quarter to the next: may the same chord go on, or another begin?" [cs wish]
  (fn [x from c]
    (cond (nil? wish) true
          (== from c) (aget (aget (:ok wish) x) c)
          :else (and (aget (aget (:begins wish) x) c) (let [l (aget (aget (:needs wish) x) c)] (or (< l 0) (some? (aget (:letters (nth cs from)) l))))))))
(defn- rhythm-of [rhythm end] (fn [x] (cond (== x end) 1 (nil? rhythm) 1 :else (nth rhythm x))))
(defn- asked "A question made ready: the steps out of each chord, what fits where, and what a suspension needs."
  [q]
  (let [{cs :chords key :key pcs :pcs last-len :last close :close wish :wish rhythm :rhythm from :from settled :settled} q pins (or (:pins q) {}) inside (or (:inside q) []) leans (or (:leans q) {})
        T (count pcs) C (count cs) end (- T last-len)
        at (fn [id] (.findIndex cs (fn [c] (== (:id c) id)))) final (at (:last close)) before (at (:before close))
        ;; the steps: [to, share] from each chord
        within (fn [c] (let [name (fn [id] (if (:own c) (str (:of c) "." id) id))
                             m (filterv (fn [[id _]] (follows? c (nth cs (at (name id))))) (js/Object.entries (or (get (:steps (get steps (or (:mode c) (:mode key)))) (or (:own c) (:id c))) {}))) all (reduce + 0 (map (fn [e] (nth e 1)) m))]
                         (mapv (fn [[id n]] [(at (name id)) (/ n all)]) m)))
        ;; from the key it comes from, a chord that is also of its own goes on as that one does: there the phrase turns, once
        old? (fn [c] (and (some? from) (== (:of c) (:name from))))
        out (mapv (fn [c] (let [d (when (old? c) (door cs c key))] (if d (vec (concat (within c) (within d))) (within c)))) cs)
        wished (fn [x c] (or (nil? wish) (nth (nth (:ok wish) x) c) (nth (nth (:begins wish) x) c)))
        ;; the two chords of the close follow one another in Bach, whatever the steps say
        out (if (or (< before 0) (not settled) (some (fn [e] (== (nth e 0) final)) (nth out before))) out (assoc out before (conj (nth out before) [final 1])))
        fits (mapv (fn [x]
                     (mapv (fn [c]
                             (js/Boolean (and (if-let [notes (nth inside x nil)] (let [l (lean (nth cs c) notes)] (and l (or (nil? (aget leans x)) (== (aget leans x) l)))) (.includes (:pcs (nth cs c)) (nth pcs x)))
                                              (wished x c)
                                              (or (nil? (aget pins x)) (== (aget pins x) (:id (nth cs c))))
                                              (or (< x end) (== c final))
                                              (or (not (== x (dec end))) (== c before)))))
                           (range C)))
                   (range T))
        prepared (preparing cs wish)
        may (rhythm-of rhythm end)
        begins (fn [c] (let [starts (:starts (get steps (or (:mode c) (:mode key))))] (* (if (old? c) TURN 1) (/ (or (get starts (or (:own c) (:id c))) 0) (reduce + 0 (js/Object.values starts))))))]
    {:T T :C C :out out :fits fits :prepared prepared :may may :end end :chords cs
     :weighs (mapv (fn [x] (if-let [notes (nth inside x nil)] (mapv (fn [c] (or (get LEANS (or (lean c notes) "none")) 0)) cs) nil)) (range T))
     :shares (mapv begins cs)
     :first (mapv (fn [c i] (if (and wish (not (nth (nth (:begins wish) 0) i))) 0 (begins c))) cs (range C))}))
(defn- asked-again "The same question with another wish and another rhythm: what does not hang on them is not worked out again. A chord fits by a function." [A q]
  (let [{:keys [wish rhythm]} q {:keys [chords end shares fits]} A]
    (assoc A :prepared (preparing chords wish) :may (rhythm-of rhythm end)
           :fits (fn [x c] (and (aget (aget fits x) c) (or (nil? wish) (aget (aget (:ok wish) x) c) (aget (aget (:begins wish) x) c))))
           :first (mapv (fn [p i] (if (and wish (not (nth (nth (:begins wish) 0) i))) 0 p)) shares (range (count shares))))))

(defn- counts-back "How many ways go on from each chord at x, when nxt has them for the quarter after." [{:keys [C out prepared may]} fit? x nxt]
  (let [row (js/Array. C) change (> (may (inc x)) 0)]
    (doseq [c (range C)]
      (when (fit? x c)
        (let [n (volatile! (or (and (aget nxt c) (prepared (inc x) c c) (aget nxt c)) 0))]
          (when change (doseq [e (aget out c)] (let [j (aget e 0) g (aget nxt j)] (when (and g (prepared (inc x) c j)) (vswap! n + g)))))
          (when (> @n 0) (aset row c @n)))))
    row))
(defn counted
  "How many ways there are, kept so that a wish over a few quarters can be tried without counting it all again (tried)."
  [q]
  (let [{:keys [T C out prepared may first fits] :as A} (asked q) fit? (fn [x c] (aget (aget fits x) c)) B (js/Array. T) F (js/Array. T)]
    (aset B (dec T) (mapv (fn [ok] (if ok 1 nil)) (nth fits (dec T))))
    (loop [x (- T 2)] (when (>= x 0) (aset B x (counts-back A fit? x (aget B (inc x)))) (recur (dec x))))
    (aset F 0 (mapv (fn [c] (if (and (fit? 0 c) (> (nth first c) 0)) 1 nil)) (range C)))
    (doseq [x (range 1 T)]
      (let [row (js/Array. C) was (aget F (dec x)) change (> (may x) 0)
            to (fn [c j g] (when (and (fit? x j) (prepared x c j)) (aset row j (+ (or (aget row j) 0) g))))]
        (doseq [c (range C)] (let [g (aget was c)] (when g (to c c g) (when change (doseq [e (aget out c)] (to c (aget e 0) g))))))
        (aset F x row)))
    {:A A :B B :F F}))
(defn tried
  "How many ways there are when q asks the same as what was counted but between the quarters a and b (b not in it)."
  [K q a b]
  (let [{:keys [A B F]} K {:keys [T C]} A A2 (asked-again A q) fits (:fits A2) fit? (fn [x c] (fits x c))
        start (loop [x (dec b) row (if (== b T) nil (aget B b))]
                (cond (nil? row) (recur (- T 2) (mapv (fn [c] (if (fit? (dec T) c) 1 nil)) (range C)))
                      (< x a) row
                      :else (recur (dec x) (counts-back A2 fit? x row))))]
    (if (== a 0)
      (reduce + 0 (map (fn [c] (if (> (nth (:first A2) c) 0) (or (aget start c) 0) 0)) (range C)))
      ;; into the window, from what comes before it
      (let [into-it (counts-back A2 (fn [_ c] (some? (aget (aget F (dec a)) c))) (dec a) start)]
        (reduce + 0 (map (fn [c] (* (or (aget (aget F (dec a)) c) 0) (or (aget into-it c) 0))) (range C)))))))

(defn stand
  "Every way at once, whatever its number of chords: {:count :mass :through [[{:id :count :mass} …] a quarter]}, how many
   have each chord sounding at each quarter, and what share of the likelihood they carry. brief: only :count."
  [q brief]
  (let [{:keys [T C out fits prepared may first weighs]} (asked q) weigh (fn [x c] (let [w (nth weighs x)] (if w (nth w c) 1)))
        make (fn [] (mapv (fn [_] (js/Array. C)) (range T))) B (make) F (make)]
    (doseq [c (range C)] (when (nth (nth fits (dec T)) c) (aset (nth B (dec T)) c [1 (weigh (dec T) c)])))
    (loop [x (- T 2)]
      (when (>= x 0)
        (doseq [c (range C)]
          (when (nth (nth fits x) c)
            (let [r [0 0] nxt (nth B (inc x)) held (aget nxt c)]
              (when (and held (prepared (inc x) c c)) (aset r 0 (nth held 0)) (aset r 1 (nth held 1)))
              (when (> (may (inc x)) 0)
                (doseq [[j p0] (nth out c)]
                  (let [g (aget nxt j) p (* p0 (may (inc x)))] (when (and g (prepared (inc x) c j)) (aset r 0 (+ (nth r 0) (nth g 0))) (aset r 1 (+ (nth r 1) (* p (nth g 1))))))))
              (when (> (nth r 0) 0) (aset (nth B x) c [(nth r 0) (* (weigh x c) (nth r 1))])))))
        (recur (dec x))))
    (let [firsts (filterv (fn [c] (and (aget (nth B 0) c) (> (nth first c) 0))) (range C)) n (reduce + 0 (map (fn [c] (nth (aget (nth B 0) c) 0)) firsts))]
      (if brief
        {:count n}
        (let [mass (reduce + 0 (map (fn [c] (* (nth first c) (nth (aget (nth B 0) c) 1))) firsts))]
          (doseq [c firsts] (aset (nth F 0) c [1 (nth first c)]))
          (doseq [x (range 1 T) c (range C)]
            (let [g (aget (nth F (dec x)) c)]
              (when g
                (let [g [(nth g 0) (* (weigh (dec x) c) (nth g 1))] to (fn [j p] (when (and (aget (nth B x) j) (prepared x c j))
                                     (let [r (or (aget (nth F x) j) [0 0])] (aset (nth F x) j [(+ (nth r 0) (nth g 0)) (+ (nth r 1) (* p (nth g 1)))]))))]
                  (to c 1) (when (> (may x) 0) (doseq [[j p] (nth out c)] (to j (* p (may x)))))))))
          {:count n :mass mass
           :through (mapv (fn [x] (vec (sort-by (fn [a] (- (:mass a))) (keep (fn [c] (let [f (aget (nth F x) c) b (aget (nth B x) c)] (when (and f b) {:id (:id (nth (:chords q) c)) :count (* (nth f 0) (nth b 0)) :mass (/ (* (nth f 1) (nth b 1)) mass)}))) (range C))))) (range T))})))))

(defn world
  "Every way under a cantus, counted. q: {:chords :key :pcs [the cantus's pitch class, a quarter at a time] :last (the
   quarters of its last note) :close {:before :last} :wish :pins {quarter chord-id} :rhythm}.
   Gives {:q :T :N :total (every way) :numbers [{:number :count}]} and the sums a way is read from."
  [q]
  (let [{:keys [T C out fits prepared may weighs] first-share :first} (asked q) weigh (fn [x c] (let [w (nth weighs x)] (if w (nth w c) 1)))
        ;; G[x][k][c]: with chord c sounding at x and k more to come, [how many ways go on, their shares summed, the best share]
        G (mapv (fn [_] (mapv (fn [_] (js/Array. C)) (range T))) (range T))]
    (loop [x (dec T)]
      (when (>= x 0)
        (doseq [k (range 0 (- T x)) c (range C)]
          (when (nth (nth fits x) c)
            (if (== x (dec T))
              (aset (nth (nth G x) 0) c [1 (weigh x c) (weigh x c)])
              (let [r [0 0 0] nxt (nth G (inc x)) held (aget (nth nxt k) c)]
                (when (and held (prepared (inc x) c c)) (aset r 0 (nth held 0)) (aset r 1 (nth held 1)) (aset r 2 (nth held 2)))
                (when (and (> k 0) (> (may (inc x)) 0))
                  (doseq [[j p0] (nth out c)]
                    (let [g (aget (nth nxt (dec k)) j) p (* p0 (may (inc x)))]
                      (when (and g (prepared (inc x) c j))
                        (aset r 0 (+ (nth r 0) (nth g 0))) (aset r 1 (+ (nth r 1) (* p (nth g 1)))) (aset r 2 (js/Math.max (nth r 2) (* p (nth g 2))))))))
                (when (> (nth r 0) 0) (aset (nth (nth G x) k) c [(nth r 0) (* (weigh x c) (nth r 1)) (* (weigh x c) (nth r 2))]))))))
        (recur (dec x))))
    (let [numbers (filterv (fn [x] (> (:count x) 0))
                           (mapv (fn [k] {:number (inc k) :count (reduce + 0 (map (fn [c] (let [g (aget (nth (nth G 0) k) c)] (if (and g (> (nth first-share c) 0)) (nth g 0) 0))) (range C)))}) (range T)))]
      {:q q :T T :C C :out out :prepared prepared :may may :first first-share :G G :numbers numbers :total (reduce + 0 (map :count numbers))})))

(defn random "Numbers from 0 to 1 that a seed says again." [seed]
  (let [a (volatile! (bit-or seed 0))]
    (fn [] (vswap! a (fn [x] (bit-or (+ x 0x6D2B79F5) 0)))
      (let [v @a t (js/Math.imul (bit-xor v (unsigned-bit-shift-right v 15)) (bit-or 1 v)) t (bit-xor (+ t (js/Math.imul (bit-xor t (unsigned-bit-shift-right t 7)) (bit-or 61 t))) t)]
        (/ (unsigned-bit-shift-right (bit-xor t (unsigned-bit-shift-right t 14)) 0) 4294967296)))))

(defn way
  "A way with a number of chords: one chord a quarter. likeliest: the one whose steps are Bach's most usual; or drawn by
   rnd, each way as often as the product of its steps' shares. nil when there is none."
  [W number likeliest rnd]
  (let [{:keys [T C out prepared may G]} W share (if likeliest 2 1)
        pick (fn [opts] (let [all (reduce + 0 (map (fn [o] (nth o 2)) opts))]
                          (cond (== all 0) nil
                                likeliest (reduce (fn [a b] (if (> (nth b 2) (nth a 2)) b a)) opts)
                                :else (let [r (* all (rnd))] (loop [i 0 s 0] (let [s2 (+ s (nth (nth opts i) 2))] (if (or (< r s2) (== i (dec (count opts)))) (nth opts i) (recur (inc i) s2))))))))
        k0 (dec number) first-pick (when (< k0 T) (pick (vec (keep (fn [c] (let [g (aget (nth (nth G 0) k0) c)] (when (and g (> (nth (:first W) c) 0)) [c k0 (* (nth (:first W) c) (nth g share))]))) (range C)))))]
    (when first-pick
      (loop [x 1 c (nth first-pick 0) k k0 cs [(nth first-pick 0)]]
        (if (== x T)
          (mapv (fn [i] (:id (nth (:chords (:q W)) i))) cs)
          (let [nxt (nth G x) held (aget (nth nxt k) c)
                opts (vec (concat (if (and k (> k 0) (> (may x) 0)) (keep (fn [[j p]] (let [g (aget (nth nxt (dec k)) j)] (when (and g (prepared x c j)) [j (dec k) (* p (may x) (nth g share))]))) (nth out c)) [])
                                  (if (and held (prepared x c c)) [[c k (nth held share)]] [])))
                o (pick opts)]
            (recur (inc x) (nth o 0) (nth o 1) (conj cs (nth o 0)))))))))

(defn label "A chord's name as it is written." [id] (.replace (.replace (own id) "-dorian" "") "vii" "vii°"))

(defn spans "A way as the chords that sound: [{:slot :len (quarters) :id :place :door :broken}], as Study 96 has them." [key cs ids]
  (let [by (into {} (map (fn [c] [(:id c) c]) cs)) out []]
    (doseq [[x id] (map-indexed vector ids)]
      (let [had (.at out -1) c (get by id)]
        (if (and had (== (:id had) id))
          (aset had "len" (inc (:len had)))
          ;; a chord that its own dominant leads to is read there as that key's tonic, and again in its own
          (let [d (when had (get by (:id had))) root (nth (:tones c) 0)
                led (when (and d (some? (:target d)) (nil? (:target c)))
                      (let [k (w/read_name (nth (:place d) 0)) tonic (if (== (:mode k) "minor") "i" "I") at (w/chord_of k tonic)]
                        (when (and (== (:tonic k) root) (== at (w/chord_of (w/read_name (nth (:place c) 0)) (nth (:place c) 1)))) [(:name k) tonic])))]
            (.push out {:slot x :len 1 :id id :label (label id) :place (if led {:in led :as (:place c)} {:in (:place c)}) :door false :broken nil})))))
    out))

(defn going-back "How often a way goes back to the chord it has just left: {:back :of}." [ids]
  (let [xs (filterv some? (map-indexed (fn [i x] (if (and (> i 0) (== x (nth ids (dec i)))) nil x)) ids))]
    {:back (count (filterv (fn [i] (== (nth xs i) (nth xs (- i 2)))) (range 2 (count xs)))) :of (max 0 (- (count xs) 2))}))
