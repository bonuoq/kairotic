;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 92 · fold: the kernel's tests. Gives JSON: {results: [[what ok] …], notes: […]}.
(ns fold-tests (:require [kairotic.fold :as f] [clojure.edn :as edn] [clojure.string :as str]))

(def results (atom []))
(defn is [what ok] (swap! results conj [what (boolean ok)]))

(def histories (edn/read-string (.-kairoticHistories js/window)))
(defn history [id] (:changes (first (filter (fn [h] (= id (:id h))) histories))))
(defn spans [ps] (mapv (juxt :from :to) ps))
(defn titles [cs ps] (let [all (f/patches cs) pk (f/package-boxes cs)] (mapv (fn [p] (f/title pk (f/texts-of (nth all (:to p))) p)) ps)))

;; ───── a small history, written by hand ─────
(defn ch [i type m] (merge {:i i :type type :types #{type} :s (* 10 i)} m))
(def small
  [(ch 1 :structure {:made {:b1 ["osc~ 220" 0 0]}})
   (ch 2 :structure {:made {:b2 ["gain~ 0.2" 0 50]}})
   (ch 3 :structure {:wired [[:b1 0 :b2 0]]})
   (ch 4 :interface {:moved {:b2 [10 60]}})
   (ch 5 :parameter {:texts {:b2 ["gain~ 0.2" "gain~ 0.5"]} :touched [:b2]})
   (ch 6 :interface {:moved {:b1 [5 5]}})
   (ch 7 :parameter {:texts {:b2 ["gain~ 0.5" "gain~ 0.8"]} :touched [:b2]})
   (ch 8 :parameter {:texts {:b1 ["osc~ 220" "osc~ 330"]} :touched [:b1]})
   (ch 9 :mark {:label "first"})
   (ch 10 :parameter {:texts {:b1 ["osc~ 330" "osc~ 440"]} :touched [:b1]})
   (ch 11 :structure {:made {:b3 ["dac~" 0 90]}})
   (ch 12 :structure {:gone [:b3]})])

(is "every change: a piece each" (= 12 (count (f/fold small :change))))
(is "by box: a number of one box goes on through a box moved; another box begins a piece"
    (= [[1 4] [5 7] [8 8] [9 9] [10 10] [11 12]] (spans (f/fold small :box))))
(is "by type: the numbers of two boxes together, and never across the mark"
    (= [[1 4] [5 8] [9 9] [10 10] [11 12]] (spans (f/fold small :type))))
(is "passages: what lies between marks" (= [[1 8] [9 9] [10 12]] (spans (f/fold small :passage))))
(is "each says what it did: made and taken away again is nothing"
    (= ["2 boxes, 1 wire" "gain~ 0.2 → 0.8" "osc~ 220 → 330" "first" "osc~ 330 → 440" "2 changes, back where it was"]
       (titles small (f/fold small :box))))
(is "a pause cuts, at any distance"
    (let [late (mapv (fn [c] (if (> (:i c) 6) (update c :s + 1000) c)) small)]
      (and (= [[1 4] [5 6] [7 7] [8 8]] (take 4 (spans (f/fold late :box {:gap 600}))))
           (= [[1 6] [7 8]] (take 2 (spans (f/fold late :passage {:gap 600})))))))
(is "a branch that leaves is not hidden in a piece"
    (= [[1 2] [3 4]] (take 2 (spans (f/fold (assoc-in small [1 :fork] true) :box)))))
(is "changes that come first and only move boxes go with what follows"
    (let [ps (f/fold [(ch 1 :interface {:moved {:b1 [1 1]}}) (ch 2 :parameter {:texts {:b1 ["a 1" "a 2"]} :touched [:b1]})] :box)]
      (and (= [[1 2]] (spans ps)) (= :parameter (:type (first ps))) (= :b1 (:box (first ps))) (= {:moved 1} (:asides (first ps))))))
(is "the numbers of a box, with the value before" (= [{:arg 1 :points [[4 0.2] [5 0.5] [7 0.8]]}] (f/numbers :b2 small)))
(is "the changes of one box: made, wired, moved, adjusted" (= [2 3 4 5 7] (map :i (f/of-box :b2 small))))
(is "the patch at a moment"
    (= {:boxes {:b1 ["osc~ 330" 5 5] :b2 ["gain~ 0.8" 10 60]} :lines [[:b1 0 :b2 0]]} (f/patch-at small 8)))
(is "walking: by pieces, and by changes inside an open one"
    (let [ps (f/fold small :box)]
      (and (= [4 7 8] (take 3 (rest (iterate (fn [i] (f/walk ps #{} i 1)) 0))))
           (= [5 6 7 8] (take 4 (rest (iterate (fn [i] (f/walk ps #{5} i 1)) 4))))
           (= 4 (f/walk ps #{} 7 -1)) (= 0 (f/walk ps #{} 4 -1)) (= 12 (f/walk ps #{} 12 1)))))
(is "an official package comes with the box that asked for it: counted apart, not a cut"
    (let [cs [(ch 1 :structure {:made {:b1 ["tree" 0 0]}})
              (ch 2 :structure {:made {:b9 ["component" 0 0]}})
              (ch 3 :material {:touched [:b9] :event "[:data :b9 {:source \";; @kairotic/score 0.3 …"})
              (ch 4 :structure {:made {:b2 ["score" 0 50]}})]
          ps (f/fold cs :box)]
      (and (= [[1 4]] (spans ps)) (= {:package 2} (:asides (first ps))) (= ["2 boxes"] (titles cs ps)))))

;; ───── the eighteen histories ─────
(def folds (for [{:keys [id changes]} histories d f/distances] {:id id :d d :changes changes :ps (f/fold changes d)}))
(is "every distance keeps every change, in its order, with its number"
    (every? (fn [{:keys [changes ps]}] (= changes (vec (mapcat :changes ps)))) folds))
(is "a farther distance never has more pieces, and only cuts where a nearer one does"
    (every? (fn [fs] (let [cuts (map (fn [x] (set (map :from (:ps x)))) fs)] (every? (fn [[near far]] (every? near far)) (partition 2 1 cuts))))
            (partition 4 folds)))
(is "a mark is always a piece of its own"
    (every? (fn [{:keys [ps]}] (every? (fn [p] (or (= 1 (:n p)) (not-any? f/mark? (:changes p)))) ps)) folds))
(is "every piece says something" (every? (fn [{:keys [id changes ps]}] (every? (complement str/blank?) (titles changes ps))) folds))
(is "canon by box: eleven pieces, its numbers and its marks among them"
    (let [cs (history "canon") ts (titles cs (f/fold cs :box))]
      (and (= 11 (count ts)) (some #{"gain~ 0.2 → 0.8"} ts) (some #{"canon at the octave"} ts))))

(def totals (mapv (fn [d] (reduce + (for [x folds :when (= d (:d x))] (count (:ps x))))) f/distances))
(js/JSON.stringify
  (clj->js {:results @results
            :notes [(str (count histories) " histories, pieces at each distance: " (str/join ", " (map (fn [d n] (str (name d) " " n)) f/distances totals)))]}))
