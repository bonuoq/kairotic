;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · components
;; Every box class is a component: a map of data and functions, registered by name.
;; The patch, the engine and the projection to code only consult this registry, so adding
;; a class (from the core, from a library or written by whoever uses the system) touches nothing else.
;;
;; {:class    "ramp"                        the first word of the box text
;;  :doc      "…"  :usage "ramp from to seconds [loop]"
;;  :license  "MPL-2.0"                     SPDX id
;;  :args     [[:min 0] [:max 1] [:initial :min] [:log false] [:name nil]]
;;                                           declared arguments, in order. The kind of the default decides how
;;                                           the words of the box text fill them: a number (or the key of an
;;                                           earlier argument) takes the next number; true/false is a flag that is
;;                                           on when its own name is written ("log"); anything else (nil, a
;;                                           string) takes the next free word, as a keyword. With :args, the m
;;                                           of :receive, :derive, :draw and :gesture gets :args as that map
;;                                           (without it, :args is the raw vector of words and numbers).
;;  :io       [2 1] | (fn [box] [inlets outlets])     box = {:text :args :data}
;;  :inlet-names (fn [box] [names…])         the names of its inlets from 1 on, when its source gives them: the wires
;;                                           follow them when the source changes
;;  :dynamic-io true                         its ports depend on something computed (lines are not pruned)
;;  :retext   (fn [{:keys [state args was at]}] state-or-result)   the box's text changes (a number dragged, (text! …)) while
;;                                           it sounds: what it holds, fitted to the new arguments; without it,
;;                                           a new text forgets the state (a ramp on its way would stop). was:
;;                                           the arguments before. It may answer as :receive does, {:state :show
;;                                           :out}, to show it anew or send it again (euclid)
;;  :receive  (fn [m] result)                messages; pure. m = {:id :state :args :text :inlet :value :at :data
;;                                           :hand :buffer :buffer-id} (:hand: a person gave it to this very box, by a press
;;                                           or from the REPL, and no line brought it)
;;                                           result = {:state :out [[o v]] :later [[at i v]] :effects [[k x]] :show v}
;;                                           The same value again must change nothing that is going on: data
;;                                           boxes send what they hold again after ■, when a line or a box
;;                                           before it is new, or in a room. A player does not start over, a
;;                                           learner does not learn it twice (compare with what :state keeps).
;;                                           What its audio node finds in the sound (api/report!) arrives here
;;                                           too, with :inlet :audio: a level, a block of samples, an error.
;;                                           What one of its :tasks found arrives with :inlet :task:
;;                                           {:task k :arg x :value v} or {:task k :arg x :error "…"}.
;;  :tasks    {k (fn [x box] promise)}      what the box asks of the world (the network, a file…), outside
;;                                           its pure logic: :receive returns the effect [k x], the engine
;;                                           runs the task, with or without ▶, and its outcome comes back on
;;                                           inlet :task. box = {:text :args :data :id :state}. The effect
;;                                           [:keep d] then writes d as the data of the box (its :model :load
;;                                           reads it), as a gesture: in the history, the same for everyone;
;;                                           [:keep d :hand], what a person pressed in it, however fast (cac).
;;  :on-data  true                          its data changed (⌘Z, a moment of the history, someone else in the room, its
;;                                           own [:keep d] too): the new ones arrive on inlet :data
;;  :audio    {:create  (fn [ac box env] node)     box = {:text :args (raw) :data :id :state}, env = {:master …}
;;                                                 node = {:inlets [[AudioNode i]] :outlets [[AudioNode o]] …}
;;                                                 (an inlet can be an AudioParam: a signal is added to it)
;;             :effects {k (fn [node x at])}
;;             :key     (fn [box] x)        if it changes, the node is rebuilt
;;             :update  (fn [node box at])  with it, a new text does not rebuild the node: it gets the
;;                                          new box (:text :args …) instead (and its state is forgotten)
;;             :wired   (fn [node inlets])  after wiring: the set of inlets that receive a signal
;;             :feed    (fn [node data])    the buffer at its right inlet, whenever it changes (:reads-buffer)
;;             :dispose (fn [node])}
;;  :sends    (fn [box] value)              a data box: the page sends this value out of its outlet 0 whenever
;;                                           the text or data of the box changes (and again toward a new line or
;;                                           a box after it that changed), as a tree box sends its tree. box =
;;                                           {:id :text :args :data :state}; nil while the value is not ready yet
;;  :model    {:empty x :step (fn [d ev]) :load (fn [x]) :code (fn [id d] lines)}   box data with its own history
;;            With :source (fn [d] text), :read (fn [d text] d2) and :diff (fn [d d2] events) its data can
;;            also be read and edited as text, in the code window (discussion #30): read throws on bad
;;            text, and what diff returns is applied as one [:batch events] of the history.
;;  :display  :text | :canvas | :score | :code | :number | :msg | :bang     how the patch shows built-in boxes
;;  :views    [:code :score]                 the displays a box of this class can switch between, the first
;;                                           one its default: each box keeps its choice, (view :bN :score),
;;                                           and its data stays the same (discussion #30)
;;  :view-as  {:roll :canvas}               a view drawn as another display (a tree's roll is drawn as a canvas)
;;  :view-aliases {:canvas :roll}           older names of its views, still read (in works and in (view …))
;;  :language "edn"                          with a :display that is not :code: its [:data :source] is still
;;                                           its text, opened in the code window from { } (a tree box)
;;  :size     [width height] | (fn [box] [w h])  a box with its own view (drawing and gestures), handle not counted
;;  :view     shapes                        a shapes template (kairotic.shapes) whose values can be holes,
;;                                           keywords starting with $ (:$angle). Plain data: preferred over :draw
;;  :derive   (fn [m] {key value})          pure; the values for the holes of :view. Same m as :draw.
;;                                           Holes can also name an argument (:$min) or :shown, :w, :h
;;  :draw     (fn [m] shapes)               escape hatch; pure; m = {:shown :state :args :text :data :w :h};
;;                                           :shown is the last thing the box returned as :show
;;  :gesture  (fn [m] value)                dragging over the box; m = the one of :draw plus {:start :x :y :dx :dy :fine :hit}
;;                                           (:start = what was shown on press; x, y local; dx, dy since the press;
;;                                           :fine with ⇧; :hit = the :hit of the shape pressed, kairotic.shapes). The value reaches inlet 0 of the box itself while
;;                                           dragging. On release it is called once more with :up true, and
;;                                           what it returns stays in the history as (send :bN value) (a
;;                                           :gesture that ignores :up repeats its last value: knob, sliders)
;;  :on-press true                          with :gesture: it is called once, on press, and what it returns is sent
;;                                           there and then, as a msg box does (a button).
;;                                           Without a :gesture, a press sends a bang (quantize, sample). A box with
;;                                           neither is only looked at: it has no grip, and is dragged from anywhere.
;;                                           While what it showed last is new, the part with that :hit flashes
;;  :persist  (fn [value] {arg value})      with :args: what a gesture leaves in the box text. On release, instead of
;;                                           (send! :bN value) the patch writes (text! :bN "class …") with these
;;                                           arguments, so the change stays in the work
;;  :parse    (fn [text] args)             instead of :args: reads the arguments from the whole box text (the
;;                                           functions of clojure.core as boxes read theirs as EDN)
;;  :language "faust"                       for code boxes
;;  :template "…"                           initial source of a code box
;;  :params   …                             parameters
;;  :reads-buffer true                      receives in m the canvas connected to its right inlet
;;  :patch    {:boxes … :lines …}          an abstraction: the class is a patch. Its inlet/inlet~ and
;;                                           outlet/outlet~ boxes, ordered left to right, are its ports, and
;;                                           $1 $2 … in the texts of its boxes take the words of the box text.
;;                                           The engine expands it in place (kairotic.engine/flatten-patch)
;;  :origin   :core | :work | :user
;;  :from     :bN}                          the box that defines a work class

(ns kairotic.components
  (:require [clojure.string :as str]
            [clojure.edn :as edn]
            [kairotic.score :as sc]
            [kairotic.canvas :as cv]
            [kairotic.span :as span]
            [kairotic.shapes :as shp]))

(defonce registry (atom {}))
;; how a musical tree becomes a buffer of strokes (set by kairotic.mtboxes; kairotic.mt is not required here)
(defonce tree-buffer (atom nil))
;; how an audio node gives its own box something found in the sound: (fn [id value at]) (set by
;; kairotic.engine, which is loaded after this; components reach it through kairotic.api/report!)
(defonce audio-report (atom nil))
;; how an audio node asks the page for an effect of its box ([:sample …]): (fn [id effect]) (kairotic.engine)
(defonce audio-effect (atom nil))
;; what runs after the audio nodes are fitted and fed, every tick (kairotic.ringaudio folds faust~ loops there)
(defonce after-feed (atom nil))

(declare patch-io)

(defn define!
  "Registers (or replaces) a component. Returns its name. An abstraction (:patch) gets its ports
   from its inlet and outlet boxes."
  [klass-name d]
  (let [d (if (map? (:patch d))
            (assoc d :io (fn [_] (patch-io (:patch d))) :dynamic-io true :abstraction true)
            d)]
    (swap! registry assoc klass-name (merge {:display :text :origin :core :io [1 1]} d {:class klass-name})))
  klass-name)

;; classes that are not registered but can be made when a box asks for them (kairotic.corefns: the
;; functions of clojure.core): each is (fn [class-name] definition-or-nil). A registered class comes first.
(defonce fallbacks (atom []))

(defn lookup [klass-name]
  (or (get @registry klass-name)
      (some (fn [f] (f klass-name)) @fallbacks)))

;; ───────── text of a box ─────────

;; A box can start with flags written as Clojure metadata, before its class: ^:hot vector % 0 0
;; (the hot mode of Clojure boxes). They are not part of the class nor of its arguments.
(def ^:private meta-re #"^(?:\^:[^\s\^]+\s+)+")

(defn meta-flags
  "The flags written before the class (^:hot → #{:hot})."
  [text]
  (let [m (re-find meta-re (str/trim (str text)))]
    (if m (set (map (fn [[_ k]] (keyword k)) (re-seq #"\^:([^\s\^]+)" m))) #{})))

(defn strip-meta "The text without the flags written before the class." [text]
  (str/replace (str/trim (str text)) meta-re ""))

(defn- form-end
  "Where the bracketed form at the start of s ends (its length), strings and escapes skipped; the
   whole length when it never closes."
  [s]
  (loop [i 0 depth 0 in-str false]
    (if (>= i (count s))
      (count s)
      (let [c (.charAt s i)]
        (cond
          in-str (cond (= c "\\") (recur (+ i 2) depth true)
                       (= c "\"") (recur (inc i) depth false)
                       :else (recur (inc i) depth true))
          (= c "\"") (recur (inc i) depth true)
          (#{"{" "[" "("} c) (recur (inc i) (inc depth) false)
          (#{"}" "]" ")"} c) (if (= depth 1) (inc i) (recur (inc i) (dec depth) false))
          :else (recur (inc i) depth false))))))

(defn klass
  "The class of a box: its first word, after any ^:flags. A map or a set written first ({60 :c 64 :e},
   #{60 64 67}) is the class as a whole, as a function in Clojure."
  [text]
  (let [t (strip-meta text)]
    (if (re-find #"^#?\{" t)
      (subs t 0 (form-end t))
      (first (str/split t #"\s+")))))

;; ───────── a box that uses a line: patch @name, lab~ @name, grove @name (discussion #117) ─────────
;; A class whose definition has :line can be written with @name after it: the box then uses the line called name
;; (a sub-patch whose content and history are that line's), and the page treats it as a `patch @name` in everything
;; but its text. :line says how such a line begins: {:template patch :holds id} — the patch a new line starts with (or a function of the box that gives it),
;; and the box inside it that takes what the box held before (nil: the box's content is the line's patch itself).

(defn at-ref
  "The name of the line a box written `class @name` uses, when its class can use one (:line), or nil."
  [text]
  (let [[k r] (str/split (strip-meta text) #"\s+")]
    (when (and r (str/starts-with? r "@") (> (count r) 1) (:line (lookup k))) (subs r 1))))

(defn box-class
  "The class a box behaves as: \"patch\" for a box that uses a line (grove @name is a patch @name in all but its
   text), its class otherwise."
  [text]
  (if (at-ref text) "patch" (klass text)))

(defn token [s]
  (if (re-matches #"-?(\d+\.?\d*|\.\d+)(e-?\d+)?" s) (js/parseFloat s) (keyword s)))

(defn args-of [text]
  (let [t (strip-meta text)]
    (mapv token (remove str/blank? (str/split (str/trim (subs t (count (klass t)))) #"\s+")))))

(defn hz-text?
  "A canvas written `canvas hz`: its axes are time (beats from 0) and frequency (Hz, on a log scale), so it takes
   notes, tunings and bar grids, and can be quantized into a tree (#650; it was the freqt box)."
  [text]
  (and (= "canvas" (klass text)) (boolean (some #{:hz} (args-of text)))))

(defn box-info [b] {:text (:text b) :args (args-of (:text b)) :data (:data b)})

(defn io
  "Inlets and outlets of a box (a map with :text and, if it has it, :data)."
  [b]
  (let [d (lookup (box-class (:text b))) x (:io d)]
    (cond (fn? x) (x (box-info b)) (vector? x) x :else [1 1])))

(defn dynamic?
  "Ports that must not be pruned: computed ones (a compilation) and those of classes defined by the
   work itself or that do not exist yet, because they depend on when their definition is evaluated."
  [b]
  (let [d (lookup (box-class (:text b)))]
    (boolean (or (nil? d) (:dynamic-io d) (= :work (:origin d))))))

(defn model-of
  "The data model of a box: its class's :model, or the one its :model-for gives for this box (a canvas hz is a
   canvas whose axes are time and Hz)."
  [b]
  (let [d (lookup (box-class (:text b)))]
    (if-let [f (:model-for d)] (f b) (:model d))))

;; classes that became a view of another one: a box written with the old name is read as the new
;; class, in that view. (A score box was a freqt shown as a score, discussion #30; since #650 score is a class of
;; its own, the camera that shows a tree, and nothing is renamed.)
(def renamed {})

(defn upgrade-box
  "A box of a renamed class, as its new class in the matching view (its arguments kept); others unchanged."
  [b]
  (let [t (str/trim (str (:text b))) k (klass t)]
    (if-let [[nk v] (get renamed k)]
      (let [b (assoc b :text (str nk (subs t (count k))))]
        ;; the view it showed: its old default becomes v; another view it could show stays, if the new
        ;; class has it and it is not that class's default
        (if (or (nil? (:view b)) (= (:view b) v))
          (assoc b :view v)
          (let [vs (:views (lookup nk))]
            (if (and (some #{(:view b)} vs) (not= (:view b) (first vs))) b (dissoc b :view)))))
      b)))

(defn views-of "The displays a box can switch between (none, or one, if its class has no :views)." [b]
  (:views (lookup (box-class (:text b)))))

(defn view-name
  "A view as its class names it now: an older name ((:view-aliases of the class) becomes the current one."
  [b v] (get (:view-aliases (lookup (box-class (:text b)))) v v))

(defn shown-as
  "The view a box is shown in: the view it chose, if its class offers it (by its current name or an older
   one), or the :display of its class."
  [b]
  (let [d (lookup (box-class (:text b))) v (view-name b (:view b))]
    (if (and (keyword? v) (some #{v} (:views d))) v (or (:display d) :text))))

(defn drawn-as
  "How a box is drawn: the display of the view it is shown in (a tree's :roll is drawn as a :canvas)."
  [b]
  (let [v (shown-as b)] (get (:view-as (lookup (box-class (:text b)))) v v)))

(defn source-of
  "The data of a box as text, to edit (a code box's source, or what its model's :source writes), or nil."
  [b]
  (let [m (model-of b)]
    (cond (fn? (:source m)) ((:source m) (or (:data b) (:empty m)))
          (let [d (lookup (box-class (:text b)))] (or (= :code (:display d)) (string? (:language d))))
          (str (get-in b [:data :source]))
          :else nil)))

(defn own-view?
  "Does the box have its own view (a :draw or a :view)?"
  [b]
  (let [d (lookup (box-class (:text b)))]
    (boolean (or (fn? (:draw d)) (some? (:view d))))))

(defn size-of
  "Size of a box's own view, bounded to something reasonable."
  [b]
  (let [s (:size (lookup (box-class (:text b))))
        s (if (fn? s) (try (s (box-info b)) (catch :default _ nil)) s)]
    (if (and (sequential? s) (= 2 (count s)) (every? number? s))
      [(max 24 (min 480 (first s))) (max 16 (min 480 (second s)))]
      [64 64])))

;; ───────── patches inside patches ─────────
;; A sub-patch (an embedded `patch` box, or an instance of an abstraction) talks to the outside
;; through its inlet/outlet boxes: message ones (inlet, outlet) and audio ones (inlet~, outlet~)
;; share the numbering, ordered by their position from left to right, as in Max.

(def inlet-classes #{"inlet" "inlet~"})
(def outlet-classes #{"outlet" "outlet~"})

(defn patch-ports
  "The ids of a patch's inlet and outlet boxes, in port order: {:inlets [...] :outlets [...]}."
  [p]
  (let [of (fn [classes]
             (->> (:boxes p)
                  (filter (fn [[_ b]] (contains? classes (klass (:text b)))))
                  (sort-by (fn [[id b]] [(or (:x b) 0) (or (:y b) 0) (name id)]))
                  (mapv first)))]
    {:inlets (of inlet-classes) :outlets (of outlet-classes)}))

(defn patch-io [p] (let [{:keys [inlets outlets]} (patch-ports p)] [(count inlets) (count outlets)]))


(defn subpatch?
  "Is the box a sub-patch (embedded, an abstraction, or an agent: its content, issue #269)?"
  [b]
  (let [k (box-class (:text b))]
    (or (= k "patch") (= k "agent") (map? (:patch (lookup k))))))

;; ───────── utilities for writing components ─────────

(defn parse-args
  "Fills a declared :args spec from the raw words and numbers of a box text (see the header)."
  [spec raw]
  (let [words (filter keyword? raw)
        flag-names (set (keep (fn [[k d]] (when (boolean? d) (name k))) spec))
        written (set (map name words))]
    (loop [[[k d :as item] & more] spec
           nums (filter number? raw)
           free (remove (fn [w] (flag-names (name w))) words)
           acc {}]
      (if-not item
        acc
        (cond
          (boolean? d) (recur more nums free (assoc acc k (if (contains? written (name k)) true d)))
          (or (number? d) (and (keyword? d) (contains? acc d)))
          (recur more (rest nums) free (assoc acc k (cond (seq nums) (first nums) (keyword? d) (get acc d) :else d)))
          :else (recur more nums (rest free) (assoc acc k (if (seq free) (first free) d))))))))

(defn num-text [x] (if (== x (js/Math.round x)) (str (js/Math.round x)) (str (/ (js/Math.round (* x 10000)) 10000))))

(defn args-text
  "The text of a box of class k whose arguments are `vals` (a map), written in the order of the :args
   spec of d: the numbers (those still at their default at the end are left out), then flags and words."
  [d k vals]
  (let [spec (:args d)
        dflt (fn [x] (if (keyword? x) (get vals x) x))
        nums (for [[a v] spec :when (or (number? v) (and (keyword? v) (not (boolean? v))))]
               [(get vals a (dflt v)) (dflt v)])
        nums (reverse (drop-while (fn [[v d0]] (= v d0)) (reverse nums)))
        flags (for [[a v] spec :when (and (boolean? v) (get vals a))] (name a))
        words (for [[a v] spec :when (not (or (number? v) (keyword? v) (boolean? v)))
                    :let [w (get vals a)] :when w] (if (keyword? w) (name w) (str w)))]
    (str/join " " (concat [k] (map (comp num-text first) nums) flags words))))

(defn args-for
  "The :args a component receives: the parsed map if it declares :args, else the raw vector."
  [d text]
  (let [raw (args-of text) spec (:args d)]
    (cond
      (fn? (:parse d)) ((:parse d) text)
      (and (sequential? spec) (every? (fn [x] (and (vector? x) (keyword? (first x)))) spec)) (parse-args spec raw)
      :else raw)))

(defn clamp
  "x between a and b (in either order)."
  [x a b] (max (min a b) (min (max a b) x)))

(defn nice
  "A value rounded to a sensible precision for display and sending."
  [v]
  (let [a (js/Math.abs v)
        e (cond (>= a 100) 1 (>= a 10) 10 (>= a 1) 100 :else 1000)]
    (/ (js/Math.round (* v e)) e)))

(defn to-unit
  "Where v lies between lo and hi, as 0…1 (logarithmically if log? and both are positive)."
  [v lo hi log?]
  (let [u (cond (= lo hi) 0
                (and log? (pos? lo) (pos? hi) (pos? v)) (/ (js/Math.log (/ v lo)) (js/Math.log (/ hi lo)))
                :else (/ (- v lo) (- hi lo)))]
    (if (js/isFinite u) (clamp u 0 1) 0)))

(defn from-unit
  "The value at u (0…1) between lo and hi, rounded with `nice`."
  [u lo hi log?]
  (let [u (clamp u 0 1)]
    (nice (if (and log? (pos? lo) (pos? hi)) (* lo (js/Math.pow (/ hi lo) u)) (+ lo (* u (- hi lo)))))))

(defn num-of [v] (cond (number? v) v (and (sequential? v) (number? (first v))) (first v) :else nil))
(defn map-num [f v] (cond (number? v) (f v) (sequential? v) (mapv (fn [x] (if (number? x) (f x) x)) v) :else v))
(defn r6 [x] (/ (js/Math.round (* x 1e6)) 1e6))
(defn tick? [v g] (and (vector? v) (= :tick (first v)) (or (nil? g) (= g (second v)))))
(def grain 0.01)

;; ───────── core: messages ─────────

(defn arit
  "+ - * / and the others. The state is the argument (a number), or {:b argument :l list} once a list
   has come on the left: a list is material, so a new argument on the right makes it again at once; after
   a loose number the right inlet only stores (docs/conventions.md, #650)."
  [op]
  (fn [{:keys [state args inlet value]}]
    (let [b (cond (map? state) (:b state) (some? state) state :else (or (num-of (first args)) 0))
          l (when (map? state) (:l state))
          go (fn [b v] (map-num (fn [x] (op x b)) v))]
      (cond (= inlet 1) (let [b2 (or (num-of value) b)]
                          (if l {:state {:b b2 :l l} :out [[0 (go b2 l)]]} {:state b2}))
            (sequential? value) {:state {:b b :l value} :out [[0 (go b value)]]}
            (number? value) {:state b :out [[0 (go b value)]]}
            :else {:state (if l {:b b :l l} b)}))))

(defn ramp [{:keys [state args inlet value at]}]
  (let [[a b s lp] args
        st (or state {:gen 0 :a (or (num-of a) 0) :b (or (num-of b) 1) :s (max 0.01 (or (num-of s) 1))
                      :loop (= lp :loop) :on false})
        start (fn [st a b s]
                (let [g (inc (:gen st))]
                  {:state (assoc st :gen g :a a :b b :s s :t0 at :on true)
                   :out [[0 a]] :show a :later [[(+ at grain) 0 [:tick g]]]}))]
    (cond
      (tick? value nil)
      (if (and (:on st) (tick? value (:gen st)))
        (let [u (/ (- at (:t0 st)) (:s st))]
          (cond
            (and (>= u 1) (:loop st)) (start st (:a st) (:b st) (:s st))
            (>= u 1) {:state (assoc st :on false) :out [[0 (:b st)]] :show (:b st)}
            :else (let [v (r6 (+ (:a st) (* u (- (:b st) (:a st)))))]
                    {:state st :out [[0 v]] :show v :later [[(+ at grain) 0 [:tick (:gen st)]]]})))
        {:state st})
      (= inlet 1) {:state (assoc st :loop (boolean (and (num-of value) (not (zero? (num-of value))))))}
      (#{:bang :start} value) (start st (:a st) (:b st) (:s st))
      (= value :stop) {:state (assoc st :on false :gen (inc (:gen st)))}
      (and (sequential? value) (= 3 (count value)) (every? number? value))
      (let [[a b s] value] (start st a b (max 0.01 s)))
      (number? value) {:state (assoc st :on false :gen (inc (:gen st))) :out [[0 value]] :show value}
      :else {:state st})))

;; a new text while it moves: the ramp goes on from where it is, at its new length (and toward its new ends)
(defn ramp-retext [{:keys [state args at]}]
  (let [[a b s lp] args st state
        s2 (max 0.01 (or (num-of s) (:s st)))
        st2 (assoc st :a (or (num-of a) (:a st)) :b (or (num-of b) (:b st)) :s s2 :loop (= lp :loop))]
    (if (and (:on st) (:t0 st))
      (let [u (/ (- at (:t0 st)) (:s st))] (assoc st2 :t0 (- at (* u s2))))
      st2)))

(defn metro [{:keys [state args inlet value at]}]
  (let [st (or state {:on false :ms (max 5 (or (num-of (first args)) 500)) :gen 0})
        next-tick (fn [st] [[(+ at (/ (:ms st) 1000)) 0 [:tick (:gen st)]]])]
    (cond
      (tick? value nil) (if (and (:on st) (tick? value (:gen st)))
                          {:state st :out [[0 :bang]] :show :bang :later (next-tick st)}
                          {:state st})
      (= inlet 1) {:state (assoc st :ms (max 5 (or (num-of value) (:ms st))))}
      (or (= value 0) (= value :stop)) {:state (assoc st :on false :gen (inc (:gen st)))}
      (or (= value :bang) (number? value) (= value :start))
      (let [st (assoc st :on true :gen (inc (:gen st)))]
        {:state st :out [[0 :bang]] :show :bang :later (next-tick st)})
      :else {:state st})))

(defn counter [{:keys [state args inlet value]}]
  (let [[step mx mn] args
        step (or (num-of step) 1) mn (or (num-of mn) 0) mx (num-of mx)
        v (if (some? state) state mn)]
    (cond
      (= inlet 1) {:state (or (num-of value) v)}
      (= value :reset) {:state mn}
      (or (= value :bang) (number? value))
      (let [nv (r6 (+ v step)) nv (if (and mx (>= nv mx)) mn nv)]
        {:state nv :out [[0 v]] :show v})
      :else {:state v})))

(defn number-box [{:keys [state args value]}]
  (let [init (if (map? args) (:initial args) (num-of (first args)))
        cur (if (some? state) state (or (num-of init) 0))]
    (cond (= value :bang) {:state cur :out [[0 cur]] :show cur}
          (num-of value) (let [v (num-of value)] {:state v :out [[0 v]] :show v})
          :else {:state cur})))

;; ───── a reader on a ring (kairotic.span): two ways, as a head of Study 47 ─────
;; · it follows: d behind the ring's head, then its speed (msg :d 1, msg :speed 0.5, or reader d 1 [speed 0.5]),
;;   moving on its own: every tick it looks a tick ahead and sends what it will cross, each at the instant it meets
;;   it (so a d shorter than a tick may miss what is written meanwhile); it starts when the ring's time does
;;   (:start on its buffer wire) or when it gets a d; :stop stops it
;; · it is moved: a number on the left is a position of the ring (seconds, or 0…1 with norm), from any source; it
;;   sends what it crosses since the last one, either way; a move larger than its jump is a seek
;; What it sends: each value as it was written, on the left.

(def ring-tick 0.05)

(defn- word-num [args k] (let [x (second (drop-while #(not= k %) args))] (when (number? x) x)))

(defn reader-on-ring [{:keys [inlet value buffer state args at]}]
  (let [r buffer st (or state {})
        speed0 (or (word-num args :speed) 1)
        jump (or (:jump st) (word-num args :jump) 0.5)
        drift (fn [st T] (+ (or (:drift0 st) 0) (* (- 1 (:speed st)) (- T (:since st)))))
        follow (fn [st d]
                 (let [g (inc (:gen st 0))]
                   {:state (assoc st :mode :follow :d d :speed (or (:speed st) speed0) :drift0 0 :since at :gen g)
                    :later [[at 0 [:tick g]]]}))
        cmd (fn [k] (when (and (vector? value) (= k (first value)) (number? (second value))) (second value)))]
    (cond
      ;; the ring's time starts: a reader given a d begins to follow
      (= inlet 1)
      (let [d (or (:d st) (word-num args :d))]
        (if (and (= value :start) d (not= :pos (:mode st))) (follow st d) {}))
      (cmd :d) (follow st (cmd :d))
      (cmd :speed)
      (let [s (cmd :speed)]
        {:state (if (= :follow (:mode st)) (assoc st :drift0 (drift st at) :since at :speed s) (assoc st :speed s))})
      (cmd :jump) {:state (assoc st :jump (cmd :jump))}
      (= value :stop) {:state (-> st (dissoc :mode) (update :gen (fnil inc 0)))}
      ;; what it meets, at the instant it meets it
      (and (vector? value) (= :reader/at (first value))) {:out [[0 (second value)]]}
      (tick? value nil)
      (if (and (= :follow (:mode st)) (= (second value) (:gen st)))
        (let [now-p (span/follow-at r st at)
              next-tick [(+ at ring-tick) 0 [:tick (:gen st)]]]
          (if (nil? now-p)
            {:state (dissoc st :p) :later [next-tick]}            ; the ring has not started (or was cleared)
            (let [end-p (span/follow-at r st (+ at ring-tick))
                  from (let [p (:p st)] (if (or (nil? p) (> (js/Math.abs (- now-p p)) jump)) now-p p))]
              {:state (assoc st :p end-p) :show {:ring true :p (span/wrap r now-p)}
               :later (conj (mapv (fn [[x e]] [(span/when-met now-p at (:speed st) x) 0 [:reader/at (:v e)]])
                                  (span/crossings r at from end-p))
                            next-tick)})))
        {})
      (num-of value)
      (let [u (num-of value) l (:dur r)
            q (if (some #{:norm} args) (* u l) u)
            prev (when (= :pos (:mode st)) (:p st))
            p (if prev (+ prev (span/shortest l (span/wrap r prev) q)) q)
            seek (or (nil? prev) (> (js/Math.abs (- p prev)) jump))]
        {:state (-> st (assoc :mode :pos :p p) (update :gen (fnil inc 0)))
         :show {:ring true :p (span/wrap r p)}
         :out (if seek [] (mapv (fn [[_ e]] [0 (:v e)]) (span/crossings r at prev p)))})
      :else {})))

(defn reader [{:keys [inlet value buffer buffer-id args] :as m}]
  (cond
    (span/ring? buffer) (reader-on-ring m)
    ;; reader path [stroke]: a position from 0 to 1 along a stroke, in the order it was drawn → [x y]
    (and (zero? inlet) (num-of value) (some #{:path} args))
    (let [sid (first (remove #{:path :norm :d :speed :jump} (filter keyword? args)))
          u (clamp (num-of value) 0 1)
          pts (when buffer (cv/stroke-for buffer sid))
          pt (when pts (cv/point-along buffer pts u))]
      (if pt
        {:out [[0 pt]] :show {:t u :from buffer-id :axis :path :pt pt}}
        {}))
    (and (zero? inlet) (num-of value))
    (let [axis (if (some #{:y} args) :y :x)
          ;; with norm, 0…1 covers the axis (as a reader~ reads it): its range, along a log axis too
          t (if (and buffer (some #{:norm} args))
              (let [[lo hi log] (if (= axis :y) (cv/y-range buffer) (cv/x-range buffer)) u (num-of value)]
                (if (and log (pos? lo) (pos? hi)) (* lo (js/Math.pow (/ hi lo) u)) (+ lo (* u (- hi lo)))))
              (num-of value))
          r (if buffer (cv/read-along buffer axis t) [])]
      ;; as in Max, first the right outlet (ids) and then the left one (values)
      {:out [[1 (mapv first r)] [0 (mapv second r)]] :show {:t t :from buffer-id :n (count r) :axis axis}})
    :else
    {}))

;; ───── what a canvas takes on its left inlet (issue #26) ─────
;; · a number: comes out on the left and moves the cursor (as a click does)
;; · a musical tree ([:voice …]): shown live over the buffer; (keep! :bN) writes it in, with its recipe
;; · an edit: changes the buffer, as one event of the history (the same as the commands of the REPL)
;;     [:stroke [[x y] …]] · [:stroke :t3 [[x y] …]] · [:note t pitch dur] (a canvas hz; pitch: Hz or "c4")
;;     [:move :t1 dx dy] · [:stretch :t1 k] · [:erase :t1] · [:clear] · [:cut t] (everything from t on)
;;     · [:cut t1 t2] (what is between t1 and t2)
;;     [:axis :x lo hi] · [:axis :y lo hi :log] · [:grid-x step cycles] · [:grid-y step] · [:tuning "19-tet" ref]
;;     [:quantize {:meter "6/8" …}] (a canvas hz: how it is quantized into a tree; nil: the defaults)
;;     [:batch [edit …]]: several at once, one event
;; · a question: the answer comes out on the left, nothing changes
;;     [:read x] (or [:read :y v]) → [[stroke value] …] · [:strokes] → [:t1 …] · [:get :t1] → its points
;;     [:count] · [:end] (where the last stroke ends) · [:range] / [:range :y] → [lo hi] · [:data] → the buffer

(def canvas-edits #{:stroke :note :move :stretch :erase :clear :cut :axis :grid-x :grid-y :tuning :quantize :batch})
(def canvas-questions #{:read :strokes :get :count :end :range :data})

(defn canvas-edit?
  "An edit for a canvas (and not a musical tree: [:note {…}] is a node of a tree, [:note 0 \"c4\" 1] an edit)."
  [v]
  (and (vector? v) (contains? canvas-edits (first v))
       (or (not= :note (first v)) (cv/num? (second v)))))

(defn canvas-question? [v] (and (vector? v) (contains? canvas-questions (first v))))

(defn canvas-event
  "One message as an event of the buffer d (ids given to new strokes), or nil if it does not read."
  [d [op & args]]
  (case op
    :stroke (let [[a b c] args [id pts look] (if (keyword? a) [a b c] [(cv/next-id d) a b])]
              (if (cv/sane-look look) [:stroke id pts look] [:stroke id pts]))
    :note (let [[t p dur] args
                hz (cond (cv/num? p) p
                         (string? p) (some-> (sc/pitch p) cv/midi->hz))]
            (when (and (cv/num? t) (cv/num? dur) (pos? dur) hz)
              [:stroke (cv/next-id d) [[t (cv/round-to hz 3)] [(+ t dur) (cv/round-to hz 3)]]]))
    (:move :stretch :erase :clear) (into [op] args)
    :axis (let [[k lo hi lg] args]
            (cond (map? k) [:axis k]
                  (#{:x :y} k) [:axis (assoc (or (:ax d) cv/default-ax) k {:lo lo :hi hi :log (= lg :log)})]))
    :grid-x (let [[s cs] args] [:grid-x (if (map? s) s (when (cv/num? s) {:step s :cycles (or cs [])}))])
    :grid-y (let [[s] args] [:grid-y (if (map? s) s (when (cv/num? s) {:step s}))])
    :quantize (let [[q] args] (when (or (nil? q) (map? q)) [:quantize q]))
    :tuning (let [[x ref] args
                  base (cond (map? x) x
                             (string? x) (or (get cv/tunings (str/lower-case x)) (cv/parse-scl x)))]
              (when base [:tuning (cond-> base (cv/num? ref) (assoc :ref ref) (not (cv/num? ref)) (update :ref #(or % cv/default-ref)))]))
    nil))

(defn canvas-events
  "The messages (an edit, or [:batch [edits]]) as events of the buffer d, each one applied before the next
   is read (so new strokes get new ids); those that change nothing are left out."
  [d msg]
  (let [msgs (if (= :batch (first msg)) (filter vector? (second msg)) [msg])
        ;; [:cut t] removes everything from t on, [:cut t1 t2] what is between t1 and t2 (as the erases,
        ;; shortened and split strokes it takes)
        msgs (mapcat (fn [m] (if (and (= :cut (first m)) (cv/num? (second m)))
                               [[:cut-now (second m) (let [t2 (get m 2)] (when (and (cv/num? t2) (> t2 (second m))) t2))]]
                               [m]))
                     msgs)]
    (first (reduce (fn [[evs d] m]
                     (if (= :cut-now (first m))
                       (let [es (cv/cut-events d (second m) (get m 2))]
                         [(into evs es) (reduce cv/step d es)])
                     (let [e (canvas-event d m) d2 (when e (cv/step d e))]
                       (if (and e (not= d2 d)) [(conj evs e) d2] [evs d]))))
                   [[] d] msgs))))

(defn canvas-answer
  "The answer to a question about the buffer d."
  [d [q & args]]
  (case q
    :read (let [[a b] args] (if (#{:x :y} a) (cv/read-along d a b) (cv/read-along d :x a)))
    :strokes (mapv first (cv/sorted-strokes d))
    :get (get-in d [:strokes (first args) :pts])
    :count (count (:strokes d))
    :end (cv/end-t d)
    :range (vec (take 2 (if (= :y (first args)) (cv/y-range d) (cv/x-range d))))
    :data d
    nil))

(defn canvas-receiver
  "The left inlet of a canvas (empty: its buffer before anything is drawn)."
  [empty]
  (fn [{:keys [inlet value state data]}]
    (let [d (or data empty)]
      (cond
        (not (zero? inlet)) {:state state}
        (canvas-edit? value)
        (let [evs (canvas-events d value)]
          (if (seq evs)
            {:state state :effects [[:canvas-edit evs]]}
            {:state state :effects [[:print (str "canvas: " (pr-str value) " changes nothing (an id that is not there, or points it cannot take)")]]}))
        (canvas-question? value)
        (let [a (canvas-answer d value)] {:state state :out (if (some? a) [[0 a]] [])})
        (and (vector? value) (keyword? (first value)))
        {:state (assoc state :tree value) :show {:tree value}}
        (num-of value)
        {:state state :out [[0 (num-of value)]] :show (cond-> {:t (num-of value)} (:tree state) (assoc :tree (:tree state)))}
        :else {:state state}))))

(defn canvas-box
  "The left inlet of a canvas: an empty one is free (axes of any range), or time × Hz if written `canvas hz`."
  [{:keys [args] :as m}]
  ((canvas-receiver (if (some #{:hz} args) cv/empty cv/generic-empty)) m))

(def canvas-model {:empty cv/generic-empty :step cv/step :load (fn [x] (cv/step cv/generic-empty [:load x])) :code cv/->code
                   :source cv/->source :read cv/read-source :diff cv/diff})
;; a canvas hz keeps its axes, time and Hz: axes in what it loads are left out
(def hz-model {:empty cv/empty :step cv/step :load (fn [x] (cv/step cv/empty [:load (if (map? x) (dissoc x :ax) x)])) :code cv/->code
               :source cv/->source :read cv/read-source :diff cv/diff})

(define! "loadbang" {:doc "Sends a bang when the engine starts (▶)." :io [0 1] :receive (fn [_] {:out [[0 :bang]]})})
(define! "bang" {:doc "A button: when pressed (or on receiving anything) it sends a bang." :io [1 1] :display :bang
                 :receive (fn [_] {:out [[0 :bang]] :show :bang})})
(defn msg-word
  "A word of a msg box, read as Clojure reads it: a number, :x a keyword, true false nil, and any other
   word a name (a symbol) — inc, but also free text such as e4, 6/5, +7, https://…, /osc/address, whose
   whole text is (str x)."
  [w]
  (cond (re-matches #"-?(\d+\.?\d*|\.\d+)(e-?\d+)?" w) (js/parseFloat w)
        (and (str/starts-with? w ":") (> (count w) 1)) (keyword (subs w 1))
        (= w "true") true
        (= w "false") false
        (= w "nil") nil
        :else (symbol w)))

(defn msg-words
  "The content of a msg box, after its class, read as in Clojure: numbers, keywords with their colon
   (:stop, :rec), names (inc, e4, https://…), true false nil, text between quotes as strings —
   \"https://…\", \"two words\", with \\\" and \\\\ inside (an unclosed quote takes the rest) — and EDN forms
   ([0 4 7], {:freq 440}, #{60 64})."
  [text]
  (let [t (str/trim (str text))
        t (subs t (count (klass t)))
        n (count t)]
    (loop [i 0 out [] word nil quoted nil]
      (if (>= i n)
        (cond quoted (conj out quoted)
              word (conj out (msg-word word))
              :else out)
        (let [c (nth t i)]
          (cond
            (some? quoted) (cond (and (= c "\\") (< (inc i) n)) (recur (+ i 2) out word (str quoted (nth t (inc i))))
                                 (= c "\"") (recur (inc i) (conj out quoted) nil nil)
                                 :else (recur (inc i) out word (str quoted c)))
            (re-matches #"\s" c) (recur (inc i) (if word (conj out (msg-word word)) out) nil nil)
            (and (= c "\"") (nil? word)) (recur (inc i) out nil "")
            ;; a form: [..], {..}, #{..}, (..) as EDN, whole
            (and (nil? word) (or (#{"[" "{" "("} c) (and (= c "#") (= "{" (get t (inc i))))))
            (let [rest-t (subs t i)
                  len (form-end (if (= c "#") (subs rest-t 1) rest-t))
                  len (if (= c "#") (inc len) len)
                  src (subs rest-t 0 len)]
              (recur (+ i len) (conj out (try (edn/read-string src) (catch :default _ (symbol src)))) nil nil))
            :else (recur (inc i) out (str word c) nil)))))))

(define! "msg" {:doc "Message: when pressed it sends its content, read as in Clojure: numbers, keywords with their colon (:stop, :rec 4), names (any other word: inc, e4, 6/5, https://…), true false nil, text between quotes (\"two words\") as a string and EDN forms ([0 4 7], {:freq 440}); several make a list. A word without its colon is a name, not a keyword: msg stop does not stop a metro, msg :stop does." :usage "msg :stop · msg 0 8 4 · msg inc"
                :io [1 1] :display :msg
                :parse msg-words
                :receive (fn [{:keys [args]}] {:out [[0 (case (count args) 0 :bang 1 (first args) (vec args))]] :show :bang})})
(defn msg-order "The order a msg box of this text sends first (:stop, :rec of :rec 4; :bang if it is empty)." [text]
  (let [ws (msg-words text)] (if (seq ws) (first ws) :bang)))

;; ───────── buttons: several msg boxes in one ─────────

(defn buttons-args
  "What a buttons box says: {:icons (only their symbols, where they have one?) :msgs [message …]}; with none, :start and :stop."
  [text]
  (let [ws (msg-words (strip-meta text)) icons (= 'icons (first ws)) ws (vec (if icons (rest ws) ws))]
    {:icons icons :msgs (if (seq ws) ws [:start :stop])}))

(defn buttons-layout
  "Where each button is: [{:i :msg :order :icon? :label :x :y :w} …], in rows no wider than 460."
  [{:keys [icons msgs]}]
  (loop [[m & more :as ms] msgs i 0 x 3 y 3 out []]
    (if (empty? ms)
      out
      (let [order (if (sequential? m) (first m) m)
            icon? (some? (shp/order-icon order 0 0))
            label (when-not (and icons icon? (not (sequential? m)))
                    (if (vector? m) (str/join " " (map pr-str m)) (pr-str m)))
            w (min 454 (+ 12 (if icon? 12 0) (if label (+ (if icon? 4 0) (js/Math.ceil (* 6.7 (count label)))) 0)))
            [x y] (if (and (> x 3) (> (+ x w) 457)) [3 (+ y 25)] [x y])]
        (recur more (inc i) (+ x w 3) y (conj out {:i i :msg m :order order :icon? icon? :label label :x x :y y :w w}))))))

(define! "buttons" {:doc "Several messages in one box, a button each: pressed, a button sends its message, as a msg box does. buttons :start :stop :reset beside a player is its transport. Each word is a message, read as in a msg box; one of several words goes in brackets: buttons :start :stop [:bpm 90] [:bpm 140]. The orders :bang :start :stop :rec :reset carry their symbol; with icons first (buttons icons :start :stop), only the symbol. What comes in goes out as it is, its button flashing. With no words, :start and :stop."
                    :usage "buttons [icons] :start :stop … [:bpm 90]"
                    :io [1 1]
                    :parse buttons-args
                    :size (fn [b] (let [bs (buttons-layout (buttons-args (:text b)))]
                                    [(apply max (map (fn [{:keys [x w]}] (+ x w 3)) bs)) (+ 25 (:y (peek bs)))]))
                    :receive (fn [{:keys [args value]}]
                               {:out [[0 value]]
                                :show (first (keep-indexed (fn [i m] (when (= m value) i)) (:msgs args)))})
                    :on-press true
                    :gesture (fn [{:keys [args hit]}] (when (number? hit) (nth (:msgs args) hit nil)))
                    :draw (fn [{:keys [args]}]
                            (mapcat (fn [{:keys [i order icon? label x y w]}]
                                      (concat [[:rect {:x x :y y :w w :h 22 :r 4 :stroke :grid :fill :grid :hit i}]]
                                              (when icon? (shp/order-icon order (+ x 12) (+ y 11)))
                                              (when label [[:text {:x (+ x (if icon? 22 6)) :y (+ y 15) :size 11} label]])))
                                    (buttons-layout args)))})
(define! "number" {:doc "A draggable number; sends it when it changes or on receiving a bang. Let go (or typed), its value stays in its text, as a knob's does: it travels with the work, and going back in the history brings back the number it had." :usage "number [initial]"
                   :io [1 1] :display :number :receive number-box
                   ;; like a knob (issue #146): on release the value is written in the box text
                   :args [[:initial 0]] :persist (fn [v] {:initial v})})
(defn print-label
  "The label of a print box: everything written after print (print out0 · print the left hand), or nil."
  [text]
  (let [t (strip-meta text) l (str/trim (subs t (count (klass t))))] (when (seq l) l)))

(define! "print" {:doc "Writes to the REPL whatever it receives, after its label: print out0 writes out0: 60 (without one, print: 60). A string is written as it is, anything else as EDN; to shape what it writes, a format or str before it (format \"%.1f Hz\")."
                  :usage "print [label]"
                  :io [1 0] :parse print-label
                  :receive (fn [{:keys [value args]}] {:effects [(if (string? args) [:print value args] [:print value])]})})

;; ───── draw: a view made of the messages that arrive (kairotic.shapes) ─────
;; Shapes arrive as data and are drawn as the shapes of any component: SVG, in the theme's colours,
;; without markup of their own. A shape with :hit k, pressed, sends k out.

(def draw-kinds #{:rect :circle :line :arc :needle :path :text :curve :group :image})
(def draw-max 600)

(defn draw-shape? [x] (and (vector? x) (contains? draw-kinds (first x)) (or (nil? (second x)) (map? (second x)))))

(def draw-palette #{:ink :soft :accent :kairos :bg :grid})

(defn draw-positional
  "A shape written as a msg can write it, its numbers in order: circle cx cy r · rect x y w h ·
   line x1 y1 x2 y2 · arc cx cy r from to · text x y \"words\" — then, in any order, a colour of the
   palette (accent, kairos…) and hit name. [:circle 60 50 18 :accent :hit :sun] → the shape, or nil."
  [v]
  (when (and (vector? v) (#{:circle :rect :line :arc :text} (first v)) (number? (second v)))
    (let [[kind & more] v
          nums (vec (take-while number? more)) words (drop (count nums) more)
          colour (first (filter draw-palette words))
          hit (second (drop-while (fn [w] (not= :hit w)) words))
          txt (first (filter string? words))
          o (fn [ks] (zipmap ks nums))]
      (case kind
        :circle (when (= 3 (count nums)) [:circle (cond-> (assoc (o [:cx :cy :r]) :fill (or colour :accent) :stroke nil) hit (assoc :hit hit))])
        :rect (when (= 4 (count nums)) [:rect (cond-> (assoc (o [:x :y :w :h]) :fill (or colour :accent) :stroke nil) hit (assoc :hit hit))])
        :line (when (= 4 (count nums)) [:line (cond-> (assoc (o [:x1 :y1 :x2 :y2]) :stroke (or colour :ink) :weight 2) hit (assoc :hit hit))])
        :arc (when (= 5 (count nums)) [:arc (cond-> (assoc (o [:cx :cy :r :from :to]) :stroke (or colour :ink) :weight 2) hit (assoc :hit hit))])
        :text (when (= 2 (count nums)) [:text (cond-> (assoc (o [:x :y]) :fill (or colour :ink) :size 12) hit (assoc :hit hit)) (or txt "")])))))

(defn as-shape [x] (if (draw-shape? x) x (draw-positional x)))

(defn draw-size [args]
  (let [[w h] (filter number? args)]
    [(clamp (or w 240) 40 480) (clamp (or h 160) 30 480)]))

(defn draw-receive [{:keys [value state]}]
  (let [st (or state {:named {} :order [] :n 0})
        put (fn [st k f] (-> st (assoc-in [:named k] f) (update :order (fn [o] (if (some #{k} o) o (conj o k))))))
        trim (fn [st] (if (> (count (:order st)) draw-max)
                        (let [drop (take (- (count (:order st)) draw-max) (:order st))]
                          (-> st (update :named (fn [m] (apply dissoc m drop))) (update :order (fn [o] (vec (drop-while (set drop) o))))))
                        st))
        shown (fn [st] (mapv (fn [k] (get-in st [:named k])) (:order st)))
        done (fn [st] {:state st :show (shown st)})]
    (cond
      ;; a part of the view pressed (its own gesture): what that part is called goes out
      (and (vector? value) (= :pressed (first value)) (some? (second value))) {:out [[0 (second value)]]}
      (as-shape value) (let [k (keyword (str "s" (inc (:n st))))] (done (trim (put (assoc st :n (inc (:n st))) k (as-shape value)))))
      (and (sequential? value) (seq value) (every? draw-shape? value))
      (done (trim (reduce (fn [st [i f]] (put st (keyword (str "s" (inc i))) f))
                          {:named {} :order [] :n (count value)} (map-indexed vector value))))
      ;; [:set k shape], or as a msg writes it: set k circle 10 10 4 kairos
      (and (vector? value) (= :set (first value)) (some? (second value))
           (or (as-shape (nth value 2 nil)) (as-shape (vec (drop 2 value)))))
      (done (trim (put st (second value) (or (as-shape (nth value 2 nil)) (as-shape (vec (drop 2 value)))))))
      (and (vector? value) (#{:unset :remove} (first value)))
      (done (-> st (update :named dissoc (second value)) (update :order (fn [o] (vec (remove #{(second value)} o))))))
      (#{:clear} value) (done {:named {} :order [] :n 0})
      :else {})))

(define! "draw" {:doc "A view drawn from the messages that arrive: each shape of kairotic.shapes ([:circle {:cx 40 :cy 40 :r 10 :fill :accent}], [:line …], [:path {:points [[x y] …]}], [:text {:x :y} \"…\"], [:curve …], [:group {:x :y :rotate} [shapes]]) is added — or as a msg writes it: :circle 40 40 10 :accent, :rect x y w h, :line x1 y1 x2 y2, :arc cx cy r from to, :text x y \"words\", with a colour and :hit name; a list of shapes replaces them all; [:set k shape] (:set k :circle …) adds or replaces the shape called k (to move a cursor), [:unset k] removes it, :clear empties it. A shape with :hit k, pressed, sends k out."
                 :usage "draw [width height]"
                 :io [1 1]
                 :size (fn [b] (draw-size (:args b)))
                 :receive draw-receive
                 :draw (fn [{:keys [shown w h]}]
                         (into [[:rect {:x 0.5 :y 0.5 :w (- w 1) :h (- h 1) :r 3 :stroke :grid :fill nil}]
                                ;; its name, under what is drawn
                                [:text {:x 6 :y 12 :size 9 :fill :soft} "draw"]]
                               (if (sequential? shown) shown [])))
                 ;; a press on a shape with :hit: sent once, on release, as [:pressed k]
                 :gesture (fn [{:keys [up hit]}] (when (and up (some? hit)) [:pressed hit]))})
(define! "mtof" {:doc "MIDI pitch → Hz (lists too)." :receive (fn [{:keys [value]}] (if (or (number? value) (sequential? value)) {:out [[0 (map-num cv/midi->hz value)]]} {}))})
(define! "ftom" {:doc "Hz → MIDI pitch (lists too)." :receive (fn [{:keys [value]}] (if (or (number? value) (sequential? value)) {:out [[0 (map-num cv/hz->midi value)]]} {}))})
(doseq [[op-name op] [["+" +] ["-" -] ["*" *] ["/" (fn [a b] (if (zero? b) 0 (/ a b)))]]]
  (define! op-name {:doc (str "Arithmetic: left inlet " op-name " argument (or the last thing that came in on the right); lists too, and after a list a new argument sends at once.")
                    :usage (str op-name " n") :io [2 1] :receive (arit op)}))
;; the other way round, as in Max and Pd: !/ 1 turns a length in seconds into a frequency in Hz
(doseq [[op-name op] [["!-" (fn [a b] (- b a))] ["!/" (fn [a b] (if (zero? a) 0 (/ b a)))]]]
  (define! op-name {:doc (str "Arithmetic the other way round: argument " (subs op-name 1) " left inlet (" op-name " 1 turns seconds into Hz); lists too.")
                    :usage (str op-name " n") :io [2 1] :receive (arit op)}))
(define! "metro" {:doc "Sends periodic bangs: 1 or bang starts it, 0 or :stop stops it." :usage "metro ms" :io [2 1] :receive metro
                  ;; a new interval in its text: it keeps ticking, at the new interval
                  :retext (fn [{:keys [state args]}] (assoc state :ms (max 5 (or (num-of (first args)) (:ms state)))))})
(define! "counter" {:doc "Each bang sends the value and advances one step; goes back to the minimum on reaching the maximum." :usage "counter step [max] [min]" :io [2 1] :receive counter
                    ;; a new step or range in its text: it keeps its count
                    :retext (fn [{:keys [state]}] state)})
(define! "ramp" {:doc "Linear motion: :start or a bang (or [a b s]) goes from a to b in s seconds; a number jumps there. A new text while it moves (its length dragged) goes on from where it is." :usage "ramp a b s [loop]" :io [2 1] :receive ramp :retext ramp-retext})
(define! "canvas" {:doc "Graphic buffer for any numeric data: strokes in a plane with axes of any range, linear or log ((axis :b1 :y -1 1)). Written `canvas hz`, its axes are time (beats from 0) and frequency (Hz on a log scale): it takes notes ([:note t \"c4\" dur], a number is Hz), tunings (Scala) and bar grids, and a quantize box reads it into a tree (#650; it was the freqt box). A number on the inlet (or a click) comes out on the left; edits on the inlet ([:stroke pts], [:erase :t1], [:clear], [:batch [...]]) change it, and questions ([:read x], [:strokes], [:get :t1], [:end], [:data]) are answered on the left. The right outlet is the buffer for a reader, which can read it along X or Y. A musical tree on the inlet is shown over it, measured."
                   :usage "canvas [hz]" :io [1 2] :display :canvas :receive canvas-box :model canvas-model
                   :model-for (fn [b] (if (hz-text? (:text b)) hz-model canvas-model))})
(define! "reader" {:doc "Reads the buffer connected to its right inlet (canvas, ring) at the position that comes in on the left, in the buffer's own units — the X axis of a canvas (Y with `reader y`), the time of a canvas hz, the seconds of a ring — or, with `norm`, from 0 to 1, as reader~ does at audio rate. On a canvas: ids on the right and the values on the left (every crossing); with `reader path [stroke]` a position from 0 to 1 travels along a stroke in the order it was drawn and gives [x y]. On a ring: what it crosses, each value as it was written, either way (a move larger than its jump is a seek); or, without positions, it follows the ring's head d behind, then a speed (reader d 1 speed 0.5; msg :d, :speed, :jump, :stop)."
                   :usage "reader [x|y|path [stroke]] [norm] [d s] [speed x] [jump s]"
                   :io [2 2] :receive reader :reads-buffer true})

;; ───────── core: audio ─────────

;; synth~ moved to the package @kairotic/synth (Study 14)

(define! "osc~" {:doc "Sine oscillator. A number on the left changes its frequency; a signal on the left (from reader~, sig~…) is its frequency in Hz."
                 :usage "osc~ [hz]" :io [2 1]
                 :receive (fn [{:keys [inlet value]}] (if (and (zero? inlet) (num-of value)) {:effects [[:freq (num-of value)]]} {}))
                 :audio {:create (fn [ac c _] (let [o (.createOscillator ac) g (.createGain ac)
                                                    base (atom (or (num-of (first (:args c))) 440))]
                                                (set! (.. o -frequency -value) @base)
                                                (set! (.. g -gain -value) 0.15)
                                                (.connect o g) (.start o)
                                                {:osc o :base base :signal (atom false) :inlets [[(.-frequency o) 0]] :outlets [[g 0]]}))
                         :effects {:freq (fn [node x at] (reset! (:base node) x) (.linearRampToValueAtTime (.-frequency (:osc node)) x at))}
                         ;; a new text (osc~ 230, a number dragged): the same oscillator glides there, no click (#650)
                         :update (fn [node b at]
                                   (let [x (or (num-of (first (:args b))) 440)]
                                     (reset! (:base node) x)
                                     (when-not @(:signal node) (.setTargetAtTime (.-frequency (:osc node)) x at 0.01))))
                         ;; with a signal on the left the frequency is only that signal
                         :wired (fn [node ins] (reset! (:signal node) (contains? ins 0))
                                  (set! (.. (:osc node) -frequency -value) (if (contains? ins 0) 0 @(:base node))))
                         :dispose (fn [node] (try (.stop (:osc node)) (catch :default _ nil)))}})
(define! "gain~" {:doc "Gain: signal on the left, factor on the right — a number, or a signal (an envelope, a reader~) that then is the factor."
                  :usage "gain~ [factor]" :io [2 1]
                  :receive (fn [{:keys [inlet value]}] (if (and (= 1 inlet) (num-of value)) {:effects [[:gain (num-of value)]]} {}))
                  :audio {:create (fn [ac c _] (let [g (.createGain ac) base (atom (or (num-of (first (:args c))) 0.5))]
                                                 (set! (.. g -gain -value) @base)
                                                 {:g g :base base :signal (atom false) :inlets [[g 0] [(.-gain g) 0]] :outlets [[g 0]]}))
                          :effects {:gain (fn [node x at] (reset! (:base node) x) (.setTargetAtTime (.-gain (:g node)) x at 0.01))}
                          ;; a new text (gain~ 0.3, a number dragged): the same gain goes there smoothly, no click (#650)
                          :update (fn [node b at]
                                    (let [x (or (num-of (first (:args b))) 0.5)]
                                      (reset! (:base node) x)
                                      (when-not @(:signal node) (.setTargetAtTime (.-gain (:g node)) x at 0.01))))
                          :wired (fn [node ins] (reset! (:signal node) (contains? ins 1))
                                   (set! (.. (:g node) -gain -value) (if (contains? ins 1) 0 @(:base node))))}})
(defn dac-channels
  "The output channels of a dac~ (1-based): its numbers, or 1 2."
  [b] (let [cs (filterv (fn [x] (and (number? x) (>= x 1))) (:args b))] (if (seq cs) cs [1 2])))

(define! "dac~" {:doc "Audio output: each inlet is an output channel, the ones written after it (dac~ 1 2 by default; dac~ 1 2 3 4 … if the sound card has them)."
                 :usage "dac~ [channel …]"
                 :io (fn [b] [(count (dac-channels b)) 0]) :dynamic-io true
                 :receive (fn [_] {})
                 :audio {:create (fn [_ b env]
                                   {:inlets (vec (for [c (dac-channels b)]
                                                   [(or ((:channel env) (dec c)) (:silent env)) 0]))
                                    :outlets []})
                         :key (fn [b] (dac-channels b))}})

;; ───────── space ─────────
;; pan~ and space~ moved to the package @kairotic/spatial (Study 14)

;; ───────── core: ports of a sub-patch ─────────
;; Seen from inside, an inlet only has an outlet and an outlet only has an inlet; seen from
;; the parent patch they are the ports of the sub-patch box. They just pass on what arrives.

(defn pass-on [{:keys [value]}] {:out [[0 value]]})

(defn pass-audio [ac _ _]
  (let [g (.createGain ac)] {:inlets [[g 0]] :outlets [[g 0]] :g g}))

(define! "inlet" {:doc "An inlet of the sub-patch it is in (inlets are numbered left to right). Passes on the messages that arrive at it."
                  :io [0 1] :receive pass-on})
(defonce tree-check (atom nil))   ; (fn [v]) → nil, or the problems of v when it is a musical tree (set by kairotic.mtboxes)

(define! "outlet" {:doc "An outlet of the sub-patch it is in (numbered left to right). Sends out of the sub-patch what arrives at it. A musical tree is checked as it passes (mt/errors): when it is not valid it goes out all the same, with ⚠ and why on the outlet and on the box outside; a reader~ wired from it plays it."
                   :io [1 0]
                   :receive (fn [{:keys [value]}]
                              (if-let [errs (when-let [f @tree-check] (f value))]
                                (cond-> {:out [[0 value]] :state {:tree value :errors errs}}
                                  (seq errs) (assoc :show (str "⚠ " (first errs))))
                                {:out [[0 value]]}))})
(define! "inlet~" {:doc "An audio inlet of the sub-patch it is in (numbered left to right, together with the message inlets)."
                   :io [0 1] :receive (fn [_] {}) :audio {:create pass-audio}})
(define! "outlet~" {:doc "An audio outlet of the sub-patch it is in (numbered left to right, together with the message outlets)."
                    :io [1 0] :receive (fn [_] {}) :audio {:create pass-audio}})

(defn listing
  "The registered components: [[class doc usage origin] …]."
  []
  (vec (for [[k d] (sort-by key @registry) :when (not (:internal d))] [k (:doc d) (:usage d) (:origin d)])))
