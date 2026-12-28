;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 97 · key: the keys a melody can be read in, each with how likely it is and why (discussions #342, #353).
;; A melody does not say its key: that of a chorale was the edition's, and that of a phrase came from Bach's four voices. Here the melody alone is
;; asked, and the keys are offered as the closes are, for the musician to choose one.
;;
;;   a reading   {:name "am" :tonic (in fifths) :mode :share :last (the degree it ends on, in semitones) :ended (how many counted end there) :of (how many
;;               there are in that mode) :outside (its notes that are not of the key, in MIDI)}
;;
;; Its weight: how many of the melodies counted are in that mode, how many of them end on that degree, and how long they stay on each degree it has
;; (keys.edn). The degrees weigh half: a melody's notes go together, and counted one by one they say too much (README).

(ns key
  (:require ["../../75-voice/kairotic/edn.mjs" :refer [readEdn readText]]
            ["../../95-modulation/kairotic/ways.mjs" :as w]))

(def counts (readEdn (js-await (readText (js/URL. "../keys.edn" js/import.meta.url)))))
(def HALF "How much the degrees weigh beside the last note and the mode." 0.5)
(def FEW "Added to every count, so that what was not counted can be." 0.3)
(def degree-words "A degree by its semitones over the tonic."
  {"major" ["its tonic" "a raised tonic" "its 2nd" "a lowered 3rd" "its 3rd" "its 4th" "a raised 4th" "its 5th" "a lowered 6th" "its 6th" "a lowered 7th" "its 7th"]
   "minor" ["its tonic" "a lowered 2nd" "its 2nd" "its 3rd" "a raised 3rd" "its 4th" "a raised 4th" "its 5th" "its 6th" "its raised 6th" "its 7th" "its raised 7th"]})
(def ^:private scales {"major" [0 2 4 5 7 9 11] "minor" [0 2 3 5 7 8 9 10 11]})
(def ^:private letters ["F" "C" "G" "D" "A" "E" "B"])

(defn- signature "The sharps of a key, or its flats below 0." [tonic mode] (if (== mode "minor") (- tonic 3) tonic))
(defn- spelled "A tonic by its semitones, written as near as can be to a key signature." [pc mode near]
  (let [f0 (mod (* 7 pc) 12)] (reduce (fn [a b] (if (< (js/Math.abs (- (signature b mode) near)) (js/Math.abs (- (signature a mode) near))) b a)) [f0 (- f0 12)])))
(defn- name-of [tonic mode]
  (let [x (inc tonic) n (nth letters (mod x 7)) k (js/Math.floor (/ x 7)) s (.repeat (if (< k 0) "b" "#") (js/Math.abs k))] (if (== mode "minor") (str (.toLowerCase n) s "m") (str n s))))

(defn readings
  "The keys a melody can be read in, the likeliest first. phrases: [[{:midi :quarters}]]; what: \"chorale\" or \"phrase\"; near: the name of a key whose signature says how they are written, or nil."
  [phrases what near]
  (let [T (get counts what) notes (vec (mapcat (fn [ns] ns) phrases)) end (:midi (.at notes -1)) all (+ (:n (get T "major")) (:n (get T "minor")))
        near (if near (let [k (w/read_name near)] (signature (:tonic k) (:mode k))) 0)
        logs (vec (mapcat (fn [mode]
                            (let [t (get T mode) long (reduce + 0 (js/Object.values (:degrees t))) in (fn [m k n] (js/Math.log (/ (+ FEW (or (get m (str k)) 0)) (+ n (* 12 FEW)))))]
                              (mapv (fn [pc] (let [deg (fn [m] (mod (- m pc) 12)) last (deg end) tonic (spelled pc mode near)]
                                               {:name (name-of tonic mode) :tonic tonic :mode mode :last last :ended (or (get (:last t) (str last)) 0) :of (:n t)
                                                :outside (vec (distinct (map :midi (filterv (fn [n] (not (.includes (get scales mode) (deg (:midi n))))) notes))))
                                                :log (+ (js/Math.log (/ (:n t) all)) (in (:last t) last (:n t)) (* HALF (reduce (fn [a n] (+ a (* (:quarters n) (in (:degrees t) (deg (:midi n)) long)))) 0 notes)))}))
                                    (range 12))))
                          ["major" "minor"]))
        top (reduce max (map :log logs)) sum (reduce + 0 (map (fn [x] (js/Math.exp (- (:log x) top))) logs))]
    (vec (sort-by (fn [x] (- (:share x))) (mapv (fn [x] (-> (assoc x :share (/ (js/Math.exp (- (:log x) top)) sum)) (dissoc :log))) logs)))))

(def OFFERED "How many keys are shown, besides the one that is given." 4)
(defn offered "The first readings, and the one given wherever it is." [ks given] (filterv identity (vec (map-indexed (fn [i k] (when (or (< i OFFERED) (== (:name k) given)) k)) ks))))
(defn of-chorale "A whole chorale's readings, of those chorale.cljc's melodies has." [m] (readings (mapv (fn [ph] (or (:sung ph) (:notes ph))) (:phrases m)) "chorale" (:home m)))
(defn of-phrase "One phrase's." [ph] (readings [(or (:sung ph) (:notes ph))] "phrase" (:key ph)))
