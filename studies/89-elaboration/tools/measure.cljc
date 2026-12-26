;; SPDX-License-Identifier: MPL-2.0
;; Study 89 · how the cadence step does on the held-out chorales (discussion #731, how it is measured, 2): every
;; chorale whose number is a multiple of 5, never counted in the tables. Each chorale is run as the engine runs it (each
;; phrase after the cadence it chose for the one before); for each phrase, where in its ranking the first candidate that
;; sounds Bach's notes is (the reader is cadences.cljc's matches?, the same that counted the tables). Against two others:
;; uniform (any candidate left, alike) and each counted rule switched off in turn.
;;   node studies/89-elaboration/tools/measure.mjs [held-out|calibration] [--rules]

(ns measure
  (:require ["./corpus.mjs" :refer [chorales heldOut]]
            ["../kairotic/cadences.mjs" :as c]
            ["../kairotic/core.mjs" :as core]
            ["../kairotic/tonal.mjs" :as t]
            ["../kairotic/cadence_tables.mjs" :refer [tables]]))

(def which (or (nth js/process.argv 2 nil) "held-out"))
(def chosen (filterv #(= (= which "held-out") (heldOut (:chorale %))) (chorales)))

(defn n1 "1 if x holds, else 0." [x] (if x 1 0))

(defn unprepared?
  "A 7th or a 9th (or its inversion, a 2nd) between the soprano at quarter at and the bass b, that the soprano did not
   hold from the quarter before."
  [s at b]
  (and (contains? #{1 2 10 11} (mod (- (nth s at) b) 12)) (not (and (pos? at) (== (nth s (dec at)) (nth s at))))))

(defn phrase-measure
  "How one phrase's ranking does, as numbers to sum over the phrases."
  [e p]
  (let [sat (:satb p) alts (:alternatives e)
        mine? #(c/matches? (:cand %) sat)
        hits (vec (keep-indexed (fn [k a] (when (mine? a) k)) alts))
        ;; the close alone: the first candidate's last two bass notes and last chord's root are his, whatever comes before
        c0 (:cand (first alts))
        end (:name (t/read-key (last (:keys p))))
        ;; a 7th or a 9th between the soprano and the bass, on the cadence's first two quarters
        ats (when c0 (mapv #(+ (- (count (:soprano p)) 3 (or (:hold c0) 0)) %) [0 1]))
        ;; his notes in the key the corpus reads (where the notes alone fit more than one key, the corpus's reading)
        kh (.findIndex alts #(and (= end (:name (:key (:cand %)))) (mine? %)))
        ;; the same, whatever chord is over the bass before the cadence's two (as the ranking was read before 22 December)
        ch0 (.findIndex alts #(c/matches? (assoc (:cand %) :ante {:chord nil}) sat))
        h (first hits)]
    {:n 1 :remain (:remain e)
     ;; its key, against the key the corpus reads at the phrase's end (phrases.json's keys, from the whole phrase)
     :key (n1 (and c0 (= (:name (:key c0)) end)))
     :sevenths (if c0 (count (filter #(unprepared? (:soprano p) (nth ats %) (nth (:abs c0) %)) [0 1])) 0)
     ;; … and Bach's own bass on the same quarters
     :bach7 (if c0 (count (filter #(unprepared? (:soprano p) % (nth (nth sat %) 3)) ats)) 0)
     :close1 (n1 (and c0 (some #(and (mine? %) (== (nth (:abs (:cand %)) 1) (nth (:abs c0) 1))
                                    (== (nth (:abs (:cand %)) 2) (nth (:abs c0) 2))) alts)))
     :keyed1 (n1 (== kh 0)) :keyed3 (n1 (and (>= kh 0) (< kh 3)))
     :coarse1 (n1 (== ch0 0)) :coarse3 (n1 (and (>= ch0 0) (< ch0 3)))
     :said (n1 (some? h)) :rank (if (some? h) (inc h) 0)
     :top1 (n1 (and (some? h) (== h 0))) :top3 (n1 (and (some? h) (< h 3)))
     :uniform (if (some? h) (/ (count hits) (:remain e)) 0)}))

(defn measure [style]
  (let [rows (vec (for [ch chosen
                        :let [{:keys [trace]} (core/solve (c/problem (:key ch) (:phrases ch) tables) style {})]
                        [i e] (map-indexed vector trace)]
                    (phrase-measure e (nth (:phrases ch) i))))
        sum (into {} (map (fn [k] [k (apply + (map k rows))])
                          [:n :said :top1 :top3 :remain :uniform :rank :close1 :key :sevenths :keyed1 :keyed3 :bach7
                           :coarse1 :coarse3]))]
    (assoc sum :remain (/ (:remain sum) (:n sum)) :rank (/ (:rank sum) (:said sum)))))

(defn pct [a b] (str (.toFixed (/ (* 100 a) b) 1) "%"))

(let [{:keys [n said top1 top3 remain rank close1 key sevenths bach7 coarse1 coarse3 keyed1 keyed3 uniform]}
      (measure {:weights {} :off []})]
  (println (str which ": " (count chosen) " chorales, " n " phrases, one run each (the cheapest; no draws)"))
  (println (str "  Bach's cadence among those left: " said " (" (pct said n) "); " (.toFixed remain 0) " candidates left a phrase on average"))
  (println (str "  first: " top1 " (" (pct top1 n) "); among the first three: " top3 " (" (pct top3 n) "); his mean rank " (.toFixed rank 1)))
  (println (str "  the first candidate's close alone (its last two bass notes, whatever the approach and the figure) his: " close1 " (" (pct close1 n) ")"))
  (println (str "  the first candidate's key the corpus's: " key " (" (pct key n) "); an unprepared 7th or 9th between the soprano and its bass: " sevenths " (Bach's own bass, on the same quarters: " bach7 ")"))
  (println (str "  whatever the chord before the cadence's two: first " coarse1 " (" (pct coarse1 n) "), among the first three " coarse3 " (" (pct coarse3 n) ")"))
  (println (str "  his notes in the corpus's key: first " keyed1 " (" (pct keyed1 n) "), among the first three " keyed3 " (" (pct keyed3 n) ")"))
  (println (str "  uniform among those left, first: " (.toFixed uniform 1) " expected (" (pct uniform n) ")")))

(when (.includes js/process.argv "--rules")
  (println "  each counted rule off in turn (first / first three):")
  (doseq [r (conj (mapv :id c/counted-rules) "cadence/soprano-antepenult")]
    (let [m (measure {:weights {} :off [r]})]
      (println (str "    " (.padEnd r 28) " " (pct (:top1 m) (:n m)) " / " (pct (:top3 m) (:n m)))))))
