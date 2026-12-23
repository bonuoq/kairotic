;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · code boxes
;; The base of any programmable component: a box whose data is a source text in some
;; language. The text is part of the work (it travels through the history and the rooms); each tab
;; compiles it locally with the compiler registered for its language, and keeps the result in
;; a cache keyed by source. Faust and ClojureScript are the first two languages; others (JavaScript,
;; GLSL, a rule language…) only have to register their compiler and their component.

(ns kairotic.code
  (:refer-clojure :exclude [empty])
  (:require [clojure.string :as str]
            [clojure.edn :as edn]
            [kairotic.components :as comp]))

;; ───────── data (with history) ─────────

(def empty {:source ""})
;; a code box may hold a whole package (a component box with every component of @kairotic/cac, comes
;; alone, is about 52 000 characters): longer sources are cut, and cut code does not read
(def max-source 250000)

(defn step [d [op & args]]
  (let [d (or d empty)]
    (case op
      :source (let [[s] args] (if (string? s) (assoc d :source (subs s 0 (min (count s) max-source))) d))
      :load (let [[x] args] (if (and (map? x) (string? (:source x))) {:source (subs (:source x) 0 (min (count (:source x)) max-source))} d))
      d)))

(defn ->code [id d]
  (when (seq (str/trim (str (:source d))))
    [(str "(code " id " " (pr-str (:source d)) ")")]))

(def model {:empty empty :step step :load (fn [x] (step empty [:load x])) :code ->code})

;; ───────── compilation ─────────
;; compilers: language → (fn [source] promise of {:value x :info {…}})

(defonce compilers (atom {}))
(defonce cache (atom {}))          ; [language source] → {:status :compiling|:ok|:error :error :value :info :n}
(defonce listeners (atom {}))      ; key → (fn []) to notify when a compilation finishes
(defonce counter (atom 0))

(defn notify! [] (doseq [[_ f] @listeners] (try (f) (catch :default e (js/console.error e)))))

(defn register-language! [language f] (swap! compilers assoc language f) language)

(defn prune! []
  (when (> (count @cache) 60)
    (swap! cache (fn [c] (into {} (take-last 40 (sort-by (fn [[_ v]] (:n v)) c)))))))

(defn compiled
  "Compilation status of a source; if it has not been requested yet, requests it (and notifies when done)."
  [language source]
  (let [source (str source) k [language source]]
    (cond
      (str/blank? source) {:status :empty}
      (get @cache k) (get @cache k)
      :else
      (if-let [f (get @compilers language)]
        (let [n (swap! counter inc)]
          (swap! cache assoc k {:status :compiling :n n})
          (prune!)
          (-> (js/Promise.resolve nil)
              (.then (fn [_] (f source)))
              (.then (fn [r] (swap! cache assoc k (assoc r :status :ok :n n)) (notify!)))
              (.catch (fn [e] (swap! cache assoc k {:status :error :n n :error (or (.-message e) (str e))}) (notify!))))
          (get @cache k))
        {:status :error :error (str "No compiler for " language)}))))

(defn forget-language! [language]
  (swap! cache (fn [c] (into {} (remove (fn [[[l _] _]] (= l language)) c)))))

;; ───────── script: ClojureScript inside the patch ─────────
;; The source is a function (fn [m] …) with the same contract as any component: it receives
;; {:inlet :value :state :args :at} and returns {:state :out [[o v]] :later … :effects …}.
;; A script runs its writer's code inside this page, so in a shared room
;; it is not evaluated until this tab allows it: (trust-scripts true).

(defonce trust (atom false))
;; sources this page brought itself from the official library (Study 22): they run without asking
(defonce trusted (atom #{}))
(defonce held (atom false))   ; safe mode (the page sets it): no code of the work runs, nor of the packages
(defn allowed? [source] (and (not @held) (or @trust (contains? @trusted source))))

(register-language! "clojurescript"
  (fn [source]
    (js/Promise.
     (fn [res rej]
       (if-not (allowed? source)
         (rej (js/Error. "not run: this work is shared; (trust-scripts true) to evaluate its scripts"))
         (try
           (let [f (js/scittle.core.eval_string (str "(do " source "\n)"))]
             (if (fn? f) (res {:value f :info {:summary "ready"}}) (rej (js/Error. "a script is a function (fn [m] …)"))))
           (catch :default e (rej e))))))))

(defn whole [x d] (if (number? x) (max 0 (js/Math.round x)) d))

(comp/define! "script"
  {:doc "ClojureScript code box: its source is a function (fn [m] …) that receives and returns messages like any component."
   :usage "script [inlets] [outlets]"
   :display :code :language "clojurescript" :model model
   :io (fn [c] (let [[i o] (:args c)] [(max 1 (whole i 1)) (whole o 1)]))
   :template "(fn [{:keys [inlet value state]}]\n  ;; return {:out [[outlet value]] :state …}\n  {:out [[0 value]]})"
   :receive (fn [m]
              (let [r (compiled "clojurescript" (get-in m [:data :source]))]
                (if (= :ok (:status r))
                  (try
                    (let [x ((:value r) m)] (if (map? x) x {}))
                    (catch :default e {:effects [[:print (str "script: " (or (.-message e) e))]]}))
                  {})))})

;; ───────── fn: one Clojure expression as a step ─────────
;; Its expression is written in its text, after the class, as in Clojure: fn #(mt/transpose 2 %),
;; fn (fn [t cell] …), fn (partial …), or anything that can be called (fn :pitch reads a key). It is seen in the
;; patch, a double-click edits it as any box's text, and its numbers are dragged like any box's (#650). How many
;; inlets it has is what the expression takes: #(… %2) two, (fn [a b] …) two, anything else one. A value on the
;; left goes out as (f value), with the values last received on the other inlets as the next arguments; :bang
;; sends it again. Its expression is evaluated in the namespace of the page's commands, where mt, optics, str… are
;; at hand; what it gives is shown under the box. When its expression changes (or finishes compiling), the tree
;; above it is sent to it again: the box recomputes as its text changes (the page does it, through :recompute).
;; Like a script, it waits in a shared room until this tab allows it: (trust-scripts true).

(defn fn-source
  "The expression of a fn box: its text after the class (and any ^:flags), trimmed."
  [text]
  (let [t (comp/strip-meta text)]
    (str/trim (subs t (min (count t) (count (comp/klass t)))))))

(defn fn-arity
  "How many arguments an expression takes, read from its text: the highest %N of a #(…), the parameters of a
   (fn [a b] …) or (fn name [a b] …) before any &, 1 otherwise (and never less than 1)."
  [src]
  (let [src (str/trim (str src))]
    (max 1
         (cond
           (str/starts-with? src "#(")
           (reduce max 1 (map (fn [[_ n]] (js/parseInt n 10)) (re-seq #"%([1-9])" src)))
           (re-find #"^\(fn[\s*]" src)
           (if-let [[_ ps] (re-find #"^\(fn\*?\s+(?:[^\s\[\]()]+\s+)?\[([^\]]*)\]" src)]
             (count (take-while #(not= "&" %) (remove str/blank? (str/split ps #"[\s,]+"))))
             1)
           :else 1))))

;; Unfolding a fn into boxes (#650, the ladder of abstraction): a fn of one argument that is only a chain of
;; transformations of trees, #(->> % (mt/transpose 2) mt/retrograde) or #(mt/retrograde (mt/transpose 2 %)),
;; is the same as boxes mt transpose 2 → mt retrograde, where each step can be seen (a camera on its line), dragged
;; and warned about. One transformation is a box; fn is for combinations and functions of one's own.

(def unfoldable
  "The functions of mt that a box mt <op> does, by the name of its op."
  #{"transpose" "invert" "retrograde" "augment" "rotate" "thin" "canon" "expand" "events" "pitches" "duration"})

(defn- unfold-step
  "The box text of one step, a symbol mt/op or a list (mt/op args…) with the tree last, or nil."
  [x arg]
  (let [[f & as] (if (seq? x) x (list x))
        as (if (= arg (last as)) (butlast as) as)]
    (when (and (symbol? f) (= "mt" (namespace f)) (unfoldable (name f))
               (every? #(or (number? %) (string? %) (keyword? %)) as))
      (str/join " " (concat ["mt" (name f)] (map pr-str as))))))

(defn unfold-steps
  "The texts of the mt boxes a fn's expression unfolds into, in order (the first gets the tree), or nil when it
   is not a chain of mt transformations of its one argument: #(->> % (mt/transpose 2) mt/retrograde),
   #(mt/retrograde (mt/transpose 2 %)), #(mt/transpose 2 %), (fn [t] (->> t …))."
  [src]
  (let [src (str/trim (str src))
        [form arg] (try
                     (cond
                       (str/starts-with? src "#(")
                       (when-not (re-find #"%[1-9&]" src)
                         [(edn/read-string (str "(" (str/replace (subs src 2) #"%" "__arg"))) '__arg])
                       (re-find #"^\(fn\s+\[" src)
                       (let [[_ ps body] (edn/read-string src)]
                         (when (and (= 1 (count ps)) (symbol? (first ps))) [body (first ps)])))
                     (catch :default _ nil))
        ;; from the outside in: (g (f t)) is f then g
        nest (fn nest [x acc]
               (cond (= x arg) acc
                     (and (seq? x) (= arg (last x))) (when-let [t (unfold-step x arg)] (cons t acc))
                     (and (seq? x) (seq? (last x))) (when-let [t (unfold-step (butlast x) arg)] (nest (last x) (cons t acc)))
                     :else nil))
        steps (cond
                (nil? form) nil
                (and (seq? form) (= '->> (first form)) (= arg (second form)) (seq (drop 2 form)))
                (let [ts (map #(unfold-step % arg) (drop 2 form))] (when (every? some? ts) ts))
                :else (nest form ()))]
    (when (seq steps) (vec steps))))

(register-language! "fn"
  (fn [source]
    (js/Promise.
     (fn [res rej]
       (if-not (allowed? source)
         (rej (js/Error. "not run: this work is shared; (trust-scripts true) to evaluate its code"))
         (try
           (let [f (js/scittle.core.eval_string (str "(in-ns 'user)\n(do " source "\n)"))]
             (if (ifn? f)
               (res {:value f :info {:summary "fn"}})
               (rej (js/Error. "fn holds a function: #(…), (fn [x] …) or a keyword"))))
           (catch :default e (rej e))))))))

(defn fn-send
  "Applies the function of a fn box to what it holds (the left value first) and sends what it gives."
  [id src n ins state]
  (let [r (compiled "fn" src)]
    (cond
      (not (contains? ins 0)) {:state state}
      (not= :ok (:status r)) {:state state}
      :else
      (try
        (let [x0 (get ins 0)
              y (apply (:value r) (map #(get ins %) (range n)))
              ;; a tree that comes out remembers the tree box it comes from (a loop back to it is seen)
              y (if (and (coll? y) (:from (meta x0)) (not (:from (meta y))))
                  (vary-meta y merge (select-keys (meta x0) [:from :ghost]))
                  y)
              ;; its why, for a tree box that receives it as a ghost: the expression that made it
              y (if (coll? y) (vary-meta y assoc :why (str "fn " (name id) ": " src)) y)]
          {:state state :out [[0 y]] :show y})
        (catch :default e
          {:state state :effects [[:print (str "fn: " (or (.-message e) e))]]})))))

(defn fn-receive
  "The left inlet applies the function; another inlet replaces an argument, and sends again at once when what
   came on the left is material (a collection, a tree), as any box that takes material does (docs/conventions.md,
   #650); after a loose message it waits. ^:hot makes every inlet send: the engine does it (it sends the left
   value again), so the box does not send twice."
  [{:keys [id inlet value state args]}]
  (let [src (:source args)
        n (fn-arity src)
        ins (or (:in state) {})]
    (if (pos? inlet)
      (let [state (assoc state :in (assoc ins inlet value))]
        (if (and (not (:hot args)) (coll? (get ins 0)))
          (fn-send id src n (:in state) state)
          {:state state}))
      (let [ins (if (= :bang value) ins (assoc ins 0 value))]
        (fn-send id src n ins (assoc state :in ins))))))

(comp/define! "fn"
  {:doc "One Clojure expression as a step, written in its text: fn #(mt/transpose 2 %), fn (fn [t cell] …), fn :pitch. It is applied to what comes in on the left, with what came last on the other inlets as its next arguments; the value it gives goes out and is shown under the box, and a bang sends it again. It has as many inlets as the expression takes (#(+ %1 %2) two). Changing the expression redoes it at once: the tree above it is sent again."
   :usage "fn expression"
   ;; compiled as language "fn", but not a code box: its expression is its text, not data (#650)
   :compiles "fn"
   :parse (fn [text] {:source (fn-source text) :hot (contains? (comp/meta-flags text) :hot)})
   :io (fn [c] [(fn-arity (fn-source (:text c))) 1])
   :recompute (fn [b] (fn-source (:text b)))
   :shows-value true
   :receive fn-receive})
