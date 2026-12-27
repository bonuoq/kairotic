;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 89 · core: one model for problems of composition (discussion #731).
;;
;; A problem is a ladder of steps. Each step fixes one aspect of the work by choosing, at each of its places, among
;; candidates that named rules judge; every judgement keeps its reason. The core knows nothing about chorales: a chorale,
;; a fugue or a spectral field are steps and rules on top of it.
;;
;;   rule      {:id :kind :doc :fn} (and :weight, a soft rule's weight when the style gives none: 1 if absent; :pure, when
;;             it reads only the candidate, its place and what is given, so what it says is kept: see ask): :kind :hard refuses, :soft costs. (:fn ctx cand) is nil when the rule has nothing
;;             to say, else {:why "…"} (a refusal) or {:cost c :why "…"} (a cost, before its weight). A why may be a
;;             function that writes it when it is asked for (why-of).
;;   style     {:weights {rule-id w} :off #{rule-id} :on #{rule-id}}: which rules are on (an :optional rule only when
;;             named in :on, and then in place of the rule it :replaces), and how much each soft rule weighs (1 by
;;             default). A style is data: the page drags its weights and switches its rules.
;;   step      {:id :doc :places (fn [ctx] → [place …]) :candidates (fn [ctx place] → [cand …]) :rules [rule …]}.
;;             A candidate is any map with an :id; what it holds is the step's business. Or, where a place cannot be
;;             chosen without looking at what follows it, {:id :doc :search (fn [ctx opts] → {:chosen […] :trace […]})}:
;;             the step searches all its places by itself (Study 93's), and its trace is already in the common form
;;   judged    {:cand :cost :costs [{:rule :cost :why} …] :refused {:rule :why}|nil}
;;   trace     one entry a place: {:step :place :chosen :by :alternatives :refused :remain} — what was chosen, by whom
;;             (:musician when pinned, :engine when drawn), and the rest with their reasons. told says it in the common
;;             form every engine shares (docs/engines.md, Study 91's contract)
;;
;; What earlier steps chose reaches a step as :given and cannot be changed by it: the order of the ladder is kept by
;; the core, not by each rule's discipline.

(ns core)

(defn why-of "A judgement's reason: written, or written when asked for (a function)." [w] (if (fn? w) (w) w))

(defn on?
  "Is rule r on in style s? An :optional rule is off until the style names it in :on; then the rule it :replaces is
   off (see effective)."
  [s r]
  (if (:optional r)
    (boolean (some #(== % (:id r)) (:on s)))
    (not (some #(== % (:id r)) (:off s)))))

(defn effective
  "Style s over rules: each optional rule that is on switches off the one it replaces."
  [s rules]
  (let [gone (keep #(when (and (:replaces %) (on? s %)) (:replaces %)) rules)]
    (if (seq gone) (assoc s :off (into (vec (:off s)) gone)) s)))

(defn weight "How much soft rule r weighs in style s: the style's weight, else the rule's own :weight, else 1." [s r]
  (get (:weights s) (:id r) (or (:weight r) 1)))

;; What a :pure rule said of a candidate, kept by the candidate (a step's candidates are kept by its place, so the same
;; candidate comes back at every run): a pure rule reads only the candidate, its place and what is given, never what
;; the style weighs nor what other places chose, so a weight dragged or a pin moved asks it nothing again. A rule that
;; reads more (what is chosen, the musician's marks) is not :pure and is asked every time.
(def said (js/WeakMap.))
(def nothing #js {})

(defn ask "Rule r on cand, once if r is :pure." [r ctx cand]
  (if (and (:pure r) (some? cand) (object? cand))
    (let [m (or (.get said cand) (let [m (js/Map.)] (.set said cand m) m)) id (:id r)]
      (if (.has m id)
        (let [j (.get m id)] (when-not (identical? j nothing) j))
        (let [j ((:fn r) ctx cand)] (.set m id (if (nil? j) nothing j)) j)))
    ((:fn r) ctx cand)))

(defn judge
  "Every rule that is on, on one candidate. A hard rule that speaks refuses it (the first one is kept, with its why);
   each soft rule that speaks adds its cost times its weight. (A loop, not a reduce over maps: it runs on every
   candidate of every place.)"
  [rules style ctx cand]
  (let [n (count rules) costs #js []]
    (loop [i 0 cost 0]
      (if (== i n)
        {:cand cand :cost cost :costs costs :refused nil}
        (let [r (nth rules i)]
          (if (not (on? style r))
            (recur (inc i) cost)
            (let [j (ask r ctx cand)]
              (cond (nil? j) (recur (inc i) cost)
                    (== (:kind r) :hard) {:cand cand :cost cost :costs costs :refused {:rule (:id r) :why (:why j)}}
                    :else (let [c (* (weight style r) (:cost j))]
                            (.push costs {:rule (:id r) :cost c :why (:why j)})
                            (recur (inc i) (+ cost c)))))))))))

(defn alternatives
  "All the candidates of one place, judged: those left, cheapest first, how many, and those refused with their rule."
  [step style ctx place]
  (let [ctx (assoc ctx :place place :style style)
        style (effective style (:rules step))
        js (mapv #(judge (:rules step) style ctx %) ((:candidates step) ctx place))
        ok (vec (sort-by :cost (filterv #(nil? (:refused %)) js)))]
    {:place place :alternatives ok :remain (count ok) :refused (filterv :refused js)}))

;; ───────── drawing ─────────

(defn rng
  "A seeded random source (mulberry32): the same seed, the same draws."
  [seed]
  (let [s (atom (bit-or seed 0))]
    (fn []
      (swap! s (fn [x] (bit-or (+ x 0x6D2B79F5) 0)))
      (let [t @s
            t (js/Math.imul (bit-xor t (unsigned-bit-shift-right t 15)) (bit-or t 1))
            t (bit-xor t (+ t (js/Math.imul (bit-xor t (unsigned-bit-shift-right t 7)) (bit-or t 61))))]
        (/ (unsigned-bit-shift-right (bit-xor t (unsigned-bit-shift-right t 14)) 0) 4294967296)))))

(defn draw
  "One of the alternatives: the cheapest when r is nil, else drawn by r with probability ∝ exp(−cost / temp)."
  [alts r temp]
  (cond (zero? (count alts)) nil
        (nil? r) 0
        :else (let [c0 (:cost (first alts))
                    ws (mapv #(js/Math.exp (/ (- c0 (:cost %)) (or temp 1))) alts)
                    total (reduce + 0 ws)
                    x (* (r) total)]
                (loop [i 0 acc 0]
                  (let [acc (+ acc (nth ws i))]
                    (if (or (>= acc x) (== i (dec (count ws)))) i (recur (inc i) acc)))))))

;; ───────── a step and the ladder ─────────
;; A step goes over its places in one of two ways: one after another, each choosing without knowing what comes after it
;; (by-places), or by a search of its own, which can look to the end (its :search).

(defn- by-places
  "One step over all its places, in order. Each place sees what the places before it chose (ctx :chosen, a vector) and
   what the musician pinned at any place, before or after it (ctx :pinned, {place-index cand}): a pin at the fifth phrase
   reaches the rules of the first four. A pin a hard rule refuses is kept all the same (the musician decides), with a
   warning: it joins the alternatives, last, judged by the soft rules, and the trace says which rule it breaks and why
   (:pin-refused). A pin that is not a candidate of its place cannot be kept: the engine chooses there.
   opts: :pins {place-index cand-id} (the musician's choices), :r (a random source; nil takes the cheapest), :temp.
   A step with a :draw (fn [ctx place r temp] → candidate) draws by itself when drawn (the plan: among all its rows)."
  [step style ctx opts]
  (let [places ((:places step) ctx)
        pins (:pins opts)
        pinned (into {} (keep (fn [[i id]]
                                (let [i (js/Number i)]
                                  (when (< i (count places))
                                    (when-let [c (some #(when (== (:id %) id) %) ((:candidates step) (assoc ctx :index i) (nth places i)))]
                                      [i c]))))
                              pins))]
    (loop [i 0 chosen [] trace []]
      (if (== i (count places))
        {:chosen chosen :trace trace}
        (let [a (alternatives step style (assoc ctx :chosen chosen :index i :pinned pinned) (nth places i))
              alts (:alternatives a)
              pin (get pins i)
              at (when pin (first (keep-indexed (fn [k j] (when (== (:id (:cand j)) pin) k)) alts)))
              broken (when (and pin (nil? at)) (some #(when (== (:id (:cand %)) pin) %) (:refused a)))
              refused (when (and pin (nil? at))
                        (if broken (assoc (:refused broken) :id pin) {:id pin :rule nil :why "not a candidate of this phrase"}))
              ;; a pin that breaks a hard rule: judged again by the rules that cost (every hard rule off), and kept
              kept (when broken
                     (let [hard (keep #(when (== (:kind %) :hard) (:id %)) (:rules step))
                           j (judge (:rules step) (assoc style :off (into (vec (:off style)) hard))
                                    (assoc ctx :chosen chosen :index i :pinned pinned :place (nth places i) :style style) (:cand broken))]
                       (assoc j :refused (:refused broken))))
              alts (if kept (conj alts kept) alts)
              a (if kept (assoc a :alternatives alts) a)
              at (if kept (dec (count alts)) at)
              ;; a step may draw by itself among more than its listed alternatives (the plan: every row): what it draws
              ;; is judged and joins the alternatives, if it is not there already
              own (when (and (nil? at) (:r opts) (:draw step))
                    (when-let [cd ((:draw step) (assoc ctx :chosen chosen :index i :pinned pinned) (nth places i) (:r opts) (:temp opts))]
                      (or (first (keep-indexed (fn [k j] (when (== (:id (:cand j)) (:id cd)) k)) alts))
                          (judge (:rules step) style (assoc ctx :chosen chosen :index i :pinned pinned :place (nth places i) :style style) cd))))
              alts (if (map? own) (conj alts own) alts)
              a (if (map? own) (assoc a :alternatives alts) a)
              k (cond (some? at) at
                      (map? own) (dec (count alts))
                      (some? own) own
                      :else (draw alts (:r opts) (:temp opts)))
              c (when (some? k) (:cand (nth alts k)))]
          (recur (inc i) (conj chosen c)
                 (conj trace (cond-> (assoc a :step (:id step) :index i :chosen k
                                              :by (if (some? at) :musician :engine))
                               refused (assoc :pin-refused refused)))))))))

(defn run-step
  "One step: by its own :search, given the context (with the :style) and the step's opts, where it has one; else over
   its places, one after another (by-places). Either way {:chosen [cand …] :trace [entry …]}."
  [step style ctx opts]
  (if-let [search (:search step)]
    (search (assoc ctx :style style) (or opts {}))
    (by-places step style ctx opts)))

(defn solve
  "A problem's steps in order, each on what the ones before it chose. problem: {:given … :steps [step …]};
   style: one for all the steps; opts by step id: {step-id {:pins … :r … :temp …}}. Returns {:given :chosen {step-id
   [cand …]} :trace [entry …]}."
  [problem style opts]
  (reduce (fn [acc step]
            (when (contains? (:chosen acc) (:id step))
              (throw (js/Error. (str "step " (:id step) " would change what an earlier step chose"))))
            (let [ctx {:given (:given problem) :fixed (:chosen acc)}
                  {:keys [chosen trace]} (run-step step style ctx (get opts (:id step)))]
              (assoc acc :chosen (assoc (:chosen acc) (:id step) chosen)
                         :trace (into (:trace acc) trace))))
          {:given (:given problem) :chosen {} :trace []}
          (:steps problem)))

;; ───────── the trace in the common form ─────────

(defn told
  "A trace in the form every engine shares (docs/engines.md; Study 91's contract reads it): a decision a place, with its
   alternatives and its refusals as claims, every why written. What a step searched by itself is in it already and goes
   through as it is. words: :label (fn [cand] → text; its id), :topos (fn [cand] → the mould it is an instance of),
   :place (fn [entry] → {:id :label}), :at (fn [entry] → where its claims are), :costs and :refused (what those claims
   are called), :drawn (was there a random source?)."
  [trace words]
  (let [{:keys [label topos place at costs refused drawn]
         :or {label (fn [c] (:id c)) topos (fn [_] nil) at (fn [e] [["place" (:index e)]]) costs "core/costs" refused "core/refused"
              place (fn [e] {:id (str (:index e)) :label (str (:step e) " " (inc (:index e)))})}} (or words {})
        one (fn [j claims] {:id (:id (:cand j)) :label (label (:cand j)) :topos (topos (:cand j)) :claims claims})]
    (mapv (fn [e]
            (if (nil? (:index e))
              e
              (let [there (at e) alts (:alternatives e) lost (:pin-refused e)
                    first-of (when (some? (:chosen e)) (nth alts (:chosen e)))
                    costing (fn [x] {:claim costs :rule (:rule x) :by "engine" :at there :cost (:cost x) :why (why-of (:why x))})
                    refusing (fn [x] {:claim refused :rule (:rule x) :by "engine" :at there :refused true :why (why-of (:why x))})]
                (cond-> {:step (:step e) :place (place e) :chosen (if first-of (:id (:cand first-of)) nil) :by (:by e)
                         :why (cond (nil? first-of) "nothing is left"
                                    (== (:by e) :musician) "fixed by the musician"
                                    drawn "drawn, the cheaper the likelier"
                                    :else "the least cost")
                         ;; (what is there to choose from, a pin kept against a rule among it)
                         :remain (count alts)
                         :alternatives (mapv (fn [j] (assoc (one j (mapv costing (:costs j))) :cost (:cost j))) alts)
                         :refused (mapv (fn [j] (one j [(refusing (:refused j))])) (:refused e))}
                  lost (assoc :warning (str (or (:rule lost) "no rule") ": " (why-of (:why lost))))))))
          trace)))

;; ───────── costs counted from a corpus ─────────
;; A counted rule names a table and reads, from a place and a candidate, its context (the table's row) and its outcome.
;; The same reading counts the corpus (what the corpus did, row by row) and costs a candidate (−log of its outcome's
;; share in its row): one reader on both sides.

(defn cost-of
  "−log of an outcome's share in a table of counts {outcome n}, with add-half smoothing over k outcomes."
  [table outcome k]
  (let [total (reduce + 0 (vals (or table {})))
        n (get table outcome 0)]
    (- (js/Math.log (/ (+ n 0.5) (+ total (* 0.5 k)))))))

(defn counted
  "A soft rule whose cost is counted from a corpus. spec: {:id :doc :table name :context (fn [ctx cand] → nil |
   {:row r :outcome o :k number-of-outcomes :why …}) :within bool}; tables: {name {row {outcome n}}}. With :within,
   the cost is over the row's commonest outcome (0 for it): the rule orders the outcomes of a row among themselves and
   leaves the rows as the other rules put them (a chord chosen once its bass is). A context may also give :among, the
   outcomes the place allows (the chords that hold the soprano's note): then the commonest is counted among those."
  [tables spec]
  (let [table (get tables (:table spec))
        ;; each row's total and commonest count, read once: the rule runs on every candidate
        rows (js/Map.)
        row-of (fn [r]
                 (or (.get rows r)
                     (let [t (get table r)
                           ns (vals (or t {}))
                           v {:t t :total (reduce + 0 ns) :most (reduce max 0 ns)}]
                       (.set rows r v)
                       v)))]
    (assoc spec :kind :soft
                :fn (fn [ctx c]
                      (when-let [x ((:context spec) ctx c)]
                        (let [{:keys [t total most]} (row-of (:row x))
                              share (fn [n] (- (js/Math.log (/ (+ n 0.5) (+ total (* 0.5 (:k x)))))))
                              cost (share (get t (:outcome x) 0))
                              top (if (seq (:among x)) (reduce max 0 (map #(get t % 0) (:among x))) most)]
                          {:cost (if (and (:within spec) (some? t)) (max 0 (- cost (share top))) cost) :why (:why x)}))))))

(defn tally
  "Adds, with weight w, what a counted rule reads from one place and candidate to tables (a plain JS object of rows,
   changed in place: this is the counting tool's, not the engine's)."
  [tables spec ctx c w]
  (when-let [x ((:context spec) ctx c)]
    (let [t (or (get tables (:table spec)) (let [o {}] (aset tables (:table spec) o) o))
          r (or (get t (:row x)) (let [o {}] (aset t (:row x) o) o))]
      (aset r (:outcome x) (+ (get r (:outcome x) 0) w)))))
