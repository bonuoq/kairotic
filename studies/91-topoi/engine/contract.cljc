;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 91 · topoi: one contract for the systems that propose music (discussions #353, #731, #650). What is
;; shared is what a system says and how it says it, not how it searches: Study 89's chorale cadences and Study 80's live
;; answers keep their engines, and are read here in one form.
;;
;;   a topos   a learnt mould, as data (EDN):
;;               {:id :family :holes [names] :when {field test} :asks [{:step :why}] :elaborations [ids]
;;                :source {:book :ref} | {:hand "…"} | {:corpus "…"} :why "…"}   and, beside them, its domain's own keys
;;             :when is read by Study 80's holds (choose.mjs): a value, nil, :any, [:in a b], [:< x] …
;;   a claim   a judgement (#650, the shape mt/prosody-claims writes):
;;               {:claim :rule :by :at :why} and what it does: :refused true, :cost x (it pushes away) or :odds x (it draws)
;;   an entry  one decision of a trace, whatever the system:
;;               {:step :place {:id :label} :chosen id|nil :by :engine|:musician :why :remain n
;;                :warning why what the musician fixed was not kept (only then)
;;                :alternatives [{:id :label :topos :claims [claim …] :cost|:odds :futures n}] :refused [the same]}
;;   a system  {:id :title :given :moment :topoi [topos …] :run (opts → [entry …])}, opts {off [topos id], pins {place id}, seed, odds {topos id n}}
;;
;; Compiled by Squint to kairotic/contract.mjs (tools/compile.mjs), which the studies import: its names are written as
;; JavaScript reads them (traceProblems, whyNot). Pure: no page, no sound.

(ns contract
  (:require ["../../80-answer/kairotic/choose.mjs" :refer [holds test]]))

(def ^:private common ["id" "family" "holes" "when" "asks" "elaborations" "source" "why"])

(defn- a-map? [x] (and (some? x) (== (js/typeof x) "object") (not (js/Array.isArray x))))
(defn- given? "Is key k written in m, with any value?" [m k] (not (undefined? (aget m k))))
(defn- empty-text? "Nothing to read: not a string, or an empty one." [x] (or (not (string? x)) (== x "")))

(defn- say [v]
  (cond (nil? v) "nothing"
        (js/Array.isArray v) (str "[" (.join (mapv say v) " ") "]")
        (== (js/typeof v) "object") (js/JSON.stringify v)
        :else (js/String v)))

;; ───────── the topoi ─────────

(defn testWords "A test in words: [:< 4] → \"under 4\"." [t]
  (cond (nil? t) "nothing"
        (== t "any") "anything"
        (not (js/Array.isArray t)) (say t)
        :else (let [[op a b] t]
                (case op
                  "<" (str "under " a)
                  "<=" (str a " at most")
                  ">" (str "over " a)
                  ">=" (str a " at least")
                  "between" (str "between " a " and " b)
                  "in" (.join (mapv say (rest t)) " or ")
                  (say t)))))

(defn- try-when
  "Every test of a :when, tried on a value: one that is not known throws only when it meets one."
  [when-map]
  (doseq [t (js/Object.values when-map)]
    (if (a-map? t) (try-when t) (test t 0))))

(defn- when-problem [t]
  (cond (undefined? (:when t)) nil
        (not (a-map? (:when t))) ":when is a map"
        :else (try (try-when (:when t)) nil
                   (catch :default e (str ":when: " (.-message e))))))

(defn- topos-problems [topoi i t]
  (let [name (if (and (some? t) (js/Boolean (:id t))) (str ":" (:id t)) (str "topos " i))]
    (if-not (a-map? t)
      [(str name " is a map")]
      (let [before (filterv a-map? (take i topoi))
            asks (if (js/Array.isArray (:asks t)) (:asks t) [])
            wrong (when-problem t)]
        (vec (concat
              (for [k ["id" "family" "why"] :when (empty-text? (get t k))] (str name " has no :" k))
              (when (some #(== (:id %) (:id t)) before) [(str name " is written twice")])
              (when-not (and (a-map? (:source t)) (seq (js/Object.keys (:source t)))) [(str name " has no :source (where it was learnt)")])
              (for [k ["holes" "asks" "elaborations"] :when (and (given? t k) (not (js/Array.isArray (get t k))))] (str name ": :" k " is a vector"))
              (for [a asks :when (not (and (a-map? a) (js/Boolean (:step a)) (or (js/Boolean (:rule a)) (js/Boolean (:why a)))))]
                (str name ": what it :asks names a :step, and a :rule or a :why"))
              (when wrong [(str name ": " wrong)])))))))

(defn problems "What is wrong with some topoi, as sentences ([] when nothing is)." [topoi]
  (if (js/Array.isArray topoi)
    (vec (apply concat (map-indexed (fn [i t] (topos-problems topoi i t)) topoi)))
    ["the topoi are a vector"]))

(defn ownKeys "The keys of a topos that belong to its domain, not to the contract." [t]
  (filterv #(not (.includes common %)) (js/Object.keys t)))

(defn matching "The topoi that hold of some facts, in their order." [topoi facts]
  (filterv #(holds (:when %) facts) topoi))

(defn whyNot
  "Why a :when does not hold of some facts, in words, a reason for each field that fails ([] when it holds)."
  [when-map facts]
  (vec (mapcat (fn [[k t]]
                 (let [v (get facts k)]
                   (cond (js/Boolean (test t v)) [] ; (a JavaScript test: 0 and "" are not true there)
                         (and (a-map? t) (a-map? v)) (mapv #(str k ": " %) (whyNot t v))
                         :else [(str k " is " (say v) ", not " (if (a-map? t) (say t) (testWords t)))])))
               (js/Object.entries (or when-map {})))))

;; ───────── claims and traces ─────────

(defn claimProblems "What is wrong with a claim, as sentences." [c]
  (if-not (a-map? c)
    ["a claim is a map"]
    (let [does (filterv #(given? c %) ["refused" "cost" "odds"])]
      (vec (concat
            (for [k ["claim" "rule" "by" "why"] :when (empty-text? (get c k))] (str "a claim has no :" k))
            (when-not (given? c "at") ["a claim has no :at"])
            (when-not (== (count does) 1)
              [(str "a claim does one thing, :refused, :cost or :odds (" (if (seq does) (.join does ", ") "none") ")")]))))))

(defn- entry-problems [i e]
  (let [at (str "entry " i) {:keys [chosen remain alternatives refused]} e]
    (concat
     (for [k ["step" "place" "by"] :when (not (js/Boolean (get e k)))] (str at " has no :" k))
     (when-not (== remain (count alternatives)) [(str at ": :remain " remain ", but " (count alternatives) " alternatives")])
     (when (and (not (js/Object.is chosen nil)) (not (some #(== (:id %) chosen) alternatives)))
       [(str at ": " (js/String chosen) " chosen, not among the alternatives")])
     (for [a (concat alternatives refused) c (:claims a) p (claimProblems c)] (str at ", " (:id a) ": " p))
     (for [a refused :when (not (some #(js/Boolean (:refused %)) (:claims a)))] (str at ": " (:id a) " refused, no claim says why")))))

(defn traceProblems
  "What is wrong with a trace, as sentences: every entry whole, every refusal with its why, what was chosen among what
   was left."
  [trace]
  (vec (distinct (apply concat (map-indexed entry-problems trace)))))

;; ───────── the promises ─────────

(defn- same? "Do two traces, or two entries, say the same?" [a b] (== (js/JSON.stringify a) (js/JSON.stringify b)))
(defn- last-index "The last index whose value (f k x) holds of, or -1." [f xs] (.findLastIndex xs (fn [x k] (f k x))))

(defn- broken?
  "Refused by a rule that is broken, not by a mould whose :when does not hold: that one is not there to be fixed."
  [alternative]
  (some #(and (js/Boolean (:refused %)) (not (.endsWith (:rule %) "/when"))) (:claims alternative)))

(defn- keeps-pin "A pin on a refused alternative stays." [system opts base]
  (let [i (.findIndex base (fn [e] (boolean (some broken? (:refused e)))))]
    (cond
      (not (js/Boolean (:pins system))) [nil "nothing can be fixed in this system yet"]
      (< i 0) [nil "nothing is refused here"]
      :else
      (let [id (:id (first (filter broken? (:refused (nth base i)))))
            {:keys [chosen by warning]} (nth ((:run system) (assoc opts :pins {i id})) i)
            warned (js/Boolean warning)]
        [(and (== chosen id) (== by "musician") warned)
         (if (== chosen id)
           (str id " stayed, " (if warned (str "with its warning (" warning ")") "but nothing says which rule it breaks"))
           (str id ", fixed, was refused" (if warned (str " and the trace says so (" warning ")") "")
                "; the engine chose " (js/String chosen) (if warned "" " and said nothing")))]))))

(defn- says-why "Every judgement with its why; a topos switched off is not used." [system opts base]
  (let [bad (first (traceProblems base))
        topos-of (fn [e] (:topos (some #(when (== (:id %) (:chosen e)) %) (:alternatives e))))
        ours? (fn [t] (some #(== (:id %) t) (:topoi system)))
        used (some #(let [t (topos-of %)] (when (and (js/Boolean t) (ours? t)) t)) base)
        still (when used
                (some (fn [e] (some #(== (:topos %) used) (:alternatives e)))
                      ((:run system) (assoc opts :off (conj (vec (:off opts)) used)))))]
    [(and (nil? bad) (not still))
     (or bad (if used (str ":" used " switched off: nowhere used") "nothing chosen"))]))

(defn- redoes
  "A pin redoes the rest of its step: a later place of a step fixed to what its first one chose, or, if none can be, the
   last one with a choice: do the judgements before it, in its step, change?"
  [system opts base]
  (cond
    (not (js/Boolean (:pins system))) [nil "nothing can be fixed in this system yet"]
    (< (count base) 2) [nil "one place only"]
    :else
    (let [head (fn [k] (.findIndex base (fn [e] (== (:step e) (:step (nth base k))))))
          first-choice (fn [k] (:chosen (nth base (head k))))
          later? (fn [k e] (and (< (head k) k) (> (:remain e) 1)))
          same (last-index (fn [k e] (and (later? k e) (boolean (some #(== (:id %) (first-choice k)) (:alternatives e))))) base)
          n (if (> same 0) same (last-index later? base))
          there (when (> n 0) (nth base n))
          to (when there
               (let [one (fn [f] (some #(when (f (:id %)) %) (:alternatives there))) mine (:chosen there) theirs (first-choice n)]
                 (or (one #(and (== % theirs) (not (== % mine))))
                     (one #(not (== % mine)))
                     (when (> same 0) (one #(== % theirs))))))]
      (if (nil? to)
        [nil "no place after the first of its step has more than one alternative"]
        (let [now ((:run system) (assoc opts :pins {n (:id to)}))
              moved (boolean (some #(not (same? (nth now %) (nth base %))) (range (head n) n)))]
          [moved (str "place " (:label (:place there)) " fixed: those before it "
                      (if moved "are judged again" "stay as they were"))])))))

(defn promises
  "What every system promises, tried on this one: [{id, says, kept: true|false|nil, why}] (nil: not tried, or it does
   not apply)."
  [system options]
  (let [opts (or options {}) base ((:run system) opts)
        many (count (filterv #(> (:remain %) 1) base))
        promise (fn [id says [kept why]] {:id id :says says :kept kept :why why})]
    [(promise "pin" "What the musician fixes stays, with a warning if a rule refuses it" (keeps-pin system opts base))
     (promise "possible" "Never one result alone: the alternatives, and how many are left"
              [(every? #(number? (:remain %)) base) (str many " of " (count base) " places have more than one")])
     (promise "why" "Everything has its why, and can be switched off" (says-why system opts base))
     (promise "seed" "The same seed gives the same" [(same? ((:run system) opts) base) "run twice"])
     (promise "ghost" "A proposal is a ghost until it is kept" [nil "a study writes no history"])
     (promise "redo" "Fixing one place redoes the rest of its step" (redoes system opts base))]))

;; ───────── for a view ─────────

(defn digest
  "An entry as a view needs it: the first n alternatives (8; the chosen one among them), and the refusals grouped by
   topos and rule, each with how many it refused and one of them as an example."
  [entry most]
  (let [{:keys [alternatives refused chosen]} entry
        shown (vec (take (if (nil? most) 8 most) alternatives))
        pick (some #(when (== (:id %) chosen) %) alternatives)
        refusal-of (fn [a] (some #(when (js/Boolean (:refused %)) %) (:claims a)))
        groups (vals (group-by #(str (:topos %) "|" (:rule (refusal-of %))) refused))]
    (assoc entry
           :alternatives (if (and pick (not (.includes shown pick))) (conj shown pick) shown)
           :refused (vec (sort-by #(- (:n %))
                                  (mapv (fn [same]
                                          (let [a (first same) c (refusal-of a)]
                                            {:id (:id a) :topos (:topos a) :rule (:rule c) :n (count same) :label (:label a) :why (:why c)}))
                                        groups)))
           :refusedN (count refused)
           :left (frequencies (filterv js/Boolean (mapv :topos alternatives))))))
