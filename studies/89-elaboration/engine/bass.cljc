;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 89 · step 2, the whole bass (discussion #731).
;;
;; Under each phrase, the bass from its first quarter to the fermata, inside what step 1 chose: the cadence's key, the
;; bass of its last two quarters and the chords over them. What step 1 left as holes this step fills: the quarter before
;; the cadence (any bass the cadence's formula admits there: its family) and the register of every note (step 1 chose
;; pitch classes, not octaves).
;;
;; The candidates come from the bridge of Study 63 (studies/76-continuo/kairotic/under.mjs): the lattice of every bass
;; and chord under the soprano, with the costs counted from Bach's chorales, step 1's choices given to it as what each
;; quarter must be (allowAt, keysAt). Its best lines, drawn, are this step's candidates; the named rules below read what
;; each of the bridge's costs weighs along a line, grouped as a musician would name them, so each can be weighed or
;; switched off on the page. A rule's weight re-ranks the lines the bridge drew; it does not draw new ones (that is the
;; bridge's own weights, which this step leaves as Study 76 tuned them).

(ns bass
  (:require ["./core.mjs" :as core]
            ["./tonal.mjs" :as t]
            ["./cadences.mjs" :as cad]
            ["./schemata.mjs" :as sch]
            ["../../76-continuo/kairotic/under.mjs" :as under]
            ["./figures.mjs" :as fig]
            ["../../76-continuo/kairotic/continuo.mjs" :as continuo]
            ["./voices.mjs" :as voices]
            ["../../93-tetrachord/kairotic/skeleton.mjs" :as skel]
            ["./moulds.mjs" :as md]))

(def names
  "The bridge's names of the twelve tonics (a key is written \"F# major\", \"Bb minor\")."
  ["C" "C#" "D" "Eb" "E" "F" "F#" "G" "Ab" "A" "Bb" "B"])

(defn key-text "A key as the bridge writes it." [k] (str (nth names (t/tonic-pc k)) " " (:mode k)))

(defn bridge-key "A key as the bridge reads it." [k] {:tonic (nth names (t/tonic-pc k)) :mode (:mode k)})

(defn root-pc "The pitch class of chord name ch's root in key k (nil for a name with no root in tonal.cljc)." [k ch]
  (when-let [r (get t/roots ch)] (t/pc (+ (t/semis r) (t/tonic-pc k)))))

;; ───────── what step 1 left open ─────────

(defn quarters
  "The quarters of a phrase of n quarters that a cadence fills, its last chord arriving hold quarters before the end:
   [antepenultimate penultimate last …held]."
  [n hold]
  (vec (range (- n 3 hold) n)))

(defn members
  "The cadences of cad's family: every candidate of step 1 of the same formula (same key, type, figure, hold and last
   two basses), which is what step 1 chose; which member, this step's."
  [ctx place c]
  (let [home (:key (:given ctx))
        all (cad/per-place ctx place "candidates" home (fn [] (cad/candidates home (:soprano place))))
        same? (fn [x] (and (== (:name (:key x)) (:name (:key c))) (== (:type x) (:type c)) (== (:formula x) (:formula c))
                           (== (:figure x) (:figure c)) (== (:hold x) (:hold c))
                           (== (nth (:bass x) 1) (nth (:bass c) 1)) (== (nth (:bass x) 2) (nth (:bass c) 2))))]
    (filterv same? all)))

(defn step1-ctx
  "The context step 1 judged phrase i in (what the cadences before it chose, the plan), for judging its members again."
  [ctx place style]
  (let [i (:index ctx)]
    (assoc ctx :chosen (subvec (vec (:cadences (:fixed ctx))) 0 i) :pinned {} :place place :style style)))

(defn member-costs
  "What step 1 charges each member of cad's family, by the pitch class of its bass before the cadence: the cheapest
   member over that note, judged again by step 1's rules (cstep's) in style; a member a hard rule refuses is left out.
   {pc cost}, kept for the phrase, the cadence and the style."
  [cstep ctx place c style]
  (cad/per-place ctx place (str "members " (:id c) " " (js/JSON.stringify (clj->js style))) (:key c)
                 (fn []
                   (let [cx (step1-ctx ctx place style)
                         st (core/effective style (:rules cstep))]
                     (reduce (fn [m x]
                               (let [j (core/judge (:rules cstep) st cx x) pc (first (:abs x))]
                                 (if (or (:refused j) (and (contains? m pc) (<= (get m pc) (:cost j)))) m (assoc m pc (:cost j)))))
                             {} (members ctx place c))))))

(defn family
  "The pitch classes the bass may take on the quarter before the cadence: those of the members of cad's family that
   step 1's rules do not refuse (as the style has them by default), and cad's own."
  [cstep ctx place c]
  (vec (distinct (conj (map js/Number (keys (member-costs cstep ctx place c {:weights {} :off [] :on []}))) (first (:abs c))))))

(defn constraints
  "What each of the cadence's quarters must be for the bridge: {quarter (fn [state] → bool)}, and their keys. With
   loose, the bass alone (no chord over it): where the bridge has no line under the chords step 1 chose."
  [cstep ctx place c loose extra]
  (let [n (count (:soprano place)) h (or (:hold c) 0) [q0 q1 q2 & held] (quarters n h)
        k (:key c) [_ p f] (:abs c)
        pen-roots (set (keep #(root-pc k %) (nth (:chords c) 1)))
        fin-root (root-pc k (first (nth (:chords c) 2)))
        fam (set (family cstep ctx place c))
        pc-of (fn [st] (t/pc (:b st)))
        allow (into {q0 (fn [st] (contains? fam (pc-of st)))
                     q1 (fn [st] (and (== (pc-of st) p) (or loose (empty? pen-roots) (contains? pen-roots (:root st)))))
                     q2 (fn [st] (and (== (pc-of st) f) (or loose (nil? fin-root) (== (:root st) fin-root))))}
                    (map (fn [q] [q (fn [st] (== (pc-of st) f))]) held))
        kt (key-text k)]
    ;; extra: what a schema asks of the quarters before the cadence ({quarter (fn [state] → bool)})
    {:allowAt (merge-with (fn [f g] (fn [st] (and (f st) (g st)))) allow (or extra {}))
     :keysAt (into {} (map (fn [q] [q kt]) (quarters n h))) :family fam}))

;; ───────── the bridge's lines ─────────

(def draws "How many lines the bridge draws for a phrase (the distinct ones are the candidates)." 32)
(def schema-draws "How many it draws through each schema's placement." 8)
(def mould-draws "How many it draws through each mould's placement (few draws keep to all a mould asks)." 32)
(def schema-places "How many placements of the partimento's schemata are written under a phrase, at most." 6)

(defn line-cost "What a line costs in the bridge, under its weights w: each part times its weight." [w parts]
  (reduce (fn [acc [k v]] (+ acc (* (or (aget w k) 0) v))) 0 (js/Object.entries parts)))

;; ───────── what a line is like: its traits ─────────
;; Traits describe; they do not judge: they are read from a line and shown beside Bach's, and weigh nothing.

(def kind-intervals {"" [0 4 7] "m" [0 3 7] "°" [0 3 6] "+" [0 4 8] "7" [0 4 7 10] "m7" [0 3 7 10] "maj7" [0 4 7 11]
                     "°7" [0 3 6 9] "ø7" [0 3 6 10]})
(def note-pc {"C" 0 "C#" 1 "Db" 1 "D" 2 "D#" 3 "Eb" 3 "E" 4 "F" 5 "F#" 6 "Gb" 6 "G" 7 "G#" 8 "Ab" 8 "A" 9 "A#" 10 "Bb" 10 "B" 11})

(defn scale-of "The pitch classes of key k's scale (in minor the natural one with ⑥ and ⑦ raised as well)." [k]
  (set (map #(t/pc (+ (t/tonic-pc k) %)) (if (== (:mode k) "minor") [0 2 3 5 7 8 9 10 11] [0 2 4 5 7 9 11]))))

(defn applied?
  "Is a chord ({:root pc :kind}) an applied dominant in key k: a dominant's kind (major, 7th, diminished) with a note
   outside k's scale, and not k's own V or vii."
  [k scale root kind]
  (and (contains? #{"" "7" "°" "°7" "ø7"} kind)
       (not (contains? #{(t/pc (+ (t/tonic-pc k) 7)) (t/pc (+ (t/tonic-pc k) 11))} root))
       (some #(not (contains? scale (t/pc (+ root %)))) (get kind-intervals kind))))

(defn traits
  "What a bass line under a soprano is like, in key k: notes outside the key's scale (:chromatic), applied dominants
   over it (:applied, from chords [{:root pc :kind}] where the chords are known, else nil), how often it moves by
   step, leaps or an octave, against the soprano (:contrary) or with it in 3rds, 6ths or 10ths (:parallel), its range in
   semitones and how many pitch classes it has."
  [k soprano bass chords]
  (let [sc (scale-of k) n (dec (count bass))
        moves (map (fn [t] [(- (nth bass t) (nth bass (dec t))) (- (nth soprano t) (nth soprano (dec t))) t]) (range 1 (count bass)))
        imp #{3 4 8 9}
        cnt (fn [f] (count (filter f moves)))]
    {:chromatic (count (remove #(contains? sc (t/pc %)) bass))
     :applied (when chords (count (filter (fn [c] (applied? k sc (:root c) (:kind c))) chords)))
     :steps (cnt (fn [[d]] (<= 1 (js/Math.abs d) 2)))
     :leaps (cnt (fn [[d]] (> (js/Math.abs d) 2)))
     :octaves (cnt (fn [[d]] (== 12 (js/Math.abs d))))
     :contrary (cnt (fn [[d ds]] (and (not= d 0) (not= ds 0) (not= (js/Math.sign d) (js/Math.sign ds)))))
     :parallel (cnt (fn [[d ds t]] (and (not= d 0) (not= ds 0) (== (js/Math.sign d) (js/Math.sign ds))
                                       (contains? imp (t/pc (- (nth soprano (dec t)) (nth bass (dec t)))))
                                       (contains? imp (t/pc (- (nth soprano t) (nth bass t)))))))
     :range (- (apply max bass) (apply min bass))
     :pcs (count (distinct (map t/pc bass)))
     :moves n}))

(defn chord-of-pcs
  "The chord a set of pitch classes spells, {:root :kind}, if it is one of kind-intervals' (a voice may leave out a
   5th): to read Bach's chords from his four voices."
  [pcs]
  (let [ps (set pcs)]
    (first (for [[kind ivs] [["7" [0 4 7 10]] ["°7" [0 3 6 9]] ["ø7" [0 3 6 10]] ["" [0 4 7]] ["m" [0 3 7]] ["°" [0 3 6]]
                             ["7" [0 4 10]] ["" [0 4]]]
                 root (range 12)
                 :let [want (set (map #(t/pc (+ root %)) ivs))]
                 :when (and (contains? ps root) (every? #(contains? want %) ps) (every? #(contains? ps %) want))]
             {:root root :kind kind}))))

(defn bach-traits
  "Bach's bass of a phrase, its traits, his chords read from his four voices (satb: [s a t b] a quarter)."
  [k satb]
  (traits k (mapv #(nth % 0) satb) (mapv #(nth % 3) satb) (vec (keep #(chord-of-pcs (map t/pc %)) satb))))

;; ───────── Bach's figures, read from his four voices ─────────

(defn- dim7-root
  "A diminished 7th's root, which its four notes do not tell: the note a semitone below where it goes (the next chord's
   root, else the next bass), else the key's ⑦, else the one chord-of-pcs read."
  [k c nxt]
  (let [rs (map #(t/pc (+ (:root c) %)) [0 3 6 9])
        to (when nxt (t/pc (- nxt 1)))
        ti (t/pc (+ (t/tonic-pc k) 11))]
    (or (first (filter #(== % to) rs)) (first (filter #(== % ti) rs)) (:root c))))

(defn bach-figures
  "Bach's figures over his bass, a quarter at a time, as the bridge writes its own (under.mjs's figureText, against the
   signature of the key k of the chorale): his chord read from his four voices (satb: [s a t b] a quarter), nil where
   they spell none of kind-intervals' chords (a passing note, a suspension)."
  [k satb]
  (let [cs (mapv #(chord-of-pcs (map t/pc %)) satb) n (count satb)]
    (vec (for [q (range n)]
           (when-let [c (nth cs q)]
             (let [nx (some (fn [u] (if-let [c2 (nth cs u)] (when (not= (:root c2) (:root c)) (:root c2)) nil)) (range (inc q) n))
                   c (if (== (:kind c) "°7") (assoc c :root (dim7-root k c nx)) c)
                   b (t/pc (nth (nth satb q) 3))
                   kind (:kind c)
                   fig (under/figureOf #js {:kind kind :root (:root c) :bass b})]
               (when fig (under/figureText (:root c) kind fig (bridge-key k)))))))))

;; ───────── how a line is spelled ─────────

(defn- raise "A letter a semitone up on its own letter: f f#, bb b." [l] (if (.endsWith l "b") (subs l 0 (dec (count l))) (str l "#")))
(defn- lower "A letter a semitone down on its own letter: b bb, f# f." [l] (if (.endsWith l "#") (subs l 0 (dec (count l))) (str l "b")))

(defn spell-line
  "A line's notes as they are written, each in the key the line is in there (keys, as the bridge names them: \"D
   minor\"): a note of the key's scale (in minor with ⑥ and ⑦ raised too) as the key spells its degree; a note outside
   it by where it goes, a semitone up as the note below raised (fi to sol, ri to mi), a semitone down as the note above
   lowered (te to la), elsewhere as the key spells it. Counted on Bach's own basses (17 941 notes, his keys): right in
   99.9 % (the key alone, 99.5 %: it wrote a leading tone as a flat, D♭ for C♯ going to D)."
  [keys bass]
  (let [n (count bass)]
    (vec (for [t (range n)]
           (let [k (t/read-key (nth keys t)) m (nth bass t)
                 nm (fn [x] (t/fifths-name (+ (:tonic k) (get t/syllables (t/deg k x)))))
                 nx (first (filter #(not= % m) (subvec bass (inc t))))
                 base (nm m)
                 l (cond (or (contains? (scale-of k) (t/pc m)) (nil? nx)) base
                         (== (- nx m) 1) (raise (nm (dec m)))
                         (== (- nx m) -1) (lower (nm (inc m)))
                         :else base)
                 l (if (seq l) l base)
                 alter (reduce + (map #(case % "#" 1 "b" -1 0) (rest l)))]
             (str l (dec (js/Math.floor (/ (- m alter) 12)))))))))

;; ───────── the lines ─────────

(defn lines
  "The bridge's lines under a phrase, inside cadence c (and through a schema's placement pl, when given): drawn with a
   fixed seed, the same bass once (its cheapest reading), cheapest first. Each {:id :bass :figures :chords :keys :parts
   :weights :cost :loose :source :traits}."
  [cstep ctx place c pl]
  (let [home (:key (:given ctx))
        dom #{"" "7" "°" "°7" "ø7"}
        extra (cond
                (:allow pl) (:allow pl)
                (:join pl)
                ;; lines from the phrase before: the first note on its last, its octave, a 4th or a 5th from it
                {0 (fn [st] (contains? #{0 5 7 12} (js/Math.abs (- (:b st) (:join pl)))))}
                :else (when pl (into {} (map-indexed (fn [j pc]
                                               (let [q (+ (:at pl) j) r (get (:roots pl) q)]
                                                 [q (if (some? r)
                                                      (fn [st] (and (== (t/pc (:b st)) pc) (== (:root st) r) (contains? dom (:kind st))))
                                                      (fn [st] (== (t/pc (:b st)) pc)))]))
                                             (:pcs pl)))))
        build (fn [loose]
                (let [{:keys [allowAt keysAt]} (constraints cstep ctx place c loose extra)]
                  (under/underBridge {:soprano (:soprano place) :key (bridge-key home) :strong (or (:strong place) [])
                                      :continuo continuo :allowAt allowAt :keysAt keysAt :learn true})))
        u0 (build false)
        loose (not (.-possible u0))
        u (if loose (build true) u0)]
    (if (not (.-possible u))
      []
      (let [r (core/rng (cond (:mould pl) (+ 1709 (* 31 (:mould pl)) (:at pl)) (:join pl) 589 (:skeleton pl) (+ 931 (:skeleton pl)) pl (+ 89 (:at pl) (* 7 (:shift pl)) (if (:applied pl) 1000 0) (* 13 (count (:id (:schema pl))))) :else 89)) w (.-weights u) best (js/Map.)]
        (dotimes [_ (cond (:mould pl) mould-draws pl schema-draws :else draws)]
          (when-let [d (.draw u r)]
            (let [id (.join (.-bass d) " ") cost (line-cost w (.-parts d))
                  chords (mapv (fn [x] {:root (get note-pc (:root x)) :kind (:kind x)}) (.-chords d))]
              (when (and (cond (or (nil? pl) (:join pl) (:skeleton pl)) true
                               (:ok pl) ((:ok pl) (vec (.-bass d)) (vec (.-chords d)))
                               (:ds pl) (fig/realizes? pl (vec (.-bass d)))
                               :else (sch/realizes? pl (vec (.-bass d))))
                         (or (not (.has best id)) (< cost (:cost (.get best id)))))
                (.set best id {:id id :bass (vec (.-bass d)) :figures (vec (.-figures d)) :chords (vec (.-chords d))
                               :keys (vec (.-keys d)) :names (spell-line (vec (.-keys d)) (vec (.-bass d))) :parts (.-parts d) :weights w :cost cost :loose loose
                               :source (cond (:mould pl) (str "mould/" (:mould-id pl)) (:join pl) "join" (:skeleton pl) (str "skeleton/" (.join (:sets pl) "+")) pl (str (:id (:schema pl)) (when (:applied pl) "+applied")) :else "bridge")
                               :source-name (cond (:mould pl) (str "mould " (:mould-name pl)) (:join pl) "bridge, from the phrase before" (:skeleton pl) (str "skeleton (" (.join (:sets pl) " and ") ")") pl (str (:name (:schema pl)) (when (:applied pl) " + applied")) :else "bridge")
                               :source-why (cond (:mould pl) (:why pl) (:join pl) (:why pl) (:skeleton pl) (:why pl) pl (or (:why pl) (sch/why pl)) :else "the bridge's commonest ways under each quarter (Study 63)")
                               :span (when (and pl (not (:join pl)) (not (:skeleton pl))) [(:at pl) (+ (:at pl) (:len pl))])
                               :tie (when (:mould pl) ((:tie pl) (vec (.-bass d)) (vec (.-chords d))))
                               :traits (traits home (:soprano place) (vec (.-bass d)) chords)})))))
        (vec (sort-by :cost (vec (.values best))))))))

(defn schema-lines
  "The lines through the partimento's schemata under a phrase (none without the partimento module in :given): the best
   placements, in the chorale's key and the cadence's, each written by the bridge; a line the bridge drew already keeps
   its first source."
  [cstep ctx place c]
  (if-let [P (:partimento (:given ctx))]
    (let [skels (or (:skeletons (:given ctx)) (sch/skeletons P))
          n (count (:soprano place)) q0 (first (quarters n (or (:hold c) 0)))
          home (:key (:given ctx))
          keys (if (== (:name home) (:name (:key c))) [home] [home (:key c)])
          pls (sch/chosen-placements P skels keys (:soprano place) (or (:strong place) []) q0 schema-places)]
      (vec (mapcat (fn [pl] (take 2 (lines cstep ctx place c pl))) pls)))
    []))

(def figure-places "How many placements of the figures of counterpoint are written under a phrase, at most." 6)

(defn figure-lines
  "The lines carrying a figure of counterpoint against the soprano (figures.cljc): the best placements, in the
   chorale's key and the cadence's, each written by the bridge."
  [cstep ctx place c]
  (let [n (count (:soprano place)) q0 (first (quarters n (or (:hold c) 0)))
        home (:key (:given ctx))
        keys (if (== (:name home) (:name (:key c))) [home] [home (:key c)])
        pls (fig/chosen keys (:soprano place) (or (:strong place) []) q0 figure-places)]
    (vec (mapcat (fn [pl] (take 2 (lines cstep ctx place c pl))) pls))))

(def skeleton-places "How many of the skeleton's lines are written under a phrase, at most." 6)
(def skeleton-width "How many ways the skeleton keeps a quarter at a time (its beam)." 150)

(defn skeleton-of
  "The skeleton's lines under a phrase (Study 93, studies/93-tetrachord/engine/skeleton.cljc): basses that the rules of
   counterpoint (canon-2, Studies 38–46) or of partimento (partimento-1, Studies 51–59, the Rule of the Octave giving
   each note its chord) allow under the soprano, note against note, a quarter a note, the cheapest by the skeleton's own
   costs; inside the cadence step 1 chose (the bass of its last quarters, and its family's before them). Each
   {:U codes :midis :pcs :cost :sets}, cheapest first, one per line of pitch classes."
  [cstep ctx place c]
  (let [home (:key (:given ctx))
        n (count (:soprano place)) h (or (:hold c) 0) [q0 q1 q2 & held] (quarters n h)
        [_ p f] (:abs c)
        fam (set (family cstep ctx place c))
        hk (bridge-key home) ck (bridge-key (:key c))
        cad-q (set (quarters n h))
        keys (mapv (fn [q] (if (contains? cad-q q) ck hk)) (range n))
        strong (let [s (or (:strong place) [])] (mapv (fn [q] (boolean (nth s q false))) (range n)))
        g (skel/givenOfLine {:key hk :midis (vec (:soprano place)) :strong strong :keys keys})
        K (:K g)
        pc-of (fn [code] (t/pc (skel/midi K code)))
        only (fn [ok] (filterv #(ok (pc-of %)) (:others g)))
        allow (into {q0 (only #(contains? fam %)) q1 (only #(== % p)) q2 (only #(== % f))}
                    (map (fn [q] [q (only #(== % f))]) held))
        J (skel/judges g {:ends [8 3 5]})
        ls (skel/bestLines g J {:width skeleton-width :allow allow})
        by-pcs (reduce (fn [m l] (let [pcs (mapv pc-of (:U l)) k (.join pcs " ")]
                                   (if (contains? m k) m (assoc m k (assoc l :pcs pcs :midis (mapv #(skel/midi K %) (:U l)))))))
                       {} ls)]
    (vec (take skeleton-places (sort-by :cost (vals by-pcs))))))

(defn skeleton-lines
  "The skeleton's lines (skeleton-of), each written by the bridge with those pitch classes on every quarter: the
   bridge chooses the chords over them and their registers."
  [cstep ctx place c]
  (let [n (count (:soprano place))]
    (vec (mapcat identity (map-indexed (fn [j l]
                   (take 1 (lines cstep ctx place c
                                  {:skeleton (inc j) :at 0 :len n :pcs (:pcs l) :sets (:sets l)
                                   :why (str "a bass the rules of " (.join (mapv #(case % "counterpoint" "counterpoint (canon-2, Studies 38–46)"
                                                                                       "partimento (partimento-1, Studies 51–59, the Rule of the Octave)") (:sets l)) " and ")
                                             " allow under the soprano, note against note (Study 93's skeleton); the bridge chose its chords and registers")})))
                 (skeleton-of cstep ctx place c))))))

;; ───────── moulds of dissonance: the prepared 7ths ─────────

(def mould-places "How many placements of the moulds of dissonance are written under a phrase, at most." 6)

(defn- chord-pcs "A drawn chord's pitch classes, root first (nil where its kind has none)." [x]
  (when-let [ivs (get kind-intervals (:kind x))]
    (let [r (get note-pc (:root x))] (when (some? r) (mapv #(t/pc (+ r %)) ivs)))))

(defn mould-placements
  "Where the moulds of dissonance (moulds.cljc) can go under a phrase, inside cadence c, in the chorale's key and the
   cadence's: on a quarter q before the cadence's penultimate, the soprano a tone of the mould's chord there (its 7th
   only if the soprano itself holds it and falls a step), and where the bass holds the 7th, the soprano not doubling
   it. The commonest moulds of Bach's first, on a strong quarter before a weak one, nearest the cadence first."
  [cstep ctx place c]
  (let [home (:key (:given ctx))
        sop (:soprano place) n (count sop) strong (or (:strong place) [])
        h (or (:hold c) 0) [q0 q1] (quarters n h) [_ p] (:abs c)
        fam (set (family cstep ctx place c))
        keys (if (== (:name home) (:name (:key c))) [home] [home (:key c)])
        falls? (fn [a b] (<= 1 (- a b) 2))]
    (->> (for [[i m] (map-indexed vector md/moulds)
               k keys
               q (range 1 (inc q0))
               :let [tp (t/tonic-pc k) r (t/pc (+ tp (:root m)))
                     kinds (get (:kinds m) (if (== (:mode k) "minor") "minor" "major"))
                     ivs (get kind-intervals (first kinds))
                     pcs (mapv #(t/pc (+ r %)) ivs)
                     sev (nth pcs 3) bpc (nth pcs (:bass m))
                     held-bass (== (:bass m) 3)
                     s (t/pc (nth sop q))
                     s-holds (and (== s sev) (== (nth sop (dec q)) (nth sop q)) (falls? (nth sop q) (nth sop (inc q))))]
               :when (and (some #(== % s) pcs)
                          (or (not= s sev) s-holds)
                          (not (and held-bass (== s sev)))
                          (or (< q q0) (contains? fam bpc))
                          (or (not held-bass) (< (inc q) q1) (contains? #{(t/pc (- sev 1)) (t/pc (- sev 2))} p)))]
           {:mould (inc i) :mould-id (:id m) :mould-name (:name m) :at q :len 1 :key k :m m :q0 q0 :sop sop
            :strong? (boolean (nth strong q false))
            :voice (cond held-bass "bass" s-holds "soprano" :else nil)
            :sev sev :root r :kinds (set kinds) :bpc bpc})
         (sort-by (fn [x] (+ (* -10000 (:bach (:m x))) (if (:strong? x) 0 1000) (- (:at x)))))
         (reduce (fn [acc x] (if (some #(and (== (:mould %) (:mould x)) (== (:at %) (:at x))) acc) acc (conj acc x))) [])
         (take mould-places)
         vec)))

(defn mould-pl
  "A placement of a mould as lines reads one: what the bridge's states must be on the quarters it fills (:allow), what
   a drawn line must do there (:ok: the 7th's tone in the chord before, a triad (a 7th chord there would ask its own
   7th to fall into the mould's chord), its resolution a step below in the chord after, no other 7th outside the
   dominant's family before the cadence (whose own are step 1's), the bass holding it where the mould has it there,
   else an inner voice able to: voices/tie-inners)
   and the tie it writes for step 4."
  [{:keys [at sev root kinds bpc voice m key q0 sop] :as x}]
  (let [held-bass (= voice "bass")
        tie (fn [_bass chords]
              (let [after (chord-pcs (nth chords (inc at) nil))]
                {:from (dec at) :at at :to (inc at) :pc sev :mould (:id m)
                 :res (first (filter (fn [r] (some #(== % r) after)) [(t/pc (- sev 1)) (t/pc (- sev 2))]))
                 :voice voice
                 :voices (mapv first (sort-by #(- (second %)) (filter #(contains? #{"A" "T"} (first %)) (:voices m))))}))
        res #{(t/pc (- sev 1)) (t/pc (- sev 2))}
        pc-of (fn [st] (t/pc (:b st)))]
    (assoc x
           :allow (cond-> {at (fn [st] (and (== (pc-of st) bpc) (== (:root st) root) (contains? kinds (:kind st))))}
                    held-bass (assoc (dec at) (fn [st] (== (pc-of st) sev))
                                     (inc at) (fn [st] (contains? res (pc-of st)))))
           :ok (fn [bass chords]
                 (let [before (chord-pcs (nth chords (dec at) nil)) after (chord-pcs (nth chords (inc at) nil))]
                   (and before after (== 3 (count before)) (some #(== % sev) before) (some #(contains? res %) after)
                        ;; and no other 7th to prepare before the cadence (one outside the dominant's family): the
                        ;; mould's is the line's; the bridge's own, unprepared or chained, stop the voices most
                        (not-any? (fn [u] (and (not= u at) (contains? #{"m7" "maj7" "ø7"} (:kind (nth chords u nil)))))
                                  (range q0))
                        ;; and some inner voice can hold it, where neither the soprano nor the bass does
                        (or voice (seq (voices/tie-inners {:bass bass :tie (tie bass chords)} {:soprano sop})))
                        (or (not held-bass) (and (== (nth bass (dec at)) (nth bass at)) (<= 1 (- (nth bass at) (nth bass (inc at))) 2))))))
           :tie tie
           :why (str (:why m) "; Bach " (:bach m) " times in 1 833 phrases"
                     (when (:ijzerman m) (str "; IJzerman's appendix II: " (:ijzerman m)))
                     ", in " (key-text key) ", quarter " (inc at)
                     (case voice "bass" ", the bass holding it" "soprano" ", the soprano holding it" ", an inner voice holding it")))))

(defn mould-lines
  "The lines through the moulds of dissonance (mould-placements), each written by the bridge, its tie for step 4."
  [cstep ctx place c]
  (vec (mapcat (fn [x] (take 1 (lines cstep ctx place c (mould-pl x)))) (mould-placements cstep ctx place c))))

(defn prev-last
  "The last bass of the phrase before the one ctx is at, as the step chose it or the page shows it (nil for the first
   phrase, or where none is known)."
  [ctx]
  (let [i (:index ctx) prev (when (pos? i) (nth (or (:chosen ctx) []) (dec i) nil))]
    (when (seq (:bass prev)) (last (:bass prev)))))

(defn join-lines
  "The bridge's lines that go on from the phrase before: starting on its last note, its octave, or a 4th or a 5th from
   it, as Bach's bass goes on across a fermata most often (none for the first phrase)."
  [cstep ctx place c]
  (if-let [a (prev-last ctx)]
    (vec (take 10 (lines cstep ctx place c {:join a :why (str "the bridge's lines that go on from the phrase before (its last bass, "
                                                              (t/fifths-name (+ (:tonic (:key c)) (get t/syllables (t/deg (:key c) a))))
                                                              "): starting on that note, its octave, a 4th or a 5th from it")})))
    []))

(defn all-lines
  "A phrase's candidates but those that go on from the phrase before: the bridge's lines, those through the
   partimento's schemata, those carrying a figure of counterpoint, the skeleton's and the moulds of dissonance', each
   bass once (a line the bridge drew already
   keeps its first source)."
  [cstep ctx place c]
  (let [bl (lines cstep ctx place c nil)
        seen (set (map :id bl))
        sl (remove #(contains? seen (:id %)) (concat (schema-lines cstep ctx place c) (figure-lines cstep ctx place c) (skeleton-lines cstep ctx place c)
                                                 (mould-lines cstep ctx place c)))]
    (vec (sort-by :cost (into bl (vals (reduce (fn [m x] (if (and (contains? m (:id x)) (<= (:cost (get m (:id x))) (:cost x))) m (assoc m (:id x) x))) {} sl)))))))

;; ───────── the named rules ─────────
;; Each groups some of the bridge's costs (its weights' names, under.mjs) under what a musician would call them.

(def groups
  [{:id :bass/chord :doc "The chord over each bass note: how often Bach puts it over that degree, there in the phrase."
    :features ["chord" "kind" "position" "applied" "appliedRoot" "sameChord"]}
   {:id :bass/against-soprano :doc "The bass against the soprano: the intervals between them and how they move together."
    :features ["vertical" "pair" "follow" "par36" "beat"]}
   {:id :bass/motion :doc "How the bass moves: steps, 3rds and leaps as Bach's basses take them."
    :features ["move" "motion" "held" "leap" "mstep" "third" "wide"]}
   {:id :bass/register :doc "Where the bass lies: its height over the phrase and its tilt."
    :features ["height0" "height1" "height2" "height3" "height4" "height5" "height6" "tilt"]}
   {:id :bass/keys :doc "The keys under the phrase and the functions of its chords: how they change and resolve."
    :features ["keys" "functions" "resolve" "leading"]}
   {:id :bass/dissonance :doc "The dissonances: sevenths and suspensions, and how they are prepared and resolved."
    :features ["dissonance" "sevHeld" "sevStepW" "sevStepS" "sevFree" "sevSopRes" "sevSopFree"]}
   {:id :bass/ends :doc "How the phrase begins and comes to its fermata (the cadence's notes are step 1's)."
    :features ["start" "end" "endChord" "endCue" "finish" "cadence" "cadenceSteps" "cadenceTable" "cad3"]}])

(defn group-rule
  "A soft rule from a group of the bridge's costs: what they weigh along the line (its why: the costs that weigh most)."
  [g]
  {:id (:id g) :kind :soft :doc (:doc g)
   :fn (fn [_ctx cand]
         (let [w (:weights cand) ps (:parts cand)
               xs (keep (fn [f] (let [v (aget ps f)] (when (and (some? v) (not (zero? v))) [f (* (or (aget w f) 0) v)]))) (:features g))
               c (reduce + 0 (map second xs))]
           (when (seq xs)
             {:cost c
              :why (fn [] (str "the bridge's "
                               (.join (vec (map (fn [[f v]] (str f " " (.toFixed v 2)))
                                                    (take 3 (sort-by #(- (js/Math.abs (second %))) xs))))
                                      ", ")))})))})

(defn kept-cadence [cstep]
  {:id :bass/cadence-kept :kind :hard
   :doc "The line keeps step 1's cadence: the bass of its last two quarters, and one of its family before them."
   :fn (fn [ctx cand]
         (let [c (nth (:cadences (:fixed ctx)) (:index ctx)) place (:place ctx)
               n (count (:soprano place)) [q0 q1 q2] (quarters n (or (:hold c) 0)) b (:bass cand)
               [_ p f] (:abs c)]
           (cond (not= (t/pc (nth b q1)) p) {:why "its penultimate bass is not the cadence's"}
                 (not= (t/pc (nth b q2)) f) {:why "its last bass is not the cadence's"}
                 (not (some #(== % (t/pc (nth b q0))) (family cstep ctx place c))) {:why "its bass before the cadence is not of the cadence's family"}
                 :else nil)))})

(defn cadence-weight [cstep]
  {:id :bass/cadence-member :kind :soft
   :doc "The member of the cadence's family the line takes, as step 1 weighs it: what step 1 charges the cadence with that bass before it, beyond what it charges the cadence it chose."
   :fn (fn [ctx cand]
         (let [c (nth (:cadences (:fixed ctx)) (:index ctx)) place (:place ctx)
               q0 (first (quarters (count (:soprano place)) (or (:hold c) 0)))
               pc (t/pc (nth (:bass cand) q0))
               cs (member-costs cstep ctx place c (:style ctx))
               own (get cs (first (:abs c))) x (get cs pc)]
           (when (and (some? x) (some? own) (not (== pc (first (:abs c)))))
             {:cost (- x own)
              :why (fn [] (str "before the cadence " (t/fifths-name (+ (:tonic (:key c)) (get t/syllables (t/deg (:key c) (+ 60 pc)))))
                               " where step 1 chose " (t/fifths-name (+ (:tonic (:key c)) (get t/syllables (nth (:bass c) 0))))
                               ": step 1 charges it " (.toFixed (- x own) 2) " more"))})))})

;; How Bach's bass goes on across a fermata, from a phrase's last note to the next one's first: how much more or less
;; often than chance (the same phrase end against the starts of the other phrases of its chorale), as a cost over the
;; most favoured (the octave). Counted on the calibration chorales (1 536 joins; the chorales corpus, CC BY-NC-SA, whose
;; counts these are: see THIRD_PARTY.md; tools/joins.mjs counts them), joins / chance, %: an octave 16.5 / 6.4, the same note 17.7 / 10.7, a 4th
;; or 5th 25.7 / 24.8, a step 15.2 / 15.3, a 3rd 14.5 / 18.7, a 6th or 7th 8.4 / 18.4, wider 2.0 / 5.7.
(def join-costs {:octave 0 :same 0.44 :fourth-fifth 0.91 :step 0.95 :third 1.2 :sixth-seventh 1.73 :wider 1.98})

(defn join-class "How a bass goes from note a to note b (MIDI), as join-costs names it." [a b]
  (let [d (js/Math.abs (- b a))]
    (cond (== d 0) :same (<= d 2) :step (<= d 4) :third (or (== d 5) (== d 7)) :fourth-fifth (== d 12) :octave
          (< d 12) :sixth-seventh :else :wider)))

(def join-words {:fourth-fifth "a 4th or a 5th" :same "the same note" :octave "an octave" :step "a step" :third "a 3rd"
                 :sixth-seventh "a 6th or a 7th" :wider "more than an octave"})

(def join-rule
  {:id :bass/join :kind :soft
   :doc "Across the fermata: from the last bass of the phrase before (the line it shows or was given) to this line's first, as Bach's bass goes on more or less often than chance: the octave and the same note far more, a 6th, a 7th or wider far less."
   :fn (fn [ctx cand]
         (let [i (:index ctx) prev (when (pos? i) (nth (or (:chosen ctx) []) (dec i) nil))
               pb (when prev (:bass prev))]
           (when (seq pb)
             (let [a (last pb) b (first (:bass cand)) k (join-class a b) c (get join-costs k)]
               (when (pos? c)
                 {:cost c :why (fn [] (str "from the phrase before, " (get join-words k) ": Bach's bass goes on so " (if (> c 1.2) "less often than chance" "less often than by an octave")))})))))})

(defn rules "Step 2's rules, those that read step 1's judgements with its step cstep." [cstep]
  (into [(kept-cadence cstep) (seventh-rule cstep) (inner-rule cstep) (cadence-weight cstep) join-rule] (map group-rule groups)))

;; ───────── the step ─────────

(defn candidates-of
  "A phrase's lines under the cadence step 1 chose (cstep, step 1)."
  [cstep ctx place]
  (if-let [c (nth (:cadences (:fixed ctx)) (:index ctx))]
    ;; the lines of the phrase alone, kept for its cadence; those that go on from the phrase before, for
    ;; its cadence and that phrase's last bass (they change with it)
    (let [base (cad/per-place ctx place (str "bass " (:id c)) (:key c) (fn [] (all-lines cstep ctx place c)))
          ids (cad/per-place ctx place (str "bass ids " (:id c)) (:key c) (fn [] (set (map :id base))))
          joins (cad/per-place ctx place (str "bass join " (:id c) "|" (prev-last ctx)) (:key c)
                               (fn [] (vec (remove #(contains? ids (:id %)) (join-lines cstep ctx place c)))))]
      (if (seq joins) (vec (sort-by :cost (into base joins))) base))
    []))

(defn- refusable?
  "Alto and tenor do not fit under the line, and they fit under some other line of the phrase."
  [cstep ctx cand]
  (let [place (:place ctx)]
    (and (not (:fits (voices/inner-fit ctx place cand)))
         (some #(:fits (voices/inner-fit ctx place %)) (candidates-of cstep ctx place)))))

(defn seventh-rule
  "Step 4 asked first, a 7th that no voice can prepare: the reason the voices fail most often."
  [cstep]
  {:id :bass/seventh-prepared :kind :hard
   :doc "A 7th outside the dominant's family and the diminished 7th's is prepared, as Bach prepares it: a line whose 7th finds its tone in no voice of the chord before, and under which alto and tenor do not fit, is refused (unless no line of the phrase lets them)."
   :fn (fn [ctx cand]
         (let [u (voices/unprepared cand)]
           (when (and (seq u) (refusable? cstep ctx cand))
             (let [{:keys [quarter figure]} (first u)]
               {:why (str "the 7th of the " figure " on quarter " (inc quarter) " is in no voice of the chord before: no voice can prepare it")}))))})

(defn inner-rule
  "Step 4 asked first: alto and tenor fit under the line, playing its figures."
  [cstep]
  {:id :bass/inner-voices :kind :hard
   :doc "Alto and tenor fit under the line playing its figures (step 4's voices, Study 76's bach-4): a line under which they cannot is refused, unless no line of the phrase lets them (then step 4 says where they stop). A 7th no voice can prepare is bass/seventh-prepared's."
   :fn (fn [ctx cand]
         (when (and (empty? (voices/unprepared cand)) (refusable? cstep ctx cand))
           {:why (:why (voices/inner-fit ctx (:place ctx) cand))}))})

(defn step
  "Step 2 of a chorale, the whole bass, under the cadences step 1 chose (cstep, step 1: its rules weigh the member of
   each cadence's family the bass takes)."
  [cstep]
  {:id :bass
   :doc "Under each phrase, the whole bass to its fermata, inside its cadence: the quarter before it and every register."
   :places (fn [ctx] (:phrases (:given ctx)))
   :candidates (fn [ctx place] (candidates-of cstep ctx place))
   :rules (rules cstep)})

(defn problem
  "A chorale's problem with step 2 after the ones it is given (the plan and the cadences: plan/problem's)."
  [p]
  (let [cstep (first (filter #(== (:id %) :cadences) (:steps p)))]
    (update p :steps #(conj (vec %) (step cstep)))))
