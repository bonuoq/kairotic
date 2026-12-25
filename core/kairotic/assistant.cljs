;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · assistant
;; Writing components with Claude, inside the work. The page asks Claude (claude.ai's `sample`
;; capability, on the viewer's own Claude account) with a prompt built here: the component contract,
;; the Kairotic API, real components as examples and the classes the work already has. While it
;; writes, Claude can call the page's tools defined here to check what it wrote — evaluate and
;; validate it, send it messages, draw its view — so what arrives in the work has been tried.
;; The result is an ordinary component box, created as gestures, in the history like any other.
;;
;; Study 16: Claude can also write Faust (checked by compiling it), abstractions — components that are
;; a patch, with faust~ boxes, controls and a panel of presented boxes (a bpatcher) — and packages of
;; several components. Real examples come from a catalog (examples/catalog.edn) that Claude sees as a
;; list and reads one by one with a tool, so it can grow without the prompt growing.

(ns kairotic.assistant
  (:require [clojure.string :as str]
            [clojure.walk :as walk]
            [kairotic.corefns :as cf]
            [kairotic.components :as comp]
            [kairotic.shapes :as shp]
            [kairotic.code :as code]
            [kairotic.library :as lib]
            [kairotic.help :as hlp]))

;; ───────── evaluating a source ─────────

(defn evaluate
  "{:ok definition-or-package} or {:error reason} for a component source (one expression)."
  [source]
  (try
    (let [m (js/scittle.core.eval_string (str "(do " source "\n)"))]
      (if-let [reason (lib/validate m)] {:error reason} {:ok m}))
    (catch :default e {:error (str "does not evaluate: " (or (.-message e) e))})))

(defn definition
  "{:ok definition} for class `cls` of a source (a component, or one of a package's), or {:error}."
  [source cls]
  (let [{:keys [ok error]} (evaluate source)]
    (if error
      {:error error}
      (let [defs (lib/definitions ok)
            d (if (seq (str cls)) (first (filter #(= (str cls) (:class %)) defs)) (first defs))]
        (if d {:ok d} {:error (str "no class " cls " in this source (" (str/join ", " (map :class defs)) ")")})))))

(defn read-edn
  "A value written as EDN by Claude (messages, a shown value)."
  [s]
  (when (and (string? s) (seq (str/trim s)))
    (js/scittle.core.eval_string (str "(quote " s ")"))))

(defn cut [s n] (let [s (str s)] (if (> (count s) n) (str (subs s 0 n) " …") s)))

(defn box-text [m args-text]
  (str (:class m) (when (seq (str/trim (str args-text))) (str " " (str/trim args-text)))))

;; ───────── the tools ─────────

(defn describe
  "What one definition is, for Claude."
  [m]
  (let [io (:io m)]
    (cond-> {:class (:class m)
             :kind (if (:patch m) "abstraction" "component")
             :io (if (fn? io) "computed" io)
             :core-class-clash (= :core (:origin (comp/lookup (:class m))))}
      (sequential? (:args m)) (assoc :args (pr-str (:args m)))
      (not (:patch m)) (assoc :view (cond (:view m) "view template" (:draw m) "draw function" :else "text box")
                              :gesture (boolean (:gesture m)) :persist (boolean (:persist m))
                              :audio (when (map? (:audio m)) (vec (map name (keys (:audio m)))))))))

(defn check
  "What a source defines, or why it does not work (synchronous: no Faust inside is compiled)."
  [source]
  (let [{:keys [ok error]} (evaluate source)]
    (if error
      {:ok false :error error}
      (let [defs (lib/definitions ok)]
        (assoc (describe (first defs)) :ok true
               :classes (mapv :class defs)
               :package (:package ok))))))

;; ───────── Faust ─────────

(defn compile-faust
  "Promise of {:ok true :ins :outs :params} or {:ok false :error} for a Faust source, compiled with the
   page's own compiler (the result stays in the cache, so the box that uses it starts at once)."
  [source]
  (if-let [f (get @code/compilers "faust")]
    (-> (js/Promise.resolve nil)
        (.then (fn [_] (f (str source))))
        (.then (fn [r]
                 (swap! code/cache assoc ["faust" (str source)] (assoc r :status :ok :n (swap! code/counter inc)))
                 (let [i (:info r)]
                   {:ok true :ins (:ins i) :outs (:outs i)
                    :params (mapv (fn [p] (select-keys p [:label :type :min :max :init])) (:params i))})))
        (.catch (fn [e] {:ok false :error (cut (or (.-message e) (str e)) 1500)})))
    (js/Promise.resolve {:ok false :error "no Faust compiler in this page"})))

;; ───────── abstractions ─────────

(defn available?
  "Whether class k can be used in a patch: known now, defined next to it, or brought from an official
   package when it is used."
  [k siblings]
  (boolean (or (comp/lookup k) (contains? siblings k) (lib/package-of k))))

(defn check-patch
  "Errors of the :patch of an abstraction (boxes, classes, ports), and what it offers."
  [m siblings]
  (let [p (:patch m) bs (:boxes p) lines (:lines p)
        k-of (fn [b] (comp/klass (str/replace (str (:text b)) #"\$\d" "0")))
        box-errs (for [[id b] bs
                       :let [k (k-of b)]
                       err [(when-not (keyword? id) (str id ": box ids are keywords like :b1"))
                            (when-not (string? (:text b)) (str id ": a box has :text"))
                            (when-not (and (number? (:x b)) (number? (:y b))) (str id ": a box has :x and :y"))
                            (when (and (string? (:text b)) (not (available? k siblings))) (str id ": no class «" k "»"))
                            (when (and (= k "faust~") (str/blank? (str (get-in b [:data :source])))) (str id ": a faust~ needs :data {:source \"…\"}"))]
                       :when err] err)
        io-of (fn [id] (let [b (get bs id)] (when (and b (comp/lookup (k-of b)) (not (comp/dynamic? b)))
                                             (comp/io (update b :text #(str/replace (str %) #"\$\d" "0"))))))
        line-errs (for [l lines
                        :let [[a o b i] (when (and (vector? l) (= 4 (count l))) l)
                              [_ outs] (io-of a) [ins _] (io-of b)]
                        err [(when-not a (str (pr-str l) ": a line is [from outlet to inlet]"))
                             (when (and a (not (get bs a))) (str (pr-str l) ": no box " a))
                             (when (and b (not (get bs b))) (str (pr-str l) ": no box " b))
                             (when (and outs (>= o outs)) (str (pr-str l) ": " a " has " outs " outlets"))
                             (when (and ins (>= i ins)) (str (pr-str l) ": " b " has " ins " inlets"))]
                        :when err] err)
        ports (fn [ks] (count (filter (fn [[_ b]] (ks (k-of b))) bs)))]
    {:errors (vec (concat box-errs line-errs))
     :inlets (ports #{"inlet" "inlet~"}) :outlets (ports #{"outlet" "outlet~"})
     :presented (vec (for [[id b] bs :when (:present b)] (str (name id) " " (:text b))))
     :faust (vec (for [[id b] bs :when (= "faust~" (k-of b))] [id (get-in b [:data :source])]))}))

(defn check-full
  "Promise of the whole check of a source, for Claude and before a result enters the work: it
   evaluates and validates every definition, checks the patch of abstractions and compiles every
   Faust source inside them."
  [source]
  (let [{:keys [ok error]} (evaluate source)]
    (if error
      (js/Promise.resolve {:ok false :error error})
      (let [defs (vec (lib/definitions ok))
            siblings (set (map :class defs))
            patches (into {} (for [d defs :when (map? (:patch d))] [(:class d) (check-patch d siblings)]))
            fausts (for [[cls r] patches [id src] (:faust r)] [cls id src])]
        (-> (js/Promise.all (clj->js (for [[_ _ src] fausts] (compile-faust src))))
            (.then (fn [results]
                     (let [faust-errs (vec (keep (fn [[[cls id _] r]] (when-not (:ok r) (str cls " " (name id) ": Faust: " (:error r))))
                                                 (map vector fausts (js->clj results :keywordize-keys true))))
                           errs (vec (concat (mapcat (fn [[cls r]] (map #(str cls " " %) (:errors r))) patches) faust-errs))]
                       {:ok (empty? errs)
                        :package (:package ok)
                        :definitions (mapv (fn [d] (merge (describe d)
                                                          (when-let [r (get patches (:class d))]
                                                            (select-keys r [:inlets :outlets :presented]))))
                                           defs)
                        :errors errs}))))))))

(defn used-classes
  "The classes that the abstractions of a source use (to bring the official ones into the work)."
  [source]
  (let [{:keys [ok]} (evaluate source)]
    (when ok
      (distinct (for [d (lib/definitions ok) :when (map? (:patch d)) [_ b] (:boxes (:patch d))]
                  (comp/klass (str/replace (str (:text b)) #"\$\d" "0")))))))

(defn try-receive
  "Sends messages ([[inlet value] …], as EDN) to the component, one after another, threading its
   state as the engine does. args-text: the words after the class in the box text."
  [source cls args-text messages]
  (let [{:keys [ok error]} (definition source cls)]
    (cond
      error {:ok false :error error}
      (not (fn? (:receive ok))) {:ok false :error "it has no :receive"}
      :else
      (let [m ok text (box-text m args-text) args (comp/args-for m text)
            msgs (try (read-edn messages) (catch :default e (throw (js/Error. (str "messages are not EDN: " (.-message e))))))]
        (when-not (sequential? msgs) (throw (js/Error. "messages: a vector of [inlet value], e.g. [[0 440] [0 :bang]]")))
        (loop [state nil [[inlet value] & more] (seq msgs) acc [] t 0]
          (if (nil? inlet)
            {:ok true :box-text text :args (pr-str args) :results acc}
            (let [r (try ((:receive m) {:id :b1 :state state :args args :inlet inlet :value value :at t :data nil})
                         (catch :default e {::error (or (.-message e) (str e))}))]
              (if-let [err (::error r)]
                {:ok false :box-text text :results (conj acc {:in (pr-str [inlet value]) :error err})}
                (recur (if (and (map? r) (contains? r :state)) (:state r) state) more
                       (conj acc {:in (pr-str [inlet value])
                                  :result (cut (pr-str (select-keys r [:out :show :effects :later :state])) 600)})
                       (+ t 0.1))))))))))

(def shape-kinds #{:rect :circle :line :arc :needle :path :text :curve :group})

(defn holes [template]
  (let [acc (atom #{})]
    (walk/postwalk (fn [x] (when-let [k (shp/hole x)] (swap! acc conj k)) x) template)
    @acc))

(defn try-view
  "Draws the component's view for a shown value (EDN) and the box text, and checks it: shape kinds,
   holes without a value, numbers. With a gesture, also tries one drag and what it would persist."
  [source cls args-text shown]
  (let [{:keys [ok error]} (definition source cls)]
    (cond
      error {:ok false :error error}
      (not (or (:view ok) (:draw ok))) {:ok true :note "no :view nor :draw: the box is shown as text"}
      :else
      (let [m ok text (box-text m args-text) args (comp/args-for m text)
            [w h] (let [s (:size m)] (if (vector? s) s [80 40]))
            shown (read-edn shown)
            ctx {:shown shown :state nil :args args :text text :data nil :w w :h h}
            derived (when (:derive m) ((:derive m) ctx))
            vals (merge (when (map? args) args) {:shown shown :w w :h h} derived)
            missing (when (:view m) (vec (remove #(contains? vals %) (holes (:view m)))))
            shapes (vec (remove nil? (if (:view m) (shp/fill (:view m) vals) ((:draw m) ctx))))
            bad (vec (keep (fn [s] (when-not (and (vector? s) (shape-kinds (first s)) (map? (second s)))
                                     (cut (pr-str s) 120)))
                           shapes))
            nan (vec (keep (fn [s] (when (some (fn [[_ v]] (and (number? v) (not (js/isFinite v)))) (second s))
                                     (cut (pr-str s) 120)))
                           (filter #(map? (second %)) shapes)))
            gesture (when (:gesture m)
                      (try (let [v ((:gesture m) (assoc ctx :start shown :x (/ w 2) :y (/ h 2) :dx 10 :dy -10 :fine false))]
                             {:value (pr-str v)
                              :on-release (pr-str ((:gesture m) (assoc ctx :start shown :x (/ w 2) :y (/ h 2) :dx 10 :dy -10 :fine false :up true)))
                              :persist (when (:persist m) (comp/args-text m (:class m) (merge (comp/args-for m text) ((:persist m) v))))})
                           (catch :default e {:error (or (.-message e) (str e))})))]
        {:ok (and (empty? missing) (empty? bad) (empty? nan) (not (:error gesture)))
         :size [w h] :shapes (count shapes)
         :holes-without-value missing :not-shapes bad :non-finite-numbers nan
         :drawn (cut (pr-str shapes) 1500)
         :gesture gesture}))))

(defn classes
  "The classes the work knows now: \"class [in out] — first sentence of its doc\", and the functions of
   clojure.core that are boxes by themselves."
  []
  (conj (vec (for [[k d] (sort-by key @comp/registry)
                   :when (not (:internal d))      ; put by the engine, not written (agent-core)
                   :let [io (:io d) doc (first (str/split (str (:doc d)) #"(?<=\.)\s"))]]
               (str k " " (if (vector? io) (pr-str io) "") " — " (cut doc 110) " (" (name (or (:origin d) :core)) ")")))
        ;; the official packages' classes the work does not have yet: a box of one brings its package (cac, comes…)
        (str "Also the official packages' classes, not in the work yet: a box of one brings its package into the work. "
             (str/join "; " (for [[pkg p] (sort-by key lib/packages) k (sort (:classes p))
                                  :when (not (contains? @comp/registry k))
                                  :let [about (first (str/split (str (:about (hlp/of k))) #"(?<=\.)\s"))]]
                              (str k " (" pkg ")" (when (seq about) (str " — " (cut about 110)))))))
        (str "Also, without defining anything, a box named after one of these pure functions is that function: its "
             "other words are its EDN arguments, the message goes last (or where % is) and is always the left inlet, the only "
             "hot one; one more inlet per other argument, in order (vector % 0 0 is a pack, hash-map :freq % :amp 0.5 makes an "
             "event); ^:hot before the class makes every inlet hot; a keyword, set or map written first is a function too, "
             "the message first (:freq · #{60 64} · {60 :c}); nil sends nothing; xf/ before a function is its transducer over "
             "the stream of messages, with memory (xf/partition-all 4 collects, xf/partition 4 1 slides, xf/dedupe, xf/take 1; "
             "flush and clear); functions travel through wires as their EDN form: comp, partial, juxt, complement, fnil, "
             "constantly, every-pred and some-fn are boxes that send one on a bang (comp inc (partial * 2)), and a name or "
             "such a form in any argument is the function, so sending one into the inlet of inc in map inc changes it live "
             "(msg dec does it too). A msg box is read as Clojure: keywords with their colon (msg :stop, msg :rec 4), any "
             "other word a name (msg inc; free text such as e4, 6/5, a URL), \"strings\" and EDN forms ([0 4 7], {:freq 440}); "
             "msg stop is a name and does not stop anything: "
             (str/join " " (cf/names)))))

;; ───────── the prompt ─────────

(def rules
  "You write box classes for Kairotic, a visual patcher of music (like Max/Pd) whose patch and code are
the same work, written in ClojureScript and run with Scittle (SCI, interpreted, no compiler) in the
browser. You may write:

1. A component: ONE ClojureScript expression that evaluates to the definition map. It may be
   `(let [helpers …] {…})`. No `ns`, no top-level `def`/`defn`, no requires. Available: clojure.core,
   clojure.string as `str/`, the Kairotic API as `api/` (below), and JavaScript interop (`js/Math`,
   the Web Audio objects you are given). Do NOT use other kairotic namespaces (`comp/`, `cv/`, `eng/`…).
   Never touch the DOM, the network or storage.
2. An abstraction: a component whose class IS a patch — {:class :doc :usage :patch {:boxes {…} :lines […]}}.
   Boxes: `:b1 {:text \"faust~\" :x 20 :y 140 :data {:source \"…Faust…\"}}`; lines: `[:b1 0 :b4 0]`
   (from-box outlet to-box inlet). Its ports are its `inlet`/`outlet` (messages) and `inlet~`/`outlet~`
   (audio) boxes, numbered left to right by :x. `$1 $2` in box texts take the words of each instance.
   `:present [x y]` on a box puts it on the panel every instance shows (a bpatcher); only boxes with
   their own view act there (knob, adsr~, space~, or components with a :view). Inside, use classes that
   exist (`list_classes`); the official ones adsr~ synth~ pan~ space~ knob keyboard are brought into
   the work automatically. For audio DSP prefer a `faust~` box with Faust code: its audio ports are
   those of `process`, and its left inlet takes parameters as messages `[:cutoff 800]` — exactly what
   a named knob sends (`knob 40 12000 1200 log cutoff`); a list of Hz sets freq and gate = 1.
3. A package, when you need several definitions together (a control of your own and the abstraction
   that uses it): {:package \"work/<name>\" :version \"0.1.0\" :components [definition …]}.

Write in English (names, :doc, comments). Keep it small and readable, in sections like the examples:
about (:class :license \"MPL-2.0\" :doc :usage :io), arguments (:args, :persist), logic (:receive,
:gesture, called once more with :up true on release: return a release message there if the
component needs press and release), view (:derive, :view as data, :size), audio (:audio), help (:help {:inlets [\"one line per inlet\" …]
:outlets […] :try \"something to do with it\"}, shown in the Help tab). Prefer :view (a data template with
$holes) over :draw. A class name is one word; audio classes end in ~. Do not reuse a core class name.
:receive is pure: it returns data ({:out … :state … :show … :effects … :later …}); side effects on
sound happen only through :audio :effects. Anything else a box needs from outside (a URL, an API, a file)
is a task: declare :tasks {:get (fn [x box] promise)} (api/http-get makes the request), ask for it from
:receive with :effects [[:get x]], and handle its outcome when it arrives on inlet :task as
{:task :get :arg x :value v} or {:task :get :arg x :error \"…\"} (compare :arg with what :state waits for:
a late answer to an older request is dropped). To keep the outcome in the work (the history, the same
for everyone) return :effects [[:keep d]] with a :model {:empty {} :load (fn [d] d)} whose data is d; to
use it only live, keep it in :state. Never call js/fetch, set timers or keep atoms in :receive or :state.
See the example data/fetch. The same value arriving again must change nothing that is
going on (data boxes send what they hold again after ■ or when the patch before them changes): a player
does not start over, an accumulator does not count it twice — compare with what :state keeps. Messages are numbers, keywords (:bang), strings or vectors.
Faust: `import(\"stdfaust.lib\");`, the standard libraries (os. fi. en. re. ef. si. ba. no. de.),
hslider/button for parameters, `process = …;`. In ClojureScript source the Faust code is a string:
escape its double quotes.
Musical data (notation, composition, CAC) travels as musical trees (kairotic.mt, alias mt/ in sources):
hiccup vectors such as [:voice [:measure {:meter [4 4]} [:note {:pitch \"c4\" :dur 1}] \"d4/.5 e4\"]]
(tags :piece :voice :section :seq :par :measure :tuplet {:ratio [3 2]} :chord :note :rest :param :dyn
:text; any extra key is allowed). Proportional rhythm: [:rtm {:shares [1 [1 [1 1 1]] -1 2] :pitches \"c4 d4\"}]
fills its measure (or its :dur) with those shares; note values and tuplets follow from the meter.
Grouped meters: [:measure {:meter \"5/8[2+3]\"} …] (or :meter [5 8] :groups [2 3]); mt/meter-level and
mt/indispensability (Barlow) give metric weight, mt/thin keeps the notes on the strongest positions.
A component that makes or changes music sends a tree from :receive;
use mt/events, mt/transpose, mt/pitch-name … rather than your own parsing. See the example notation/walk.

Work method: the catalog below lists real examples; read the ones close to the request with
`read_example` before writing. Write, then CHECK before answering: `check_faust` for Faust code,
`check_component` for the whole source (it also compiles the Faust inside abstractions), then
`try_messages` with representative messages and `try_view` if it has a view. Fix what fails and check
again. Keep tool calls few.

Your final answer: one or two sentences saying what it does and how to use it (inlets, outlets,
arguments), then the complete source in ONE ```clojure fenced block. Nothing after it.")

(defn catalog-text
  "The catalog as Claude sees it: one line per example."
  [examples]
  (str/join "\n" (for [e examples] (str "- " (:name e) " (" (:category e) ", " (:kind e) "): " (:about e)))))

(defn prompt
  "The whole input for Claude. `change` is the source of an existing component to modify (or nil);
   `always` are examples given whole; `examples` the catalog (read with read_example)."
  [{:keys [request change contract api always examples]}]
  (str rules
       "\n\n━━━ The component contract (from kairotic/components.cljs) ━━━\n" contract
       "\n\n━━━ The Kairotic API (kairotic/api.cljs), usable as api/… ━━━\n" api
       "\n\n━━━ Two examples, whole ━━━\n"
       (str/join "\n\n" (map (fn [e] (str ";; ── example: " (:name e) " — " (:about e) " ──\n" (:source e))) always))
       "\n\n━━━ The catalog of examples (read any with read_example) ━━━\n" (catalog-text examples)
       (when change (str "\n\n━━━ The component to change (keep what is not asked to change) ━━━\n" change))
       "\n\n━━━ The request ━━━\n" request "\n"))

(defn header-of
  "The leading comment block of a source file, without the ;; marks (what documents it)."
  [text]
  (->> (str/split-lines (str text))
       (take-while #(str/starts-with? (str/triml %) ";;"))
       (map #(str/replace % #"^\s*;; ?" ""))
       (str/join "\n")))

(defn source-of
  "The last ```clojure (or plain ```) fenced block of an answer."
  [text]
  (let [blocks (re-seq #"```(?:clojure|clj|cljs|edn)?\s*\n([\s\S]*?)```" (str text))]
    (some-> (last blocks) second str/trim)))

;; ───────── patches (Study 23) ─────────
;; Claude can also make a whole patch from a description, or change the one that is open. It answers
;; with the patch's code — only the calls a patch is made of, as a link carries it — which the page
;; checks (classes, ports, Faust compiled, components evaluated) and loads as one event of the history.

(def patch-rules
  "You make patches for Kairotic, a visual patcher of music (like Max/Pd) whose patch and code are the
same work. A patch is written as a list of calls, one per line, with LITERAL arguments only (numbers,
strings, keywords, vectors, maps) — no let, def, fn, str, arithmetic or any other form:

  (box :b1 \"osc~ 440\" 40 60)        ; a box: id, text (class and arguments), x, y
  (connect :b1 0 :b2 0)              ; from :b1 outlet 0 to :b2 inlet 0 (numbered from 0, left to right)
  (code :b3 \"…source…\")             ; the source of a code box (faust~, script, component, tree)
  (present :b4 20 20)                ; puts a box on the presentation (the performer's panel), at x y
  (tree! :b5 [:voice \"c4/1 e4 g4/2\"]) ; the musical tree of a tree box
  (stroke :b6 [[0 220] [1 440]]) (axis :b6 :x 0 4)  ; drawings of canvas boxes
  (inside :b7 (box :b1 …) (connect …) …)            ; what a box with @ holds; its ids are its own, from :b1

Rules:
- Use only classes that exist (`list_classes`; `class_help` gives the inlets and outlets of one).
  Official classes such as knob, keyboard, synth~, adsr~, pan~, space~ come into the work by
  themselves when a box uses them.
- Messages flow without ▶; ▶ starts sound and time (metro, ramp, loadbang). Audio classes end in ~.
  Send sound to `dac~ 1 2` (both channels: connect to inlets 0 and 1) through a `gain~`: 0.1–0.3 for an
  osc~, a faust~ or the microphone, never louder; `synth~` is soft and takes 0.5–0.7.
- Orders are keywords, in a msg box too: `msg :bang`, `msg :start`, `msg :stop`, `msg :rec`. `msg stop` sends a name
  and stops nothing. Whatever starts (mt play, player, metro) gets a `msg :bang` or `msg :start` and a `msg :stop`
  beside it, so that whoever opens the patch can play it.
- Composition goes in a grove: the trees and what transforms or composes them (mt boxes, `fn` on trees, quantize,
  partimento, harmony, counterpoint…) go in a box `grove @name`, named after what it makes (@canon, @answer), and its
  `(inside :bN …)` holds them. Its `inlet` and `outlet` boxes are its ports, numbered left to right: orders go in by an
  inlet, the finished tree comes out by an outlet. Outside stay what plays it (mt play, synth~…) and the score of the
  result; what is `present`ed inside shows on the box. One grove a section or process; one may hold another. A
  section of sound worked on apart goes in `lab~ @name` (inlet~, inlet, outlet~) the same way; the two do not go one
  inside the other, and adc~ and dac~ stay outside both.
- A step on what passes is a `fn` box with its function in its text: `fn #(mt/transpose 7 %)`, `fn mt/retrograde`,
  `fn #(* 1.5 %)` (one inlet per argument; its numbers can be dragged). Use a `script` only for what does not fit there.
- For sound that core classes do not make (FM, filters, effects, physical models…), use a `faust~` box
  with Faust code: `(box :b3 \"faust~\" x y)` and `(code :b3 \"import(\\\"stdfaust.lib\\\"); …process = …;\")`.
  Its audio ports are those of process; its LEFT inlet takes parameters as messages [:name value],
  which is exactly what a named knob sends: `knob 50 2000 300 log carrier` sends [:carrier v] to an
  hslider(\"carrier\", …). Write every parameter as hslider with sensible ranges and a smoothing
  (si.smoo). Call `check_faust` on the Faust code before using it.
  For a POLYPHONIC instrument (chords, a keyboard, a tree played in several voices) write one voice
  with `declare options \"[nvoices:8]\";` and controls named exactly freq, gain and gate (Faust's own
  allocator sets them note by note; gate drives an envelope such as en.adsr), and optionally
  `effect = …;` for one effect on the sum of the voices. Such a faust~ gets Hz on its LEFT inlet and
  voice ids on its RIGHT one (inlet 1), as synth~: keyboard 0→0, 1→1, 3→0 (velocity); mt play 0→0,
  1→1; reader 0→0, 1→1. Its other parameters [:name v] apply to every voice.
- Musical trees (tree boxes, notation): to PLAY one, prefer `tree` → `mt play` → `synth~` (mt play
  sends Hz and voice ids at the tree's tempo once ▶ is on; see class_help). To SHOW one as notation,
  wire it into a `score` box (a camera: it engraves the tree it gets, holds nothing, has no outlet), or a `roll`
  box for a piano roll; a tree box shows its own tree as a continuum, where it is edited: tree → mt → tree → score.
  (A canvas hz is for strokes with no musical form yet.) A canvas hz's own strokes read as a score are
  quantized into measures in the meter of its bar grid (`(grid-x :bN 0.5 [1.5 1.5])` → 6/8); `(quantize
  :bN {:meter \"3/4\"})` gives that measured tree. As a box: `quantize` (the canvas hz's outlet 1 on its right
  inlet, or a free tree on the left) keeps options sent as messages ([:meter \"3/4\"], [:divs [1 2 3 4]],
  [:legato 0.25], [:time :track]…) and only on a bang sends the measured tree, for a tree box — e.g.
  adc~ → pitch~ → transcribe → canvas hz → quantize → tree. Pitches are written with their names (\"bb4\", \"f#3\"),
  kept as written; `{:key \"Eb\"}` (major in capitals, minor `\"cm\"`; a small letter alone is a note) on a tree, voice or measure gives the score its key; numbers are named
  by the key (mt/spell); `mt transpose M3` moves by an interval keeping the spelling.
  (stroke :bN pts) on a tree box writes notes into its tree; (quantize! :bN) writes its free time in measures; a reader~ wired from it plays it. A canvas hz that shows a tree is also a
  buffer: `phasor~` → `reader~ norm` (left) with the canvas hz's outlet 1 on its right inlet gives the pitch as
  a signal (Hz), e.g. into a faust~ whose process takes a frequency input.
  A tree box sends its tree by itself: it needs no loadbang.
  To join two trees, `mt seq` (one after the other) or `mt par` (together), the second on the right inlet: write both
  as `[:piece [:voice …]]`, since bare voices are not joined voice by voice.
- Sound from outside: `adc~ 1` is the microphone (asked for at ▶). `snapshot~ 50` turns any signal into
  numbers (`snapshot~ 50 db` its level), `scope~` draws it. Never connect an adc~ to dac~ without a
  `gain~` and a warning about headphones: it feeds back. `sample [seconds]` records what reaches its
  left inlet on `:rec` until `:stop`; its outlet 1 into the right inlet of `reader~ norm`, with a `phasor~` at
  1/length Hz on the left, plays it (every reader and reader~ reads positions in its buffer's units — X of a
  canvas, time of a canvas hz, seconds — unless it says norm: 0…1) (its outlet 0 gives the length in seconds; `!/ 1` turns it into Hz).
  A sample can be a sound from a URL that every browser fetches: `(sample! :bN {:url \"https://…\"})`.
  Prefer `github:owner/repo@ref/path.wav` (e.g. `github:tidalcycles/Dirt-Samples@master/bd/BT0A0A7.wav`,
  served by jsDelivr) or `freesound:id`: most other sites refuse it (CORS).
- Listening (package @kairotic/analysis, it comes by itself): `pitch~ [lo hi]` gives Hz (0 when it stops
  hearing a pitch) and clarity; `onset~` a bang per attack; `chroma~` 12 pitch-class values and the
  strongest class (:a …); `features~ [ms] rms centroid …` one outlet per descriptor; `spectrum~` draws.
  To see any stream over time: `monitor [seconds] [name …]`, one inlet (and lane) per name — numbers as
  lines, lists as strips, bangs and words as marks.
- Music theory as geometry (package @kairotic/theory, it comes by itself): `pcclock` (a pitch-class set on
  the clock, its prime form on the left, interval vector in the middle), `fourier` (six Fourier magnitudes
  on the left), `tonnetz` (triads and the path of the harmony; the triad as :C, :am… on the left); they take
  lists of pitches in Hz (as a keyboard or midiin sends them; MIDI or 0…11 with the word midi: `pcclock midi`),
  notes one by one, or a chroma from `chroma~`; pressing a pitch class sends it (right).
  Counterpoint (package @kairotic/cac, composition assisted by computer, it comes by itself): `comes [system] [mode] [speed]` (the comes reads the dux at a speed: 1 a
  canon, 0.5 an augmentation, −1 a crab written from both ends to the middle; `inverted` upside down, with −1 a
  table canon. You play the dux, in Hz or with midi: the Hz of both voices on 0 after their voice ids on 1, for one
  synth~ 0→0 1→1; the futuribles on 2, where the work is on 3, the finished work as a tree on 4, for a tree box;
  :engine plays alone; `live` on a pulse). The words name a system (diatonic, meantone, septimal31, pentatonic) and one of its modes (dorian…,
  penta-A…), in any order. Orders are keywords: msg :engine, not msg engine.
  Rhythm as geometry (package @kairotic/rhythm, it comes by itself): pulses (0/1 lists) are the common tongue.
  `euclid k n [rotation]` is a generator with no view: a bang sends the pulses of a Euclidean rhythm ([:k 5]
  [:n 16] [:rotation 6] change them). `necklace [n] [fourier]` is the rhythm box: it takes pulses, intervals
  [3 3 2], box notation \"x..x..x.\", an :rtm map or a tree; draws it with its axes of symmetry; is an editor
  (press a pulse, :complement, [:rotate 1], [:n 12]); sends a musical tree on 0 (for a tree box: an :rtm whose
  shares are the intervals), the :rtm map on 1, the pulses on 2, its measures on 3 ({:ivec :evenness :even
  :deep :flat :axes :gap :oddity :euclid :fourier :phases}); its right inlet (cold) gives the notes their
  pitches in turn (a keyboard's keys in Hz, a melody string, {:pitches …}, a pattern {:note […]}); [:bars 4]
  [:meter \"3/4\"]. Typical: euclid 5 16 → necklace → tree → mt play → synth~. necklace also plays step by
  step: a bang on its right inlet (inlet 2: a metro, pulse, onset~) moves its hand a pulse and sends a bang
  out of outlet 4 on an onset (to a player's left inlet: one event a step); a number moves the hand there.
  More generators of pulses: `chance k n [seed]` (each bang another rhythm drawn with the seed; :reset),
  `homometric` (pulses in → the list of rhythms with the same interval vector, and how many; nth to pick one).
  `swap` compares the pulses on its left inlet with the reference on its right (cold): {:swap :circular
  :necklace :rotation :hamming :necklace-hamming :n :k} — Toussaint's swap distance.
  `morph [ratio]`: pulses A (left), target B (middle, cold), a ratio 0…1 (right) → the rhythm that share of the
  swaps from A to B (a knob or ramp on the ratio morphs in time), and the way {:steps [[:swap from to] …]}.
  `vary [d] [seed] [depth] [downbeat]`: pulses → a variation exactly d swaps away (each bang the next, seeded),
  or with depth the onsets down to metrical level d kept and the rest redrawn; and how it was made.
  To hear a clock while playing along (a metro, pulse, a necklace stepping), add `click~ [freq] [accent]`
  (@kairotic/synth) → dac~: a tick each bang, every accent bangs one accented (click~ 1200 4 on sixteenths).
  `phase`: a timeline follower, onsets only — onsets (onset~ bangs, taps) left, the reference pulses middle
  (cold), a pulse clock right (metro at the pulse, or pulse): at each pulse it sends the phase (which pulse of
  the reference this is); into a necklace's clock inlet (inlet 2) the hand follows the performer. Without a
  clock it finds the pulse from the onsets (the longest that fits their intervals), sends the phase at each onset
  and keeps time between them (a phase each pulse, with ▶) until the next onset or a cycle without one.
- The outside (package @kairotic/io, it comes by itself; listening while ▶ runs): `midiin` (MIDI in: Hz and
  voice ids for synth~ like a keyboard, and every event as a map {:type :note :freq :amp :gate …}),
  `midiout [mpe]` (Hz after voice ids, or events, to a MIDI port; mpe for microtones), `oscout [target]` and
  `oscin [pattern]` (OSC through `npx @kairotic/relay --osc`: events as /kairotic/note id freq amp gate…),
  `motion` (a phone's tilt [x y] and shakes), `gamepad` ([name value] and events), `serial [baud]` (a board's
  lines as numbers; msg :open asks for the port); `control cc 74` · `control pad lx` · `control tilt x` · `control osc
  /addr` picks one controller out of their events (event outlet), into `scale in-lo in-hi out-lo out-hi [log] [ms]`
  (@kairotic/controls) to bring it to a parameter's range — what (learn :bN) makes by itself.
- The room (package @kairotic/net, it comes by itself): `share [channel]` sends any value to everyone in the
  shared room (and this page), `shared [channel]` gives what anyone shares (value left, who right, while ▶);
  `pulse [division]` counts the room's beat on the audio clock — one tempo for every page; `:start [bpm]`,
  `:stop`, `:bpm n` change it for everyone. `transport [smooth]` says where that beat is, [:sync t0 bpm], into a
  `player`'s left inlet (it plays on the room's grid and follows its tempo); a beat on its right (follow's written
  beat, phase's {:phase :n :pulse}) makes it follow a performer instead.
- Data (package @kairotic/data, it comes by itself): `fetch [json|text|edn] [live]` brings in what is at a
  URL (a msg with the URL, or `github:owner/repo@ref/path`) and keeps it in the work (live: only here); on
  the left what it found, [:get k …] a part of it; `edn [w h]` shows any value as a tree to open and pick
  from (the part on the left, its path on the right). Most sites outside GitHub refuse a page (CORS).
- Words (package @kairotic/melopoeia, it comes by itself): `text [grc|ja|de] [meter]` reads a text (a string, or
  the words of a msg; / ends a line) in Ancient Greek, Japanese or German and gives it out as a tree whose notes
  carry its syllables (:syl :accent :qty :lend), timed by the language's meter (hexameter, free… · bekku, morae;
  German a quarter a syllable in 4/4, stresses on the strong beats, :accent :S :C :F…); on
  the right each line as read, or [:error …]; `[:meter :pentameter]` reads it again in another. `prosody
  [de|grc|ja]` after it (or after any tree with lyrics) judges where a stressed syllable falls on a weaker beat than
  its neighbour: the same tree out, each clash's :why and cost on its note (the analysis layer: a score after it with `(show-layers
  :bN :analysis :lyrics)` marks each red, its why on hover), the clashes on the right; `[:pair :C :F 0.5]` weighs a kind of clash anew
  (0: none), `[:prominence :S 2]` a class, `:reset` the language's weights again. `aoidos [grc|ja|de] [meter]` sings an
  Ancient Greek, Japanese or German text (a string, or a text box's tree; Japanese in Koizumi's scales, `[:scale :in :E]`; German in a key, `[:key :em]`, in the chorales' style): its melody as a tree, written by its accent (Study 74), the most
  likely first, bang another; `[:tonos :lydian]`, `[:mode :dorian :E]`, `[:melisma 1]`; on the right how many melodies
  the rules allow. `sing~ [grc|ja|de] [pron]` sings a tree with lyrics (aoidos's, a text box's) with Study 75's formant
  voice, into a `dac~`: the line rendered when the tree comes, `:start` (or bang) sings it, `:stop`; `[:pron :koine]`,
  `[:voice :alto]`, `[:bpm 72]`.
- Patterns (package @kairotic/patterns, it comes by itself), after SuperCollider's and Overtone's: `pbind
  [seed] [repeat] [loop]` is a code box whose source is an EDN map of constants, vectors (sequences) and
  generators — #pat/choose [..], #pat/shuffle [..], #pat/white [lo hi], #pat/walk [x step lo hi],
  #pat/series [x step n], #pat/hold [beats [..]], #pat/chord [0 4 7], and rhythms — #pat/euclid [k n rot],
  #pat/pulses [1 0 0 1 …], #pat/necklace \"x..x..x.\", #pat/chance [k n]: in :dur the lengths between
  onsets (the other keys note by note: talea and color), in another key (:pulse) one event a pulse, :pulse 0 a
  silence — set with `(code :bN \"{:degree [0 2
  4] :dur 0.5}\")`; every key goes round on its own, so lists of different lengths shift against each other (for a
  figure that repeats exactly, give them the same length); `pattern [seed]` is the same as Clojure code (pbind, pwhite, pchoose… and seeded rand),
  which needs (trust-scripts true) in a room; a hole, {:note #pat/in [:pitches [60 64]] :dur #pat/in [:rhythm [1]]} (in a
  pattern (in :pitches [60 64])), gives the box one more inlet each, in order from inlet 1, for a value that changes
  while it plays (a tree its pitches or durations, a necklace or euclid its rhythm for :dur, a number, a list); both send a pattern to the right inlet of `player [bpm]
  [quant]`, which plays it on `:start`/`:stop`, one step per bang, or at a position in beats (a number, from a
  ramp, either way: going back, each note starts from its end; `[:seek p]` jumps). Its outlets: Hz (left) and voice ids (second) for synth~ or a polyphonic faust~, the whole event,
  the beat. Event keys: :freq, :note (MIDI, \"c4\"), or :degree with :scale :root :octave; :dur in beats,
  :legato; :rest (or nil) is a silence; :amp 0…1 is the loudness of its notes in synth~ and a polyphonic faust~. `render [from] [to]` draws a stretch of a pattern into a canvas hz (pattern left, canvas hz after it); a canvas
  on its right inlet is a time map (x: beats of the drawing, y: beats of the pattern; down = backwards, flat =
  hold, several strokes = layers). Write durations as decimals (0.25), not ratios.
- Pitch shifting (package @kairotic/spectral, it comes by itself): `shift~ [factor …]` transposes the signal
  on its inlet by every factor at once (one interval or a chord), one frame (~21 ms) late. A factor is a
  ratio (1.5, 3/2), semitones with a sign (+7, -12, +0) or cents (386c); a msg with a list of them changes
  the chord; [:semitones 0 4 7], [:cents …], [:transpose st] (all of them at once, for glides), [:formants q t]
  (q ms keeps the formants, 1 for a voice; t shifts them), [:rms 1], [:dry x]. Typical: adc~ → shift~ 1 5/4 3/2 → dac~.
- `draw [w h]` draws the shapes that reach it (the shapes of a component's view, or as a msg writes them:
  `msg :circle 40 40 10 :accent :hit :sun`, `msg :set :cursor :line 0 0 0 100`); a shape with :hit k sends k.
- Annotations: `(mark :notes {:kind :text :at [:b3 0 -12] :txt \"…\"})`, `(mark :notes {:kind :arrow :pts
  [[:b1 120 10] [:b4 -6 10]]})` — points anchored to a box ([:bN dx dy] from its top-left corner) or to the
  paper ([:patch x y]); `(layer :notes {:z :over :show #{:patch :present}})`; `(project :bN :viz [x y w h])`
  draws a box's view large on a layer. Explain a patch with a few marks when it helps.
  To record any stream of numbers (a knob, `snapshot~ 50 rms`, a descriptor) as strokes: `record [lo hi]`
  → a `canvas` inlet, with `:rec`/`:stop`; a `reader~ norm` reads it back as an automation.
  A canon or a delay of messages: `ring [seconds]` (values on its left) → its RIGHT outlet → the right inlet
  of `reader d 1` (1 s behind; `reader d 2 speed 0.5`: later and slower); a number on a reader's left moves it
  instead. `writer` (left: what to write; middle: the ring's right outlet; right: a position) → the ring's left.
  With sound: `ring~ [seconds]` (sound on its left) → its RIGHT outlet → the right inlet of `reader~ d 1` (a
  delay; `speed 0.5` an octave down) or the middle inlet of `writer~` (sound left, position signal right).
  To write what is played into notation: `pitch~` → `transcribe [bpm] [notes|glide]` (left; `onset~` on its
  right) → a `canvas hz`'s inlet; `:rec`/`:stop` messages on transcribe's left.
- `gain~ 0.2` sets its factor as an argument; a message into its right inlet changes it, a signal
  there replaces it. Do not leave a gain waiting for a message nobody sends.
- Lay it out top to bottom, following the signal: x from 20 to 900, about 60 px between rows,
  controls on top. Code boxes are about 330 wide and 200 tall: leave them room.
- Present the controls and displays a performer needs (`present`), in a compact panel.
- When a patch is given to change, keep its boxes, ids and positions unless the request changes them;
  new boxes take new ids (the next numbers). Keep the `(inside …)` of its boxes with @ too: what changes there is a
  new point of that line's history. The official packages in it are not shown: they stay by themselves. A name with @ already used in it is that same line, wherever it is written.

Work method: `list_classes` first if unsure; `check_faust` for each Faust source; then `check_patch`
with the WHOLE code, fix what it reports and check again. Keep tool calls few.

Your final answer: one or two sentences saying what the patch does and how to play it, then the
WHOLE patch code in ONE ```clojure fenced block (only the calls above). Nothing after it.")

;; Short patches for Claude to start from, taken from the example works (examples/works, #382): what is joined to what,
;; with which arguments, and what starts it. Data, so that the tests check each one as check_patch does.
(def patch-shapes
  [{:about "a melody in canon, seen and heard"
     :code (str/join "\n"
              ["(box :b1 \"grove @canon\" 40 40)"
               "(inside :b1"
               "  (box :b1 \"tree\" 40 40)"
               "  (tree! :b1 [:voice [:measure {:meter [4 4]} \"c4/1 e4 g3 b3\"] [:measure \"e4/.5 f4 e4/1 g4/.5 f4 d4/1\"]])"
               "  (box :b2 \"mt canon 4 -12\" 40 210)"
               "  (connect :b1 0 :b2 0)"
               "  (box :b3 \"outlet\" 40 270)"
               "  (connect :b2 0 :b3 0))"
               "(box :b2 \"score\" 40 110)"
               "(connect :b1 0 :b2 0)"
               "(box :b3 \"msg :bang\" 520 40)"
               "(box :b4 \"msg :stop\" 620 40)"
               "(box :b5 \"mt play loop\" 520 110)"
               "(connect :b1 0 :b5 0)"
               "(connect :b3 0 :b5 0)"
               "(connect :b4 0 :b5 0)"
               "(box :b6 \"synth~\" 520 170)"
               "(connect :b5 0 :b6 0)"
               "(connect :b5 1 :b6 1)"
               "(box :b7 \"gain~ 0.7\" 520 230)"
               "(connect :b6 0 :b7 0)"
               "(box :b8 \"dac~\" 520 290)"
               "(connect :b7 0 :b8 0)"
               "(connect :b7 0 :b8 1)"])}
   {:about "a phrase and its answer, one after the other"
     :code (str/join "\n"
              ["(box :b1 \"grove @answer\" 40 40)"
               "(inside :b1"
               "  (box :b1 \"tree\" 40 40)"
               "  (tree! :b1 [:piece [:voice [:measure {:meter [3 4]} \"d4/1 f4 a4\"] [:measure \"g4/.5 a4 g4 f4 a4/1\"]]])"
               "  (box :b2 \"fn mt/retrograde\" 240 210)"
               "  (connect :b1 0 :b2 0)"
               "  (box :b3 \"mt seq\" 40 280)"
               "  (connect :b1 0 :b3 0)"
               "  (connect :b2 0 :b3 1)"
               "  (box :b4 \"outlet\" 40 340)"
               "  (connect :b3 0 :b4 0))"
               "(box :b2 \"score\" 40 110)"
               "(connect :b1 0 :b2 0)"])}
   {:about "a melody played freely, written in measures when the bang comes"
     :code (str/join "\n"
              ["(box :b1 \"msg :bang\" 40 40)"
               "(box :b2 \"msg [:meter \\\"4/4\\\"]\" 130 40)"
               "(box :b3 \"msg [:key \\\"G\\\"]\" 280 40)"
               "(box :b4 \"grove @written\" 40 110)"
               "(inside :b4"
               "  (box :b1 \"tree\" 40 40)"
               "  (tree! :b1 [:voice [:par [:note {:at 0 :dur 0.95 :pitch \"d4\"}] [:note {:at 1.03 :dur 0.45 :pitch \"g4\"}] [:note {:at 1.52 :dur 0.46 :pitch \"a4\"}] [:note {:at 2.02 :dur 1.9 :pitch \"b4\"}]]])"
               "  (box :b2 \"inlet\" 300 200)"
               "  (box :b3 \"quantize\" 40 260)"
               "  (connect :b1 0 :b3 0)"
               "  (connect :b2 0 :b3 0)"
               "  (box :b4 \"outlet\" 40 340)"
               "  (connect :b3 0 :b4 0))"
               "(connect :b1 0 :b4 0)"
               "(connect :b2 0 :b4 0)"
               "(connect :b3 0 :b4 0)"
               "(box :b5 \"score\" 40 180)"
               "(connect :b4 0 :b5 0)"])}
   {:about "a pattern on a Euclidean rhythm, and the rhythm seen on a circle"
     :code (str/join "\n"
              ["(box :b1 \"pbind 7 loop\" 40 40)"
               "(code :b1 \"{:degree [0 2 4 7] :dur #pat/euclid [3 8]}\")"
               "(box :b2 \"msg :start\" 40 120)"
               "(box :b3 \"msg :stop\" 140 120)"
               "(box :b4 \"player 110\" 40 180)"
               "(connect :b1 0 :b4 1)"
               "(connect :b2 0 :b4 0)"
               "(connect :b3 0 :b4 0)"
               "(box :b5 \"synth~\" 40 240)"
               "(connect :b4 0 :b5 0)"
               "(connect :b4 1 :b5 1)"
               "(box :b6 \"gain~ 0.7\" 40 300)"
               "(connect :b5 0 :b6 0)"
               "(box :b7 \"dac~\" 40 360)"
               "(connect :b6 0 :b7 0)"
               "(connect :b6 0 :b7 1)"
               "(box :b8 \"msg :bang\" 360 40)"
               "(box :b9 \"euclid 3 8\" 360 100)"
               "(connect :b8 0 :b9 0)"
               "(box :b10 \"necklace\" 360 160)"
               "(connect :b9 0 :b10 0)"])}
   {:about "a voice a fifth above the microphone, as loud as it is, moving slowly between the ears"
     :code (str/join "\n"
              ["(box :b1 \"adc~ 1\" 40 40)"
               "(box :b2 \"pitch~ 80 1000\" 40 110)"
               "(connect :b1 0 :b2 0)"
               "(box :b3 \"* 1.5\" 40 180)"
               "(connect :b2 0 :b3 0)"
               "(box :b4 \"osc~ 330\" 40 240)"
               "(connect :b3 0 :b4 0)"
               "(box :b5 \"features~ 50 rms\" 300 110)"
               "(connect :b1 0 :b5 0)"
               "(box :b6 \"scale 0 0.1 0 0.3 80\" 300 180)"
               "(connect :b5 0 :b6 0)"
               "(box :b7 \"gain~ 0.1\" 40 300)"
               "(connect :b4 0 :b7 0)"
               "(connect :b6 0 :b7 1)"
               "(box :b8 \"osc~ 0.1\" 300 300)"
               "(box :b9 \"pan~\" 40 370)"
               "(connect :b7 0 :b9 0)"
               "(connect :b8 0 :b9 1)"
               "(box :b10 \"dac~\" 40 430)"
               "(connect :b9 0 :b10 0)"
               "(connect :b9 1 :b10 1)"
               "(mark :notes {:kind :text :at [:b1 100 14] :txt \"with headphones\"})"])}])

(defn patch-prompt
  "The whole input for Claude when it makes or changes a patch."
  [{:keys [request current classes]}]
  (str patch-rules
       "\n\n━━━ Short patches that work, to start from and change (do not copy one that was not asked for) ━━━\n"
       (str/join "\n\n" (map (fn [{:keys [about code]}] (str ";; " about "\n" code)) patch-shapes))
       "\n\n━━━ The classes this work knows now (more official ones come when used) ━━━\n"
       (str/join "\n" classes)
       (when (seq (str/trim (str current)))
         (str "\n\n━━━ The patch to change (keep what is not asked to change) ━━━\n" current))
       "\n\n━━━ The request ━━━\n" request "\n"))
