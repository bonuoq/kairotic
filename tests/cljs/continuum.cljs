;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · tests · a tree drawn as a continuum (kairotic.continuum, Study 52, discussion #217) and its takes
(ns kairotic.test.continuum
  (:require [clojure.string :as str]
            [kairotic.continuum :as ct]
            [kairotic.mei :as mei]
            [kairotic.mt :as mt]
            [kairotic.test :as t]))

(def tree
  [:voice {:key "D" :tempo 60}
   [:measure {:meter [4 4]}
    [:note {:pitch "d4" :dur 1 :id "n0" :tstamp.real 0.05 :dur.real 0.9}]
    [:note {:pitch "f#4" :dur 1 :id "n1" :tstamp.real 1.1 :dur.real 0.8}]
    [:note {:pitch "a4" :dur 2 :id "n2" :tie true :tstamp.real 2.0 :dur.real 3.2}]]
   [:measure {:meter [4 4]}
    [:note {:pitch "a4" :dur 1}]
    [:rest {:dur 1}]
    [:note {:pitch "c4" :dur 2 :id "n3"}]]])

(t/run! "continuum"
  (fn []
    (t/eq "a preset as samples over the piece" (mapv count (vals (ct/preset-res :dissolve))) [ct/N ct/N ct/N])
    (t/eq "… written is 1 throughout, graphic 0" [(set (:time (ct/preset-res :written))) (set (:pitch (ct/preset-res :graphic)))] [#{1} #{0}])
    (t/is "… an unknown one is nil" (nil? (ct/preset-res :nope)))
    (t/eq "a curve at u: interpolated, clamped, a number is itself" [(ct/at [0 1] 0.25) (ct/at [0 1] 2) (ct/at 0.3 0.9)] [0.25 1 0.3])
    (t/eq "note values: a dotted quarter, a half, a sixteenth, a length that is none"
          (mapv (juxt :base :dots :filled :flags :exact) (map ct/note-value [1.5 2 0.25 0.7]))
          [[1 1 true 0 true] [2 0 false 0 true] [0.25 0 true 2 true] [0.5 0 true 1 false]])
    (let [evs (ct/events tree)]
      (t/eq "events: a tied note is one sound, a rest none" (mapv (juxt :id :name :wbeats) evs) [["n0" "d4" 1] ["n1" "f#4" 1] ["n2" "a4" 3] ["n3" "c4" 2]])
      (t/eq "… where they really sounded, or as written" (mapv (juxt :t :ws) evs) [[0.05 0] [1.1 1] [2 2] [6 6]])
      (let [w (ct/project evs (ct/preset-res :written) {:key 2 :bars (ct/bar-starts tree)})
            g (ct/project evs (ct/preset-res :graphic) {:key 2 :bars (ct/bar-starts tree)})]
        (t/eq "written: each note at its beat, as heads with stems" (mapv (juxt :x :head :stem) (take 2 (:notes w))) [[0 1 1] [1 1 1]])
        (t/eq "graphic: at its real time, as a stroke" (mapv (juxt :x :stroke :head) (take 2 (:notes g))) [[0.05 1 0] [1.1 1 0]])
        (t/eq "F# in D major needs no accidental, C does (♮)" (mapv :acc (:notes w)) [nil nil nil "♮"])
        (t/eq "a bar line where the second measure starts" (mapv :x (:bars w)) [4]))
      (let [tk {:id "t1" :name "slow" :when {"n0" [0.2 1.2] "n2" [2.8 3]}}
            t2 (mei/add-take tree tk)]
        (t/eq "with a take: where it played each note, the notes it did not play left out" (mapv (juxt :id :t :dur) (ct/events t2 "t1"))
              [["n0" 0.2 1.2] ["n2" 2.8 3]])
        (t/eq "a take that kept how loud each note sounded (:profile, discussion #308) gives the strokes their weight"
              (mapv :amp (ct/events (mei/add-take tree (assoc tk :profile {"n0" {:rms 0.2} "n2" {:rms 0.4}})) "t1")) [0.5 1])
        (let [s (ct/svg (mt/update-attrs t2 assoc :continuum {:res (ct/preset-res :graphic) :take "t1"}) 600 200)]
          (t/is "the drawing shows the take the tree asks for" (= 2 (count (re-seq #"class=\"ct-stroke\"" s)))))))
    (let [s (ct/svg tree 600 200)]
      (t/is "drawn written: heads with their names, stems, the staff" (and (re-find #"class=\"ct-head\" data-id=\"n1\"" s) (re-find #"<title>f#4 · n1</title>" s)
                                                                       (re-find #"ct-stem" s) (re-find #"ct-staff" s)))
      (t/is "… no strokes" (not (re-find #"ct-stroke" s))))
    (let [s (ct/svg tree 600 200 {:res (ct/preset-res :dissolve)})]
      (t/is "dissolving: heads at the start, strokes at the end" (and (re-find #"ct-head" s) (re-find #"ct-stroke" s))))
    (let [c {:res (ct/preset-res :crystallize)}
          t3 (mt/update-attrs tree assoc :continuum c)]
      (t/is "the continuum is kept in the tree's MEI and read back" (= c (:continuum (mt/attrs (mei/<-mei (mei/->mei t3)))))))
    ;; every voice, on the staves of a lens (#650, #380)
    (let [ch [:par [:voice {:name "s"} [:measure {:meter [4 4]} "g4/1 a4 b4 c5"]]
                   [:voice {:name "a"} [:measure "e4/1 f4 g4 g4"]]
                   [:voice {:name "b"} [:measure "c3/2 g2"]]]]
      (t/eq "the staves of a tree of three voices: one a voice, each with its clef (the open lens)"
            (mapv (juxt :clef :voices) (ct/staves ch nil)) [["G" [0]] ["G" [1]] ["F" [2]]])
      (t/eq "... through the closed lens, two" (mapv (juxt :clef :voices) (ct/staves ch :closed)) [["G" [0 1]] ["F" [2]]])
      (t/eq "the sounds of a voice that is not the first" (mapv :name (ct/voice-events ch nil 2)) ["c3" "g2"])
      (let [s (ct/svg ch 600 400)]
        (t/eq "drawn on three staves, every note" [(count (re-seq #"class=\"ct-lane\"" s)) (count (re-seq #"class=\"ct-head\" data-id" s))] [3 10]))
      (t/is "... a bass on its bass staff: inside its five lines, not under the treble's ledger lines"
            (let [p (ct/project (ct/voice-events ch nil 2) (ct/preset-res :written) {:clef "F"})] (every? #(<= 0 (:y %) 8) (:notes p))))
      (let [ps (ct/pieces (mt/expand-source ch :b1) nil)]
        (t/eq "its notes as pieces, by time then from the top staff down, each with where it is written"
              (mapv (juxt :staff :t) (take 4 ps)) [[0 0] [1 0] [2 0] [0 1]])
        (t/eq "... where a note is written, and in which tree box" (:src (first ps)) {:src [0 0 0] :sub [0] :box :b1}))
      (t/eq "voices joined by mt par whose bars do not last alike say where (#650), and alike they say nothing"
            [(ct/misaligned (ct/combine :par [[:piece [:voice [:measure {:meter [4 4]} "c4/4"]]] [:piece [:voice [:measure {:meter [3 4]} "g4/3"]]]]))
             (ct/misaligned (ct/combine :par [[:piece [:voice [:measure {:meter [4 4]} "c4/4"]]] [:piece [:voice [:measure {:meter [4 4]} "g4/4"]]]]))]
            [["bar 1 lasts 4 beats in voice 0, 3 beats in voice 1"] []])
      (t/is "the selected note is marked" (re-find #"ct-head ct-sel\" data-id=\"n1\"" (ct/svg ch 600 400 {:selected "n1"})))
      (t/is "... and one selected in another view, less (#650: linked views)" (re-find #"ct-head ct-link\" data-id=\"n1\"" (ct/svg ch 600 400 {:linked #{"n1"}})))
      (let [s (ct/svg [:par [:voice [:measure {:meter [4 4]} "g4/1 a4 b4 c5"] [:measure "d5/4"]]
                             [:voice [:measure "c4/4"] [:measure "e4/4"]]] 600 300)]
        (t/eq "bar lines drawn once, across every staff, from under the numbers at the top to the bottom"
              (mapv rest (re-seq #"class=\"ct-bar\" x1=\"[0-9.]+\" x2=\"[0-9.]+\" y1=\"([0-9.]+)\" y2=\"([0-9.]+)\"" s)) [["12" "300"]])
        (t/eq "... each measure numbered above its line" (mapv second (re-seq #"class=\"ct-barno\"[^>]*>([0-9]+)<" s)) ["1" "2"]))
      ;; writing new notes (#650)
      (let [m [:voice [:measure {:meter [4 4]} "c4/1 d4 e4 f4"] [:measure "g4/4"]]
            w (ct/write-note m 0 1 67 "w1")
            t2 (mt/apply-op m [:set (:path w) (:voice w)])
            ms (filter #(= :measure (mt/tag %)) (mt/kids t2))]
        (t/eq "a note written at a beat goes where the nearest note begins, as long as the one before, the others later"
              (mt/pitches t2) ["c4" "g4" "d4" "e4" "f4" "g4"])
        (t/eq "... the voice barred again: the last note, crossing the bar line, tied over it, the last measure filled with a rest"
              [(count ms) (mapv #(mt/duration %) ms) (:tie (mt/attrs (last (mt/kids (second ms))))) (mapv mt/tag (mt/kids (last ms)))]
              [3 [4 4 4] true [:note :rest]])
        (t/eq "... the first measure keeps its meter, the new one starts bare" [(:meter (mt/attrs (first ms))) (mt/attrs (last ms))] [[4 4] {}])
        (t/is "... with the id it was given" (some #(= "w1" (:id (mt/attrs %))) (tree-seq mt/node? mt/kids t2)))
        (let [c (ct/change-note t2 0 "w1" #(assoc % :dur 2))]
          (t/eq "a note made longer: the ones after it come later, barred again, whole"
                (mapv (fn [m] (mapv (comp :dur mt/attrs) (mt/kids m))) (filter #(= :measure (mt/tag %)) (mt/kids (:voice c))))
                [[1 2 1] [1 1 2] [2 2]])
          (t/eq "... a note tied over a bar line written again as one: cut again where the bar line falls now"
                (mapv (fn [m] (mapv (comp :dur mt/attrs) (mt/kids m))) (filter #(= :measure (mt/tag %)) (mt/kids (:voice (ct/change-note t2 0 "w1" #(assoc % :dur 0.5))))))
                [[1 0.5 1 1 0.5] [0.5 3.5] [0.5 3.5]])))
      ;; every voice barred alike, and the meter changed from a bar on (#650)
      (let [two [:par [:voice [:measure {:meter [4 4]} "c5/2 d5"] [:measure "e5/4"]] [:voice [:measure {:meter [4 4]} "c3/4"] [:measure "g2/4"]]]
            w (ct/write-note two 0 0 67 "w4")
            t4 (reduce mt/apply-op two (ct/edit-ops two w))
            bars (fn [t] (mapv (fn [v] (mapv mt/duration (filter #(= :measure (mt/tag %)) (mt/kids v)))) (filter #(= :voice (mt/tag %)) (mt/kids t))))]
        (t/eq "a note written into one voice: every voice as long as the longest, every measure whole" (bars t4) [[4 4 4] [4 4 4]])
        (t/eq "... the other voice's new measure a rest" (mapv mt/tag (mt/kids (last (mt/kids (second (mt/kids t4))))))  [:rest])
        (let [t5 (ct/set-meter t4 2 [3 4])]
          (t/eq "the meter changed from the second bar on: every voice barred again from there, filled"
                (bars t5) [[4 3 3] [4 3 3]])
          (t/eq "... the new meter written on that bar, not on those after it"
                (mapv (comp :meter mt/attrs) (filter #(= :measure (mt/tag %)) (mt/kids (second (mt/kids t5))))) [[4 4] [3 4] nil])))
      (let [at (fn [v] (mapv (fn [n] [(or (:pitch (mt/attrs n)) (mt/tag n)) (:dur (mt/attrs n))]) (filter mt/node? (mt/kids v))))]
        (t/eq "where a rest begins: the note fills it" (at (:voice (ct/write-note [:voice "c4/1 r/2 e4/1"] 0 1 64 "w2"))) [["c4" 1] ["e4" 2] ["e4" 1]])
        (t/eq "inside a rest, on the grid: the rest before it kept, the note takes the rest of it"
              (at (:voice (ct/write-note [:voice "c4/1 r/2 e4/1"] 0 1.5 64 "w2"))) [["c4" 1] [:rest 0.5] ["e4" 1.5] ["e4" 1]])
        (t/eq "inside a note: it keeps what comes before, the new one the rest of it, nothing moves"
              (at (:voice (ct/write-note [:voice "c4/1 d4/1"] 0 0.5 67 "w5"))) [["c4" 0.5] ["g4" 0.5] ["d4" 1]])
        (t/eq "the cursor's grid: a beat snapped to its points" [(ct/snap 1.3 1) (ct/snap 1.3 0.5) (ct/snap 1.3 0.25)] [1 1.5 1.25])
        (t/eq "... and drawn where the note will begin: inside a note, there; near a start, that start"
              [(ct/write-beat [:voice "c4/2 d4"] 0 1) (ct/write-beat [:voice "c4/2 d4"] 0 2)] [1 2]))
      ;; a note written is named as the key asks (#88): in F a b♭, in D an f♯; the names already written stay
      (let [nm (fn [t vi b m] (some (fn [n] (when (= "wk" (:id (mt/attrs n))) (:pitch (mt/attrs n)))) (tree-seq mt/node? mt/kids (:voice (ct/write-note t vi b m "wk")))))]
        (t/eq "a note written in F is a b♭, in D an f♯"
              [(nm [:piece {:key "F"} [:voice [:measure {:meter [4 4]} "f4/1 g4 a4"]]] 0 3 70)
               (nm [:piece {:key "D"} [:voice [:measure {:meter [4 4]} "d4/1 e4 a4"]]] 0 3 66)]
              ["bb4" "f#4"])
        (t/eq "... and the names already there stay" (mt/pitches (:voice (ct/write-note [:piece {:key "F"} [:voice [:measure {:meter [4 4]} "f4/1 a#4 c5"]]] 0 3 70 "wk")))
              ["f4" "a#4" "c5" "bb4"]))
      ;; a note moved is named as the key asks (#88); a key from a bar; ⇧⌥ names a stretch again
      (let [f [:piece {:key "F"} [:voice [:measure {:meter [4 4]} [:note {:pitch "f4"}] [:note {:pitch "a4"}] [:note {:pitch "c5"}]]]]
            c [:piece [:voice [:measure {:meter [4 4]} [:note {:pitch "c4"}] [:note {:pitch "d4"}]]]]]
        (t/eq "a note moved in F is a b♭; one moved up in C, a sharp; one with no name keeps its number"
              [(:pitch (mt/attrs (ct/named-at f [0 0 1] 70))) (:pitch (mt/attrs (ct/named-at c [0 0 0] 61)))
               (:pitch (mt/attrs (ct/named-at [:voice [:note {:pitch 60}]] [0] 61)))]
              ["bb4" "c#4" 61])
        (t/eq "the key of a whole tree, said once at its root" [(ct/key-at (ct/set-key c 1 "Eb")) (:key (mt/attrs (ct/set-key [:piece [:voice {:key "D"} "c4"]] 1 "F")))
                                                                 (:key (mt/attrs (first (mt/kids (ct/set-key [:piece [:voice {:key "D"} "c4"]] 1 "F")))))]
              ["Eb" "F" nil])
        (t/eq "... and from a later bar, on that measure of every voice"
              (mt/key-times (ct/set-key [:piece [:voice [:measure {:meter [2 4]} "c4/1 d4"] [:measure "e4/1 f4"]]] 2 "Bb")) [[2 "Bb"]])
        (t/eq "⇧⌥: the stretch named again by its key, the names before forgotten"
              (mt/pitches (ct/respell-around [:piece {:key "F"} [:voice [:measure {:meter [4 4]} "f4/1 a#4 c5 a#4"]]] 0))
              ["f4" "bb4" "c5" "bb4"]))
      ;; the grid of a measure, level by level (#650): from its meter, seen as the zoom makes room for it
      (t/eq "a measure's divisions come from its meter" (mapv ct/division [[4 4] [3 4] [6 8] [3 8] [2 2]]) [[4 2 2 2] [3 2 2 2] [2 3 2 2] [3 2 2] [2 2 2 2]])
      (let [lv (ct/grid-levels [:voice [:measure {:meter [4 4]} "c4/4"] [:measure {:meter [6 8]} "d4/3"]])]
        (t/eq "the grid of each measure: where it starts, how long, its divisions" (mapv (juxt :start :len :division) lv) [[0 4 [4 2 2 2]] [4 3 [2 3 2 2]]])
        (t/eq "... the cells of each level" [(ct/level-step (first lv) 1) (ct/level-step (first lv) 2) (ct/level-step (second lv) 1) (ct/level-step (second lv) 2)] [1 0.5 1.5 0.5])
        (t/eq "the cursor moves on the finest level seen well: a beat when narrow, its quarters when wide"
              [(ct/seen-step lv 1 20) (ct/seen-step lv 1 130) (ct/seen-step lv 5 60)] [1 0.25 0.5]))
      (let [t [:voice [:measure {:meter [4 4]} "c4/1 d4 e4 f4"] [:measure "g4/4"]]]
        (t/is "the finer levels drawn only when zoomed close"
              (< (count (re-seq #"ct-sub" (ct/svg t 300 200))) (count (re-seq #"ct-sub" (ct/svg t 300 200 {:view [0 0.25]}))))))
      ;; a cell of the grid divided (#650): a tuplet where there were rests, written into, barred with the rest
      (let [t [:voice [:measure {:meter [4 4]} "c4/1 r/3"]]
            tr (fn [r] (mt/apply-op t [:set (:path r) (:voice r)]))
            t3 (tr (ct/divide-write t 0 1 1 3 1 64 "w1"))
            m (first (filter #(= :measure (mt/tag %)) (mt/kids t3)))]
        (t/eq "3 in a beat of rests: a triplet, the note in its second slot" (mapv mt/tag (mt/kids m)) [:note :tuplet :rest])
        (t/eq "... three eighths in the time of two, rest note rest" (let [tp (second (mt/kids m))] [(:ratio (mt/attrs tp)) (mapv (juxt mt/tag (comp :dur mt/attrs)) (mt/kids tp))])
              [[3 2] [[:rest 0.5] [:note 0.5] [:rest 0.5]]])
        (t/is "... a valid tree, every measure whole" (and (empty? (mt/errors t3)) (empty? (mt/warnings t3))))
        (t/eq "... a note written in it fills its slot" (mt/pitches (tr (ct/write-note t3 0 1 60 "w2"))) ["c4" "c4" "e4"])
        (t/eq "... where a beat falls in it" (ct/tuplet-at t3 0 (+ 1 (/ 1 3))) {:start 1 :len 1 :n 3 :slot (/ 1 3)})
        (t/eq "4 in a beat: no tuplet, four sixteenths" (mapv (juxt mt/tag (comp :dur mt/attrs)) (take 5 (mt/kids (first (mt/kids (let [t4 [:voice [:measure {:meter [4 4]} "c4/1 r/2 d4/1"]]] (mt/apply-op t4 (let [r (ct/divide-write t4 0 1 1 4 0 64 "w3")] [:set (:path r) (:voice r)]))))))))
              [[:note 1] [:note 0.25] [:rest 0.25] [:rest 0.25] [:rest 0.25]])
        (t/eq "a cell with a note in it: the note keeps its slot, the new one takes another"
              (let [tp (first (mt/kids (first (mt/kids (tr (ct/divide-write t 0 0 1 3 2 64 "w4"))))))] (mapv mt/tag (mt/kids tp)))
              [:note :rest :note])
        (t/eq "a written tuplet: where it is, drawn with its number" [(ct/written-tuplets t3 0) (count (re-seq #"class=\"ct-tuplet\" data-n=\"3\"" (ct/svg t3 400 200)))]
              [[{:start 1 :len 1 :n 3 :depth 0}] 1])
        (let [r6 (fn [x] (/ (js/Math.round (* x 1e6)) 1e6))
              rm (fn [m] (into {} (map (fn [[k v]] [k (if (number? v) (r6 v) v)]) m)))
              t9 (tr (ct/divide-write t3 0 1 (/ 1 3) 3 0 60 "w6"))
              outer (first (filter #(= :tuplet (mt/tag %)) (mt/kids (first (mt/kids t9)))))]
          (t/eq "a slot of a tuplet divided again: a tuplet in it, the note in its first slot"
                [(mapv mt/tag (mt/kids outer)) (let [in (first (mt/kids outer))] [(:ratio (mt/attrs in)) (mapv (juxt mt/tag (comp :dur mt/attrs)) (mt/kids in))])]
                [[:tuplet :note :rest] [[3 2] [[:note 0.25] [:rest 0.25] [:rest 0.25]]]])
          (t/is "... a valid tree" (empty? (mt/errors t9)))
          (t/eq "... both tuplets listed, the one in the other deeper" (mapv rm (ct/written-tuplets t9 0))
                [{:start 1 :len 1 :n 3 :depth 0} {:start 1 :len (r6 (/ 1 3)) :n 3 :depth 1}])
          (t/eq "... where a beat falls: the innermost" (rm (ct/tuplet-at t9 0 (+ 1 (/ 1 9)))) (rm {:start 1 :len (/ 1 3) :n 3 :slot (/ 1 9)}))
          (t/is "... a cell already written is known" (and (ct/cell-written? t9 0 {:start 1 :len (/ 1 3) :n 3}) (not (ct/cell-written? t9 0 {:start 1 :len (/ 1 3) :n 5}))))
          (t/eq "... a note written in its second slot sounds a ninth of a beat later"
                (let [e (first (filter #(= "w7" (:id %)) (ct/voice-events (tr (ct/write-note t9 0 (+ 1 (/ 1 9)) 67 "w7")) nil 0)))] [(r6 (:beat e)) (r6 (:wbeats e)) (:name e)])
                [(r6 (+ 1 (/ 1 9))) (r6 (/ 1 9)) "g4"])
          (t/eq "... drawn with both brackets" (count (re-seq #"class=\"ct-tuplet\"" (ct/svg t9 400 200))) 2))
        (t/is "... a note across the cell's edge refuses it" (nil? (ct/divide-write [:voice [:measure {:meter [4 4]} "c4/2 r/2"]] 0 1 1 3 0 64 "w5"))))
      (t/is "the place of the key is clear on any page, not only in the app (it covers the clef and signature)"
            (boolean (re-find #"<rect class=\"ct-keyhit\" fill=\"transparent\"" (ct/svg [:voice [:measure {:meter [4 4]} "c4/4"]] 300 200))))
      ;; a proportional rhythm (:rtm) edited where it is written (#650)
      (let [t [:voice [:measure {:meter [4 4]} [:rtm {:shares [1 1 -1 1] :pitches "c4"}]]]
            tr (fn [r] (mt/apply-op t [:set (:path r) (:voice r)]))
            at (fn [r] (mt/attrs (:voice r)))]
        (t/eq "the share that sounds at a beat" (ct/rtm-at t 0 2.5) {:share [2] :start 2 :len 1 :rest? true :path [0 0] :note 2})
        (t/eq "a letter on a rest: a note, its pitch among the others, written out" (at (ct/rtm-write t 0 2 64)) {:shares [1 1 1 1] :pitches "c4 c4 e4 c4"})
        (t/eq "... on a note: that note's pitch alone" (at (ct/rtm-write t 0 1 62)) {:shares [1 1 -1 1] :pitches "c4 d4 c4"})
        (let [r (ct/rtm-divide-write t 0 1 3 2 67) t3 (tr r)]
          (t/eq "a share divided in three: the note it was first, the new one in its slot" (at r) {:shares [1 [1 [1 -1 1]] -1 1] :pitches "c4 c4 g4 c4"})
          (t/is "... still an :rtm, a valid tree" (and (= :rtm (mt/tag (mt/node-at t3 [0 0]))) (empty? (mt/errors t3))))
          (t/eq "... its triplet drawn where it sounds" (ct/written-tuplets t3 0) [{:start 1 :len 1 :n 3 :depth 0}])
          (t/eq "... and the pitches as they sound" (mt/pitches t3) ["c4" "c4" "g4" "c4"]))
        (t/eq "↑ ↓ on a note of it: that note alone moved, named in the key" [(at (ct/rtm-move t 0 1 2)) (ct/rtm-move t 0 2 1)]
              [{:shares [1 1 -1 1] :pitches "c4 d4 c4"} nil])
        (t/eq "+ on a share: twice its weight among the others, the measure as long" (let [r (ct/rtm-weight t 0 1 2)] [(:shares (at r)) (:start r) (mt/duration (tr r))])
              [[1 2 -1 1] 0.8 4])
        (t/eq "− on one of weight 1: the others twice as heavy" (:shares (at (ct/rtm-weight t 0 1 0.5))) [2 1 -2 2])
        (t/eq "... inside a divided share, among its own" (:shares (at (ct/rtm-weight (tr (ct/rtm-divide-write t 0 1 3 2 67)) 0 (+ 1 (/ 2 3)) 2)))
              [1 [1 [1 -1 2]] -1 1])
        (t/is "no :rtm at a beat: nil" (nil? (ct/rtm-write [:voice [:measure {:meter [4 4]} "c4/4"]] 0 1 60))))
      ;; ⌥ on a note: its other names as ghosts beside it, the one in focus marked (#88)
      (let [t [:voice [:measure {:meter [4 4]} [:note {:pitch "bb4" :dur 4 :id "n1"}]]]
            s (ct/svg t 600 200 {:alts {:id "n1" :names ["a#4" "cbb5"] :focus 1}})]
        (t/eq "the other names of a note, drawn as ghosts" (count (re-seq #"<g class=\"ct-alt" s)) 2)
        (t/is "... the one in focus marked, with its accidental" (and (re-find #"ct-alt ct-alt-focus\" data-alt=\"1\"" s) (str/includes? s "𝄫"))))
      (t/is "a voice with tuplets is not written into" (nil? (ct/write-note [:voice [:tuplet {:num 3 :numbase 2} "c4/.5 d4 e4"]] 0 0 60 "w3")))
      (let [ch [:par [:voice [:measure {:meter [4 4]} "g4/1 a4 b4 c5"]] [:voice [:measure "c3/4"]]]
            p (ct/point ch 600 400 (+ 92 (* 0.5 (- 586 92))) 300)]
        (t/eq "a click on the second staff, half way: that staff, its voice, beat 2" [(:staff p) (:voice p) (js/Math.round (* 10 (:beat p)))] [1 1 20])
        (t/is "... the pitch at that height on its (bass) clef" (< 30 (:midi p) 60)))
      ;; zoom and pan (#650): a window in time, outside the work
      (let [v (ct/zoom-view ct/whole 2 0.5)]
        (t/eq "zoomed twice as close around the middle: the middle half" v [0.25 0.75])
        (t/eq "... the time under the pointer stays under it" (ct/zoom-view [0 1] 4 0) [0 0.25])
        (t/eq "... never farther than the whole piece" (ct/zoom-view v 0.1 0.5) [0 1])
        (t/eq "panned by half its width, and no further than the end" [(ct/pan-view v 0.5) (ct/pan-view v 5)] [[0.5 1] [0.5 1]])
        (let [ch [:voice [:measure {:meter [4 4]} "g4/1 a4 b4 c5"]]
              s (ct/svg ch 600 200 {:view [0.5 1]})
              ;; each head drawn: its name (in its title) and where it is
              heads (into {} (map (fn [[_ x nm]] [nm (js/parseFloat x)])
                                  (re-seq #"class=\"ct-head\" data-id=\"[^\"]*\" cx=\"([0-9.-]+)\"[^>]*><title>([a-g][#b]*[0-9])" s)))]
          (t/eq "the second half of the piece across the whole width: its third note where the first was" (get heads "b4") 92)
          (t/is "... and the first, far outside the window, is not drawn (a large tree zooms as fast as the part in view)"
                (and (not (contains? heads "g4")) (contains? heads "c5")))
          (t/is "... drawn through a window that cuts what lies outside it" (re-find #"class=\"ct-window\"" s))
          (t/is "... not when the whole piece is seen" (not (re-find #"ct-window" (ct/svg ch 600 200))))
          (t/eq "a click through the window: the beat it shows there" (js/Math.round (:beat (ct/point ch 600 200 92 100 {:view [0.5 1]}))) 2)))
      ;; mt par and mt seq (#650): voice by voice, every measure whole
      (let [a [:piece [:voice {:name "m"} [:measure {:meter [4 4]} "c5/4"] [:measure "d5/4"]] [:voice {:name "b"} [:measure {:meter [4 4]} "c3/4"] [:measure "g2/4"]]]
            b [:piece [:voice {:name "m"} [:measure {:meter [4 4]} "e5/2 f5"]]]
            vs (fn [t] (mapv (fn [v] [(:name (mt/attrs v)) (count (filter #(= :measure (mt/tag %)) (mt/kids v)))]) (filter #(= :voice (mt/tag %)) (mt/kids t))))]
        (t/eq "par: the voices of each together, a name taken numbered, the shorter filled with rests" (vs (ct/combine :par [a b])) [["m" 2] ["b" 2] ["m 2" 2]])
        (t/eq "seq: voice by voice one after the other, a voice the second lacks silent there" (vs (ct/combine :seq [a b])) [["m" 3] ["b" 3]])
        (t/is "... a valid tree, every measure whole" (and (empty? (mt/errors (ct/combine :seq [a b]))) (empty? (mt/warnings (ct/combine :seq [a b])))))
        ;; a voice alone, as a necklace writes a rhythm, is a piece of one voice: its meter and its place are kept
        (let [v3 [:voice [:measure {:meter [3 8]} [:rtm {:shares [1 1 1] :pitch "c4"}]]] v4 [:voice [:measure {:meter [4 4]} "d4/4"]]
              sq (ct/combine :seq [v3 v4]) pr (ct/combine :par [v4 b])]
          (t/eq "seq of two voices alone: one voice, each measure in its own meter" [(first sq) (vs sq) (mapv #(:meter (mt/attrs %)) (filter #(= :measure (mt/tag %)) (tree-seq mt/node? mt/kids sq)))] [:piece [[nil 2]] [[3 8] [4 4]]])
          (t/eq "... par of a voice alone and a piece: a voice more" [(first pr) (vs pr)] [:piece [[nil 1] ["m" 1]]])
          (t/is "... both valid trees" (every? #(and (empty? (mt/errors %)) (empty? (mt/warnings %))) [sq pr])))
        (t/eq "trees not in measured voices are joined as they are" (let [j (ct/combine :seq [[:voice "c4"] [:voice "d4"]])] (into [(first j)] (map mt/tag (rest j)))) [:seq :voice :voice]))
      ;; the comes of a canon that enters inside a measure: where it sounds, and changed as it is seen
      (let [c (mt/canon 2 7 [:voice {:name "m"} [:measure {:meter [4 4]} "c4/1 d4 e4/2"]])
            seen (fn [t] (mapv (juxt :beat :wbeats :midi) (ct/voice-events t nil 1)))
            r (ct/write-note c 1 2 72 "new")]
        (t/eq "a canon that enters inside a measure: a staff for each voice" (count (ct/staves c nil)) 2)
        (t/eq "… its comes after its rest, its notes whole" (seen c) [[2 1 67] [3 1 69] [4 2 71]])
        (t/eq "… a note written in it goes where it is seen, and nothing before it moves"
              (seen (mt/apply-op c [:set (:path r) (:voice r)])) [[2 1 72] [3 1 67] [4 1 69] [5 2 71]]))
      (t/is "an accidental ends to the left of its head" (re-find #"class=\"ct-acc\" text-anchor=\"end\"" (ct/svg tree 600 200))))))
