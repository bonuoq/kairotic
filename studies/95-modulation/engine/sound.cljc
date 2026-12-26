;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 95 · sound: a way written for four voices, to be heard (discussions #731, #353). Two steps below the
;; way, which never change it:
;;
;;   the bass     each chord in root position or as a 6th chord, as Reger has it most often in that reading (the
;;                Neapolitan nearly always a 6th), and the cadence with its 6/4 or without
;;   the voices   the four-part writing that moves least, chosen exactly among all there are
;;
;; @kairotic/rules is not used here because it writes every note as a degree of one key: under Reger's own basses its
;; chorale-4 finds voices in 38 of 120 (counted 26 December 2026). The rules below keep its names. They are few on
;; purpose: the study is about the way, and the voices only let it be heard.

(ns sound
  (:require ["../../89-elaboration/kairotic/tonal.mjs" :as t]
            ["./ways.mjs" :as w]))

(defn tones "A written triad's root, 3rd and 5th on the line of fifths." [c]
  (let [[f q] (w/chord_parts c)] [f (+ f (if (== q "M") 4 -3)) (+ f (if (== q "d") -6 1))]))

;; ───────── the bass ─────────

(defn- last-reading [p] (or (:as p) (:in p)))
(defn- state [[k d]] (str (:mode (w/read_name k)) " " d))

(defn bass-habits
  "How often Reger has each reading in root position or as a 6th chord ({state {:root n :six n}}), and the cadence with
   its 6/4 or without after each degree ({:compound {degree n} :simple {degree n}}). A chord struck in two inversions
   counts by the last; the 6/4 is the cadence's, never a chord's."
  [examples]
  (let [out {:figures {} :compound {} :simple {}}
        add (fn [m k n] (aset m k (+ n (or (aget m k) 0))))]
    (doseq [e examples]
      (let [n (if (== (w/number_of e) (:id e)) 1 0.5) cs (:chords e)
            before (loop [i (dec (count cs))] (cond (< i 0) nil (contains? #{:V :vii} (nth (last-reading (nth cs i)) 1)) (loop [j i] (cond (< j 0) nil (contains? #{:V :vii} (nth (last-reading (nth cs j)) 1)) (recur (dec j)) :else (nth (last-reading (nth cs j)) 1))) :else (recur (dec i))))]
        (when before (add (if (== (:form (:cadence e)) "compound") (:compound out) (:simple out)) before n))
        (doseq [i (range 1 (count cs))]
          (let [c (nth cs i) f (:figure c) s (state (last-reading c)) nxt (when (< (inc i) (count cs)) (nth cs (inc i)))
                chord (fn [c] (w/chord_of (w/read_name (nth (:in c) 0)) (nth (:in c) 1)))
                again? (and nxt (== (chord nxt) (chord c)))]
            (when-not (or again? (== f "6/4") (== f "4/3"))
              (when-not (aget (:figures out) s) (aset (:figures out) s {:root 0 :six 0}))
              (add (aget (:figures out) s) (if (contains? #{"6" "6/5"} f) "six" "root") n))))))
    out))

(defn bass-trace
  "The bass of a way as entries of a trace: each chord's position, and the cadence. pins {chord number \"root\" | \"six\",
   \"cadence\" \"compound\" | \"simple\"}."
  [BH places pins]
  (let [pins (or pins {}) n (count places)
        entry (fn [id label opts chosen by why]
                {:step "bass" :place {:id id :label label} :chosen chosen :by by :why why :remain (count opts) :refused []
                         :alternatives (mapv (fn [[o words k all]] {:id o :label words :topos nil
                                                                    :claims [{:claim :modulation/bass :rule :habit/figure :by :engine :at [[:chord id]] :odds k
                                                                              :why (str words ": " k " of " all " times in Reger")}]}) opts)})
        chords (mapv (fn [i]
                       (let [p (nth places i) id (str (inc i)) h (or (get (:figures BH) (state (last-reading p))) {:root 0 :six 0}) all (+ (:root h) (:six h))
                             end? (or (== i 0) (== i (dec n)))
                             opts (if end? [[:root "root position" 1 1]] [[:root "root position" (:root h) all] [:six "6th chord" (:six h) all]])
                             pin (aget pins id) habit (if (and (not end?) (> (:six h) (:root h))) "six" "root")
                             chosen (if (and pin (not end?)) pin habit)]
                         (entry id (str "bass of chord " id) opts chosen (if (and pin (not end?)) :musician :engine)
                                (if end? "a way starts and ends on its tonic in root position" (str (if (== chosen "six") "6th chord" "root position") ": " (get h chosen) " of " all " times in Reger")))))
                     (range n))
        before (when (> n 2) (nth (last-reading (nth places (- n 3))) 1))
        dom (when (> n 1) (nth (last-reading (nth places (- n 2))) 1))
        c (or (get (:compound BH) before) 0) s (or (get (:simple BH) before) 0)
        pin (aget pins "cadence") chosen (or pin (if (> c s) "compound" "simple"))]
    (if (== dom :V)
      (conj chords (entry "cadence" "the cadence" [["compound" "with the 6/4" c (+ c s)] ["simple" "without the 6/4" s (+ c s)]] chosen (if pin :musician :engine)
                          (str (if (== chosen "compound") "with the 6/4: " "without the 6/4: ") (if (== chosen "compound") c s) " of " (+ c s) " times in Reger after " (or before "nothing"))))
      chords)))

(defn sonorities
  "What sounds, one chord a beat: [{:chord-number i :tones :bass :six-four :lead}]. lead is the leading tone a dominant
   takes to its tonic."
  [places entries]
  (let [n (count places) at (into {} (map (fn [e] [(:id (:place e)) (:chosen e)]) entries))
        out []]
    (doseq [i (range n)]
      (let [p (nth places i) [k d] (last-reading p) ch (w/chord_of (w/read_name k) d) ts (tones ch) key (w/read_name k)
            nxt (when (< (inc i) n) (nth places (inc i)))
            leads? (and nxt (contains? #{:V :vii} d) (contains? #{:I :i} (nth (:in nxt) 1)) (== (nth (:in nxt) 0) k))
            six (== (get at (str (inc i))) "six")]
        (when (and (== i (- n 2)) (== (get at "cadence") "compound"))
          (let [ts2 (tones (:chord (nth w/nodes (w/node_of (:in (nth places (dec n)))))))]
            (.push out {:chord-number i :tones ts2 :bass (nth ts2 2) :six-four true :lead nil})))
        (.push out {:chord-number i :tones ts :bass (if (and six (not (and (== i (- n 2)) (== (get at "cadence") "compound")))) (nth ts 1) (nth ts 0))
                    :six-four false :lead (if leads? (+ (:tonic key) 5) nil)})))
    out))

;; ───────── the voices ─────────

(def ranges "Soprano, alto, tenor, bass, in MIDI." [[60 79] [55 74] [48 67] [40 60]])
(defn- pitches [f [lo hi]] (filterv #(== (mod % 12) (t/fifths_pc f)) (range lo (inc hi))))

(defn voicings
  "Every way to set a sonority: [[soprano alto tenor bass] …], each note [midi fifths]. The rules: order (no voice under
   the next), spacing (an octave at most between soprano, alto and tenor), complete (all three tones), leading-tone (not
   doubled), and the 6/4 doubles its bass."
  [s]
  (let [ts (:tones s) note (fn [f r] (mapv (fn [m] [m f]) (pitches f r)))
        any (fn [r] (vec (mapcat (fn [f] (note f r)) ts))) [S A T B] ranges sops (any S) alts (any A) tens (any T) out []]
    (doseq [b (note (:bass s) B) tn tens]
      (when (>= (nth tn 0) (nth b 0))
        (doseq [a alts]
          (when (and (>= (nth a 0) (nth tn 0)) (<= (- (nth a 0) (nth tn 0)) 12))
            (doseq [so sops]
              (when (and (>= (nth so 0) (nth a 0)) (<= (- (nth so 0) (nth a 0)) 12))
                (let [fs [(nth so 1) (nth a 1) (nth tn 1) (nth b 1)] n (fn [f] (count (filterv #(== % f) fs)))]
                  (when (and (every? #(> (n %) 0) ts)
                             (or (nil? (:lead s)) (== (n (:lead s)) 1))
                             (or (not (:six-four s)) (== (n (:bass s)) 2)))
                    (.push out [so a tn b])))))))))
    out))

(defn- semis [a b] (js/Math.abs (- (aget b 0) (aget a 0))))
(defn- awkward?
  "An augmented or diminished interval, but for the chromatic semitone and the Neapolitan's turn (its flat 2nd to the
   leading tone, a diminished 3rd: IJzerman, appendix II)."
  [a b]
  (let [far (js/Math.abs (- (aget b 1) (aget a 1))) d (semis a b)] (and (>= far 6) (> d 1) (not (and (== far 10) (== d 2))))))

(defn move-cost
  "From one voicing to the next: Infinity when a hard rule refuses it (parallels: no 5th or octave in a row between two
   voices that move; leap: no more than an octave in the bass, a 6th above it; leading-tone: in the soprano it rises to
   its tonic), else its semitones, after its awkward intervals and its false relations, each worth more than any motion."
  [x y lead]
  (loop [i 0 c 0]
    (if (== i 4)
      c
      (let [a (aget x i) b (aget y i) d (semis a b)
            bad (or (> d (if (== i 3) 12 9))
                    (and (== i 0) (some? lead) (== (aget a 1) lead) (not (== (- (aget b 0) (aget a 0)) 1)))
                    (loop [j (inc i)]
                      (if (== j 4) false
                          (let [p (aget x j) q (aget y j) u (mod (- (aget a 0) (aget p 0)) 12) v (mod (- (aget b 0) (aget q 0)) 12)]
                            (if (and (== u v) (or (== u 0) (== u 7)) (not (== (aget a 0) (aget b 0))) (not (== (aget p 0) (aget q 0)))) true (recur (inc j)))))))]
        (if bad
          js/Infinity
          (let [crossed (loop [j 0 n 0]
                          (if (== j 4) n
                              (recur (inc j) (if (and (not (== j i)) (== (js/Math.abs (- (aget (aget y j) 1) (aget a 1))) 7) (not (== (js/Math.abs (- (aget b 1) (aget a 1))) 7))) (inc n) n))))]
            (recur (inc i) (+ c d (if (awkward? a b) 10000 0) (* 100 crossed)))))))))

(defn voices
  "The voices that move least under the rules: [[soprano alto tenor bass] …], a chord a beat, or nil when there are none.
   top: the tone the soprano starts on (0 the root, 1 the 3rd, 2 the 5th), or nil."
  [sons top]
  (let [layers (vec (map-indexed (fn [i s] (let [vs (voicings s)] (if (and (== i 0) (some? top)) (filterv #(== (nth (nth % 0) 1) (nth (:tones s) top)) vs) vs))) sons))
        ;; (the first chord near the middle of the ranges, so that no voice starts at an edge)
        middle [69 64 57 48]
        start (mapv (fn [v] (reduce + 0 (map-indexed (fn [i m] (* 0.5 (js/Math.abs (- (nth (nth v i) 0) m)))) middle))) (nth layers 0))]
    (loop [k 1 costs start backs []]
      (if (< k (count layers))
        (let [xs (nth layers (dec k)) ys (nth layers k) lead (:lead (nth sons (dec k))) back [] now []]
          (doseq [y ys]
            (loop [i 0 best js/Infinity from -1]
              (if (< i (count xs))
                (let [c0 (aget costs i)]
                  (if (< c0 best)
                    (let [c (+ c0 (move-cost (aget xs i) y lead))] (if (< c best) (recur (inc i) c i) (recur (inc i) best from)))
                    (recur (inc i) best from)))
                (do (.push now best) (.push back from)))))
          (recur (inc k) now (conj backs back)))
        (let [m (reduce min js/Infinity costs)]
          (when (< m js/Infinity)
            (loop [k (dec (count layers)) i (.indexOf costs m) out []]
              (.unshift out (nth (nth layers k) i))
              (if (== k 0) out (recur (dec k) (nth (nth backs (dec k)) i) out)))))))))

;; ───────── for a score ─────────

(defn written "A note as MEI writes it: letter, accidental (s, x, f, ff, n) and octave." [[m f]]
  (let [n (t/fifths_name f) sharps (count (.split (.slice n 1) "#")) flats (count (.split (.slice n 1) "b")) alter (- sharps flats)]
    {:pname (.slice n 0 1) :oct (dec (js/Math.floor (/ (- m alter) 12))) :accid (get {"-2" "ff" "-1" "f" "0" "n" "1" "s" "2" "x"} (str alter))}))

(defn mei
  "Two staves, four voices, each chord a half note (the last a whole), four chords a measure; every note's id is
   chord-beat-voice, with its accidental written wherever the staff does not already say it."
  [vs]
  (let [n (count vs) per 4 out []
        bars (js/Math.ceil (/ n per))]
    (doseq [b (range bars)]
      (let [beats (range (* b per) (js/Math.min n (* (inc b) per))) said (js/Map.)
            ;; the accidentals in the order they are read: chord by chord, on each staff
            shown (into {} (mapcat (fn [i] (vec (for [v [0 1 2 3]] (let [x (written (nth (nth vs i) v)) k (str (if (< v 2) 1 2) (:pname x) (:oct x)) now (or (.get said k) "n") show? (not (== now (:accid x)))]
                                                                 (.set said k (:accid x)) [(str i "-" v) (assoc x :show show?)])))) beats))
            layer (fn [v] (str "<layer n='" (if (or (== v 0) (== v 2)) 1 2) "'>"
                               (.join (vec (for [i beats] (let [x (get shown (str i "-" v))]
                                                       (str "<note xml:id='n" i "-" v "' dur='" (if (== i (dec n)) 1 2) "' pname='" (:pname x) "' oct='" (:oct x) "' stem.dir='" (if (or (== v 0) (== v 2)) "up" "down") "'"
                                                            (if (:show x) (str " accid='" (:accid x) "'") (if (== (:accid x) "n") "" (str " accid.ges='" (:accid x) "'"))) "/>")))) "") "</layer>"))]
        (.push out (str "<measure n='" (inc b) "'" (if (== b (dec bars)) " right='end'" " right='invis'") "><staff n='1'>" (layer 0) (layer 1) "</staff><staff n='2'>" (layer 2) (layer 3) "</staff></measure>"))))
    (str "<?xml version='1.0' encoding='UTF-8'?><mei xmlns='http://www.music-encoding.org/ns/mei' meiversion='5.0'><meiHead><fileDesc><titleStmt><title/></titleStmt><pubStmt/></fileDesc></meiHead><music><body><mdiv><score><scoreDef><staffGrp symbol='brace' bar.thru='true'><staffDef n='1' lines='5' clef.shape='G' clef.line='2'/><staffDef n='2' lines='5' clef.shape='F' clef.line='4'/></staffGrp></scoreDef><section>"
         (.join out "") "</section></score></mdiv></body></music></mei>")))
