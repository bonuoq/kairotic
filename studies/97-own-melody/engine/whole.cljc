;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 97 · whole: from any melody to its prelude, all the steps of the whole chorale one after another (discussions #342, #323). What
;; `cac prelude` asks.
;;
;; The page of the whole chorale asks each step by itself; here they are asked together, in the same order, and each is done again only when
;; something it reads has changed: the chorale (its phrases and its key), the plan (a close a phrase), the harmony with its bass and its voices,
;; the figures that lead the alto and the tenor, the voices that are late, and the motives of what moves. With the same melody and nothing
;; chosen it gives what the page gives.
;;
;;   asked    {:notes [{:at :len :midi}] (in quarters) :ends [the quarters where a phrase ends] :key "Am" | nil :length 1 :beats 4 :upbeat 0
;;             :fixed {phrase, a close's id} :plan-seed :numbers {phrase chords} :seeds {phrase n} :style "preludes" | "chorales"
;;             :lead "none" | "bach" | "more" :figures [ids] :order (their phrase: nil, "none" or [a figure's place]) :lead-draw :late "none" | "bach" | "more" :late-draw :kind "varied" | "airy" | "running" | "still"
;;             :links :per 4 | 3 | 6 :draw :asks {beat, a figure's id}}
;;   prelude  what comes of it, as plain data

(ns whole
  (:require ["../../95-modulation/kairotic/sound.mjs" :as sound]
            ["../../95-modulation/kairotic/load.mjs" :refer [loadExamples]]
            ["./chorale.mjs" :as c]
            ["./key.mjs" :as k]
            ["./harmony.mjs" :as h]
            ["./pulse.mjs" :as p]
            ["./figure.mjs" :as f]
            ["./nuance.mjs" :as nu]
            ["./passing.mjs" :as pass]
            ["./motive.mjs" :as m]))

(def ^:private habits (sound/bass_habits (js-await (loadExamples))))
(def ^:private near 1e-6)
(defn- whole? [x] (< (js/Math.abs (- x (js/Math.round x))) near))

(defn phrases-of
  "The melody's phrases, as chorale.cljc reads them: one ends at a silence, which its last note fills for the harmony, and where :ends says.
   {:from (the quarter the melody begins) :phrases [{:id :sung :notes :upbeat}] :ends (the quarter each ends)} or {:why}."
  [notes ends upbeat]
  (let [xs (vec (sort-by :at notes)) n (count xs) out [] stops [] now (volatile! [])
        ends (or ends [])]
    (doseq [[i x] (map-indexed vector xs)]
      (let [y (nth xs (inc i) nil) stop (+ (:at x) (:len x)) to (if y (:at y) stop) end? (or (nil? y) (> (- to stop) near) (some (fn [e] (< (js/Math.abs (- e to)) near)) ends))]
        (.push @now {:midi (:midi x) :quarters (- to (:at x))})
        (when end? (.push out @now) (.push stops to) (vreset! now []))))
    (let [from (if (> n 0) (:at (nth xs 0)) 0) starts (concat [from] (.slice stops 0 -1)) bar (fn [t] (inc (js/Math.floor (/ (+ t near) 4))))]
      (cond (== n 0) {:why "no melody: a voice with notes is asked for"}
            (some (fn [[i x]] (and (< (inc i) n) (< (- (:at (nth xs (inc i))) (+ (:at x) (:len x))) (- near)))) (map-indexed vector xs)) {:why "more than one voice: the melody by itself is asked for"}
            (some (fn [t] (not (whole? t))) stops) {:why (str "a phrase ends off the beat, at quarter " (.toFixed (some (fn [t] (when-not (whole? t) t)) stops) 2))}
            (not (whole? from)) {:why "the melody begins off the beat"}
            (some (fn [x] (< (:quarters x) (- 0.5 near))) (mapcat identity out)) {:why "a note shorter than an eighth: the melody has quarters, with eighths between them"}
            (some (fn [ph] (< (reduce + 0 (map :quarters ph)) 3)) out) {:why "a phrase has three quarters or more"}
            :else {:from from :ends stops :phrases (vec (map-indexed (fn [i ph] {:id (str "phrase-" (inc i)) :sung ph :notes ph :upbeat (if (== i 0) (or upbeat 0) 0)}) out))}))))

(defn- label-of [cl] (str (h/label (:before cl)) "–" (h/label (:last cl))))
(def ^:private last-of {}) ; a step's name, {what it read, what came of it}
(defn- step [store nm asked make] (let [id (js/JSON.stringify asked) had (aget store nm)] (if (and had (== (:id had) id)) (:got had) (let [got (make)] (aset store nm {:id id :got got}) got))))

(defn- said-of "What a figure is, in words." [g f]
  (let [kind (:kind g)]
    (cond (== kind "free") "a free link" (== kind "figure") (str "figure " (inc (or (:figure g) 0))) (== g (:with f)) "the countermotive"
          :else (str "motive " (inc (:motive g)) (cond (== kind "turned") ", upside down" (== kind "near") ", with one move turned" :else "")))))

(defn prelude
  "The prelude of a melody. store: an object where the steps are kept from one time to the next. {:why} where it can not be, with what is known by then (the keys, the closes), else {:key :mode :keys (offered, with :share and :why)
   :T :from :per :phrases [{:from :T :closes [{:id :label :on :share}] :close :chords}] :chords [{:at :len :label :id :key}] :keyed (a key a beat) :voices [[{:at :len :midi :fifths :said :beat}]]
   (melody, alto, tenor, bass) :moving [a beat: [{:voice :said}]] :figures [{:id :on (beats it leads) :asked :from}] :order (the phrase that they make, [a figure's place], or nil) :orders (those there could be, [{:order :on}]) :phrased (where it comes, [{:from :voice}]) :offered (the figures there are) :late [{:beat :name :why}] :motives :passing}."
  [store asked]
  (let [{:keys [notes ends upbeat length beats fixed plan-seed numbers seeds style lead figures lead-draw late late-draw kind links per draw asks]} asked
        [plan-seed lead-draw late-draw] [(get asked "planSeed") (or (get asked "leadDraw") 1) (or (get asked "lateDraw") 1)]
        length (or length 1) per (or per 4) lead (or lead "bach") late (or late "bach") kind (or kind "varied")
        R (phrases-of notes ends upbeat)]
    (if (:why R) R
        (let [phs (mapv :sung (:phrases R)) read-as (if (> (count phs) 1) "chorale" "phrase") ks (k/readings phs read-as (:key asked)) home (or (:key asked) (:name (nth ks 0)))
              A [notes ends upbeat length beats home]
              C (step store "chorale" A (fn [] (c/chorale {:id "melody" :name "" :home home :beats (or beats 4) :phrases (:phrases R)} length))) n (count (:phrases C))
              cs (step store "closes" A (fn [] (mapv (fn [i] (c/closes C i)) (range n)))) bare (.findIndex cs (fn [xs] (== (count xs) 0)))
              head {:key home :keys (mapv (fn [x] {:name (:name x) :share (:share x) :why (:why x)}) (k/offered ks home)) :T (:T C) :from (:from R) :ends (:ends R) :per per}]
          (if (>= bare 0)
            (assoc head :why (str "no close counted in Bach ends on the last note of phrase " (inc bare) " in this key: another key, or another place for the end of the phrase"))
            (let [B [A fixed plan-seed] pl (step store "plan" B (fn [] (c/plan C (or fixed {}) plan-seed)))
                  D [B numbers seeds style]
                  r0 (step store "voices" D (fn [] (c/compose habits C pl {:pins {} :bass {} :leans {} :style (or style "preludes") :numbers (or numbers {}) :seeds (mapv (fn [i] (or (aget (or seeds {}) i) 1)) (range n))})))
                  told (fn [] (mapv (fn [ph i] {:from (:from ph) :T (:T ph) :close (:id (nth pl i)) :number (:number (nth (or (:phrases r0) []) i nil))
                                               :closes (mapv (fn [x] {:id (:id x) :label (label-of x) :key (:name (:key x)) :share (:share x) :relative (js/Boolean (:relative x))}) (nth cs i))})
                                    (:phrases C) (range n)))]
              (cond (some? (:stuck r0)) (assoc head :phrases (told) :why (str "no way of chords goes with phrase " (inc (:stuck r0)) " as it is fixed: another close for it, or for the one before"))
                    (not (:voices (:setting r0))) (assoc head :phrases (told) :why "no alto and tenor go with these chords: other chords, or another close")
                    :else
                    (let [P (:piece r0) E [D per] free? (== lead "none") r1 (step store "beats" E (fn [] (p/onto r0 per nil)))
                          offered (step store "offered" E (fn [] (f/offered P per))) usual (if (or free? (seq figures)) [] (step store "usual" E (fn [] (f/usual P r1 true per))))
                          made (cond free? [] (seq figures) (filterv (fn [x] (not (:why x))) (mapv (fn [x] (f/read_figure x per)) figures)) :else usual)
                          F [E lead lead-draw (mapv :id made) late late-draw (:order asked)]
                          r2 (step store "led" F (fn [] (nu/nuanced P (f/led P r1 made {:amount lead :graces true :seed lead-draw :order (:order asked)}) {:amount late :pins {} :seed late-draw})))
                          still (== kind "still")
                          stock (when-not still (step store "stock" F (fn [] (m/stock P r2 nil nil true))))
                          G [F kind links asks]
                          W (when-not still (step store "world" G (fn [] (let [how {:manner kind :motives (vec (range (min c/USED (count (:motives P))))) :links (if (some? links) links c/LINKS) :graces "bach" :passing "bach" :home (not free?) :stock stock}]
                                                                          (m/world P r2 (or asks {}) (assoc how :counter (:id (nth (m/counters P stock how r2) 0 nil))))))))
                          r (if still r2 (m/filled r2 (m/draw W (h/random (or draw 1))))) fill (or (:filling r) [])
                          plays (fn [q v] (let [g (nth fill q nil)] (some (fn [x] (when (and x (not (== (:id x) "none")) (== (:voice x) v)) x)) [g (when g (:with g))])))
                          key-of (fn [q] (nth (:keys P) q))]
                      (assoc head :phrases (told)
                             :chords (mapv (fn [x] {:at (/ (:slot x) 1) :label (:label x)}) (:chords r))
                             :ids (:ids r) :keyed (mapv :name (:keys P)) :plan (mapv :id pl)
                             :tones (mapv (fn [id] (some (fn [x] (when (== (:id x) id) (:pcs x))) (:chords P))) (:ids r))
                             :voices (mapv (fn [line v] (vec (keep (fn [x] (when (some? (:midi x))
                                                                             (let [b (js/Math.floor (+ (/ (:at x) p/BEAT) near)) q (.exec (js/RegExp. "beat-(\\d+)") (or (:kind x) "")) q (if q (js/Number (nth q 1)) nil) g (when (some? q) (plays q v))]
                                                                               {:at (/ (:at x) p/BEAT) :len (/ (:len x) p/BEAT) :midi (:midi x) :fifths (:fifths x) :tie (js/Boolean (:tie x)) :kind (or (:kind x) nil)
                                                                                :said (when g (said-of g (nth fill q)))}))) line)))
                                          (.slice (:lines r) 0 4) (range 4))
                             :moving (mapv (fn [q] (vec (keep (fn [v] (when-let [g (plays q v)] {:voice v :id (m/own-id g) :said (said-of g (nth fill q))})) (range 4)))) (range (:T P)))
                             :figures (mapv (fn [x i] {:id (:id x) :on (or (:all (nth (or (:told r2) []) i nil)) 0) :from (or (:from x) "hand")}) made (range (count made)))
                             :order (or (:order r2) nil) :orders (or (:orders r2) []) :phrased (or (:phrased r2) [])
                             :offered (mapv (fn [x] {:id (:id x) :from (:from x) :times (or (:times x) nil)}) offered)
                             :late (mapv (fn [o] {:beat (:beat o) :id (:id o) :name (:name o) :voice (:voice o) :why (nu/why o)}) (or (:nuances r2) []))
                             :motives (count (:motives P)) :passing (mapv (fn [x] {:beat (:beat x) :name (:name x)}) (pass/told P r)))))))))))
