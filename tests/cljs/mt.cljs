;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · tests · musical trees (kairotic.mt)
(ns kairotic.test.mt
  (:require [clojure.string :as str]
            [kairotic.mt :as mt]
            [kairotic.components :as comp]
            [kairotic.continuum :as ct]
            [kairotic.mtboxes :as mtb]
            [kairotic.test :as t]))

(def motif [:voice {:name "m"} [:measure {:meter [4 4]} "c4/1 e4 g4/2"]])

(t/run! "musical trees"
  (fn []
    (t/eq "a melody string becomes notes" (mt/pitches motif) ["c4" "e4" "g4"])
    (t/eq "its duration in beats" (mt/duration motif) 4)
    (t/eq "transpose 7" (mt/pitches (mt/transpose 7 motif)) ["g4" "b4" "d5"])
    (t/eq "retrograde" (mt/pitches (mt/retrograde motif)) ["g4" "e4" "c4"])
    ;; a figure said again over another chord (discussion #399)
    (let [fig [:voice {:defs {:F1 [:seq [:note {:pitch "c4" :dur 0.25}] [:note {:pitch "e4" :dur 0.25}] [:note {:pitch "g4" :dur 0.25}] [:note {:pitch "e4" :dur 0.25}]]}}
               [:use {:ref :F1}] [:use {:ref :F1 :pitches ["d4" "f4" "a4"]}] [:use {:ref :F1 :pitches [59 62 67]}]]]
      (t/eq "a use re-pitches its fragment" (mt/pitches (mt/expand fig)) ["c4" "e4" "g4" "e4" "d4" "f4" "a4" "f4" "b3" "d4" "g4" "d4"])
      (t/eq "… or moves its voices from the use before" (mt/pitches (mt/expand (into [:voice (second fig)] [[:use {:ref :F1}] [:use {:ref :F1 :voices [0 1 2]}] [:use {:ref :F1 :voices [-1 0 -2]}]])))
            ["c4" "e4" "g4" "e4" "c4" "f4" "a4" "f4" "b3" "f4" "g4" "f4"]))
    (t/eq "augment 2 doubles the duration" (mt/duration (mt/augment 2 motif)) 8)
    (t/eq "a read tree is the same tree" (mt/read-tree (mt/pp motif)) motif)
    (let [b (mt/transpose 2 motif)]
      (t/eq "diff then apply gives the other tree" (reduce mt/apply-op motif (mt/diff motif b)) b))
    (t/is "a measure that does not add up is a warning, not an error"
          (let [t [:voice [:measure {:meter [4 4]} "c4/1 e4"]]] (and (empty? (mt/errors t)) (seq (mt/warnings t)))))
    (t/eq "a schedule plays every note" (count (filter (fn [[_ outs]] (some (fn [[o _]] (= o 0)) outs)) (mt/schedule motif))) 4)
    ;; the written tree and the performed one (discussion #308)
    (let [full [:voice {:name "m" :takes [{:id "t1" :when {"n0" [0.1 0.9]}}] :continuum {:res {:time [1]}}}
                [:measure {:meter [4 4]}
                 [:note {:pitch "c4" :dur 1 :id "n0" :tstamp.real 0.1 :vel 0.7}]
                 [:note {:pitch "d4" :dur 1 :wire {:send :swell}}]
                 [:rest {:dur 1 :wire {:send :drone}}]
                 [:note {:pitch "e4" :dur 1}]]]
          w (mt/descriptive full)]
      (t/eq "the tree as written: no real times, velocities, wires, takes, continuum, nor the ids takes point at"
            w [:voice {:name "m"} [:measure {:meter [4 4]} [:note {:pitch "c4" :dur 1}] [:note {:pitch "d4" :dur 1}] [:rest {:dur 1}] [:note {:pitch "e4" :dur 1}]]])
      (t/is "… which holds nothing of performing it" (and (mt/performative? full) (not (mt/performative? w))))
      (t/eq "written back unchanged, the whole tree" (mt/with-performative full w) full)
      (let [w2 (-> w (assoc-in [2 3 1 :pitch] "f4") (assoc-in [2 4 1 :dur] 2))
            t2 (mt/with-performative full w2)]
        (t/eq "a pitch changed in the written tree: the note keeps its wire" (get-in t2 [2 3 1]) {:pitch "f4" :dur 1 :wire {:send :swell}})
        (t/eq "… a rest made longer keeps its wire" (get-in t2 [2 4 1]) {:dur 2 :wire {:send :drone}})
        (t/eq "… the rest of the tree keeps what it had" [(get-in t2 [2 2]) (dissoc (get-in t2 [1]) :name)]
              [[:note {:pitch "c4" :dur 1 :id "n0" :tstamp.real 0.1 :vel 0.7}] (dissoc (get full 1) :name)]))
      (t/eq "a note added has nothing of performing it, the others keep theirs"
            (mapv #(dissoc % :pitch :dur) (map second (filter #(and (vector? %) (= :note (first %))) (get (mt/with-performative full (update w 2 conj [:note {:pitch "g4" :dur 1}])) 2))))
            [{:id "n0" :tstamp.real 0.1 :vel 0.7} {:wire {:send :swell}} {} {}]))
    ;; layers (discussion #323): the analysis over the written tree, hidden and kept like the performance
    (let [full [:voice {:name "b"} [:note {:pitch "c3" :dur 2 :fig "5/3" :deg 1}] [:note {:pitch "f3" :dur 2 :fig "6/5" :tstamp.real 2.1}]]
          w (mt/without-layers full #{:analysis :performance})]
      (t/eq "the analysis layer hidden: no figures, no degrees (and the performance too)" w [:voice {:name "b"} [:note {:pitch "c3" :dur 2}] [:note {:pitch "f3" :dur 2}]])
      (t/is "… which held both layers" (and (mt/has-layer? full :analysis) (mt/has-layer? full :performance) (not (mt/has-layer? w :analysis))))
      (t/eq "only the analysis hidden: the real times stay" (mt/without-layers full #{:analysis}) [:voice {:name "b"} [:note {:pitch "c3" :dur 2}] [:note {:pitch "f3" :dur 2 :tstamp.real 2.1}]])
      (t/eq "a pitch edited in the written tree: the note keeps its figures and its real time"
            (get-in (mt/with-layers full (assoc-in w [3 1 :pitch] "g3") #{:analysis :performance}) [3 1]) {:pitch "g3" :dur 2 :fig "6/5" :tstamp.real 2.1})
      (t/eq "… written back unchanged, the whole tree" (mt/with-layers full w #{:analysis :performance}) full))
    ;; the lyrics layer (#192): the text a voice sings, on its notes; hidden and kept like the others
    (let [full [:voice {:name "s"} [:note {:pitch "e4" :dur 1 :syl "Ἄν" :wordpos :i :verses [{:syl "τί" :wordpos :i}]}]
                [:note {:pitch "f4" :dur 1 :fig "6"}] [:note {:pitch "g4" :dur 2 :syl "δρα" :wordpos :t :con :u}]]
          w (mt/without-layers full #{:lyrics})]
      (t/is "the lyrics layer: :syl :wordpos :con :verses, and what prosody knows of a syllable (:accent :qty :lend :lang, #536), its own (not the analysis, not the performance)"
            (and (= mt/lyrics-keys #{:syl :wordpos :con :verses :accent :qty :lend :lang}) (= :lyrics (mt/layer-of :note :syl)) (not (some mt/analysis-keys mt/lyrics-keys))
                 (not (some mt/performative-keys mt/lyrics-keys))))
      (t/eq "… hidden: the notes without their text, the analysis stays" w [:voice {:name "s"} [:note {:pitch "e4" :dur 1}] [:note {:pitch "f4" :dur 1 :fig "6"}] [:note {:pitch "g4" :dur 2}]])
      (t/is "… which the tree held" (and (mt/has-layer? full :lyrics) (not (mt/has-layer? w :lyrics))))
      (t/eq "… a pitch edited without it: the note keeps its syllable" (get-in (mt/with-layers full (assoc-in w [2 1 :pitch] "d4") #{:lyrics}) [2 1])
            {:pitch "d4" :dur 1 :syl "Ἄν" :wordpos :i :verses [{:syl "τί" :wordpos :i}]})
      (t/eq "… written back unchanged, the whole tree" (mt/with-layers full w #{:lyrics}) full))
    ;; what prosody knows of a syllable goes with it (#536): hidden and kept with the rest of the text
    (let [full [:voice {:name "s" :lang "de"} [:note {:pitch "g4" :dur 1 :syl "Lo" :wordpos :i :accent :S :qty :long :verses [{:syl "Wie" :accent :F}]}]
                [:note {:pitch "a4" :dur 1 :syl "be" :wordpos :t :accent :Ue :lend true}]]
          w (mt/without-layers full #{:lyrics})]
      (t/eq "… hidden: no accent, quantity, line end or language left" w [:voice {:name "s"} [:note {:pitch "g4" :dur 1}] [:note {:pitch "a4" :dur 1}]])
      (t/eq "… a syllable's verses, each with its own accent" (mt/syllables-of (second (nth full 2)))
            [{:syl "Lo" :wordpos :i :accent :S :qty :long} {:syl "Wie" :accent :F}])
      (t/eq "… written back unchanged" (mt/with-layers full w #{:lyrics}) full))
    ;; the text's accent against the metre (#536): where each syllable falls, and the rule that finds a disagreement
    (let [t [:voice {:lang "de"} [:measure {:meter [3 4]} [:rest {:dur 2}] [:note {:pitch "g4" :dur 1 :syl "Aus" :accent :F}]]
             [:measure [:note {:pitch "g4" :dur 2 :syl "mei" :wordpos :i :accent :S :verses [{:syl "die" :wordpos :i :accent :S}]}] [:note {:pitch "d5" :dur 1 :syl "nes" :wordpos :t :accent :Ue}]]
             [:measure [:note {:pitch "g4" :dur 1 :syl "Her" :wordpos :i :accent :Ue}] [:note {:pitch "g4" :dur 2 :syl "zens" :wordpos :t :accent :S :lend true}]]]
          ss (mt/sung-syllables t)
          prom {:S 3 :C 2 :S2 1 :F 0 :U 0 :Ue 0}
          cs (mt/prosody-claims t prom)]
      (t/eq "sung-syllables: each syllable where it falls (bar, beats into it, metric level), verse by verse"
            (map (juxt :verse :syl :bar :pos :level :path) ss)
            [[0 "Aus" 0 2 1 [0 1]] [0 "mei" 1 0 0 [1 0]] [0 "nes" 1 2 1 [1 1]] [0 "Her" 2 0 0 [2 0]] [0 "zens" 2 1 1 [2 1]] [1 "die" 1 0 0 [1 0]]])
      (t/is "… Barlow's rank within a level: the third quarter of 3/4 stronger than the second"
            (let [[_ _ nes _ zens] ss] (< (:rank nes) (:rank zens))))
      (t/eq "prosody-claims: one clash, a stressed syllable on a weaker place than the unstressed one before it, with its rule and why"
            (map (juxt :claim :rule :at :against) cs) [[:prosody/clash :stress-on-weaker [2 1] [2 0]]])
      (t/is "… said in words" (re-find #"\"zens\" \(S\) is more prominent than \"Her\" \(Ue\)" (:why (first cs))))
      (t/eq "… a rule left out: no claim" (mt/prosody-claims t prom []) [])
      (t/eq "… and how much: the prominence between them (3 − 0) × the metric levels between their places (1) × the pair's weight (1)"
            ((juxt :cost :cost-of) (first cs)) [3 {:prominence 3 :meter 1 :pair 1}])
      (t/eq "… a kind of clash weighed less: S over Ue at half" (:cost (first (mt/prosody-claims t prom (keys mt/prosody-rules) {:pairs {[:S :Ue] 0.5}}))) 1.5)
      (t/eq "… a kind of clash weighed 0 is no clash" (mt/prosody-claims t prom (keys mt/prosody-rules) {:pairs {[:S :Ue] 0}}) [])
      (t/eq "… two places on one level, set apart only by Barlow's rank, are half a level apart"
            (map :cost (mt/prosody-claims [:voice [:measure {:meter [3 4]} [:rest {:dur 1}] [:note {:pitch "g4" :dur 1 :syl "b" :accent :S}] [:note {:pitch "g4" :dur 1 :syl "c" :accent :F}]]] prom))
            [1.5])
      (t/eq "… a class the language does not weigh is not judged" (mt/prosody-claims t (dissoc prom :S)) [])
      (let [a (mt/prosody-annotate t cs)
            whys (keep (fn [x] (when (and (vector? x) (= :note (first x))) (:why (second x)))) (tree-seq vector? seq a))]
        (t/eq "prosody-annotate: each claim's why, and its cost, on the note it falls on (the analysis layer)"
              (count whys) 1)
        (t/is "… said with its cost" (re-find #"\"zens\" \(S\).*\(cost 3\)" (first whys)))
        (t/eq "… no claim, no why" (mt/prosody-annotate t []) (mt/with-meters (mt/explicit (mt/expand t))))
        (t/eq "… and its :cost, as a number, for a score to mark it"
              (keep (fn [x] (when (and (vector? x) (= :note (first x))) (:cost (second x)))) (tree-seq vector? seq a)) [3])
        (t/eq "->mei: the note's piece carries its why and cost"
              (map (juxt :why :cost) (filter :why (:pieces (mt/->mei a "p-")))) [[(first whys) 3]]))
      (let [av (mt/prosody-avoidance [t] prom)]
        (t/eq "prosody-avoidance: each kind of neighbours, and how often the more prominent falls on the weaker place"
              av {[:S :F] {:n 1 :against 0} [:S :Ue] {:n 2 :against 1}})
        (t/eq "… one verse only" (mt/prosody-avoidance [t] prom {:verse 1}) {})
        (t/eq "avoidance-pairs: how far below chance each kind stays, as a share of the reference kind's"
              (mt/avoidance-pairs {[:S :Ue] {:n 100 :against 10} [:C :F] {:n 100 :against 20} [:S :C] {:n 100 :against 60} [:S2 :F] {:n 10 :against 9}} {:ref [:S :Ue]})
              {[:C :F] 0.75 [:S :C] 0 [:S :Ue] 1}))
      (t/eq "… nor across a line's end: zens ends its line, so the da on the next downbeat is not set against it"
            (count (mt/prosody-claims (conj t [:measure [:note {:pitch "a4" :dur 3 :syl "da" :accent :F}]]) prom)) 1))
    (let [m [:voice {:name "m"} [:measure {:meter [4 4]} "c4/1 d4/.5 e4 g4/1 e4 f4/.5 e4 d4/2"]]]
      (t/eq "a canon lasts until its comes ends (a sequence lasts until a child placed :at ends)" (mt/duration (mt/canon 2 7 m)) 9)
      (t/eq "… and mt play loops it there, after its last silence" (:len (mtb/play-schedule (mt/canon 2 7 m) 1)) 9)
      ;; how it is drawn (its comes enters inside a measure): two staves, the comes after its rests, barred again
      (let [read-in (fn [t] (mt/with-meters (mt/explicit (mt/expand t))))
            drawn (comp mt/late-voices-written read-in)
            c (mt/canon 2 7 m)
            [_ comes :as vs] (mt/voices-of (drawn c))]
        (t/eq "a canon that enters inside a measure is drawn in two voices" (count vs) 2)
        (t/eq "… the comes after its rests, its notes barred again and tied over the bar line"
              (mapv (fn [b] (mapv (fn [n] (let [a (mt/attrs n)] (cond-> [(or (:pitch a) :rest) (:dur a)] (:tie a) (conj :tie)))) (mt/kids b)))
                    (mt/measures-of comes))
              [[[:rest 2] ["g4" 1] ["a4" 0.5] ["b4" 0.5]] [["d5" 1] ["b4" 1] ["c5" 0.5] ["b4" 0.5] ["a4" 1 :tie]] [["a4" 1] [:rest 3]]])
        (t/eq "… in MEI, on two staves" (count (re-seq #"<staffDef" (:mei (mt/->mei c "x")))) 2)
        (t/eq "… and any other tree is drawn as it was" (mapv (fn [x] (= (drawn x) (read-in x))) [m (mt/canon 4 7 m) [:par m [:voice [:seq {:at 1} "c4 d4"]]]])
              [true true true])
        (let [tri [:voice [:measure {:meter [4 4]} [:tuplet {:ratio [3 2]} "c4/1 d4 e4"] "f4/2"]] c (mt/canon 3 0 tri)]
          (t/eq "… as is a comes that cannot be barred again (a tuplet over the bar line)" (drawn c) (read-in c)))))
    ;; wires (discussion #217): on notes and on rests (an event of the electronics, silent), at their written time
    (let [e [:voice {:tempo 120} [:measure {:meter [4 4]} [:rest {:dur 2 :wire {:send :drone}}] [:note {:pitch "c4" :dur 1 :wire [{:send :a} {:send :b :kind :elastic}]}] [:rest {:dur 1}]]]]
      (t/eq "a rest with a wire is an event, silent" (mapv (juxt :kind :t) (mt/events e)) [[:event 0] [:note 2]])
      (t/eq "mt play sends what wires send on its fifth outlet, at their time"
            (vec (for [[sec outs] (mt/schedule e) [o v] outs :when (= o 4)] [sec v])) [[0 :drone] [1 :a] [1 :b]])
      (t/eq "… and plays only the note" (count (filter (fn [[_ outs]] (some (fn [[o v]] (and (= o 0) (seq v))) outs)) (mt/schedule e))) 1))))

(t/run! "proportional rhythm (:rtm)"
  (fn []
    (t/eq "three shares of a 3/4 bar are quarters"
          (mt/expand [:measure {:meter [3 4]} [:rtm {:shares [1 1 1] :pitches "c4 d4 e4"}]])
          [:measure {:meter [3 4]} [:note {:pitch "c4" :dur 1}] [:note {:pitch "d4" :dur 1}] [:note {:pitch "e4" :dur 1}]])
    (t/eq "three shares of a 4/4 bar are a 3:2 of halves"
          (mt/expand [:measure {:meter [4 4]} [:rtm {:shares [1 1 1]}]])
          [:measure {:meter [4 4]} [:tuplet {:ratio [3 2]} [:note {:pitch "c4" :dur 2}] [:note {:pitch "c4" :dur 2}] [:note {:pitch "c4" :dur 2}]]])
    (t/eq "a common factor changes nothing"
          (mt/expand [:measure {:meter [4 4]} [:rtm {:shares [2 2 2]}]])
          (mt/expand [:measure {:meter [4 4]} [:rtm {:shares [1 1 1]}]]))
    (t/eq "five in a beat: a 5:4 of sixteenths"
          (mt/expand [:rtm {:dur 1 :shares [1 1 1 1 1] :pitch "g4"}])
          [:tuplet {:ratio [5 4]} [:note {:pitch "g4" :dur 0.25}] [:note {:pitch "g4" :dur 0.25}] [:note {:pitch "g4" :dur 0.25}]
           [:note {:pitch "g4" :dur 0.25}] [:note {:pitch "g4" :dur 0.25}]])
    (t/eq "a grouped 5/8 in eighths"
          (mt/expand [:measure {:meter [5 8]} [:rtm {:shares [2 -3]}]])
          [:measure {:meter [5 8]} [:note {:pitch "c4" :dur 1}] [:rest {:dur 1.5}]])
    (let [cell [:measure {:meter [4 4]} [:rtm {:shares [1 [1 [1 1 1]] -1 2] :pitches "c4 d4 e4 f4 g4"}]]
          mei (:mei (mt/->mei [:voice cell] "t"))]
      (t/eq "a nested cell fills its bar" (mt/duration cell) 4)
      (t/eq "its pitches go to its notes, in order" (mt/pitches cell) ["c4" "d4" "e4" "f4" "g4"])
      (t/is "a measure filled by an :rtm is not a warning" (empty? (mt/warnings [:voice cell])))
      (t/is "its score has the 5:4 and the triplet inside it"
            (and (re-find #"num=\"5\" numbase=\"4\"" mei) (re-find #"num=\"3\" numbase=\"2\"" mei))))
    (t/eq "pitches start again when they run out"
          (mt/pitches [:rtm {:dur 4 :shares [1 1 1 1] :pitches "c4 e4"}]) ["c4" "e4" "c4" "e4"])
    (t/eq "an :rtm in a measure without a meter takes the previous one"
          (mt/duration [:voice [:measure {:meter [3 4]} "c4/3"] [:measure [:rtm {:shares [1 1]}]]]) 6)
    (t/eq "shares can be written as RTM text" (mt/pitches [:rtm {:shares "(1 (1 (1 1)) -1)" :pitches "c4 d4 e4"}]) ["c4" "d4" "e4"])
    (t/is "a share that is not a number is an error" (seq (mt/errors [:voice [:rtm {:shares [1 :x]}]])))
    (t/is "its notes know they come from the :rtm"
          (:rtm (meta (second (mt/kids (mt/expand-source [:measure {:meter [3 4]} [:rtm {:shares [1 1 1]}]] :b1))))))
    (t/eq "every written note knows its tree box, also after mt par with notes of another (#650: linked views)"
          (mapv (comp (juxt :box :sub) meta) (filter #(= :note (mt/tag %)) (tree-seq mt/node? mt/kids (ct/combine :par [(mt/expand-source [:piece [:voice [:measure {:meter [2 4]} "c4 d4"]]] :b1)
                                                                    (mt/expand-source [:piece [:voice [:measure {:meter [2 4]} "g4/2"]]] :b2)]))))
          [[:b1 [0]] [:b1 [1]] [:b2 [0]]])
    (t/eq "cell-retrograde reverses every level" (mt/cell-retrograde [1 [2 [1 3]]]) [[2 [3 1]] 1])
    (t/eq "cell-rotate" (mt/cell-rotate 1 [1 2 3]) [2 3 1])
    (t/eq "cell-at" (mt/cell-at [2 [2 [1 1 1]] 3] [1 0]) 1)
    (t/eq "cell-replace-at grows a cell inside itself"
          (mt/cell-replace-at [2 [2 [1 1 1]] 3] [1] [2 [2 [1 1 1]] 3])
          [2 [2 [2 [2 [1 1 1]] 3]] 3])))

(t/run! "grouped meters and metric weight"
  (fn []
    (let [eighths (fn [m n] (mapv (fn [i] (mt/meter-level m (* i 0.5))) (range n)))
          mei (fn [tree] (:mei (mt/->mei tree "g")))
          beams (fn [x] (count (re-seq #"<beam>" x)))]
      (t/eq "a meter written as text" (mt/parse-meter "5/8[2+3]") {:meter [5 8] :groups [2 3]})
      (t/eq "metric levels of 4/4 in eighths" (eighths [4 4] 8) [0 3 2 3 1 3 2 3])
      (t/eq "metric levels of 6/8" (eighths [6 8] 6) [0 2 2 1 2 2])
      (t/eq "metric levels of 3/4" (eighths [3 4] 6) [0 2 1 2 1 2])
      (t/eq "the second group of 5/8[2+3] starts a group" (mt/meter-level "5/8[2+3]" 1) 1)
      (t/eq "…and the same place in 5/8[3+2] is inside one" (mt/meter-level "5/8[3+2]" 1) 2)
      (t/eq "Barlow: 3/4 in eighths" (mt/indispensability [3 4] 0.5) [5 0 3 1 4 2])
      (t/eq "Barlow: 6/8 ranks the same eighths differently" (mt/indispensability [6 8]) [5 0 2 4 1 3])
      (t/eq "Barlow: 5/8 and 7/8" [(mt/indispensability [5 8]) (mt/indispensability [7 8])] [[4 0 3 1 2] [6 0 4 2 5 1 3]])
      (t/eq "Barlow: 4/4 in sixteenths" (mt/indispensability [4 4] 0.25) [15 0 8 4 12 2 10 6 14 1 9 5 13 3 11 7])
      (t/eq "a grouped meter ranks by level, then inside its groups" (mt/indispensability "5/8[2+3]") [4 1 3 0 2])
      (t/eq "indispensability at a position" [(mt/indispensability-at [3 4] 0) (mt/indispensability-at [3 4] 2) (mt/indispensability-at [3 4] 0.5)] [2 1 nil])
      (t/eq "pulses" (mt/pulses [3 4] 0.5) [0 0.5 1 1.5 2 2.5])
      (t/eq "a measure inherits meter and groups"
            (mt/attrs (second (mt/kids (mt/with-meters [:voice [:measure {:meter "5/8[2+3]"} "c4/2.5"] [:measure "c4/2.5"]]))))
            {:meter [5 8] :groups [2 3]})
      (t/eq "a written meter is read on expansion" (mt/attrs (mt/expand [:measure {:meter "7/8[2+2+3]"} "c4/3.5"])) {:meter [7 8] :groups [2 2 3]})
      (t/is "groups that do not add up are an error" (seq (mt/errors [:voice [:measure {:meter [5 8] :groups [2 2]} "c4/2.5"]])))
      (t/is "a grouped measure that adds up has no problems" (empty? (mt/problems [:voice [:measure {:meter "5/8[2+3]"} "c4/1 d4/1.5"]])))
      (t/eq "an :rtm fills a measure with a written meter" (mt/duration [:measure {:meter "6/8"} [:rtm {:shares [1 1]}]]) 3)
      (let [x (mei [:voice [:measure {:meter "5/8[2+3]"} "c4/.5 d4 e4 f4 g4"]])]
        (t/is "a grouped meter is written 2+3" (re-find #"meter.count=\"2\+3\" meter.unit=\"8\"" x))
        (t/eq "eighths beamed by group: 2+3" (beams x) 2))
      (t/eq "4/4: eighths beamed by beat" (beams (mei [:voice [:measure {:meter [4 4]} "c4/.5 d4 e4 f4 g4/2"]])) 2)
      (t/eq "6/8: eighths beamed in threes" (beams (mei [:voice [:measure {:meter [6 8]} "c4/.5 d4 e4 f4 g4 a4"]])) 2)
      (t/is "a triplet of eighths is beamed inside its bracket"
            (re-find #"<tuplet[^>]*><beam>" (mei [:voice [:measure {:meter [2 4]} [:tuplet {:ratio [3 2]} "c4/.5 d4 e4"] "f4/1"]])))
      (t/eq "thin keeps the strongest beats" (mt/pitches (mt/thin 2 [:measure {:meter [4 4]} "c4/1 d4 e4 f4"])) ["c4" "e4"])
      (t/eq "thinning keeps the duration" (mt/duration (mt/thin 0.5 [:measure {:meter [4 4]} "c4/1 d4 e4 f4"])) 4)
      (let [six "c4/.5 d4 e4 f4 g4 a4"]
        (t/eq "thin in 3/4 and in 6/8 keeps different eighths"
              [(mt/pitches (mt/thin 2 [:measure {:meter [3 4]} six])) (mt/pitches (mt/thin 2 [:measure {:meter [6 8]} six]))]
              [["c4" "g4"] ["c4" "f4"]])))
    ;; ties, grace notes and metric spelling (#86)
    (let [tied [:voice [:measure {:meter [4 4]} [:rest {:dur 3}] [:note {:pitch "c4" :dur 1 :tie true}]] [:measure [:note {:pitch "c4" :dur 1}] "d4/3"]]]
      (t/eq "a tied note sounds once, as long as its pieces" (mapv (juxt :t :dur) (mt/notes tied)) [[3 2] [5 3]])
      (t/is "... and is tied in the score across the barline" (str/includes? (:mei (mt/->mei tied "t-")) "<tie ")))
    (let [g [:voice [:measure {:meter [4 4]} "c4/1" [:note {:pitch "d4" :grace true}] "e4/3"]]]
      (t/eq "a grace note takes no time" (mt/duration g) 4)
      (t/eq "... but sounds" (count (mt/notes g)) 3)
      (t/is "... written as a grace note" (str/includes? (:mei (mt/->mei g "g-")) "grace=\"unacc\""))
      (t/eq "... and leaves the next note's duration alone" (:dur (last (remove :grace (mt/notes g)))) 3))
    (let [ms (fn [m bs p d & [r]] (mapv first (mt/metric-split m bs p d r)))]
      (t/eq "a quarter off the beat over a beat: syncopation, one value" (ms [4 4] [1 2 3] 0.5 1) [1])
      (t/eq "a quarter off the beat over the middle of 4/4: two tied eighths" (ms [4 4] [1 2 3] 1.5 1) [0.5 0.5])
      (t/eq "a dotted quarter on beat 2 of 4/4 shows beat 3; on beat 2 of 3/4 it does not need to"
            [(ms [4 4] [1 2 3] 1 1.5) (ms [3 4] [1 2] 1 1.5)] [[1 0.5] [1.5]])
      (t/eq "a sixteenth over a beat: two tied sixteenths" (ms [4 4] [1 2 3] 0.75 0.5) [0.25 0.25])
      (t/eq "inside a beat any written value goes (a dotted eighth after a sixteenth)" (ms [4 4] [1 2 3] 0.25 0.75) [0.75])
      (t/eq "two and a half beats from the downbeat: a half and an eighth" (ms [4 4] [1 2 3] 0 2.5) [2 0.5])
      (t/eq "a dotted half rest in 4/4 is a half and a quarter" (ms [4 4] [1 2 3] 0 3 true) [2 1])
      (t/eq "a dotted half in 6/8" (ms [6 8] [1.5] 0 3) [3]))
    (t/is "a rest that fills its bar is a bar rest"
          (str/includes? (:mei (mt/->mei [:voice [:measure {:meter [3 4]} [:rest {:dur 3}]]] "r-")) "<mRest"))
    ;; a note's cents off its name under it, as a verse of its own (type="cents"), on the line after its staff's lyrics
    (let [micro (fn [tree] (:mei (mt/->mei tree "c-")))
          plain [:voice [:measure {:meter [2 4]} [:note {:pitch "c4" :cents 14 :dur 1}] [:note {:pitch "d4" :dur 1}]]]
          sung [:voice [:measure {:meter [2 4]} [:note {:pitch "c4" :cents 14 :dur 1 :syl "a"}] [:note {:pitch "d4" :dur 1 :syl "b" :verses [{:syl "x"}]}]]]]
      (t/is "the cents a note is off its name: a verse of type \"cents\", the first line where its staff sings nothing"
            (re-find #"<verse n=\"1\" type=\"cents\"><syl>\+14</syl></verse>" (micro plain)))
      (t/is "… after the lyrics where its staff sings two verses: line 3"
            (re-find #"<verse n=\"3\" type=\"cents\"><syl>\+14</syl></verse>" (micro sung))))))

(t/run! "mt and the heads' words"
  (fn []
    (let [motif [:seq "c4/1" "d4/1" "e4/2"]
          voice (fn [t nm] (mapv (fn [e] [(:t e) (:pitch e) (:dur e)]) (filter (fn [e] (and (= :note (:kind e)) (= nm (:voice e)))) (mt/events t))))
          voices (fn [t] [(voice t "dux") (voice t "comes")])
          comes (fn [o] (voice (mt/canon o motif) "comes"))]
      (t/eq "mt canon {:d 2 :k 7}: the same canon as mt canon 2 7"
            (voices (mt/canon {:d 2 :k 7} motif)) (voices (mt/canon 2 7 motif)))
      (t/eq "... :speed 0.5: the comes twice as slow (an augmentation canon)" (comes {:d 1 :speed 0.5}) [[1 60 2] [3 62 2] [5 64 4]])
      (t/eq "... :speed -1: the comes backwards (a crab)" (mapv second (comes {:d 0 :speed -1})) [64 62 60])
      (t/eq "... :inversion: upside down around the first pitch" (mapv second (comes {:d 0 :inversion true})) [60 58 56])
      (t/eq "... :k as an interval name" (mapv second (comes {:d 0 :k "-P5"})) [53 55 57]))
    (let [recv (fn [st args v at] ((:receive (comp/lookup "mt")) {:state st :args args :inlet 0 :value v :at at}))
          tree [:seq {:tempo 60} "c4/1" "e4/1"]
          r1 (recv nil [:play :speed 0.5] tree 0)
          sch (:sch (:state r1))
          r2 (recv (:state r1) [:play] [:speed -1] 0)]
      (t/eq "mt play speed 0.5: twice as slow (notes at 0 and 2 s)" (mapv first (filter (fn [[_ outs]] (some (fn [[o v]] (and (= 0 o) (seq v))) outs)) sch)) [0 2])
      (t/eq "... msg :speed -1: the tree backwards (e4, then c4)"
            (mapv (fn [[_ outs]] (some (fn [[o v]] (when (and (= 0 o) (seq v)) (js/Math.round (first v)))) outs))
                  (filter (fn [[_ outs]] (some (fn [[o v]] (and (= 0 o) (seq v))) outs)) (:sch (:state r2))))
            [330 262]))))

(t/run! "a tree written in the bars of another (what cac writes from a melody in measures, #323)"
  (fn []
    (let [src [:voice {:name "veu"} [:measure {:meter [3 4]} [:note {:pitch "g4" :dur 1}]]
               [:measure {:meter [3 4]} [:note {:pitch "c5" :dur 3}]] [:measure {:meter [2 4] :key "F"} [:note {:pitch "a4" :dur 2}]]]
          bars (mt/bars-of src)
          out (mt/in-bars [:piece {} [:voice {:name "alto"} [:note {:pitch "e4" :dur 5 :syl "la" :fig "6"}] [:note {:pitch "f4" :dur 2}]]] bars)
          ms (mt/measures-of out)]
      (t/eq "the bars: the upbeat as short as it is" (mapv (juxt :t :dur) bars) [[0 1] [1 3] [4 2]])
      (t/eq "the notes sound as they did" (mapv (juxt :t :dur) (mt/notes out)) [[0 5] [5 2]])
      (t/eq "measures of the other's length, and past its end one more of its meter" (mapv mt/duration ms) [1 3 2 2])
      (t/eq "with its meter and its key" (mapv (comp (juxt :meter :key) mt/attrs) ms) [[[3 4] nil] [[3 4] nil] [[2 4] "F"] [nil nil]])
      (t/eq "what is said once is on the first part" (mapv (comp (juxt :syl :fig :tie) mt/attrs) (mapcat mt/kids (take 3 ms))) [["la" "6" true] [nil nil true] [nil nil nil] [nil nil true]])
      (t/eq "a tree of no measures gives no bars, and leaves the other as it was" (mt/in-bars src (mt/bars-of [:voice {} [:note {:pitch "c4" :dur 1}]])) src))))
