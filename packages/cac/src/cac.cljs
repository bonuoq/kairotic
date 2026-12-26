;; SPDX-License-Identifier: MPL-2.0
;; cac · composition assisted by computer, on a tree: operations that follow rules and look ahead (discussion #323)
;; Part of @kairotic/cac. Written against the Kairotic API (api/…).
;; mt's operations change a tree mechanically, and do not question it; cac's take a tree as what is given and add to
;; it, or question it, by the rules of a style — @kairotic/rules (discussion #353): its styles partimento-1 (one upper
;; voice), partimento-2 (two) and chorale-4 (three), Studies 51–62's kernel ported onto one engine:
;;   cac partimento   a bass in (a tree: its lowest voice, its notes' figures if it has them, :fig "6/5"), the voices
;;                    above it out — 2, 3 or 4 parts (the bass and 1, 2 or 3 upper voices), realized by the engine
;;                    (its soft rules) or any valid one, the realizations counted exactly
;;   cac inner        a tree of a melody and a bass in (its highest voice and its lowest), the alto and the tenor between
;;                    them out: several alternatives, the one the style recommends first, each with its why, chosen by
;;                    a press (its kernel, assets/inner.mjs, over the rules' fromOuter)
;;   a continuo       where a style leaves the melody free (continuo-2): a keyboard's right hand under it, written by cac
;;                    partimento, offered by cac inner where no alto and tenor fit, read as such by cac judge
;;                    (assets/continuo.mjs)
;;   cac judge        a tree of voices in (the lowest the bass): where it breaks the rules, and why — and the chords
;;                    it makes
;; What an analysis finds is written on the tree as its analysis layer (:fig the chord over a bass note, :deg its
;; degree, :local the key it is read in, :why a rule broken there), which a tree box's code window shows or hides
;; (Analysis).
(let [origins ["npm:@kairotic/rules@0.46.0/dist/rules.mjs" "kairotic/packages/rules/rules.mjs"]
      canon-origins ["npm:@kairotic/rules@0.46.0/dist/canon.mjs" "kairotic/packages/rules/canon.mjs"]
      inner-origins ["npm:@kairotic/cac@0.21.0/dist/inner.mjs" "kairotic/packages/cac/inner.mjs"]
      continuo-origins ["npm:@kairotic/cac@0.21.0/dist/continuo.mjs" "kairotic/packages/cac/continuo.mjs"]
      ;; how long the page may count, and search when it cannot (ms): past them the page would freeze (a long bass
      ;; without figures in four parts takes minutes to count), so the box gives up counting and finds a realization
      ;; by search, or says it found none in time
      count-ms 1500
      search-ms 2500
      names {2 ["soprano"] 3 ["soprano" "alto"] 4 ["soprano" "alto" "tenor"]}
      kernel-keys {2 ["top"] 3 ["top" "middle"] 4 ["soprano" "alto" "tenor"]}
      ;; the notes of a voice: its events, in time order
      voices-of (fn [tree]
                  (let [es (filter #(= :note (:kind %)) (api/tree-events tree))]
                    (->> (group-by :voice es) vals (map #(vec (sort-by :t %)))
                         (sort-by (fn [ns] (/ (reduce + (map :pitch ns)) (count ns)))))))
      ;; the melody of voices (voices-of's): the one that says so by its name — a continuo's right hand may lie above
      ;; it —, else the highest
      melody-of (fn [vs] (or (first (filter #(= "melody" (:voice (first %))) (rest vs))) (last vs)))
      ;; the bass as the kernel takes it: a unit (the shortest note, or :unit beats), each note its units, strong on
      ;; the even units from the start
      bass-of (fn [ns unit]
                (let [u (if (and unit (pos? unit)) unit (apply min (map :dur ns)))]
                  {:u u
                   :notes (mapv (fn [e] (let [k (max 1 (js/Math.round (/ (:dur e) u)))]
                                          {:midi (:pitch e) :name (:name e) :units k :fig (some-> (:fig e) str) :key (some-> (:local e) name)
                                           :strong (mapv #(even? (js/Math.round (/ (+ (:t e) (* % u)) u))) (range k))
                                           :t (:t e) :dur (:dur e)}))
                                ns)}))
      ;; the bass's silences: :rest, the beats it is silent before each note (from the tree's start before the first), and
      ;; :end-rest, those from its last note to the tree's end. The kernel does not see them (its units are the notes');
      ;; the tree written has them in every voice: where the bass rests, all rest
      gap-of (fn [from to u]
               (let [g (- to from) k (js/Math.round (/ g u))]
                 (cond (< g 1e-4) 0
                       (< (js/Math.abs (- g (* k u))) 1e-4) (* k u)
                       :else g)))
      ;; (rests are no events of a tree: a note put after it says where it ends)
      tree-end (fn [tree] (some #(when (:cac-end %) (:t %)) (api/tree-events [:seq {} tree [:note {:pitch 60 :dur 1 :cac-end true}]])))
      silences (fn [{:keys [u notes] :as bass} tree]
                 (let [ends (reductions max 0 (map #(+ (:t %) (:dur %)) notes))]
                   (assoc bass
                          :notes (mapv (fn [nt end] (assoc nt :rest (gap-of end (:t nt) u))) notes ends)
                          :end-rest (gap-of (last ends) (or (tree-end tree) 0) u))))
      ;; the note of a voice sounding at beat t
      at (fn [ns t] (some (fn [e] (when (and (<= (:t e) (+ t 1e-6)) (< (+ t 1e-6) (+ (:t e) (:dur e)))) e)) ns))
      ;; a voice as the bass's units (units-of's) hear it: its note where each starts, struck where it is not the one before's
      heard-at (fn [ns us]
                 (let [es (mapv #(at ns (:t %)) us)]
                   (mapv (fn [e before] (when e {:midi (:pitch e) :name (:name e) :struck (not= e before)})) es (cons nil es))))
      rest-of (fn [beats] (when (and beats (pos? beats)) [[:rest {:dur beats}]]))
      ;; each unit of the bass: when it starts (:t), how long it lasts (:dur, u — the last of its note, what is left of
      ;; it: the voices end with the bass's note also when that is no whole number of units) and the silence before it
      ;; (:rest)
      units-of (fn [{:keys [u] :as bass}]
                 (vec (mapcat (fn [{:keys [t dur units rest]}]
                                (map (fn [i] {:t (+ t (* i u)) :rest (if (zero? i) (or rest 0) 0)
                                              :dur (cond (= units 1) dur (= i (dec units)) (gap-of (* i u) dur u) :else u)})
                                     (range units)))
                              (:notes bass))))
      ;; a mode written after the key (cac partimento 3 A major, d dorian) is the key's: its words would else fill
      ;; the next word's place, the style
      mode-words #{"major" "minor" "ionian" "dorian" "phrygian" "lydian" "mixolydian" "aeolian" "locrian"}
      mode-word? (fn [x] (and (or (keyword? x) (string? x) (symbol? x)) (contains? mode-words (str/lower-case (name x)))))
      key-of (fn [st args tree] (or (some-> (get-in st [:over :key]) name)
                                    (when-let [k (some-> (:key args) name)]
                                      (if (mode-word? (:style args)) (str k " " (str/lower-case (name (:style args)))) k))
                                    (some-> (:key (api/tree-attrs tree)) str)))
      voices-n (fn [st args] (let [v (or (get-in st [:over :voices]) (:voices args) 4)] (if (#{2 3 4} v) v 4)))
      ;; the style: a name (:chorale-4, "partimento-2") or one written in EDN ({:style :my-chorale :extends
      ;; [:chorale-4 "1.0.0"] :between [[:seventh {:free true}]]}), from [:style …] or the box's words
      style-of (fn [st args] (let [x (or (get-in st [:over :style]) (when-not (mode-word? (:style args)) (:style args)))]
                               (cond (map? x) x (keyword? x) (name x) (string? x) x :else nil)))
      ;; the style a tree says it was written in (cac partimento and cac inner write it at its root): cac judge reads it
      ;; by those rules, unless a style is asked of the box
      tree-style (fn [tree] (let [x (:style (api/tree-attrs tree))] (cond (map? x) x (keyword? x) (name x) (and (string? x) (seq x)) x :else nil)))
      style-name (fn [ob] (when-let [s (.-style ob)] (str (.-style s) (when (.-version s) (str " " (.-version s))))))
      ;; chance: the box's own random numbers (Park–Miller), kept in its state
      rng (fn [seed] (let [s (atom (max 1 (mod seed 2147483647)))]
                       (fn [] (swap! s #(mod (* % 16807) 2147483647)) (/ (dec @s) 2147483646))))
      ;; a voice of the kernel's codes, one a unit, as notes: a note held over units is one note, and a silence of the
      ;; bass parts it in two
      line (fn [ob codes units]
             (loop [i 0 out []]
               (if (>= i (count codes))
                 out
                 (let [c (nth codes i)
                       j (loop [j (inc i)] (if (and (< j (count codes)) (= c (nth codes j)) (zero? (:rest (nth units j)))) (recur (inc j)) j))
                       ds (map :dur (subvec units i j))
                       dur (if (apply = ds) (* (first ds) (- j i)) (reduce + ds))]
                   (recur j (-> out (into (rest-of (:rest (nth units i)))) (conj [:note {:pitch (.spell ob c) :dur dur}])))))))
      ;; the bass written again, its notes carrying the analysis: the chord made over them, their degree, their key
      bass-line (fn [ob bass chords]
                  (let [units (.-units ob)]
                    (mapcat
                          (fn [i nt]
                            (let [t (first (keep-indexed (fn [k u] (when (= i (.-note u)) k)) units))
                                  u (aget units t)
                                  local (.-key u)]
                              (conj (vec (rest-of (:rest nt)))
                               [:note (cond-> {:pitch (or (:name nt) (api/midi-name (:midi nt))) :dur (:dur nt) :deg (inc (js/Math.round (.degAt ob t)))}
                                       (and chords (aget chords t)) (assoc :fig (aget chords t))
                                       local (assoc :local (str (.-tonic local) " " (.-mode local))))])))
                          (range) (:notes bass))))
      ;; how the voices are written on staves is not in the tree (discussion #380): the tree box's lens decides it — the
      ;; open score by default (a staff each, the tenor in the treble clef an octave down); [:staves 2] asks the box for
      ;; the closed score ([:lens :closed] after the tree), [:staves 4] for the open one
      lens-msg (fn [st] (case (or (get-in st [:over :staves]) (:staves st)) 2 [[0 [:lens :closed]]] 4 [[0 [:lens :open]]] []))
      ;; the realization as a tree: the upper voices, then the bass; at its root, the style it was written in (a name, or
      ;; the whole of one written in EDN)
      realization (fn [ob st bass R]
                    (let [n (.-voices ob) ks (kernel-keys n) units (units-of bass) end (rest-of (:end-rest bass))
                          chords (when (.-chords (.-P ob)) (.chords ob R))
                          k (.-key ob) style (or (:written-in st) (some-> (.-style ob) .-style))]
                      (into [:piece (cond-> {:key (str (.-tonic k) " " (.-mode k))} style (assoc :style style))]
                            (concat (map (fn [vn kk] (into [:voice {:name vn}] (concat (line ob (vec (aget R kk)) units) end)))
                                         (names n) ks)
                                    [(into [:voice {:name "bass"}] (concat (bass-line ob bass chords) end))]))))
      ;; cac inner: the melody written again as it was given, its rests and its syllables too; the alto, the tenor and the
      ;; bass as cac partimento writes them, and what it says of itself for the tree box that shows it as a ghost (:why)
      given-line (fn [ns u end]
                   (loop [ns ns t 0 out []]
                     (if-let [e (first ns)]
                       (recur (rest ns) (+ (:t e) (:dur e))
                              (-> out (into (rest-of (gap-of t (:t e) u)))
                                  (conj [:note (merge {:pitch (or (:name e) (api/midi-name (:pitch e))) :dur (:dur e)}
                                                      (select-keys e [:syl :wordpos :con :accent :qty :lend :lang :verses :fig :local]))])))
                       (into out (rest-of (gap-of t end u))))))
      inner-tree (fn [ob st {:keys [R label why]}]
                   (let [t (realization ob st (:bass st) R)
                         sop (into [:voice {:name "soprano"}] (given-line (:melody st) (:u (:bass st)) (tree-end (:tree st))))]
                     (with-meta (assoc t 2 sop) {:why (str "cac inner: " label " (" why ")")})))
      ;; a continuo as a tree: the melody as it was given (if there is one), the right hand's two voices, the bass with the
      ;; figures it was asked (the melody may sound what the right hand leaves out); each warning's why on the note it is
      ;; about, as the analysis layer
      with-whys (fn [v us ws]
                  (loop [ns (drop 2 v) t 0 out (vec (take 2 v))]
                    (if-let [n (first ns)]
                      (let [end (+ t (:dur (second n)))
                            why (seq (distinct (keep (fn [w] (let [x (:t (nth us (:unit w)))] (when (and (<= (- t 1e-6) x) (< (+ x 1e-6) end)) (:why w)))) ws)))]
                        (recur (rest ns) end (conj out (if (and why (= :note (first n))) (assoc-in n [1 :why] (str/join "; " why)) n))))
                      out)))
      continuo-tree (fn [ob st R warnings]
                      (let [bass (:bass st) us (units-of bass) k (.-key ob) end (rest-of (:end-rest bass)) made (vec (.chords ob R))
                            asked (vec (mapcat (fn [nt] (repeat (:units nt) (:fig nt))) (:notes bass)))
                            mark (fn [v] (with-whys v us (filter #(= (:voice %) (:name (second v))) warnings)))]
                        (into [:piece {:key (str (.-tonic k) " " (.-mode k)) :style (or (:written-in st) (.-style (.-style ob)))}]
                              (concat (when (:melody st) [(mark (into [:voice {:name "melody"}] (given-line (:melody st) (:u bass) (tree-end (:tree st)))))])
                                      (map (fn [nm codes] (mark (into [:voice {:name nm}] (concat (line ob (vec codes) us) end))))
                                           ["right hand 1" "right hand 2"] [(.-top R) (.-middle R)])
                                      [(into [:voice {:name "bass"}] (concat (bass-line ob bass (clj->js (mapv #(or %1 %2) asked made))) end))]))))
      ;; what it warns of, or says: [{:note (the bass's, from 1) :voice :rule :why}]; and how many, in words
      notes-of-units (fn [ob xs] (mapv (fn [x] (-> x (assoc :note (inc (.-note (aget (.-units ob) (:unit x)))) :unit (inc (:unit x))))) xs))
      how-many (fn [n] (case n 0 "no warnings" 1 "1 warning" (str n " warnings")))
      ;; where nothing can go on, and why: d the kernel's dead end, for whoever wrote the bass (a person, or Claude)
      dead-words (fn [ob st d]
                   (when-let [nt (when d (get (:notes (:bass st)) (.-note d)))]
                     (str "nothing can go on at note " (inc (.-note d)) " (" (or (:name nt) (api/midi-name (:midi nt)))
                          (when-let [f (some-> (aget (.-units ob) (.-unit d)) .-chord)] (str ", " f)) ")"
                          (when-let [rs (seq (js->clj (.-reasons d)))]
                            (str ": " (str/join "; " (map #(if (string? %) % (first %)) (take 3 rs))))))))
      ;; cac inner's rows: one an alternative, and the last for any other valid one
      row-h 22 inner-rows 6 inner-top 70
      ;; a text in lines of at most n letters, m lines at most
      wrap (fn [x n m]
             (let [ls (reduce (fn [ls w] (let [l (peek ls)] (if (and l (<= (+ (count l) 1 (count w)) n)) (conj (pop ls) (str l " " w)) (conj ls w)))) [] (str/split x #" "))]
               (if (> (count ls) m) (conj (subvec ls 0 (dec m)) (str (nth ls (dec m)) " …")) ls)))
      inner? (fn [args] (= "inner" (some-> (:op args) name)))
      ;; a voice as a line of steps in a row: vs its MIDI notes, from lo to hi, w wide
      steps (fn [vs lo hi x y w opts]
              (let [dx (/ w (max 1 (count vs))) h (- row-h 8)
                    py (fn [m] (+ y 4 (* h (/ (- hi m) (max 1 (- hi lo))))))]
                [:path (merge {:points (vec (mapcat (fn [i m] [[(+ x (* i dx)) (py m)] [(+ x (* (inc i) dx)) (py m)]]) (range) vs))} opts)]))
      ;; cac imitation: the dux (the tree's highest voice) written again, the comes under it from the canon's codes, one
      ;; a unit (silent before it enters)
      ;; (a note again where the dux strikes one, d units before: the comes articulates as the dux it imitates)
      comes-line (fn [ob codes u strikes]
                   (loop [i 0 out []]
                     (if (>= i (count codes))
                       out
                       (let [c (nth codes i)
                             j (loop [j (inc i)] (if (and (< j (count codes)) (= c (nth codes j)) (not (strikes j))) (recur (inc j)) j))]
                         (recur j (conj out (if (nil? c) [:rest {:dur (* u (- j i))}] [:note {:pitch (.spell ob c) :dur (* u (- j i))}])))))))
      ;; (a melody's rests, which voices-of does not see: the gaps between its notes, from the start, as units without
      ;; a note — the dux rests there, and a canon's comes after it)
      with-rests (fn [ns u]
                   (loop [ns ns end 0 out []]
                     (if-let [nt (first ns)]
                       (let [gap (js/Math.round (/ (- (:t nt) end) u))]
                         (recur (rest ns) (+ (:t nt) (:dur nt))
                                (cond-> out (pos? gap) (conj {:midi nil :units gap :dur (* gap u)}) true (conj nt))))
                       out)))
      imitation-tree (fn [ob st R]
                       (let [k (.-K ob) u (:u (:dux st)) ns (:notes (:dux st))
                             onsets (keep (fn [[t nt]] (when (:midi nt) t)) (map vector (reductions + 0 (map :units ns)) ns))
                             strikes (set (map #(+ % (.-d ob)) onsets))]
                         [:piece {:key (str (.-tonic k) " " (.-mode k))}
                          (into [:voice {:name "dux"}] (map (fn [nt] (if (:midi nt) [:note {:pitch (or (:name nt) (api/midi-name (:midi nt))) :dur (:dur nt)}] [:rest {:dur (:dur nt)}])) ns))
                          (into [:voice {:name "comes"}] (comes-line ob (vec (.-comes R)) u strikes))]))
      band-name (fn [x] (cond (>= x 0.999) "a canon" (>= x 0.5) "near imitation" (>= x 0.2) "imitation by motion" :else "free counterpoint"))
      shown (fn [ob st] {:main (str "cac " (name (:op st :partimento)) " · " (.-voices ob) " parts" (when-let [s (style-name ob)] (str " · " s)))
                         :sub (str (if (:count st) (str (:count st) " realizations") "too many to count here")
                                   " · " (.. ob -key -tonic) " " (.. ob -key -mode))})]
  {:class "cac"
   :license "MPL-2.0"
   :doc "Composition assisted by computer on a tree: operations that follow the rules of a style and look ahead, beside mt's mechanical ones (discussion #323; Studies 51–62). cac partimento: a bass in (a tree — its lowest voice; its notes' figures, :fig \"6/5\", if it has them; a note's key, :local \"G major\", if it is read in another), the voices above it out, as a tree for a tree box: 4 parts by default (soprano, alto, tenor over the bass; [:voices 3] or 2), realized by the engine (its soft rules: steps rather than leaps, the leading tone up…) — a bang another one, :any any valid one, each as likely — and the realizations counted exactly (outlet 1). The bass written again carries the analysis: the chord made over each note (:fig), its degree (:deg), its key where it is read in another (:local) — the tree box's code window shows them with Analysis. The key: the box's words (cac partimento G, cac partimento e: lower case minor; cac partimento d dorian: a church mode, with its musica ficta), the tree's :key, or guessed from the bass. Its unit is the shortest note of the bass (or [:unit 2]); the even units are strong. Where the bass rests — before its first note, between two, after the last —, every voice rests. The tree says at its root the style it was written in (:style): cac judge reads it by that style unless it is given another. In [:style :continuo-2] it hears the melody too (the voice named melody, or the highest) and writes a keyboard's right hand under it, two voices, saying on outlet 1 what it warns of (:warnings [{:note :unit :voice :rule :why}]: dissonances, the leading tone doubled, octaves and fifths in a row with the melody, its notes outside the chord) and what is no fault (:facts: the right hand above the melody). cac inner: a tree of a melody and a bass in (its highest voice and its lowest; any between them is written anew), the alto and the tenor between them out: up to six alternatives, a row each in the box — its two lines drawn, what it is like, what it costs beside the one the style recommends (★) —, different from one another and not shades of one. A press on a row ([:choose 2], from 0) sends that one to a tree box, which shows it as a ghost with its why until it is kept; a bang the next, :any any valid one. The bass's figures are obeyed; where they leave no way, the box says at which note and why, and whether there is one without them, and offers a continuo in a row, sent only when it is chosen. The melody goes out as it came, and is judged where each unit of the bass starts; where the bass rests, the alto and the tenor rest. Its style is bach-4 ([:style :chorale-4], stricter, without Bach's habits), and the tree says so at its root (:style): cac judge reads it by that style unless it is given another. Outlet 1: the decision, {:chosen :by :why :alternatives [{:id :label :recommended :cost :claims :alto :tenor}] :count …}. cac judge: a tree of voices in, the lowest the bass: where they break the rules, and why (outlet 1), and the tree out with the chords over its bass and :why on the notes that break one. A note without figures takes the chord a partimento player would: the Rule of the Octave's where the bass moves by step through it, a 5/3 where it leaps (a 6/3 on ⑦) and at the start and the end. The voices come in the tree's order, soprano, alto, tenor and bass, and how they are written on staves is the tree box's lens (discussion #380): the open score by default, the tenor in the treble clef an octave down; [:staves 2] asks the box for the closed score (soprano and alto on a treble staff, tenor and bass on a bass staff: [:lens :closed] after the tree), [:staves 4] for the open one. A style chooses the rules: [:style :partimento-2] (or :chorale-4, :partimento-1, :modal-4…) by its name, or one written in EDN that extends another — [:style {:style :free-sevenths :extends [:chorale-4 \"1.0.0\"] :between [[:seventh {:free true}]]}]: a rule named again takes its new parameters, [:rule false] removes it, :voice the style of each voice ({:rules [[:leaps {:line :strict}]]}), :weights the soft rules' weights; a style with its name is defined, and may be named from then on. A style says how many parts it writes. :styles lists them (outlet 1). cac judge with a canon's style ([:style :canon-2], or one that extends it): two voices judged by the canon's rules — each voice's line, and what is between them (parallels, dissonances, suspensions, the imitation) —, unit by unit: the reasons (outlet 1, each with its unit and its voice, the dux, the comes or both) and the voices written again with :why on the notes that break a rule (their analysis layer); the dux the voice that enters first (the lower if together, or [:dux :upper]), k and d read from their entries (or [:k -4], [:d 2]), a canon if the comes enters later, free counterpoint if together (or [:imitation 0.6]). cac imitation: a melody in (a tree — its highest voice, the dux, its unit its shortest note), the comes added under it (or over it), as the comes's engine finds it against the dux given (@kairotic/rules's canon.mjs, the style imitation-2): [:k -7] steps away (−7 an octave below, −4 a 5th below, 7 an octave above), [:d 2] units later, [:imitation 1] a canon (0.6 near, 0.3 by motion, 0 free counterpoint), [:species 4], [:invert 12] (the counterpoint must stand inversion at the 12th); in the key of the tree or [:key \"d dorian\"], with its musica ficta; the comes found by the engine, a bang another, :any any, counted (outlet 1). [:voices 3], [:key \"a minor\"], [:temp 1], [:seed 7], [:unit 1], [:staves 2] change it."
   :usage "cac partimento|inner|judge|imitation [voices 4] [key] [temp 0.5] [seed 1] [unit 0] [staves] [style] [k -7] [d 2] [imitation 1] [species] [invert] ([:dux :upper] for cac judge with a canon's style)"
   :io [1 2]
   ;; (cac inner shows its alternatives, a row each)
   :size (fn [b] (if (= "inner" (second (str/split (str/trim (or (:text b) "")) #"\s+"))) [416 (+ inner-top (* row-h (inc inner-rows)))] [190 46]))
   :on-press true   ; a press: another answer — on a row of cac inner, that one
   :gesture (fn [{:keys [hit]}] (cond (number? hit) [:choose hit] (= hit :any) :any :else :bang))
   :args [[:op nil] [:voices 4] [:key nil] [:temp 0.5] [:seed 1] [:unit 0] [:staves nil] [:style nil] [:k -7] [:d 2] [:imitation 1] [:species nil] [:invert nil]]

   ;; ── a task: the kernel over the bass, counted (outside the pure logic) ──
   :tasks {:imitate (fn [{:keys [notes key k d imitation species invert style]} _box]
                      (-> (api/import-module canon-origins)
                          (.then (fn [m]
                                   (let [ob (.imitation m (clj->js (cond-> {:notes notes :key key :k k :d d :imitation imitation}
                                                                      species (assoc :species species)
                                                                      invert (assoc :invert (if (number? invert) [invert] invert))
                                                                      style (assoc :style (if (map? style) (clj->js style) style)))))]
                                     ;; counted within count-ms (nil: too long to count here, then found by search)
                                     {:ob ob :count (some-> (.countWithin ob count-ms) str)})))))
           ;; cac inner: the alternatives between a melody and a bass (inner.mjs over the rules' fromOuter)
           :inner (fn [{:keys [spec style]} _box]
                    (-> (js/Promise.all #js [(api/import-module origins) (api/import-module inner-origins) (api/import-module continuo-origins)])
                        (.then (fn [ms]
                                 (let [m (aget ms 0) k (aget ms 1) sj (if (map? style) (clj->js style) style)
                                       _ (when (and (map? style) (:style style)) (.defineStyle m sj))
                                       _ (when (.isFree (aget ms 2) m sj) (throw (js/Error. (str (or (:style style) style) " writes no alto and tenor, but a right hand under a free melody: cac partimento writes it"))))
                                       found (.inner k m (clj->js (cond-> (assoc spec :countMs count-ms) sj (assoc :style sj))))]
                                   (cond-> {:found found :any (fn [seed] (.any k found seed))}
                                     ;; no alto and tenor: the same bass as a continuo's, the melody free above it
                                     (empty? (.-alternatives found))
                                     (assoc :continuo (.continuo (aget ms 2) m (clj->js (assoc spec :countMs count-ms))))))))))
           ;; cac judge with a canon's style (canon-2, or one that extends it): two voices judged by the canon's rules —
           ;; another style's engine answers {:bass true}, and the voices are judged over their bass as before
           :judge-two (fn [{:keys [upper lower key style dux k d imitation species invert]} _box]
                        (-> (js/Promise.all #js [(api/import-module origins) (api/import-module canon-origins)])
                            (.then (fn [ms]
                                     (let [m (aget ms 0) c (aget ms 1)
                                           sj (if (map? style) (clj->js style) style)
                                           _ (when (and (map? style) (:style style)) (.defineStyle m sj))]
                                       (if (not= "canon" (.-engine (.resolveStyle m sj)))
                                         {:bass true}
                                         {:judgement (js->clj (.judgeTwo c (clj->js (cond-> {:upper upper :lower lower :key key :style sj}
                                                                                      dux (assoc :dux (name dux)) k (assoc :k k) d (assoc :d d)
                                                                                      imitation (assoc :imitation imitation) species (assoc :species species)
                                                                                      invert (assoc :invert (if (number? invert) [invert] invert)))))
                                                              :keywordize-keys true)}))))))
           :build (fn [{:keys [notes key voices fill count? style tree-style soprano hands]} _box]
                    (-> (js/Promise.all #js [(api/import-module origins) (api/import-module continuo-origins)])
                        (.then (fn [ms]
                                 ;; (a style written with its name is defined: from then on it may be named, and extended)
                                 ;; (the style the tree says, if it writes as many parts as there are now)
                                 ;; (or one more, where its melody is free: it is no part of the style's)
                                 (let [m (aget ms 0) c (aget ms 1) free? (fn [s] (.isFree c m (clj->js s)))
                                       style (or style (when (and tree-style (contains? (if (free? tree-style) #{3 4} #{(.partsOf m (clj->js tree-style))}) voices)) tree-style))
                                       sj (cond (map? style) (clj->js style) style style)
                                       _ (when (and (map? style) (:style style)) (.defineStyle m sj))
                                       given (cond-> {:bass notes :key key :style sj} (some some? soprano) (assoc :soprano soprano))]
                                   (cond
                                     ;; a continuo's style: the right hand written under the melody, or judged so
                                     (and style (free? style) count?)
                                     {:continuo (.continuo c m (clj->js (cond-> (assoc given :countMs count-ms) voices (assoc :voices voices))))}
                                     (and style (free? style))
                                     (if (= 2 (count hands))
                                       {:judged (js->clj (.judge c m (clj->js (assoc given :top (first hands) :middle (second hands)))) :keywordize-keys true)}
                                       (throw (js/Error. (str (or (:style style) style) ": the bass, the right hand's two voices and a melody or none, not " voices " voices"))))
                                     :else
                                     (let [ob (.fromNotes m (clj->js (cond-> {:notes notes :key key :voices voices :fill fill} sj (assoc :style sj))))
                                           ;; counted within count-ms (nil: too long to count here); judging needs no count
                                           n (when count? (if (fn? (.-countWithin ob)) (.countWithin ob count-ms) (.count ob)))]
                                       {:ob ob :count (some-> n str) :module m})))))))
           ;; the styles there are: each with its version, the parts it writes, what it extends
           :styles (fn [_ _box]
                     (-> (api/import-module origins)
                         (.then (fn [m]
                                  (into (sorted-map)
                                        (for [[k v] (js->clj (.-STYLES m) :keywordize-keys true)]
                                          [k (cond-> {:version (:version v)}
                                               (.partsOf m (name k)) (assoc :parts (.partsOf m (name k)))
                                               (:extends v) (assoc :extends (:extends v)))]))))))}

   ;; ── logic ──
   :receive (fn [{:keys [inlet value state args]}]
              (let [st (or state {})
                    op (or (some-> (:op args) name keyword) :partimento)
                    st (assoc st :op op)
                    ;; a change asked for on the way: kept, and the tree done again
                    over? (and (vector? value) (#{:voices :key :temp :seed :unit :staves :style :k :d :imitation :species :invert :dux} (first value)))
                    st (if over? (assoc-in st [:over (first value)] (second value)) st)
                    temp (or (get-in st [:over :temp]) (:temp args) 0.5)
                    arg (fn [k dflt] (let [v (get-in st [:over k] (get args k))] (if (nil? v) dflt v)))
                    build (fn [st tree]
                            (let [vs (voices-of tree)]
                              (cond
                                (empty? vs) {:state st :show {:main "cac" :sub "✗ no notes in the tree"}}
                                ;; cac imitation: the highest voice is the dux; the comes is found against it
                                (= op :imitation)
                                (let [dux (bass-of (last vs) (arg :unit nil))
                                      dux (update dux :notes with-rests (:u dux))]
                                  {:state (assoc st :tree tree :dux dux :seed (arg :seed 1))
                                   :show {:main "cac imitation" :sub "counting…"}
                                   :effects [[:imitate {:notes (mapv (fn [nt] {:midi (:midi nt) :units (:units nt)}) (:notes dux))
                                                        :key (key-of st args tree) :k (arg :k -7) :d (arg :d 2) :imitation (arg :imitation 1)
                                                        :species (arg :species nil) :invert (arg :invert nil) :style (style-of st args)}]]})
                                ;; cac judge, two voices, a style: perhaps a canon's (the task says; if not, as below)
                                (and (= op :judge) (= 2 (count vs)) (style-of st args) (not (:bass-judge st)))
                                (let [unit (or (get-in st [:over :unit]) (let [x (:unit args)] (when (and x (pos? x)) x)))
                                      u (or unit (apply min (map :dur (concat (first vs) (second vs)))))
                                      one (fn [ns] (let [b (bass-of ns u)] (update b :notes with-rests u)))
                                      lo (one (first vs)) hi (one (second vs))
                                      notes-of (fn [b] (mapv (fn [nt] {:midi (:midi nt) :units (:units nt)}) (:notes b)))
                                      o (fn [k] (get-in st [:over k]))]
                                  {:state (assoc st :tree tree :two {:u u :upper hi :lower lo})
                                   :show {:main "cac judge" :sub "judging…"}
                                   :effects [[:judge-two {:upper (notes-of hi) :lower (notes-of lo) :key (key-of st args tree) :style (style-of st args)
                                                          :dux (o :dux) :k (o :k) :d (o :d) :imitation (o :imitation) :species (o :species) :invert (o :invert)}]]})
                                ;; cac inner: the highest voice the melody, the lowest the bass, any between them written
                                ;; anew; the melody read where each unit of the bass starts, as cac judge reads it
                                (= op :inner)
                                (if (< (count vs) 2)
                                  {:state st :show {:main "cac inner" :sub "✗ a melody and a bass: two voices"}}
                                  (let [melody (melody-of vs)
                                        bass (silences (bass-of (first vs) (or (get-in st [:over :unit]) (:unit args))) tree)
                                        us (units-of bass) starts (map :t us)
                                        heard (heard-at melody us)]
                                    {:state (assoc st :tree tree :bass bass :melody melody :seed (arg :seed 1) :staves (:staves args) :written-in (style-of st args)
                                                   :silent (count (remove some? heard))
                                                   :between (count (remove (fn [e] (some #(and (<= (- (:t e) 1e-6) %) (< (+ % 1e-6) (+ (:t e) (:dur e)))) starts)) melody)))
                                     :show {:main "cac inner" :sub "counting…"}
                                     :effects [[:inner {:style (style-of st args)
                                                        :spec {:soprano heard :bass (mapv #(dissoc % :t :dur :rest) (:notes bass))
                                                               :key (key-of st args tree) :seed (arg :seed 1) :want inner-rows}}]]}))
                                :else
                                (let [style (style-of st args)
                                      ;; (a style says how many parts it writes, unless [:voices n] asks)
                                      n (cond (= op :judge) (count vs) (and style (nil? (get-in st [:over :voices]))) nil :else (voices-n st args))
                                      bass (silences (bass-of (first vs) (or (get-in st [:over :unit]) (:unit args))) tree)
                                      ;; (a melody, for a style that leaves it free: judging, the voice named so, or the
                                      ;; highest of four; the others are the right hand)
                                      melody (when (next vs) (let [v (melody-of vs)] (when (or (not= op :judge) (= n 4) (= "melody" (:voice (first v)))) v)))
                                      us (units-of bass)]
                                  (cond
                                    (and n (not (#{2 3 4} n))) {:state st :show {:main "cac judge" :sub (str "✗ " n " voices: 2, 3 or 4")}}
                                    :else
                                    {:state (assoc st :tree tree :bass bass :uppers (vec (rest vs)) :n n :seed (or (get-in st [:over :seed]) (:seed args) 1)
                                                    :staves (:staves args) :written-in style :melody melody)
                                     :show {:main (str "cac " (name op)) :sub "counting…"}
                                     :effects [[:build {:notes (mapv #(dissoc % :t :dur :name :rest) (:notes bass)) :key (key-of st args tree) :voices n :fill (not= op :judge)
                                                        :count? (not= op :judge) :style style
                                                        :soprano (when melody (heard-at melody us))
                                                        :hands (when (= op :judge) (mapv #(heard-at % us) (reverse (remove #(= % melody) (rest vs)))))
                                                        :tree-style (when (and (= op :judge) (nil? style)) (tree-style tree))}]]})))))
                    ;; cac inner: alternative i sent out — its tree, and the decision as docs/engines.md writes a trace
                    offer (fn [st i by]
                            (let [ob (:ob st) alts (:alts st) a (nth alts i) k (.-key ob)
                                  names-of (fn [codes] (mapv #(.spell ob %) codes))
                                  midis (fn [codes] (mapv #(.midi ob %) codes))]
                              {:state (assoc st :chosen i)
                               :show {:main (str "cac inner · " (style-name ob))
                                      :sub (str (if (:count st) (str (:count st) " ways") "too many ways to count here") " · " (.-tonic k) " " (.-mode k)
                                                " · " (:why a))
                                      :rows (mapv (fn [a] {:label (:label a) :cost (:cost a) :any (:any a) :warning (:warning a) :alto (midis (.-alto (:R a))) :tenor (midis (.-tenor (:R a)))}) alts)
                                      :chosen i}
                               :out (into [[1 (cond-> {:step :inner-voices :place {:id "inner" :label "alto and tenor"}
                                                       :chosen (:id a) :by by :why (:why a) :remain (count alts)
                                                       :alternatives (vec (map-indexed (fn [j {:keys [id label cost claims why warning R]}]
                                                                                         (cond-> {:id id :label label :recommended (zero? j) :cost cost :why why :claims claims
                                                                                                  :alto (names-of (.-alto R)) :tenor (names-of (.-tenor R))}
                                                                                           warning (assoc :warning warning)))
                                                                                       alts))
                                                       :refused []
                                                       :count (or (:count st) "too many to count here") :key (str (.-tonic k) " " (.-mode k)) :style (style-name ob)}
                                                (pos? (:silent st)) (assoc :silent (:silent st))
                                                (pos? (:between st)) (assoc :between (:between st)))]
                                           [0 (inner-tree ob st a)]]
                                          (lens-msg st))}))
                    alt-of (fn [a] (-> (js->clj a :keywordize-keys true) (select-keys [:id :label :cost :claims :why :warning])
                                       (update :cost #(/ (js/Math.round (* 100 %)) 100)) (assoc :R (.-R a))))
                    ;; a continuo: a realization, another than the last one drawn (freer each time it comes out the same: a
                    ;; short phrase has few the engine likes), or any valid one
                    draw-one (fn [st how]
                               (loop [j 0]
                                 (let [d (js->clj (.draw (:continuo st) #js {:seed (+ (* 7919 j) (:seed st 1)) :temp (* temp (inc (/ j 2))) :any (= how :any)}) :keywordize-keys true)]
                                   (if (and d (< j 11) (= (:R d) (:R (:drawn st)))) (recur (inc j)) d))))
                    in-key (fn [ob] (str (.. ob -key -tonic) " " (.. ob -key -mode)))
                    said (fn [ob d] {:warnings (notes-of-units ob (:warnings d)) :facts (notes-of-units ob (:facts d))})
                    continuo-row (fn [ob d] {:label "continuo · right hand, 2 voices" :side (how-many (count (:warnings d)))
                                             :alto (mapv #(.midi ob %) (get-in d [:R :top])) :tenor (mapv #(.midi ob %) (get-in d [:R :middle]))})
                    send-continuo (fn [st d by]
                                    (let [ob (.-ob (:continuo st)) n (.-count (:continuo st)) w (how-many (count (:warnings d))) inner (= op :inner)
                                          why (str "a keyboard's right hand, the melody free above it · " w
                                                   (when (seq (:warnings d)) (str ": " (str/join "; " (distinct (map :why (:warnings d))))))
                                                   (when inner (str " · " (:no st))))
                                          tree (continuo-tree ob st (clj->js (:R d)) (:warnings d))]
                                      {:state (assoc st :drawn d :sent true :seed (mod (* (or (:seed st) 1) 48271) 2147483647))
                                       :show (cond-> {:main (str "cac " (name op) " · " (.-style (.-style ob))) :sub (if inner why (str (in-key ob) " · " w))}
                                               inner (assoc :rows [(continuo-row ob d)] :chosen 0))
                                       :out (into [[1 (merge {:count (or n "too many to count here") :key (in-key ob) :style (style-name ob)}
                                                             (when inner {:step :inner-voices :place {:id "inner" :label "alto and tenor"} :chosen "continuo" :by by :why why
                                                                          :alternatives [{:id "continuo" :label "a continuo's right hand"}] :refused [{:id "alto and tenor" :why (:no st)}]})
                                                             (said ob d))]
                                                   [0 (cond-> tree inner (with-meta {:why (str "cac inner: a continuo's right hand, 2 voices, the melody free above it (" w ")")}))]]
                                                  (lens-msg st))}))
                    emit-continuo (fn [st how]
                                    (if-let [d (draw-one st how)]
                                      (send-continuo st d :engine)
                                      (let [c (:continuo st) ob (.-ob c) where (dead-words ob st (.-dead c))
                                            why (if (nil? (.-count c)) "too long: no continuo found in time" (str "no continuo over this bass" (when where (str " — " where))))]
                                        {:state (dissoc st :continuo) :show {:main (str "cac " (name op)) :sub (str "✗ " why)}
                                         :out [[1 {:count (.-count c) :why why}]]})))
                    found (fn [st {:keys [found any continuo]}]
                            (let [ob (.-ob found) alts (mapv alt-of (.-alternatives found)) st (assoc st :ob ob :count (.-count found) :alts alts :any any)
                                  ;; no alto and tenor: why, and a continuo as a row, sent only when it is chosen
                                  no (fn [why more]
                                       (let [st (assoc (dissoc st :ob :any) :continuo continuo :no why) d (when continuo (draw-one st :engine)) ob (some-> continuo .-ob)]
                                         {:state (if d (assoc st :drawn d) (dissoc st :continuo))
                                          :show (cond-> {:main "cac inner" :sub (str "✗ " why)} d (assoc :rows [(continuo-row ob d)]))
                                          :out [[1 (cond-> (merge {:count 0 :why why} more)
                                                     d (assoc :chosen nil :alternatives [(merge {:id "continuo" :label "a continuo's right hand" :style (style-name ob)
                                                                                                 :why (str "a keyboard's right hand, the melody free above it: " (how-many (count (:warnings d))))}
                                                                                                (said ob d))]))]]}))]
                              (cond
                                (seq (.-unknown found))
                                (no (str "a note of the melody is not in the key: " (str/join ", " (distinct (map (fn [t] (let [e (at (:melody st) (:t (nth (units-of (:bass st)) t)))] (or (:name e) (api/midi-name (:pitch e))))) (.-unknown found))))) nil)
                                (seq alts) (offer st 0 :engine)
                                (.-late found) (no "too many to count here, and no voices found in time" {:count nil})
                                :else (let [d (.-dead found) where (dead-words ob st d)]
                                        (no (str "no alto and tenor between them" (when where (str " — " where))
                                                 (when (.-figures found) "; without the bass's figures there is a way"))
                                            (cond-> {:figures (boolean (.-figures found))} d (assoc :note (inc (.-note d)))))))))
                    ;; one realization, or the judgement, sent out
                    emit (fn [st how]
                           (let [ob (:ob st)]
                             (cond
                               (= op :imitation)
                               (let [r (rng (:seed st 1))
                                     ;; (not counted — too long here —: found by search, or none in time)
                                     R (cond
                                         (nil? (:count st)) (try (.search ob #js {:temp (if (= how :any) (max 2 temp) temp) :r r :ms search-ms})
                                                                 (catch :default e (if (.-tooLong e) nil (throw e))))
                                         (not= "0" (:count st)) (if (= how :any) (.sample ob r) (.engine ob #js {:temp temp :r r})))
                                     info {:count (or (:count st) "too many to count here") :k (.-k ob) :d (.-d ob) :imitation (band-name (arg :imitation 1))
                                           :key (str (.. ob -K -tonic) " " (.. ob -K -mode))}]
                                 (cond
                                   (seq (.-unknown ob))
                                   {:state st :show {:main "cac imitation" :sub (str "✗ out of the key: " (first (.-unknown ob)))}
                                    :out [[1 (assoc info :count 0 :why (str "notes out of the key: " (apply str (interpose ", " (.-unknown ob)))))]]}
                                   (and (nil? R) (nil? (:count st)))
                                   {:state st :show {:main "cac imitation" :sub "✗ too long: no comes found in time"}
                                    :out [[1 (assoc info :count nil :why "too many to count here, and no comes found in time")]]}
                                   (nil? R)
                                   {:state st :show {:main "cac imitation" :sub (str "✗ no comes: " (band-name (arg :imitation 1)) " · k " (.-k ob) " · d " (.-d ob))}
                                    :out [[1 (assoc info :count 0 :why "no comes for this dux: another k or d, a freer imitation")]]}
                                   :else
                                   {:state (update st :seed #(mod (* (or % 1) 48271) 2147483647))
                                    :show {:main (str "cac imitation · " (band-name (arg :imitation 1)))
                                           :sub (str (or (:count st) "too many to count:") " comes · k " (.-k ob) " · d " (.-d ob) " · " (.. ob -K -tonic) " " (.. ob -K -mode))}
                                    :out (into [[1 info] [0 (imitation-tree ob st R)]] (lens-msg st))}))
                               (= op :judge)
                               (let [ks (kernel-keys (:n st))
                                     ;; each upper voice, at the start of each unit: the note sounding then (at)
                                     ;; (where the bass rests there is no unit: nothing is judged there)
                                     codes (mapv (fn [ns] (mapv (fn [x] (some->> (at ns (:t x)) :pitch (.code ob))) (units-of (:bass st)))) (:uppers st))
                                     R (clj->js (zipmap (reverse ks) codes))
                                     why (if (some #(some nil? %) codes) "a note out of the key, or a voice silent" (.judge ob R))
                                     chords (when-not (some #(some nil? %) codes) (.chords ob R))]
                                 {:state st :show {:main (str "cac judge" (when-let [s (some-> (.-style ob) .-style)] (str " · " s))) :sub (if why (str "✗ " why) "✓ by the rules")}
                                  :out [[1 {:ok (nil? why) :style (style-name ob) :why why :chords (some-> chords js->clj)}]]})
                               :else
                               (let [r (rng (:seed st 1))
                                     ;; not counted (too many): found by search — :any with more chance in its order
                                     R (if (nil? (:count st))
                                         (try (.search ob #js {:temp (if (= how :any) (max 2 temp) temp) :r r :ms search-ms})
                                              (catch :default e (if (.-tooLong e) :too-long (throw e))))
                                         (if (= how :any) (.sample ob r) (.engine ob #js {:temp temp :r r})))]
                                 (cond
                                   (= R :too-long)
                                   {:state st :show {:main "cac partimento" :sub "✗ too long: no realization found in time"}
                                    :out [[1 {:count nil :why "too many to count here, and no realization found in time"}]]}
                                   (nil? R)
                                   ;; where it dies, and why: for whoever wrote the bass (a person, or Claude)
                                   (let [d (when (fn? (.-deadEnd ob)) (try (.deadEnd ob) (catch :default _ nil)))
                                         where (dead-words ob st d)
                                         why (str "no realization over this bass" (when where (str " — " where)))]
                                     {:state st :show {:main "cac partimento" :sub (str "✗ " why)}
                                      :out [[1 (cond-> {:count 0 :why why} d (assoc :note (inc (.-note d))))]]})
                                   :else
                                   {:state (update st :seed #(mod (* (or % 1) 48271) 2147483647))
                                    :show (shown ob st)
                                    :out (into [[1 (cond-> {:count (or (:count st) "too many to count here") :key (str (.. ob -key -tonic) " " (.. ob -key -mode))
                                                            :style (style-name ob)}
                                                     (seq (.-unknown ob)) (assoc :unknown (js->clj (.-unknown ob))))]
                                                [0 (realization ob st (:bass st) R)]]
                                               (lens-msg st))})))))]
                (cond
                  ;; the kernel counted: kept, and the first realization (or the judgement) sent
                  ;; the styles listed (outlet 1)
                  (and (= inlet :task) (= :styles (:task value)))
                  (if (:error value) {:state st :show {:main "cac" :sub (str "✗ " (:error value))}} {:state st :out [[1 {:styles (:value value)}]]})
                  (= value :styles) {:state st :effects [[:styles {}]]}
                  ;; two voices judged by a canon's rules: where they break them, and why (outlet 1), and the voices written
                  ;; again with :why on the notes that break one (their analysis layer)
                  (and (= inlet :task) (= :judge-two (:task value)))
                  (cond
                    (:error value) {:state st :show {:main "cac judge" :sub (str "✗ " (:error value))}}
                    (:bass (:value value)) (build (dissoc (assoc st :bass-judge true) :ob) (:tree st))
                    :else
                    (let [J (:judgement (:value value)) {:keys [upper lower]} (:two st) dv (:dux J)
                          write (fn [b vname]
                                  (let [role (if (= vname dv) "dux" "comes")
                                        rs (filter #(#{role "both"} (:voice %)) (:reasons J))]
                                    (into [:voice {:name role}]
                                          (map (fn [s nt]
                                                 (let [w (seq (distinct (keep #(when (and (<= s (:unit %)) (< (:unit %) (+ s (:units nt)))) (:why %)) rs)))
                                                       a (cond-> {:dur (:dur nt)} w (assoc :why (str/join "; " w)))]
                                                   (if (:midi nt) [:note (assoc a :pitch (or (:name nt) (api/midi-name (:midi nt))))] [:rest a])))
                                               (reductions + 0 (map :units (:notes b))) (:notes b)))))
                          ;; (from the highest voice down, whichever is the dux)
                          voices [(write upper "upper") (write lower "lower")]]
                      {:state (dissoc st :bass-judge)
                       :show {:main (str "cac judge · " (:style J))
                              :sub (cond (:ok J) (str "✓ by the rules · " (:imitation J) " · k " (:k J) " · d " (:d J))
                                         (:reasons J) (str "✗ " (count (:reasons J)) " · " (:why J))
                                         :else (str "✗ " (:why J)))}
                       :out (cond-> [[1 (-> (select-keys J [:ok :why :dux :k :d :imitation :key :style])
                                            (assoc :reasons (mapv #(update % :unit inc) (:reasons J)))
                                            (cond-> (seq (:unknown J)) (assoc :unknown (:unknown J))))]]
                              (:dux J) (conj [0 (into [:piece {:key (:key J)}] voices)]))}))
                  (and (= inlet :task) (= :inner (:task value)) (not (:error value))) (found st (:value value))
                  ;; a continuo's style: written, or judged — what it warns of beside whether it keeps the rules, and the
                  ;; voices written again with each :why on its note
                  (and (= inlet :task) (:continuo (:value value))) (emit-continuo (assoc st :continuo (:continuo (:value value))) :engine)
                  (and (= inlet :task) (:judged (:value value)))
                  (let [{:keys [ok why warnings facts chords style version]} (:judged (:value value)) bass (:bass st) us (units-of bass)
                        nth-note (vec (mapcat (fn [i nt] (repeat (:units nt) (inc i))) (range) (:notes bass)))
                        out-of (fn [xs] (mapv #(assoc % :note (nth nth-note (:unit %)) :unit (inc (:unit %))) xs))
                        hands (reverse (remove #(= % (:melody st)) (:uppers st)))
                        voices (concat (when (:melody st) [["melody" (:melody st)]]) (map vector ["right hand 1" "right hand 2"] hands) [["bass" (:notes bass)]])]
                    {:state st
                     :show {:main (str "cac judge · " style) :sub (if ok (str "✓ by the rules · " (how-many (count warnings))) (str "✗ " why))}
                     :out [[1 {:ok ok :style (str style (when version (str " " version))) :why why :warnings (out-of warnings) :facts (out-of facts) :chords chords}]
                           [0 (into [:piece (merge {:style (or (style-of st args) (tree-style (:tree st)))} (select-keys (api/tree-attrs (:tree st)) [:key]))]
                                    (map (fn [[nm ns]] (with-whys (into [:voice {:name nm}] (given-line (if (= nm "bass") (map #(cond-> (assoc % :pitch (:midi %)) (:key %) (assoc :local (:key %)) (nil? (:fig %)) (dissoc :fig)) ns) ns) (:u bass) (tree-end (:tree st))))
                                                                  us (filter #(= nm (:voice %)) warnings)))
                                         voices))]]})
                  (= inlet :task)
                  (if (:error value)
                    {:state st :show {:main (str "cac " (name op)) :sub (str "✗ " (:error value))}}
                    (emit (assoc st :ob (:ob (:value value)) :count (:count (:value value))) :engine))
                  ;; (a change first: [:voices 3] is a vector with a keyword first, as a tree's node is)
                  over? (if (:tree st) (build (dissoc st :ob :bass-judge :continuo :drawn :sent) (:tree st)) {:state st})
                  ;; the continuo cac inner offers: sent when it is chosen (its row, [:choose 0] or [:choose "continuo"]), and
                  ;; from then on a bang writes another
                  (and (= op :inner) (:continuo st) (vector? value) (= :choose (first value)))
                  (if (some #(= % (second value)) [0 "continuo"]) (send-continuo st (:drawn st) :musician) {:state st})
                  (and (:continuo st) (#{:bang :engine :any} value)) (if (or (:sent st) (not= op :inner)) (emit-continuo st value) {:state st})
                  ;; cac inner's alternatives: one by its place (from 0) or its id, the next, any other valid one
                  (and (vector? value) (= :choose (first value)))
                  (let [x (second value) alts (when (and (= op :inner) (:ob st)) (:alts st))
                        i (if (number? x) x (first (keep-indexed (fn [i a] (when (= x (:id a)) i)) alts)))]
                    (if (get alts i) (offer st i :musician) {:state st}))
                  (and (= op :inner) (:ob st) (#{:bang :engine} value)) (offer st (mod (inc (:chosen st)) (count (:alts st))) :engine)
                  (and (= op :inner) (:ob st) (= value :any))
                  (if-let [a ((:any st) (:seed st))]
                    (let [alts (conj (vec (remove :any (:alts st))) (assoc (alt-of a) :any true))]
                      (offer (assoc st :alts alts :seed (mod (* (or (:seed st) 1) 48271) 2147483647)) (dec (count alts)) :engine))
                    {:state st})
                  ;; a tree: the given
                  (api/tree? value) (build (dissoc st :ob :bass-judge :continuo :drawn :sent) value)
                  (nil? (:ob st)) {:state st}
                  (= value :any) (emit st :any)
                  (#{:bang :engine} value) (emit st :engine)
                  :else {:state st})))

   ;; ── view ──
   ;; what it says; and for cac inner a row an alternative, to press: its alto and its tenor drawn as steps, what it is
   ;; like, what it costs beside the one the style recommends (★); the chosen one outlined
   :draw (fn [{:keys [shown args]}]
           (let [{:keys [main sub rows chosen]} (when (map? shown) shown) wide (inner? args) w (if wide 412 186)
                 told (or sub (if wide "a tree of a melody and a bass in" "a tree in"))]
             (concat
              [[:rect {:x 2 :y 2 :w w :h (if wide (- inner-top 4) 42) :r 3 :stroke :grid :fill :bg}]
               [:text {:x 10 :y 20 :size (if (and (not wide) (> (count main) 22)) 11 13)} (or main "cac")]]
              (map-indexed (fn [i l] [:text {:x 10 :y (+ 36 (* i 12)) :size 9 :fill :soft} l]) (if wide (wrap told 71 3) [told]))
              (when wide
                (let [given (vec (remove :any rows)) other (first (filter :any rows))
                      all (mapcat (fn [r] (concat (:alto r) (:tenor r))) rows)
                      lo (when (seq all) (apply min all)) hi (when (seq all) (apply max all))
                      row (fn [slot k r text]
                            (let [y (+ inner-top (* slot row-h)) on (and r (= k chosen))]
                              [:group {:hit (if r k :any)}
                               (cond-> [[:rect {:x 2 :y y :w w :h (- row-h 3) :r 4 :stroke (if on :accent :grid) :weight (if on 2 1) :fill :grid}]
                                        [:text {:x 104 :y (+ y 13) :size 10} text]]
                                 r (conj (steps (:alto r) lo hi 10 y 84 {:stroke :ink :weight 1.5})
                                         (steps (:tenor r) lo hi 10 y 84 {:stroke :soft :weight 1.5})
                                         [:text {:x 406 :y (+ y 13) :anchor :end :size 9 :fill :soft}
                                          (if (or (:side r) (zero? k)) (or (:side r) "★") (str "+" (.toFixed (- (:cost r) (:cost (first rows))) 1)))]))]))]
                  (concat (map-indexed (fn [k r] (row k k r (str (when (:warning r) "⚠ ") (:label r)))) given)
                          (when (and (seq given) (not (:side (first given))))
                            [(row inner-rows (count given) other (if other (str "any: " (:label other)) "any other valid one"))])))))))})
