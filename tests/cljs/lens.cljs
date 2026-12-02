;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · tests · optics and lenses (kairotic.optics, kairotic.lens; discussion #380): paths into a tree that read
;; and change a part of it, and the open and closed scores of one tree
(ns kairotic.test.lens
  (:require [clojure.string :as str]
            [kairotic.optics :as o]
            [kairotic.mei :as mei]
            [kairotic.lens :as lens]
            [kairotic.mt :as mt]
            [kairotic.test :as t]))

(def chorale
  [:par {}
   [:voice {:name "bass"} [:measure {:meter [4 4]} [:note {:pitch "c3" :dur 2}] [:note {:pitch "g2" :dur 2}]]]
   [:voice {:name "soprano"} [:measure {:meter [4 4]} [:note {:pitch "e5" :dur 2 :id :s1}] [:note {:pitch "d5" :dur 2}]]]
   [:voice {:name "tenor"} [:measure {:meter [4 4]} [:note {:pitch "g3" :dur 2}] [:note {:pitch "b3" :dur 2}]]]
   [:voice {:name "alto"} [:measure {:meter [4 4]} [:note {:pitch "c5" :dur 2}] [:note {:pitch "b4" :dur 2}]]]])

(def two-bars
  [:voice {:name "v"}
   [:measure {:meter [2 4]} [:note {:pitch "c4"}] [:note {:pitch "d4"}]]
   [:measure {:meter [2 4]} [:note {:pitch "e4"}] [:note {:pitch "f4"}]]
   [:measure {:meter [2 4]} [:note {:pitch "g4"}] [:note {:pitch "a4"}]]])

(defn pitches [t path] (mapv (fn [n] (:pitch (mt/attrs n))) (o/view t path)))

(t/run! "optics: paths into a tree"
  (fn []
    (t/eq "the voices, by name and by index" [(mt/attrs (o/view1 chorale [[:voice "alto"]])) (mt/attrs (o/view1 chorale [[:voice 1]]))]
          [{:name "alto"} {:name "soprano"}])
    (t/eq "the notes of a voice" (pitches chorale [[:voice "tenor"] :notes]) ["g3" "b3"])
    (t/eq "measures 2 to 3, their notes" (pitches two-bars [[:measures 2 3] :notes]) ["e4" "f4" "g4" "a4"])
    (t/eq "a node by its :id" (pitches chorale [[:id :s1]]) ["e5"])
    (t/eq "a predicate as a step: the notes held two beats in the bass"
          (count (o/view chorale [[:voice "bass"] :notes (fn [n] (= 2 (:dur (mt/attrs n))))])) 2)
    (let [t2 (o/over two-bars [[:measures 2 2]] (fn [m] (mt/transpose 2 m)))]
      (t/eq "over: an operation of mt on measure 2 only" (pitches t2 [:notes]) ["c4" "d4" "f#4" "g4" "g4" "a4"]))
    (t/eq "over-attrs: an attribute on every voice"
          (mapv (comp :clef mt/attrs) (o/view (o/over-attrs chorale [:voices] assoc :clef "G") [:voices])) ["G" "G" "G" "G"])
    (let [x [:note {:pitch "f5" :dur 2}] p [[:voice "soprano"] [:measures 1] [:nth 1]]]
      (t/eq "the laws: what is put is what is read" (o/view (o/put chorale p x) p) [x])
      (t/eq "... and putting back what is read changes nothing" (o/put chorale p (o/view1 chorale p)) chorale))
    (t/eq "a tree without voices is one voice, itself" (o/paths [:seq [:note {:pitch "c4"}]] [:voices]) [[]])))

(t/run! "lenses: open and closed scores"
  (fn []
    (let [{:keys [voices staves]} (lens/layout chorale)]
      (t/eq "open score (the default): the voices from the highest to the lowest" (mapv :voice voices) ["soprano" "alto" "tenor" "bass"])
      (t/eq "... each on its staff, its clef by its range (the tenor in the treble clef an octave down)"
            (mapv (juxt :name :clef) staves) [["soprano" "G"] ["alto" "G"] ["tenor" "G8"] ["bass" "F"]]))
    (t/eq "{:order :tree} keeps the tree's order" (mapv :voice (:voices (lens/layout chorale [:open {:order :tree}]))) ["bass" "soprano" "tenor" "alto"])
    (t/eq "closed score: SA on a treble staff, TB on a bass staff"
          (mapv (juxt :name :clef :voices) (:staves (lens/layout chorale :closed))) [["S A" "G" ["soprano" "alto"]] ["T B" "F" ["tenor" "bass"]]])
    (t/eq "... {:upper 1}: only the soprano above" (mapv :voices (:staves (lens/layout chorale [:closed {:upper 1}]))) [["soprano"] ["alto" "tenor" "bass"]])
    (let [w (lens/through chorale :closed)]
      (t/eq "through: the tree as the lens writes it, voices in order with their staff and clef"
            (mapv (fn [v] (select-keys (mt/attrs v) [:name :staff :clef])) (o/view w [:voices]))
            [{:name "soprano" :staff "S A" :clef "G"} {:name "alto" :staff "S A" :clef "G"} {:name "tenor" :staff "T B" :clef "F"} {:name "bass" :staff "T B" :clef "F"}])
      (t/eq "... the music unchanged" (set (map (fn [v] (pitches v [:notes])) (o/view w [:voices]))) (set (map (fn [v] (pitches v [:notes])) (o/view chorale [:voices]))))
      (t/is "... and its MEI two staves" (= 2 (count (re-seq #"<staffDef " (:mei (mt/->mei w "l-")))))))
    (let [hinted (o/over-attrs chorale [[:voice "tenor"]] assoc :clef "F")]
      (t/eq "an older layout on a voice (cac partimento's :clef) is a hint the open lens keeps"
            (:clef (first (filter #(= "tenor" (:voice %)) (:voices (lens/layout hinted))))) "F"))
    (t/eq "a melody without voices is left as it is" (lens/through "c4 e4 g4" :closed) "c4 e4 g4")
    (t/eq "clefs by range: a soprano, a tenor, a bass" (mapv lens/clef-by-range [[72 74 76] [55 57 59 62] [40 43 48]]) ["G" "G8" "F"])
    (t/is "an unknown lens says which there are" (try (lens/spec :partitura) false (catch :default e (boolean (re-find #":closed" (.-message e))))))))

(def invention
  ;; the right hand runs down into the left hand's register for a beat; the left hand climbs for one note only
  [:par
   [:voice {:name "right"}
    [:measure {:meter [4 4]}
     [:note {:pitch "e5" :dur 0.5}] [:note {:pitch "d5" :dur 0.5}]
     [:note {:pitch "a3" :dur 0.5 :id :x1}] [:note {:pitch "f3" :dur 0.5 :id :x2}]
     [:note {:pitch "c5" :dur 0.5}] [:note {:pitch "a3" :dur 0.5 :id :lone}] [:note {:pitch "b4" :dur 1}]]]
   [:voice {:name "left"}
    [:measure {:meter [4 4]}
     [:note {:pitch "c3" :dur 1}] [:note {:pitch "e3" :dur 1}] [:note {:pitch "g3" :dur 1}] [:note {:pitch "c3" :dur 1}]]]])

(t/run! "lenses: the grand staff, crossing staves"
  (fn []
    (let [w (lens/through invention :grand)
          crossed (fn [w] (vec (for [n (o/view w [:notes]) :when (:cross (mt/attrs n))] [(:id (mt/attrs n)) (:cross (mt/attrs n))])))
          mei (:mei (mt/->mei w "g-"))]
      (t/eq "the upper voice crosses to the lower staff for the beat it spends there, a whole beat; a lone low note does not"
            (crossed w) [[:x1 "lower"] [:x2 "lower"]])
      (t/eq "... the voices at home on their staves, unnamed" (mapv (fn [v] (select-keys (mt/attrs v) [:staff :clef :staff-label])) (o/view w [:voices]))
            [{:staff "upper" :clef "G" :staff-label false} {:staff "lower" :clef "F" :staff-label false}])
      (t/is "... in the MEI: a brace, no labels, the crossing notes on staff 2 inside staff 1's layer"
            (and (re-find #"<staffGrp symbol=\"brace\"" mei) (not (re-find #"label=" mei))
                 (= 2 (count (re-seq #"<note [^>]*staff=\"2\"" mei)))
                 (re-find #"<staff n=\"1\"><layer n=\"1\">(?:(?!</layer>).)*staff=\"2\"" mei)))
      (t/eq "... {:ledgers 4}: only notes further away cross" (crossed (lens/through invention [:grand {:ledgers 4}])) [])
      (t/eq "... the tree itself has no :cross" (crossed invention) []))))

(t/run! "lenses: the MEI written through a lens"
  (fn []
    (let [plain (mei/<-mei (mei/->mei chorale))]
      (doseq [l [:closed :grand [:open {:order :tree}]]]
        (let [m (mei/->mei chorale l)]
          (t/eq (str "through " (pr-str l) ": read back, the same tree as without a lens") (mei/<-mei m) plain)))
      (let [m (mei/->mei chorale :closed)]
        (t/eq "... its notation the lens's: two staves, SA and TB" (mapv second (re-seq #"<staffDef[^>]*label=\"([^\"]*)\"" m)) ["S A" "T B"])
        (t/is "... and its EDN names the lens" (re-find #":lens \{:spec \[:closed \{\}\]" m))))
    (let [m (mei/->mei invention :grand)]
      (t/is "the grand staff: the crossing notes on the other staff in the MEI" (= 2 (count (re-seq #"<note [^>]*staff=\"2\"" m))))
      (t/eq "... read back without :cross, as the tree is" (o/view (mei/<-mei m) [[:id :x1]]) (o/view (mei/<-mei (mei/->mei invention)) [[:id :x1]])))))

(def climbing
  ;; the left hand climbs into the treble for two whole measures (a clef change), and for one beat later (a crossing)
  [:par
   [:voice {:name "right"}
    [:measure {:meter [2 4]} [:note {:pitch "g5" :dur 2}]]
    [:measure {:meter [2 4]} [:note {:pitch "a5" :dur 2}]]
    [:measure {:meter [2 4]} [:note {:pitch "b5" :dur 2}]]
    [:measure {:meter [2 4]} [:note {:pitch "c6" :dur 2}]]]
   [:voice {:name "left"}
    [:measure {:meter [2 4]} [:note {:pitch "c3" :dur 1}] [:note {:pitch "e3" :dur 1}]]
    [:measure {:meter [2 4]} [:note {:pitch "c5" :dur 1 :id :h1}] [:note {:pitch "e5" :dur 1}]]
    [:measure {:meter [2 4]} [:note {:pitch "d5" :dur 1}] [:note {:pitch "f5" :dur 1}]]
    [:measure {:meter [2 4]} [:note {:pitch "c5" :dur 1 :id :h2}] [:note {:pitch "c3" :dur 1}]]]])

(t/run! "lenses: the grand staff, clef changes and chords"
  (fn []
    (let [w (lens/through climbing :grand)
          left (o/view1 w [[:voice "left"]])
          mei (:mei (mt/->mei w "c-"))]
      (t/eq "two measures in the treble's register: the lower staff's clef changes there"
            (mapv (comp :clef mt/attrs) (o/view left [:measures])) [nil "G" "G" nil])
      (t/eq "... its notes there do not cross; a beat up there later crosses" 
            (vec (keep (fn [n] (when (:cross (mt/attrs n)) (:id (mt/attrs n)))) (o/view left [:notes]))) [:h2])
      (t/eq "... in the MEI: the treble clef at the start of measure 2 on staff 2, the bass clef back in measure 4"
            (vec (for [[_ n c] (re-seq #"<measure n=\"(\d)\">(?:(?!</measure>).)*?<staff n=\"2\"><layer n=\"1\"><clef shape=\"([GF])\"" mei)] [n c]))
            [["2" "G"] ["4" "F"]])
      (t/eq "... {:long 3}: two measures are not long enough, they cross"
            (count (filter (comp :cross mt/attrs) (o/view (lens/through climbing [:grand {:long 3}]) [[:voice "left"] :notes]))) 5))
    (let [w (lens/through chorale [:closed {:upper 3}])
          upper (o/view w [[:voice "soprano"] :measures 0])
          ms (o/view w [:voices :measures])]
      (t/eq "three voices on a staff moving together: one layer of chords (the highest voice's), the others silent there"
            [(mapv (fn [c] [(mt/tag c) (count (mt/kids c))]) (mt/kids (first ms))) (mapv (comp count mt/kids) ms)]
            [[[:chord 3] [:chord 3]] [2 0 0 2]])
      (t/eq "... {:merge false}: each in its own layer" (mapv (comp count mt/kids) (o/view (lens/through chorale [:closed {:upper 3 :merge false}]) [:voices :measures])) [2 2 2 2])
      (t/eq "... and the MEI read back is the tree all the same" (mei/<-mei (mei/->mei chorale [:closed {:upper 3}])) (mei/<-mei (mei/->mei chorale))))))

(t/run! "lenses: hand corrections, and a lens fixed as an edition"
  (fn []
    (let [crossed (fn [w] (vec (for [n (o/view w [:notes]) :when (:cross (mt/attrs n))] [(:id (mt/attrs n)) (:cross (mt/attrs n))])))]
      (t/eq "{:at {id staff}}: a note put on a staff by hand, another sent back home"
            (crossed (lens/through invention [:grand {:at {:lone "lower" :x1 "upper"}}])) [[:x2 "lower"] [:lone "lower"]])
      (let [t (mei/ensure-ids invention)
            [k m :as fixed] (lens/fix t :grand 7)
            ;; edited after fixing: x1 up a third (still on its staff), the last note a new low one
            t2 (-> t
                   (o/over-attrs [[:id :x1]] assoc :pitch "c4")
                   (o/over [[:voice "right"] :measures] (fn [mm] (mt/with-kids mm (conj (vec (butlast (mt/kids mm))) [:note {:pitch "e3" :dur 1 :id "new"}])))))]
        (t/eq "fix: every note's staff, by :id, with the step it was fixed at"
              [k (:fixed m) (count (:at m)) (get (:at m) :x1) (get (:at m) :lone)] [:grand {:step 7} 11 "lower" "upper"])
        (t/eq "... edited, the notes it fixed keep their place (x1, a third up, still below); a note added later on its own is placed live"
              (crossed (lens/through t2 fixed)) [[:x1 "lower"] [:x2 "lower"] ["new" "lower"]])
        (t/eq "... and it says which notes it did not fix" (lens/unfixed t2 fixed) ["new"])))
    (let [t (mei/ensure-ids climbing)
          fixed (lens/fix t :grand 3)
          ;; measure 3 of the left hand back down: the live lens would change the clef for one measure only, not at all
          t2 (o/over t [[:voice "left"] [:measures 3] :notes] (fn [n] (mt/transpose -24 n)))]
      (t/eq "a fixed lens keeps its clef changes" (:clefs (second fixed)) {"lower" {1 "G" 2 "G"}})
      (t/eq "... and writes them though the tree changed" (mapv (comp :clef mt/attrs) (o/view (lens/through t2 fixed) [[:voice "left"] :measures])) [nil "G" "G" nil])
      (t/eq "... where the live lens would not" (mapv (comp :clef mt/attrs) (o/view (lens/through t2 :grand) [[:voice "left"] :measures])) [nil nil nil nil]))))

(defn strip-ext "A MEI as if made elsewhere: without Kairotic's EDN." [m] (str/replace m #"<extMeta[\s\S]*?</extMeta>" ""))

(t/run! "lenses: what a fixed lens does with edits, and a MEI's layout as a fixed lens"
  (fn []
    (let [crossed (fn [w] (vec (for [n (o/view w [:notes]) :when (:cross (mt/attrs n))] [(:id (mt/attrs n)) (:cross (mt/attrs n))])))
          t (mei/ensure-ids invention)
          fixed (lens/fix t :grand 7)
          ;; beat 3 of the right hand gets a new low note between its two fixed ones (c5 and the lone a3, both above)
          t2 (o/over t [[:voice "right"] :measures] (fn [mm] (mt/with-kids mm (let [ks (vec (mt/kids mm))]
                                                                                (vec (concat (subvec ks 0 4) [[:note {:pitch "c5" :dur 0.25 :id "c5"}] [:note {:pitch "b3" :dur 0.25 :id "nb"}]] (subvec ks 5)))))))
          t2 (o/over-attrs t2 [[:id "c5"]] dissoc :id)
          out (o/over-attrs t [[:id :x1]] assoc :pitch "a4")]
      (t/eq "a note added among fixed ones goes where they went (b3, alone it would cross, stays above with them)"
            (filterv (fn [[id]] (= "nb" id)) (crossed (lens/through t2 fixed))) [])
      (t/eq "... edited out of its staff's range (x1, fixed below, now a4): to review" (lens/review out fixed) [:x1])
      (t/eq "... and placed as the live lens would, not by its fixed neighbours" (filterv (fn [[id]] (= :x1 id)) (crossed (lens/through out fixed))) []))
    (let [[t sp] (mei/<-mei+lens (mei/->mei invention [:grand {:ledgers 3}]))]
      (t/eq "a MEI written through a lens gives the lens back" [sp (= t (mei/<-mei (mei/->mei invention)))] [[:grand {:ledgers 3}] true]))
    (let [m (strip-ext (mei/->mei invention :grand))
          [t [k p]] (mei/<-mei+lens m)
          w (lens/through t [k p])]
      (t/eq "a MEI made elsewhere in a brace: the grand staff, fixed as it came, every note by its xml:id"
            [k (:fixed p) (count (:at p)) (every? (fn [n] (some? (:id (mt/attrs n)))) (o/view t [:notes]))] [:grand {:from "mei"} 11 true])
      (t/eq "... its cross-staff notes where they were" (count (re-seq #"<note [^>]*staff=\"2\"" (:mei (mt/->mei w "x-")))) 2)
      (t/eq "... and nothing to fix or review" [(lens/unfixed t [k p]) (lens/review t [k p])] [[] []]))
    (let [[t [k p]] (mei/<-mei+lens (strip-ext (mei/->mei climbing :grand)))]
      (t/eq "... its clef changes kept" (:clefs p) {"lower" {1 "G" 2 "G"}})
      (t/eq "... and written again" (mapv (comp :clef mt/attrs) (o/view (lens/through t [k p]) [[:voice 1] :measures])) [nil "G" "G" nil]))
    (t/eq "a MEI on one staff: the open score" (second (mei/<-mei+lens (strip-ext (mei/->mei [:voice "c4 d4"])))) nil)))

(def wide
  ;; the right hand at home in the treble, up into the eighth octave in measure 3; the left hand down to C1
  [:par
   [:voice {:name "right"}
    [:measure {:meter [4 4]} "c5/1 e5 g5 c5"] [:measure {:meter [4 4]} "c5/1 e5 g5 c5"] [:measure {:meter [4 4]} "c6/1 g6 c7 g6"]]
   [:voice {:name "left"}
    [:measure {:meter [4 4]} "c3/1 e3 g3 c3"] [:measure {:meter [4 4]} "c3/1 e3 g3 c3"] [:measure {:meter [4 4]} "c1/1 g1 c2 g1"]]])

(t/run! "lenses: ottava staves for a very wide range"
  (fn []
    (let [w (lens/through wide :ottava)
          staves (fn [w] (mapv (fn [v] (let [a (mt/attrs v)] [(or (:staff a) (:name a)) (:clef a) (boolean (:silent a))])) (o/view w :voices)))
          crossed (fn [w] (frequencies (keep (comp :cross mt/attrs) (o/view w [:notes]))))
          mei (:mei (mt/->mei w "o-"))]
      (t/eq "four staves from the top: 8va (silent, for the high notes), treble, bass, 8vb (silent)"
            (staves w) [["8va" "G8va" true] ["upper" "G" false] ["lower" "F" false] ["8vb" "F8vb" true]])
      (t/eq "... the third measure's notes drawn on the ottava staves" (crossed w) {"8va" 4 "8vb" 4})
      (t/is "... in the MEI: four staves in a brace, the ottava clefs, space where they are empty"
            (and (= 4 (count (re-seq #"<staffDef " mei))) (re-find #"symbol=\"brace\"" mei)
                 (re-find #"clef.shape=\"G\" clef.line=\"2\" clef.dis=\"8\" clef.dis.place=\"above\"" mei)
                 (re-find #"clef.shape=\"F\" clef.line=\"4\" clef.dis=\"8\" clef.dis.place=\"below\"" mei)
                 (re-find #"<mSpace " mei)))
      (t/eq "... only the staves used: without the low notes, no 8vb"
            (mapv first (staves (lens/through (o/put wide [[:voice "left"] [:measures 3]] [:measure {:meter [4 4]} "c3/4"]) :ottava))) ["8va" "upper" "lower"])
      (t/eq "... and the MEI through it reads back as the tree (kept whole)" (mei/<-mei (mei/->mei wide :ottava)) wide)
      (t/eq "clefs named for the ottavas" (mapv mt/clef-parse ["G8" "G8va" "G15ma" "F8vb" "F"]) [["G" 2 "8" "below"] ["G" 2 "8" "above"] ["G" 2 "15" "above"] ["F" 4 "8" "below"] ["F" 4 nil nil]]))))
