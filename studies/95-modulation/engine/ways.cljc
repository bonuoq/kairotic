;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 95 · ways: every way from one key to another by chords read in two keys, after Max Reger's
;; Supplement to the Theory of Modulation (discussions #731, #353).
;;
;; A chord is a written triad: its root's place on the line of fifths and its quality, "2m" for D minor. Nothing here is
;; enharmonic: C♯ major is "7M" and D♭ major "-5M", two chords, as Reger wants. A key reads a chord as a degree, and a
;; chord two keys read is a pivot: going from key to key is reading again the chord that sounds. Keys are Study 89's
;; (tonal.cljc).
;;
;; The moulds are Reger's (reger.edn): which chord he puts after which, and which chord he reads again as what. How
;; often he does each is its cost, in bits (−log2 of its share), and a way costs what its steps do: the ways are
;; offered in the order of his habits, with no weight set by hand, and never by how short they are.
;;
;;   a reading   ["C" :ii]: a degree in a key
;;   a place     {:in reading :as reading}: a chord, and how it is read again when it is a pivot
;;   an id       "C ii" or "C ii = A iv": the place, as the pins name it
;;   a way       {:places [place …] :cost bits}
;;
;; IJzerman's enharmony (Harmony, Counterpoint, Partimento, chapter 9) is another family of moulds, asked for apart: a
;; chord with a 7th, an augmented 6th or an augmented 5th sounds the same written for another key, and is read again as
;; that. Such a way passes through one at least. The book offers these moulds and does not count them: each reading a
;; chord offers is as likely as the next, and what comes before is costed as the Reger chord it stands for.
;;
;; Ways are counted exactly, by how many chords they have and how many of them are read again, up to a limit of each.

(ns ways
  (:require ["../../89-elaboration/kairotic/tonal.mjs" :as t]))

(def readings
  "What each mode reads: degree → [its root over the tonic in fifths, its quality, whether it is a dominant]. N is the
   Neapolitan; ii-dorian and IV in minor are the chords of Reger's Dorian sixth; iv, v, VII and N in major are borrowed
   from the minor."
  {"major" {:I [0 "M"] :ii [2 "m"] :iii [4 "m"] :IV [-1 "M"] :V [1 "M" true] :vi [3 "m"] :vii [5 "d" true]
            :iv [-1 "m"] :N [-5 "M"] :V/V [2 "M"] :v [1 "m"] :VII [-2 "M"]}
   "minor" {:i [0 "m"] :ii [2 "d"] :ii-dorian [2 "m"] :III [-3 "M"] :iv [-1 "m"] :IV [-1 "M"]
            :V [1 "M" true] :v [1 "m"] :VI [-4 "M"] :VII [-2 "M"] :vii [5 "d" true] :N [-5 "M"] :V/V [2 "M"]}})

(def chromatic
  "The chords of IJzerman's enharmony, in each mode: degree → [its root over the tonic in fifths, its quality, whether it
   is a dominant, the chord of Reger's it stands for when it is entered (:tonic: a V, but only after the tonic), what may follow it once it has been read again].
   Ger is the augmented 6/5/3 on the flat 6th; Ger-passing the same between the diminished 7th on the raised 4th and the
   dominant (example 9.24d); III+, I+ and VI+ the augmented triads, the tonic's neighbours and the new flat 6th."
  {"major" {:V7 [1 "s" true :V [:I]] :vii7 [5 "o" true :V [:I :V]] :Ger [-4 "g" false :N [:V]]
            :vii7/V [6 "o" false nil [:V :Ger-passing]] :Ger-passing [-4 "g" false nil [:V]]
            :I+ [0 "+" false :tonic []] :VI+ [-4 "+" false nil [:V]]}
   "minor" {:V7 [1 "s" true :V [:i]] :vii7 [5 "o" true :V [:i :V]] :Ger [-4 "g" false :N [:V]]
            :vii7/V [6 "o" false nil [:V :Ger-passing]] :Ger-passing [-4 "g" false nil [:V]]
            :III+ [-3 "+" false :tonic []]}})

(defn- row "A degree's row in either table." [mode d] (or (get (get readings mode) d) (get (get chromatic mode) d)))

(def enharmonies
  "Which chord is read again as which: [mould family, from, to, what it is, where]."
  [[:seventh-to-sixth :V7 :Ger "the 7th sounds as an augmented 6th, which opens to the octave: a semitone lower" "9.1"]
   [:sixth-to-seventh :Ger :V7 "the augmented 6th sounds as a 7th, which falls: a semitone higher" "9.2"]
   [:diminished :vii7 :vii7 "the diminished 7th divides the octave in four, and each of its tones can be a leading tone" "9.3"]
   [:diminished :vii7 :vii7/V "the diminished 7th sounds as the one on the raised 4th, which goes to the 6/4" "9.3"]
   [:augmented :III+ :VI+ "the augmented triad divides the octave in three: its bass is a flat 6th, and falls to the dominant" "9.4"]
   [:augmented :I+ :VI+ "the augmented triad divides the octave in three: its bass is a flat 6th, and falls to the dominant" "9.4"]])

(def degree-words
  {:V7 "the dominant 7th" :vii7 "the diminished 7th" :Ger "the augmented 6th" :Ger-passing "the augmented 6th" :vii7/V "the diminished 7th on the raised 4th"
   :I+ "the tonic with its 5th raised" :III+ "the augmented III" :VI+ "the augmented triad on the flat 6th"
   :I "the tonic" :i "the tonic" :ii "the ii" :iii "the iii" :III "the III" :IV "the subdominant" :iv "the minor subdominant"
   :V "the dominant" :v "the minor dominant" :vi "the vi" :VI "the VI" :VII "the VII" :vii "the diminished vii"
   :N "the Neapolitan" :V/V "the dominant of the dominant" :ii-dorian "the minor ii (Dorian sixth)"})

(defn degree-word [mode d]
  (if (and (== mode "minor") (== d :IV)) "the major IV (Dorian sixth)" (if (and (== mode "minor") (== d :iv)) "the subdominant" (get degree-words d))))

(defn read-name "A key from its short name: \"Bb\", \"c#m\"." [s]
  (let [minor (.endsWith s "m") n (if minor (.slice s 0 -1) s)]
    (t/key_of (t/spelled_fifths n) (if minor "minor" "major"))))

(defn chord-of "Degree d of key k as a written triad." [k d]
  (let [r (row (:mode k) d)]
    (when r (str (+ (:tonic k) (nth r 0)) (nth r 1)))))

(defn chord-parts "A written triad as [its root in fifths, its quality]." [c]
  [(js/parseInt c 10) (.slice c -1)])

(defn chord-name "\"-5M\" → \"Db\", \"2m\" → \"d\", \"5d\" → \"b°\"." [c]
  (let [[f q] (chord-parts c) n (t/fifths_name f)]
    (case q "M" (str (.toUpperCase (.slice n 0 1)) (.slice n 1)) "m" n "d" (str n "°")
      (str (.toUpperCase (.slice n 0 1)) (.slice n 1) (get {"s" "7" "g" "+6" "o" "°7" "+" "+"} q)))))

(defn key-words "\"c#m\" → \"C# minor\"." [k]
  (let [q (read-name k) n (t/fifths_name (:tonic q))] (str (.toUpperCase (.slice n 0 1)) (.slice n 1) " " (:mode q))))

(defn chord-words "\"2m\" → \"D minor\"." [c]
  (let [[f q] (chord-parts c) n (t/fifths_name f)] (str (.toUpperCase (.slice n 0 1)) (.slice n 1) " " (get {"M" "major" "m" "minor" "d" "diminished" "s" "with its 7th" "g" "with its augmented 6th" "o" "with its diminished 7th" "+" "augmented"} q))))

;; ───────── every reading as a node ─────────

(def keys-range "Keys go from Abb (-15) to A## (19): beyond, a tonic would need three accidentals." [-15 19])

(defn- nodes-of [table]
  (let [[lo hi] keys-range]
    (for [f (range lo (inc hi)) mode ["major" "minor"] d (js/Object.keys (get table mode))]
      (let [k (t/key_of f mode)]
        {:key (:name k) :mode mode :degree d :chord (chord-of k d) :tonic-at f
         :dominant (js/Boolean (nth (row mode d) 2 false))
         :tonic (or (== d :I) (== d :i))}))))
(def ^:private plain (vec (nodes-of readings)))
(def nodes "Reger's readings first, then the chromatic ones." (vec (concat plain (nodes-of chromatic))))
(def ^:private plain-count (count plain))
(defn chromatic? "Is a node one of the chords of the enharmony?" [i] (>= i plain-count))

(def ^:private index (let [m (js/Map.)] (.forEach nodes (fn [x i] (.set m (str (:key x) " " (:degree x)) i))) m))
(def ^:private in-key (let [m (js/Map.)] (.forEach nodes (fn [x i] (when-not (.has m (:key x)) (.set m (:key x) [])) (.push (.get m (:key x)) i))) m))
(def ^:private on-chord (let [m (js/Map.)] (.forEach plain (fn [x i] (when-not (.has m (:chord x)) (.set m (:chord x) [])) (.push (.get m (:chord x)) i))) m))

(defn node-of "The node of a reading, or nil." [[k d]] (.get index (str k " " d)))
(defn- pc [f] (mod (* 7 (mod f 12)) 12))
(defn- pcs "What a chord sounds, as a name; an augmented 6th as the 7th it sounds like." [c]
  (let [[f q] (chord-parts c)]
    (case q "o" (str "o" (mod (pc f) 3)) "+" (str "+" (mod (pc f) 4)) (str "s" (pc f)))))
(def ^:private on-sound (let [m (js/Map.)] (.forEach nodes (fn [x i] (when (chromatic? i) (let [k (str (:degree x) " " (pcs (:chord x)))] (when-not (.has m k) (.set m k [])) (.push (.get m k) i))))) m))
(defn- nearer? "Is key f a nearer spelling than g to a tonic: fewer fifths away, then fewer accidentals?" [f g to]
  (let [a (js/Math.abs (- f to)) b (js/Math.abs (- g to))] (or (< a b) (and (== a b) (< (js/Math.abs f) (js/Math.abs g))))))
(defn respelled
  "What chromatic node i sounds like in other keys: [node …], each key written once, as near as can be to the tonic of
   the way's end. The chord as it stands in its own key is not one, nor is a diminished 7th kept on its root."
  [i to]
  (let [x (nth nodes i) out (js/Map.)]
    (doseq [[_ a b] enharmonies :when (== a (:degree x))]
      (doseq [j (or (.get on-sound (str b " " (pcs (:chord x)))) [])]
        (let [y (nth nodes j) k (str b " " (:mode y) " " (pc (:tonic-at y))) had (.get out k)]
          (when-not (or (== (pc (:tonic-at x)) (pc (:tonic-at y)))
                        (and (== a :vii7) (== (pc (nth (chord-parts (:chord x)) 0)) (pc (nth (chord-parts (:chord y)) 0)))))
            (when (or (nil? had) (nearer? (:tonic-at y) (:tonic-at (nth nodes had)) to)) (.set out k j))))))
    (js/Array.from (.values out))))
(def tonic-of (let [m (js/Map.)] (.forEach nodes (fn [x i] (when (:tonic x) (.set m (:key x) i)))) (fn [k] (.get m k))))

(defn place-id [{:keys [in as]}] (str (nth in 0) " " (nth in 1) (if as (str " = " (nth as 0) " " (nth as 1)) "")))
(defn read-id [s] (let [[a b] (mapv #(.split % " ") (.split s " = "))] (if b {:in a :as b} {:in a})))

;; ───────── Reger's habits ─────────

(defn number-of "An example's number in the book: 42a and 42b are both 42." [e] (.replace (:id e) (js/RegExp. "[ab]$") ""))

(defn events
  "An example as what happens in it: [state, kind, what, state after], the state being the degree its mode reads
   (\"major ii\"; the first tonic is \"start major\", which has its own habits). A chord struck again (the 6/4, a 7th
   added, another inversion) is one chord."
  [e]
  (let [out [] name (fn [[k d]] (str (:mode (read-name k)) " " d))]
    (loop [i 0 prev nil state nil again false]
      (if (< i (count (:chords e)))
        (let [c (nth (:chords e) i) ch (chord-of (read-name (nth (:in c) 0)) (nth (:in c) 1)) new? (not (== ch prev))
              here (name (:in c))
              arrived (if (nil? prev) (str "start " (:mode (read-name (:from e)))) here)
              state (if new? arrived state)]
          (when (and new? (some? prev)) (.push out [(nth (.at out -1) 3) "step" (nth (:in c) 1) here]))
          (when (nil? prev) (.push out [nil "start" nil arrived]))
          (if (:as c)
            (do (.push out [state "again" (name (:as c)) (name (:as c))])
                (recur (inc i) ch (name (:as c)) true))
            (recur (inc i) ch state (if new? false again))))
        (do (.push out [state "stop" nil nil]) out)))))

(defn habits
  "Counted over the examples (an a and a b of one number weigh a half each): for each state, how often it is reached,
   read again as what, and followed by what; and in which numbers. Without number skip, when it is given."
  [examples skip]
  (let [H {:reached {} :again {} :step {} :left {} :stop {} :numbers {}}
        add (fn [m k w] (aset m k (+ w (or (aget m k) 0))))
        sub (fn [m k] (when-not (aget m k) (aset m k {})) (aget m k))]
    (doseq [e examples :when (not (== (number-of e) skip))]
      (let [no (number-of e) w (if (== no (:id e)) 1 0.5) es (events e)
            note (fn [k] (let [xs (or (aget (:numbers H) k) [])] (when-not (.includes xs no) (.push xs no)) (aset (:numbers H) k xs)))]
        (loop [i 0 fresh true]
          (when (< i (count es))
            (let [[s kind what after] (nth es i)]
              (case kind
                "start" (do (add (:reached H) after w) (recur (inc i) true))
                "again" (do (add (sub (:again H) s) what w) (note (str s " = " what)) (recur (inc i) false))
                "step" (do (add (sub (:step H) s) what w) (note (str s " > " what))
                           (when fresh (add (:left H) s w))
                           (add (:reached H) after w)
                           (recur (inc i) true))
                (do (add (:stop H) s w) nil)))))))
    H))

(defn- total [m] (reduce + 0 (js/Object.values (or m {}))))
(defn- bits [p] (- (js/Math.log2 p)))

(defn make-costs
  "What each thing costs from the habits, in bits: {:again (state what) :step (state what fresh) :stop state}; nil for
   what Reger never does. With beyond, what he never does is allowed, all of it together as rare as one example."
  [H beyond]
  (let [memo (js/Map.)
        kept (fn [k f] (when-not (.has memo k) (.set memo k (f))) (.get memo k))
        share (fn [n all options]
                (cond (js/Boolean n) (bits (if beyond (/ n (inc all)) (/ n all)))
                      beyond (bits (/ 1 (inc all) options))
                      :else nil))]
    {:unheard (fn [state] (bits (/ 1 (inc (or (aget (:reached H) state) 0)) 40)))
     :again (fn [state what]
              (kept (str state " = " what)
                    #(share (get (get (:again H) state) what) (or (aget (:reached H) state) 0) 40)))
     :step (fn [state what fresh]
             (kept (str state " > " what fresh)
                   #(let [m (get (:step H) state) c (share (get m what) (total m) 12)
                          at (aget (:reached H) state) goes (aget (:left H) state)]
                      (cond (nil? c) nil
                            (not fresh) c
                            (js/Boolean goes) (+ c (bits (/ goes at)))
                            beyond (+ c (bits (/ 1 (inc (or at 0)))))
                            :else nil))))
     :stop (fn [state] (let [n (aget (:stop H) state)] (if (js/Boolean n) (bits (/ n (aget (:reached H) state))) 0)))}))

;; ───────── the moulds, as Study 91's contract asks ─────────

(defn mould-id [state what] (str (.replace state " " "-") "=" (.replace what " " "-")))

(defn moulds
  "Reger's rereadings as topoi, the most used first: what a chord is, and what it is read again as."
  [H]
  (let [rows (vec (mapcat (fn [[s m]] (map (fn [[what n]] [s what n]) (js/Object.entries m))) (js/Object.entries (:again H))))
        said (fn [s] (let [[m d] (.split s " ")] (if (== m "start") (str "the first tonic (" d ")") (str (degree-word m d) " in " m))))]
    (vec (sort-by #(- (:n %))
                  (mapv (fn [[s what n]]
                          (let [nos (aget (:numbers H) (str s " = " what))]
                            {:id (mould-id s what) :family :pivot :holes [:key :new-key] :state s :what what :n n :numbers nos
                             :source {:book "Max Reger, Supplement to the Theory of Modulation (1904)" :ref (str "nos. " (.join nos ", "))}
                             :why (str (said s) " read again as " (said what))}))
                        rows)))))

(defn enharmonic-moulds
  "IJzerman's rereadings as topoi, with the examples of his chapter (ijzerman.edn) that do each."
  [examples]
  (vec (for [[family a b why section] enharmonies m1 ["major" "minor"] m2 ["major" "minor"] :when (and (row m1 a) (row m2 b))]
         (let [s (str m1 " " a) what (str m2 " " b)
               nos (vec (distinct (keep (fn [e] (when (some (fn [c] (and (:as c) (== (nth (:in c) 1) a) (== (nth (:as c) 1) b)
                                                                            (== (:mode (read-name (nth (:in c) 0))) m1) (== (:mode (read-name (nth (:as c) 0))) m2))) (:chords e))
                                                  (:id e))) examples)))]
           {:id (mould-id s what) :family family :holes [:key :new-key] :state s :what what :n (count nos) :numbers nos
            :source {:book "Job IJzerman, Harmony, Counterpoint, Partimento, chapter 9" :ref (str "section " section (if (seq nos) (str ", ex. " (.join nos ", ")) ""))}
            :why (str (degree-word m1 a) " in " m1 " read again as " (degree-word m2 b) " in " m2 ": " why)}))))

;; ───────── counting and choosing ─────────

(defn state-of "A node as the habits name it: \"major ii\", or \"start major\" for the first tonic." [i first?] (let [x (nth nodes i)] (if first? (str "start " (:mode x)) (str (:mode x) " " (:degree x)))))

(defn edges
  "What may follow a reading, and what it may be read again as, for whoever searches (world, below; Study 96, under a
   melody): {:steps (fn [node first? fresh]) :agains (fn [node first?])}, each [[to, cost, broken rule or nil] …], and
   :must? (a chromatic chord, which is there to be read again). first?: it is the way's first tonic; fresh: it has not
   just been read again. goal-at: the tonic, in fifths, near which an enharmony is written."
  [H {:keys [off beyond enharmonic goal-at]}]
  (let [N (if enharmonic (count nodes) plain-count) off (set (or off [])) C (make-costs H beyond)
        must? (fn [i] (and (chromatic? i) (not (== (:degree (nth nodes i)) :Ger-passing))))
        ;; a step from or into a chromatic chord: its cost, or nil
        coloured (fn [s x y fresh]
                   (let [[_ _ _ like after] (or (get (get chromatic (:mode x)) (:degree x)) []) into (nth (or (get (get chromatic (:mode y)) (:degree y)) []) 3 nil)]
                     (cond after (when (.includes after (:degree y)) (bits (/ 1 (count after))))
                           (== into :tonic) (when (:tonic x) ((:step C) s :V fresh))
                           into ((:step C) s into fresh)
                           :else nil)))
        ;; the edges out of a node: [[to, cost, broken rule or nil] …]
        steps-memo (js/Map.) agains-memo (js/Map.)
        steps (fn [i first? fresh]
                (let [k (str i (if first? "s" "") (if fresh "f" ""))]
                  (when-not (.has steps-memo k)
                    (let [s (state-of i first?) x (nth nodes i)]
                      (.set steps-memo k
                            (filterv some?
                                 (for [j (.get in-key (:key x)) :when (and (< j N) (not (== (:chord (nth nodes j)) (:chord x))))]
                                   (if (or (chromatic? i) (chromatic? j))
                                     (let [c (coloured s x (nth nodes j) fresh)] (when-not (nil? c) [j c nil]))
                                     (let [c ((:step C) s (:degree (nth nodes j)) fresh)]
                                       (if (nil? c) [j ((:unheard C) s) :habit/step] [j c nil]))))))))
                  (.get steps-memo k)))
        agains (fn [i first?]
                 (let [k (str i (if first? "s" ""))]
                   (when-not (.has agains-memo k)
                     (let [s (state-of i first?) x (nth nodes i)]
                       (.set agains-memo k
                             (if (chromatic? i)
                               (let [js (respelled i goal-at) c (bits (/ 1 (js/Math.max 1 (count js))))]
                                 (mapv (fn [j] [j c (if (.has off (mould-id s (state-of j false))) :mould/off nil)]) js))
                             (vec (for [j (.get on-chord (:chord x)) :when (not (== (:key (nth nodes j)) (:key x)))]
                                    (let [what (state-of j false) c ((:again C) s what)]
                                      (cond (.has off (mould-id s what)) [j (or c ((:unheard C) s)) :mould/off]
                                            (nil? c) [j ((:unheard C) s) :habit/again]
                                            :else [j c nil]))))))))
                   (.get agains-memo k)))]
    {:steps steps :agains agains :must? must? :stop-cost (fn [i] ((:stop C) (state-of i false)))}))

(defn world
  "What a search needs, made once for each question: {:from :to (key names) :chords :again (the most of each) :off
   [mould ids] :pins {place: id} :beyond :enharmonic (only the ways through an enharmony)}. Its tables, from the last
   chord back: for each chord number, rereadings spent, reading and whether it was just read again, how many ways reach
   the end and the cheapest one's cost."
  [H {:keys [from to chords again off pins beyond enharmonic]}]
  ;; (r, the rereadings spent, goes from 0 to R; after an enharmony, from w to w + R)
  (let [M (or chords 9) R (or again 5) w1 (inc R) w (if enharmonic (* 2 w1) w1) N (if enharmonic (count nodes) plain-count) pins (or pins {})
        goal (tonic-of to) first-node (tonic-of from)
        E (edges H {:off off :beyond beyond :enharmonic enharmonic :goal-at (:tonic-at (nth nodes goal))}) must? (:must? E)
        steps (fn [i d fresh] ((:steps E) i (and (== d 1) fresh) fresh))
        agains (fn [i d] ((:agains E) i (== d 1)))
        done? (fn [r] (or (not enharmonic) (>= r w1)))
        left? (fn [r] (< (mod r w1) R))
        spent (fn [r i] (if (and (chromatic? i) (< r w1)) (+ r 1 w1) (inc r)))
        pin-at (fn [d] (let [p (aget pins (dec d))] (when p (let [x (read-id p)] [(node-of (:in x)) (if (:as x) (node-of (:as x)) -1)]))))
        pin (vec (map (fn [d] (if (== d 0) nil (pin-at d))) (range (+ M 2))))
        ;; … without the broken ones, for the places nothing is fixed at
        kept-of (fn [memo f] (fn [i d fresh] (let [es (f i d fresh)] (when-not (.has memo es) (.set memo es (.filter es (fn [e] (nil? (aget e 2)))))) (.get memo es))))
        steps-kept (kept-of (js/Map.) steps) agains-kept (kept-of (js/Map.) agains)
        ;; may chord d be reading j (when it is reached), and be read again as j (or not at all, -1)?
        reach? (fn [d j broken] (let [p (nth pin d)] (if p (== (nth p 0) j) (nil? broken))))
        read? (fn [d j broken] (let [p (nth pin d)] (if p (== (nth p 1) j) (nil? broken))))
        stop-cost (:stop-cost E)
        size (* (+ M 2) w N)
        blank (fn [v] (.fill (js/Float64Array. size) v))
        nF (blank 0) nA (blank 0) cF (blank js/Infinity) cA (blank js/Infinity)
        at (fn [d r i] (+ (* (+ (* d w) r) N) i))
        last-pin (reduce max 0 (map (fn [k] (inc (js/Number k))) (js/Object.keys pins)))]
    (loop [d M]
      (when (>= d 1)
        (loop [r (dec w)]
          (when (>= r 0)
            ;; just read again (or not to be): only a step
            (let [go (fn [i fresh]
                       (loop [k 0 n 0 c js/Infinity es (if (== d M) [] (if (nth pin (inc d)) (steps i d fresh) (steps-kept i d fresh)))]
                         (if (< k (count es))
                           (let [e (aget es k) j (aget e 0) cost (aget e 1)]
                             (if (and (< d M) (reach? (inc d) j (aget e 2)))
                               (let [q (at (inc d) r j)
                                     stop? (and (== j goal) (:dominant (nth nodes i)) (>= (inc d) last-pin) (done? r) (read? (inc d) -1 nil))]
                                 (recur (inc k)
                                        (+ n (aget nF q) (if stop? 1 0))
                                        (js/Math.min c (+ cost (aget cF q)) (if stop? (+ cost (stop-cost j)) js/Infinity))
                                        es))
                               (recur (inc k) n c es)))
                           [n c])))]
              (loop [i 0]
                (when (< i N)
                  (let [[n c] (go i false)] (aset nA (at d r i) n) (aset cA (at d r i) c))
                  (recur (inc i))))
              (loop [i 0]
                (when (< i N)
                  (let [[n0 c0] (if (and (not (must? i)) (read? d -1 nil)) (go i true) [0 js/Infinity])
                        es (if (left? r) (if (nth pin d) (agains i d) (agains-kept i d)) [])]
                    (loop [k 0 n n0 c c0]
                      (if (< k (count es))
                        (let [e (aget es k) j (aget e 0)]
                          (if (read? d j (aget e 2))
                            (let [q (at d (spent r i) j)]
                              (recur (inc k) (+ n (aget nA q)) (js/Math.min c (+ (aget e 1) (aget cA q)))))
                            (recur (inc k) n c)))
                        (do (aset nF (at d r i) n) (aset cF (at d r i) c)))))
                  (recur (inc i)))))
            (recur (dec r))))
        (recur (dec d))))
    {:M M :R R :goal goal :first first-node :steps steps :agains agains :reach? reach? :read? read? :at at
     :last-pin last-pin :stop-cost stop-cost :enharmonic (js/Boolean enharmonic) :done? done? :left? left? :spent spent :must? must?
     :ways-in (fn [d r i] (aget nF (at d r i))) :ways-on (fn [d r i] (aget nA (at d r i)))
     :cost-in (fn [d r i] (aget cF (at d r i))) :cost-on (fn [d r i] (aget cA (at d r i)))
     :count (if (reach? 1 first-node nil) (aget nF (at 1 0 first-node)) 0)}))

;; a heap of [key …] pairs, the least first
(defn- push! [h x]
  (.push h x)
  (loop [i (dec (count h))]
    (when (> i 0)
      (let [p (js/Math.floor (/ (dec i) 2))]
        (when (< (aget (aget h i) 0) (aget (aget h p) 0))
          (let [a (aget h i)] (aset h i (aget h p)) (aset h p a)) (recur p))))))
(defn- pop! [h]
  (let [top (aget h 0) end (.pop h)]
    (when (> (count h) 0)
      (aset h 0 end)
      (loop [i 0]
        (let [l (inc (* 2 i)) r (inc l) n (count h)
              m (if (and (< l n) (< (aget (aget h l) 0) (aget (aget h i) 0))) l i)
              m (if (and (< r n) (< (aget (aget h r) 0) (aget (aget h m) 0))) r m)]
          (when-not (== m i) (let [a (aget h i)] (aset h i (aget h m)) (aset h m a)) (recur m)))))
    top))

(defn options
  "What may come next in world W: chord d + 1 after reading i, r rereadings spent (fresh: i has not been read again).
   Each {:place :node :as-node :cost :rest (the cheapest way on) :futures :r :end :broken}. With all, what no habit or
   mould allows too, with the rule that refuses it."
  [W d r i fresh all]
  (let [out [] d2 (inc d) ref (fn [j] (let [x (nth nodes j)] [(:key x) (:degree x)]))]
    (when (< d (:M W))
      (doseq [[j cost broken] ((:steps W) i d fresh)]
        (when (or all ((:reach? W) d2 j broken))
          (when (and (or all ((:read? W) d2 -1 nil)) (== j (:goal W)) (:dominant (nth nodes i)) (>= d2 (:last-pin W)) ((:done? W) r))
            (.push out {:place {:in (ref j)} :node j :as-node nil :cost (+ cost ((:stop-cost W) j)) :rest 0 :futures 1 :r r :end true :broken broken}))
          (when (and (not ((:must? W) j)) (or all ((:read? W) d2 -1 nil)))
            ;; not read again: only its ways on by a step from a fresh reading
            (let [[n c] (loop [es ((:steps W) j d2 true) k 0 n 0 c js/Infinity]
                          (if (and (< k (count es)) (< d2 (:M W)))
                            (let [[q cq bq] (nth es k)]
                              (if ((:reach? W) (inc d2) q bq)
                                (let [stop? (and (== q (:goal W)) (:dominant (nth nodes j)) (>= (inc d2) (:last-pin W)) ((:done? W) r) ((:read? W) (inc d2) -1 nil))]
                                  (recur es (inc k) (+ n ((:ways-in W) (inc d2) r q) (if stop? 1 0))
                                         (js/Math.min c (+ cq ((:cost-in W) (inc d2) r q)) (if stop? (+ cq ((:stop-cost W) q)) js/Infinity))))
                                (recur es (inc k) n c)))
                            [n c]))]
              (.push out {:place {:in (ref j)} :node j :as-node nil :cost cost :rest c :futures n :r r :broken broken})))
          (when ((:left? W) r)
            (doseq [[q cq bq] ((:agains W) j d2)]
              (when (or all ((:read? W) d2 q bq))
                (.push out {:place {:in (ref j) :as (ref q)} :node j :as-node q :cost (+ cost cq)
                            :rest ((:cost-on W) d2 ((:spent W) r j) q) :futures ((:ways-on W) d2 ((:spent W) r j) q) :r ((:spent W) r j) :broken (or broken bq)})))))))
    out))

(defn first-options "The first chord, read again or not: as options, for chord 1." [W all]
  (let [i (:first W) x (nth nodes i) ref (fn [j] (let [x (nth nodes j)] [(:key x) (:degree x)])) out []]
    (when (or all ((:reach? W) 1 i nil))
      (when (or all ((:read? W) 1 -1 nil))
        ;; (its ways on that do not read it again)
        (let [on (options W 1 0 i true false)]
          (.push out {:place {:in (ref i)} :node i :as-node nil :cost 0 :rest (reduce (fn [acc o] (js/Math.min acc (+ (:cost o) (:rest o)))) js/Infinity on)
                      :futures (reduce (fn [acc o] (+ acc (:futures o))) 0 on) :r 0 :broken nil})))
      (doseq [[q cq bq] ((:agains W) i 1)]
        (when (or all ((:read? W) 1 q bq))
          (.push out {:place {:in (ref i) :as (ref q)} :node i :as-node q :cost cq
                      :rest ((:cost-on W) 1 1 q) :futures ((:ways-on W) 1 1 q) :r 1 :broken bq}))))
    out))

(defn sounding "A way as the chords that sound: \"0M 2m 4M 3M\"." [places]
  (.join (mapv (fn [p] (:chord (nth nodes (node-of (:in p))))) places) " "))

(defn best
  "The cheapest ways of world W, each sounding once ({:places :cost :readings (how many readings of the same chords were
   met)}), up to how-many of them, or until enough? says so of [the way, its place among the readings]."
  [W how-many enough?]
  (let [h [] seen (js/Map.) out []
        put (fn [g d path o] (when (> (:futures o) 0) (push! h [(+ g (:cost o) (:rest o)) (+ g (:cost o)) d o path])))]
    (doseq [o (first-options W false)] (put 0 1 nil o))
    (loop [n 0 pops 0]
      (when (and (> (count h) 0) (< pops 60000) (or (< (count out) how-many)))
        (let [[_ g d o path] (pop! h) path2 {:o o :up path}]
          (if (:end o)
            (let [places (loop [p path2 acc []] (if p (recur (:up p) (do (.unshift acc (:place (:o p))) acc)) acc))
                  s (sounding places) had (.get seen s) way {:places places :cost g :readings 1}]
              (if had (aset had "readings" (inc (:readings had))) (do (.set seen s way) (.push out way)))
              (when-not (and enough? (enough? way (inc n))) (recur (inc n) (inc pops))))
            (do (doseq [o2 (options W d (:r o) (if (nil? (:as-node o)) (:node o) (:as-node o)) (nil? (:as-node o)) false)]
                  (put g (inc d) path2 o2))
                (recur n (inc pops)))))))
    out))

;; ───────── the trace: each chord of a way, what else it could be, and why ─────────

(defn- said-in [H s] (let [nos (get (:numbers H) s)] (if nos (str "Reger, no" (if (> (count nos) 1) "s" "") ". " (.join (.slice nos 0 6) ", ") (if (> (count nos) 6) (str " and " (- (count nos) 6) " more") "")) nil)))
(defn- state-words [s] (let [[m d] (.split s " ")] (if (== m "start") "the first tonic" (degree-word m d))))

(defn- coloured-why "Why a chromatic chord comes, or what comes after one; nil between two of Reger's." [H state x]
  (let [[m d] (.split state " ") into (nth (or (get (get chromatic (:mode x)) (:degree x)) []) 3 nil)]
    (cond (get (get chromatic m) d) "how it resolves in IJzerman, chapter 9"
          (== into :tonic) "the tonic's neighbour, in the place of a dominant (IJzerman, ex. 9.30)"
          into (str "in the place of " (degree-word (:mode x) into) (let [t (said-in H (str state " > " into))] (if t (str " (" t ")") "")))
          :else nil)))
(defn- enharmony-why [x y]
  (let [[_ _ _ why section] (or (first (filter (fn [[_ a b]] (and (== a (:degree x)) (== b (:degree y)))) enharmonies)) [])]
    (when why (str why " (IJzerman, section " section "). Written again: " (chord-words (:chord y))))))

(defn whys
  "Why a chord comes after a state, and why it is read again: [sentence …]."
  [H state o]
  (let [x (nth nodes (:node o)) what (:degree x) here (str (:mode x) " " what)
        s1 (when state (str state " > " what))
        q (when-not (nil? (:as-node o)) (nth nodes (:as-node o)))
        s2 (when q (str (if state here (str "start " (:mode x))) " = " (:mode q) " " (:degree q)))
        cap (fn [s] (str (.toUpperCase (.slice s 0 1)) (.slice s 1)))]
    (filterv some?
             [(when s1 (str (cap (degree-word (:mode x) what)) " of " (key-words (:key x)) " after " (state-words state) ": " (or (coloured-why H state x) (said-in H s1) "Reger never does it")))
              (when s2 (str (chord-words (:chord x)) " is " (degree-word (:mode x) what) " of " (key-words (:key x)) " and " (degree-word (:mode q) (:degree q)) " of " (key-words (:key q)) ": "
                            (or (enharmony-why x q) (said-in H s2) "Reger never reads it so")))])))

(defn trace
  "Study 91's trace of a way: an entry for each chord, its alternatives (what else could follow the chords before it and
   still arrive, the most usual first, each with its cost in bits and how many ways it leaves) and what is refused, with
   the rule. places may stop short, or be empty, when nothing passes through everything fixed: what is fixed stays."
  [H W places pins]
  (let [out [] pins (or pins {})
        entry (fn [d opts chosen state]
                (let [pinned (aget pins (dec d)) here {:step "way" :place {:id (str d) :label (str "chord " d)}}
                      claim (fn [o refused]
                              (let [base {:claim :modulation/habit :rule (or (:broken o) :habit/share) :by :engine :at [[:chord d]]
                                          :why (if (== (:broken o) :mould/off) (str "switched off: " (.join (whys H state o) "; ")) (.join (whys H state o) "; "))}
                                    base (if (== (:why base) "") (assoc base :why "The way starts on its tonic") base)]
                                (if refused (assoc base :refused true) (assoc base :cost (:cost o)))))
                      show (fn [o refused]
                             (let [x (nth nodes (:node o)) q (when-not (nil? (:as-node o)) (nth nodes (:as-node o)))]
                               {:id (place-id (:place o)) :label (str (chord-name (:chord x)) " · " (place-id (:place o)))
                                :topos (if q (mould-id (if state (str (:mode x) " " (:degree x)) (str "start " (:mode x))) (str (:mode q) " " (:degree q))) nil)
                                :chord (:chord x) :place (:place o) :end (js/Boolean (:end o)) :futures (:futures o) :claims [(claim o refused)]}))
                      same? (fn [o] (== (place-id (:place o)) chosen))
                      ;; (the last chord may go on or stop: one alternative, its ways added)
                      merged (let [m (js/Map.)] (doseq [o opts] (let [k (place-id (:place o)) had (.get m k)]
                                                                  (.set m k (if had (assoc (if (< (:rest o) (:rest had)) o had) :futures (+ (:futures o) (:futures had)) :end (or (:end o) (:end had))) o))))
                                       (js/Array.from (.values m)))
                      fits (.sort (filterv #(or (same? %) (and (nil? (:broken %)) (> (:futures %) 0))) merged)
                                  (fn [a b] (- (+ (:cost a) (:rest a)) (+ (:cost b) (:rest b)))))
                      fits (vec (sort-by #(if (< (+ (:cost %) (:rest %)) js/Infinity) (+ (:cost %) (:rest %)) 1e9) fits))
                      mine (first (filter same? merged))
                      warning (cond (and mine (:broken mine)) (:why (claim mine true))
                                    (and pinned (nil? mine)) "it cannot follow the chord before"
                                    :else nil)
                      alternatives (mapv #(show % false) fits)
                      alternatives (if (and chosen (nil? mine))
                                     (conj alternatives {:id chosen :label chosen :topos nil :place (read-id chosen) :futures 0
                                                         :claims [{:claim :modulation/fixed :rule :habit/step :by :musician :at [[:chord d]] :cost 0 :why "fixed by hand"}]})
                                     alternatives)]
                  (cond-> (assoc here :chosen (or chosen nil) :by (if pinned :musician :engine)
                                 :why (if mine (.join (or (whys H state mine) []) "; ") "")
                                 :remain (count alternatives) :alternatives alternatives
                                 :refused (mapv #(show % true) (filterv #(and (some? (:broken %)) (not (same? %)) (> (:futures %) 0)) merged)))
                    warning (assoc :warning warning))))]
    (if (seq places)
      (loop [d 1 r 0 i nil fresh true state nil]
        (when (<= d (count places))
          (let [p (nth places (dec d)) opts (if (== d 1) (first-options W true) (options W (dec d) r i fresh true))]
            (.push out (entry d opts (place-id p) state))
            (let [j (node-of (:in p)) q (when (:as p) (node-of (:as p)))]
              (recur (inc d) (if q ((:spent W) r j) r) (or q j) (not q)
                     (if q (state-of q false) (state-of j (== d 1))))))))
      ;; nothing passes through all that is fixed: it stays, the rest is empty
      (let [last-d (reduce max 1 (map #(inc (js/Number %)) (js/Object.keys pins)))]
        (doseq [d (range 1 (inc last-d))]
          (let [pinned (aget pins (dec d))]
            (.push out (cond-> {:step "way" :place {:id (str d) :label (str "chord " d)} :chosen (or pinned nil) :by (if pinned :musician :engine)
                                :why "" :remain (if pinned 1 0) :refused []
                                :alternatives (if pinned [{:id pinned :label pinned :topos nil :place (read-id pinned) :futures 0
                                                           :claims [{:claim :modulation/fixed :rule :habit/step :by :musician :at [[:chord d]] :cost 0 :why "fixed by hand"}]}] [])}
                         pinned (assoc :warning (str "no way passes through everything fixed within " (:M W) " chords and " (:R W) " read again")))))))) 
    out))

(defn heard?
  "Does a way use only steps and rereadings the habits have?"
  [H places]
  (let [C (make-costs H false)]
    (loop [d 0 state nil fresh true]
      (if (>= d (count places))
        true
        (let [p (nth places d) j (node-of (:in p)) q (when (:as p) (node-of (:as p))) here (state-of j (== d 0))]
          (if (or (and state (nil? ((:step C) state (:degree (nth nodes j)) fresh)))
                  (and q (nil? ((:again C) here (state-of q false)))))
            false
            (recur (inc d) (if q (state-of q false) here) (not q))))))))

(defn system
  "The ways from one key to another as a system of Study 91's contract: run gives the trace of the cheapest way. With
   {:enharmonic true}, the ways through an enharmony, and IJzerman's moulds with Reger's."
  [examples from to opts]
  (let [H (habits examples nil)]
    {:id "modulation" :title (str from " to " to) :given {:from from :to to} :moment nil :pins true :topoi (if (:enharmonic opts) (vec (concat (moulds H) (enharmonic-moulds []))) (moulds H))
     :run (fn [o]
            (let [W (world H (merge {:from from :to to} (or opts {}) {:off (:off o) :pins (:pins o)})) b (best W 1 nil)]
              (trace H W (if (seq b) (:places (first b)) []) (:pins o))))}))

;; ───────── Reger's own way ─────────

(defn own-ways
  "Reger's ways between two keys as far apart, in the same modes, moved to start on key from: [{:id :page :places}]. A
   chord struck again is one place, read again if either is."
  [examples from to]
  (let [a (read-name from) b (read-name to)
        ;; (IJzerman's are the same way wherever they sound the same: his keys may be written again)
        far (fn [p q loose] (let [d (- (:tonic q) (:tonic p))] (if loose (mod d 12) d)))
        [lo hi] keys-range]
    (vec (keep (fn [e]
                 (let [x (read-name (:from e)) y (read-name (:to e)) by (- (:tonic a) (:tonic x))]
                   (when (and (== (:mode a) (:mode x)) (== (:mode b) (:mode y)) (== (far a b (:enharmonic e)) (far x y (:enharmonic e))))
                     (let [mv (fn [[k d]] (let [q (read-name k) f0 (+ (:tonic q) by)
                                              f (if (and (:enharmonic e) (not (== k (:from e)))) (+ (:tonic b) (- (:tonic q) (:tonic y))) f0)] (when (and (>= f lo) (<= f hi)) [(:name (t/key_of f (:mode q))) d])))
                           places (reduce (fn [acc c]
                                            (let [p (cond-> {:in (mv (:in c))} (:as c) (assoc :as (mv (:as c)))) q (.at acc -1)]
                                              (if (and q (:in p) (:in q)
                                                       (== (:chord (nth nodes (node-of (or (:as q) (:in q))))) (:chord (nth nodes (node-of (:in p))))))
                                                (do (when (:as p) (aset q "as" (:as p))) acc)
                                                (do (.push acc p) acc))))
                                          [] (:chords e))]
                       (when (every? (fn [p] (and (:in p) (or (not (contains? p :as)) (:as p)))) places)
                         {:id (:id e) :page (:page e) :moved by :places places :note (:note e) :example e})))))
               examples))))
