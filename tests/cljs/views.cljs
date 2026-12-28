;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · tests · one box, several views of the same data, and any buffer as text (discussion #30)
(ns kairotic.test.views
  (:require [kairotic.components :as comp]
            [kairotic.canvas :as cv]
            [kairotic.shapes :as shapes]
            [kairotic.test :as t]))

(def fq (-> cv/empty
            (cv/step [:stroke :t1 [[0 440] [1 440]]])
            (cv/step [:stroke :t2 [[1 330] [2.5 293.66]]])
            (cv/step [:tuning (assoc (get cv/tunings "19-tet") :ref 261.63)])
            (cv/step [:grid-x {:step 0.25 :cycles [4]}])))

(def gen (-> cv/generic-empty
             (cv/step [:axis {:x {:lo 0 :hi 4 :log false} :y {:lo -1 :hi 1 :log false}}])
             (cv/step [:stroke :t1 [[0 -1] [2 1] [1 0.5]]])))

(defn round-trip [d] (cv/read-source d (cv/->source d)))

(t/run! "views and sources"
  (fn []
    ;; the views of a class, and the one a box shows
    (t/eq "a tree is shown only as its continuum (#217, #650): score and roll are boxes, cameras on it" (comp/views-of {:text "tree"}) [:continuum])
    (t/eq "a canvas hz is only a canvas of strokes (#650)" (comp/views-of {:text "canvas hz"}) nil)
    (t/eq "a tree is a continuum by default" (comp/shown-as {:text "tree"}) :continuum)
    (t/eq "older works: a tree shown as a score, a roll, a canvas or code is a continuum"
          (mapv (fn [v] (comp/drawn-as {:text "tree" :view v})) [:score :roll :canvas :code]) [:continuum :continuum :continuum :continuum])
    (t/eq "roll is a class of its own, a camera of a tree (#650): drawn as a canvas, one inlet, no outlet"
          [(comp/drawn-as {:text "roll"}) (comp/io {:text "roll"})] [:canvas [1 0]])
    (t/eq "a tree's text opens in the code window" (comp/source-of {:text "tree" :data {:source "[:voice]"}}) "[:voice]")
    (t/eq "... and one an older work showed as a score is drawn as a canvas" (comp/drawn-as {:text "canvas hz" :view :score}) :canvas)
    (t/eq "a view its class does not offer is ignored" (comp/shown-as {:text "canvas hz" :view :code}) :canvas)
    (t/eq "score is a class of its own, the camera of a tree (#650): shown as a score, one inlet, no outlet"
          [(comp/shown-as {:text "score"}) (comp/io {:text "score"})] [:score [1 0]])
    (t/eq "... and a score box stays a score" (comp/upgrade-box {:text "score" :x 1 :y 2}) {:text "score" :x 1 :y 2})
    (t/eq "other boxes are left as they are" (comp/upgrade-box {:text "canvas hz" :view :score}) {:text "canvas hz" :view :score})
    (t/is "freqt is no longer a class: it is a canvas hz (#650)" (nil? (comp/lookup "freqt")))
    (t/eq "a canvas hz's data is read as time × Hz, a canvas's as free axes"
          [(cv/generic? (:empty (comp/model-of {:text "canvas hz"}))) (cv/generic? (:empty (comp/model-of {:text "canvas"})))] [false true])
    (t/eq "... axes in what a canvas hz loads are left out" (:ax ((:load (comp/model-of {:text "canvas hz"})) {:ax cv/default-ax :strokes {}})) nil)
    (t/eq "a canvas hz has two outlets: what it is asked, its buffer" (comp/io {:text "canvas hz"}) [1 2])
    (t/eq "a class without views keeps its display" (comp/shown-as {:text "bang" :view :score}) :bang)

    ;; any buffer as text, and back
    (t/eq "a canvas hz as text, and back" (round-trip fq) fq)
    (t/eq "a generic canvas as text, and back (strokes in any direction)" (round-trip gen) gen)
    (t/eq "the empty canvas hz" (round-trip cv/empty) (assoc cv/empty :strokes {}))
    (t/is "a tuning is written by its name" (re-find #":name \"19-tet\" :ref 261.63\}" (cv/->source fq)))
    (t/eq "a tuning by name is read with its cents" (:gy (cv/read-source cv/empty "{:gy {:name \"19-tet\" :ref 261.63}}"))
          (:gy fq))
    (t/eq "a stroke as a map with :pts is read too" (get-in (cv/read-source cv/empty "{:strokes {:t5 {:pts [[0 220] [1 220]]}}}") [:strokes :t5 :pts])
          [[0 220] [1 220]])

    ;; what cannot be read is said, not dropped
    (t/throws "not EDN" (fn [] (cv/read-source cv/empty "{:strokes")))
    (t/throws "something after the map" (fn [] (cv/read-source cv/empty "{:strokes {}} oops")))
    (t/throws "not a map"(fn [] (cv/read-source cv/empty "[1 2]")))
    (t/throws "an unknown key" (fn [] (cv/read-source cv/empty "{:strokez {}}")))
    (t/throws "a canvas hz has no axes" (fn [] (cv/read-source cv/empty "{:ax {:x {:lo 0 :hi 1}}}")))
    (t/throws "a frequency out of range" (fn [] (cv/read-source cv/empty "{:strokes {:t1 [[0 440] [1 90000]]}}")))
    (t/throws "a stroke of one point" (fn [] (cv/read-source cv/empty "{:strokes {:t1 [[0 440]]}}")))
    (t/throws "a bad tuning" (fn [] (cv/read-source cv/empty "{:gy {:name \"no-such-tuning\"}}")))
    (t/throws "a stroke id that is not a keyword" (fn [] (cv/read-source cv/empty "{:strokes {\"t1\" [[0 440] [1 440]]}}")))

    ;; only what changed becomes events
    (t/eq "nothing changed, no events" (cv/diff fq (round-trip fq)) [])
    (let [d2 (cv/read-source fq (-> (cv/->source fq) (.replace "[[0 440] [1 440]]" "[[0 440] [2 440]]")))]
      (t/eq "one stroke changed, one event" (cv/diff fq d2) [[:stroke :t1 [[0 440] [2 440]]]]))
    (let [d2 (update fq :strokes dissoc :t2)]
      (t/eq "a stroke removed is an erase" (cv/diff fq d2) [[:erase :t2]]))
    (let [d2 (assoc fq :gx nil)]
      (t/eq "the grid removed" (cv/diff fq d2) [[:grid-x nil]]))
    (let [src "{:ax {:x {:lo 0 :hi 4 :log false} :y {:lo 0 :hi 10 :log false}} :gx nil :gy nil :strokes {:t1 [[0 -1] [2 1] [1 0.5]]}}"
          d2 (cv/read-source gen src)]
      (t/eq "a new axis on a canvas" (first (cv/diff gen d2)) [:axis {:x {:lo 0 :hi 4 :log false} :y {:lo 0 :hi 10 :log false}}]))
    (let [d2 (cv/read-source fq "{:strokes {:t1 [[0 440] [1 440]] :t9 [[3 220] [4 220]]}}")]
      (t/eq "applying the events gives what was written" (reduce cv/step fq (cv/diff fq d2)) d2)
      (t/eq "... as one batch, one event of the history" (cv/step fq [:batch (cv/diff fq d2)]) d2))

    ;; the models say how their data is written
    (t/is "a canvas hz's data can be read as text" (string? (comp/source-of {:text "canvas hz" :data fq})))
    (t/is "an empty canvas too" (string? (comp/source-of {:text "canvas"})))
    (t/eq "a code box gives its source" (comp/source-of {:text "tree" :data {:source "[:voice \"c4\"]"}}) "[:voice \"c4\"]")
    (t/is "a bang has no source" (nil? (comp/source-of {:text "bang"})))))

(t/run! "an :image shape"
  (fn []
    (let [png "data:image/png;base64,iVBORw0KGgo="
          svg (shapes/svg [[:image {:x 4 :y 4 :w 320 :h 160 :src png}]])]
      (t/is "a PNG as a data URL is drawn as a mask over a rectangle" (and (re-find #"<mask " svg) (re-find #"mask=\"url\(#kimg" svg)))
      (t/is "... in the ink of the theme by default" (re-find #"f-ink" svg))
      (t/is "... or in a palette colour" (re-find #"f-accent" (shapes/svg [[:image {:w 1 :h 1 :src png :fill :accent}]])))
      (t/eq "anything else is not drawn (no markup can come in)" (shapes/svg [[:image {:src "javascript:alert(1)"}] [:image {:src (str png "\"><script>")}]]) "")
      (t/is "it is a shape a view can hold" (comp/draw-shape? [:image {:src png}])))))
