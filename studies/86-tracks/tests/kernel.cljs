;; SPDX-License-Identifier: MPL-2.0
;; Study 86 · tracks: the kernel's tests, on the example work (../example.edn). Returns {results, notes} as JSON.
(ns tracks-test (:require [clojure.edn :as edn] [kairotic.tracks :as t]))

(def work (edn/read-string (.-kairoticExample js/window)))
(def results (atom []))
(def notes (atom []))
(defn is [what ok] (swap! results conj [what (boolean ok)]))

(def host-ns (t/nodes work "main"))
(def host (t/patch-at host-ns (t/front host-ns)))
(def src (t/nodes work "source"))
(def src-spine (t/spine src))

;; the lines and the host
(is "the work's lines: main first, then by creation" (= ["main" "source" "filter" "pulse"] (t/line-ids work)))
(is "a `patch @name` box names its line" (and (= "source" (t/ref-of "patch @source")) (nil? (t/ref-of "osc~ 220"))
                                              (= "source" (t/line-by-ref work "source"))))
(is "the host's tracks: its three `patch @name` boxes, top to bottom, each with its line"
    (= [[:b1 "source"] [:b3 "pulse"] [:b2 "filter"]] (mapv (juxt :box :line) (t/tracks work host))))
(is "the sequence is the data of the host's `sequence` box" (and (= :b5 (t/sequence-box host)) (= 16 (:length (t/sequence-of host)))))

;; a line as a track
(is "the source's newest point is the end of its newest segment, the branch that goes on from its end"
    (= ["s3" 4] (t/front src)))
(is "its spine: the root's start, then a point after each event on the way to its newest point (9 + 4)"
    (and (= 14 (count src-spine)) (= ["s1" 0] (first src-spine)) (= ["s3" 4] (last src-spine))))
(is "the patch of a line at a point is its events played to there"
    (let [p (t/patch-at src ["s1" 4])] (and (= #{:b1 :b2} (set (keys (:boxes p)))) (= [[:b1 0 :b2 0]] (:lines p)))))
(is "… on a branch, the events of the trunk up to where it leaves, then its own"
    (= "osc~ 165" (get-in (t/patch-at src ["s2" 1]) [:boxes :b1 :text])))
(is "a point's height is its place in the spine" (= {:h 4} (t/height src src-spine ["s1" 4])))
(is "a point of a branch stands at the height where its branch leaves the spine, marked off it"
    (= {:h 4 :off true} (t/height src src-spine ["s2" 3])))
(let [ss (t/snapshots src src-spine)]
  (is "the snapshots on the spine, with their height and label" (= [["drone" 4] ["beating" 7] ["thick" 10] ["open fifth" 13]] (mapv (juxt :label :h) ss))))
(is "the branches that leave the spine: the fifth, at the drone, with its four events"
    (= [{:h 4 :seg "s2" :events 4 :label ""}] (t/branches src src-spine)))

;; the sequence
(is "at time 0 each track stands at its first key" (= {:b1 ["s1" 4] :b2 ["f1" 6] :b3 ["p1" 4]} (t/pins-at work host 0)))
(is "a key holds until the next: at 5 the source is beating, the filter still dark"
    (= {:b1 ["s1" 7] :b2 ["f1" 6] :b3 ["p1" 4]} (t/pins-at work host 5)))
(is "at 9 the source is on its branch, the fifth" (= ["s2" 4] (get (t/pins-at work host 9) :b1)))
(let [h2 (t/step host [:data :b5 {:length 16 :tracks {}}])]
  (is "a track without keys stands at its line's newest point" (= ["s3" 4] (get (t/pins-at work h2 0) :b1)))
  (is "… or at its pin, if the host pinned it" (= ["s1" 7] (get (t/pins-at work (t/step h2 [:pin :b1 ["s1" 7]]) 0) :b1))))
(let [sq (t/sequence-of host) sq2 (t/set-key sq :b2 6 ["f1" 11])]
  (is "a key set replaces the one at its time, the keys in order"
      (= [[0 ["f1" 6]] [6 ["f1" 11]] [12 ["f1" 11]]] (get-in sq2 [:tracks :b2])))
  (is "… and one taken away" (= [[0 ["f1" 6]] [12 ["f1" 11]]] (get-in (t/remove-key sq2 :b2 6) [:tracks :b2]))))
(is "a track's curve: each key held until the next, at its height, a branch's off the spine"
    (= [[0 4 4 false] [4 8 7 false] [8 12 4 true] [12 16 13 false]] (t/curve work "source" (get-in (t/sequence-of host) [:tracks :b1]) 16)))
(is "a key on :front reads the line's newest point" (= [[0 16 13 false]] (t/curve work "source" [[0 :front]] 16)))

;; the events the page makes
(is "a pin set by hand is a :pin event of the host" (= ["s1" 7] (get-in (t/step host [:pin :b1 ["s1" 7]]) [:boxes :b1 :pin])))
(is "… nil follows the front again" (nil? (get-in (t/step (t/step host [:pin :b1 ["s1" 7]]) [:pin :b1 nil]) [:boxes :b1 :pin])))

(swap! notes conj (str "source: " (count src-spine) " points, snapshots at " (pr-str (mapv :h (t/snapshots src src-spine)))))
(js/JSON.stringify (clj->js {:results @results :notes @notes}))
