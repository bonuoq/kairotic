;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 96 · melody: the melodies a modulation is put under. Study 94's (none is Bach's), the chorales the
;; engines were not calibrated on (a page or a tool reads the corpus and hands it over; it stays in studies/_shared), and
;; the musician's own, written as text. A note is {:midi :quarters :strong [bool a quarter]}.

(ns melody
  (:require ["../../75-voice/kairotic/edn.mjs" :refer [readEdn readText]]))

(defn key-name "A key as the ways write it: C, Bb, f#m." [{:keys [tonic mode]}]
  (let [t (.replace (.replace tonic "♭" "b") "♯" "#")] (if (== mode "minor") (str (.toLowerCase (.slice t 0 1)) (.slice t 1) "m") t)))
(defn- corpus-key [text] (let [[tonic mode] (.split text " ")] (key-name {:tonic tonic :mode mode})))

(defn notes "A phrase of quarters, a note a quarter, as notes." [soprano strong]
  (vec (map-indexed (fn [i m] {:midi m :quarters 1 :strong [(js/Boolean (nth strong i))]}) soprano)))

(defn- upbeat "The quarters before the first strong one." [strong] (let [i (.findIndex strong (fn [x] (js/Boolean x)))] (if (> i 0) i 0)))

(defn stretched
  "A melody whose every quarter lasts n: 1 as it is, 2 in half notes, 4 in whole ones, as a chorale prelude has it. The
   first quarter of each two is strong."
  [ns n]
  (if (== n 1) ns (mapv (fn [x] (let [q (* n (:quarters x))] (assoc x :quarters q :strong (mapv #(== (mod % 2) 0) (range q))))) ns)))

(defn ^:async loadMelodies "Study 94's: [{:id :name :ref :from :phrases [{:notes :from}]}]." []
  (mapv (fn [m] (let [from (key-name (:key m))] {:id (:id m) :name (:name m) :ref (:ref m) :from from :phrases (mapv (fn [p] {:from from :beats (nth (:meter m) 0) :upbeat (upbeat (:strong p)) :notes (notes (:soprano p) (:strong p))}) (:phrases m))}))
        (readEdn (js-await (readText (js/URL. "../../94-figured-bass/melodies.edn" js/import.meta.url))))))

(defn phrase "A phrase of the corpus: its soprano, the key it starts in and the one it closes in, and where Bach goes into that one for good." [p]
  (let [keys (:keys p) to (corpus-key (.at keys -1)) n (count keys)
        entry (loop [i n] (if (and (> i 0) (== (corpus-key (nth keys (dec i))) to)) (recur (dec i)) i))]
    {:id (:id p) :from (corpus-key (nth keys 0)) :to to :entry (if (and (> entry 0) (< entry n)) entry nil)
     :beats (if (.startsWith (:meter p) "3") 3 4) :upbeat (upbeat (:strong p)) :notes (notes (mapv #(nth % 0) (:satb p)) (:strong p))}))

(defn chorales "The held-out chorales (one in five) of the corpus's phrases, as melodies." [phrases]
  (let [by (js/Map.)]
    (doseq [p phrases :when (and (== (mod (:chorale p) 5) 0) (>= (count (:satb p)) 3))]
      (when-not (.has by (:chorale p))
        (.set by (:chorale p) {:id (str "chorale-" (:chorale p)) :name (str "Chorale " (:chorale p) ", " (:title p)) :ref "Bach's soprano, one of the chorales the engines were not calibrated on" :phrases []}))
      (.push (:phrases (.get by (:chorale p))) (phrase p)))
    (vec (.values by))))

(def ^:private steps {:c 0 :d 2 :e 4 :f 5 :g 7 :a 9 :b 11})
(defn read-melody
  "A melody written as text: notes with their octave (4 when none is said, then the last one said) and, after a colon,
   their quarters: \"G4 | C5:2 B4 A4 | G4:4\". beats: the quarters of a measure; a first bar line sooner than that closes an
   upbeat. Gives {:notes :beats :upbeat} or {:error}."
  [text beats]
  (let [out [] tokens (.filter (.split (.replace text (js/RegExp. "\\|" "g") " | ") (js/RegExp. "\\s+")) (fn [t] (not (== t ""))))]
    (loop [i 0 oct 4 q 0 upbeat nil]
      (if (< i (count tokens))
        (let [t (nth tokens i)]
          (if (== t "|")
            (recur (inc i) oct q (if (nil? upbeat) (mod q beats) upbeat))
            (let [m (.match t (js/RegExp. "^([A-Ga-g])(##|#|bb|b)?(\\d)?(?::(\\d+))?$"))]
              (if (nil? m)
                {:error (str "\"" t "\" is not a note: write them as C5, F#4 or Bb4:2")}
                (let [o (if (nth m 3) (js/Number (nth m 3)) oct) n (if (nth m 4) (js/Number (nth m 4)) 1)
                      midi (+ (* 12 (inc o)) (get steps (.toLowerCase (nth m 1))) (get {"##" 2 "#" 1 "b" -1 "bb" -2} (or (nth m 2) "") 0))]
                  (if (or (< n 1) (> n 16))
                    {:error (str "\"" t "\": a note lasts from 1 to 16 quarters")}
                    (do (.push out {:midi midi :quarters n :at q}) (recur (inc i) o (+ q n) upbeat))))))))
        (cond
          (< (count out) 3) {:error "write three notes or more"}
          (> q 64) {:error "a phrase has 64 quarters at most"}
          :else {:beats beats :upbeat (or upbeat 0) :notes (mapv (fn [x] {:midi (:midi x) :quarters (:quarters x)
                                       :strong (mapv (fn [k] (let [b (mod (+ (- (+ (:at x) k) (or upbeat 0)) (* 64 beats)) beats)] (or (== b 0) (and (== beats 4) (== b 2))))) (range (:quarters x)))})
                              out)})))))
