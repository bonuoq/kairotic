;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 89 · step 1 of the chorale: the cadences (discussion #731; #353's first priority).
;;
;; Under a given soprano, at each fermata, the whole cadence is one decision: the key it closes in, its type, the bass of
;; its last three quarters and what the V carries (a 7th, a 4–3, a 6/4). A later step (the bass, the progression, the
;; inner voices) gets it as given and cannot change it: if the cadence asks for a V with a 4–3, the voices must hold it.
;;
;;   a place      one phrase of the chorale: {:id :soprano [midi …] :strong [bool …]}, a quarter at a time
;;   a candidate  {:id :key :relation :type :bass [ante penult final] :figure :chords [names names names]}
;;                :bass in degrees of the cadence's key (movable do, tonal.cljc); :abs the pitch classes they sound (C 0)
;;   the types    below, as data: what the last two bass notes do and what chord the phrase ends on
;;
;; The same function reads Bach and judges the candidates (matches?), so his cadence and ours are read alike.

(ns cadences
  (:require ["./core.mjs" :as core]
            ["./tonal.mjs" :as t]))

;; ───────── the catalogue ─────────

(def types
  "The cadences a phrase may end with: the bass's last two notes (degrees of the cadence's key) and the chord
   the phrase ends on. :figures, what the V may carry; :modes, where only some modes have it."
  [{:id :authentic   :doc "V → I, the bass falling a 5th or rising a 4th."
    :penult [:sol] :final :I :figures [:plain :seven :sus43 :sixfour]}
   {:id :authentic-6 :doc "V6, V4/3 or vii° → I, the bass moving by step onto the tonic."
    :penult [:ti :re] :final :I :figures [:plain]}
   {:id :plagal      :doc "IV or IV6 → I."
    :penult [:fa :la] :final :I :figures [:plain]}
   {:id :half        :doc "Any chord → V, the phrase left open on the dominant (from a 6/4 on the same bass too); the V may hold a 4–3 (do falling to ti in an inner voice)."
    :penult [:do :ra :re :me :mi :fa :fi :sol :la :te :ti] :final :V :figures [:plain :sus43]}
   {:id :phrygian    :doc "iv6 → V in minor, the bass falling a semitone onto the dominant."
    :penult [:le] :final :V :figures [:plain] :modes #{"minor"}}
   {:id :deceptive   :doc "V → vi, the bass rising a step where the tonic was expected."
    :penult [:sol] :final :vi :figures [:plain :seven :sus43 :sixfour]}])

(def type-ids (mapv :id types))

(def figures
  {:plain   "the V as it is"
   :seven   "the V with its 7th"
   :sus43   "the V's first quarter with a 4th that falls to the 3rd (the tonic held over the bass's 5th)"
   :sixfour "the V's first quarter as a 6/4 (the tonic's 3rd and root over the bass's 5th), then 5/3"})

(defn final-chord "The chord a type ends on, in mode m." [ty m]
  (case (:final ty)
    :I (if (== m "minor") :i :I)
    :V :V
    :vi (if (== m "minor") :VI :vi)))

(defn final-tones "What the soprano may sing on the last chord: in minor, the major 3rd of a tierce de Picardie too."
  [ty m]
  (if (and (== m "minor") (== (:final ty) :I)) #{:do :me :mi :sol} (t/chord m (final-chord ty m))))

(defn penult-chords "The chords over the penultimate bass note: what the type asks, or any that holds it." [ty m p]
  (case (:id ty)
    :authentic [:V]
    :deceptive [:V]
    :authentic-6 (filterv #(contains? #{:V :vii} %) (t/chords-over m p))
    :plagal (filterv #(contains? #{:IV :iv :ii} %) (t/chords-over m p))
    :phrygian [:iv]
    (filterv #(not= % :V) (t/chords-over m p))))

(defn v-at
  "Which of the last three quarters is the V's first, when the penultimate bass is the dominant: 0 (the V held two
   quarters) or 1; nil when the bass has no V there."
  [bass]
  (when (== (nth bass 1) :sol) (if (== (nth bass 0) :sol) 0 1)))

(defn plainest
  "The plainest chord of mode m over bass degree b: in root position or its first inversion, the primary chords of the
   mode first (IV over fa, I over mi as I6, ii over re; in minor i and iv before the major I and IV); nil when none
   holds it so. Given the soprano's degree s over it, only a chord that holds s (when one does)."
  ([m b] (plainest m b nil))
  ([m b s]
   (let [plain (if (== m "minor")
                 ["i" "iv" "V" "VI" "ii" "III" "VII" "V/V" "I" "IV" "vii" "vi" "iii"]
                 ["I" "IV" "V" "ii" "vi" "V/V" "iii" "vii" "i" "iv" "VI" "III" "VII"])
         score (fn [ch] (let [k (.indexOf plain ch) iv (t/interval (get t/roots ch) b)]
                          (cond (neg? k) nil (== iv 0) k (contains? #{3 4} iv) (+ k 0.5) :else nil)))
         all (filter score (t/chords-over m b))
         holds (if (some? s) (filter #(contains? (t/chord m %) s) all) [])]
     (first (sort-by score (if (seq holds) holds all))))))

(defn cadence-chords
  "A cadence's three chords, [ante penult final], each {:name :seventh} (and :figure on the V that carries one): what
   figured-bass names, as chords, for a voice that sounds what the figures say."
  [c]
  (let [m (:mode (:key c)) [_ p _] (:bass c)
        ty (first (filter #(== (:id %) (:type c)) types))
        long? (== (v-at (:bass c)) 0)
        fig (:figure c)
        v {:name :V :seventh (== fig :seven) :figure fig}
        penult (case (:type c)
                 (:authentic :deceptive) v
                 :authentic-6 {:name :V :seventh (== p :re)}
                 :plagal {:name (if (and (== m "minor") (== p :fa)) :iv :IV) :seventh false}
                 :phrygian {:name :iv :seventh false}
                 (if (:penult-fig c)
                   {:name :V :seventh false :figure (case (:penult-fig c) "V6/4" :sixfour "V4" :sus43 :plain)}
                   {:name (or (:penult c) (plainest m p)) :seventh false}))]
    [(if (and long? (contains? #{:sus43 :sixfour} fig)) v {:name (:chord (:ante c)) :seventh (:seventh (:ante c))})
     penult
     (cond-> {:name (final-chord ty m) :seventh false} (and (== (:type c) :half) (== fig :sus43)) (assoc :figure :sus43))]))

(defn figured-bass
  "A cadence's three chords as a continuo player names them over its three bass notes, [ante penult final]:
   [\"ii6/5\" \"V7\" \"I\"]. The V says its figure (V7, V4–3, V6/4–5/3; held two quarters, V4 then 5/3); a half cadence's penultimate chord, which
   the cadence leaves open, is read as the plainest chord of the key over that bass, in root position or its first
   inversion, the primary chords first (IV over fa, I6 over mi, ii over re)."
  [c]
  (let [m (:mode (:key c)) [_ p f] (:bass c)
        ty (first (filter #(== (:id %) (:type c)) types))
        over (fn [b] (let [pick (or (:penult c) (plainest m b))] (if pick (t/figured m pick false b) (name b))))
        long? (== (v-at (:bass c)) 0)
        penult (case (:type c)
                 (:authentic :deceptive)
                 (case (:figure c) :seven "V7" :sus43 (if long? "5/3" "V4–3") :sixfour (if long? "5/3" "V6/4–5/3") "V")
                 :authentic-6 (t/figured m :V (== p :re) p)
                 :plagal (t/figured m (if (and (== m "minor") (== p :fa)) :iv :IV) false p)
                 :phrygian (t/figured m :iv false p)
                 (or (:penult-fig c) (over p)))]
    [(cond (and long? (== (:figure c) :sus43)) "V4" (and long? (== (:figure c) :sixfour)) "V6/4" :else (:figured (:ante c)))
     penult (if (and (== (:type c) :half) (== (:figure c) :sus43)) "V4–3" (t/figured m (final-chord ty m) false f))]))

(defn figure-allowed? [ty fig ante]
  (and (some #(== % fig) (:figures ty)) (or (not= fig :sixfour) (== ante :sol))))

(def formulas
  "The named formulas a cadence is an instance of (IJzerman, ch. 3 and 6; how often Bach uses each, in the tables): the
   label a candidate carries, and what it asks of the steps below it."
  {:simple       {:doc "Simple: only consonances, the V plain (IJzerman 3.1)."}
   :compound-64  {:doc "Compound: the V's two quarters as 6/4–5/3 (IJzerman 3.1)."}
   :compound-43  {:doc "Compound: the tonic held over the V's bass as a 4th that falls to the 3rd, 5/4–5/3 (IJzerman 3.1)."}
   :with-65      {:doc "With 6/5 on fa (ii6/5–V–I, IJzerman 6.1): Bach's commonest approach to the V (31 % of his authentic cadences)."
                  :demands ["the 7th of ii6/5 (do) held in its voice from the chord before, falling to ti"]}
   :dominant-7   {:doc "The V with its 7th, fa, falling to mi (IJzerman 6.4)."}
   :tenor        {:doc "Tenor cadence: the bass re–do, the V as 4/3 (IJzerman 6.1)."}
   :leading-tone {:doc "The bass ti–do, the V as 6/5 or vii°6 (IJzerman 6.5)."}
   :plagal       {:doc "Plagal: IV (or IV6) to I."}
   :half         {:doc "Half cadence: the phrase left open on the V (IJzerman 3.1)."}
   :phrygian     {:doc "Phrygian: iv6–V in minor, the bass falling le–sol."}
   :deceptive    {:doc "Deceptive: sol–la (in minor sol–le) in the bass (IJzerman 3.1)."
                  :demands ["over V–vi the leading tone rises, the other voices fall (no 5ths), and vi doubles its 3rd"]}})

(defn formula-of
  "The formula a cadence is an instance of: its type, its V's figure, its bass and the chord before it."
  [ty fig bass ach sev]
  (case ty
    :authentic (cond (== fig :sixfour) :compound-64
                     (== fig :sus43) :compound-43
                     (and (== (nth bass 0) :fa) (== ach :ii) sev) :with-65
                     (== fig :seven) :dominant-7
                     :else :simple)
    :authentic-6 (if (== (nth bass 1) :re) :tenor :leading-tone)
    ty))

(defn ante-chords
  "The chords the bass before the cadence's two may carry, each with or without its 7th: [chord 7th?]; over a V held
   two quarters, that V (its figure is the cadence's); none when no chord of the mode holds that bass."
  [m a p]
  (if (and (== a :sol) (== p :sol))
    [[:V false]]
    (vec (for [ch (t/chords-over m a) sev [false true]
               :when (or (not sev) (some? (get (get t/sevenths m) ch)))]
           [ch sev]))))

(defn candidates
  "Every cadence the catalogue can put under a phrase of a chorale in key home: every type in every neighbouring key,
   with every approach of the bass (any degree: the rare ones cost) and every chord over it, every figure of its V,
   and, where the soprano strikes its last note again, the last chord arriving on any of those quarters (:hold,
   quarters before the end). Each is an instance of a named formula, with what it asks of the steps below."
  [home soprano]
  (let [memo (js/Map.)
        once (fn [id f] (if (.has memo id) (.get memo id) (let [v (f)] (.set memo id v) v)))]
  (vec
   (for [hold (range (inc (repeats soprano)))
         [rel k] (t/neighbours home)
         ty types
         :when (or (nil? (:modes ty)) (contains? (:modes ty) (:mode k)))
         p (:penult ty)
         a t/chromatic
         fig (:figures ty)
         :when (figure-allowed? ty fig a)
         :let [m (:mode k) f (case (:final ty) :I :do :V :sol :vi (if (== m "minor") :le :la))
               acs (once (str m a p) (fn [] (let [x (ante-chords m a p)] (if (seq x) x [[nil false]]))))]
         [ach sev] acs
         :let [fig-ante (if (some? ach) (once (str m ach sev a) (fn [] (t/figured m ach sev a))) "–")
               bass [a p f]
               fm (formula-of (:id ty) fig bass ach sev)]]
     {:id (str (:name k) "|" (name (:id ty)) "|" fig-ante " " (name a) "," (name p) "," (name f) "|" (name fig) (if (pos? hold) (str "|held " hold) ""))
      :key k :relation rel :type (:id ty) :figure fig :hold hold :formula fm
      :bass bass :abs (once (str (:name k) a p f) (fn [] (mapv #(t/pc (+ (t/semis %) (t/tonic-pc k))) bass)))
      ;; how the bass is written, as kairotic.spell writes a letter: in d minor the V of the V's 3rd is g#, not ab
      :spelled (once (str "sp" (:name k) a p f) (fn [] (mapv #(t/fifths-name (+ (:tonic k) (get t/syllables %))) bass)))
      :ante {:chord ach :seventh sev :figured fig-ante}
      :penult (once (str "pen" hold (:name k) p) (fn [] (plainest m p (t/deg k (nth (window soprano hold) 1)))))
      ;; a half cadence whose bass holds the V's sol: the penultimate is that V, with the 6/4 or the 4 the soprano sings
      :penult-fig (when (and (== p :sol) (== f :sol))
                    (case (t/deg k (nth (window soprano hold) 1)) (:mi :me) "V6/4" :do "V4" "V"))
      :chords [(if (some? ach) [ach] []) (once (str m (:id ty) p) (fn [] (penult-chords ty m p))) [(final-chord ty m)]]
      :demands (or (:demands (get formulas fm)) [])}))))

(defn type-of [id] (first (filter #(== (:id %) id) types)))

;; ───────── reading notes: one reader for Bach and for the engine ─────────

(defn figure-of
  "What the V carries in the last three quarters of four voices (each [s a t b], MIDI), read in key k: :sixfour,
   :sus43, :seven or :plain. The 4–3 and the 6/4 are on the V's first quarter; the 7th on the penultimate."
  [satb k]
  (let [bass (mapv #(t/deg k (nth % 3)) satb)
        at (v-at bass)]
    (if (nil? at)
      ;; a half cadence's V: a 4–3 where an upper voice holds do over the last sol
      (if (and (== (nth bass 2) :sol) (contains? (set (map #(t/deg k %) (subvec (nth satb 2) 0 3))) :do)) :sus43 :plain)
      (let [upper (fn [q] (set (map #(t/deg k %) (subvec (nth satb q) 0 3))))
            u (upper at)]
        (cond (and (contains? u :do) (== at 0) (or (contains? u :me) (contains? u :mi))) :sixfour
              (contains? u :do) :sus43
              (contains? (upper 1) :fa) :seven
              :else :plain)))))

(defn repeats
  "How many times the soprano's last note is struck again at the end of the phrase (0, 1 or 2): the quarters over which
   the last chord may already have arrived."
  [soprano]
  (let [n (count soprano)]
    (loop [k 0]
      (if (and (< k 2) (> (- n k) 3) (== (nth soprano (- n 1 k)) (nth soprano (- n 2 k)))) (recur (inc k)) k))))

(defn window
  "The cadence's three quarters of a phrase (a vector a quarter at a time), when its last chord arrives hold quarters
   before the end."
  [xs hold]
  (let [n (count xs)] (subvec (vec xs) (- n 3 hold) (- n hold))))

(defn ante-matches?
  "Does the quarter before the cadence's two (four voices, MIDI) sound the candidate's chord there: its upper voices all
   in the chord (with its 7th when the candidate has it), but one that may be a passing or a neighbour note, and the
   7th there exactly when the candidate has it? Over a V held two quarters, the V's figure says it."
  [c q]
  (let [{:keys [chord seventh]} (:ante c) m (:mode (:key c))]
    (cond (nil? chord) true
          (and (== chord :V) (== (nth (:bass c) 1) :sol) (== (nth (:bass c) 0) :sol)) true
          :else (let [up (map #(t/deg (:key c) %) (subvec q 0 3))
                      sev (get (get t/sevenths m) chord)
                      tones (if seventh (t/seventh m chord) (t/chord m chord))
                      out (count (remove #(contains? tones %) up))]
                  (and (<= out 1) (== (boolean (some #(== % sev) up)) (boolean seventh)))))))

(defn matches?
  "Do a phrase's four voices (each quarter [s a t b], MIDI) sound candidate c? The same bass on the cadence's three
   quarters, the last chord holding only the candidate's tones (and its bass) to the end, and the same figure on its
   V. On the last chord's first quarter an inner voice may hold a 4th or a 9th that resolves later (the voices' step
   decides that, not the cadence)."
  [c satb]
  (let [k (:key c) ty (type-of (:type c)) hold (or (:hold c) 0)
        w (window satb hold)
        tail (subvec (vec satb) (- (count satb) 1 hold))
        tones (final-tones ty (:mode k))]
    (and (every? true? (map (fn [q b] (== (t/pc (nth q 3)) b)) w (:abs c)))
         (every? (fn [i] (let [q (nth tail i)
                                 ok (if (== i 0) (fn [v x] (or (contains? tones x) (and (or (== v 1) (== v 2)) (contains? (if (== (:final ty) :V) #{:do :la} #{:fa :re}) x))))
                                        (fn [_ x] (contains? tones x)))]
                             (and (== (t/pc (nth q 3)) (nth (:abs c) 2))
                                  (every? true? (map-indexed (fn [v n] (ok v (t/deg k n))) q)))))
                 (range (count tail)))
         (let [f (figure-of w k)]
           ;; a 4–3 over a last sol is the half cadence's only: elsewhere (the Phrygian) the V is read as it is
           (== (if (and (== f :sus43) (nil? (v-at (mapv #(t/deg k (nth % 3)) w))) (not= (:type c) :half)) :plain f) (:figure c)))
         (ante-matches? c (nth w 0)))))

;; ───────── the rules ─────────

(defn position "Where a phrase is in its chorale: :first, :middle, :penultimate or :last." [i n]
  (cond (== i (dec n)) :last (== i 0) :first (== i (- n 2)) :penultimate :else :middle))

(defn per-place
  "What f reads from a place, kept for the place and a key k (with a tag) in the problem's own memo (:given :memo): the
   rules ask it of every candidate, candidates share their key, and the candidates of a place are the same whatever
   the style. The memo lives as long as the problem (without one, read each time)."
  [ctx place tag k f]
  (if-let [memo (:memo (:given ctx))]
    (let [m (or (.get memo place) (let [m (js/Map.)] (.set memo place m) m))
          id (str tag "|" (:name k))]
      (if (.has m id) (.get m id) (let [v (f)] (.set m id v) v)))
    (f)))

(defn sop "The soprano's three notes of the cadence, over the candidate's key." [ctx c]
  (let [h (or (:hold c) 0)]
    (per-place ctx (:place ctx) (str "sop" h) (:key c)
               (fn [] (mapv #(t/deg (:key c) %) (window (:soprano (:place ctx)) h))))))

(defn penult-tones
  "What the soprano may sing over the penultimate bass: the tones of its chords and their 7ths, the V's 7th when the
   figure asks it, and the tonic when a 4–3 is on that quarter."
  [c]
  (let [m (:mode (:key c))
        base (reduce (fn [s ch] (into s (t/seventh m ch))) #{} (nth (:chords c) 1))]
    (cond-> base
      (and (== (:figure c) :seven) (some? (v-at (:bass c)))) (conj :fa)
      (and (== (:figure c) :sus43) (== (v-at (:bass c)) 1)) (conj :do))))

(defn sound-key
  "What a cadence sounds like with the soprano and the bass alone, wherever it stands: the mode, the type, the bass in
   degrees, the soprano's last two notes over it, and where the last chord arrives. Two cadences with one sound-key
   differ only in an inner voice (ii6/5 or IV over fa, a V with or without its 4–3); a mark the musician puts on one
   holds for every phrase that ends so."
  [ctx c]
  (let [[_ s1 s2] (sop ctx c)]
    (str (:mode (:key c)) "|" (name (:type c)) "|" (.join (mapv name (:bass c)) ",") "|" (name s1) "," (name s2) "|" (or (:hold c) 0))))

(def heard
  {:id :cadence/heard
   :kind :hard
   :doc "What the musician heard and marked as not serving: a cadence that sounds like it (the same sound-key: mode, type, bass, the soprano's last two notes) is no longer proposed where the mark holds (its phrase, or with ⇧ every phrase), with the reason given. A mark made while hearing the figures' voice holds only for the same figures (sound-key, then | and the three figures); one made for its phrase only is keyed by the phrase's id and @."
   :fn (fn [ctx c]
         (when-let [m (:heard (:given ctx))]
           (let [k (sound-key ctx c) kf (str k "|" (.join (figured-bass c) " ")) here (str (:id (:place ctx)) "@")]
             (when-let [why (or (get m k) (get m kf) (get m (str here k)) (get m (str here kf)))]
               {:why (str "marked as not serving: " why)}))))})

(defn second-eighth
  "The soprano's second eighth on quarter q of a place, where Bach's line (the place's :lines) moves in two eighths
   there; else nil."
  [place q]
  (let [ns (filterv (fn [n] (and (>= (nth n 0) q) (< (nth n 0) (inc q)))) (or (get (:lines place) :soprano) []))]
    (when (and (== 2 (count ns)) (== (nth (nth ns 0) 0) q) (== (nth (nth ns 0) 2) 0.5))
      (nth (nth ns 1) 1))))

(defn passing-in-quarter?
  "Is the soprano's penultimate note a passing note inside its quarter: an eighth that moves by step to a second
   eighth that is one of tones (in Ich dank dir, lieber Herre, phrase 5, D–C# over I6)?"
  [ctx c tones]
  (let [place (:place ctx) h (or (:hold c) 0) raw (:soprano place) q (- (count raw) 2 h)
        e (when (>= q 0) (second-eighth place q))]
    (and (some? e) (<= 1 (js/Math.abs (- e (nth raw q))) 2) (contains? tones (t/deg (:key c) e)))))

(def hard-rules
  [heard
   {:id :cadence/soprano-on-final
    :kind :hard
    :doc "The soprano's last note is a tone of the last chord."
    :fn (fn [ctx c]
          (let [s (nth (sop ctx c) 2)]
            (when-not (contains? (final-tones (type-of (:type c)) (:mode (:key c))) s)
              {:why "the soprano's last note is not in the last chord"})))}

   {:id :cadence/soprano-on-penult
    :kind :hard
    :doc "The soprano's penultimate note is a tone of its chord, or the 7th or the 4th the figure asks for, or a passing eighth that moves by step, inside its quarter, to one of them."
    :fn (fn [ctx c]
          (let [tones (penult-tones c)]
            (when-not (or (contains? tones (nth (sop ctx c) 1)) (passing-in-quarter? ctx c tones))
              {:why "the soprano's penultimate note is not in the chord under it"})))}

   {:id :cadence/outer-parallels
    :kind :hard
    :doc "No 5ths or octaves in a row between the soprano and the bass, from the antepenult to the penult or from the penult into the last chord."
    :fn (fn [ctx c]
          (let [s (sop ctx c) b (:bass c)
                par (fn [i] (let [ia (t/interval (nth b i) (nth s i)) ib (t/interval (nth b (inc i)) (nth s (inc i)))]
                              (when (and (== ia ib) (or (== ia 0) (== ia 7)) (not= (nth b i) (nth b (inc i))))
                                (if (== ia 0) "octaves" "5ths"))))
                [w at] (or (some (fn [i] (when-let [w (par i)] [w i])) [0 1]) [])]
            (when w
              {:why (str "parallel " w " between the soprano and the bass, " (if (== at 0) "antepenult to penult" "penult to last"))})))}

   {:id :cadence/sevenths
    :kind :hard
    :doc "A 7th the soprano sings in the cadence (IJzerman, ch. 4, 6 and 7): those of the V's family (a dominant 7th on any degree, a diminished or half-diminished 7th), when their chord goes where it leads, may come unprepared, as semiconsonances, but fall by step; any other is held from the note before and falls by step. A passing note (in and out by step, the same way) is neither."
    :fn (fn [ctx c]
          (let [m (:mode (:key c)) h (or (:hold c) 0)
                raw (:soprano (:place ctx)) n (count raw) at (- n 3 h)
                [s0 s1 s2] (sop ctx c)
                falls? (fn [a b] (contains? #{1 2} (t/interval b a)))
                held? (fn [i] (and (pos? i) (== (nth raw (dec i)) (nth raw i))))
                ;; the chords whose 7th the soprano's note is, over a bass: none when it is a tone of a triad there
                sevenths-of (fn [chs x]
                              (if (some #(contains? (t/chord m %) x) chs)
                                []
                                (filterv #(contains? (t/seventh m %) x) chs)))
                ;; a passing note: in by step and out by step the same way (IJzerman, 6.4: a 7th may be born passing)
                passing? (fn [i]
                           (and (pos? i) (< (inc i) n)
                                (let [a (- (nth raw i) (nth raw (dec i))) b (- (nth raw (inc i)) (nth raw i))]
                                  (and (<= 1 (js/Math.abs a) 2) (<= 1 (js/Math.abs b) 2) (== (js/Math.sign a) (js/Math.sign b))))))
                ;; a 7th of the V's family is free only where its chord goes where it leads: to the next chord's root
                resolved? (fn [ch nexts]
                            (let [to (t/resolves-to m ch)]
                              (and (some? to) (some #(== (t/root-semis %) to) nexts))))
                judge (fn [ch x nxt nexts i where]
                        (cond (nil? ch) nil
                              (passing? i) nil
                              (not (falls? x nxt)) {:why (str "the soprano's 7th of " (name ch) " " where " does not fall by step")}
                              (and (not (== ch :V)) (not (resolved? ch nexts)) (not (held? i)))
                              {:why (str "the soprano's 7th of " (name ch) " " where " is not prepared")}))
                ;; refused only when every chord the note could be the 7th of refuses it
                any-ok (fn [chs x nxt nexts i where]
                         (let [js (mapv #(judge % x nxt nexts i where) chs)]
                           (when (and (seq js) (every? some? js)) (first js))))]
            (or (any-ok (sevenths-of (first (:chords c)) s0) s0 s1 (nth (:chords c) 1) at "before the cadence")
                (any-ok (if (and (== (:figure c) :seven) (some? (v-at (:bass c))) (== s1 :fa))
                          [:V] (sevenths-of (nth (:chords c) 1) s1))
                        s1 s2 (nth (:chords c) 2) (inc at) "on the penultimate"))))}

   {:id :cadence/last-in-tonic
    :kind :hard
    :doc "The chorale's last phrase closes in its own key, on its tonic (not in a church mode: a Phrygian chorale ends on its V)."
    :fn (fn [ctx c]
          (when (and (not (:church (:given ctx)))
                     (== (:index ctx) (dec (count (:phrases (:given ctx)))))
                     (or (not= (:relation c) :tonic) (not= (:final (type-of (:type c))) :I)))
            {:why "the last phrase does not close on the chorale's tonic"}))}])

(def counted-rules
  "The soft rules whose costs are counted in Bach (tools/count.mjs, into cadence_tables.cljc). Each names the context
   it reads before its outcome: a figure is specified by where it is, not only by how often it comes. Each why is
   written when it is asked for (core/why-of): there are tens of thousands of candidates a chorale."
  [{:id :cadence/key-by-position
    :doc "Which key a phrase closes in, by where it is in the chorale (first, middle, penultimate, last): by how it stands to the chorale's key (tonic, dominant, subdominant, relative, …), not by how far, so that the subdominant does not pass for as common as the dominant."
    :table "key-by-position"
    :context (fn [ctx c]
               (let [home (:key (:given ctx)) p (name (position (:index ctx) (count (:phrases (:given ctx)))))
                     rel (name (or (t/relation home (:key c)) :far))]
                 {:row (str (:mode home) "|" p) :outcome rel :k 9
                  :why #(str rel " key in the " p " phrase")}))}

   {:id :cadence/type-by-soprano
    :doc "Which cadence goes under the soprano's last two notes, read in the cadence's key."
    :table "type-by-soprano"
    :context (fn [ctx c]
               (let [[_ s1 s2] (sop ctx c)]
                 {:row (str (:mode (:key c)) "|" (name s1) "," (name s2)) :outcome (name (:type c)) :k (count types)
                  :why #(str (name (:type c)) " under the soprano's " (name s1) "–" (name s2))}))}

   {:id :cadence/approach
    :doc "The bass note before the cadence's two, by type, by the penultimate bass note and under which last two soprano notes (under mi–re, a half cadence's bass comes onto do from la, ti or do itself)."
    :table "approach"
    :context (fn [ctx c]
               (let [[a p] (:bass c) [_ s1 s2] (sop ctx c)]
                 {:row (str (:mode (:key c)) "|" (name (:type c)) "|" (name p) "|" (name s1) "," (name s2)) :outcome (name a) :k 12
                  :why #(str "the bass comes from " (name a) " onto " (name p) ", under the soprano's " (name s1) "–" (name s2))}))}

   {:id :cadence/approach-pair
    :optional true :replaces :cadence/approach
    :doc "Off by default; in place of approach when on. The bass's two notes before the cadence's last, together, under the soprano's three notes there: approach weighs the note before the penultimate once the penultimate is chosen, and nothing weighs the penultimate itself (so ii – I6 – V under fa–mi–re passes for as common as re before mi is). Held out (437 phrases): the engine's cadence one Bach writes at least twice there in 74.6 % (63.8 % with approach), never in Bach 24.7 % (35.0 %); Bach's own in the top 3 in 34.8 % (36.2 %), his median rank 6 (7)."
    :table "approach-pair"
    :context (fn [ctx c]
               (let [[a p] (:bass c) [s0 s1 s2] (sop ctx c)]
                 {:row (str (:mode (:key c)) "|" (name (:type c)) "|" (name s0) "," (name s1) "," (name s2)) :outcome (str (name a) "," (name p)) :k 40
                  :why #(str "the bass " (name a) "–" (name p) " under the soprano's " (name s0) "–" (name s1) "–" (name s2))}))}

   {:id :cadence/ante-chord
    :doc "The chord over the bass before the cadence's two (ii6/5, IV, I6…), by type and by the bass there."
    :table "ante-chord" :within true
    :context (fn [ctx c]
               (let [[a p] (:bass c)]
                 {:row (str (:mode (:key c)) "|" (name (:type c)) "|" (name a) "," (name p)) :outcome (:figured (:ante c)) :k 8
                  :why #(str (:figured (:ante c)) " over " (name a) ", before " (name p))}))}

   {:id :cadence/ante-chord-by-soprano
    :optional true :replaces :cadence/ante-chord :tally false
    :doc "Off by default; in place of ante-chord when on. The same table, but each chord costs against the commonest of the chords there that hold the soprano's note (V6/5, not V6, over ti under fa). Held out (437 phrases): Bach's cadence in the top 3 in 30.0 % (33.2 % with ante-chord), his median rank 12 (9); the engine's cadence one Bach writes at least twice there in 57.7 % (66.6 %)."
    :table "ante-chord" :within true
    :context (fn [ctx c]
               (let [[a p] (:bass c) m (:mode (:key c)) [s0] (sop ctx c)
                     among (when (some? (:chord (:ante c)))
                             (vec (for [[ch sev] (ante-chords m a p)
                                        :when (and (some? ch) (contains? (if sev (t/seventh m ch) (t/chord m ch)) s0))]
                                    (t/figured m ch sev a))))]
                 {:row (str m "|" (name (:type c)) "|" (name a) "," (name p)) :outcome (:figured (:ante c)) :k 8 :among among
                  :why #(str (:figured (:ante c)) " over " (name a) ", before " (name p) ", among the chords that hold the soprano's " (name s0))}))}

   {:id :cadence/ante-chord-soprano-bass
    :optional true :replaces :cadence/ante-chord
    :doc "Off by default; in place of ante-chord when on. The chord over the bass before the cadence's two counted by soprano and bass together: by type, by the bass there and by the soprano's note over it. Held out (437 phrases): Bach's cadence in the top 3 in 33.4 % (33.2 % with ante-chord), his median rank 8 (9); the engine's cadence one Bach writes at least twice there in 62.0 % (66.6 %)."
    :table "ante-chord-soprano-bass" :within true
    :context (fn [ctx c]
               (let [[a p] (:bass c) [s0] (sop ctx c)]
                 {:row (str (:mode (:key c)) "|" (name (:type c)) "|" (name a) "," (name p) "|" (name s0)) :outcome (:figured (:ante c)) :k 8
                  :why #(str (:figured (:ante c)) " over " (name a) " under the soprano's " (name s0) ", before " (name p))}))}

   {:id :cadence/figure
    :doc "What the V carries (plain, a 7th, a 4–3, a 6/4), by type, by whether the V lasts two quarters, and under which last two soprano notes: a 7th the soprano holds over from the chord before and resolves (do–do–ti in the dominant's key, fa–mi) is as common as Bach makes it there, not as a 7th anywhere."
    :table "figure"
    :context (fn [ctx c]
               (when-let [at (or (v-at (:bass c)) (when (== (:type c) :half) 2))]
                 (let [[_ s1 s2] (sop ctx c)]
                   {:row (str (:mode (:key c)) "|" (name (:type c)) "|" (case at 0 "long" 1 "short" "final") "|" (name s1) "," (name s2))
                    :outcome (name (:figure c)) :k 4
                    :why #(str (get figures (:figure c)) ", under the soprano's " (name s1) "–" (name s2))})))}

   {:id :cadence/beat
    :doc "The type of cadence by whether its last chord arrives on a strong beat."
    :table "beat"
    :context (fn [ctx c]
               (let [st (:strong (:place ctx)) n (count st)
                     strong (nth st (- n 1 (or (:hold c) 0)))
                     k (if strong "strong" "weak")]
                 {:row k :outcome (name (:type c)) :k (count types)
                  :why #(str (name (:type c)) ", its last chord on a " k " beat")}))}

   {:id :cadence/after-previous
    :doc "The key a phrase closes in, by how it stands to the key the phrase before closed in."
    :table "after-previous"
    :context (fn [ctx c]
               (when-let [prev (last (:chosen ctx))]
                 (let [d (t/distance (:key prev) (:key c)) r (if (> d 2) "3+" (str d))]
                   {:row (:mode (:key (:given ctx))) :outcome r :k 4
                    :why #(str "after a close in " (:name (:key prev)) ": " r " away")})))}

   {:id :cadence/repeat-in-chorale
    :tally false
    :doc "Where an earlier phrase of the chorale closed in the same key under the same last two soprano notes, writing its cadence again (the same bass and figures) costs what it costs in Bach: in the calibration chorales he writes the same cadence in 32 % of such phrases in major (64 of 202) and 18 % in minor (18 of 101), another in the rest."
    :table "repeat-in-chorale" :within true
    :context (fn [ctx c]
               (let [phrases (:phrases (:given ctx)) h (or (:hold c) 0)
                     last2 (fn [sop hold] (let [w (window sop hold)] [(mod (nth w 1) 12) (mod (nth w 2) 12)]))
                     mine (last2 (:soprano (:place ctx)) h)
                     earlier (keep-indexed (fn [j e] (when (and (some? e) (== (:name (:key e)) (:name (:key c))) (== (or (:hold e) 0) h)
                                                              (= (last2 (:soprano (nth phrases j)) h) mine))
                                                     e))
                                           (or (:chosen ctx) []))]
                 (when (seq earlier)
                   (let [fb (figured-bass c)
                         again (some #(and (= (:bass %) (:bass c)) (= (figured-bass %) fb)) earlier)]
                     {:row (:mode (:key c)) :outcome (if again "same" "other") :k 2
                      :why #(if again "the same cadence as an earlier phrase under the same soprano, in the same key" "another cadence than an earlier phrase under the same soprano")}))))}

   {:id :cadence/key-by-soprano
    :doc "How many of the phrase's soprano notes the cadence's key leaves out of its scale: the whole phrase, not only the cadence's three notes, says which key it closes in."
    :table "key-by-soprano"
    :context (fn [ctx c]
               (let [m (:mode (:key c))
                     out (per-place ctx (:place ctx) "out" (:key c)
                                    (fn [] (count (remove #(contains? (get t/scale m) (t/deg (:key c) %)) (:soprano (:place ctx))))))
                     o (if (> out 2) "3+" (str out))]
                 {:row m :outcome o :k 4
                  :why #(str o " of the soprano's notes out of " (:name (:key c)))}))}

   {:id :cadence/leading-tone
    :doc "Over a V that resolves, whether the soprano's leading tone rises to the tonic or falls."
    :table "leading-tone"
    :context (fn [ctx c]
               (let [[_ s1 s2] (sop ctx c)]
                 (when (and (contains? #{:authentic :authentic-6 :deceptive} (:type c)) (== s1 :ti))
                   (let [o (if (== s2 :do) "rises" "falls")]
                     {:row "all" :outcome o :k 2 :why #(str "the soprano's leading tone " o)}))))}

   {:id :cadence/hold
    :doc "Where the soprano strikes its last note again, on which of those quarters the last chord arrives."
    :table "hold"
    :context (fn [ctx c]
               (let [r (repeats (:soprano (:place ctx))) h (or (:hold c) 0)]
                 (when (pos? r)
                   {:row (str r) :outcome (str h) :k (inc r)
                    :why #(if (pos? h) (str "the last chord arrives " h " quarter(s) early, held to the end")
                             "the last chord arrives on the last quarter")})))}])

(defn antepenult-kind
  "What the soprano's note before the cadence's two is over the chord the candidate puts there: :chord (one of its
   tones), :suspension (held from the note before, falling by step), :passing (in and out by step, the same way),
   :neighbour (in and out by step, back), :appoggiatura (leapt into, out by step) or :free. nil over a V held two
   quarters, whose figure says what the soprano may sing (soprano-figured)."
  [ctx c]
  (let [m (:mode (:key c)) {:keys [chord seventh]} (:ante c) [s0] (sop ctx c)]
    (when-not (== (v-at (:bass c)) 0)
      (if (or (nil? chord) (contains? (if seventh (t/seventh m chord) (t/chord m chord)) s0))
        :chord
        (let [h (or (:hold c) 0) raw (:soprano (:place ctx)) n (count raw) at (- n 3 h)
              x (nth raw at) a (when (pos? at) (nth raw (dec at))) b (nth raw (inc at))
              step? (fn [u v] (and (some? u) (<= 1 (js/Math.abs (- v u)) 2)))]
          (cond (and (== a x) (step? x b) (< b x)) :suspension
                (and (step? a x) (step? x b)) (if (== (js/Math.sign (- x a)) (js/Math.sign (- b x))) :passing :neighbour)
                (step? x b) :appoggiatura
                :else :free))))))

(def soprano-antepenult
  {:id :cadence/soprano-antepenult
   :kind :soft
   ;; weighed by the musician (23 Dec 2026): at 1 the engine wrote such a note in 5.7 % of calibration phrases (Bach 2.6 %,
   ;; mostly passing notes over ii6/5 – V – I that beat a chord tone by less than 1); at 1.5, 2.4 %; at 2, none
   :weight 1.5
   :doc "The soprano's note before the cadence's two, over the chord the cadence puts there: a chord tone is free; a suspension or a passing note costs 1, a neighbour or an appoggiatura 2, and so does a note outside a plain V held two quarters (in Bach's calibration chorales, 95 % of these notes are chord tones, under 1 % each of the others); a free note is refused (soprano-figured)."
   :fn (fn [ctx c]
         (case (antepenult-kind ctx c)
           (:suspension :passing) {:cost 1 :why (str "the soprano's note before the cadence is a " (name (antepenult-kind ctx c)) " note over " (:figured (:ante c)))}
           (:neighbour :appoggiatura) {:cost 2 :why (str "the soprano's note before the cadence is a " (name (antepenult-kind ctx c)) " over " (:figured (:ante c)) ", rare in Bach there")}
           (let [[s0] (sop ctx c)]
             (when (and (== (v-at (:bass c)) 0) (not (contains? #{:sus43 :sixfour} (:figure c))) (not (contains? #{:sol :ti :re :fa} s0)))
               {:cost 2 :why (str "the soprano's " (name s0) " over the held V is not one of its tones, rare in Bach there")}))))})

(def soprano-figured
  {:id :cadence/soprano-figured
   :kind :hard
   :doc "The figures account for the soprano. Over the bass before the cadence, its note is a tone of the chord, or a suspension, passing, neighbour note or appoggiatura that moves on by step. Over a V held two quarters with a 4 (V4 5/3), it is not the 3 the 4 holds back, nor the 6 (with the 4 that is a 6/4); under a 6/4, not the 3 or the 5 it delays."
   :fn (fn [ctx c]
         (let [[s0] (sop ctx c)]
           (if (== (v-at (:bass c)) 0)
             (cond (and (== (:figure c) :sus43) (contains? #{:mi :me} s0))
                   {:why (str "the soprano's " (name s0) " over the held V is a 6: with the 4 it makes a 6/4, not V4 5/3")}
                   (and (== (:figure c) :sus43) (== s0 :ti))
                   {:why "the soprano's ti over the held V is the 3 the 4 holds back"}
                   (and (== (:figure c) :sixfour) (contains? #{:ti :re} s0))
                   {:why (str "the soprano's " (name s0) " over the held V is what the 6/4 delays")})
             (when (== (antepenult-kind ctx c) :free)
               {:why (str "the soprano's " (name s0) " is not in " (:figured (:ante c)) " and does not move on by step")}))))})

;; Off by default: what the musician switches on to hear only cadences whose soprano sings what the figures say.
(def soprano-chord-tones
  {:id :cadence/soprano-chord-tones
   :kind :hard :optional true :replaces :cadence/soprano-antepenult
   :doc "Off by default. The soprano sings, on each of the cadence's three quarters, a note the figures name: a tone of the chord, or a 7th, a 4 or a 6/4 the figure writes. A passing, neighbour or suspended note before the cadence, which soprano-antepenult lets through at a cost, is refused. (The last two quarters are held to this already, soprano-on-penult and soprano-on-final, but for a passing eighth inside the penultimate quarter, which this rule refuses too.) Over a V held two quarters, its first quarter holds sol, ti or re; fa only with a 7th; do with a 4–3; do or mi with a 6/4."
   :fn (fn [ctx c]
         (let [[s0 s1] (sop ctx c)]
           (cond
             ;; the passing eighth soprano-on-penult lets through inside the penultimate quarter
             (not (contains? (penult-tones c) s1))
             {:why (str "the soprano's " (name s1) " on the penultimate quarter is a passing eighth, not a tone of its chord")}
             (== (v-at (:bass c)) 0)
             (let [ok (cond-> #{:sol :ti :re}
                        (== (:figure c) :seven) (conj :fa)
                        (== (:figure c) :sus43) (conj :do)
                        (== (:figure c) :sixfour) (into [:do :mi :me]))]
               (when-not (contains? ok s0)
                 {:why (str "the soprano's " (name s0) " over the held V is not a note its figures name")}))
             :else
             (let [k (antepenult-kind ctx c)]
               (when (and (some? k) (not= k :chord))
                 {:why (str "the soprano's " (name s0) " before the cadence is a " (name k) " note over " (:figured (:ante c)) ", not one of its tones")})))))})

(def functions
  "Each chord's function, for the rule that keeps the dominant from going to the subdominant: :T, :S or :D. vi, iii and
   their minor forms have none here (tonic or subdominant by context), nor has V/V (a dominant of the dominant): change
   this map to give them one."
  {"major" {:I :T :IV :S :ii :S :V :D :vii :D}
   "minor" {:i :T :I :T :iv :S :IV :S :ii :S :V :D :vii :D :VII :D}})

(defn penult-chord
  "The chord a candidate puts over its penultimate bass: the one it names, or, where its type leaves it open, the
   plainest of the key there (as figured-bass reads it)."
  [c]
  (let [chs (nth (:chords c) 1)]
    (cond (== (count chs) 1) (first chs) (:penult-fig c) :V :else (or (:penult c) (plainest (:mode (:key c)) (nth (:bass c) 1))))))

(def dominant-to-subdominant
  {:id :cadence/dominant-to-subdominant
   :kind :soft :optional true
   :doc "Off by default. The dominant does not go to the subdominant inside the cadence (V – IV, vii – ii…): it costs 2. Free where Bach does it: a IV6 passing over la between V and I (V – IV6 – I, 8 of the 26 times he goes D → S in 2271 cadences), and a subdominant over the tonic's repeated bass (vii6 – IV6/4 – I, 5 times). The functions are the data in `functions`."
   :fn (fn [ctx c]
         (let [m (:mode (:key c)) fs (get functions m)
               [a p f] (:bass c)
               chs [(:chord (:ante c)) (penult-chord c) (final-chord (type-of (:type c)) m)]
               fn-of (fn [ch] (when (some? ch) (get fs ch)))
               bad (fn [i]
                     (let [x (nth chs i) y (nth chs (inc i)) bx (nth (:bass c) i) by (nth (:bass c) (inc i))
                           after (when (< (inc i) 2) (nth (:bass c) (+ i 2)))]
                       (and (== (fn-of x) :D) (== (fn-of y) :S)
                            ;; the exceptions Bach writes: IV6 passing over la between V and I; a S over the tonic's held bass
                            (not (and (== by :la) (== y :IV) (== bx :sol) (== after :do)))
                            (not (and (== by :do) (or (== after :do) (== bx :do)))))))
               i (first (filter bad [0 1]))]
           (when (some? i)
             {:cost 2 :why (str (name (nth chs i)) " goes to " (name (nth chs (inc i))) ": the dominant to the subdominant")})))})

(defn soft-rules
  "The soft rules, with the tables counted from Bach (what cadence_tables.cljc keeps)."
  [tables]
  (conj (mapv #(core/counted tables %) counted-rules) soprano-antepenult dominant-to-subdominant))

(def all-hard-rules "The hard rules, the soprano's figures last." (conj hard-rules soprano-figured soprano-chord-tones))

;; ───────── the step ─────────

(defn step
  "Step 1 of a chorale, the cadences, with the soft rules' tables counted from Bach."
  [tables]
  {:id :cadences
   :doc "At each fermata, the whole cadence as one decision: key, type, the bass's last three quarters, the V's figure."
   :places (fn [ctx] (:phrases (:given ctx)))
   :candidates (fn [ctx place] (per-place ctx place "candidates" (:key (:given ctx)) (fn [] (candidates (:key (:given ctx)) (:soprano place)))))
   :rules (into all-hard-rules (soft-rules tables))})

(defn problem
  "A chorale to harmonize, from its key and its phrases (the corpus's own, or a soprano given by hand): so far one step."
  [key phrases tables]
  {:given {:key (t/read-key key) :church (some? (:church key)) :phrases phrases :memo (js/Map.)}
   :steps [(step tables)]})
