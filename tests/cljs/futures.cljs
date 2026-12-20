;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · tests · futuribles from an outlet (discussion #172): what the corpus wired from an outlet, backed off to
;; the class and to anywhere, each with its why and its tail
(ns kairotic.test.futures
  (:require [kairotic.futures :as fut]
            [kairotic.futurestable :as ft]
            [kairotic.test :as t]))

(def tt {:outlets {["mtof" 0] {["osc~" 0] 3 ["phasor~" 0] 1}}
         :classes {"mtof" {["osc~" 0] 3 ["phasor~" 0] 1 ["print" 0] 2}}
         :any {["osc~" 0] 4 ["gain~" 0] 6 ["print" 0] 2}
         :next {"osc~" {[0 "gain~" 0] 5 [0 "dac~" 0] 1}}
         :args {"osc~" "220" "gain~" "0.2"}})

(defn close? [x y] (< (js/Math.abs (- x y)) 1e-9))

(t/run! "futures"
  (fn []
    (let [r (fut/ranked tt "mtof" 0)]
      (t/eq "what followed that outlet comes first" (mapv :class (take 2 r)) ["osc~" "phasor~"])
      (t/eq "... with how many times, at the level it was found" (select-keys (first r) [:n :of :level]) {:n 3 :of 4 :level :outlet})
      (t/eq "then what followed the class, then anything" (mapv :class r) ["osc~" "phasor~" "print" "gain~"])
      (t/eq "... and the chances add up to one" (close? 1 (reduce + (map :p r))) true))
    (t/eq "a class the corpus never saw still gets what follows anything" (mapv :class (fut/ranked tt "nope" 0)) ["gain~" "osc~" "print"])
    (t/eq "the tail: what came after that box most often" (fut/tail tt "osc~") {:outlet 0 :class "gain~" :inlet 0 :n 5 :of 6})
    (t/eq "... none when nothing came after it" (fut/tail tt "print") nil)
    (t/eq "a new box is written with its commonest arguments" [(fut/text-of tt "osc~") (fut/text-of tt "print")] ["osc~ 220" "print"])
    (t/eq "the first sentence of a help" (fut/first-sentence "Sine oscillator: a frequency. More here.") "Sine oscillator: a frequency")
    (t/eq "... cut short when it is long" (<= (count (fut/first-sentence (apply str (repeat 40 "word ")))) 91) true)
    (let [[f] (fut/futures tt "mtof" 0 1)]
      (t/eq "a futurible: its text, its why, its tail" [(:text f) (get-in f [:why :seen]) (:class (:tail f))]
            ["osc~ 220" "after mtof's outlet 0: 3 of 4 times in the tutorials and help" "gain~"]))
    (let [t2 {:outlets {["route" 0] {["print" 0] 1} ["route" 1] {["osc~" 0] 5}}
              :classes {"route" {["print" 0] 1 ["osc~" 0] 5}} :any {["osc~" 0] 1 ["print" 0] 1} :next {} :args {}}
          h (fut/handle-futures t2 "route" 2 5)]
      (t/eq "the single handle: each futurible from the outlet the corpus used for it, the likeliest first"
            (mapv (juxt :outlet :class) h) [[1 "osc~"] [0 "print"]])
      (t/eq "... with its why from that outlet" (get-in (first h) [:why :seen]) "after route's outlet 1: 5 of 5 times in the tutorials and help"))
    (t/eq "the table of the corpus has outlets, classes, tails and arguments"
          (every? (fn [k] (seq (get ft/table k))) [:outlets :classes :any :next :args]) true)
    (t/eq "... and its corpus says how much it counted" (pos? (get-in ft/table [:corpus :wires])) true)))
