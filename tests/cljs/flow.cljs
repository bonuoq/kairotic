;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · tests · data that flows: the same value twice changes nothing (Study 23)
(ns kairotic.test.flow
  (:require [kairotic.mt :as mt]
            [kairotic.mtboxes :as mtb]
            [kairotic.engine :as eng]
            [kairotic.components :as comp]
            [kairotic.canvas :as cv]
            [kairotic.signal :as sig]
            [kairotic.test :as t]))

(def tree (mt/expand [:voice "c4/1 e4 g4"]))
(def other (mt/expand [:voice "d4/1 f4 a4"]))

(defn play [state value at] (mtb/play {:state state :args [:play] :inlet 0 :value value :at at}))

(t/run! "flow"
  (fn []
    (let [r1 (play nil tree 0)
          r2 (play (:state r1) :bang 1)
          st (:state r2)]
      (t/is "a bang plays the tree it has" (and (:playing st) (seq (:later r2))))
      (let [r3 (play st tree 1.5)]
        (t/eq "the same tree again changes nothing (it keeps playing)" (:state r3) st)
        (t/is "and schedules nothing new" (empty? (:later r3))))
      (let [r4 (play st other 2)]
        (t/is "another tree while playing goes on with it" (and (:playing (:state r4)) (seq (:later r4))))
        (t/is "from its beginning" (= 2 (:t0 (:state r4)))))
      (t/is ":stop stops" (not (:playing (:state (play st :stop 3))))))
    (let [b (eng/tree-buffer :test tree)]
      (t/eq "a shown tree is a buffer: one stroke per note" (count (:strokes b)) 3)
      (t/is "turned into a buffer once (same tree, same buffer)" (identical? b (eng/tree-buffer :test tree))))))

(t/run! "reader~ tables"
  (fn []
    (let [d (-> cv/empty (assoc :ax {:x {:lo 0 :hi 1 :log false} :y {:lo 40 :hi 1800 :log true}})
                (assoc :strokes {:t1 {:pts [[0 110] [0.2 110]]} :t2 {:pts [[0.1 220] [0.3 330]]}
                                 :t3 {:pts [[0.5 440] [0.7 660] [0.6 550]]} :t4 {:pts [[0.9 98] [1 98]]}}))
          span (cv/x-range d) n 64
          old (vec (for [i (range n)] (cv/read-along d :x (cv/at-unit span (/ i (dec n))))))]
      (t/eq "sampling only the strokes that can pass reads the same" (sig/readings d :x span n) old)
      (t/is "the same buffer, rebuilt, gives the same table without sampling it again"
            (identical? (sig/table d :x 2 nil) (sig/table (into {} d) :x 2 nil))))))

(t/run! "^:hot in any box"
  (fn []
    (let [p {:boxes {:ha {:text "^:hot + 5"} :hb {:text "+ 5"}} :lines []}
          seen (fn [id] (get-in @eng/probe-seen [[id 0] :v]))
          send! (fn [id inlet v] (eng/fresh-instant!) (eng/deliver! p id inlet v 0))]
      (reset! eng/probes #{[:ha 0] [:hb 0]})
      (reset! eng/probe-seen {})
      (swap! eng/rt update :states dissoc :ha :hb)
      (swap! eng/hot-last dissoc :ha)
      (send! :ha 1 7)
      (t/is "^:hot + 5: nothing before a value has come on the left" (nil? (seen :ha)))
      (send! :ha 0 1)
      (t/eq "... the left inlet sends as always" (seen :ha) 8)
      (send! :ha 1 10)
      (t/eq "... and a new argument sends at once, with the last value" (seen :ha) 11)
      (send! :ha 0 :clear)
      (send! :ha 1 20)
      (t/eq "... orders are not sent again, the last value is" (seen :ha) 21)
      (send! :hb 0 1)
      (send! :hb 1 10)
      (t/eq "without ^:hot the right inlet waits" (seen :hb) 6)
      (t/is "a box of clojure.core reads ^:hot itself" (not (eng/hot-box? (comp/lookup "vector") "^:hot vector % 0")))
      (reset! eng/probes #{}))))

(t/run! "mt: a tree is material, any inlet makes it again"
  (fn []
    (let [d (comp/lookup "mt")
          rcv (fn [st inlet v] ((:receive d) {:state st :args (comp/args-for d "mt transpose 2") :inlet inlet :value v}))
          r1 (rcv nil 1 5)
          r2 (rcv (:state r1) 0 tree)
          r3 (rcv (:state r2) 1 7)
          first-pitch (fn [r] (:pitch (first (mt/notes (second (first (:out r)))))))]
      (t/is "an interval before a tree only waits" (empty? (:out r1)))
      (t/is "the tree goes out transposed by it" (some? (first-pitch r2)))
      (t/eq "a new interval transposes the last tree again, at once" (- (first-pitch r3) (first-pitch r2)) 2))))
