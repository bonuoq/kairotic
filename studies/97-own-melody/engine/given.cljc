;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 97 · given: any two to four voices over a figured bass, moved with the melody's own motives (discussions #342, #323). What
;; `cac figuration` asks where its manner is the motive.
;;
;; The study's own pieces come with their harmony; here the voices and the chords are given, and all of it stands: the melody, each voice's
;; note on each beat, the chords. So nothing leads the voices and none is late to a chord (figure.cljc and nuance.cljc move them); what is
;; left is what motive.cljc has: the figures of the melody's motives, the countermotive, the links, the graces and the chords that pass.
;;
;;   given    {:key "Am" :keys ["Am" …] (a beat's, or all in :key) :chords [{:root "A" | pitch class, :kind "m"} or nil] (a beat's)
;;             :voices [[{:at :len :midi}] …] (from the melody down, the bass last, in beats) :still (the beat from which nothing moves)}
;;   moved    the figures chosen, and the voices with them

(ns given
  (:require ["../../95-modulation/kairotic/ways.mjs" :as w]
            ["./line.mjs" :as l]
            ["./harmony.mjs" :as h]
            ["./pulse.mjs" :as p]
            ["./motive.mjs" :as m]))

(def ^:private stacked "Where each interval of a chord lies on the line of fifths from its root, by its semitones." {0 0 3 -3 4 4 6 -6 7 1 8 8 9 -9 10 -2 11 5})
(def ^:private places "The voice of the engine that each voice given is: the melody, the alto, the tenor, the bass." {2 [0 3] 3 [0 1 3] 4 [0 1 2 3]})
(def USED "How many of the melody's motives are at work unless others are asked for, as in a whole chorale." 4)
(def LINKS "How many of the pairs are free links: as in a whole chorale, that has a chord a beat too." 0.6)

(defn- chord-of "A chord as the engine reads one. ivs: its semitones from the root." [id root ivs key]
  (let [f (l/named root key) tones (mapv (fn [x] (+ f (get stacked x))) ivs)]
    {:id id :tones tones :pcs (mapv (fn [x] (mod (+ root x) 12)) ivs) :letters (into {} (map (fn [t] [(h/letter t) t]) tones)) :of (:name key)}))

(defn ready
  "What is given, as motive.cljc reads a result: {:piece :lines :ids :setting :per}. kinds: {kind [semitones]}. Beats whose chord is nil have no figures.
   parts: in how many a beat is divided (4), and own, patterns written by hand."
  [G kinds parts own]
  (let [vs (:voices G) places-of (get places (count vs)) T (count (:chords G)) home (w/read_name (:key G)) by {}
        key-at (fn [q] (let [k (nth (or (:keys G) []) q nil)] (if k (or (aget by k) (aset by k (w/read_name k))) home)))
        chords {} ids (mapv (fn [c q] (if (nil? c) "none" (let [key (key-at q) id (str (:name key) "." (:root c) (:kind c))] (when (nil? (aget chords id)) (aset chords id (chord-of id (:root c) (get kinds (:kind c)) key))) id))) (:chords G) (range T))
        at-beat (fn [t] (max 0 (min (dec T) (js/Math.floor (+ t 1e-6)))))
        ;; a note as its chord writes it, or as the key does
        written (fn [n v] (let [q (at-beat (:at n)) c (aget chords (nth ids q)) pc (mod (:midi n) 12) i (if c (.indexOf (:pcs c) pc) -1) f (if (>= i 0) (nth (:tones c) i) (l/named (:midi n) (key-at q)))]
                            {:at (p/snap (* l/BEAT (:at n))) :len (p/snap (* l/BEAT (:len n))) :midi (:midi n) :fifths f :chord q :tie false :kind (if (and (== v 0) (> (js/Math.abs (- (:at n) (js/Math.round (:at n)))) 1e-6)) "inner" nil)}))
        lines (mapv (fn [v] (let [i (.indexOf places-of v)] (if (< i 0) [] (mapv (fn [n] (written n v)) (nth vs i))))) [0 1 2 3])
        ;; the melody's phrases: what lies between two silences
        phrases (reduce (fn [out n] (let [had (.at out -1) x (when had (.at had -1))] (if (and x (< (- (:at n) (+ (:at x) (:len x))) 1e-6)) (do (.push had n) out) (do (.push out [n]) out)))) [] (nth vs 0))
        read (mapv (fn [ns] (l/melody (mapv (fn [n] {:midi (:midi n) :quarters (:len n)}) ns) home)) phrases)
        all (m/said_most read)]
    (p/onto {:lines lines :ids ids :setting {:voices true}
             :piece {:T T :last (- T (min T (:still G))) :key home :keys (mapv key-at (range T)) :chords (vec (cond-> (js/Object.values chords) (some (fn [c] (nil? c)) (:chords G)) (conj {:id "none" :tones [0] :pcs [] :letters {}})))
                     :cantus (vec (mapcat identity read)) :motives all}}
            (or parts 4) own)))

(defn stock
  "Every figure there could be (motive.cljc's), but for those that would leave out a voice's own note on the beat: a figure that comes in late has a rest there, unless the voice is held from before."
  [r]
  (mapv (fn [fs] (filterv (fn [f] (not (and (:late f) (== (:at (m/note-at (nth (:lines r) (:voice f)) (* l/BEAT (:beat f)))) (* l/BEAT (:beat f)))))) fs)) (m/stock (:piece r) r nil nil true)))
(defn moved
  "The voices moved. how: {:manner (\"varied\" | \"airy\" | \"running\") :motives (places in the piece's, or the first four) :asks {beat {voice \"holds\" | \"moves\" | a figure's id}}
   (voices 0 to 3) :graces :passing (\"none\" | \"bach\" | \"more\") :seed :stock (`stock`'s, if it is already there) :was (what this gave with all but the seed the same: only drawn again)}. {:lines :filling :world :counter :missed [[beat voice]] (what was asked and no filling has)}."
  [r how]
  (let [P (:piece r) S (m/held (or (:stock how) (stock r)) (:asks how)) used (or (:motives how) (vec (range (min USED (count (:motives P))))))
        base {:manner (or (:manner how) "varied") :motives used :links LINKS :graces (or (:graces how) "bach") :passing (or (:passing how) "bach") :home true :asks (:asks how) :patterns (:patterns how) :stock S}
        counter (if (:was how) (:counter (:was how)) (:id (nth (m/counters P S base r) 0 nil))) world (if (:was how) (:world (:was how)) (m/world P r {} (assoc base :counter counter)))
        filling (m/draw world (h/random (or (:seed how) 1))) out (m/filled r filling)
        has (fn [f v] (some (fn [g] (when (and g (== (:voice g) v)) g)) [f (:with f)]))]
    {:lines (:lines out) :filling filling :world world :counter counter
     :missed (vec (mapcat (fn [[q a]] (keep (fn [[v x]] (when-not (== x "holds") (let [g (has (nth filling (js/Number q)) (js/Number v))] (when-not (and g (or (== x "moves") (== (m/own-id g) x))) [(js/Number q) (js/Number v)])))) (js/Object.entries a)))
                          (js/Object.entries (or (:asks how) {}))))}))
(defn ways
  "What a voice could have on a beat, the likeliest first: [{:id :rhythm :moves :kind :motive :notes :share (of the fillings)}]."
  [world q v]
  (let [by {}]
    (doseq [f (nth (:through world) q) g [f (:with f)]]
      (when (and g (== (:voice g) v))
        (let [id (m/own-id g) had (or (aget by id) (aset by id (assoc g :id id :share 0)))] (aset had "share" (+ (:share had) (:mass f))))))
    (vec (sort-by (fn [g] (- (:share g))) (js/Object.values by)))))
