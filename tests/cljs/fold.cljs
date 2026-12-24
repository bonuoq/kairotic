;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · tests · a history read at several distances (discussion #298): the pieces, what they say, one box
(ns kairotic.test.fold
  (:require [kairotic.fold :as f]
            [kairotic.test :as t]))

(defn ch [i type m] (merge {:i i :type type :types #{type} :s (* 10 i)} m))
(def small
  [(ch 1 :structure {:made {:b1 ["osc~ 220"]}})
   (ch 2 :structure {:made {:b2 ["gain~ 0.2"]}})
   (ch 3 :structure {:wired [[:b1 0 :b2 0]]})
   (ch 4 :interface {:moved {:b2 true}})
   (ch 5 :parameter {:texts {:b2 ["gain~ 0.2" "gain~ 0.5"]} :touched [:b2]})
   (ch 6 :interface {:moved {:b1 true}})
   (ch 7 :parameter {:texts {:b2 ["gain~ 0.5" "gain~ 0.8"]} :touched [:b2]})
   (ch 8 :parameter {:texts {:b1 ["osc~ 220" "osc~ 330"]} :touched [:b1]})
   (ch 9 :mark {:label "first"})
   (ch 10 :parameter {:texts {:b1 ["osc~ 330" "osc~ 440"]} :touched [:b1]})
   (ch 11 :structure {:made {:b3 ["dac~"]}})
   (ch 12 :structure {:gone [:b3]})])
(defn spans [ps] (mapv (juxt :from :to) ps))
(def says {:b1 "osc~ 440" :b2 "gain~ 0.8"})

(t/run! "fold"
  (fn []
    (t/eq "every change: a piece each" (count (f/fold small :change)) 12)
    (t/eq "by box: a number goes on through a box moved; another box begins a piece"
          (spans (f/fold small :box)) [[1 4] [5 7] [8 8] [9 9] [10 10] [11 12]])
    (t/eq "by type: the numbers of two boxes together, never across the mark"
          (spans (f/fold small :type)) [[1 4] [5 8] [9 9] [10 10] [11 12]])
    (t/eq "from mark to mark" (spans (f/fold small :passage)) [[1 8] [9 9] [10 12]])
    (t/eq "each piece says what it did; made and taken away again is nothing"
          (mapv (fn [p] (f/title #{} says p)) (f/fold small :box))
          ["2 boxes, 1 wire" "gain~ 0.2 → 0.8" "osc~ 220 → 330" "first" "osc~ 330 → 440" "2 changes, back where it was"])
    (t/eq "a pause cuts" (take 3 (spans (f/fold (mapv (fn [c] (if (> (:i c) 6) (update c :s + 1000) c)) small) :box {:gap 600}))) [[1 4] [5 6] [7 7]])
    (t/eq "... and where the caller says (another session)" (first (spans (f/fold small :box {:cut (fn [a _] (= 2 (:i a)))}))) [1 2])
    (t/eq "a point where a branch leaves is the end of a piece" (take 2 (spans (f/fold (assoc-in small [1 :fork] true) :passage))) [[1 2] [3 8]])
    (t/eq "an official package comes with the box that asked for it"
          (mapv (juxt :from :to :asides)
                (f/fold [(ch 1 :structure {:made {:b1 ["tree"]}}) (ch 2 :structure {:made {:b9 ["component"]}})
                         (ch 3 :material {:touched [:b9] :event "[:data :b9 {:source \";; @kairotic/score 0.3"}) (ch 4 :structure {:made {:b2 ["score"]}})] :box))
          [[1 4 {:package 2}]])
    (t/eq "the numbers of a box, with the value before" (f/numbers :b2 small) [{:arg 1 :points [[4 0.2] [5 0.5] [7 0.8]]}])
    (t/eq "the changes of one box: made, wired, moved, adjusted" (mapv :i (f/of-box :b2 small)) [2 3 4 5 7])
    (t/eq "... and of one inside another, by its path"
          (mapv :i (f/of-box [:b5 :b2] [(ch 1 :structure {:made {:b5 ["patch"]}}) (ch 2 :parameter {:touched [[:b5 :b2]]}) (ch 3 :parameter {:touched [[:b5 :b3]]})])) [2])))
