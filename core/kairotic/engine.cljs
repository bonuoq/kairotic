;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · engine
;; Makes the patch work without knowing anything about concrete classes: it asks everything of the
;; component registry (kairotic.components). It routes outlets along the lines, keeps a queue of
;; future messages and processes everything a little ahead of the AudioContext clock, so that
;; sound effects are scheduled at the exact instant (`at`).
;; What is sounding lives in this tab and does not enter the history of the work.
;;
;; Messages and time (Study 21): messages travel whenever something sends them — a click, a gesture,
;; a data box that changed — with or without ▶. ▶ starts what needs a clock: the sound (audio nodes) and
;; time (the queue of future messages: metro, ramp, mt play, loadbang). A message that comes back to
;; the same box too many times in one instant is a loop without time: it is cut, and said so.

(ns kairotic.engine
  (:require [clojure.string :as str]
            [kairotic.components :as comp]
            [kairotic.canvas :as cv]
            [kairotic.span :as span]))

(defonce ctx* (atom nil))
(defn ctx [] (or @ctx* (reset! ctx* (js/AudioContext.))))
(defn now [] (.-currentTime (ctx)))

(defonce rt (atom {:on false :shows {} :prints []}))

;; Safe mode (a page that froze last time): held, the engine delivers no message, runs no task and does not start —
;; the work can be opened, read and changed, and nothing in it runs (the page sets it; reloading leaves it).
(defonce held (atom false))

(def lookahead 0.12)

;; compatibility with code that already used these functions from the engine
(def klass comp/klass)
(def args-of comp/args-of)
(def num-of comp/num-of)

(defn def-of [p id] (comp/lookup (comp/klass (get-in p [:boxes id :text]))))
(defn audio? [p id] (boolean (:audio (def-of p id))))

;; ───────── sub-patches: the engine works on a flat patch ─────────
;; Every embedded `patch` box and every instance of an abstraction is replaced by its boxes, with
;; ids prefixed by the path (:b5 inside :b2 → :b2.b5). A line to port i of a sub-patch goes to its
;; i-th inlet box, and a line from port o comes from its o-th outlet box.

(def max-depth 8)

(defn flat-id
  "The id of box `id` of the sub-patch at `path` in the flat patch."
  [path id]
  (if (empty? path) id (keyword (str (str/join "." (map name path)) "." (name id)))))

(defn substitute
  "$1 $2 … in a box text → the words written after the class of the instance."
  [text words]
  (str/replace (str text) #"\$(\d)"
               (fn [[_ n]] (or (get words (dec (js/parseInt n 10))) "0"))))

(defn line-ref
  "The line a `patch @name` box uses (discussion #117) — or a `grove @name`, any class that can use a line
   (kairotic.components/at-ref) —: name, or nil for any other box. An `agent` box (issue #269) uses the line its
   content was built in, kept in its data once it has been built."
  [b]
  (or (comp/at-ref (:text b))
      (when (= "agent" (comp/klass (:text b)))
        (let [l (get-in b [:data :line])] (when (and (string? l) (seq l)) l)))))

;; ───────── the agent box (issue #269) ─────────
;; Its content is a line Claude builds; around it the engine adds one more inlet and one more outlet, last
;; (the content's own come first): what reaches the last inlet is a request, which the content's box
;; agent-core passes to the page as the effect [:agent-ask request]; what the page says of the build
;; (:building, :built, [:error "…"]) comes back to agent-core as a task's outcome and leaves by the last outlet.

(def agent-far 1e9)   ; where the agent's own ports sit, so that they are numbered after the content's

(defn agent-ports
  "The content of an agent box with its own request inlet and state outlet, last."
  [inner]
  (-> (or inner {:boxes {} :lines []})
      (update :boxes assoc
              :agent-ask {:text "inlet" :x agent-far :y 0}
              :agent-core {:text "agent-core" :x agent-far :y 40}
              :agent-state {:text "outlet" :x agent-far :y 80})
      (update :lines (fn [ls] (into (vec ls) [[:agent-ask 0 :agent-core 0] [:agent-core 0 :agent-state 0]])))))

;; how the page reads a line used as a sub-patch: (fn [box] patch) — the page knows the lines and their
;; histories; the engine only asks
(defonce line-resolver (atom nil))

(defn inner-patch
  "The patch inside a box: the data of an embedded `patch`, the line a `patch @name` uses, or the :patch
   of an abstraction with its $-arguments filled in. nil for any other box."
  [b]
  (let [k (comp/box-class (:text b)) d (comp/lookup k)]
    (cond
      (= k "agent") (agent-ports (when (line-ref b) (when-let [f @line-resolver] (f b))))
      (and (= k "patch") (line-ref b)) (or (when-let [f @line-resolver] (f b)) {:boxes {} :lines []})
      (= k "patch") (or (:data b) {:boxes {} :lines []})
      (map? (:patch d)) (let [words (vec (rest (str/split (str/trim (str (:text b))) #"\s+")))]
                          (update (:patch d) :boxes
                                  (fn [bs] (into {} (for [[id ib] bs] [id (update ib :text substitute words)])))))
      :else nil)))

(defn flatten-patch
  ([p] (flatten-patch p [] 0 nil))
  ([p path depth] (flatten-patch p path depth nil))
  ([p path depth lab]
   (let [subs (into {} (for [[id b] (:boxes p) :let [inner (when (< depth max-depth) (inner-patch b))] :when inner]
                         [id inner]))
         ports (into {} (for [[id inner] subs] [id (comp/patch-ports inner)]))
         ;; the boxes of a lab~'s line know it (:lab, the flat id of the lab~ box): the audio of its faust~ boxes can be
         ;; one program (kairotic.faust, #650)
         flats (for [[id inner] subs
                     :let [b (get-in p [:boxes id]) lab? (= "lab~" (comp/klass (:text b)))
                           f (flatten-patch inner (conj path id) (inc depth) (if lab? (flat-id path id) lab))]]
                 ;; a lab~ muted (S and M, #650): the outlet~ boxes of its own patch are silent, what is inside sounds on
                 (if (and lab? (:mute b))
                   (update f :boxes (fn [bs] (reduce (fn [bs x] (let [k (flat-id (conj path id) x)]
                                                                  (if (= "outlet~" (comp/klass (get-in bs [k :text]))) (assoc-in bs [k :muted] true) bs)))
                                                     bs (keys (:boxes inner)))))
                   f))
         own (into {} (for [[id b] (:boxes p) :when (not (contains? subs id))]
                        [(flat-id path id) (if lab (assoc b :lab lab) b)]))
         from (fn [a o] (if-let [pt (get ports a)]
                          (when-let [x (get (:outlets pt) o)] [(flat-id (conj path a) x) 0])
                          [(flat-id path a) o]))
         to (fn [b i] (if-let [pt (get ports b)]
                        (when-let [x (get (:inlets pt) i)] [(flat-id (conj path b) x) 0])
                        [(flat-id path b) i]))
         ;; the wires into a dac~ muted at it (#545): {:mute #{[from outlet inlet]}} on the dac~, here as flat lines
         muted (set (for [[id b] (:boxes p) :when (= "dac~" (comp/klass (:text b)))
                          :let [m (:mute b)] :when (coll? m)
                          [a o i] m :let [s (from a o) t (to id i)] :when (and s t)]
                      (into s t)))]
     {:boxes (apply merge own (map :boxes flats))
      :lines (vec (concat (keep (fn [[a o b i]] (let [s (from a o) t (to b i)] (when (and s t) (into s t)))) (:lines p))
                          (mapcat :lines flats)))
      :muted (into muted (mapcat :muted flats))})))

(defonce flat-cache (atom [nil nil]))

(defn flat
  "flatten-patch, remembered for the last patch (the engine asks for it on every tick)."
  [p]
  (let [[k v] @flat-cache]
    (if (identical? k p) v (let [f (flatten-patch p)] (reset! flat-cache [p f]) f))))

(defn patch [] (if-let [f (:patch-fn @rt)] (flat (f)) {:boxes {} :lines []}))

;; ───────── the patch as the audio sees it ─────────
;; A class may join boxes into one node of audio (the faust~ boxes of a lab~, compiled as one Faust program: #650,
;; measured in Study 87). It registers {:patch (fn [p] p2) :alias (fn [node id box] node2)}: :patch gives the patch the
;; audio is built from, where the joined boxes are one box and their lines go to its ports, with :aliases
;; {member-id group-id}; :alias makes, for each member, a node that holds no audio of its own and speaks to the
;; group's (its parameters, its values), so that messages and the patch still address the member. Messages keep
;; the patch as written: only the audio graph is joined.

(defonce audio-view (atom nil))

(defn audio-patch [p] (if-let [f (:patch @audio-view)] (or (try (f p) (catch :default e (js/console.error e) nil)) p) p))

;; ───────── audio ─────────

(defn dispose! [node]
  (try (when-let [f (get-in node [:def :audio :dispose])] (f node)) (catch :default e (js/console.error e)))
  (doseq [[n _] (:outlets node)] (try (.disconnect n) (catch :default _ nil))))

(defn updates? [d] (fn? (get-in d [:audio :update])))

(defn signature
  "What the audio graph depends on: [boxes lines texts]. A box whose class can :update itself is known
   by its class (and :key), so a new text does not rebuild it; its text goes in `texts` instead. A box joined
   into another's audio (audio-patch) is known by that one: [:alias group its-signature]."
  [p]
  (let [audio (for [[id b] (:boxes p) :let [d (comp/lookup (comp/klass (:text b)))] :when (:audio d)] [id b d])
        own (into (sorted-map)
                  (for [[id b d] audio]
                    [id [(if (updates? d) (comp/klass (:text b)) (:text b))
                         (when-let [f (get-in d [:audio :key])] (f (comp/box-info b)))]]))]
    [(into own (for [[m g] (:aliases p)] [m [:alias g (get own g)]]))
     (vec (filter (fn [[a _ b _]] (and (audio? p a) (audio? p b))) (:lines p)))
     (into (sorted-map) (for [[id b d] audio :when (updates? d)] [id (:text b)]))]))

(defn forget!
  "Forgets what a box holds while it sounds (its state and what it showed): after its text changes,
   the text is what counts."
  [id]
  (swap! rt (fn [r] (-> r (update :states dissoc id) (update :shows dissoc id)))))

(declare fresh-instant! message-time carry-out!)

(defn- answer?
  "Did :retext give a whole answer, as :receive does ({:state … :show … :out … :later …}), and not a bare state?"
  [r] (and (map? r) (contains? r :state) (every? #{:state :show :out :later} (keys r))))

(defn retext!
  "A box's text changes from old to new while it sounds. A class that can :retext keeps what it holds (a ramp on
   its way, a metro that ticks, a counter's count), fitted to its new arguments, and may show it, send it again (a
   euclid whose rhythm changed) and ask for its next moment again (a player at another tempo); any other class, or a new class, forgets it (forget!)."
  [id old new]
  (let [d (comp/lookup (comp/klass new)) f (:retext d) st (get-in @rt [:states id])]
    (if (and f (some? st) (= (comp/klass old) (comp/klass new)))
      (try (let [at (message-time) r (f {:state st :args (comp/args-for d new) :was (comp/args-for d old) :at (now)})]
             (if (answer? r)
               (do (fresh-instant!) (carry-out! (patch) id (if @held (dissoc r :out :later) r) at))
               (swap! rt assoc-in [:states id] r)))
           (catch :default e (js/console.error e) (forget! id)))
      (forget! id))))

(defonce solo (atom #{}))   ; the lab~ @name boxes in solo, by their flat ids (S, #650): listening only, not in the work

(defn related-lab?
  "Is lab l (a flat id) one of the labs in solo, inside one, or holding one? (Those sound while some are in solo.)"
  [l solos]
  (let [ln (name l)]
    (some (fn [s] (let [sn (name s)]
                    (or (= sn ln) (str/starts-with? ln (str sn ".")) (str/starts-with? sn (str ln ".")))))
          solos)))

(defn silent?
  "Is the outlet~ with flat id id of patch p silent: in a muted lab~, or in a lab~ apart from those in solo?"
  [p id solos]
  (let [b (get-in p [:boxes id])]
    (boolean (or (:muted b)
                 (and (seq solos) (:lab b) (not (related-lab? (:lab b) solos)))))))

(defn levels!
  "Lets the nodes that can go silent (an outlet~ of a muted lab~, or of one apart from those in solo, #650) know
   whether they are: a ramp of 10 ms to 0 or back to 1, no node made again (and no Faust compiled again). Only when
   the patch or the solo changed."
  [written]
  (when-not (and (identical? written (:levels-of @rt)) (identical? @solo (:solo-of @rt)))
    (swap! rt assoc :levels-of written :solo-of @solo)
    (doseq [[id node] (:nodes @rt) :let [g (:g node)] :when (and g (= "outlet~" (comp/klass (:text node))))]
      (let [want (if (silent? written id @solo) 0 1)]
        (when-not (= want (:level node 1))
          (try (.setTargetAtTime (.-gain g) want (now) 0.01) (catch :default e (js/console.error e)))
          (swap! rt assoc-in [:nodes id :level] want))))
    ;; a wire into a dac~ with its M on (#545): its own gain, at 0
    (doseq [[l {:keys [g level]}] (:wire-gains @rt) :let [want (if (contains? (:muted written) l) 0 1)]
            :when (not= want level)]
      (try (.setTargetAtTime (.-gain g) want (now) 0.01) (catch :default e (js/console.error e)))
      (swap! rt assoc-in [:wire-gains l :level] want))))

(defn sync!
  "Fits the audio nodes to the patch: creates the missing ones, removes those left over or changed,
   redoes the connections, and tells the nodes that :update themselves about a new text."
  []
  (let [written (patch) p (audio-patch written) [boxes lines texts :as s] (signature p) old (:signature @rt)]
    (when (not= (take 2 s) (take 2 old))
      (swap! rt dissoc :levels-of)   ; new nodes learn whether they are silent (levels!)
      (doseq [[id node] (:nodes @rt) :when (not= (get boxes id) (:signature node))]
        (dispose! node)
        (swap! rt update :nodes dissoc id))
      (doseq [[id sig] boxes :when (and (not (get-in @rt [:nodes id])) (not (contains? (:aliases p) id)))]
        (let [b (get-in p [:boxes id]) d (comp/lookup (comp/klass (:text b)))]
          (try
            ;; :create gets the box (text, args, data) with its id and its current state
            (when-let [node ((get-in d [:audio :create]) (ctx) (assoc (comp/box-info b) :id id :state (get-in @rt [:states id])) (:env @rt))]
              (swap! rt assoc-in [:nodes id] (assoc node :signature sig :def d :text (:text b))))
            (catch :default e (js/console.error "could not create the audio of" (str id) e)))))
      ;; the members of a joined node, after it: each speaks to the group's audio
      (doseq [[m g] (:aliases p) :when (not (get-in @rt [:nodes m]))]
        (when-let [gn (get-in @rt [:nodes g])]
          (try (when-let [node ((:alias @audio-view) gn m (get-in written [:boxes m]))]
                 (swap! rt assoc-in [:nodes m] (assoc node :signature (get boxes m))))
               (catch :default e (js/console.error "could not join the audio of" (str m) e)))))
      (doseq [[_ node] (:nodes @rt) [n _] (:outlets node)] (try (.disconnect n) (catch :default _ nil)))
      (doseq [[_ {:keys [g]}] (:wire-gains @rt)] (try (.disconnect g) (catch :default _ nil)))
      (swap! rt assoc :wire-gains {})
      (doseq [[a o b i :as l] lines]
        (let [[sn so] (get-in @rt [:nodes a :outlets o]) [dn di] (get-in @rt [:nodes b :inlets i])
              ;; a wire into a dac~ goes through a gain of its own, so that its M is a ramp, not a new graph (#545)
              to-dac? (= "dac~" (comp/klass (get-in p [:boxes b :text])))
              g (when (and sn dn to-dac? (not (instance? js/AudioParam dn)))
                  (let [g (.createGain (ctx)) m (contains? (:muted written) l)]
                    (set! (.. g -gain -value) (if m 0 1))
                    (swap! rt assoc-in [:wire-gains l] {:g g :level (if m 0 1)})
                    g))]
          ;; an inlet can also be an AudioParam (a frequency, a gain): the signal is added to its value
          (when (and sn dn) (try (cond g (do (.connect sn g so) (.connect g dn 0 di))
                                       (instance? js/AudioParam dn) (.connect sn dn so)
                                       :else (.connect sn dn so di))
                                 (catch :default e (js/console.error e))))))
      ;; every node learns which of its inlets receive a signal (osc~ and gain~ then let it take over)
      (doseq [[id node] (:nodes @rt) :let [f (get-in node [:def :audio :wired])] :when f]
        ;; only lines that carry a signal: a message line (a msg, a number) into gain~'s right inlet sets it, it does not take over
        (try (f node (set (keep (fn [[a o b i]] (when (and (= b id) (get-in @rt [:nodes a :outlets o])) i)) lines))) (catch :default e (js/console.error e))))
      (swap! rt update :states (fn [ss] (into {} (filter (fn [[id _]] (get-in written [:boxes id])) ss)))))
    ;; a new text for a node that updates itself: no new node, the node takes the new arguments
    (when (not= (nth s 2) (nth old 2 nil))
      (doseq [[id text] texts :let [node (get-in @rt [:nodes id])] :when (and node (not= text (:text node)))]
        (forget! id)
        (swap! rt assoc-in [:nodes id :text] text)
        (try ((get-in node [:def :audio :update]) node (assoc (comp/box-info (get-in p [:boxes id])) :id id) (now))
             (catch :default e (js/console.error e)))))
    (levels! written)
    (swap! rt assoc :signature s)))

(defn print!
  "Something to write in the REPL at instant at; label: the name of the print box that wrote it (print out0)."
  ([at x] (print! at x nil))
  ([at x label] (swap! rt update :prints (fn [ps] (conj (vec (take-last 200 ps)) (if label [at x label] [at x]))))))

;; ───────── tasks: what a box asks of the world, outside its pure logic ─────────
;; A component declares :tasks {k (fn [x box] promise)}, as an audio component declares :audio :effects.
;; Its :receive asks for one with the effect [k x]; the engine runs it and the outcome comes back to the
;; same box on inlet :task, as {:task k :arg x :value v} or {:task k :arg x :error "…"}, one more
;; message: what the box does with it (:out, :show, :state, :effects [[:keep d]]) stays in its pure logic.
;; It works with or without ▶, and what it finds lives in this tab, like what is sounding: only [:keep d]
;; turns it into a gesture of the work (the data of the box, in the history, the same for everyone).

(def ^:dynamic *remote*
  "True while a message that another performer played (a jam) is delivered here: what it makes is
   theirs to keep, so [:keep …] from it is not written again by this tab."
  false)

(declare inject!)

(defn arrive!
  "The outcome of a task reaches its box on inlet :task, now (it came from outside: there is no instant
   of the score to wait for). A box that was deleted meanwhile gets nothing."
  [id value remote?]
  (when-let [f (:patch-fn @rt)]
    (binding [*remote* remote?]
      (try (inject! f id :task value) (catch :default e (js/console.error e)))
      ;; (the page draws what the box now shows: while the engine is stopped nothing else would)
      (when-let [f (:arrived-hook @rt)] (f id)))))

(defn task-of
  "The task k of box id, or nil. Only a class that declares a task of that name sends the engine to the
   patch to find out (an effect of an audio box while ■ falls here too, and often)."
  [id k]
  (when (some (fn [d] (contains? (:tasks d) k)) (vals @comp/registry))
    (get-in (def-of (patch) id) [:tasks k])))

(defn wired
  "What the outlets of box id reach in patch p: [{:outlet o :inlet i :id to :class \"faust~\" :text … :data …} …],
   for a task that needs to know what it drives (realize~ learns the faust~ it plays)."
  [p id]
  (vec (for [[a o b i] (:lines p) :when (= a id) :let [t (get-in p [:boxes b])] :when t]
         (assoc (comp/box-info t) :outlet o :inlet i :id b :class (comp/klass (:text t))))))

(defn run-task! [id f k x]
  (when-not @held
  (let [remote? *remote*
        p (patch)
        box (assoc (comp/box-info (get-in p [:boxes id])) :id id :state (get-in @rt [:states id]) :wired (wired p id))]
    (-> (js/Promise.resolve nil)
        (.then (fn [_] (f x box)))
        (.then (fn [v] (arrive! id {:task k :arg x :value v} remote?))
               (fn [e] (arrive! id {:task k :arg x :error (str (or (.-message e) e))} remote?)))))))

(defn effect! [id [k x label] at]
  (cond
    (= k :print) (print! at x label)
    ;; a box keeps what it found (a task's outcome) as its data: a gesture of whoever made it happen
    (= k :keep) (when-not *remote* (when-let [f (:effect-hook @rt)] (f id [k x label] at)))
    ;; a take kept for whoever played it (discussion #289): only where it was played, not in a jam's other pages
    (= k :take) (when-not *remote* (when-let [f (:effect-hook @rt)] (f id [k x] at)))
    ;; a timeline box asked to write (its keys, or where its lines stand as their pins): a gesture, not from a jam
    (= k :timeline-keep) (when-not *remote* (when-let [f (:effect-hook @rt)] (f id [k x] at)))
    ;; effects for the page (a tree box asked to change its data: that is a gesture of the work; a presets
    ;; box asked to recall, morph or generate: issue #35; a timeline moved its lines: #172)
    (#{:tree-edit :tree-set :tree-ghost :lens-set :canvas-edit :presets :sample :timeline} k) (when-let [f (:effect-hook @rt)] (f id [k x] at))
    ;; an agent box asked to build (issue #269): whoever sent the request pays for it, so not from a jam
    (= k :agent-ask) (when-not *remote* (when-let [f (:effect-hook @rt)] (f id [k x] at)))
    ;; on its audio node (the common case, many per second: looked up first)
    (get-in @rt [:nodes id :def :audio :effects k])
    (let [node (get-in @rt [:nodes id])]
      (try ((get-in node [:def :audio :effects k]) node x at) (catch :default e (js/console.error e))))
    :else
    (when-let [f (task-of id k)] (run-task! id f k x))))

;; ───────── messages ─────────

(defonce tree-bufs (atom {}))   ; box → [tree buffer]: a tree turned into a buffer once, not on every tick

(defn tree-buffer
  "The buffer of the musical tree a canvas or score shows (Study 23): one stroke per note."
  [id tree]
  (let [[t b] (get @tree-bufs id)]
    (if (identical? t tree)
      b
      (let [b (when-let [f @comp/tree-buffer] (try (f tree) (catch :default _ nil)))]
        (swap! tree-bufs assoc id [tree b])
        b))))

(defn buffer-of
  "The canvas connected to the right inlet of a box: [id data]. A box that shows a musical
   tree gives that tree as its buffer, so a reader~ plays what the score shows."
  [p id]
  (some (fn [[a _ b i]]
          (cond
            (not (and (= b id) (= i 1))) nil
            ;; a ring is what it keeps now (the state of its box), for the boxes that read messages from it
            (= "ring" (comp/klass (get-in p [:boxes a :text])))
            (when (#{"reader" "writer"} (comp/klass (get-in p [:boxes id :text])))
              [a (or (get-in @rt [:states a])
                     (span/ring (comp/num-of (first (comp/args-of (get-in p [:boxes a :text]))))))])
            ;; a ring~ is its node (kairotic.ringaudio): the reader~ and writer~ on it take a slot there
            (= "ring~" (comp/klass (get-in p [:boxes a :text])))
            (when (#{"reader~" "writer~"} (comp/klass (get-in p [:boxes id :text])))
              [a (get-in @rt [:nodes a :ring])])
            ;; an outlet (a port of a grove @, #650): the tree that last went through it
            (and (= "outlet" (comp/klass (get-in p [:boxes a :text]))) (get-in @rt [:states a :tree]))
            [a (tree-buffer a (get-in @rt [:states a :tree]))]
            (#{"canvas" "sample" "tree"} (comp/klass (get-in p [:boxes a :text])))
            ;; a tree box is its tree (discussion #92); a canvas, the tree it shows, else its buffer
            (let [k (comp/klass (get-in p [:boxes a :text]))
                  tree (if (= "tree" k)
                         (:tree (get-in p [:boxes a :data]))
                         (get-in @rt [:states a :tree]))]
              [a (or (when tree (tree-buffer a tree))
                     (when (= "tree" k) cv/empty)
                     (get-in p [:boxes a :data]) (:empty (comp/model-of (get-in p [:boxes a]))) cv/empty)])))
        (:lines p)))

(defn show! [id at v]
  (swap! rt update-in [:shows id] (fn [q] (conj (vec (take-last 31 q)) [at v]))))

(defn shown-at
  "The last thing a box showed up to instant `t`: [at value] or nil."
  [id t]
  (last (filter (fn [[at _]] (<= at t)) (get-in @rt [:shows id]))))

(defn enqueue! [at id inlet value]
  (swap! rt update :queue (fn [q] (vec (sort-by first (conj (or q []) [at id inlet value]))))))

(defonce counter (atom 0))
(defonce visits (atom {}))          ; box → messages it got in this instant
(def loop-limit 100)

(defn fresh-instant! [] (reset! counter 0) (reset! visits {}))

(defn loop-cut!
  "Stops a message that came back to the same box too many times in one instant (a loop without time)."
  [id at]
  (when-not (contains? (:loops @rt) id)
    (swap! rt update :loops (fnil conj #{}) id)
    (print! at (str "loop cut at " (name id) ": a message came back to it " loop-limit
                    " times in one instant. A loop needs time (metro, a delay) or a box that only sends what changed."))))

;; ───── probes (discussion #183): what goes out of the outlets someone is watching ─────
;; The page puts a probe on a wire; what is watched is the outlet it leaves from ([box outlet], flat ids), since
;; every wire from one outlet carries the same messages. With no probe, nothing is kept.

(defonce probes (atom #{}))      ; #{[flat-id outlet]}
(defonce probe-seen (atom {}))   ; [flat-id outlet] → {:v last value :at its instant :n how many :times [ms …]}

(defn probe!
  "Something left outlet o of box id: kept if that outlet is watched."
  [id o v at]
  (when (and (seq @probes) (contains? @probes [id o]))
    (let [t (.now js/performance)]
      (swap! probe-seen update [id o]
             (fn [s] {:v v :at at :n (inc (:n s 0))
                      ;; the times of the last ones, for a rate over the last second
                      :times (conj (vec (take-last 99 (:times s))) t)})))))

;; ^:hot before the class makes every inlet hot, in any box (#650, docs/conventions.md): a value on
;; another inlet sends the last value that came on the left again, as pak does in Max. The boxes of
;; clojure.core read ^:hot themselves (:corefn), so the engine leaves them alone. Orders (keywords) are
;; not kept: only data is sent again.
(defonce hot-last (atom {}))          ; flat id → the last value its left inlet got

(defn hot-box?
  "Whether the engine makes every inlet of this box hot: ^:hot written before a class that does not read it."
  [d text]
  (and (not (:corefn d)) (str/starts-with? (str/trim (str text)) "^") (contains? (comp/meta-flags text) :hot)))

(declare deliver!)

(defn carry-out!
  "What box id answered: its state, what it shows, its effects, its messages to itself and what it sends."
  [p id r at]
  (when (map? r)
    (when (contains? r :state) (swap! rt assoc-in [:states id] (:state r)))
    (when (contains? r :show) (show! id at (:show r)))
    (doseq [e (:effects r)] (effect! id e at))
    (doseq [[at2 inl v] (:later r)] (enqueue! at2 id inl v))
    (doseq [[o v] (:out r)]
      (probe! id o v at)
      (doseq [[a oo bb ii] (:lines p) :when (and (= a id) (= oo o))]
        (deliver! p bb ii v at)))))

(defn deliver!
  "Value reaches inlet `inlet` of box id at instant `at`. `hand?`: a person gave it to this very box (a press on it, the
   REPL), and no line brought it: :receive reads it as :hand."
  ([p id inlet value at] (deliver! p id inlet value at false))
  ([p id inlet value at hand?]
  (cond
    @held nil
    (>= (swap! counter inc) 20000)
    (when (= 20000 @counter) (print! at "too many messages in one instant (20000): the rest are not delivered"))
    (> (get (swap! visits update id (fnil inc 0)) id) loop-limit)
    (loop-cut! id at)
    :else
    (when-let [b (get-in p [:boxes id])]
      (let [d (comp/lookup (comp/klass (:text b)))]
        (when-let [f (:receive d)]
          (let [[bid bdata] (when (:reads-buffer d) (buffer-of p id))
                r (try (f {:id id :state (get-in @rt [:states id]) :args (comp/args-for d (:text b)) :text (:text b) :data (:data b)
                           :inlet inlet :value value :at at :hand hand? :buffer bdata :buffer-id bid})
                       (catch :default e
                         {:effects [[:print (str (comp/klass (:text b)) " " (name id) ": " (or (.-message e) e))]]}))]
            (carry-out! p id r at)
            (when (hot-box? d (:text b))
              (cond (and (= inlet 0) (not (keyword? value))) (swap! hot-last assoc id value)
                    (and (number? inlet) (pos? inlet) (contains? @hot-last id))
                    (deliver! p id 0 (get @hot-last id) at))))))))))

(defn report!
  "From the sound back to the messages: an audio node gives its own box a value it found (a level, a
   block of samples, an error). It reaches the box's :receive on inlet :audio at instant `at` (the time
   of the sound it was found in), as one more message of the queue, so what the box does with it (:out,
   :show, :state) stays in its pure logic. Only while the engine runs, and only for a box that sounds."
  [id value at]
  (when (and (:on @rt) (get-in @rt [:nodes id]))
    (enqueue! (if (number? at) at (now)) id :audio value)))

(reset! comp/audio-report report!)

;; an audio node asks the page for something itself (a recording to keep as the data of its box), even
;; when the engine has just stopped and no message can reach its box any more
(reset! comp/audio-effect (fn [id e] (effect! id e (now))))

(defn feed!
  "Audio nodes that read a buffer (:audio :feed) get it again whenever it changes."
  []
  (let [p (patch)]
    (doseq [[id node] (:nodes @rt) :let [f (get-in node [:def :audio :feed])] :when (and f (:fed node))]
      (let [[_ data] (buffer-of p id)]
        ;; by value: the same canvas rebuilt (the history recomputed after any change) is not new
        (when-not (or (identical? data @(:fed node)) (= data @(:fed node)))
          (reset! (:fed node) data)
          (try (f node data) (catch :default e (js/console.error e))))))))

(defn tick! []
  (when (:on @rt)
    (try
      (sync!)
      (feed!)
      (when-let [f @comp/after-feed] (try (f (patch) (:nodes @rt) (:signature @rt)) (catch :default e (js/console.error e))))
      ;; Each instant of the queue is an instant of its own for the loop guard (fresh-instant!): what counts as a
      ;; loop without time is a box reached again and again from one instant. A page that was busy for a while
      ;; (a long redraw, a slow machine) finds many instants due at once (a features~ reports 150 values a second),
      ;; and counted as one they cut the box that got them as a loop, dropping the rest, its own :later included.
      ;; A report (inlet :audio) keeps the time of the sound it was found in, even when it comes late: it says
      ;; when something was heard. Anything else due in the past happens now.
      (let [limit (+ (now) lookahead) p (patch)]
        (loop [n 0 prev nil]
          (let [e (first (:queue @rt))]
            (when (and e (<= (first e) limit) (< n 20000))
              (swap! rt update :queue (fn [q] (vec (rest q))))
              (let [[at id inl v] e]
                (when-not (= at prev) (fresh-instant!))
                (deliver! p id inl v (if (= inl :audio) at (max at (now)))))
              (recur (inc n) (first e))))))
      (catch :default ex (js/console.error ex)))))

(defn running? [] (boolean (:on @rt)))

;; ───────── output: one input per channel of the sound card ─────────
;; Every channel has its own mono input (dac~ 1 → channel 1); they meet in a merger, go through the
;; master gain and, in stereo, through a gentle compressor. The sound card's channels are used if it
;; has more than two.

(defn explicit! [node n interpretation]
  (set! (.-channelCount node) n)
  (set! (.-channelCountMode node) "explicit")
  (set! (.-channelInterpretation node) interpretation))

(defn output! [ac]
  (let [dest (.-destination ac)
        n (max 2 (min 32 (or (.-maxChannelCount dest) 2)))]
    (try (explicit! dest n "discrete") (catch :default _ nil))
    (let [n (or (.-channelCount dest) 2)
          merger (.createChannelMerger ac n)
          master (.createGain ac)
          silent (.createGain ac)
          ins (vec (for [i (range n)]
                     (let [g (.createGain ac)] (explicit! g 1 "speakers") (.connect g merger 0 i) g)))]
      (set! (.. master -gain -value) 0.8)
      (set! (.. silent -gain -value) 0)
      (explicit! master n "discrete")
      (.connect merger master)
      (if (= n 2)
        (let [c (.createDynamicsCompressor ac)] (.connect master c) (.connect c dest) {:master master :comp c :ins ins :n n :silent silent})
        (do (.connect master dest) {:master master :ins ins :n n :silent silent})))))

(defn start!
  "Starts the engine (if it was not running). With `loadbang?`, fires the loadbang boxes."
  [patch-fn loadbang?]
  (when-not @held
  (let [ac (ctx)]
    (.resume ac)
    (when-not (:on @rt)
      (let [{:keys [master] :as out} (output! ac)]
        ;; the state boxes got from messages before ▶ (a tree kept by mt play) stays
        (swap! rt assoc :on true :patch-fn patch-fn :nodes {} :queue [] :signature nil
               :master master :out out :prints []
               :env {:master master :channels (:n out) :silent (:silent out)
                     :channel (fn [i] (get (:ins out) i))})
        (sync!)
        (swap! rt assoc :timer (js/setInterval tick! 25))))
    (when loadbang?
      (let [p (patch) at (+ (now) 0.05)]
        (fresh-instant!)
        (doseq [[id b] (:boxes p) :when (= "loadbang" (comp/klass (:text b)))]
          (deliver! p id 0 :bang at)))))))

(defn stop! []
  (when (:on @rt)
    (js/clearInterval (:timer @rt))
    (doseq [[_ node] (:nodes @rt)] (dispose! node))
    (doseq [[_ {:keys [g]}] (:wire-gains @rt)] (try (.disconnect g) (catch :default _ nil)))
    (try (.disconnect (:master @rt)) (catch :default _ nil))
    (swap! rt assoc :on false :queue [] :nodes {} :states {} :signature nil :wire-gains {})))

(defn message-time [] (if (:on @rt) (+ (now) 0.03) (now)))

(defn inject!
  "A gesture (or the REPL) sends a message to a box right now. It travels with or without ▶; without it
   there is no sound and no time (what a box asks for later only happens with ▶ on). `hand?`: given by a person to
   this box (:hand in its :receive), and not by the page."
  ([patch-fn id inlet value] (inject! patch-fn id inlet value false))
  ([patch-fn id inlet value hand?]
  (swap! rt assoc :patch-fn patch-fn :loops #{})
  (when (:on @rt) (sync!))
  (fresh-instant!)
  (deliver! (patch) id inlet value (message-time) hand?)))

(defn emit!
  "A box sends a value out of its outlet o, as if it had produced it (a data box that changed)."
  [patch-fn id o value]
  (swap! rt assoc :patch-fn patch-fn)
  (when (:on @rt) (sync!))
  (fresh-instant!)
  (let [p (patch) at (message-time)]
    (probe! id o value at)
    (doseq [[a oo bb ii] (:lines p) :when (and (= a id) (= oo o))]
      (deliver! p bb ii value at))))

(defn emit-to!
  "Like emit!, but only along the lines from outlet o that reach one of `targets` ([box inlet] pairs):
   a value sent again only where it is needed (a new line, a box that changed)."
  [patch-fn id o value targets]
  (swap! rt assoc :patch-fn patch-fn)
  (when (:on @rt) (sync!))
  (fresh-instant!)
  (let [p (patch) at (message-time)]
    (probe! id o value at)
    (doseq [[a oo bb ii] (:lines p) :when (and (= a id) (= oo o) (contains? targets [bb ii]))]
      (deliver! p bb ii value at))))

(defn node [id] (get-in @rt [:nodes id]))

(defn take-prints!
  "The prints whose instant has already arrived (and removes them from the queue)."
  []
  (let [t (now) [due later] ((juxt filter remove) (fn [[at _]] (<= at t)) (:prints @rt))]
    (when (seq due) (swap! rt assoc :prints (vec later)))
    due))
