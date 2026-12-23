;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · tests · patterns (kairotic.patterns): the #pat/… readers, seeded streams, pbind, pitches
(ns kairotic.test.patterns
  (:require [kairotic.patterns :as pat]
            [kairotic.canvas :as cv]
            [kairotic.mt]
            [kairotic.test :as t]))

(defn evs [m opts n] (vec (take n (pat/pbind-events m opts))))

(t/run! "patterns: seeded randomness"
  (fn []
    (let [a (pat/rng 7) b (pat/rng 7) c (pat/rng 8)
          xs (vec (repeatedly 5 a)) ys (vec (repeatedly 5 b)) zs (vec (repeatedly 5 c))]
      (t/eq "the same seed gives the same numbers" xs ys)
      (t/is "another seed, other numbers" (not= xs zs))
      (t/is "numbers in [0, 1)" (every? (fn [x] (and (>= x 0) (< x 1))) (concat xs zs))))
    (let [r (pat/rng :x)]
      (t/is "whole ends give whole numbers, both ends included"
            (let [vs (repeatedly 400 (fn [] (pat/rand-in r 0 3)))] (and (every? pat/whole? vs) (= #{0 1 2 3} (set vs))))))
    (t/eq "a shuffle keeps the elements" (sort (pat/shuffled (pat/rng 1) [1 2 3 4 5])) [1 2 3 4 5])))

(t/run! "patterns: reading a pbind"
  (fn []
    (let [m (pat/read-spec "{:degree #pat/seq [0 2 4] :dur #pat/choose [0.25 0.5] :root #pat/hold [4 [:c :g]] :c #pat/chord [0 4 7]}")]
      (t/eq "#pat/… become generators" (:degree m) (pat/gen :seq [0 2 4]))
      (t/eq "... with their arguments" (:pat/args (:root m)) [4 [:c :g]])
      (t/is "a good map has no problems" (empty? (pat/problems m)))
      (t/eq "written back as the same text it reads from" (pat/read-spec (pat/spec->source m)) m))
    (t/eq "ratios read as numbers" (:dur (pat/read-spec "{:dur [1/4 1/2]}")) [0.25 0.5])
    (t/throws "an unknown tag does not read" (fn [] (pat/read-spec "{:a #pat/nope [1]}")))
    (t/is "a generator with bad arguments is a problem" (seq (pat/problems (pat/read-spec "{:a #pat/white [0]}"))))
    (t/is "keys must be keywords" (seq (pat/problems {"a" 1})))
    (t/is "a vector is not a pbind" (seq (pat/problems [1 2])))))

(t/run! "patterns: pbind"
  (fn []
    (let [e (evs {:degree [0 2 4] :dur [1 0.5]} {:seed 0 :repeat 1} 10)]
      (t/eq "a pass lasts as long as its longest sequence; the shorter one starts again" (mapv :dur e) [1 0.5 1])
      (t/eq "... with the values of the longest in order" (mapv :degree e) [0 2 4]))
    (t/eq "repeat: passes" (mapv :degree (evs {:degree [0 1]} {:seed 0 :repeat 3} 10)) [0 1 0 1 0 1])
    (let [m {:degree [0 1 2 3 4] :dur [1 0.5 0.25] :amp [0.2 0.8]}
          e (evs m {:seed 0 :repeat :inf} 60)
          round (fn [k] (mapv (fn [i] (let [v (get m k)] (nth v (mod i (count v))))) (range 60)))]
      (t/eq "a loop goes on where each key was: the durations do not start again with the degrees" (mapv :dur e) (round :dur))
      (t/eq "... nor the amps" (mapv :amp e) (round :amp))
      (t/eq "... and passes that are counted go on too" (evs m {:seed 0 :repeat 3} 99) (vec (take 15 e))))
    (t/eq "a rhythm stays whole over any number of degrees"
          (mapv :dur (evs {:degree [0 2 4 7] :dur (pat/gen :euclid [3 8])} {:seed 0 :repeat :inf} 9)) [1.5 1.5 1 1.5 1.5 1 1.5 1.5 1])
    (t/eq "a tree's notes go round over another key in the same way"
          (mapv (juxt :midinote :dur) (evs {:tree [:voice "c4/1 d4"] :dur [1 2 3]} {:seed 0 :repeat 2} 9)) [[60 1] [62 2] [60 3] [62 1] [60 2] [62 3]])
    (t/eq "loop (:inf): for ever" (count (evs {:degree [0 1]} {:seed 0 :repeat :inf} 50)) 50)
    (t/eq "a constant stays in every event" (mapv :amp (evs {:degree [0 1] :amp 0.3} {:seed 0 :repeat 1} 5)) [0.3 0.3])
    (t/eq "only constants: one event" (evs {:degree 2} {:seed 0 :repeat 1} 5) [{:degree 2}])
    (t/eq "nested vectors are flattened" (mapv :d (evs {:d [[0 1] 2]} {:seed 0 :repeat 1} 5)) [0 1 2])
    (t/eq "an endless key makes it endless" (count (evs {:degree (pat/gen :white [0 7]) :dur [1 2]} {:seed 0 :repeat 1} 30)) 30)
    (let [m {:degree (pat/gen :choose [0 2 4 7]) :amp (pat/gen :white [0.1 0.9])}
          a (evs m {:seed 5 :repeat 1} 12)]
      (t/eq "the same seed, the same events" a (evs m {:seed 5 :repeat 1} 12))
      (t/is "another seed, other events" (not= a (evs m {:seed 6 :repeat 1} 12)))
      (t/eq "each key has its own seed: changing one key leaves the others as they were"
            (mapv :amp a) (mapv :amp (evs (assoc m :degree (pat/gen :choose [9 10])) {:seed 5 :repeat 1} 12))))
    (t/eq "a generator inside a vector gives a new value each time it comes round"
          (mapv :d (filter (fn [e] (not= 0 (:d e))) (evs {:d [0 (pat/gen :series [1 1])] :x (vec (range 8))} {:seed 0 :repeat 1} 8))) [1 2 3 4])
    (t/eq "#pat/shuffle: every pass has every element"
          (mapv sort (partition 4 (map :d (evs {:d (pat/gen :shuffle [1 2 3 4])} {:seed 3 :repeat 3} 12)))) [[1 2 3 4] [1 2 3 4] [1 2 3 4]])
    (t/eq "#pat/series with n: a pass of n" (mapv :d (evs {:d (pat/gen :series [0 2 4])} {:seed 0 :repeat 1} 9)) [0 2 4 6])
    (t/is "#pat/walk stays between its bounds"
          (every? (fn [e] (<= -2 (:d e) 2)) (evs {:d (pat/gen :walk [0 1 -2 2])} {:seed 1 :repeat 1} 200)))
    (t/eq "#pat/chord is one value" (mapv :d (evs {:d (pat/gen :chord [0 4 7]) :x [1 2]} {:seed 0 :repeat 1} 5)) [[0 4 7] [0 4 7]])
    (t/eq "#pat/hold follows the beats, not the events"
          (mapv :root (evs {:dur [1 1 2] :root (pat/gen :hold [2 [:c :g]])} {:seed 0 :repeat 2} 6)) [:c :c :g :c :c :g])
    (t/eq "a lazy seq (from code) cycles when it is finite" (mapv :d (evs {:d (map inc (range 3)) :x [0 0 0 0 0]} {:seed 0 :repeat 1} 9)) [1 2 3 1 2])
    (let [p (pat/pbind-pattern {:degree [0 1]} {:seed 2})]
      (t/is "a pattern value" (pat/pattern? p))
      (t/eq "each stream starts again" (vec (pat/events p)) (vec (pat/events p)))
      (t/eq "the same source and seed: the same key" (:key p) (:key (pat/pbind-pattern {:degree [0 1]} {:seed 2})))
      (t/is "another seed: another key" (not= (:key p) (:key (pat/pbind-pattern {:degree [0 1]} {:seed 3})))))
    (t/eq "a summary" (pat/summary {:degree [0 2 4] :dur 0.5}) "2 keys · 3 events a pass")))

(t/run! "patterns: code"
  (fn []
    (let [env (pat/code-env (pat/rng 1) 1 1 (volatile! false))]
      (t/eq "pbind in code takes lazy sequences" (count (take 7 ((:pbind env) {:d ((:pwhite env) 0 9) :dur 0.25}))) 7)
      (t/eq "pseq with repeats" (vec ((:pseq env) [1 2] 2)) [1 2 1 2])
      (t/eq "pseries" (vec ((:pseries env) 0 3 4)) [0 3 6 9]))
    (t/eq "what code returns: phrases are flattened" (vec (pat/flat-events [[{:a 1} {:a 2}] {:a 3}] 0 1)) [{:a 1} {:a 2} {:a 3}])
    (t/eq "... and a map is a pbind" (mapv :a (pat/flat-events {:a [1 2]} 0 1)) [1 2])
    (let [f (fn [{:keys [rand-int]}] (repeatedly 6 (fn [] {:d (rand-int 100)})))
          p (pat/code-pattern f {:seed 4 :source "x"})]
      (t/eq "seeded: every stream of a code pattern is the same" (vec (pat/events p)) (vec (pat/events p)))
      (t/is "another seed, another stream" (not= (vec (pat/events p)) (vec (pat/events (pat/code-pattern f {:seed 5 :source "x"}))))))))

(t/run! "patterns: the passes of code"
  (fn []
    (let [ds (fn [f rep n] (mapv :d (take n (pat/events (pat/code-pattern f {:seed 4 :repeat rep :source "x"})))))
          by-hand (fn [_] [{:d 1} [{:d 2} {:d 3}]])]
      (t/eq "events written by hand: once" (ds by-hand 1 9) [1 2 3])
      (t/eq "... as many passes as asked" (ds by-hand 2 9) [1 2 3 1 2 3])
      (t/eq "... and in a loop, for ever" (ds by-hand :inf 8) [1 2 3 1 2 3 1 2])
      (t/eq "one map is a pbind, its passes counted once" (ds (fn [_] {:d [1 2]}) 2 9) [1 2 1 2])
      (t/eq "a (pbind m) takes the passes of the box: they are not counted twice" (ds (fn [{:keys [pbind]}] (pbind {:d [1 2]})) 2 9) [1 2 1 2])
      (t/eq "... also inside a lazy sequence" (ds (fn [{:keys [pbind]}] (for [i [0 1]] (pbind {:d [i 5]}))) 2 20) [0 5 0 5 1 5 1 5])
      (t/eq "phrases of one pass each go round together"
            (ds (fn [{:keys [pbind]}] (concat (pbind {:d [1 2]} 1) (pbind {:d [7]} 1))) :inf 7) [1 2 7 1 2 7 1])
      (t/eq "code that gives nothing ends, also in a loop" (ds (fn [_] []) :inf 5) []))
    (let [f (fn [{:keys [rand-int]}] (repeatedly 4 (fn [] {:d (rand-int 1000)})))
          p (pat/code-pattern f {:seed 4 :repeat :inf :source "x"}) e (vec (take 8 (pat/events p)))]
      (t/is "each pass draws again" (not= (take 4 e) (drop 4 e)))
      (t/eq "... the same for everyone" e (vec (take 8 (pat/events p)))))))

(t/run! "patterns: pitch"
  (fn []
    (t/eq "degree 0 at octave 5 is c4" (pat/midis {:degree 0}) [60])
    (t/eq "degrees of the major scale, and the next octave" (pat/midis {:degree [0 2 4 7]}) [60 64 67 72])
    (t/eq "negative degrees go down" (pat/midis {:degree -1}) [59])
    (t/eq "a scale by name, a root, an octave" (pat/midis {:degree 2 :scale :minor :root :d :octave 4}) [53])
    (t/eq "a scale as semitones" (pat/midis {:degree 1 :scale [0 3.5 7]}) [63.5])
    (t/eq "a fractional degree glides between steps" (pat/midis {:degree 0.5}) [61])
    (t/eq "notes as MIDI, names and keywords" (pat/midis {:note [69 "c4" :e4]}) [69 60 64])
    (t/eq "a name without octave takes :octave" (pat/midis {:note :g :octave 3}) [43])
    (t/eq ":transpose" (pat/midis {:note 60 :transpose 7}) [67])
    (t/eq "Hz" (pat/hz {:note 69}) [440])
    (t/eq ":freq is in Hz" (pat/hz {:freq [220 330]}) [220 330])
    (t/eq "a rest plays nothing" (pat/hz {:degree :rest}) [])
    (t/eq "nil is a silence too" (pat/hz {:degree nil}) [])
    (t/is "... and is a rest" (and (pat/rest? {:freq nil}) (pat/rest? {:note nil :dur 1})))
    (t/is "an event with no pitch key is not a rest" (not (pat/rest? {:amp 0.2})))
    (t/eq "nil in a pbind vector" (mapv pat/rest? (take 3 (pat/pbind-events {:degree [0 nil 4]} {:seed 0 :repeat 1}))) [false true false])
    (t/is "{:type :rest} is a rest" (pat/rest? {:type :rest :dur 1}))
    (t/eq "no pitch: nil" (pat/hz {:amp 0.2}) nil)
    (t/eq "sustain: dur × legato (0.8)" (pat/sustain {:dur 2}) 1.6)
    (t/eq "... or :sustain" (pat/sustain {:dur 2 :sustain 0.5}) 0.5)
    (t/eq "dur defaults to 1" (pat/dur-of {}) 1)))

(defn rnotes
  "The notes of a render as [at dur midi back?] (rounded), in order."
  [t] (vec (for [[_ a] (rest (rest t))] [(:at a) (:dur a) (js/Math.round (cv/hz->midi (:hz a))) (boolean (:back a))])))

(t/run! "patterns: render (time maps, discussion #93)"
  (fn []
    (let [p (pat/pbind-pattern {:degree [0 2 4 5] :dur 1 :legato 1} {:seed 0 :repeat 1})]
      (t/eq "the identity: each note where it is, as long as its span"
            (rnotes (pat/render-tree p {:from 0 :to 4})) [[0 1 60 false] [1 1 64 false] [2 1 67 false] [3 1 69 false]])
      (t/eq "a window cuts what lies outside it"
            (rnotes (pat/render-tree p {:from 1 :to 2.5})) [[1 1 64 false] [2 0.5 67 false]])
      (t/eq "twice as slow: every note twice as long"
            (rnotes (pat/render-tree p {:maps [[[0 0] [8 4]]]})) [[0 2 60 false] [2 2 64 false] [4 2 67 false] [6 2 69 false]])
      (t/eq "backwards: the phrase in reverse, each note entered from its end"
            (rnotes (pat/render-tree p {:maps [[[0 4] [4 0]]]})) [[0 1 69 true] [1 1 67 true] [2 1 64 true] [3 1 60 true]])
      (t/eq "flat: the note it is in is held"
            (rnotes (pat/render-tree p {:maps [[[0 0.5] [3 0.5]]]})) [[0 3 60 false]])
      (t/eq "a vertical step cuts: what no longer sounds ends, what is there starts"
            (rnotes (pat/render-tree p {:maps [[[0 0] [1 1] [1 3] [2 4]]]})) [[0 1 60 false] [1 1 69 false]])
      (t/eq "... and a note that still sounds across the cut goes on"
            (rnotes (pat/render-tree p {:maps [[[0 0] [0.5 0.5] [0.5 0.7] [1 1]]]})) [[0 1 60 false]])
      (let [t (pat/render-tree p {:maps [[[0 0] [4 4]] [[2 0] [6 2]]]})]
        (t/eq "two strokes: two layers of the same pattern (a canon by augmentation)"
              (rnotes t) [[0 1 60 false] [1 1 64 false] [2 1 67 false] [2 2 60 false] [3 1 69 false] [4 2 64 false]])
        (t/eq "... each note says its layer" (mapv (comp :layer second) (rest (rest t))) [1 1 1 2 1 2]))
      (t/is "a render is a tree a canvas hz can show" (empty? (kairotic.mt/errors (pat/render-tree p {:from 0 :to 4})))))
    (let [p (pat/pbind-pattern {:degree [0 (pat/gen :chord [0 4]) :rest 2] :dur 1 :amp [0.5 1 0 0] :pan [-1 0.5 0 0] :art [:leg :stac :leg :stac]} {:seed 0 :repeat 1})
          t (pat/render-tree p {:from 0 :to 4 :tex :art})
          looks (mapv (comp :look second) (rest (rest t)))]
      (t/eq "a chord: one note per pitch; a rest: nothing" (count looks) 4)
      (t/eq ":amp is the weight, :pan the gradient, the values of :art textures"
            looks [{:w 1.6 :pan -1} {:w 2.8 :pan 0.5 :tex :dash} {:w 2.8 :pan 0.5 :tex :dash} {:w 0.4 :tex :dash}])
      (t/eq "the other keys travel with each note" (:ev (second (nth t 2))) {:art :leg}))))

(t/run! "canvas: how a stroke looks"
  (fn []
    (t/eq "a look keeps only what can be drawn" (cv/sane-look {:w 9 :pan 0.25 :tex :wavy :tone :kairos :x 1}) {:w 4 :pan 0.25 :tone :kairos})
    (t/eq "... and nothing when it changes nothing" (cv/sane-look {:w 1 :pan 0}) nil)
    (let [d (cv/step cv/empty [:stroke :t1 [[0 440] [1 440]] {:w 2 :tex :dot}])]
      (t/eq "a stroke keeps its look" (get-in d [:strokes :t1 :look]) {:w 2 :tex :dot})
      (t/eq "... in its source, and reads it back" (:strokes (cv/read-source cv/empty (cv/->source d))) (:strokes d))
      (t/eq "... a new look is a difference" (cv/diff d (assoc-in d [:strokes :t1 :look] {:w 3})) [[:stroke :t1 [[0 440] [1 440]] {:w 3}]])
      (t/is "... and it is drawn: weight and texture" (re-find #"stroke-width:6;stroke-dasharray:0.1 12" (cv/look-path "b1" "t1" (cv/geom cv/empty 0) [[0 440] [1 440]] "M0 0" {:w 2 :tex :dot} false))))
    (t/eq "a tree note's :look reaches its stroke" (get-in (kairotic.mt/->strokes [:par [:note {:at 0 :dur 1 :hz 440 :look {:w 2}}]]) [:strokes :t1 :look]) {:w 2})))

(t/run! "patterns: rhythms (as @kairotic/rhythm makes them)"
  (fn []
    (t/eq "Bjorklund: the cinquillo" (pat/bjorklund 5 8) [1 0 1 1 0 1 1 0])
    (t/eq "a pulse lasts as in a necklace's bar: an eighth for 8, a sixteenth for 16, an eighth of 12/8 for 12"
          (mapv pat/pulse-beats [8 16 12 5]) [0.5 0.25 0.5 0.5])
    (let [e (evs (pat/read-spec "{:dur #pat/euclid [3 8] :degree [0 2 4 5]}") {:seed 0 :repeat 1} 8)]
      (t/eq "in :dur, the lengths between onsets (3 3 2 eighths), round again" (mapv :dur e) [1.5 1.5 1 1.5])
      (t/eq "... the other keys go on note by note: talea and color" (mapv :degree e) [0 2 4 5]))
    (t/eq "a rotation: from its first onset" (mapv :dur (evs (pat/read-spec "{:dur #pat/euclid [3 8 1]}") {:seed 0 :repeat 1} 3)) [1.5 1 1.5])
    (t/eq "box notation, and a pulse given" (mapv :dur (evs (pat/read-spec "{:dur #pat/necklace [\"x..x..x...x.x...\" 1]}") {:seed 0 :repeat 1} 5)) [3 3 4 2 4])
    (t/eq "pulses (four pulses: a quarter each)" (mapv :dur (evs (pat/read-spec "{:dur #pat/pulses [1 0 1 1]}") {:seed 0 :repeat 1} 3)) [2 1 1])
    (let [e (evs (pat/read-spec "{:pulse #pat/euclid [3 8] :dur 0.5 :degree [0 1 2]}") {:seed 0 :repeat 1} 8)]
      (t/eq "in another key, the pulses one by one" (mapv :pulse e) [1 0 0 1 0 0 1 0])
      (t/eq "... and :pulse 0 is a silence" (mapv pat/rest? e) [false true true false true true false true]))
    (let [ds (fn [seed] (mapv :dur (evs (pat/read-spec "{:dur #pat/chance [3 8]}") {:seed seed :repeat 2} 6)))]
      (t/eq "chance: k onsets a pass, the pass a bar (4 beats)" (reduce + (take 3 (ds 1))) 4)
      (t/eq "... the same seed, the same draws" (ds 1) (ds 1)))
    (t/is "bad arguments are a problem" (seq (pat/problems (pat/read-spec "{:dur #pat/euclid [3]}"))))
    (t/is "... and box notation must be one" (seq (pat/problems (pat/read-spec "{:dur #pat/necklace \"x.y\"}"))))
    (t/eq "a pass of a rhythm in :dur is its onsets; in another key its pulses"
          [(pat/static-period (pat/gen :euclid [3 8]) :dur) (pat/static-period (pat/gen :euclid [3 8]) :pulse)] [3 8])))

(t/run! "patterns: a tree as the events (#450)"
  (fn []
    (let [e (pat/tree-events [:voice "c4/1 e4/0.5 g4/1.5"])]
      (t/eq "a melody's notes, in order" (mapv :midinote e) [60 64 67])
      (t/eq "... :dur the time to the next onset, the last to the end" (mapv :dur e) [1 0.5 1.5])
      (t/eq "... :sustain how long each sounds" (mapv :sustain e) [1 0.5 1.5]))
    (let [e (pat/tree-events [:par [:voice "c5/2"] [:voice "c4/1 g3/1"]])]
      (t/eq "two voices: notes that start together at :dur 0" (mapv (juxt :midinote :dur :sustain) e) [[72 0 2] [60 1 1] [55 1 1]])
      (t/eq "... each with its voice by its order" (mapv :voice e) [0 1 1])
      (t/eq "... and only some voices" (mapv :midinote (pat/tree-events [:par [:voice "c5/2"] [:voice "c4/1 g3/1"]] [1])) [60 55]))
    (t/eq "a tree that does not begin at 0: a silence first"
          (mapv (juxt :type :dur) (take 2 (pat/tree-events [:voice "r/1 c4/1"]))) [[:rest 1] [nil 1]])
    (let [m (pat/read-spec "{:tree [:voice \"c4/1 d4 e4 f4\"] :dur #pat/euclid [3 8]}")
          e (evs m {:seed 0 :repeat 1} 8)]
      (t/is "a pbind with a tree has no problems" (empty? (pat/problems m)))
      (t/eq "the tree's pitches" (mapv :midinote e) [60 62 64 65])
      (t/eq "... on another key's rhythm: a talea over a color" (mapv :dur e) [1.5 1.5 1 1.5])
      (t/eq "written back as the same text" (pat/read-spec (pat/spec->source m)) m))
    (t/eq "a constant goes over every note" (mapv :pan (evs {:tree [:voice "c4/1 d4"] :pan 0.5} {:seed 0 :repeat 1} 5)) [0.5 0.5])
    (t/eq "a pass is the tree's notes, repeat times" (count (evs {:tree [:voice "c4/1 d4 e4"]} {:seed 0 :repeat 2} 20)) 6)
    (t/is "a :tree that is not a tree is a problem" (seq (pat/problems {:tree 42})))
    (t/eq "the summary counts its notes" (pat/summary {:tree [:voice "c4/1 d4 e4"]}) "1 key · 3 events a pass")
    (let [p (pat/pbind-pattern {:tree [:voice "c4/1 e4 g4"]} {:seed 0 :repeat 1})
          back (rnotes (pat/render-tree p {:from 0 :to 3}))]
      (t/eq "render draws it back: the way there and back" (mapv (fn [[at _ m]] [at m]) back) [[0 60] [1 64] [2 67]]))))

(t/run! "patterns: holes, values that change while it plays (#84)"
  (fn []
    (let [pt (fn [src in] (pat/pbind-pattern (pat/read-spec src) {:seed 1 :repeat :inf :in in}))
          ;; k events of src, then n more with its holes holding in: [event keys, onset]
          then (fn [src k in n ks]
                 (let [p (pt src {}) s (pat/events p) b (reduce + (map pat/dur-of (take k s)))
                       es (take n (pat/refill p (pt src in) (drop k s)))]
                   (mapv (fn [e on] (conj (mapv e ks) on)) es (reductions + b (map pat/dur-of es)))))
          both "{:note #pat/in [:pitches [60 62 64]] :dur #pat/in [:rhythm [1 0.5]] :amp #pat/white [0 9]}"]
      (t/eq "until something fills it, what is written" (mapv (juxt :note :dur) (take 4 (pat/events (pt both {})))) [[60 1] [62 0.5] [64 1] [60 0.5]])
      (t/eq "its names, in order: not those in a comment or a string"
            (pat/hole-names "pbind" "{:note #pat/in [:a [1]] ; #pat/in [:no 1]\n :x \"#pat/in [:no 1]\" :dur #pat/in [ :b 1] :y #pat/in [:a 2]}") [:a :b])
      (t/eq "... in a pattern's code" (pat/hole-names "pattern" "(pbind {:note (in :a [1]) :dur (in :b 1)}) ; (in :no 1)") [:a :b])
      (t/eq "new pitches: from the next note, where they would be had they always been there"
            (then "{:note #pat/in [:p [60 62 64]] :dur 1}" 5 {:p [70 72 74 76]} 4 [:note]) [[72 5] [74 6] [76 7] [70 8]])
      (t/eq "... the other keys go on as they were"
            (mapv first (then both 5 {:pitches [1 2]} 6 [:amp])) (mapv :amp (take 6 (drop 5 (pat/events (pt both {}))))))
      (t/eq "a new rhythm keeps its place in the bar: the note it finds lasts until its next onset"
            (then "{:dur #pat/in [:r #pat/pulses [1 0 0 1 0 0 1 0]]}" 4 {:r [1 0 1 0 1 0 0 0]} 5 [:dur]) [[0.5 5.5] [2 6] [1 8] [1 9] [2 10]])
      (t/eq "... also without its first onset"
            (mapv second (then "{:dur #pat/in [:r #pat/pulses [1 0 0 1 0 0 1 0]]}" 4 {:r [0 0 0 1 0 0 1 0]} 4 [:dur])) [5.5 7 9.5 11])
      (t/eq "a number for a list" (then both 3 {:rhythm 0.25} 3 [:dur]) [[0.25 2.5] [0.25 2.75] [0.25 3]])
      (t/eq "a tree gives its pitches to :note and its durations to :dur, a chord one value"
            (mapv (juxt :note :dur) (take 4 (pat/events (pt both {:pitches [:voice "c4/1" [:chord "e4/1" "g4/1"] "a4/2"] :rhythm [:voice "c4/1" [:chord "e4/1" "g4/1"] "a4/2"]}))))
            [[60 1] [[64 67] 1] [69 2] [60 1]])
      (t/eq "a rhythm as necklace and euclid send it: measures, pulses, an :rtm map, a tree, box notation"
            (distinct (for [r [{:n 8 :k 3 :onsets [0 3 6] :intervals [3 3 2]} [1 0 0 1 0 0 1 0] {:shares [3 3 2]} "x..x..x."
                               [:voice [:measure {:meter [4 4]} [:rtm {:shares [3 3 2]}]]]]]
                        (mapv :dur (take 3 (pat/events (pt both {:rhythm r}))))))
            [[1.5 1.5 1]])
      (t/eq "a hole inside a generator" (mapv :x (take 4 (pat/events (pt "{:x [0 #pat/in [:top 7]]}" {:top 9})))) [0 9 0 9])
      (t/is "... random values, the same every time" (let [v (fn [] (mapv :x (take 9 (pat/events (pt "{:x #pat/white [0 #pat/in [:hi 7]]}" {:hi 99})))))] (and (= (v) (v)) (some #(> % 7) (v)))))
      (t/eq "what a key cannot take is a problem" (mapv some? (let [m (pat/read-spec both)] [(pat/hole-problem m :rhythm 0) (pat/hole-problem m :rhythm [:c]) (pat/hole-problem m :rhythm 0.5) (pat/hole-problem m :pitches [:voice "c4"])]))
            [true true false false])
      (t/is "a hole needs its value; :set is not a name" (every? (fn [s] (seq (pat/problems (pat/read-spec s)))) ["{:a #pat/in [:x]}" "{:a #pat/in [:set 1]}" "{:dur #pat/in [:r 0]}"]))
      (t/eq "written back as the same text" (pat/read-spec (pat/spec->source (pat/read-spec both))) (pat/read-spec both))
      (t/is "another pattern does not go on from this one" (nil? (pat/refill (pt both {}) (pt "{:note #pat/in [:pitches [1]]}" {}) (pat/events (pt both {})))))
      (t/eq "render draws what the holes hold" (mapv (fn [[at _ m]] [at m]) (rnotes (pat/render-tree (pt "{:note #pat/in [:p [60]] :dur 1}" {:p [62 64]}) {:from 0 :to 2}))) [[0 62] [1 64]]))
    (let [f (fn [{:keys [pbind in]}] (map (fn [e] (assoc e :amp 5)) (concat (pbind {:note (in :p [60 62 64]) :dur 1} 1) [{:note 1 :dur (in :d 2)}])))
          p (fn [in] (pat/code-pattern f {:seed 3 :repeat :inf :source "(in :p) (in :d)" :in in}))]
      (t/eq "in a pattern's code, also through a map and in events by hand; and the next pass"
            (mapv (juxt :note :dur :amp) (take 5 (pat/refill (p {}) (p {:p [70 71] :d 0.5}) (drop 2 (pat/events (p {}))))))
            [[70 1 5] [1 0.5 5] [70 1 5] [71 1 5] [70 1 5]]))))
