;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 94 · figured bass: one task, several engines (discussions #731, #353). A melody is given; each
;; engine writes figured basses under it, several, each with its why, in the contract of Study 91 (docs/engines.md):
;; a system per engine, an entry per phrase, its alternatives. Nothing here searches: each engine is used as its own
;; study left it.
;;
;;   bridge        Study 63's bridge as Study 76 tuned it (under.mjs): the commonest ways under each quarter, its
;;                 lattice drawn; bass and chords together, so its figures are its own
;;   partimento    Study 93's skeleton (skeleton.mjs) by its partimento rules (partimento-1, Studies 51–59), note
;;                 against note; the figures, the Rule of the Octave's (rules.mjs octaveDefault): its own as well
;;   counterpoint  Study 93's skeleton by its rules of counterpoint (canon-2, Studies 38–46): a bass with no figures;
;;                 the bridge, given those pitch classes on every quarter, chooses the chords. Its figures are the
;;                 bridge's: the two are not independent
;;   elaboration   Study 89, steps 1 and 2: the cadence chosen first, then the bass inside it from every source it
;;                 has (the bridge, the partimento's schemata, figures of counterpoint, the skeleton): a combination.
;;                 Each phrase is given to it as a passage, not a whole piece (:passage), so it may end open: on a
;;                 half cadence, or in another key
;;
;; Their costs are each engine's own and are not compared: an engine's alternatives are in its order, cheapest first.
;; What is compared is what can be read of any figured bass: whether alto and tenor fit under it obeying its figures
;; (bach-4, Study 89's step 4 style), how it ends, how it moves, how far it is from another's.
;;
;; Compiled by Squint to kairotic/challenge.mjs (tools/compile.mjs). Pitches are MIDI; a phrase {:soprano [midi]
;; :strong [bool]}, a key {:tonic "C" :mode "major"}.

(ns challenge
  (:require ["../../_shared/packages.mjs" :refer [load]]
            ["../../76-continuo/kairotic/under.mjs" :as under]
            ["../../76-continuo/kairotic/continuo.mjs" :as continuo]
            ["../../76-continuo/kairotic/rules.mjs" :as v76]
            ["../../76-continuo/kairotic/realize.mjs" :as real]
            ["../../93-tetrachord/kairotic/skeleton.mjs" :as skel]
            ["../../89-elaboration/kairotic/core.mjs" :as core]
            ["../../89-elaboration/kairotic/plan.mjs" :as plan]
            ["../../89-elaboration/kairotic/bass.mjs" :as bass]
            ["../../89-elaboration/kairotic/voices.mjs" :as voices]
            ["../../89-elaboration/kairotic/schemata.mjs" :as sch]
            ["../../89-elaboration/kairotic/cadence_tables.mjs" :refer [tables]]
            ["../../75-voice/kairotic/edn.mjs" :refer [readEdn readText]]))

(def ^:private packages (js-await (js/Promise.all [(load "rules" "rules.mjs") (load "cac" "partimento.mjs")])))
(def ^:private rules-js (nth packages 0))
(def ^:private partimento-js (nth packages 1))
(def ^:private skeletons (sch/skeletons partimento-js))
;; the continuo's styles (continuo.edn), defined once in the rules' library
(def continuo-styles (readEdn (js-await (readText (js/URL. "../continuo.edn" js/import.meta.url)))))
(doseq [st continuo-styles] (when-not (aget (.-STYLES rules-js) (:style st)) (.defineStyle rules-js st)))

(def ENGINES
  "The engines, in the order the page shows them: id, name, where it comes from, and whose its figures are."
  [{:id "bridge" :name "The bridge" :from "Studies 63 and 76 (under.mjs)" :figures "its own"
    :why "the commonest ways under each quarter, counted from Bach's chorales: bass and chords drawn together"}
   {:id "partimento" :name "Partimento" :from "Study 93's skeleton, partimento-1 (Studies 51–59)" :figures "its own: the Rule of the Octave"
    :why "a bass a partimento player's rules allow under the melody, note against note; each note its Rule of the Octave chord"}
   {:id "counterpoint" :name "Counterpoint" :from "Study 93's skeleton, canon-2 (Studies 38–46)" :figures "the bridge's"
    :why "a bass the rules of two-voice counterpoint allow under the melody, note against note; it has no figures, so the bridge chooses its chords"}
   {:id "elaboration" :name "Elaboration" :from "Study 89, steps 1 and 2" :figures "its sources': the bridge's, or the schemata's through it"
    :why "the cadence chosen first, then the bass inside it, from all of Study 89's sources: a combination of the others"}])

(def how-many "How many figured basses each engine gives a phrase, at most." 6)

(defn key-text "A key as the bridge writes it: \"F# minor\"." [k] (str (:tonic k) " " (:mode k)))

(defn- distinct-by-bass
  "The first line of each bass, in order."
  [ls]
  (let [seen (js/Set.)]
    (filterv (fn [l] (let [k (.join (:bass l) " ")] (when-not (.has seen k) (.add seen k) true))) ls)))

;; ───────── the bridge ─────────

(defn- bridge-of [phrase k allow]
  (under/underBridge (cond-> {:soprano (:soprano phrase) :key k :strong (:strong phrase) :continuo continuo :learn true}
                       allow (assoc :allowAt allow))))

(defn- line-cost [w parts] (reduce (fn [acc [f v]] (+ acc (* (or (aget w f) 0) v))) 0 (js/Object.entries parts)))

(defn- draws
  "Lines the bridge u draws (n, seeded), each bass once at its cheapest: {:bass :figures :chords :keys :cost}."
  [u n seed]
  (if-not (.-possible u)
    []
    (let [r (core/rng seed) w (.-weights u)]
      (->> (range n)
           (keep (fn [_] (when-let [d (.draw u r)]
                           {:bass (vec (.-bass d)) :figures (vec (.-figures d)) :chords (vec (.-chords d))
                            :keys (vec (.-keys d)) :cost (line-cost w (.-parts d))})))
           (sort-by :cost)
           distinct-by-bass))))

(defn bridge-lines [phrase k]
  (mapv #(assoc % :why "the bridge's commonest ways under each quarter (Study 63, tuned in Study 76)")
        (take how-many (draws (bridge-of phrase k nil) 32 94))))

;; ───────── Study 93's skeleton ─────────

(def skeleton-width "How many ways the skeleton keeps a quarter at a time (its beam)." 150)

(defn- distinct-by-bass-midis [ls]
  (let [seen (js/Set.)]
    (filterv (fn [l] (let [k (.join (mapv #(mod % 12) (:midis l)) " ")] (when-not (.has seen k) (.add seen k) true))) ls)))

(defn- skeleton-of
  "The skeleton's cheapest basses by one set of rules (\"partimento\" or \"counterpoint\"), one per line of pitch
   classes: [{:U codes :midis :cost :sets}]."
  [phrase k set-name]
  (let [g (skel/givenOfLine {:key k :midis (:soprano phrase) :strong (:strong phrase)})
        J (skel/judges g {:ends [8 3 5]})
        K (:K g)
        ls (skel/bestLines g J {:width skeleton-width :rules set-name})]
    (->> ls
         (mapv (fn [l] (assoc l :midis (mapv #(skel/midi K %) (:U l)) :g g)))
         (distinct-by-bass-midis)
         (take how-many)
         vec)))

(defn octave-figures
  "The Rule of the Octave's chord over each note of a bass (rules.mjs octaveDefault, four voices): \"5/3\", \"6/3\",
   \"6/5\", \"6/4/3\", \"4/2\"."
  [g codes]
  (let [K (:K g) k (:key g)
        notes (mapv (fn [_] {:key k}) codes)
        drs (mapv (fn [c] {:d (skel/D c) :r (skel/A c)}) codes)]
    (mapv (fn [i] (.octaveDefault rules-js K notes drs i 4)) (range (count codes)))))

(defn partimento-lines [phrase k]
  (mapv (fn [l] {:bass (:midis l) :figures (octave-figures (:g l) (:U l)) :keys (mapv (fn [_] (key-text k)) (:midis l))
                 :cost (:cost l) :sets (:sets l)
                 :why "partimento-1's rules allow it under the melody, note against note (Study 93's skeleton); its chords the Rule of the Octave's"})
        (skeleton-of phrase k "partimento")))

(defn counterpoint-lines [phrase k]
  (vec (keep-indexed
        (fn [j l]
          (let [pcs (mapv #(mod % 12) (:midis l))
                allow (into {} (map-indexed (fn [t pc] [t (fn [st] (== (mod (mod (:b st) 12) 12) pc))]) pcs))
                d (first (draws (bridge-of phrase k allow) 8 (+ 940 j)))]
            (when d
              (assoc d :skeleton (:midis l) :sets (:sets l)
                     :why "canon-2's rules of counterpoint allow it under the melody, note against note (Study 93's skeleton); the bridge chose its chords and registers"))))
        (skeleton-of phrase k "counterpoint"))))

;; ───────── Study 89, steps 1 and 2 ─────────

(def passage
  "What Study 89 is told a phrase is: a passage, not a whole piece. Taken for a whole chorale, a phrase had to close on
   its tonic, and every half cadence was refused (19 phrases of 80, the melodies' 4 and 15 of the held-out chorales',
   had no cadence at all; as passages each has one, and alto and tenor fit under its first bass in all 19). The
   melodies are passages too, so the last of each may end open."
  true)

(defn elaboration-lines [phrase k]
  (let [pr (bass/problem (plan/problem k [phrase] tables))
        _ (aset (:given pr) "partimento" partimento-js)
        _ (aset (:given pr) "skeletons" skeletons)
        _ (aset (:given pr) "passage" passage)
        out (core/solve pr {:weights {} :off []} {})
        e (first (filter #(== (:step %) "bass") (:trace out)))
        cad (first (:cadences (:chosen out)))]
    (if-not e
      []
      (mapv (fn [a] (let [c (:cand a)]
                      {:bass (:bass c) :figures (:figures c) :chords (:chords c) :keys (:keys c) :cost (:cost a)
                       :source (:source c)
                       :why (str "Study 89: the cadence " (:id cad) " chosen first (the phrase a passage, not a whole piece: it may end open); the bass from its source " (:source-name c))}))
            (take how-many (:alternatives e))))))

;; ───────── what any figured bass can be read for ─────────

(def ^:private bach4-figure (assoc voices/engine-figure "6/4/3" "6/4/3" "6/5/3" "6/5" "6" "6/3" "" "5/3" "5" "5/3"))

(defn- figure-of [l t]
  (let [ch (nth (or (:chords l) []) t nil)]
    (or (when ch (:figure ch)) (nth (:figures l) t nil))))

(defn- outer-of
  "bach-4 between the melody and a figured bass (fromOuter), or nil where it cannot read the bass."
  [phrase l]
  (let [units (vec (map-indexed (fn [t m] (let [f (get bach4-figure (figure-of l t))
                                                pcs (when-let [ch (nth (or (:chords l) []) t nil)] (real/pcsOf ch))]
                                            (cond-> {:midi m :units 1 :strong [(boolean (nth (:strong phrase) t false))] :key (nth (:keys l) t)}
                                              f (assoc :fig f)
                                              pcs (assoc :pcs pcs))))
                                (:bass l)))
        sop (mapv (fn [m s] {:midi m :units 1 :strong [(boolean s)]}) (:soprano phrase) (:strong phrase))]
    (try (v76/fromOuter {:bass units :soprano sop :key (last (:keys l)) :figuresWeight 0 :style voices/style})
         (catch :default _ nil))))

(defn voices-fit
  "Do alto and tenor fit between the melody and a figured bass, obeying its figures (bach-4, in Study 89's step 4
   style; where a chord is named, its pitch classes too, as step 4 reads them)? {:fits bool :count n|nil (too many to
   count in time) :why}."
  [phrase l]
  (let [ob (outer-of phrase l)
        n (when ob (.countWithin ob 3000))]
    (cond (nil? ob) {:fits false :why "bach-4 cannot read this bass"}
          (or (nil? n) (> n 0)) {:fits true :count n}
          :else {:fits false :why "no alto and tenor obey its figures"})))

(def ^:private letter-pc {"C" 0 "D" 2 "E" 4 "F" 5 "G" 7 "A" 9 "B" 11})
(defn tonic-pc "A key's tonic as a pitch class." [k]
  (let [t (:tonic k)]
    (mod (reduce (fn [pc ch] (case ch "#" (inc pc) "♯" (inc pc) "b" (dec pc) "♭" (dec pc) pc)) (get letter-pc (subs t 0 1)) (rest t)) 12)))

(defn ends
  "How a bass ends on the key's tonic: :root (the tonic in the bass under a 5/3), :inverted (the tonic chord, its
   bass not the tonic), :elsewhere."
  [l k]
  (let [t (dec (count (:bass l)))
        tonic (tonic-pc k)]
    (cond (and (== (mod (nth (:bass l) t) 12) tonic) (contains? #{"5/3" "" "5" nil} (figure-of l t))) :root
          (== (mod (nth (:bass l) t) 12) tonic) :inverted
          :else :elsewhere)))

(defn moves
  "How a bass moves: {:steps :leaps :held} over its quarters, and its range in semitones."
  [l]
  (let [b (:bass l) ds (mapv (fn [x y] (js/Math.abs (- y x))) b (rest b))]
    {:steps (count (filter #(<= 1 % 2) ds)) :leaps (count (filter #(> % 2) ds)) :held (count (filter zero? ds))
     :range (- (apply max b) (apply min b))}))

(defn apart
  "How far two basses are, quarter by quarter: the share of quarters whose pitch class differs."
  [a b]
  (let [n (min (count (:bass a)) (count (:bass b)))]
    (if (zero? n) 1 (/ (count (filter (fn [t] (not (== (mod (nth (:bass a) t) 12) (mod (nth (:bass b) t) 12)))) (range n))) n))))

(defn inner
  "Alto and tenor under a figured bass that has them (bach-4's engine, nearly its cheapest way, seeded): {:alto [midi]
   :tenor [midi]}, or nil."
  [phrase l]
  (when-let [ob (outer-of phrase l)]
    (try (let [R (.engine ob {:temp 0.05 :r (real/rng (+ 94 (reduce + 0 (:bass l))))})]
           (when R {:alto (mapv #(.midi ob %) (:alto R)) :tenor (mapv #(.midi ob %) (:tenor R))}))
         (catch :default _ nil))))

;; ───────── a bass without voices, redone from where they stop ─────────
;; Where alto and tenor cannot go on under a bass, its beginning is kept up to the quarter where they stop (or the one
;; before), and the rest taken from a bass that worked: another of the phrase's, of any engine, whose notes join it
;; within an octave; failing every one, the bridge draws a new end, the kept quarters held to their bass and root. The
;; original stays; the redone bass is one more, with what it keeps and whence the rest comes.

(defn stop-at
  "The quarter (from 0) where alto and tenor cannot go on under a figured bass, or nil where they can, or it cannot
   be read."
  [phrase l]
  (when-let [ob (outer-of phrase l)]
    (when-let [d (try (.deadEnd ob) (catch :default _ nil))] (.-unit d))))

(defn- padded [v n] (mapv (fn [t] (nth (or v []) t nil)) (range n)))
(defn- spliced
  "l's first quarters up to from (not included), the rest g's."
  [l g from]
  (let [n (count (:bass l)) part (fn [f] (vec (concat (take from (padded (get l f) n)) (drop from (padded (get g f) n)))))]
    {:bass (part :bass) :figures (part :figures) :chords (part :chords) :keys (part :keys)}))

(def redo-tries "How many basses that worked are tried at each place, at most, nearest join first." 12)

(defn- engine-name [id] (:name (first (filter #(== (:id %) id) ENGINES))))

(defn- redone [phrase k l j u from by]
  (let [n (count (:bass l))]
    (assoc by :redone {:of j :stop u :from from :n n :engine (:engine by) :line (:line by)}
           :cost nil
           :why (str "alto and tenor stopped at quarter " (inc u) "; the first " from " of its " n " kept, the rest "
                     (if (:engine by)
                       (str "from " (engine-name (:engine by)) "'s bass " (inc (:line by)) ", under which they fit")
                       "drawn anew by the bridge, the kept quarters held to their bass and its chord's root"))
           :fit (voices-fit phrase by) :ends (ends by k) :moves (moves by))))

(defn- by-splice [phrase l from donors]
  (let [b (:bass l)
        near (->> donors
                  (filter (fn [[_ _ g]] (and (== (count (:bass g)) (count b))
                                             (<= (js/Math.abs (- (nth (:bass g) from) (nth b (dec from)))) 12)
                                             (not= (.join (vec (drop from (:bass g))) " ") (.join (vec (drop from b)) " ")))))
                  (sort-by (fn [[_ _ g]] (js/Math.abs (- (nth (:bass g) from) (nth b (dec from))))))
                  (take redo-tries))]
    (some (fn [[id i g]] (let [x (spliced l g from)] (when (:fits (voices-fit phrase x)) (assoc x :engine id :line i)))) near)))

(defn- by-bridge [phrase k l from]
  (let [allow (into {} (for [t (range from)]
                         (let [b (mod (nth (:bass l) t) 12) root (:root (nth (or (:chords l) []) t nil))]
                           [t (fn [s] (and (== (mod (.-b s) 12) b) (or (nil? root) (= root (.-root s)))))])))
        ds (draws (bridge-of phrase k allow) 16 (+ 94 from))]
    (some (fn [d] (let [x (spliced l d from)]
                    (when (and (not= (.join (:bass x) " ") (.join (:bass l) " ")) (:fits (voices-fit phrase x))) x)))
          ds)))

(defn redo
  "Engine id's basses under a phrase that alto and tenor cannot fill, each redone from the quarter where they stop
   (or the one before): [line …], each with :redone {:of j :stop :from :n :engine :line} (:engine nil where the
   bridge drew the end), its why, :fit, :ends and :moves. all: every engine's lines, {engine id [line …]}, those
   that fit giving their ends. A bass that stops on its first quarter keeps nothing, and is not redone here."
  [phrase k id all]
  (let [donors (vec (for [[e ls] (js/Object.entries all) [i g] (map-indexed vector ls)
                          :when (and (:fits (:fit g)) (not (:redone g)))] [e i g]))]
    (vec (keep (fn [[j l]]
                 (when (and (not (:redone l)) (not (:fits (:fit l))))
                   (when-let [u (stop-at phrase l)]
                     (some (fn [from] (when (pos? from)
                                        (when-let [x (or (by-splice phrase l from donors) (by-bridge phrase k l from))]
                                          (redone phrase k l j u from x))))
                           (distinct [u (dec u)])))))
               (map-indexed vector (get all id))))))

;; ───────── the continuo: the figured bass filled for a free melody ─────────

(defn- plain-figure "A figure as the rules' tables know it: its accidentals left to the chord's pitch classes." [f]
  (let [f (.replace (str (or f "5/3")) (js/RegExp. "[♯♭♮#]" "g") "")] (if (= f "") "5/3" f)))

(defn- continuo-notes [phrase l]
  (vec (map-indexed (fn [t m] (let [ch (nth (or (:chords l) []) t nil)]
                                (cond-> {:midi m :units 1 :fig (plain-figure (nth (:figures l) t nil)) :strong [(boolean (nth (:strong phrase) t false))]}
                                  (nth (or (:keys l) []) t nil) (assoc :key (nth (:keys l) t))
                                  ch (assoc :pcs (real/pcsOf ch)))))
                    (:bass l))))

(def ^:private pc-names ["C" "C♯" "D" "E♭" "E" "F" "F♯" "G" "A♭" "A" "B♭" "B"])
(defn- local-key "A quarter's key as {:tonic :mode}, from the line's keys (\"G major\") or the phrase's." [l k t]
  (if-let [s (nth (or (:keys l) []) t nil)]
    (let [[tonic mode] (.split s " ")] {:tonic tonic :mode (or mode "major")})
    k))

(defn melody-warnings
  "What a free melody does against a filled figured bass (the voices under it, the bass the lowest), quarter by
   quarter: [{:t :rule :why}]. Warnings, not refusals: the musician decides."
  [phrase l k under]
  (let [sop (:soprano phrase) n (count sop) vs (conj (vec under) (:bass l))
        pc #(mod % 12)
        motion (fn [a b t] (and (pos? t) (not (== (nth a (dec t)) (nth a t))) (not (== (nth b (dec t)) (nth b t)))))
        interval (fn [a b t] (mod (- (nth a t) (nth b t)) 12))]
    (vec
     (for [t (range n) :let [m (nth sop t) lt (mod (+ (tonic-pc (local-key l k t)) 11) 12)
                             chord (set (map #(pc (nth % t)) vs))]
           w (concat
              (when (and (== (pc m) lt) (some #(== (pc (nth % t)) lt) vs))
                [{:rule "leading-tone-doubled" :why (str "the melody's leading tone (" (nth pc-names lt) ") doubled below it")}])
              (for [[j v] (map-indexed vector vs)
                    :when (and (motion sop v t) (contains? #{0 7} (interval sop v t)) (== (interval sop v t) (interval sop v (dec t))))]
                {:rule "parallels" :why (str (if (zero? (interval sop v t)) "octaves" "fifths") " in a row between the melody and the "
                                             (if (== j (dec (count vs))) "bass" (nth ["right hand's upper voice" "right hand's lower voice" "third voice"] j)))})
              (when-not (contains? chord (pc m))
                [{:rule "outside-chord" :why (str "the melody's " (nth pc-names (pc m)) " is not in the chord"
                                                  (if (nth (:strong phrase) t false) ", on a strong beat" ": a passing or neighbour note"))}])
              (when (some #(> (nth % t) m) under)
                [{:rule "above-melody" :why "the right hand goes above the melody"}]))]
       (assoc w :t t)))))

(defn continuo-of
  "A figured bass realized as a continuo player's right hand would (continuo-3, continuo.edn: two voices over the
   bass, cac partimento's engine), kept under the melody's lowest note where it can, the melody free above it: {:upper [[midi] [midi]] (upper voice, lower) :warnings
   [{:t :rule :why}]} — where the strict style objects, and what the melody does against it — or {:why} where there is
   none."
  [phrase l k]
  (try
    (let [notes (continuo-notes phrase l) key (or (last (:keys l)) (key-text k))
          ob0 (.fromNotes rules-js {:notes notes :key key :voices 3 :style "continuo-3"})
          ;; the right hand under the melody: its highest degree a step below the melody's lowest note, or, where no
          ;; continuo fits there, a little higher each time (its crossings said as warnings), else as high as the style lets it
          low (js/Math.floor (/ (.code ob0 (apply min (:soprano phrase))) 3))
          r (real/rng (+ 94 (reduce + 0 (:bass l))))
          [ob R] (or (some (fn [hi]
                             (let [style (str "continuo-3/under-" hi)
                                   _ (when-not (aget (.-STYLES rules-js) style)
                                       (.defineStyle rules-js {:style style :version "0.1.0" :extends "continuo-3"
                                                               :voice {:extends "partimento-1"
                                                                       :rules (conj (vec (:rules (:voice (second continuo-styles)))) ["range" {:lo 4 :hi hi}])}}))
                                   o (.fromNotes rules-js {:notes notes :key key :voices 3 :style style})
                                   x (.engine o {:temp 0.05 :r r})]
                               (when x [o x])))
                           [(dec low) (inc low) (+ low 3)])
                     [ob0 (.engine ob0 {:temp 0.05 :r r})])]
      (if-not R
        {:why "no continuo over this bass"}
        (let [upper [(mapv #(.midi ob %) (.-top R)) (mapv #(.midi ob %) (.-middle R))]
              strict (try (.judge (.fromNotes rules-js {:notes notes :key key :voices 3 :style "continuo-strict"}) R) (catch :default _ nil))
              unit (when strict (some-> (.exec (js/RegExp. "^unit (\\d+)") strict) (aget 1) js/Number))]
          {:upper upper
           :warnings (vec (concat (when strict [{:t (if unit (dec unit) 0) :rule "continuo-strict" :why (str "by the rules of dissonance: " (.replace strict (js/RegExp. "^unit \\d+: ") ""))}])
                                  (melody-warnings phrase l k upper)))})))
    (catch :default e {:why (str "no continuo: " (.-message e))})))

;; ───────── the task: a phrase, every engine ─────────

(def ^:private writers {"bridge" bridge-lines "partimento" partimento-lines "counterpoint" counterpoint-lines "elaboration" elaboration-lines})

(defn write
  "Every engine's figured basses under a phrase in key k: {engine id {:lines [line …] :ms n}}; each line {:bass
   :figures :keys :cost :why …} and :fit (voices-fit), :ends, :moves."
  [phrase k opts]
  (let [only (or (:engines opts) (mapv :id ENGINES))]
    (into {} (for [id only]
               (let [t0 (js/performance.now)
                     ls (try ((get writers id) phrase k) (catch :default e (js/console.warn id (.-message e)) []))
                     ls (mapv (fn [l] (assoc l :fit (voices-fit phrase l) :ends (ends l k) :moves (moves l))) ls)]
                 [id {:lines ls :ms (- (js/performance.now) t0)}])))))

;; ───────── as Study 91's contract: a system per engine ─────────

(defn entry
  "One phrase's decision as an engine writes it (the contract's entry): its figured basses as alternatives, cheapest
   first in its own order, each with its why; the first chosen by the engine."
  [id i phrase k lines]
  {:step "figured-bass" :place {:id (str "phrase " (inc i)) :label (str "phrase " (inc i))}
   :chosen (when (seq lines) "0") :by "engine" :remain (count lines)
   :why (:why (first (filter #(== (:id %) id) ENGINES)))
   :alternatives (vec (map-indexed (fn [j l] {:id (str j) :label (.join (:figures l) " ")
                                              :claims [{:claim (str "a bass of " id) :rule (str "engine/" id) :by id :at (str "phrase " (inc i))
                                                        :why (:why l) :cost (:cost l)}]
                                              :cost (:cost l)})
                                   lines))
   :refused []})

(defn system
  "An engine as a system of Study 91's contract over a melody ({:key :phrases})."
  [id melody]
  {:id (str "figured-bass/" id) :title (:name (first (filter #(== (:id %) id) ENGINES)))
   :given (str (count (:phrases melody)) " phrases in " (key-text (:key melody))) :moment "written" :topoi []
   :run (fn [_] (vec (map-indexed (fn [i p] (entry id i p (:key melody) (:lines (get (write p (:key melody) {:engines [id]}) id))))
                                   (:phrases melody))))})
