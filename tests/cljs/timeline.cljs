;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · tests · the timeline box (discussion #172): keys of tracks, where each one stands at a time, and
;; the box playing them (its own tempo, a loop, a transport's grid), with what it asks the page
(ns kairotic.test.timeline
  (:require [kairotic.timeline :as tl]
            [kairotic.test :as t]))

(def d (tl/sane {:length 16 :tracks {:b1 [[8 ["s2" 4]] [0 ["s1" 4]] [4 ["s1" 7]]] :b2 [[2 nil]] :b3 []}}))

(defn rcv [st v & {:keys [inlet at data] :or {inlet 0 at 10 data d}}]
  (tl/receive {:state st :args [] :inlet inlet :value v :at at :data data}))

(defn close? [x y] (< (js/Math.abs (- x y)) 1e-6))

(t/run! "timeline"
  (fn []
    ;; the data
    (t/eq "keys are kept in order of time, empty tracks dropped" (get-in d [:tracks :b1]) [[0 ["s1" 4]] [4 ["s1" 7]] [8 ["s2" 4]]])
    (t/eq "... and a track with no keys is not a track" (contains? (:tracks d) :b3) false)
    (t/eq "a timeline with nothing in it is 16 steps long" (tl/sane nil) {:length 16 :tracks {}})
    (t/eq "a bad key is dropped" (get-in (tl/sane {:tracks {:b1 [[0 ["s1" 2]] [-1 ["s1" 3]] [2 "x"] [3 [:k 1]]]}}) [:tracks :b1]) [[0 ["s1" 2]]])
    (t/eq "the key in force is the last one at or before the time" (tl/key-at (get-in d [:tracks :b1]) 5) [4 ["s1" 7]])
    (t/eq "... the first one before the first" (tl/key-at (get-in d [:tracks :b2]) 0) [2 nil])
    (t/eq "where each track stands at a time (:front: its newest point)" (tl/pins-at d 9) {:b1 ["s2" 4] :b2 :front})
    (t/eq "a key set at a time replaces the one there" (get-in (tl/set-key d :b1 4 ["s1" 5]) [:tracks :b1 1]) [4 ["s1" 5]])
    (t/eq "a key removed" (get-in (tl/remove-key d :b1 4) [:tracks :b1]) [[0 ["s1" 4]] [8 ["s2" 4]]])
    (t/eq "the events of its data: :key, :unkey, :length"
          [(count (get-in (tl/step d [:key :b2 6 ["f1" 3]]) [:tracks :b2])) (count (get-in (tl/step d [:unkey :b2 2]) [:tracks :b2] [])) (:length (tl/step d [:length 32]))]
          [2 0 32])
    (t/eq "a track named by its line, beside one of an older timeline named by its box"
          (vec (keys (:tracks (tl/sane {:tracks {"@bass" [[0 nil]] :b1 [[0 nil]] "bass" [[0 nil]]}})))) [:b1 "@bass"])
    (t/eq "an older timeline renamed by its lines: tracks of one line put together, a box with none dropped"
          (tl/by-line {:tracks {:b1 [[0 nil]] :b2 [[4 ["s1" 2]]] :b3 [[1 nil]]}} {:b1 "@bass" :b2 "@bass"})
          {:length 16 :tracks {"@bass" [[0 nil] [4 ["s1" 2]]]}})
    (t/eq "a track taken away, all its keys with it" (contains? (:tracks (tl/step d [:untrack :b1])) :b1) false)
    (t/eq "every time a key changes something" (tl/key-times d) [0 2 4 8])

    ;; playing: at 120 bpm a step is half a second
    (let [r (rcv nil :start)]
      (t/eq "play: from the start, the position on the right and the lines on the left"
            (:out r) [[1 0] [0 {:b1 ["s1" 4] :b2 :front}]])
      (t/eq "... and it asks the page to move them" (:effects r) [[:timeline [:pins {:b1 ["s1" 4] :b2 :front}]]])
      (t/eq "... the next tick at the next step" (ffirst (:later r)) 10.5)
      (let [st (:state r)
            r2 (rcv st [:tick (:gen st)] :at 10.5)]
        (t/eq "the same lines: only the position" (:out r2) [[1 1]])
        (t/eq "... nothing asked" (:effects r2) nil)
        (let [r3 (rcv (:state r2) [:tick (:gen st)] :at 12)]
          (t/eq "a key changes where a line stands" (:out r3) [[1 4] [0 {:b1 ["s1" 7] :b2 :front}]])))
      (let [r4 (rcv (:state r) :stop :at 12.25)]
        (t/eq "stop holds where it is" [(:on (:state r4)) (:pos (:state r4))] [false 4.5])
        (t/eq "... and a tick of before does nothing" (:out (rcv (:state r4) [:tick (:gen (:state r))] :at 12.5)) nil)
        (t/eq "start goes on from there" (first (:out (rcv (:state r4) :start :at 20))) [1 4.5])))

    ;; a key between steps is a tick of its own
    (let [d2 (tl/set-key d :b2 2.5 ["f1" 1])
          r (rcv nil :start :data d2)
          st (:state r)
          t2 (rcv st [:tick (:gen st)] :at 11 :data d2)]
      (t/eq "a key between steps: a tick at its time" (close? (ffirst (:later t2)) 11.25) true))

    ;; the end: without a loop it stops there, with one it turns
    (let [st (:state (rcv nil 15))
          r (rcv st :start :at 0)
          e (rcv (:state r) [:tick (:gen (:state r))] :at 0.5)]
      (t/eq "at the end it stops, with a bang on the right" [(:on (:state e)) (some #{[1 :bang]} (:out e)) (:later e)] [false [1 :bang] nil])
      (t/eq "... and start begins again from the beginning" (first (:out (rcv (:state e) :start :at 1))) [1 0]))
    (let [st (:state (rcv nil [:loop 4 8]))
          r (rcv st :start :at 0)
          _ (t/eq "a loop plays from its start" (first (:out r)) [1 4])
          e (rcv (:state r) [:tick (:gen (:state r))] :at 2.25)]
      (t/eq "... and turns at its end, with a bang" [(first (:out e)) (some #{[1 :bang]} (:out e)) (:on (:state e))] [[1 4.5] [1 :bang] true]))

    ;; the right inlet and the tempo
    (t/eq "a position on the right goes there at once" (:out (rcv nil 8.5 :inlet 1)) [[1 8.5] [0 {:b1 ["s2" 4] :b2 :front}]])
    (let [st (:state (rcv (:state (rcv nil [:rate 2])) :start :at 0))]
      (t/eq "[:rate 2]: twice as fast" (tl/raw-at st 1) 4))
    (let [st (:state (rcv nil :start :data d :at 0))
          bpm (:bpm (:state (tl/receive {:state nil :args [90] :inlet 0 :value :stop :at 0 :data d})))]
      (t/eq "timeline 90: its tempo" bpm 90)
      (t/eq "... 120 if not given" (:bpm st) 120)
      (t/eq "timeline 120 loop: it turns at its end"
            (:looping (:state (tl/receive {:state nil :args [120 :loop] :inlet 0 :value :stop :at 0 :data d}))) true))

    ;; a transport's grid
    (let [r (rcv nil [:sync 4 60] :at 10)]
      (t/eq "[:sync t0 bpm]: on the transport's beat, from its beat 0, turning at the end" (first (:out r)) [1 6])
      (t/eq "... and [:sync] lets it go" (:on (:state (rcv (:state r) [:sync] :at 11))) false))

    ;; writing
    (t/eq ":keep asks to write where the lines stand" (:effects (rcv (:state (rcv nil 5)) :keep))
          [[:timeline-keep [:keep {:b1 ["s1" 7] :b2 :front}]]])
    (t/eq "[:key …] asks for a key" (:effects (rcv nil [:key :b1 12 ["s3" 2]])) [[:timeline-keep [:key :b1 12 ["s3" 2]]]])
    (t/eq ":release gives the lines back" (:effects (rcv nil :release)) [[:timeline [:release]]])
    (t/eq "anything else is said" (some? (re-find #"not understood" (str (:effects (rcv nil "hey"))))) true)))
