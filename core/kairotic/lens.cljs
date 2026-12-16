;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · lens: how a tree is written on staves, as a choice and not as part of the music (discussion #380)
;;
;; A tree holds only music: notes, durations, voices with their identity. A lens is a way of looking at it as
;; notation — how many staves, which voice on which staff, the clefs — and is not stored in the tree: a tree box keeps
;; only which lens it shows ([:open] by default, its name and parameters, as it keeps the layers it shows). A lens is
;; a pure function, tree → layout, written in EDN as its name and its parameters:
;;   :open                     open score: each voice on its own staff, from the highest to the lowest, its clef by
;;                             its range (treble, treble an octave down, bass) — {:order :tree} keeps the tree's order
;;   :closed                   closed score: two staves, the upper voices on a treble staff, the lower ones on a bass
;;                             staff (SA · TB) — {:upper 1} how many go on the upper one (half, by default)
;;   :grand                    the grand staff of a keyboard (Bach's inventions, suites, fugues): two staves joined by a
;;                             brace, the upper voices at home on the upper one and the lower ones on the lower one, as
;;                             in the closed score; a voice keeps its identity (its layer, its stems) and crosses to the
;;                             other staff only where it needs to — where its notes would need {:ledgers 2} or more
;;                             ledger lines on their own staff and fewer on the other —, a whole beat at a time (or a
;;                             tuplet, a chord), so that it does not jump staff note by note: MEI's cross-staff notes;
;;                             a long passage in the other register ({:long 2} measures or more) changes the staff's
;;                             clef there instead
;;   :ottava                   for a very wide range (Liszt, Ligeti, Crumb): up to four staves in a brace — a treble
;;                             staff an octave up (8va), the treble, the bass, a bass staff an octave down (8vb) —,
;;                             only those used; each voice at home on the staff most of its notes suit best (fewest
;;                             ledger lines),
;;                             a beat that needs {:ledgers 2} or more there drawn on the staff that suits it best
;;   [:closed {:upper 1}]      a lens with its parameters
;; (layout t lens) says what a lens makes of a tree; (through t lens) is the tree as that lens writes it, the staves
;; and clefs on its voices (:staff, :clef: what kairotic.mt writes in MEI), to be engraved; the tree itself is left
;; as it was.
;;
;; What older trees carry of their layout (cac partimento's :staff and :clef on its voices, that quantize keeps) is
;; read by the open lens as a hint: a voice with a :staff or a :clef keeps it.
;;
;; In the closed score and the grand staff, where a staff holds more than two voices, those that move together in a
;; measure are merged into chords ({:merge false} keeps every voice in its own layer).
;;
;; Hand corrections ("this note, down"), by note :id, are the lens's own parameters: {:at {"n12" "lower"}} draws
;; that note (or the chord it begins) on that staff whatever the lens would decide; each lens keeps its own. A lens can
;; be fixed (fix): its result frozen as an edition, every note's staff in :at and every clef change in :clefs, with the
;; step of the history it was fixed at ({:fixed {:step n}}); the notes it fixed keep their place, the ones added later
;; are placed by the live lens, and (unfixed t lens) says which those are. A fixed lens is a lens whose every decision
;; is a hand correction.
;;
;; To come (#380): the ottava systems, hand corrections by note :id, a lens
;; fixed as an edition, and the MEI written through the lens chosen.

(ns kairotic.lens
  (:require [clojure.string :as str]
            [kairotic.mt :as mt]
            [kairotic.optics :as o]))

;; ───────── the voices of a tree, as a lens sees them ─────────

(defn- midis [v]
  (vec (keep (fn [x] (when (= :note (mt/tag x)) (mt/midi-of (mt/attrs x))))
             (tree-seq mt/node? mt/kids (mt/expand v)))))

(defn voices
  "The voices of a tree as a lens sees them: [{:i :path :name :mean :lo :hi :midis :staff :clef}], in the tree's
   order (:staff and :clef what the voice carries, hints of an older layout)."
  [t]
  (let [ps (o/paths t :voices)]
    (vec (map-indexed
          (fn [i p]
            (let [v (o/get-in-node t p) a (if (= :voice (mt/tag v)) (mt/attrs v) {}) ms (midis v)]
              (cond-> {:i i :path p :name (str (or (:name a) (str "voice " (inc i)))) :midis ms}
                (seq ms) (assoc :mean (/ (reduce + ms) (count ms)) :lo (reduce min ms) :hi (reduce max ms))
                (some? (:staff a)) (assoc :staff (str (:staff a)))
                (some? (:clef a)) (assoc :clef (str (:clef a))))))
          ps))))

;; ───────── clefs ─────────

;; the lowest and highest lines of each clef's staff, as MIDI notes
(def staff-lines {"G" [64 77] "F" [43 57] "G8" [52 65]
                  "G8va" [76 89] "G15ma" [88 101] "F8vb" [31 45] "F15mb" [19 33]})

(defn ledgers
  "How many ledger lines a note needs on a clef's staff (about: a line every three and a half semitones)."
  [clef m]
  (let [[lo hi] (get staff-lines clef) x (max 0 (- m hi) (- lo m))]
    (js/Math.floor (/ (+ x 0.5) 3.5))))

(defn- mean-ledgers [clef ms] (if (seq ms) (/ (reduce + (map #(ledgers clef %) ms)) (count ms)) 0))

(defn clef-by-range
  "The clef a voice's notes ask for: treble or bass, as kairotic.mt chooses them (by their mean); the treble an
   octave down (G8) where it saves the ledger lines both of them need (a tenor's range) — for a voice named tenor,
   wherever its notes sit on it, as a choir's score writes it."
  ([ms] (clef-by-range ms nil))
  ([ms nm]
   (if (empty? ms)
     "G"
     (let [mean (/ (reduce + ms) (count ms))
           gf (if (< mean 57) "F" "G")]
       (cond (and (= "tenor" (some-> nm str str/lower-case)) (<= (mean-ledgers "G8" ms) 0.5)) "G8"
             (and (<= (mean-ledgers "G8" ms) 0.25) (>= (mean-ledgers gf ms) 0.75)) "G8"
             :else gf)))))

;; ───────── the lenses ─────────

(defn- by-register
  "The voices from the highest to the lowest (by the mean of their notes; a voice without notes stays after the one
   before it)."
  [vs]
  (let [keyed (reduce (fn [acc v] (conj acc [(or (:mean v) (:k (peek acc)) 1000) v])) [] vs)
        keyed (mapv (fn [[k v]] {:k k :v v}) keyed)]
    (mapv :v (sort-by (fn [{:keys [k v]}] [(- k) (:i v)]) keyed))))

(def satb {"soprano" "S" "alto" "A" "tenor" "T" "bass" "B"})

(defn- staff-name [names]
  (if (every? satb names) (str/join " " (map satb names)) (str/join " · " names)))

(defn- open-layout [vs {:keys [order]}]
  (let [vs (if (= order :tree) vs (by-register vs))]
    (mapv (fn [v] {:voice (:name v) :i (:i v)
                   :staff (or (:staff v) (:name v))
                   :clef (or (:clef v) (clef-by-range (:midis v) (:name v)))
                   :hint (boolean (or (:staff v) (:clef v)))})
          vs)))

(defn- closed-layout [vs {:keys [upper]}]
  (let [vs (by-register vs) n (count vs)]
    (if (< n 2)
      (open-layout vs {})
      (let [u (max 1 (min (dec n) (or upper (js/Math.ceil (/ n 2)))))
            [up lo] (split-at u vs)
            hi-name (staff-name (map :name up)) lo-name (staff-name (map :name lo))]
        (vec (concat (map (fn [v] {:voice (:name v) :i (:i v) :staff hi-name :clef "G"}) up)
                     (map (fn [v] {:voice (:name v) :i (:i v) :staff lo-name :clef "F"}) lo)))))))

(defn- grand-layout [vs m]
  (mapv (fn [v up?] (assoc v :staff (if up? "upper" "lower") :clef (if up? "G" "F") :label false))
        (closed-layout vs m)
        (let [n (count vs) u (if (< n 2) (if (and (seq vs) (< (or (:mean (first vs)) 60) 57)) 0 1)
                                 (max 1 (min (dec n) (or (:upper m) (js/Math.ceil (/ n 2))))))]
          (concat (repeat u true) (repeat false)))))

;; ───────── crossing staves (the grand staff) ─────────

(defn- beat-of [meter]
  (let [[p q] (or meter [4 4])] (if (and (= q 8) (zero? (mod p 3)) (> p 3)) 1.5 (/ 4 q))))

(defn- events
  "The events of a voice that may cross, with where they start: [{:path :onset :group :midi}] — a note, or a chord
   (its notes' mean), or a tuplet's notes together (one group); onsets in beats from the voice's start."
  [v]
  (let [out (atom []) gid (atom 0) mi (atom -1)]
    (letfn [(dur [n] (or (:dur (mt/attrs n)) 1))
            (go [n path t meter mstart scale tg]
              (let [tag (mt/tag n) a (mt/attrs n)]
                (case tag
                  (:voice :seq :measure)
                  (let [meter (or (:meter a) meter) mstart (if (= tag :measure) t mstart)
                        _ (when (= tag :measure) (swap! mi inc))]
                    (reduce (fn [t [i k]] (go k (conj path i) t meter mstart scale tg)) t (map-indexed vector (mt/kids n))))
                  :tuplet
                  (let [[p q] (or (:ratio a) [3 2]) g (swap! gid inc)]
                    (reduce (fn [t [i k]] (go k (conj path i) t meter mstart (* scale (/ q p)) [:t g])) t (map-indexed vector (mt/kids n))))
                  :note
                  (let [m (mt/midi-of a)]
                    (when (and m (not (:grace a)))
                      (swap! out conj {:path path :onset t :midi m :measure @mi
                                       :group (or tg [:b mstart (js/Math.floor (/ (- t mstart) (beat-of meter)))])}))
                    (if (:grace a) t (+ t (* scale (dur n)))))
                  :chord
                  (let [ms (keep (fn [k] (when (= :note (mt/tag k)) (mt/midi-of (mt/attrs k)))) (mt/kids n))]
                    (when (seq ms)
                      (swap! out conj {:path path :onset t :midi (/ (reduce + ms) (count ms)) :measure @mi
                                       :group (or tg [:b mstart (js/Math.floor (/ (- t mstart) (beat-of meter)))])}))
                    (+ t (* scale (dur n))))
                  :rest (+ t (* scale (dur n)))
                  t)))]
      (go v [] 0 [4 4] 0 1 nil)
      @out)))

(defn crossings
  "Where a voice at home on a staff (clef G or F) crosses to the other one: the paths (inside the voice) of the
   notes and chords drawn there. A note is a candidate where it needs `ledgers` or more ledger lines on its own staff
   and fewer on the other; a beat (or a tuplet) crosses when most of its notes are candidates, all of them together."
  ([v home ledgers-max] (crossings v home ledgers-max #{}))
  ([v home ledgers-max skip]
  (let [other ({"G" "F" "F" "G"} home)
        evs (remove (fn [e] (contains? skip (:measure e))) (events v))
        cand? (fn [{:keys [midi]}] (let [h (ledgers home midi)] (and (>= h ledgers-max) (< (ledgers other midi) h))))]
    (vec (mapcat (fn [[_ es]] (if (> (count (filter cand? es)) (/ (count es) 2)) (map :path es) []))
                 (sort-by (comp :onset first second) (group-by :group evs)))))))

(defn clef-changes
  "The measures (by index) where a staff of the grand staff changes to the other clef: where most of the notes of the
   voices at home on it would need `ledgers` or more ledger lines there and fewer on the other clef, for `long` (2)
   measures in a row or more — a long passage in the other register changes the clef, a short one crosses."
  [vs home ledgers-max long]
  (let [other ({"G" "F" "F" "G"} home)
        cand? (fn [{:keys [midi]}] (let [h (ledgers home midi)] (and (>= h ledgers-max) (< (ledgers other midi) h))))
        by-m (group-by :measure (mapcat events vs))
        n (inc (reduce max -1 (keys by-m)))
        marked (mapv (fn [j] (let [es (get by-m j)] (and (seq es) (> (count (filter cand? es)) (/ (count es) 2))))) (range n))
        runs (reduce (fn [acc [j on?]] (if on?
                                         (if (and (seq acc) (= (dec j) (peek (peek acc)))) (conj (pop acc) (conj (peek acc) j)) (conj acc [j]))
                                         acc))
                     [] (map-indexed vector marked))]
    (set (mapcat (fn [r] (when (>= (count r) long) r)) runs))))

;; ───────── voices that move together, merged into chords ─────────

(defn- rhythm-of
  "A measure's rhythm, to see whether voices move together: [[:sound dur tie cross] [:rest dur] …], or nil when it holds
   anything but notes, chords and rests."
  [m]
  (let [ks (mt/kids m)]
    (when (every? (fn [k] (#{:note :rest :chord} (mt/tag k))) ks)
      (mapv (fn [k] (let [a (mt/attrs k)]
                      (if (= :rest (mt/tag k))
                        [:rest (:dur a)]
                        [:sound (:dur a) (boolean (:tie a)) (:cross a) (boolean (:grace a))])))
            ks))))

(defn- merge-measures
  "One measure from several that move together: a chord where they sound, a rest where they rest."
  [ms]
  (mt/with-kids (first ms)
    (apply mapv (fn [& ks]
                  (if (= :rest (mt/tag (first ks)))
                    (first ks)
                    (let [notes (mapcat (fn [k] (if (= :chord (mt/tag k)) (mt/kids k) [(mt/update-attrs k dissoc :dur :cross)])) ks)
                          a (mt/attrs (first ks))]
                      (mt/make :chord (cond-> {:dur (:dur a)} (:cross a) (assoc :cross (:cross a))) (vec notes)))))
           (map mt/kids ms))))

(defn merged
  "A tree's voices merged into chords where, on a staff holding more than two of them, some move together in a
   measure (the same rhythm): the highest of them takes the chords, the others are silent there (a chorale written on
   two staves). `layout` the lens's voices, `ps` the voices' paths."
  [t lay ps]
  (let [staves (vals (group-by :staff lay))]
    (reduce
     (fn [t on-staff]
       (if (<= (count on-staff) 2)
         t
         (let [vps (mapv (fn [v] (nth ps (:i v))) on-staff)
               mps (mapv (fn [p] (mapv (fn [q] (into p q)) (o/paths (o/get-in-node t p) :measures))) vps)
               nm (reduce min (map count mps))]
           (reduce (fn [t j]
                     (let [cells (mapv (fn [ms] (nth ms j)) mps)
                           sigs (mapv (fn [p] (rhythm-of (o/get-in-node t p))) cells)
                           groups (vals (group-by (fn [i] (nth sigs i)) (filter (fn [i] (some (fn [x] (= :sound (first x))) (nth sigs i))) (range (count cells)))))]
                       (reduce (fn [t g]
                                 (if (< (count g) 2)
                                   t
                                   (let [[top & rest-of] (sort g)
                                         merged-m (merge-measures (mapv (fn [i] (o/get-in-node t (nth cells i))) (sort g)))]
                                     (reduce (fn [t i] (o/update-in-node t (nth cells i) (fn [m] (mt/with-kids m []))))
                                             (o/update-in-node t (nth cells top) (constantly merged-m))
                                             rest-of))))
                               t groups)))
                   t (range nm)))))
     t staves)))

;; ───────── the ottava staves (a very wide range) ─────────

(def ottava-staves "The staves of the ottava lens, from the top: [name clef]."
  [["8va" "G8va"] ["upper" "G"] ["lower" "F"] ["8vb" "F8vb"]])

(def ^:private ottava-pref {"upper" 0 "lower" 1 "8va" 2 "8vb" 3})

(defn- best-staff
  "The ottava staff a set of notes needs fewest ledger lines on (the treble and bass before the ottava ones)."
  [ms]
  (first (sort-by (fn [[nm c]] [(reduce + (map #(ledgers c %) ms)) (ottava-pref nm)]) ottava-staves)))

(defn- home-staff
  "The ottava staff most of a voice's notes suit best (the treble and bass first, on a tie)."
  [ms]
  (let [fr (frequencies (map (fn [m] (first (best-staff [m]))) ms))]
    (first (filter (fn [[nm]] (= nm (first (sort-by (fn [nm] [(- (get fr nm 0)) (ottava-pref nm)]) (keys fr))))) ottava-staves))))

(defn- ottava-layout [vs m]
  (mapv (fn [v] (let [[nm c] (if (seq (:midis v)) (home-staff (:midis v)) ["upper" "G"])]
                  {:voice (:name v) :i (:i v) :staff nm :clef c :label false}))
        (by-register vs)))

(defn ottava-crossings
  "Where a voice at home on an ottava staff goes elsewhere: [[path staff] …], a beat (or a tuplet, a chord) at a time,
   where its notes need `ledgers` or more ledger lines on average at home and fewer on the staff that suits them best."
  [v home ledgers-max]
  (let [home-clef (some (fn [[nm c]] (when (= nm home) c)) ottava-staves)]
    (vec (mapcat (fn [[_ es]]
                   (let [ms (map :midi es)
                         at-home (/ (reduce + (map #(ledgers home-clef %) ms)) (count ms))
                         [nm c] (best-staff ms)]
                     (if (and (not= nm home) (>= at-home ledgers-max)
                              (< (/ (reduce + (map #(ledgers c %) ms)) (count ms)) at-home))
                       (map (fn [e] [(:path e) nm]) es)
                       [])))
                 (sort-by (comp :onset first second) (group-by :group (events v)))))))

(defn- with-ottava-staves
  "The written tree with a silent voice for each ottava staff its notes are drawn on but no voice lives on (so that the
   staff is there), in the staves' order from the top."
  [w]
  (let [ps (o/paths w :voices)
        parent (when (seq ps) (vec (butlast (first ps))))]
    (if (or (empty? ps) (= ps [[]]) (not (every? (fn [p] (= parent (vec (butlast p)))) ps)))
      w
      (let [vs (o/view w :voices)
            homes (set (map (fn [v] (or (:staff (mt/attrs v)) (:name (mt/attrs v)))) vs))
            used (set (keep (fn [n] (:cross (mt/attrs n))) (o/view w [[:where (fn [n] (and (#{:note :chord} (mt/tag n)) (:cross (mt/attrs n))))]])))
            missing (remove homes used)
            ref (first vs)
            silent (fn [nm] (into [:voice {:name nm :clef (some (fn [[x c]] (when (= x nm) c)) ottava-staves) :staff-label false :silent true}]
                                  (map (fn [mm] [:measure (assoc (select-keys (mt/attrs mm) [:meter]) :silent true)]) (o/view ref :measures))))
            order (fn [v] (get {"8va" 0 "upper" 1 "lower" 2 "8vb" 3} (or (:staff (mt/attrs v)) (:name (mt/attrs v))) 1))]
        (if (empty? missing)
          w
          (o/update-in-node w parent
                            (fn [n] (let [ks (mt/kids n)
                                          voice? (fn [k] (= :voice (mt/tag k)))
                                          all-vs (sort-by order (concat (filter voice? ks) (map silent missing)))
                                          others (remove voice? ks)]
                                      (mt/with-kids n (vec (concat all-vs others)))))))))))

(def lenses
  {:open   {:doc "open score: each voice on its own staff, from the highest to the lowest, its clef by its range"
            :layout open-layout}
   :closed {:doc "closed score: the upper voices on a treble staff, the lower ones on a bass staff"
            :layout closed-layout :merge true}
   :grand  {:doc "a keyboard's grand staff: two staves in a brace, a voice crossing to the other where it needs to"
            :layout grand-layout :cross true :merge true}
   :ottava {:doc "up to four staves for a very wide range (8va, treble, bass, 8vb), each voice where it needs fewest ledger lines"
            :layout ottava-layout :cross :ottava :merge true}})

(defn spec
  "A lens as [name params]: nil is the open score; a name, or [name {params}]. Throws on a lens that is not known."
  [x]
  (let [[k m] (cond (nil? x) [:open {}]
                    (keyword? x) [x {}]
                    (and (vector? x) (keyword? (first x))) [(first x) (or (second x) {})]
                    :else (throw (js/Error. (str "A lens is a name (:open, :closed) or [name {params}], not " (pr-str x)))))]
    (when-not (contains? lenses k)
      (throw (js/Error. (str "No lens " (pr-str k) ": the lenses are " (str/join ", " (map pr-str (sort (keys lenses))))))))
    (when-not (map? m) (throw (js/Error. (str "A lens's parameters are a map: " (pr-str m)))))
    [k m]))

(defn layout
  "What a lens makes of a tree: {:lens [name params] :voices [{:voice :i :staff :clef} …] :staves [{:name :clef
   :voices […]} …]}, the voices and the staves in the order they are written."
  ([t] (layout t nil))
  ([t lens]
   (let [[k m :as sp] (spec lens)
         vs ((get-in lenses [k :layout]) (voices t) m)
         staves (reduce (fn [acc {:keys [staff clef voice]}]
                          (if-let [j (first (keep-indexed (fn [j s] (when (= staff (:name s)) j)) acc))]
                            (update-in acc [j :voices] conj voice)
                            (conj acc {:name staff :clef clef :voices [voice]})))
                        [] vs)]
     {:lens sp :voices vs :staves staves})))

;; ───────── hand corrections, and what to review ─────────

(defn- event-midi [n]
  (if (= :chord (mt/tag n))
    (let [ms (keep (fn [k] (when (= :note (mt/tag k)) (mt/midi-of (mt/attrs k)))) (mt/kids n))] (when (seq ms) (/ (reduce + ms) (count ms))))
    (mt/midi-of (mt/attrs n))))

(defn- kept-at
  "A lens's corrections ({:at {id staff}}) on the staves it has."
  [m vs]
  (let [staves (set (map :staff vs))]
    (into {} (for [[id s] (:at m) :when (contains? staves (str s))] [id (str s)]))))

(declare event-id)

(defn- out-of-range?
  "Whether a note (or chord) put on a staff by :at needs three or more ledger lines there and fewer on another of the
   lens's staves: edited out of its staff's range since it was put there."
  [vs at n]
  (when-let [s (get at (event-id n))]
    (let [clefs (into {} (map (juxt :staff :clef) vs)) mid (event-midi n) c (get clefs s)]
      (when (and mid (get staff-lines c))
        (let [h (ledgers c mid)]
          (and (>= h 3) (some (fn [c2] (and (get staff-lines c2) (< (ledgers c2 mid) h))) (vals clefs))))))))

(defn event-id
  "The :id a note or a chord goes by for a lens: its own, or (a chord) its first note's."
  [n]
  (or (:id (mt/attrs n))
      (when (= :chord (mt/tag n)) (some (fn [k] (when (= :note (mt/tag k)) (:id (mt/attrs k)))) (mt/kids n)))))

(declare through* through**)

(defn through
  "The tree as a lens writes it: its voices in the order of the layout, each with the :staff and :clef the lens gives
   it (what kairotic.mt writes in MEI). A tree that is one voice without a :voice node is left as it is."
  ([t] (through t nil))
  ([t lens]
   (if (= [[]] (o/paths t :voices))
     t
     (through* t lens))))

(defn- through** [t lens]
   (let [[k m] (spec lens)
         cross? (get-in lenses [k :cross])
         merge? (and (get-in lenses [k :merge]) (not (false? (:merge m))))
         ;; crossing staves, and merging voices, needs every note's place in time: durations and meters written out
         t (if (or cross? merge?) (mt/with-meters (mt/explicit (mt/expand t))) t)
         {vs :voices} (layout t lens)
         ps (o/paths t :voices)
         lmax (or (:ledgers m) 2)
         ;; where a staff changes clef (a long passage in the other register): the clef on those measures of its voices
         changes (cond
                   (:clefs m)
                   (into {} (for [[staff cs] (:clefs m)
                                  :let [home (:clef (first (filter #(= (str staff) (:staff %)) vs)))]
                                  :when home]
                              ;; a fixed lens's clef changes, as it was fixed ({staff {measure clef}}: one clef a staff)
                              [(str staff) [(or (first (vals cs)) ({"G" "F" "F" "G"} home)) (set (keys cs))]]))
                   (true? cross?)
                   (into {} (for [[staff on] (group-by :staff vs)
                                  :let [home (:clef (first on))
                                        js (clef-changes (mapv (fn [v] (o/get-in-node t (nth ps (:i v)))) on) home lmax (or (:long m) 2))]]
                              [staff [({"G" "F" "F" "G"} home) js]]))
                   :else {})
         t (reduce (fn [t {:keys [i staff]}]
                     (let [[c js] (get changes staff) p (nth ps i) mps (o/paths (o/get-in-node t p) :measures)]
                       (reduce (fn [t j] (o/update-in-node t (into p (nth mps j)) (fn [n] (mt/update-attrs n assoc :clef c))))
                               t (filter #(< % (count mps)) (sort js)))))
                   t (filter #(seq (second (get changes (:staff %)))) vs))
         ;; the notes a voice draws on the other staff, :cross with that staff's name (not where its staff changed clef)
         t (cond
             (true? cross?)
             (reduce (fn [t {:keys [i staff clef]}]
                       (let [p (nth ps i) other (if (= staff "upper") "lower" "upper")]
                         (reduce (fn [t q] (o/update-in-node t (into p q) (fn [n] (mt/update-attrs n assoc :cross other))))
                                 t (crossings (o/get-in-node t p) clef lmax (or (second (get changes staff)) #{})))))
                     t vs)
             (= :ottava cross?)
             (reduce (fn [t {:keys [i staff]}]
                       (let [p (nth ps i)]
                         (reduce (fn [t [q s]] (o/update-in-node t (into p q) (fn [n] (mt/update-attrs n assoc :cross s))))
                                 t (ottava-crossings (o/get-in-node t p) staff lmax))))
                     t vs)
             :else t)
         ;; the hand corrections (and a fixed lens's places): a note, or the chord it begins, on the staff :at says — unless
         ;; it was edited out of that staff's range (to review: placed as the live lens would); in a fixed lens, a note
         ;; it did not fix (added later) goes where the fixed ones of its beat went, if any
         at (kept-at m vs)
         t (if (seq at)
             (reduce (fn [t {:keys [i staff]}]
                       (let [p (nth ps i)
                             evs (mapv (fn [e] (let [n (o/get-in-node t (into p (:path e)))] (assoc e :id (event-id n) :node n))) (events (o/get-in-node t p)))
                             ;; to review: out of the range of the staff it was put on, where the live lens would not put it
                             review? (fn [e] (and (some? (:id e)) (contains? at (:id e)) (out-of-range? vs at (:node e))
                                                  (not= (get at (:id e)) (or (:cross (mt/attrs (:node e))) staff))))
                             placed-at (fn [e] (when (and (some? (:id e)) (contains? at (:id e)) (not (review? e))) (get at (:id e))))
                             fixed? (:fixed m)
                             by-group (group-by :group evs)
                             where (fn [e] (or (placed-at e)
                                               (when (and fixed? (not (review? e)))
                                                 (let [ss (keep placed-at (get by-group (:group e)))]
                                                   (when (seq ss) (key (apply max-key val (frequencies ss))))))))]
                         (reduce (fn [t e] (if-let [s (where e)]
                                             (o/update-in-node t (into p (:path e))
                                                               (fn [n] (mt/update-attrs n (fn [a] (if (= s staff) (dissoc a :cross) (assoc a :cross s))))))
                                             t))
                                 t evs)))
                     t vs)
             t)
         ;; voices moving together, on a staff that holds more than two, as chords
         t (if merge? (merged t vs ps) t)]
     (if (or (empty? vs) (= ps [[]]))
       t
       (let [by-i (into {} (map (fn [v] [(:i v) v]) vs))
             rank (into {} (map-indexed (fn [r v] [(:i v) r]) vs))
             ;; each voice with its staff and clef
             t2 (reduce (fn [t [i p]]
                          (let [{:keys [staff clef label]} (get by-i i)]
                            (o/update-in-node t p (fn [n] (mt/update-attrs n (fn [a] (cond-> (assoc a :clef clef)
                                                                                        (false? label) (assoc :staff-label false)
                                                                                        (not= staff (str (or (:name a) (str "voice " (inc i))))) (assoc :staff staff)
                                                                                        (= staff (str (or (:name a) (str "voice " (inc i))))) (dissoc :staff))))))))
                        t (map-indexed vector ps))
             ;; and in the order of the layout, among the kids of each node that holds voices
             parents (group-by (fn [[_ p]] (vec (butlast p))) (map-indexed vector ps))]
         (reduce (fn [t [pp ivs]]
                   (let [slots (mapv (fn [[_ p]] (last p)) ivs)
                         ordered (sort-by (fn [[i _]] (get rank i)) ivs)]
                     (o/update-in-node t pp
                                       (fn [n] (let [ks (mt/kids n)
                                                     moved (reduce (fn [ks [slot [_ p]]] (assoc ks slot (nth (mt/kids (o/get-in-node t2 pp)) (last p))))
                                                                   ks (map vector slots ordered))]
                                                 (mt/with-kids n moved))))))
                 t2 parents)))))

(defn- through* [t lens]
  (let [w (through** t lens)]
    ;; the ottava staves only notes are drawn on: a silent voice each, so that they are there
    (if (= :ottava (first (spec lens))) (with-ottava-staves w) w)))

;; ───────── fixing a lens: its result as an edition ─────────

(defn- sounding-paths
  "The paths of a written tree's voices, without the silent ones a lens added (an ottava staff's)."
  [w]
  (vec (remove (fn [p] (:silent (mt/attrs (o/get-in-node w p)))) (o/paths w :voices))))

(defn- placed
  "Every note and chord a lens writes, with its :id and the staff it is drawn on: [{:id :staff}] (no :id, nil)."
  [w lay ps]
  (vec (for [{:keys [i staff]} lay
             n (o/view w (into (nth ps i) [[:where (fn [n] (#{:note :chord} (mt/tag n)))]]))]
         {:id (event-id n) :staff (or (:cross (mt/attrs n)) staff)})))

(defn fix
  "The lens fixed on a tree, as [name params]: what it does now — every note's staff by :id in :at (hand corrections
   kept), every clef change in :clefs — frozen, with {:fixed {:step step}}. Notes without an :id cannot be fixed
   (mei/ensure-ids names them first)."
  [t lens step]
  (let [[k m] (spec lens)
        m0 (dissoc m :fixed :clefs)
        w (through t [k m0])
        ps (sounding-paths w)
        lay (:voices (layout t [k m0]))
        ;; the written tree's voices are in the layout's order: the i-th of `ps` is the i-th of the layout
        lay (mapv (fn [r v] (assoc v :i r)) (range) lay)
        at (into {} (keep (fn [{:keys [id staff]}] (when (some? id) [id staff])) (placed w lay ps)))
        clefs (reduce (fn [acc {:keys [i staff]}]
                        (reduce (fn [acc [j mm]] (if-let [c (:clef (mt/attrs mm))] (assoc-in acc [staff j] c) acc))
                                acc (map-indexed vector (o/view w (into (nth ps i) [:measures])))))
                      {} lay)]
    [k (cond-> (assoc m0 :at at :fixed {:step step})
         (seq clefs) (assoc :clefs clefs))]))

(defn unfixed
  "The notes and chords with an :id a fixed lens did not fix (added after it was fixed), by their :ids."
  [t lens]
  (let [[_ m] (spec lens) at (:at m)]
    (vec (for [n (o/view t [[:where (fn [n] (#{:note :chord} (mt/tag n)))]])
               :let [id (event-id n)]
               :when (and (some? id) (not (contains? at id)))]
           id))))

(defn review
  "The notes (and chords) a lens's corrections put on a staff that has since become wrong for them — edited out of its
   range (three or more ledger lines there, fewer on another staff): by :id. The lens places them as if they were new."
  [t lens]
  (let [[k m] (spec lens)
        t (mt/expand t)
        lay (:voices (layout t [k m]))
        at (kept-at m lay)
        ;; where the live lens puts each note (with the fixed clefs, without the places)
        m0 (dissoc m :at :fixed)
        w (through t [k m0])
        live (into {} (map (juxt :id :staff) (placed w (mapv (fn [r v] (assoc v :i r)) (range) (:voices (layout t [k m0]))) (sounding-paths w))))]
    (vec (for [n (o/view t [[:where (fn [n] (#{:note :chord} (mt/tag n)))]])
               :let [id (event-id n)]
               :when (and (out-of-range? lay at n) (not= (get at id) (get live id)))]
           id))))
