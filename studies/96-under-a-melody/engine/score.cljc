;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 96 · score: a way with its voices, written (MEI) and as what sounds. Time is counted in eighths, so
;; that a chord written twice, by an enharmony, can change its name halfway through a quarter.
;;
;;   a line   what a voice has, one note after another: [{:at :len (eighths) :midi :fifths :chord :tie (goes on from the
;;            note before) }]. Voice 0 is the melody; in a chorale 1–3 are alto, tenor and bass; under a free melody
;;            1–4 are the four voices of the accompaniment.

(ns score
  (:require ["../../95-modulation/kairotic/sound.mjs" :as s]
            ["../../95-modulation/kairotic/ways.mjs" :as w]
            ["../../89-elaboration/kairotic/tonal.mjs" :as t]))

(defn- tonic-in [chords x] (let [p (:place (nth chords (:chord-number x)))] (:tonic (w/read_name (nth (:in p) 0)))))
(defn- named "A pitch of the melody as the chord writes it, or as the nearest name to the key when it is not of the chord." [midi x tonic]
  (let [pc (mod midi 12) f (first (filterv #(== (t/fifths_pc %) pc) (:tones x)))]
    (if (some? f) f (first (sort-by (fn [f] (js/Math.abs (- f (+ tonic 2)))) (filterv #(== (t/fifths_pc %) pc) (range (- tonic 9) (+ tonic 15))))))))

(defn lines
  "The voices of a setting (voices.cljc's, over the notes of a melody) as lines. how: \"chorale\" or \"accompanied\"."
  [notes chords setting how]
  (let [xs (:spans setting) vs (:voices setting)
        span-at (fn [slot] (.findLast xs (fn [x] (<= (:slot x) slot))))
        melody (let [out []]
                 (loop [i 0 q 0]
                   (when (< i (count notes))
                     (let [n (nth notes i) x (span-at q)]
                       (.push out {:at (* 2 q) :len (* 2 (:quarters n)) :midi (:midi n) :fifths (named (:midi n) x (tonic-in chords x)) :chord (:chord-number x) :tie false})
                       (recur (inc i) (+ q (:quarters n))))))
                 out)
        voice (fn [v]
                (let [out []]
                  (doseq [[k x] (map-indexed vector xs)]
                    (let [n (nth (nth vs k) v) f2 (nth n 2 nil) at (* 2 (:slot x)) len (* 2 (:len x)) had (.at out -1) one {:midi (nth n 0) :chord (:chord-number x)}]
                      (cond
                        ;; the same chord goes on, and so does the note
                        (and had (== (:chord had) (:chord-number x)) (== (:midi had) (nth n 0)) (== (:fifths had) (nth n 1))) (aset had "len" (+ (:len had) len))
                        ;; written twice under another name: tied, halfway
                        (and (some? f2) (not (== f2 (nth n 1)))) (let [h (js/Math.floor (/ len 2))]
                                                                 (.push out (assoc one :at at :len h :fifths (nth n 1) :tie false))
                                                                 (.push out (assoc one :at (+ at h) :len (- len h) :fifths f2 :tie true)))
                        :else (.push out (assoc one :at at :len len :fifths (nth n 1) :tie false)))))
                  out))]
    (vec (concat [melody] (if vs (mapv voice (if (== how "chorale") [1 2 3] [0 1 2 3])) [])))))

(defn sounds
  "What is heard: [{:midi :at :len (quarters) :voice} …]. The melody says each of its notes; under it a pitch that is
   repeated is held."
  [ls]
  (vec (mapcat (fn [[v l]]
                 (let [out []]
                   (doseq [n l]
                     (let [had (.at out -1)]
                       (if (and had (> v 0) (== (:midi had) (:midi n))) (aset had "len" (+ (:len had) (/ (:len n) 2)))
                           (.push out {:midi (:midi n) :at (/ (:at n) 2) :len (/ (:len n) 2) :voice v}))))
                   out))
               (map-indexed vector ls))))

(def ^:private written-as "Eighths → MEI's dur and dots." {:12 [1 1] :8 [1 0] :6 [2 1] :4 [2 0] :3 [4 1] :2 [4 0] :1.5 [8 1] :1 [8 0] :0.5 [16 0]})
(defn- pieces "A line cut at the bar lines and into notes that can be written, tied: [{… :bar :beat :dur :dots :from-tie :to-tie}]." [l bar-of sizes]
  (vec (mapcat (fn [[k n]]
                 (let [out [] end (+ (:at n) (:len n))]
                   (loop [at (:at n)]
                     (when (< at (- end 0.001))
                       (let [[bar start stop] (bar-of at) room (- (js/Math.min end stop) at) d (first (filterv #(<= % room) sizes)) [dur dots] (aget written-as (str d))]
                         (.push out (assoc n :bar bar :beat (- at start) :at at :dur dur :dots dots :from-tie (or (> at (:at n)) (:tie n))
                                           :to-tie (or (< (+ at d) end) (js/Boolean (:tie (nth l (inc k) nil))))))
                         (recur (+ at d)))))
                   out))
               (map-indexed vector l))))

(defn- esc [x] (.replaceAll (.replaceAll (str x) "&" "&amp;") "<" "&lt;"))
(defn- signs [x] (.replaceAll (.replace (str x) (js/RegExp. "^([A-Ga-g])b") "$1♭") "#" "♯"))
(defn- key-short [k] (signs k))
(defn- degree-short [d] (.replace d (js/RegExp. "-dorian|-passing") ""))
(defn labels "Under each chord its degree, with the key where it is a new one: \"C: V\", \"IV = G: I\"; or its own :label." [chords]
  (vec (map-indexed (fn [i c]
                      (let [p (:place c) before (when (> i 0) (let [q (:place (nth chords (dec i)))] (nth (or (:as q) (:in q)) 0))) [k d] (:in p)]
                        (if (:label c) (:label c) (str (if (== before k) "" (str (key-short k) ": ")) (degree-short d) (if (:as p) (str " = " (key-short (nth (:as p) 0)) ": " (degree-short (nth (:as p) 1))) "")))))
                    chords)))

(defn- beamed "Marks where a beam begins and ends: eighths and shorter, two or more in a row within a beat of the bar." [ns beat]
  (let [short? (fn [n] (and n (some? (:midi n)) (>= (:dur n) 8))) joined? (fn [a b] (and (short? a) (short? b) (== (:bar a) (:bar b)) (== (js/Math.floor (/ (:beat a) beat)) (js/Math.floor (/ (:beat b) beat)))))]
    (doseq [[k n] (map-indexed vector ns)]
      (let [before (joined? (nth ns (dec k) nil) n) after (joined? n (nth ns (inc k) nil))]
        (aset n "beam-from" (and after (not before))) (aset n "beam-to" (and before (not after)))))
    ns))

(defn mei
  "The score: a chorale on two staves, or a melody over two. meter {:beats :upbeat} in quarters. Every note's id is
   n<chord>-<voice>-<number>; every accidental is written where its staff has not already said it. how may also be the
   staves themselves, each the lines it has ([[0] [1] [2 3]]); a note with no :midi is a rest, and :kind is its class. compound:
   each beat is a dotted quarter, whose eighths are its thirds."
  [ls chords how {:keys [beats upbeat compound]}]
  (let [beat (if compound 3 2) B (* beat beats) U (* beat (or upbeat 0))
        ls (if compound (mapv (fn [l] (mapv (fn [n] (assoc n :at (/ (js/Math.round (* 18 (:at n))) 12) :len (/ (js/Math.round (* 18 (:len n))) 12))) l)) ls) ls)
        bar-of (fn [at] (if (< at U) [0 (- U B) U] (let [b (js/Math.floor (/ (- at U) B))] [(+ b (if (> U 0) 1 0)) (+ U (* b B)) (+ U (* (inc b) B))])))
        ps (mapv #(beamed (pieces % bar-of (if compound [12 6 3 2 1.5 1 0.5] [8 6 4 3 2 1.5 1 0.5])) beat) ls) bars (inc (reduce max 0 (map (fn [l] (:bar (.at l -1))) ps)))
        chorale? (== how "chorale")
        staves (cond (js/Array.isArray how) how (== (count ls) 1) [[0]] chorale? [[0 1] [2 3]] :else [[0] [1 2] [3 4]])
        text (labels chords) out []]
    ;; the accidentals, in the order they are read on each staff
    (doseq [st staves b (range bars)]
      (let [said (js/Map.)]
        (doseq [n (sort-by (fn [n] (:at n)) (vec (mapcat (fn [v] (filterv #(and (== (:bar %) b) (some? (:midi %))) (nth ps v))) st)))]
          (let [x (s/written [(:midi n) (:fifths n)]) at (str (:pname x) (:oct x)) now (or (.get said at) "n")]
            (aset n "x" x)
            ;; (a note tied from the bar before keeps its sign without saying it, and says nothing for the ones after it)
            (if (and (:from-tie n) (== (:beat n) 0))
              (aset n "show" false)
              (do (aset n "show" (not (== now (:accid x)))) (.set said at (:accid x))))))))
    (doseq [b (range bars)]
      (let [first-at (if (> U 0) (if (== b 0) (- U B) (+ U (* (dec b) B))) (* b B))]
        (.push out (str "<measure n='" (if (> U 0) b (inc b)) "'" (if (and (== b 0) (> U 0)) " metcon='false'" "") (if (== b (dec bars)) " right='end'" "") ">"))
        (doseq [[si st] (map-indexed vector staves)]
          (.push out (str "<staff n='" (inc si) "'>"))
          (doseq [[li v] (map-indexed vector st)]
            (.push out (str "<layer n='" (inc li) "'>"))
            (doseq [[k n] (map-indexed vector (nth ps v)) :when (== (:bar n) b)]
              (if (nil? (:midi n))
               (.push out (str "<rest dur='" (:dur n) "'" (if (> (:dots n) 0) " dots='1'" "") "/>"))
               (let [x (:x n)]
                (.push out (str (if (:beam-from n) "<beam>" "") "<note xml:id='n" (:chord n) "-" v "-" k "'" (if (:kind n) (str " type='" (:kind n) "'") "") " dur='" (:dur n) "'" (if (> (:dots n) 0) " dots='1'" "")
                                (cond (and (:from-tie n) (:to-tie n)) " tie='m'" (:from-tie n) " tie='t'" (:to-tie n) " tie='i'" :else "")
                                " pname='" (:pname x) "' oct='" (:oct x) "'" (if (== (count st) 2) (str " stem.dir='" (if (== li 0) "up" "down") "'") "")
                                (if (:show n) (str " accid='" (:accid x) "'") (if (== (:accid x) "n") "" (str " accid.ges='" (:accid x) "'"))) "/>" (if (:beam-to n) "</beam>" ""))))))
            (.push out "</layer>"))
          (.push out "</staff>"))
        (doseq [[i c] (map-indexed vector chords)]
          (let [at (* beat (:slot c)) [bar start] (bar-of at)]
            (when (== bar b)
              (.push out (str "<harm staff='" (count staves) "' place='below' tstamp='" (inc (/ (- at (if (and (== b 0) (> U 0)) 0 start)) (if compound 1 2))) "'>" (esc (nth text i)) "</harm>")))))
        (.push out "</measure>")))
    (str "<?xml version='1.0' encoding='UTF-8'?><mei xmlns='http://www.music-encoding.org/ns/mei' meiversion='5.0'><meiHead><fileDesc><titleStmt><title/></titleStmt><pubStmt/></fileDesc></meiHead><music><body><mdiv><score><scoreDef meter.count='" (if compound (* 3 beats) beats) "' meter.unit='" (if compound 8 4) "'><staffGrp bar.thru='false'>"
         (cond (== (count staves) 1) "<staffDef n='1' lines='5' clef.shape='G' clef.line='2'/>"
               chorale? "<staffGrp symbol='brace' bar.thru='true'><staffDef n='1' lines='5' clef.shape='G' clef.line='2'/><staffDef n='2' lines='5' clef.shape='F' clef.line='4'/></staffGrp>"
               :else "<staffDef n='1' lines='5' clef.shape='G' clef.line='2'/><staffGrp symbol='brace' bar.thru='true'><staffDef n='2' lines='5' clef.shape='G' clef.line='2'/><staffDef n='3' lines='5' clef.shape='F' clef.line='4'/></staffGrp>")
         "</staffGrp></scoreDef><section>" (.join out "") "</section></score></mdiv></body></music></mei>")))
