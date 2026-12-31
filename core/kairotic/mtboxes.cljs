;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · boxes for musical trees (Study 19)
;;   tree   a tree in EDN (kairotic.mt), seen as its continuum, its text in the code window: a bang sends it
;;   mt     operations on trees: mt transpose 7 · mt invert c4 · mt retrograde · mt augment 2 ·
;;          mt rotate 1 · mt canon 2 7 · mt thin 0.5 · mt seq · mt par · mt events · mt pitches · mt duration · mt play
;; A canvas or score that receives a tree shows it (kairotic.components/canvas-box).

(ns kairotic.mtboxes
  (:require [clojure.string :as str]
            [kairotic.components :as comp]
            [kairotic.code :as cbox]
            [kairotic.mt :as mt]
            [kairotic.continuum :as ct]
            [kairotic.quantize :as qz]
            [kairotic.treecanvas :as tc]
            [kairotic.retouch :as rt]))

;; ───────── tree: EDN data in the patch ─────────
;; Reading EDN evaluates nothing, so a tree box is safe in a shared room (no trust needed).

;; a canvas or score that shows a tree gives it as its buffer (a reader~ plays it): Study 23
(reset! comp/tree-buffer mt/->strokes)
;; an outlet checks the trees that pass through it (the ports of a grove @, #650)
;; (only what is written as a tree: a piece, a voice, a section, a measure, a seq or a par; not a message like [:a 1])
(reset! comp/tree-check (fn [v] (when (and (vector? v) (#{:piece :voice :section :measure :seq :par} (first v)))
                                  (try (mt/errors v) (catch :default e [(.-message e)])))))

(cbox/register-language! "edn"
  (fn [source]
    (js/Promise.
     (fn [res rej]
       (try
         (let [t (mt/read-tree source) ps (when t (mt/errors t)) ws (when t (mt/warnings t))]
           (cond (nil? t) (rej (js/Error. "empty"))
                 (seq ps) (rej (js/Error. (str (first ps) (when (> (count ps) 1) (str " (+" (dec (count ps)) " more)")))))
                 :else (res {:value (mt/expand t)
                             :info {:summary (str (mt/summary t) (when (seq ws) (str " · ⚠ " (first ws))))}})))
         (catch :default e (rej e)))))))

;; The data of a tree box is the tree itself: {:tree t :source text}. Its history events are edits of
;; nodes ([:edit [[:attrs [0 1 2] {…}] …]], kairotic.mt/apply-op), so two branches that change different
;; measures can be merged; the text is only how it is shown (and edited: an edit of the text becomes
;; the node operations that make the difference, kairotic.mt/diff).

(defn- parse [text] (try (mt/read-tree text) (catch :default _ nil)))

(defn tree-of "The tree of a tree box's data (older works kept only its text)." [d]
  (or (:tree d) (parse (:source d))))

(defn- with-tree [t] {:tree t :source (if (some? t) (mt/pp t) "")})

(defn- edited
  "What an edit leaves of the layer a tree was written on (kairotic.retouch): the layer as it came, now that the tree is no
   longer it, and what was already changed by hand."
  [d d2]
  (cond-> d2 (:layer d) (assoc :layer (rt/layer-of d)) (:touches d) (assoc :touches (:touches d))))

(defn step [d [op & args]]
  (let [d (or d {:tree nil :source ""})]
    (case op
      :source (let [[text] args t (parse text)] (if (some? t) (edited d {:tree t :source (str text)}) (assoc d :source (str text))))
      :load (let [[x] args]
              (cond (and (map? x) (contains? x :tree)) (merge (with-tree (:tree x)) (select-keys x [:layer :touches]))
                    (and (map? x) (string? (:source x))) (step nil [:source (:source x)])
                    :else d))
      ;; the layer it was written on and what was changed by hand on it: {:layer t (or :same) :touches […]}; nil, none
      :layer (merge (dissoc d :layer :touches) (select-keys (first args) [:layer :touches]))
      :edit (let [[ops] args]
              (try (let [t (reduce mt/apply-op (tree-of d) ops)]
                     ;; another tree in the place of all of it: no longer that layer
                     (if (some (fn [[op path]] (and (= :set op) (empty? path))) ops) (with-tree t) (edited d (with-tree t))))
                   (catch :default _ d)))
      d)))

(def model
  {:empty {:tree nil :source ""}
   :step step
   :load (fn [x] (step nil [:load x]))
   ;; in the Code tab, the tree as one call: (tree! :b2 [:voice …])
   :code (fn [id d] (when-let [t (tree-of d)]
                      (concat [(str "(tree! " id)] (map (fn [l] (str "  " l)) (str/split-lines (mt/pp t))) [")"]
                              ;; the layer it was written on, and what was changed by hand (kairotic.retouch)
                              (when (:layer d) [(str "(layer! " id " " (pr-str (select-keys d [:layer :touches])) ")")]))))})

(comp/define! "tree"
  {:doc "A musical tree written in EDN (hiccup style: [:voice [:measure {:meter [4 4]} \"c4/1 e4 g4/2\"]]), seen as its continuum (each voice on the staves of its lens; click a note, then the keys of a score, to edit it; click the paper for a cursor (on a grid: 1 2 4 8), where a…g writes a new note, + − change its length, and a bar number for the meter from there; every voice is barred alike, each measure whole; ⌘/Ctrl+wheel or a pinch anywhere on its paper, with the patch at 100 % or closer, zooms its time, a drag of the paper or ⇧+wheel moves it, ⌘0 shows it whole (yours alone, not in the work); (continuum! :bN :dissolve), discussion #217), its text in the code window ({ } in its header) — one box (discussion #92, #650); a `score` or a `roll` box wired from it shows it engraved or as a piano roll. It sends its tree, expanded, whenever it changes (and again on a bang); `tree manual` only on a bang. To compose it with the boxes around it, apart from the work, rewrite it as `grove @name`: the tree goes into that sub-patch with its history. A reader~ wired from it plays it (its notes as a buffer). On its inlet it takes edits [:edit [[:attrs path {…}] …]], which change it, and whole trees, shown as a ghost of it (its frame dashed) and written only when kept (✓ keep in its header, (keep! :bN); ✕ or (discard! :bN) forgets it), with what made them as their why; it takes [:take {…}] (from a follow box: where a performance played each note), kept only for you, or [:take {…} :work] in the tree. [:lens :closed] (or :open, :grand, :ottava, [:closed {…}]) chooses the lens its continuum and its MEI are written through (discussion #380), as (lens :bN …) does."
   :usage "tree"
   ;; one view, its continuum (#650); its text opens in the code window from { }. Works that showed it as
   ;; a score, a roll, code or a canvas open it as its continuum
   :display :continuum :views [:continuum] :view-aliases {:score :continuum :roll :continuum :canvas :continuum :code :continuum}
   :language "edn" :model model
   :io [1 1]
   :template "[:voice {:name \"motif\"}\n [:measure {:meter [4 4]} \"c4/1 d4/.5 e4 g4/1 e4\"]\n [:measure \"f4/.5 e4 d4 c4 d4/2\"]]"
   :receive (fn [m]
              (let [t (tree-of (:data m)) v (:value m)]
                (cond
                  ;; edits and trees change the box: that is a gesture of the work, done by the page
                  (and (vector? v) (= :edit (first v))) {:effects [[:tree-edit (second v)]]}
                  ;; a take (from a follow box, discussion #289): kept only for whoever played it, or with :work in
                  ;; the tree; the page does it
                  (and (vector? v) (= :take (first v)) (map? (second v)))
                  {:effects [[:take [(second v) (if (= :work (get v 2)) :work :me)]]]}
                  ;; the lens it writes its tree through (discussion #380): [:lens :closed], [:lens :open] — from a cac box's
                  ;; [:staves 2], or any message (before trees: [:lens …] would read as one)
                  (and (vector? v) (= :lens (first v)) (<= (count v) 2)) {:effects [[:lens-set (second v)]]}
                  ;; its own ghost come back (through fn or mt boxes): an echo, not a new proposal
                  (and (mt/node? v) (:ghost (meta v)) (= (:from (meta v)) (:id m))) {}
                  ;; a tree on its inlet (#650): shown as a ghost of it, written only when it is kept (✓ in its header,
                  ;; (keep! :bN)), with the why it brings (the expression of the fn that made it). Its own tree come
                  ;; back, changed, is the same: (swap! tree f), kept or not
                  (mt/node? v) {:effects [[:tree-ghost v]]}
                  (some? t)
                  (try {:out [[0 (mt/expand-source t (:id m))]] :show :bang}
                       (catch :default e {:effects [[:print (str "tree: " (.-message e))]]}))
                  :else {:effects [[:print "tree: empty, or text that does not read as EDN"]]})))})

;; ───────── score: a camera on a tree (#650) ─────────
;; It holds no music and edits none: it shows the tree that last came on its inlet, engraved through its lens. The
;; tree is the data, and its notes are changed there; the score is one view of it, and there can be as many as wanted.

(comp/define! "score"
  {:doc "A camera on a tree: the score of the tree that last came on its inlet, engraved through its lens. It holds no music and changes none (the notes are changed in the tree), so there can be as many scores of one tree as wanted, each through its own lens. [:lens :closed] (or :open, :grand, :ottava, [:closed {…}]) chooses its lens (discussion #380), as (lens :bN …) does; a bang draws it again."
   :usage "score"
   :display :score
   :io [1 0]
   :receive (fn [{:keys [value state]}]
              (cond
                (and (vector? value) (= :lens (first value)) (<= (count value) 2)) {:effects [[:lens-set (second value)]]}
                (mt/node? value) {:state {:tree value} :show {:tree value}}
                (and (= :bang value) (:tree state)) {:state state :show {:tree (:tree state)}}
                :else {:state state}))})

;; ───────── roll: another camera on a tree (#650) ─────────
;; The notes of the tree that last came on its inlet, as strokes of frequency over time (a piano roll), as a canvas hz
;; draws them. It holds no music and edits none: the notes are changed in the tree (its continuum, its code).

(comp/define! "roll"
  {:doc "A camera on a tree: the notes of the tree that last came on its inlet as a piano roll, strokes of frequency over time (Hz on a log scale), as a canvas hz draws them. It holds no music and changes none (the notes are changed in the tree), so there can be as many rolls of one tree as wanted, beside its scores. A bang draws it again."
   :usage "roll"
   :display :canvas
   :io [1 0]
   :receive (fn [{:keys [value state]}]
              (cond
                (mt/node? value) {:state {:tree value} :show {:tree value}}
                (and (= :bang value) (:tree state)) {:state state :show {:tree (:tree state)}}
                :else {:state state}))})

;; ───────── quantize: free time written in measures, by hand ─────────
;; The material is the canvas hz on its right inlet (what transcribe or a drawing wrote), or a tree that came on the
;; left (free time, or measured: it is first made free again); the options are kept as they come; only a bang
;; quantizes and sends — a tree into a tree box is an event of the work's history, so nothing goes out while the
;; options are being tried.

(def quantize-keys #{:meter :meters :divs :merge :grace :chord :legato :voices :overlap :nest :key :tempo :time :ref-bpm :w :spell :real})

(defn quantize-report
  "What a quantization found: its bars, its meter, its tempo, its notes and its voices."
  [t]
  (let [xt (mt/expand t)
        ms (filter (fn [x] (and (mt/node? x) (= :measure (mt/tag x)))) (tree-seq mt/node? mt/kids xt))
        vs (filter (fn [x] (and (mt/node? x) (= :voice (mt/tag x)))) (tree-seq mt/node? mt/kids xt))
        m0 (some (fn [m] (:meter (mt/attrs m))) ms)]
    {:bars (if (seq vs) (quot (count ms) (max 1 (count vs))) (count ms))
     :meter (when m0 (str/join "/" m0))
     :tempo (:tempo (mt/attrs xt))
     :notes (count (filter (fn [e] (= :note (:kind e))) (mt/events xt)))
     :voices (max 1 (count vs))}))

(comp/define! "quantize"
  {:doc "Free time written in measures, when you ask: what transcribe or a drawing left in a canvas hz (connect the canvas hz's second outlet to its right inlet), or a tree in free time that comes on the left (a measured one is made free first), becomes a measured tree — measures, tuplets, ties, grace notes, voices —, for a tree box. Only a bang quantizes and sends it, so its options can be tried first: [:meter \"6/8\"], [:meter \"7/8[2+2+3]\"], [:meters [\"3/4\" \"5/8\"]], [:divs [1 2 3 4]] (the divisions a beat may take), [:merge []] (no beats joined into a tuplet), [:legato 0.25] (the largest gap that is not a rest, in beats), [:chord 0.04] (starts that close are one chord), [:voices 1], [:grace false], [:key \"eb\"], [:tempo 72], [:time :track] (find the beats of what was played freely, as track), or a map of them; [:meter nil] forgets one, :reset all of them. With the word track it finds the beats from the start. It is the quantization a canvas hz shown as a score uses (that is a preview); here it is a step of the patch, with its options in view, and two quantize boxes can write the same take two ways."
   :usage "quantize [track]"
   :io [2 2]
   :reads-buffer true
   :receive (fn [{:keys [inlet value state args buffer buffer-id]}]
              (let [st (or state {:opts (if (some #{:track} args) {:time :track} {})})
                    show (fn [st extra] (merge {:opts (:opts st) :from (cond (:tree st) "a tree" buffer-id (name buffer-id) :else nil)} extra))]
                (cond
                  ;; the right inlet: the canvas hz is read when the bang comes (nothing to keep)
                  (= inlet 1) {}
                  ;; an option, or several; nil forgets it
                  (and (vector? value) (= 2 (count value)) (quantize-keys (first value)))
                  (let [[k v] value st (if (nil? v) (update st :opts dissoc k) (assoc-in st [:opts k] v))] {:state st :show (show st nil)})
                  (and (map? value) (seq value) (every? quantize-keys (keys value)))
                  (let [st (update st :opts merge value)] {:state st :show (show st nil)})
                  (#{:reset} value) (let [st (assoc st :opts {})] {:state st :show (show st nil)})
                  ;; a tree: the material, kept until the next bang
                  (mt/node? value) (let [st (assoc st :tree value)] {:state st :show (show st {:waiting true})})
                  (#{:clear} value) (let [st (dissoc st :tree)] {:state st :show (show st nil)})
                  ;; a bang: quantized now, and sent
                  (= value :bang)
                  (let [t (:tree st)
                        free (fn [t] (if (mt/measured? t) (tc/free-voices t) t))]
                    (try
                      (let [q (cond t (qz/quantize-tree (free t) (:opts st))
                                    (and (map? buffer) (seq (:strokes buffer))) (qz/quantize buffer (merge (:quant buffer) (:opts st)))
                                    :else nil)]
                        (if q
                          (let [r (quantize-report q)] {:state st :show (show st r) :out [[1 r] [0 q]]})
                          {:show (show st {:error "nothing to quantize: a canvas hz on the right, or a tree on the left"})}))
                      (catch :default e {:show (show st {:error (.-message e)})
                                         :effects [[:print (str "quantize: " (.-message e))]]})))
                  :else {})))
   :size [190 40]
   :on-press true   ; a press: quantize and send
   :derive (fn [{:keys [shown]}]
             {:main (str "quantize" (when-let [m (get-in shown [:opts :meter])] (str " · " m)) (when (= :track (get-in shown [:opts :time])) " · track"))
              :sub (cond (:error shown) (str "✗ " (:error shown))
                         (:notes shown) (str (:bars shown) " bars of " (:meter shown) " · " (:notes shown) " notes" (when (:tempo shown) (str " · ♩ " (:tempo shown))))
                         (:waiting shown) "a tree is here: bang to quantize it"
                         :else "bang: quantize and send")})
   :view [[:rect {:x 2 :y 2 :w 186 :h 36 :r 3 :stroke :grid :fill :bg}]
          [:text {:x 10 :y 18 :size 12} :$main]
          [:text {:x 10 :y 32 :size 9 :fill :soft} :$sub]]})

;; ───────── mt: operations ─────────

(defn op-of [args] (some-> (first args) name))

(def two-inlets #{"transpose" "invert" "augment" "rotate" "canon" "thin" "seq" "par"})

(defn num-arg [x d] (if (number? x) x d))

(defn transform
  "What `mt <op> args` does to a tree (with the right inlet's value r, if it came)."
  [op args r t]
  (let [[a b] args]
    (case op
      "transpose" (mt/transpose (let [x (or r a)] (cond (number? x) x (or (symbol? x) (keyword? x) (string? x)) (name x) :else 0)) t)
      "invert" (mt/invert (or r (when (some? a) (if (keyword? a) (name a) a))) t)
      "retrograde" (mt/retrograde t)
      "augment" (mt/augment (num-arg (or r a) 2) t)
      "rotate" (mt/rotate (num-arg (or r a) 1) t)
      "thin" (mt/thin (num-arg (or r a) 0.5) t)
      ;; mt canon 2 7 · or with the heads' words: mt canon d 2 k P5 speed 0.5 inversion
      "canon" (if (some #{:d :k :speed :inversion} args)
                (let [after (fn [w] (second (drop-while #(not= w %) args)))
                      k (after :k)]
                  (mt/canon {:d (num-arg (or r (after :d)) 1)
                             :k (cond (number? k) k (or (keyword? k) (symbol? k) (string? k)) (name k) :else 0)
                             :speed (num-arg (after :speed) 1) :inversion (boolean (some #{:inversion} args))}
                            t))
                (mt/canon (num-arg (or r a) 1) (num-arg b 0) t))
      ;; the left tree followed by (or with) the right one: voice by voice, every measure whole (#650)
      "seq" (if (mt/tree? r) (ct/combine :seq [t r]) (mt/expand t))
      "par" (if (mt/tree? r) (ct/combine :par [t r]) (mt/expand t))
      "expand" (mt/expand t)
      "events" (mt/events t)
      "pitches" (mt/pitches t)
      "duration" (mt/duration t)
      (throw (js/Error. (str "mt: unknown operation " (pr-str op)))))))

(defn play-speed
  "The speed of mt play: its words (mt play speed 0.5), or what a [:speed s] message set."
  [st args]
  (or (:speed st) (let [x (second (drop-while #(not= :speed %) args))] (when (and (number? x) (not (zero? x))) x)) 1))

(defn play-schedule
  "What mt play plays at speed s: the times divided by |s|, and backwards (the tree's retrograde) when s < 0."
  [tree s]
  (let [t (if (neg? s) (mt/retrograde tree) tree) a (js/Math.abs s)
        sch (mapv (fn [[sec outs]] [(/ sec a) outs]) (mt/schedule t))]
    ;; a loop starts again when the tree ends, and never before the last thing it plays (its final silence)
    {:sch sch
     :len (max (/ (* (/ 60 (mt/tempo-of t)) (mt/duration t)) a) (or (first (peek sch)) 0))}))

(defn play [{:keys [state args inlet value at]}]
  (let [st (or state {:gen 0})
        tick? (and (vector? value) (= :tick (first value)))
        loop? (some #{:loop} (rest args))]
    (cond
      tick?
      (let [[_ g i] value sch (:sch st)]
        (if (and (= g (:gen st)) sch (< i (count sch)))
          (let [[_ outs] (nth sch i)
                nxt (inc i)]
            (cond
              (< nxt (count sch)) {:state st :out outs :show i
                                   :later [[(+ (:t0 st) (first (nth sch nxt))) 0 [:tick g nxt]]]}
              loop? (let [t0 (+ (:t0 st) (:len st))]
                      {:state (assoc st :t0 t0) :out outs :later [[t0 0 [:tick g 0]]]})
              :else {:state (assoc st :playing false) :out outs}))
          {:state st}))

      ;; another speed (msg :speed 0.5, −1 backwards): from the next start, or now for what is playing
      (and (vector? value) (= :speed (first value)) (number? (second value)) (not (zero? (second value))))
      (let [st (assoc st :speed (second value))]
        (if-let [t (:tree st)]
          (let [{:keys [sch len]} (play-schedule t (second value)) st (assoc st :sch sch :len len)]
            ;; playing: it starts again, at the new speed
            (if (and (:playing st) (seq sch))
              (let [g (inc (:gen st))]
                {:state (assoc st :gen g :t0 at) :later [[(+ at (first (first sch))) 0 [:tick g 0]]]})
              {:state st}))
          {:state st}))

      (mt/tree? value)
      (let [{:keys [sch len]} (play-schedule value (play-speed st args))]
        (cond
          ;; the same music again (a tree box re-sends its tree when the patch around it changes, e.g. a
          ;; knob that keeps its value in its text): nothing changes, and what is playing goes on
          (= sch (:sch st)) {:state st}
          ;; other music while playing: it goes on with the new one, from its beginning
          (and (:playing st) (seq sch))
          (let [g (inc (:gen st))]
            {:state (assoc st :tree value :sch sch :len len :gen g :t0 at) :later [[(+ at (first (first sch))) 0 [:tick g 0]]]})
          :else {:state (assoc st :tree value :sch sch :len len :gen (inc (:gen st)))}))

      (= value :stop)
      {:state (-> st (update :gen inc) (assoc :playing false)) :out [[1 []] [0 []]]}

      (or (= value :bang) (= value :start) (number? value))
      (if (seq (:sch st))
        (let [g (inc (:gen st))]
          {:state (assoc st :gen g :t0 at :playing true) :later [[(+ at (first (first (:sch st)))) 0 [:tick g 0]]]})
        {:state st})

      :else {:state st})))

(comp/define! "mt"
  {:doc "Operations on musical trees: a tree on the left comes out transformed. transpose n (semitones, or an interval: M3, -P5, A4) · invert [pivot] · retrograde · augment f · rotate k · canon delay [interval], or with the words of a reader on a ring: canon d 2 k P5 speed 0.5 inversion (the comes d beats later, k away, at a speed — 0.5 twice as slow, −1 backwards —, upside down) · thin amount (keeps the notes on the strongest positions of each measure: a share, 0.5, or how many, 3) · seq / par (joins the left tree with the one on the right: after it, or with it; voice by voice, every measure whole) · events · pitches · duration · play [loop] [speed s] (a bang plays the last tree: Hz and voice ids for synth~, parameters, marks, and on a fifth outlet what the wires of its notes and rests send, at their written time; at a speed, 0.5 twice as slow, −1 the tree backwards — msg :speed −1 —: the reader of a tree on its own clock, as a reader on a ring follows its head)."
   :usage "mt <operation> [arguments]"
   :io (fn [b] (let [op (op-of (:args b))]
                 (cond (= op "play") [1 5]
                       (two-inlets op) [2 1]
                       :else [1 1])))
   :dynamic-io true
   :receive (fn [{:keys [state args inlet value] :as m}]
              (let [op (op-of args)
                    ;; what goes out for the tree t on the left and r on the right
                    send (fn [st t r]
                           (try (let [x (transform op (rest args) r t)
                                      ;; joined voices whose bars do not last alike: said on the box (⚠), not mended (#650)
                                      apart (when (#{"par" "seq"} op) (seq (ct/misaligned x)))]
                                  {:state (if apart (assoc st :warning (str "its voices are barred apart: " (str/join "; " apart))) (dissoc st :warning))
                                   ;; the result remembers which tree box the tree comes from (a loop back to it is seen)
                                   :out [[0 (if (and (mt/node? x) (:from (meta t))) (vary-meta x merge (select-keys (meta t) [:from :ghost])) x)]]})
                                (catch :default e {:state st :effects [[:print (str "mt " op ": " (.-message e))]]})))]
                (cond
                  (= op "play") (play m)
                  ;; a tree is material: once one has come on the left, the right inlet makes it again too
                  ;; (a second tree for par and seq, an interval for transpose…; docs/conventions.md, #650)
                  (and (= inlet 1) (mt/tree? (:l state)))
                  (send (assoc state :r value) (:l state) value)
                  (= inlet 1) {:state (assoc state :r value)}
                  (mt/tree? value) (send (assoc state :l value) value (:r state))
                  :else {:state state})))})
