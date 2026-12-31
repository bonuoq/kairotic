;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · tests · what was changed by hand in a tree that came made (kairotic.retouch, #650)
(ns kairotic.test.retouch
  (:require [kairotic.mt :as mt]
            [kairotic.mtboxes :as mtb]
            [kairotic.retouch :as rt]
            [kairotic.test :as t]))

(defn- n [p d] [:note {:pitch p :dur d}])
(defn- piece [& cello]
  [:piece {:key "E minor"}
   [:voice {:name "veu"} [:measure {:meter [4 4]} (n "e5" 4)] [:measure (n "d5" 4)]]
   (into [:voice {:name "cello"}] cello)])
(def ^:private a (piece [:measure {:meter [4 4]} (n "b3" 2) (n "a3" 1) (n "g3" 1)] [:measure (n "d#4" 1) (n "e4" 3)]))
(defn- cello [d] (mapv (fn [e] [(:t e) (:dur e) (mt/pitch-name (:pitch e))]) (filter #(= "cello" (:voice %)) (mt/notes (:tree d)))))
(defn- edit [d & ops] (mtb/step d [:edit ops]))
(defn- states [d] (mapv (juxt :bar :beat :state :mine) (rt/report d)))

(t/run! "retouch"
  (fn []
    (let [d0 (rt/again nil a)
          ;; the last note of the first bar and the first of the second, by hand
          d (edit d0 [:attrs [1 0 2] {:pitch "f#3" :dur 1}] [:attrs [1 1 0] {:pitch "b3" :dur 1}])]
      (t/eq "a layer as it came: nothing by hand, and it is said once" [(:tree d0) (:layer d0) (rt/touches d0)] [a :same []])
      (t/eq "an edit keeps the layer beside it" (:layer d) a)
      (t/eq "what was changed by hand, and where" (states d) [[1 3 :kept "f#3"] [2 4 :kept "b3"]])
      (t/eq "a layer without what was edited is a new tree" (:layer (edit d [:set [] a])) nil)
      ;; the same layer again: nothing to do
      (t/eq "the same layer again: the tree as it was" (:tree (rt/again d a)) (:tree d))
      ;; another layer, the same where it was changed
      (let [b (piece [:measure {:meter [4 4]} (n "c4" 1) (n "b3" 1) (n "a3" 1) (n "g3" 1)] [:measure (n "d#4" 1) (n "f#4" 3)])
            e (rt/again d b)]
        (t/eq "another layer: what is new and what was written by hand" (cello e)
              [[0 1 "c4"] [1 1 "b3"] [2 1 "a3"] [3 1 "f#3"] [4 1 "b3"] [5 3 "f#4"]])
        (t/eq "... and none is asked about" (states e) [[1 3 :kept "f#3"] [2 4 :kept "b3"]]))
      ;; another note there; a long note there
      (let [b (piece [:measure {:meter [4 4]} (n "b3" 2) (n "a3" 2)] [:measure (n "c4" 1) (n "e4" 3)])
            e (rt/again d b) [x y] (rt/report e)]
        (t/eq "another note there: yours stays; a longer one is cut" (cello e) [[0 2 "b3"] [2 1 "a3"] [3 1 "f#3"] [4 1 "b3"] [5 3 "e4"]])
        (t/eq "... and both are asked about, with what was there and what is" [(:state x) (:was x) (:now x) (:state y) (:was y) (:now y)]
              [:asked "g3" "a longer a3" :asked "d#4" "c4"])
        (let [f (rt/settle e :mine 1)]
          (t/eq "said to stay, it is no longer asked about" (mapv :state (rt/report f)) [:asked :kept])
          (t/eq "... nor when that layer comes again, nor the first" [(mapv :state (rt/report (rt/again f b))) (mapv :state (rt/report (rt/again f a)))] [[:asked :kept] [:kept :kept]]))
        (t/eq "let go, the layer's comes back" [(cello (rt/settle e :layer 0)) (count (rt/touches (rt/settle e :layer 0)))]
              [[[0 2 "b3"] [2 2 "a3"] [4 1 "b3"] [5 3 "e4"]] 1])
        (t/eq "all let go: the layer itself" (rt/settle e :layer nil) {:tree b :layer :same})
        (t/eq "back to the first layer, nothing is lost" (cello (rt/again e a)) (cello d))
        ;; editing it again settles it
        (let [g (edit e [:attrs [1 1 0] {:pitch "g3" :dur 1}])]
          (t/eq "written again over the new layer: no longer asked" (last (states g)) [2 4 :kept "g3"]))
        (let [g (edit e [:attrs [1 1 0] {:pitch "c4" :dur 1}])]
          (t/eq "the layer's own note written again: nothing by hand there" (count (rt/touches g)) 1)))
      ;; durations, notes added and taken away
      (let [d (edit d0 [:set [1 0 0] (n "b3" 1)] [:insert [1 0 1] (n "c4" 1)] [:set [1 1 1] [:rest {:dur 3}]])
            b (piece [:measure {:meter [4 4]} (n "b3" 2) (n "g3" 2)] [:measure (n "d#4" 1) (n "e4" 3)])]
        (t/eq "a note added and one taken away stay on another layer" (cello (rt/again d b)) [[0 1 "b3"] [1 1 "c4"] [2 2 "g3"] [4 1 "d#4"]]))
      ;; the syllables and the figures of the layer stay under a note changed by hand
      (let [s (fn [syl] [:voice {:name "veu"} [:measure {:meter [2 4]} [:note {:pitch "e4" :dur 1 :syl syl}] (n "g4" 1)]])
            d (edit (rt/again nil (s "Lo")) [:attrs [0 0] {:pitch "f4" :dur 1 :syl "Lo"}])]
        (t/eq "only what was changed: the layer's syllable goes on" (mapv (juxt :syl :name) (mt/notes (:tree (rt/again d (s "Al"))))) [["Al" "f4"] [nil "g4"]]))
      ;; attributes, voices, a layer with fewer measures
      (let [d (edit d0 [:attrs [] {:key "E minor" :tempo 56}] [:attrs [1 0] {:meter [4 4] :key "G major"}])
            t2 (:tree (rt/again d (piece [:measure {:meter [4 4]} (n "c4" 4)] [:measure (n "e4" 4)])))]
        (t/eq "the attributes written by hand stay" [(:tempo (mt/attrs t2)) (:key (mt/attrs (mt/node-at t2 [1 0])))] [56 "G major"]))
      (let [d (edit d0 [:insert [2] [:voice {:name "bass"} [:measure {:meter [4 4]} (n "e2" 4)] [:measure (n "b2" 4)]]])
            b (piece [:measure {:meter [4 4]} (n "c4" 4)] [:measure (n "e4" 4)])]
        (t/eq "a voice added by hand stays beside the new layer" (mapv #(:name (mt/attrs %)) (mt/voices-of (:tree (rt/again d b)))) ["veu" "cello" "bass"])
        (t/eq "a voice taken away stays away" (mapv #(:name (mt/attrs %)) (mt/voices-of (:tree (rt/again (edit d0 [:remove [0]]) b)))) ["cello"]))
      (let [b (piece [:measure {:meter [4 4]} (n "b3" 2) (n "a3" 1) (n "g3" 1)]) e (rt/again d b)]
        (t/eq "a measure the layer no longer has: it waits" (mapv :state (rt/report e)) [:kept :waiting])
        (t/eq "... and comes back with it" (cello (rt/again e a)) (cello d)))
      (let [three (edit d0 [:insert [1 2] [:measure (n "e3" 4)]]) b (piece [:measure {:meter [4 4]} (n "c4" 4)] [:measure (n "e4" 4)]) e (rt/again three b)]
        (t/eq "measures of your own: the voice is yours, and asked about" [(count (cello e)) (mapv :state (rt/report e))] [6 [:asked]]))
      ;; a tuplet of the layer where a note was written
      (let [trip [:tuplet {:ratio [3 2]} (n "a3" 1) (n "g3" 1) (n "f#3" 1)] e (rt/again d (piece [:measure {:meter [4 4]} (n "b3" 2) trip] [:measure (n "d#4" 1) (n "e4" 3)]))]
        (t/eq "a tuplet there is not cut in two: yours stays" [(last (take 2 (cello e))) (mt/problems (:tree e))] [[3 1 "f#3"] []]))
      ;; the code of the work says it
      (t/eq "the code of the box says the layer" (some? (re-find #"\(layer! :b1 \{:layer :same\}\)" (last ((:code mtb/model) :b1 d0)))) true))))
