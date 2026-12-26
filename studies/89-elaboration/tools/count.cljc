;; SPDX-License-Identifier: MPL-2.0
;; Study 89 · the soft rules' tables, counted in Bach (discussion #731): over the calibration chorales (those whose
;; number is not a multiple of 5), every phrase read as the engine reads a candidate — the candidates whose notes are his
;; and that pass the hard rules (cadences.cljc's matches?), each weighing 1/k when k readings fit his notes — and each
;; counted rule's context and outcome tallied by the rule's own reading (core.cljc's tally). Writes
;; engine/cadence_tables.cljc (MPL-2.0, counted from the corpus: its provenance in its header and in THIRD_PARTY.md);
;; compile again afterwards.
;;   node studies/89-elaboration/tools/count.mjs && node studies/89-elaboration/tools/compile.mjs

(ns count
  (:require ["node:fs" :as fs]
            ["./corpus.mjs" :refer [chorales heldOut]]
            ["../kairotic/cadences.mjs" :as c]
            ["../kairotic/core.mjs" :as core]
            ["../kairotic/tonal.mjs" :as t]
            ["../kairotic/plan.mjs" :as plan]))

(def catalogue
  (let [m (js/Map.)]
    (doseq [e (:entries (js/JSON.parse (fs/readFileSync (js/URL. "../data/catalogue.json" js/import.meta.url) "utf8")))]
      (.set m (:id e) e))
    m))

(defn readings
  "Bach's reading of each phrase of a chorale: the candidates that sound his notes and pass the hard rules, in the key
   the corpus reads at the phrase's end (phrases.json's keys, read from all four voices of the whole phrase: three bass
   notes alone often fit more than one key). Where none of them is in that key, all of them."
  ([ch] (readings ch {:weights {} :off []}))
  ([ch style]
   (let [problem (c/problem (:key ch) (:phrases ch) {})
         home (t/read-key (:key ch))]
     (vec (map-indexed
           (fn [i p]
             (let [ctx {:given (:given problem) :place p :index i :chosen []}
                   all (filterv #(and (c/matches? % (:satb p)) (not (:refused (core/judge c/all-hard-rules style ctx %))))
                                (c/candidates home (:soprano p)))
                   ;; one reading, the catalogue's (engine/reading.cljc: Bach's cadence read from his four voices), where
                   ;; a candidate says it exactly: its key, its bass, its figures and the V's figure; else the candidates
                   ;; in the corpus's key, shared
                   e (.get catalogue (:id p))
                   in-key #(= (:name (:key %)) (:key e))
                   near #(and (in-key %) (= (.join (:bass %)) (.join (:bass e))) (= (:figure %) (:figure e)))
                   one (when e (filterv #(and (near %) (= (.join (c/figured-bass %)) (.join (:figured e)))) all))
                   ;; else the catalogue's key, bass and V's figure, then its key alone: the corpus's last key can take
                   ;; a half cadence for a close in another key (III4/2 – V/V – V in d minor, ending on A major, read
                   ;; as a 6/4 to an a minor i)
                   nears (when e (filterv near all))
                   keyed (when e (filterv in-key all))
                   end (:name (t/read-key (last (:keys p))))
                   his (filterv #(= (:name (:key %)) end) all)]
               (cond (seq one) [(first one)]
                     (seq nears) nears
                     (seq keyed) keyed
                     ;; a phrase the catalogue reads in a key no candidate fits is not counted, rather than counted in
                     ;; a key it is not in
                     (and e (:key e)) []
                     (seq his) his
                     :else all)))
           (:phrases ch))))))

(defn bump! "Adds 1 to o[k]." [o k] (aset o k (+ (or (aget o k) 0) 1)))
(defn row! "o[k], made an empty object if there is none." [o k] (or (aget o k) (let [r (js-obj)] (aset o k r) r)))

;; the file is the same from one run to the next: rows and outcomes sorted, counts rounded to 1/1000
(defn r3 [x] (/ (js/Math.round (* x 1000)) 1000))
(defn edn [o ind]
  (str "{" (.join (.map (.sort (js/Object.keys o))
                        (fn [k j]
                          (let [q (js/JSON.stringify k) v (aget o k)]
                            (str (if (pos? j) (str "\n" ind) "") q " "
                                 (if (= "object" (js/typeof v)) (edn v (str ind (.repeat " " (+ (count q) 2)))) (r3 v))))))
                  "")
       "}"))

(defn count-tables []
  (let [tables (js-obj)
        cal (filterv #(not (heldOut (:chorale %))) (chorales))
        n (atom {:phrases 0 :read 0 :single 0})]
    (doseq [ch cal]
      (let [problem (c/problem (:key ch) (:phrases ch) {})
            rs (readings ch)]
        (doseq [[i p] (map-indexed vector (:phrases ch))]
          (swap! n update :phrases inc)
          (let [mine (nth rs i)]
            (when (seq mine)
              (swap! n update :read inc)
              (when (== 1 (count mine)) (swap! n update :single inc))
              (let [prevs (if (and (pos? i) (seq (nth rs (dec i)))) (nth rs (dec i)) [nil])]
                (doseq [cand mine prev prevs]
                  (let [ctx {:given (:given problem) :place p :index i :chosen (if prev [prev] [])}]
                    (doseq [r c/counted-rules :when (not (false? (:tally r)))]
                      (core/tally tables r ctx cand (/ 1 (* (count mine) (count prevs)))))))))))))
    ;; the key a phrase closes in is known: the catalogue's (the corpus's reading from all four voices of the whole
    ;; phrase, where it does not take a minor key's tierce de Picardie for the V of another, data/catalogue.json):
    ;; counted from there, one per phrase, and not from the readings of three bass notes, which where none fits his key
    ;; share the phrase among other keys (that once put the subdominant above the dominant in first phrases)
    (let [kp (first (filter #(= "cadence/key-by-position" (:id %)) c/counted-rules))]
      (aset tables (:table kp) (js-obj))
      (doseq [ch cal]
        (let [problem (c/problem (:key ch) (:phrases ch) {})]
          (doseq [[i p] (map-indexed vector (:phrases ch))]
            (let [e (.get catalogue (:id p))
                  k (if (and e (:key e)) (t/read-key (str (.replace (:key e) #"m$" "") " " (:mode e))) (t/read-key (last (:keys p))))]
              (core/tally tables kp {:given (:given problem) :place p :index i :chosen []}
                          {:key k :relation (t/relation (:key (:given problem)) k)} 1))))))
    ;; how often Bach writes again, in a chorale, the cadence (bass and figures) of an earlier phrase that closed in the
    ;; same key under the same last two soprano notes: from the catalogue's calibration phrases, one count a phrase
    (let [rp (row! tables "repeat-in-chorale")
          by (js/Map.)]
      (doseq [e (.values catalogue) :when (and (not (heldOut (:chorale e))) (:figured e))]
        (when-not (.has by (:chorale e)) (.set by (:chorale e) []))
        (.push (.get by (:chorale e)) e))
      (doseq [es (.values by) [j e] (map-indexed vector es)]
        (let [prev (filterv #(and (= (:key %) (:key e)) (= (.join (:soprano %)) (.join (:soprano e))) (== (:hold %) (:hold e)))
                            (take j es))]
          (when (seq prev)
            (bump! (row! rp (:mode e))
                   (if (some #(and (= (.join (:bass %)) (.join (:bass e))) (= (.join (:figured %)) (.join (:figured e)))) prev)
                     "same" "other"))))))
    ;; the plan of the chorale (engine/plan.cljc): the key each phrase closes in and whether its cadence closes, stays
    ;; open or deceives, by its place among six (first, early, middle, late, penultimate, last); from the catalogue, one
    ;; count a phrase, and a phrase whose cadence the catalogue does not name counts only its key
    (let [pk (row! tables "plan-key-by-place") pc (row! tables "plan-class-by-place")]
      (doseq [ch cal]
        (let [home (t/read-key (:key ch)) n (count (:phrases ch))]
          (doseq [[i p] (map-indexed vector (:phrases ch))
                  :let [e (.get catalogue (:id p))]
                  :when (and e (:key e))]
            (let [row (str (:mode home) "|" (plan/place-of i n))
                  k (t/read-key (str (.replace (:key e) #"m$" "") " " (:mode e)))]
              (bump! (row! pk row) (or (t/relation home k) "far"))
              (when (:formula e) (bump! (row! pc row) (plan/class-of (:formula e)))))))))
    (assoc @n :tables tables :chorales (count cal))))

(when (= js/import.meta.url (str "file://" (nth js/process.argv 1)))
  (let [{:keys [tables phrases read single chorales]} (count-tables)]
    (fs/writeFileSync (js/URL. "../engine/cadence_tables.cljc" js/import.meta.url)
                      (str ";; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 89 · the cadence step's tables, counted by tools/count.mjs (do not edit by hand): from " read " of the
;; " phrases " phrases of the " chorales " chorales of Bach's whose number is not a multiple of 5 (the corpus of
;; studies/_shared/chorales, after Craig Sapp's edition, CC BY-NC-SA 4.0; these counts are MPL-2.0, see THIRD_PARTY.md).
;; {table {row {outcome weight}}}: each phrase weighs 1, shared among the readings that fit his notes.

(ns cadence_tables)

(def tables
  " (edn tables "   ") ")
"))
    (println (str single " read as the catalogue reads them; " read " of " phrases " calibration phrases read; "
                  (count (js/Object.keys tables)) " tables, "
                  (apply + (map #(count (js/Object.keys %)) (js/Object.values tables))) " rows"))))
