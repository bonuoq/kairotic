;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 97 · prelude: one phrase of a chorale in whole notes, and its own melody, quicker, among the other
;; voices (discussions #342, #353). The ladder, each step under the ones above it:
;;
;;   the close     the phrase's last two chords, those Bach ends with on that note, the most frequent first
;;   the line      where the melody fits against itself: four, eight or sixteen times quicker, from any of its seven steps, as it is
;;                 or upside down, over the cantus or under it. More than one may be placed
;;   the harmony   a way of chords (harmony.cljc), as many as the figuration asks for, and a quarter each at the quickest. With the line first, what the line says turns the harmony; with the
;;                 harmony first, only the lines that fit it as it is are offered
;;   the bass      which of its notes each chord has under it (bass.cljc), as Bach's preludes or his chorales have it
;;   the voices    alto, tenor and bass, Study 96's, which hear the line; under the cantus it takes the alto's place
;;
;; That the melody fits says nothing of it: another chorale's fits as often (counted on 27 December 2026). So what is
;; recommended (★) is not what fits but what resembles the work, each likeness with its name.

(ns prelude
  (:require ["../../75-voice/kairotic/edn.mjs" :refer [readEdn readText]]
            ["../../95-modulation/kairotic/ways.mjs" :as w]
            ["../../96-under-a-melody/kairotic/voices.mjs" :as v]
            ["../../96-under-a-melody/kairotic/score.mjs" :as score]
            ["./harmony.mjs" :as h]
            ["./bass.mjs" :as b]
            ["./line.mjs" :as l]))

;; ───────── the melodies ─────────

(defn corpus-key "A key's name, from the corpus's." [k] (let [[t mode] (.split k " ") n (.replace (.replace t "♭" "b") "♯" "#")] (if (== mode "minor") (str (.toLowerCase (.slice n 0 1)) (.slice n 1) "m") n)))
(defn- first-strong [strong] (max 0 (.findIndex strong (fn [x] (js/Boolean x)))))

(defn- all-of "Every note of a phrase's soprano, those inside a quarter too, from the phrase's first quarter to its last." [p]
  (let [T (count (:satb p)) line (filterv (fn [n] (< (nth n 0) T)) (:soprano (:lines p))) start (fn [i] (if (== i 0) 0 (nth (nth line i) 0)))]
    (vec (map-indexed (fn [i n] {:midi (nth n 1) :quarters (- (if (< (inc i) (count line)) (start (inc i)) T) (start i))}) line))))
(defn chorale-phrase "A phrase of the corpus, in the key it ends in: its soprano a note a quarter (:notes), and with every note it has (:sung)." [p]
  (let [notes []]
    (doseq [[i x] (map-indexed vector (:satb p))]
      (if (and (> i 0) (nth (nth (:held p) i) 0)) (let [had (.at notes -1)] (aset had "quarters" (inc (:quarters had)))) (.push notes {:midi (nth x 0) :quarters 1})))
    {:id (:id p) :key (corpus-key (.at (:keys p) -1)) :notes notes :sung (all-of p) :upbeat (first-strong (:strong p))}))

(defn ^:async loadMelodies "Study 94's, none of them Bach's." []
  (mapv (fn [m] {:id (:id m) :name (:name m) :ref (:ref m)
                 :phrases (vec (map-indexed (fn [i p] {:id (str (:id m) "-" (inc i)) :key (corpus-key (str (:tonic (:key m)) " " (:mode (:key m)))) :upbeat (first-strong (:strong p))
                                                       :notes (mapv (fn [x] {:midi x :quarters 1}) (:soprano p))}) (:phrases m)))})
        (readEdn (js-await (readText (js/URL. "../../94-figured-bass/melodies.edn" js/import.meta.url))))))

(defn chorales "The chorales kept out of the count (one in five), as melodies." [phrases]
  (let [by (js/Map.)]
    (doseq [p phrases :when (and (== (mod (:chorale p) 5) 0) (>= (count (:satb p)) 3))]
      (when-not (.has by (:chorale p)) (.set by (:chorale p) {:id (str "chorale-" (:chorale p)) :name (str "Chorale " (:chorale p) ", " (:title p)) :ref "the soprano Bach harmonised, one of those the steps were not counted on" :phrases []}))
      (.push (:phrases (.get by (:chorale p))) (chorale-phrase p)))
    (vec (.values by))))

;; ───────── the forms of the line ─────────

(def forms
  "The twelve ways of saying the melody again, as moulds of Study 91's contract."
  (vec (for [rate [4 8 16] turned [false true] above [false true]]
         {:id (str "line/x" rate (if turned "-upside-down" "") (if above "-above" "-below")) :family :line :rate rate :turned turned :above above :holes [:from :at]
          ;; (sixteen times quicker, a phrase within a note or two, is ours)
          :source (if (== rate 16) {:work "Study 97"} {:work (if turned "BWV 668, BWV 769 (variation V)" "BWV 668, BWV 769 (variations IV and V)")})
          :why (str "the melody " (get {:4 "four" :8 "eight" :16 "sixteen"} (str rate)) " times quicker, " (if turned "upside down" "as it is") ", " (if above "over" "under") " the cantus")})))
(defn- form-of [st] (first (filterv (fn [f] (and (== (:rate f) (:rate st)) (== (:turned f) (:turned st)) (== (:above f) (:above st)))) forms)))

(def rule-words
  {"line/room" "it would cross the cantus, or leave the room between G3 and C6"
   "line/leap" "from this step it leaps a tritone or a 7th"
   "line/perfect" "two 5ths or octaves in a row with the cantus"
   "line/over-another" "another statement of the line sounds there"
   "line/harmony" "no chords that follow one another in Bach go with both"
   "form/off" "this form is switched off"})

;; ───────── a phrase made ready ─────────

(defn phrase
  "A phrase ready to be worked on. p: {:notes :key :upbeat}; close: the id of one of its closes, or nil for Bach's most frequent.
   {:key :chords :cantus :T :pcs :closes :close :last :sources}; T quarters. nil when it has no close."
  [p close]
  (let [key (w/read_name (:key p)) cs (h/chords key) cantus (l/melody (:notes p) key) closes (h/closes key cs (mod (:midi (.at cantus -1)) 12) (mod (:midi (.at cantus -2)) 12))
        chosen (or (first (filterv (fn [c] (== (:id c) close)) closes)) (nth closes 0 nil))
        pcs (vec (mapcat (fn [n] (mapv (fn [_] (mod (:midi n) 12)) (range (* 4 (:units n))))) cantus))]
    {:key key :chords cs :cantus cantus :T (count pcs) :pcs pcs :closes closes :close chosen :last (* 4 (:units (.at cantus -1))) :upbeat (:upbeat p) :id (:id p)}))

(defn source "The phrase whose melody is said, as a source: its notes in this phrase's key." [P p] {:id (:id p) :notes (l/melody (:notes p) (:key P)) :upbeat (:upbeat p)})

(defn statement "A statement from its id." [id sources]
  (let [m (.match id (js/RegExp. "^x(4|8|16)( upside-down)? (above|below) \\+(\\d) @(\\d+(?:\\.5)?) (.*)$"))]
    {:rate (js/Number (nth m 1)) :turned (some? (nth m 2)) :above (== (nth m 3) "above") :from (js/Number (nth m 4)) :at (js/Number (nth m 5)) :source-id (nth m 6)
     :source (first (filterv (fn [s] (== (:id s) (nth m 6))) sources))}))

(defn with-chords "What is fixed in the harmony, with the chords whose bass is fixed: bass {quarter \"V7:3\"}, a chord and its note." [pins bass]
  (merge {} (into {} (map (fn [[x at]] [x (nth (.split at ":") 0)]) (js/Object.entries (or bass {})))) (or pins {})))
;; The figuration has a beat, four of its quickest notes: a whole note with the line four times quicker, a half note with it eight
;; times, a quarter with it sixteen. Bach's harmony goes by that beat, however long the chorale's note is (counted in nine
;; preludes with the chorale in very long notes, BWV 651, 657, 661, 669–671, 684, 686 and 688, and in the Orgelbüchlein's 39).

(def off-beat "How readily a chord changes off that beat, against 1 on it. In those preludes one change in five is off it; here the line
   itself asks for more, three in ten, even with a weight this low (tools/rhythm.mjs)." 0.1)
(def ^:private begin-under "How many chords begin under a note of so many beats, in those nine preludes." [[0 0] [1 1.05] [2 1.74] [3 2.6] [4 3.23] [5 4]])

(defn- ends [st] (+ (:at st) (* (/ l/WHOLE (:rate st)) (reduce + 0 (map :units (:notes (:source st)))))))
(defn- quickest "How many times quicker the line goes in a half note, 4 at least; a statement kept against a rule has no say, here either." [statements half]
  (let [lo (* l/HALF half)] (reduce max 4 (map :rate (filterv (fn [st] (and (not (:refused st)) (< (:at st) (+ lo l/HALF)) (> (ends st) lo))) statements)))))
(defn rhythm
  "Where the chord may change, a quarter at a time (harmony.cljc): at each half note, and halfway through one where the line goes
   eight times quicker or more, or where what is fixed changes there."
  [P statements pins]
  (vec (mapcat (fn [half]
                 (let [a (aget pins (* 2 half)) b (aget pins (inc (* 2 half))) rate (quickest statements half)]
                   [1 (cond (and (some? a) (some? b) (not (== a b))) 1 (== rate 16) 1 (== rate 8) off-beat :else 0)]))
               (range (/ (:T P) 2)))))
(defn usual-number
  "The number of chords recommended: what Bach has under notes of as many beats as the figuration gives each, and three every
   two whole notes at least; one under the last."
  [P statements]
  (let [under (fn [beats] (let [i (min 4 (js/Math.floor beats)) [_ a] (nth begin-under i) [_ b] (nth begin-under (inc i))] (+ a (* (- beats i) (- b a))))) out (volatile! 0) half (volatile! 0)]
    (doseq [[i n] (map-indexed vector (:cantus P))]
      (let [k (* 2 (:units n)) beats (reduce + 0 (map (fn [j] (/ (quickest statements (+ @half j)) 8)) (range k)))]
        (vswap! half + k) (vswap! out + (if (== i (dec (count (:cantus P)))) 1 (max (under beats) (* 1.5 (:units n)))))))
    (js/Math.round @out)))

(defn- wished [P st open] (l/wish (:notes (l/sounds st (:notes (:source st)) (:cantus P) (:key P))) (:chords P) (:T P) open))
(defn- opened "The half notes whose chord may change halfway." [r] (mapv (fn [k] (> (nth r (inc (* 2 k))) 0)) (range (/ (count r) 2))))
(defn question "What is asked of the harmony: the statements' wishes, where it may change, and what is fixed." [P statements pins]
  (let [pins (or pins {}) r (rhythm P statements pins) open (opened r)
        wish (reduce (fn [a st] (if (:refused st) a (h/both a (wished P st open)))) nil statements)]
    {:chords (:chords P) :key (:key P) :pcs (:pcs P) :last (:last P) :close (:close P) :wish wish :rhythm r :pins pins}))

;; ───────── where the line fits ─────────

(defn likenesses
  "What a statement has in common with the work, each with its name and why: [{:id :why}]. placed: the ones already there."
  [P st s placed]
  (let [cantus (:cantus P) at (:at st) i (l/cantus_at cantus at) begins (or (== at 0) (not (== i (l/cantus_at cantus (dec at)))))
        first-step (:step (nth (:notes s) 0)) last-note (.at (:notes s) -1) j (l/cantus_at cantus (dec (:end s)))
        same (fn [a b] (== (mod (- a b) 7) 0))]
    (filterv some?
             [(when-not (:turned st) {:id "upright" :why "the melody the right way up"})
              (when (== (:from st) 0) {:id "own-step" :why "it starts on the note the phrase starts on"})
              (when (and begins (same first-step (:step (nth cantus i)))) {:id "meets" :why "it starts together with a note of the cantus, on that note"})
              (when (same (:step last-note) (:step (nth cantus j))) {:id "arrives" :why "it ends on the note the cantus has then"})
              (when (some (fn [o] (and (== (:rate o) (:rate st)) (== (:source-id o) (:source-id st)) (== (:turned o) (:turned st)))) placed) {:id "answers" :why "it says again, from another place, what a statement already here says"})
              (when (some (fn [o] (and (== (:source-id o) (:source-id st)) (not (== (:turned o) (:turned st))))) placed) {:id "mirrors" :why "it turns upside down a statement already here"})])))

(defn place
  "One place for the line, judged: {:id :from :at :end :refused rule|nil :count (ways of the harmony that go with it)
   :likenesses}. before: what is asked of the harmony already (question); placed: the statements that are there; K: before, counted, if it is
   at hand."
  [P st placed before K]
  (let [K (or K (h/counted before)) s (l/sounds st (:notes (:source st)) (:cantus P) (:key P))
        rule (if (some (fn [o] (and (< (:at st) (ends o)) (> (:end s) (:at o)))) placed) "line/over-another" (l/refusal s (:cantus P) (:key P)))
        n (if rule 0
              (let [r (rhythm P (conj placed st) (:pins before)) open (opened r) was (opened (:rhythm before))
                    ;; (where it opens a half note that another line shares, that line is asked again)
                    shares (some (fn [half] (and (nth open half) (not (nth was half)) (let [lo (* l/HALF half)] (some (fn [o] (and (< (:at o) (+ lo l/HALF)) (> (ends o) lo))) placed)))) (range (count open)))]
                (if shares
                  (:count (h/stand (question P (conj placed st) (:pins before)) true))
                  (h/tried K (assoc before :rhythm r :wish (h/both (:wish before) (wished P st open))) (* 2 (js/Math.floor (/ (:at st) l/HALF))) (min (:T P) (* 2 (js/Math.ceil (/ (:end s) l/HALF))))))))]
    {:id (l/id_of st) :from (:from st) :at (:at st) :end (:end s) :refused (or rule (if (== n 0) "line/harmony" nil)) :count n
     :likenesses (if (or rule (== n 0)) [] (likenesses P st s placed))}))

(defn places
  "Every place a form could take, those that fit and those that do not (place). ids: the harmony as it stands, when it goes first."
  [P form source placed pins ids]
  (let [unit (/ l/WHOLE (:rate form)) len (* unit (reduce + 0 (map :units (:notes source)))) grid (if (== (:rate form) 4) 4 2)
        lead (* unit (:upbeat source)) before (question P placed (if ids (into {} (map-indexed (fn [x id] [x id]) ids)) pins)) K (h/counted before)]
    (vec (for [from (range 7) at (range 0 (+ (- (* l/BEAT (:T P)) len) 0.25) unit) :when (== (mod (+ at lead) grid) 0)]
           (place P {:rate (:rate form) :turned (:turned form) :above (:above form) :from from :at at :source source :source-id (:id source)} placed before K)))))

(defn starred "Which of some places are recommended: the ones with most likenesses, two at least." [ps]
  (let [ok (filterv (fn [p] (nil? (:refused p))) ps) most (reduce max 0 (map (fn [p] (count (:likenesses p))) ok))]
    (if (< most 2) [] (mapv :id (filterv (fn [p] (== (count (:likenesses p)) most)) ok)))))

;; ───────── the voices ─────────

(defn- perfect? [a b c d] (let [u (mod (- a b) 12) x (mod (- c d) 12)] (and (== u x) (or (== u 0) (== u 7)) (not (== a c)) (not (== b d)))))
(defn- line-at [line e] (first (filterv (fn [n] (and (<= (:at n) e) (> (+ (:at n) (:len n)) e))) line)))
(defn faults
  "What is wrong between the line and the voices of a move: [{:rule :voice :at}]. x the span that begins."
  [line above? x before now]
  (let [e (* 2 (:slot x)) a (line-at line (dec e)) b (line-at line e) end (+ e (* 2 (:len x)))
        while-there (filterv (fn [n] (and (< (:at n) end) (> (+ (:at n) (:len n)) e))) line)]
    (vec (concat
          (if (and before a b) (keep (fn [i] (when (perfect? (:midi a) (nth (nth before i) 0) (:midi b) (nth (nth now i) 0)) {:rule "voices/parallel" :voice i :at e})) (if above? [1 2 3] [2 3])) [])
          (if above? [] (keep (fn [n] (when (< (:midi n) (nth (nth now 2) 0)) {:rule "voices/crossing" :voice 2 :at (:at n)})) while-there))))))
(defn- crossed "The melody's notes inside a quarter that the alto would be over." [line x now]
  (let [e (* 2 (:slot x)) end (+ e (* 2 (:len x)))] (filterv (fn [n] (and (:inner n) (< (:at n) end) (> (+ (:at n) (:len n)) e) (< (:midi n) (nth (nth now 1) 0)))) line)))
(defn- lacks? "Is the chord left without its spare tone, its 5th?" [line x now]
  (and (some? (:spare x)) (let [pc (mod (* 7 (+ 84 (:spare x))) 12) e (* 2 (:slot x)) has (fn [m] (== (mod m 12) pc))]
                            (not (or (some (fn [v] (has (nth v 0))) now) (some (fn [n] (and (< (:at n) (+ e (* 2 (:len x)))) (> (+ (:at n) (:len n)) e) (has (:midi n)))) line))))))
(defn- bare? "Is the chord without its 3rd, once the line has taken the alto's place?" [line x now]
  (let [e (* 2 (:slot x)) third (mod (* 7 (+ 84 (nth (:tones x) 1))) 12) has (fn [m] (== (mod m 12) third))]
    (and (line-at line e) (not (some (fn [i] (has (nth (nth now i) 0))) [0 2 3])) (not (some (fn [n] (and (>= (:at n) e) (< (:at n) (+ e 4)) (has (:midi n)))) line)))))

(defn- resolving
  "Where the notes of a dominant 7th go when the next chord is another 7th chord: its 7th falls, as ever; its 3rd falls a semitone to the
   7th of the chord a 5th below, or else may go a tone up or down, as in Bach's chorales (4 of 6 inner voices and 11 of 13 basses fall
   so there). nil: as Study 95 has it."
  [c after]
  (when (and after (== (count (:tones c)) 4) (== (count (:tones after)) 4))
    [[(nth (:tones c) 3) [-1 -2]] [(nth (:tones c) 1) (if (== (- (nth (:tones c) 0) (nth (:tones after) 0)) 1) [1 -4 -1] [1 -4 2 -2])]]))
(defn- spans-of "The chords that sound; a phrase in several keys says them itself (chorale.cljc)." [P ids] (or (:spans P) (h/spans (:key P) (:chords P) ids)))
(defn- laid-out
  "What the voices are set from: the chords, each with its bass (a note a chord) if there is one, the cantus a quarter at a time, the statements as they are sung, and what
   the line has to say of each move of the voices."
  [P statements ids]
  (let [{:keys [key cantus T] cs :chords} P by (into {} (map (fn [c] [(:id c) c]) cs)) sp (spans-of P ids) tones (fn [i] (:tones (get by (:id (nth sp i)))))
        chords (vec (map-indexed (fn [i c] (let [r (when (< (inc i) (count sp)) (resolving {:tones (tones i)} {:tones (tones (inc i))}))] (cond-> (assoc c :tones (tones i)) r (assoc :resolves r)))) sp))
        ;; where the melody has more notes than one in a quarter, the voices go with the one the chord has, and hear them all
        inside (:inside P) led (when inside (mapv (fn [x id] (let [in (nth inside x)] (if (and in (== (h/lean (get by id) (:pcs in)) "second")) (.at (:midis in) -1) (nth (:midis P) x)))) (range T) (mapv (fn [x] (:id (.findLast sp (fn [c] (<= (:slot c) x))))) (range T))))
        quick (when (and inside (some identity inside)) (:quick P))
        notes (if led (mapv (fn [m] {:midi m :quarters 1 :strong []}) led) (mapv (fn [n] {:midi (:midi n) :quarters (* 4 (:units n)) :strong []}) cantus))
        slots (vec (mapcat (fn [[i n]] (mapv (fn [k] {:midi (:midi n) :note i :first (== k 0) :strong (== (mod k 2) 0) :weak false}) (range (:quarters n)))) (map-indexed vector notes)))
        sung (vec (map-indexed (fn [i st] {:above (:above st) :notes (mapv (fn [n] (assoc n :kind (str "line line-" i))) (l/sung (:notes (l/sounds st (:notes (:source st)) cantus key)) ids cs key))}) statements))
        over (vec (mapcat :notes (filterv :above sung))) under (vec (mapcat :notes (filterv (fn [x] (not (:above x))) sung))) both (vec (concat under over))]
    {:quick quick :chords chords :notes notes :slots slots :pass (mapv (fn [_] false) slots) :over over :under under
     :with (fn [c i] (assoc c :bass (nth (:tones c) i) :spare (when (== i 0) (nth (:tones c) 2))))
     :hear (fn [x before now] (+ (if quick (* 300 (+ (count (crossed quick x now)) (if (:inner (line-at quick (dec (* 2 (:slot x))))) (count (faults quick true x before now)) 0))) 0) (* 300 (count (faults over true x before now))) (* 300 (count (faults under false x before now))) (if (bare? under x now) 40 0) (if (lacks? both x now) 30 0)))}))

(defn set-voices
  "A way with its voices: {:ids :chords :setting :lines :bass :line :warnings :back}; :lines are soprano, alto (the line in its
   place while it is under the cantus), tenor, bass and the line over the cantus, if any."
  [BH P statements ids bass]
  (let [T (:T P) {:keys [notes slots pass over under with hear quick] :as L} (laid-out P statements ids)
        chords (vec (map-indexed (fn [i c] (if bass (assoc (with c (nth bass i)) :label (b/figured (:label c) (nth bass i))) c)) (:chords L)))
        setting (v/chorale BH chords slots pass
                          ;; (the bass is chosen: nothing for Study 96 to turn over)
                          (if bass (into {} (map (fn [i] [(str (inc i)) "root"]) (range (count chords)))) {}) hear) ls (score/lines notes chords setting "chorale")
        chord-at (fn [e] (.findLastIndex chords (fn [c] (<= (* 2 (:slot c)) e))))
        said (fn [ns] (mapv (fn [n] (assoc n :chord (chord-at (:at n)) :tie false)) (sort-by :at ns)))
        ;; what is left of a line where another takes its place
        without (fn [line ns] (reduce (fn [acc n] (let [from (:at n) to (+ from (:len n))]
                                                    (vec (mapcat (fn [x] (let [a (:at x) b (+ a (:len x))]
                                                                           (if (or (<= b from) (>= a to)) [x]
                                                                               (filterv some? [(when (< a from) (assoc x :len (- from a))) (when (> b to) (assoc x :at to :len (- b to) :tie false))])))) acc)))) line ns))
        rests (fn [ns] (let [out [] end (* l/BEAT T)]
                         (loop [i 0 e 0]
                           (if (< i (count ns))
                             (let [n (nth ns i)] (when (> (:at n) e) (.push out {:at e :len (- (:at n) e) :midi nil :chord 0})) (.push out n) (recur (inc i) (+ (:at n) (:len n))))
                             (when (< e end) (.push out {:at e :len (- end e) :midi nil :chord 0})))) out))
        vs (:voices setting) xs (:spans setting)
        ;; the melody with all its notes, each named by its chord, or by the key the chord is in
        top (if (some? quick) (mapv (fn [n] (let [k (chord-at (:at n)) c (nth chords k) f (first (filterv (fn [f] (== (mod (* 7 (+ 84 f)) 12) (mod (:midi n) 12))) (:tones c)))]
                                      {:at (:at n) :len (:len n) :midi (:midi n) :fifths (if (some? f) f (l/named (:midi n) (w/read_name (nth (.split (:id c) ".") 0)))) :chord k :tie false :kind (if (:inner n) "inner" nil)})) quick) (nth ls 0))]
    {:ids ids :chords chords :setting setting :back (h/going_back ids)
     :lines (if vs
              (vec (concat [top (vec (sort-by :at (concat (without (nth ls 1) under) (said under)))) (nth ls 2) (nth ls 3)] (if (seq over) [(rests (said over))] [])))
              ;; (no voices: the cantus and its line are still written)
              (vec (concat [top] (if (seq under) [(rests (said under))] []) (if (seq over) [(rests (said over))] []))))
     :over (js/Boolean (seq over))
     :warnings (if vs (vec (mapcat (fn [k] (let [before (when (> k 0) (let [u (.slice (nth vs (dec k)))] u))] (concat (faults over true (nth xs k) before (nth vs k)) (faults under false (nth xs k) before (nth vs k))))) (range (count xs)))) [])}))

(defn staves "Which lines go on which staff." [r]
  (let [n (count (:lines r)) voiced (js/Boolean (:voices (:setting r)))]
    (if voiced (if (:over r) [[4] [0 1] [2 3]] [[0] [1] [2 3]]) (vec (reverse (mapv (fn [i] [i]) (range n)))))))
(defn mei "The score; where the beat is in three or six, in a compound metre. The chords that pass inside a beat, where it says them (:passing, passing.cljc's `told`), are in brackets." [r]
  (score/mei (:lines r) (if (seq (:passing r)) (vec (sort-by :slot (concat (:chords r) (map (fn [k] {:slot (:at k) :label (str "(" (:name k) ")")}) (:passing r))))) (:chords r)) (staves r) (assoc (or (:meter r) {:beats 4 :upbeat 0}) :compound (.includes [3 6] (:per r)))))
(defn heard "What sounds: [{:midi :at :len (quarters) :voice :line}]; the line, the cantus and the motive say each of their notes, the others hold one that is repeated, and the motive one that is tied." [r]
  (vec (mapcat (fn [[k line]]
                 (let [out []]
                   (doseq [n line :when (some? (:midi n))]
                     (let [had (.at out -1) moves (.startsWith (or (:kind n) "") "motive") mine (and (js/Boolean (:kind n)) (not moves))]
                       (if (and had (not mine) (or (not moves) (:tie n)) (not (:line had)) (not (and (:moves had) (not (:tie n)))) (> k 0) (== (:midi had) (:midi n)) (< (js/Math.abs (- (+ (:at had) (:len had)) (/ (:at n) 2))) 0.001))
                         (aset had "len" (+ (:len had) (/ (:len n) 2)))
                         (.push out {:midi (:midi n) :at (/ (:at n) 2) :len (/ (:len n) 2) :voice k :line mine :moves moves}))))
                   out)) (map-indexed vector (:lines r)))))

(defn basses
  "Every bass under a way (bass.cljc). fixed: {quarter \"V7:3\"}. sung: as bass.cljc's world has it, or nil."
  [P ids style fixed sung]
  (let [by (into {} (map (fn [c] [(:id c) c]) (:chords P))) cs (spans-of P ids) xs (mapv (fn [c] {:id (:id c) :pcs (:pcs (get by (:id c))) :at (:slot c) :mode (:mode (get by (:id c))) :close (:close c)}) cs) held {}]
    (doseq [[x at] (js/Object.entries (or fixed {}))]
      (let [[id note] (.split at ":") k (.findLastIndex xs (fn [y] (<= (:at y) (js/Number x))))] (when (== id (:id (nth xs k))) (aset held k (js/Number note)))))
    (b/world xs (:pcs P) (:mode (:key P)) (or style "preludes") held sung)))

(defn sung-basses
  "The basses under a way that an alto and a tenor can go with, next to the cantus and the line: {:low (basses) :sung}. :sung is \"clean\" with no fault anywhere
   from a chord to the next; \"with a fault\" when some place has no bass without one, there or, if that is not enough, anywhere; nil, with every bass, when none can be sung."
  [BH P statements ids style fixed]
  (let [{:keys [chords slots pass with hear]} (laid-out P statements ids) able (fn [limit] (v/singable BH chords slots pass with hear limit)) clean (able 300) low (basses P ids style fixed clean)]
    (if (> (:count low) 0) {:low low :sung "clean"}
        (let [sung (able js/Infinity) tones (fn [k] (range (count (:tones (nth chords k)))))
              stuck (mapv (fn [k] (not (some (fn [i] (some (fn [j] (clean k i j)) (tones (inc k)))) (tones k)))) (range (dec (count chords))))
              low (basses P ids style fixed (fn [k i j] (if (nth stuck k) (sung k i j) (clean k i j)))) low (if (> (:count low) 0) low (basses P ids style fixed sung))]
          (if (> (:count low) 0) {:low low :sung "with a fault"} {:low (basses P ids style fixed nil) :sung nil})))))

(defn compose
  "Harmony, bass and voices: the likeliest way with a number of chords, or one drawn with a seed, and a bass drawn under it.
   Where no voices go with them, or they go with a warning, others are drawn, up to 36: the first with neither is taken, or the
   one with fewest warnings; :tried says how many were. The likeliest way is kept through half of them, with other basses, and
   given up only if none has voices. under: {:style of the bass, :fixed {quarter \"V7:3\"}}. nil when there is no way."
  [BH P statements pins number likeliest seed under]
  (let [{:keys [style fixed]} (or under {}) W (h/world (question P statements (with-chords pins fixed))) n (when (seq (:numbers W)) (:number (reduce (fn [a b] (if (< (js/Math.abs (- (:number b) number)) (js/Math.abs (- (:number a) number))) b a)) (:numbers W)))) rnd (h/random seed)
        cost (fn [r] (if (nil? r) js/Infinity (if (:voices (:setting r)) (count (:warnings r)) 1e6))) seen (js/Set.)]
    (when n
      (loop [i 0 best nil]
        (let [ids (h/way W n (and likeliest (< i 12)) rnd) {:keys [low sung]} (sung-basses BH P statements ids style fixed) bass (b/draw low rnd) it (str (.join ids "|") bass) again (.has seen it) _ (.add seen it)
              r (if (or again (and (nil? bass) best)) nil (assoc (set-voices BH P statements ids bass) :bass bass :basses low :sung sung :number n :numbers (:numbers W) :total (:total W)))
              best (if (< (cost r) (cost best)) r best)]
          (if (or (== (cost best) 0) (and likeliest (== i 11) (< (cost best) 1e6)) (== i 35)) (assoc best :tried (inc i)) (recur (inc i) best)))))))

;; ───────── Study 91's contract ─────────

(defn- claim [rule at why more] (merge {:claim :prelude/choice :rule rule :by :engine :at [at] :why why} more))
(defn system
  "A phrase as a system of the contract: the close, one statement of the line, a chord a quarter at most, and its bass. Its forms are the topoi."
  [BH p]
  {:id "own-melody" :title "A phrase and its own melody" :given {:phrase (:id p) :key (:key p)} :moment nil :pins true :topoi forms
   :run (fn [o]
          (let [pins (or (:pins o) {}) off (or (:off o) []) P (phrase p (aget pins 0)) src (source P p)
                cells (vec (mapcat (fn [f] (if (.includes off (:id f)) [] (mapv (fn [c] (assoc c :topos (:id f))) (places P f src [] {} nil)))) forms))
                fit (filterv (fn [c] (nil? (:refused c))) cells) stars (starred cells)
                want (aget pins 1) best (or want (first stars) (:id (first fit))) cell (first (filterv (fn [c] (== (:id c) best)) cells))
                st (when best (assoc (statement best [src]) :refused (:refused cell)))
                T (:T P) between (fn [lo hi] (into {} (keep (fn [[k x]] (when (and (>= (js/Number k) lo) (< (js/Number k) hi)) [(- (js/Number k) lo) x])) (js/Object.entries pins))))
                bp (between (+ 2 T) (+ 2 T T)) hp (with-chords (between 2 (+ 2 T)) bp)
                q (question P (if st [st] []) hp) all (:through (h/stand q false))
                r (compose BH P (if st [st] []) hp (usual-number P (if st [st] [])) false (or (:seed o) 1) {:fixed bp})
                shown (fn [c no] {:id (:id c) :label (:id c) :topos (:topos c) :futures (:count c)
                                  :claims (if no [(claim (:refused c) [:line (:id c)] (get rule-words (:refused c)) {:refused true})]
                                              (mapv (fn [x] (claim (str "likeness/" (:id x)) [:line (:id c)] (:why x) {:odds 1})) (:likenesses c)))})
                stays (when (:refused cell) (shown cell false))]
            (vec (concat
                  [{:step "close" :place {:id "close" :label "the close"} :chosen (:id (:close P)) :by (if (aget pins 0) :musician :engine)
                    :why (str (:n (:close P)) " of Bach's phrases that end on this note") :remain (count (:closes P)) :refused []
                    :alternatives (mapv (fn [c] {:id (:id c) :label (:id c) :topos nil :claims [(claim :close/share [:close] (str (:n c) " of Bach's phrases that end on this note") {:odds (:n c)})]}) (:closes P))}
                   (let [alts (if stays (conj (mapv #(shown % false) fit) stays) (mapv #(shown % false) fit))]
                     (cond-> {:step "line" :place {:id "line" :label "the line"} :chosen (or best nil) :by (if want :musician :engine)
                              :why (if cell (if (seq (:likenesses cell)) (.join (mapv :why (:likenesses cell)) "; ") "fixed") "no place for the line")
                              :remain (count alts) :alternatives alts :refused (mapv #(shown % true) (filterv (fn [c] (and (:refused c) (not (== (:id c) want)))) cells))}
                       stays (assoc :warning (get rule-words (:refused cell)))))]
                  (map-indexed (fn [x as] {:step "harmony" :place {:id (str x) :label (str "quarter " (inc x))} :chosen (when r (nth (:ids r) x)) :by (if (aget hp x) :musician :engine)
                                           :why "drawn, each way as often as the steps it is made of in Bach" :remain (count as) :refused []
                                           :alternatives (mapv (fn [a] {:id (:id a) :label (:id a) :topos nil :futures (:count a) :claims [(claim :harmony/steps [:quarter x] "the share of the likelihood that passes through it" {:odds (:mass a)})]}) as)})
                               all)
                  ;; the bass of each quarter, under the harmony that is there
                  (if (and r (:bass r))
                    (map (fn [x] (let [k (.findLastIndex (:xs (:basses r)) (fn [y] (<= (:at y) x))) c (nth (:xs (:basses r)) k) as (nth (:through (:basses r)) k) at (fn [i] (str (:id c) ":" i))]
                                   {:step "bass" :place {:id (str "bass-" x) :label (str "the bass of quarter " (inc x))} :chosen (at (nth (:bass r) k)) :by (if (aget bp x) :musician :engine)
                                    :why "drawn, as often as Bach's Orgelbüchlein has this note of the chord in the bass, and goes on so" :remain (count as) :refused []
                                    :alternatives (mapv (fn [a] {:id (at (:note a)) :label (b/figured (h/label (:id c)) (:note a)) :topos nil :futures (:count a) :claims [(claim :bass/counted [:quarter x] "the share of the likelihood that passes through it" {:odds (:mass a)})]}) as)}))
                         (range T))
                    [])))))})
