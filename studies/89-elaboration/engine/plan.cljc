;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 89 · the plan of the chorale (discussion #731, the rhetorical engine: dispositio).
;;
;; Above the cadences, one decision for the whole chorale: in which key each phrase closes and whether its cadence
;; closes or stays open. The plan is chosen for the whole row at once, so that pinning one phrase redoes the others,
;; before it and after it; the cadence step then chooses, in each phrase, a cadence the plan's cell allows (the hard
;; rule cadence/in-plan).
;;
;;   a cell   {:key k :relation kw :class "closed"|"open"|"deceptive" :fit cost}: what the plan says of one phrase.
;;            :fit, what the cheapest cadence of that cell costs under the soprano, over the phrase's cheapest of all
;;            (0 for the cell the soprano asks most): the plan does not ask the soprano for what it cannot give.
;;   a row    {:id "G|closed / D|open / …" :cells [cell …] :parts {rule-id cost}}: one cell a phrase.
;;
;; Its costs are counted in Bach (tools/count.mjs, the calibration chorales): the key and the class of a phrase by its
;; place in the chorale (six places: first, early, middle, late, penultimate, last), and the step between the keys of
;; two phrases in a row (after-previous, as the cadence step counts it).
;;
;; The row is found by dynamic programming over the phrases (each cell's cost and the step from the cell before): the
;; cheapest row, and, for every cell of every phrase, the cheapest row through it (min-marginals). Those are the
;; alternatives: what the plan could be at each phrase, and what it would cost the whole chorale.

(ns plan
  (:require ["./core.mjs" :as core]
            ["./tonal.mjs" :as t]
            ["./cadences.mjs" :as cad]))

(defn place-of
  "Where a phrase is in its chorale, in six places: \"first\", \"early\", \"middle\", \"late\", \"penultimate\", \"last\"."
  [i n]
  (cond (== i 0) "first" (== i (dec n)) "last" (== i (- n 2)) "penultimate"
        (< (/ i (dec n)) 0.4) "early" (< (/ i (dec n)) 0.65) "middle" :else "late"))

(defn class-of "Whether a cadence of type ty (or a catalogue formula) closes, stays open on the V, or deceives." [ty]
  (case (name ty) ("half" "phrygian") "open" "deceptive" "deceptive" "closed"))

(defn cell-id [k cl] (str (:name k) "|" cl))

(def plan-owned
  "The cadence step's rules the plan answers for: judged in the plan, not again in each cell's fit."
  [:cadence/key-by-position :cadence/after-previous])

(defn cells
  "The cells of phrase i: each key and class some cadence under its soprano can say, with the cheapest of them (:fit,
   over the phrase's cheapest) and that cadence's id. The cadence step's own judges, its hard rules too (the musician's
   marks), but not the rules the plan answers for."
  [cstep style given i]
  (let [place (nth (:phrases given) i)
        st (assoc style :off (into (vec (:off style)) plan-owned))
        a (core/alternatives cstep st {:given given :fixed {} :chosen [] :index i :pinned {}} place)
        best (js/Map.)]
    (doseq [j (:alternatives a)]
      (let [c (:cand j) id (cell-id (:key c) (class-of (:type c)))]
        (when-not (.has best id)
          (.set best id {:id id :key (:key c) :relation (or (:relation c) :far) :class (class-of (:type c))
                         :cost (:cost j) :cadence (:id c)}))))
    (let [cs (vec (.values best)) c0 (reduce min js/Infinity (map :cost cs))]
      (if (seq cs)
        (mapv #(assoc % :fit (- (:cost %) c0)) cs)
        ;; no cadence is left under this soprano: the plan says nothing of the phrase
        [{:id "*" :key nil :relation :far :class "none" :fit 0 :cadence nil}]))))

(defn table-cost [tables name row outcome k]
  (core/cost-of (get (get tables name) row) outcome k))

(defn cell-cost
  "What a cell costs at phrase i of n in a chorale in key home: its fit, its key and its class by its place."
  [tables home i n cell]
  (let [row (str (:mode home) "|" (place-of i n))]
    (if (== (:id cell) "*") {:plan/fit 0 :plan/key-by-place 0 :plan/class-by-place 0}
    {:plan/fit (:fit cell)
     :plan/key-by-place (table-cost tables "plan-key-by-place" row (name (:relation cell)) 9)
     :plan/class-by-place (table-cost tables "plan-class-by-place" row (:class cell) 3)})))

(defn step-cost
  "What it costs to go from the cell before (a) to cell b: the distance between their keys, as Bach steps."
  [tables home a b]
  (if (or (nil? (:key a)) (nil? (:key b))) 0
    (let [d (t/distance (:key a) (:key b)) r (if (> d 2) "3+" (str d))]
      (table-cost tables "after-previous" (:mode home) r 4))))

(defn total [parts] (reduce + 0 (vals parts)))

(defn search
  "The cheapest row through the cells of every phrase (cellss, a vector a phrase), with pins {i cell-id} kept, and for
   every cell the cheapest row through it. Returns {:best [cell-index …] :cost c :through [[cost …] …]}, or nil when
   the pins leave no row."
  [tables home cellss pins]
  (let [n (count cellss)
        allowed (fn [i k] (let [p (get pins i)] (or (nil? p) (== p (:id (nth (nth cellss i) k))))))
        own (mapv (fn [i] (mapv (fn [c] (total (cell-cost tables home i n c))) (nth cellss i))) (range n))
        inf js/Infinity
        ;; forward: the cheapest way to reach each cell, and from where
        fwd (loop [i 0 acc []]
              (if (== i n) acc
                  (let [cs (nth cellss i)
                        row (mapv (fn [k]
                                    (if-not (allowed i k) [inf -1]
                                      (let [o (nth (nth own i) k)]
                                        (if (== i 0) [o -1]
                                          (let [prev (nth acc (dec i)) pcs (nth cellss (dec i))]
                                            (reduce (fn [[bc bk] pk]
                                                      (let [v (+ (first (nth prev pk)) (step-cost tables home (nth pcs pk) (nth cs k)) o)]
                                                        (if (< v bc) [v pk] [bc bk])))
                                                    [inf -1] (range (count pcs))))))))
                              (range (count cs)))]
                    (recur (inc i) (conj acc row)))))
        ;; backward: the cheapest way from each cell to the end
        bwd (loop [i (dec n) acc (list)]
              (if (< i 0) (vec acc)
                  (let [cs (nth cellss i)
                        row (mapv (fn [k]
                                    (if-not (allowed i k) inf
                                      (if (== i (dec n)) 0
                                        (let [nxt (first acc) ncs (nth cellss (inc i))]
                                          (reduce (fn [b nk]
                                                    (min b (+ (step-cost tables home (nth cs k) (nth ncs nk)) (nth (nth own (inc i)) nk) (nth nxt nk))))
                                                  inf (range (count ncs)))))))
                              (range (count cs)))]
                    (recur (dec i) (conj acc row)))))
        last-row (nth fwd (dec n))
        [cost kend] (reduce (fn [[bc bk] k] (let [v (first (nth last-row k))] (if (< v bc) [v k] [bc bk]))) [inf -1] (range (count last-row)))]
    (when (and (pos? n) (< cost inf))
      {:best (loop [i (dec n) k kend acc (list)] (if (< i 0) (vec acc) (recur (dec i) (second (nth (nth fwd i) k)) (conj acc k))))
       :cost cost
       :through (mapv (fn [i] (mapv (fn [k] (+ (first (nth (nth fwd i) k)) (nth (nth bwd i) k))) (range (count (nth cellss i))))) (range n))})))

(defn sample
  "A row drawn by r with probability ∝ exp(−cost / temp) among every row the pins allow (forward filtering, backward
   sampling over the same costs as search): what Draw does to the plan, so that, drawn again and again, the plans
   come as often as their costs say, not always the cheapest. Returns cell indices, or nil when the pins leave none."
  [tables home cellss pins r temp]
  (let [n (count cellss) t (or temp 1) inf js/Infinity
        allowed (fn [i k] (let [p (get pins i)] (or (nil? p) (== p (:id (nth (nth cellss i) k))))))
        own (mapv (fn [i] (mapv (fn [c] (total (cell-cost tables home i n c))) (nth cellss i))) (range n))
        lse (fn [xs] (let [m (reduce max (- inf) xs)] (if (== m (- inf)) m (+ m (js/Math.log (reduce + 0 (map #(js/Math.exp (- % m)) xs)))))))
        ;; forward: log of the summed weight of every way to reach each cell
        fwd (loop [i 0 acc []]
              (if (== i n) acc
                  (let [cs (nth cellss i)
                        row (mapv (fn [k]
                                    (if-not (allowed i k) (- inf)
                                      (let [o (/ (- (nth (nth own i) k)) t)]
                                        (if (== i 0) o
                                          (let [prev (nth acc (dec i)) pcs (nth cellss (dec i))]
                                            (+ o (lse (map (fn [pk] (- (nth prev pk) (/ (step-cost tables home (nth pcs pk) (nth cs k)) t)))
                                                           (range (count pcs))))))))))
                              (range (count cs)))]
                    (recur (inc i) (conj acc row)))))
        pick (fn [ws] (let [m (reduce max (- inf) ws)]
                        (when (> m (- inf))
                          (let [es (mapv #(js/Math.exp (- % m)) ws) x (* (r) (reduce + 0 es))]
                            (loop [k 0 a 0] (let [a (+ a (nth es k))] (if (or (>= a x) (== k (dec (count es)))) k (recur (inc k) a))))))))]
    (when (pos? n)
      (when-let [kn (pick (nth fwd (dec n)))]
        (loop [i (dec n) k kn acc (list kn)]
          (if (zero? i) (vec acc)
              (let [pcs (nth cellss (dec i)) c (nth (nth cellss i) k)
                    pk (pick (mapv (fn [j] (- (nth (nth fwd (dec i)) j) (/ (step-cost tables home (nth pcs j) c) t))) (range (count pcs))))]
                (recur (dec i) pk (conj acc pk)))))))))

(defn row-of
  "The row through cell indices ks: its cells and its cost by rule, summed over its phrases."
  [tables home cellss ks]
  (let [n (count ks)
        cs (mapv (fn [i] (nth (nth cellss i) (nth ks i))) (range n))
        parts (reduce (fn [acc i]
                        (let [own (cell-cost tables home i n (nth cs i))
                              stp (if (pos? i) (step-cost tables home (nth cs (dec i)) (nth cs i)) 0)]
                          (-> (merge-with + acc own) (update :plan/after-previous + stp))))
                      {:plan/fit 0 :plan/key-by-place 0 :plan/class-by-place 0 :plan/after-previous 0}
                      (range n))]
    {:id (.join (mapv :id cs) " / ") :cells cs :parts parts}))

(defn rules
  "The plan step's soft rules: each reads its part of a row's cost, already summed over the phrases, with its why."
  []
  (mapv (fn [[id doc]]
          {:id id :kind :soft :doc doc
           :fn (fn [_ row] (let [c (get (:parts row) id)] (when (some? c) {:cost c :why doc})))})
        [[:plan/fit "what the row's cadences cost under the soprano, over each phrase's cheapest"]
         [:plan/key-by-place "the key of each phrase, by its place in the chorale, as Bach chooses"]
         [:plan/class-by-place "whether each phrase closes or stays open, by its place, as Bach chooses"]
         [:plan/after-previous "the step between the keys of two phrases in a row, as Bach steps"]]))

(defn step
  "The plan of the chorale: one place, the whole chorale; its candidates the cheapest row and, for every cell of every
   phrase, the cheapest row through it. Pins are given as {phrase-index cell-id} in the step's options (:cells), and a
   cadence pinned in the cadence step pins its cell too."
  [tables cstep]
  {:id :plan
   :doc "In which key each phrase closes, and whether its cadence closes or stays open: the whole row at once."
   :places (fn [ctx] [(:given ctx)])
   :candidates (fn [ctx given]
                 (let [home (:key given) n (count (:phrases given))
                       style (or (:style ctx) {:weights {} :off []})
                       cellss0 (mapv #(cells cstep style given %) (range n))
                       ;; a pinned cadence pins its cell, even one a hard rule refuses (the musician decides: the
                       ;; cadence step keeps it with a warning), and then its cell joins the phrase's, at no fit
                       forced (into {} (keep (fn [[i id]]
                                               (let [i (js/Number i) place (nth (:phrases given) i nil)
                                                     c (when place (some #(when (== (:id %) id) %)
                                                                         ((:candidates cstep) {:given given :index i} place)))]
                                                 (when c [i {:id (cell-id (:key c) (class-of (:type c))) :key (:key c)
                                                             :relation (or (:relation c) :far) :class (class-of (:type c))
                                                             :fit 0 :cadence id}])))
                                             (or (:cadence-pins given) {})))
                       cellss (mapv (fn [i] (let [cs (nth cellss0 i) f (get forced i)]
                                              (if (and f (not (some #(== (:id %) (:id f)) cs)))
                                                (conj (filterv #(not= (:id %) "*") cs) f) cs)))
                                    (range n))
                       ;; a pinned cell pins itself
                       pins (merge (into {} (map (fn [[i f]] [i (:id f)]) forced))
                                   (into {} (map (fn [[i id]] [(js/Number i) id]) (or (:cell-pins given) {}))))
                       s (search tables home cellss pins)
                       _ (when-let [memo (:memo given)] (.set memo "plan" {:cellss cellss :pins pins}))]
                   (if-not s []
                     (let [ks (:best s)
                           ;; every other cell, with the cheapest row through it: pinned there, searched again
                           others (for [i (range n) k (range (count (nth cellss i)))
                                        :when (and (not= k (nth ks i)) (< (nth (nth (:through s) i) k) js/Infinity))]
                                    [i k (nth (nth (:through s) i) k)])
                           near (take (* 3 n) (sort-by #(nth % 2) others))
                           rows (keep (fn [[i k _]]
                                        (when-let [s2 (search tables home cellss (assoc pins i (:id (nth (nth cellss i) k))))]
                                          (row-of tables home cellss (:best s2))))
                                      near)
                           ;; what each phrase could close in: its cells, each with the cheapest row through it, the
                           ;; other phrases' pins kept but not its own (so that a pinned phrase still shows its others)
                           options (mapv (fn [i]
                                       (let [s2 (if (contains? pins i) (search tables home cellss (dissoc pins i)) s)]
                                         (vec (sort-by :through
                                                       (keep-indexed (fn [k c] (let [v (if s2 (nth (nth (:through s2) i) k) js/Infinity)]
                                                                                 (when (< v js/Infinity) (assoc c :through (- v (:cost s))))))
                                                                     (nth cellss i))))))
                                     (range n))
                           seen (js/Set.)]
                       (filterv (fn [r] (when-not (.has seen (:id r)) (.add seen (:id r)) true))
                                (cons (assoc (row-of tables home cellss ks) :options options :pins pins) rows))))))
   ;; Draw: a row drawn among all those the pins allow (sample), not only among the alternatives listed
   :draw (fn [ctx given r temp]
           (when-let [m (some-> (:memo given) (.get "plan"))]
             (when-let [ks (sample tables (:key given) (:cellss m) (:pins m) r temp)]
               (row-of tables (:key given) (:cellss m) ks))))
   :rules (rules)})

(def in-plan
  "The cadence step's hard rule: a cadence closes in the key, and with the class, that the plan chose for its phrase."
  {:id :cadence/in-plan
   :kind :hard
   :doc "The cadence closes in the key, and closes or stays open, as the plan of the chorale says for its phrase."
   :fn (fn [ctx c]
         (when-let [row (first (:plan (:fixed ctx)))]
           (let [cell (nth (:cells row) (:index ctx) nil)]
             (when (and cell (not= (:id cell) "*") (not= (:id cell) (cell-id (:key c) (class-of (:type c)))))
               {:why (str "the plan says " (:name (:key cell)) ", " (:class cell))}))))})

(defn problem
  "A chorale to harmonize, from its key and its phrases: the plan of the chorale, then the cadences inside it. The
   musician's pins ride in :given: :cadence-pins {phrase-index cadence-id} (as the cadence step's pins) and :cell-pins
   {phrase-index cell-id} (a cell of the plan)."
  ([key phrases tables] (problem key phrases tables {}))
  ([key phrases tables pins]
   (let [p (cad/problem key phrases tables)
         cstep (first (:steps p))
         ;; last, so that a cadence it refuses has passed every other rule and carries its whole cost: the page still
         ;; shows it, outside the plan, and pinning it moves the plan
         cstep+ (update cstep :rules #(conj (vec %) in-plan))]
     (assoc p
            :given (merge (:given p) pins)
            :steps [(step tables cstep) cstep+]))))
