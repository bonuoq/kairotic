;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 89 · reading Bach's cadences from his four voices (discussion #731, step 1b: the catalogue).
;;
;; Where cadences.cljc asks whether a candidate sounds his notes (matches?), this reads what his notes are, with nothing
;; to choose between: the chord on each of the cadence's three quarters, read from all four voices at the beat and on
;; its eighth, figured as a continuo player reads it; what the V carries (a 4–3, a 6/4, a 7th, read from the line that
;; holds it); and the formula of IJzerman's it is an instance of, or none, with its shape. One reading a phrase.
;;
;;   a phrase   as phrases.json has it: {:lines {:soprano [[on midi dur name] …] … :bass …} :satb … :keys …}
;;   a reading  {:key k :at q :hold h :bass [deg deg deg] :chords [chord chord chord] :figured [s s s] :figure kw
;;               :formula kw|nil :shape s}
;;   a chord    {:name :V :seventh bool :out [deg …]} (:out, the notes of the four voices that are not of it), or nil

(ns reading
  (:require ["./tonal.mjs" :as t]
            ["./topoi.mjs" :as topoi]))

(def voices ["soprano" "alto" "tenor" "bass"])

(defn sounding
  "The note of line that sounds at time x (in quarters from the phrase's start), or nil: [on midi dur name]."
  [line x]
  (some (fn [n] (when (and (<= (nth n 0) x) (< x (+ (nth n 0) (nth n 2)))) n)) line))

(defn pitches-at "The four voices' pitches at time x, soprano first, bass last (nil where a voice rests)." [p x]
  (mapv (fn [v] (some-> (sounding (get (:lines p) v) x) (nth 1))) voices))

(defn degrees "Pitches as degrees of key k." [k ps] (mapv #(when (some? %) (t/deg k %)) ps))

(defn read-chord
  "The chord of key k that four voices' degrees ds (bass last) sound: the one of the key's chords, with or without its
   7th, that holds the bass and leaves fewest of the other voices out; then the one with fewest of its own notes
   missing; then root position. nil when no chord of the key holds the bass."
  [k ds]
  (let [m (:mode k) b (last ds) upper (filterv some? (butlast ds))]
    (when (some? b)
      (->> (for [[nm _] (get t/chords m) sev [false true]
                 :let [ns (if sev (t/seventh m nm) (t/chord m nm))]
                 :when (and (contains? ns b) (or (not sev) (> (count ns) 3)))
                 :let [out (filterv #(not (contains? ns %)) upper)
                       all (into #{} (conj upper b))
                       missing (count (filter #(not (contains? all %)) ns))]
                 ;; a 7th is read only where it sounds
                 :when (or (not sev) (contains? all (get (get t/sevenths m) nm)))]
             {:name nm :seventh sev :out out
              :score (+ (* 10 (count out)) (* 2 missing) (if (== b (get t/roots nm)) 0 1) (if sev 0.5 0))})
           (reduce (fn [best x] (if (or (nil? best) (< (:score x) (:score best))) x best)) nil)))))

(defn final-at
  "The quarter the last chord arrives on: where the bass strikes its last note, or, where the bass holds it from before
   while the soprano strikes its last note again, the first quarter of the four voices' last chord as it stands."
  [p]
  (let [bass (get (:lines p) "bass") n (count (:satb p))
        last-on (js/Math.floor (nth (last bass) 0))
        same (fn [q] (let [a (nth (:satb p) q) b (nth (:satb p) (dec n))] (every? true? (map (fn [x y] (== x y)) a b))))]
    (loop [q (dec n)] (if (and (> q (max 2 last-on)) (same (dec q))) (recur (dec q)) (max q 2)))))

(defn v-figure
  "What the V carries, read over its quarters [q0 q1) on the beat and the eighth: :sixfour (do and mi, or me in minor,
   over sol, falling to ti and re), :sus43 (do over sol falling to ti), :seven (fa over sol, on the beat or passing), else :plain."
  [k p q0 q1]
  (let [at (fn [x] (degrees k (pitches-at p x)))
        times (vec (mapcat (fn [q] [q (+ q 0.5)]) (range q0 q1)))
        first-upper (set (butlast (at q0)))
        later (set (mapcat #(butlast (at %)) (rest times)))
        any (set (mapcat #(butlast (at %)) times))]
    (cond (and (contains? first-upper :do) (or (contains? first-upper :mi) (contains? first-upper :me)) (contains? later :ti)) :sixfour
          (and (contains? first-upper :do) (contains? later :ti)) :sus43
          (contains? any :fa) :seven
          :else :plain)))

(defn formula
  "The topos (formula) a cadence of Bach's is an instance of, from its bass and its chords, or nil: its type read from
   them, then named by topoi.cljc as the engine's candidates are."
  [m bass chords fig]
  (let [[a pn f] bass [ca cp cf] (map :name chords)
        tonic? (contains? #{:I :i} cf)
        v? (== cp :V)
        ty (cond
             (and tonic? v? (== pn :sol) (== f :do)) :authentic
             (and tonic? (== f :do) (contains? #{:re :ti} pn) (contains? #{:V :vii} cp)) :authentic-6
             (and tonic? (== f :do) (contains? #{:IV :iv} cp)) :plagal
             (and (== cf :V) (== f :sol) (== m "minor") (== pn :le) (== cp :iv)) :phrygian
             (and (== cf :V) (== f :sol)) :half
             (and v? (== pn :sol) (contains? #{:vi :VI} cf)) :deceptive
             :else nil)]
    (when ty (topoi/topos-of :cadence (topoi/cadence-facts ty fig bass ca (:seventh (first chords)))))))

(declare read-in)

(defn read-cadence
  "Bach's cadence at the end of phrase p, read in the key the corpus reads at its end; but where that key is major,
   the reading is a half cadence (or none) and the phrase was before in a minor key in which it reads as a full close on that key's
   tonic, major or minor, it is read there: the corpus takes a minor key's last chord with its tierce de Picardie
   for the V of another (An Wasserflüssen Babylon's seventh phrase, in D minor, read as a half cadence in G).
   With last? (the chorale's last phrase), a chorale in minor ends in its key: where the corpus reads a half cadence
   (or none) on its tonic's major chord, in its subdominant (Allein zu dir, Herr Jesu Christ, read as i – V/V – V in D
   minor), it is read in the chorale's key, as a full close with its tierce de Picardie (a plagal one too: the chorale
   ends there). An inner phrase in minor, read so, is a tierce de Picardie only where it comes from the dominant."
  ([p] (read-cadence p false))
  ([p last?]
   (let [ks (:keys p) k (t/read-key (last ks)) r (read-in p k)
         prev (some (fn [x] (let [k2 (t/read-key x)] (when-not (t/same-key? k2 k) k2))) (reverse ks))
         home (when (:key p) (t/read-key (:key p)))
         full? (fn [x] (and (:formula x) (not= (:formula x) :half) (contains? #{:I :i} (:name (last (:chords x))))))
         open? (or (nil? (:formula r)) (== (:formula r) :half))]
     (cond
       (and prev (== (:mode k) "major") (== (:mode prev) "minor") open?)
       (let [r2 (read-in p prev)]
         (if (full? r2) (assoc r2 :picardy (== (:name (last (:chords r2))) :I)) r))

       (and last? home (== (:mode home) "minor") (not (t/same-key? home k)) open?)
       (let [r2 (read-in p home)]
         (if (full? r2) (assoc r2 :picardy (== (:name (last (:chords r2))) :I)) r))

       ;; an inner phrase in minor that ends on its tonic's major chord: a picardy where it comes from the dominant
       ;; (V or vii° before the last chord), a half cadence in the subdominant where it comes from a subdominant or
       ;; closes plagally (the musician's criterion, discussion #731)
       (and (not last?) home (== (:mode home) "minor") (not (t/same-key? home k)) open?)
       (let [r2 (read-in p home)]
         (if (and (full? r2) (== (:name (last (:chords r2))) :I) (contains? #{:V :vii} (:name (nth (:chords r2) 1 nil))))
           (assoc r2 :picardy true)
           r))

       :else r))))

(defn read-in
  "Phrase p's cadence read in key k."
  [p k]
  (let [m (:mode k)
        n (count (:satb p))
        at (fn [x] (degrees k (pitches-at p x)))
        q0 (final-at p)
        ;; the last chord struck again over the same bass (the soprano moving over it): it arrived on the first
        q (loop [q q0] (if (and (> q 2) (== (last (at q)) (last (at (dec q))))
                                (let [a (read-chord k (at q)) b (read-chord k (at (dec q)))] (and a b (== (:name a) (:name b)))))
                         (recur (dec q)) q))
        ;; a chord on a quarter: as it sounds on the beat, else on its eighth (an appoggiatura or a suspension on the beat)
        chord-on (fn [x] (let [c0 (read-chord k (at x)) c1 (read-chord k (at (+ x 0.5)))]
                           (if (and c1 (or (nil? c0) (< (count (:out c1)) (count (:out c0))))) c1 c0)))
        qs [(- q 2) (- q 1) q]
        bass (mapv #(last (at %)) qs)
        ;; over sol before the last chord, the V where it sounds at all in its quarter (a 4–3, a 6/4 or a 6–5 on the
        ;; beat reads otherwise: I6/4, iii6)
        v-on (fn [x] (or (some (fn [y] (let [ch (read-chord k (at y))] (when (and ch (== (:name ch) :V)) ch)))
                               [x (+ x 0.5) (+ x 0.75)])
                         (chord-on x)))
        chords (mapv (fn [x b] (if (and (== b :sol) (< x q)) (v-on x) (chord-on x))) qs bass)
        ;; the V's quarters: the penultimate, and the antepenultimate too where the bass holds sol over both
        v0 (if (and (== (nth bass 0) :sol) (== (nth bass 1) :sol)) (- q 2) (- q 1))
        fig (cond (== (nth bass 1) :sol) (v-figure k p v0 q)
                  (== (nth bass 2) :sol) (if (== (v-figure k p q (inc q)) :sus43) :sus43 :plain)
                  :else :plain)
        figured (mapv (fn [ch b] (if (and ch (some? b)) (t/figured m (:name ch) (:seventh ch) b) "?")) chords bass)
        fm (when (every? some? chords) (formula m bass chords fig))]
    {:key k :at q :hold (- n 1 q) :bass bass :chords chords :figured figured :figure fig :formula fm
     :shape (str (.join (mapv #(if (some? %) (name %) "?") bass) "–") " · " (.join figured " – ") " in " m)}))
