;; SPDX-License-Identifier: MPL-2.0
;; gamelan · the line as the skeleton (balungan) of a Central Javanese gamelan: every layer at once, each at its density
;; The fast parts take the long notes in pairs: they play both before the second one, and the peking arrives with it. A cycle ends, and begins, with the gong.
(let [;; ── data ──
      ;; what is struck with each of the sixteen notes: p kempyang, T kethuk, P kempul, N kenong, G gong (with the kenong)
      cycle ["p" "T" "p" "" "p" "T" "p" "N" "p" "T" "p" "P" "p" "T" "p" "G"]
      ;; the short notes of two long ones, a and b; a+ and b+ are the next note above. How many there are in each says
      ;; which: the peking doubles (2), doubles twice (4) or paraphrases (8)
      peking {2 [:a :a :b :b]
              4 [:a :a :b :b :a :a :b :b]
              8 [:a+ :a+ :a :a :a+ :a+ :a :a :b+ :b+ :b :b :b+ :b+ :b :b]}
      ;; the two bonangs pick the two notes one by one, the panerus twice as fast as the barung
      mipil [:a :b :a nil]
      ;; slendro as five equal steps, and the scale of the lute; the steps above are the same
      lute [0 1 3 5 7 8 10]
      first-hz (* 440 (js/Math.pow 2 (/ -5 12)))
      ;; the nearest notes of a staff, for the numbers 1 2 3 5 6 of slendro
      names ["d" "e" "f#" "a" "b"]
      ;; ── functions ──
      hz (fn [tuning d]
           (let [a (/ (* 12 d) 5) b (+ (* 12 (js/Math.floor (/ d 7))) (nth lute (mod d 7)))]
             (* first-hz (js/Math.pow 2 (/ (+ a (* tuning (- b a))) 12)))))
      note-name (fn [d] (str (nth names (mod d 5)) (+ 4 (js/Math.floor (/ d 5)))))
      pairs (fn [notes f] (vec (mapcat (fn [[a b]] (map (fn [k] (get {:a a :b b :a+ (inc a) :b+ (inc b)} k)) f)) (partition 2 notes))))
      ;; a layer is written as it leads, the last stroke of each group with its long note; it sounds from the gong,
      ;; so its last stroke comes first
      from-gong (fn [strokes] (into [(peek strokes)] (pop strokes)))
      layers (fn [notes per]
               {:peking  (from-gong (pairs notes (get peking per)))
                :panerus (from-gong (pairs notes (take (* 2 per) (clojure.core/cycle mipil))))
                :barung  (from-gong (pairs notes (take per (clojure.core/cycle mipil))))
                :balungan (from-gong (vec notes))})
      ;; a layer as a pattern: strokes of the same length, one cycle in sixteen beats
      pattern (fn [strokes freq amp sustain]
                (let [dur (/ 16 (count strokes))]
                  (api/pbind-pattern {:freq (mapv (fn [d] (if d (freq d) :rest)) strokes) :dur dur :amp amp :sustain (* sustain dur)} {:repeat :inf})))
      chord (fn [fs] {:pat/gen :chord :pat/args fs})
      gongs (fn [notes hz]
              (let [one (fn [[k d]] (case k
                                      "p" {:freq (hz 5) :amp 0.16 :sustain 0.12}
                                      "T" {:freq (hz 1) :amp 0.3 :sustain 0.1}
                                      "P" {:freq (/ (hz d) 2) :amp 0.5 :sustain 2}
                                      "N" {:freq (hz d) :amp 0.5 :sustain 2}
                                      "G" {:freq (chord [(/ (hz 1) 4) (hz d)]) :amp 0.8 :sustain 6}
                                      {:freq :rest :amp 0 :sustain 0.1}))
                    es (map one (from-gong (mapv vector cycle notes)))]
                (api/pbind-pattern {:freq (mapv :freq es) :amp (mapv :amp es) :sustain (mapv :sustain es) :dur 1} {:repeat :inf})))
      ;; four long notes to a bar, the gong on the first beat; a short note is always written as a sixteenth
      staff (fn [part per up strokes labels]
              (let [in-bar (/ (count strokes) 4) dur (/ per in-bar)]
                (into [:voice {:name part}]
                      (for [[b bar] (map-indexed vector (partition in-bar strokes))]
                        (into [:measure {:meter (get {2 [2 4] 4 [4 4] 8 [4 2]} per)}]
                              (map-indexed (fn [i d] (let [t (get labels (+ i (* b in-bar)))]
                                                       (if d [:note (cond-> {:pitch (note-name (+ d up)) :dur dur} (seq t) (assoc :text t))] [:rest {:dur dur}])))
                                           bar))))))
      out (fn [{:keys [line tuning] :as st}]
            (if-not line
              {:state st}
              (let [{:keys [notes per]} line f (partial hz tuning) {:keys [peking panerus barung balungan]} (layers notes per)]
                {:state st
                 :out [[5 [:par {:key "G"}
                           (staff "peking" per 5 peking {})
                           (staff "bonang panerus" per 5 panerus {})
                           (staff "bonang barung" per 0 barung {})
                           (staff "balungan" per 0 balungan (from-gong cycle))]]
                       [4 (gongs notes f)]
                       [3 (pattern peking (fn [d] (* 2 (f d))) 0.3 1)]
                       [2 (pattern panerus (fn [d] (* 2 (f d))) 0.3 1.5)]
                       [1 (pattern barung f 0.4 1.5)]
                       [0 (pattern balungan (fn [d] (chord [(f d) (/ (f d) 2)])) 0.5 0.98)]]})))]
  {:class "gamelan" :license "MPL-2.0"
   :doc "A line of sixteen long notes as the balungan of a gamelan: two bonangs and a peking fill it while it sounds, each at its density, and the gongs mark the cycle. [:tuning 0] five equal steps to the octave, [:tuning 1] the scale of the lute."
   :usage "gamelan" :io [1 6]
   :help {:inlets ["[:line {:notes [step …] :per n}] · [:tuning 0…1]"]
          :outlets ["balungan, the line itself: a pattern, for a player" "bonang barung" "bonang panerus, twice as fast" "peking" "the gongs" "the score, without the gongs' own staff: a tree, for a score"]}
   :receive (fn [{:keys [value state]}]
              (let [st (merge {:tuning 0} state) [k v] (if (vector? value) value [])]
                (cond (and (= k :line) (map? v)) (out (assoc st :line v))
                      (and (= k :tuning) (number? v)) (out (assoc st :tuning v))
                      :else {:state st})))})
