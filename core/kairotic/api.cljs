;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · api
;; What a component that does not live in the core may use. Packages (@kairotic/synth, …) and
;; components written in a work use these functions instead of the core's own modules, so the core
;; can change inside without breaking them. Inside a component source this namespace is `api`.
;;
;; The API has a version: a package declares the one it was written for ({:api 1}). A change that
;; breaks a function here raises the major version; adding functions does not.

(ns kairotic.api
  (:require [clojure.string :as str]
            [clojure.edn :as edn]
            [kairotic.components :as comp]
            [kairotic.canvas :as cv]
            [kairotic.code :as code]
            [kairotic.patterns :as pat]
            [kairotic.structure :as st]
            [kairotic.follow :as fl]
            [kairotic.paths :as paths]
            [kairotic.mt :as mt]
            [kairotic.motif :as motif]))

(def version 1)

;; ───────── numbers ─────────

(defn clamp "x between a and b (in either order)." [x a b] (comp/clamp x a b))
(defn nice "A value rounded to a sensible precision for display and sending." [v] (comp/nice v))
(defn num-of "A number from a message: the number itself, or the first of a list (else nil)." [v] (comp/num-of v))
(defn to-unit "v between lo and hi as 0…1 (logarithmic with log?)." [v lo hi log?] (comp/to-unit v lo hi log?))
(defn from-unit "0…1 back to lo…hi (logarithmic with log?)." [u lo hi log?] (comp/from-unit u lo hi log?))

(defn padded
  "The numbers written in a box text, the missing ones taken from defaults: (padded [20] [10 100]) → [20 100]."
  [args defaults]
  (let [ns (filterv number? args)] (vec (take (count defaults) (concat ns (drop (count ns) defaults))))))

;; ───────── audio ─────────

(defn stereo-outlets
  "Two outlets (left, right) from a stereo AudioNode: [[splitter 0] [splitter 1]]."
  [ac node]
  (let [sp (.createChannelSplitter ac 2)] (.connect node sp) [[sp 0] [sp 1]]))

(defonce worklet-modules (atom {}))   ; [AudioContext name] → Promise

(defn worklet-ready
  "Promise that resolves when the AudioWorklet code `source` is loaded in `ac` under `name` (once per
   context, whoever asks first). `source` is JavaScript that calls registerProcessor(name, …)."
  [ac name source]
  (let [k [ac name]]
    (or (get @worklet-modules k)
        (let [url (js/URL.createObjectURL (js/Blob. #js [source] #js {:type "application/javascript"}))
              p (.addModule (.-audioWorklet ac) url)]
          (swap! worklet-modules assoc k p)
          p))))

(defn worklet-node
  "Promise of an AudioWorkletNode of processor `name` (defined in `source`) with these options."
  [ac name source opts]
  (.then (worklet-ready ac name source)
         (fn [_] (js/AudioWorkletNode. ac name (clj->js opts)))))

(defn param "The AudioParam `k` of an AudioWorkletNode." [w k] (.get (.-parameters w) k))

;; ───────── from the sound back to the messages ─────────
;; An audio node cannot send messages itself: it reports what it finds to its own box, whose :receive
;; gets it on inlet :audio and decides what to send (:out), show (:show) or keep (:state).

(defn report!
  "From an audio node: gives box `id` (the :id of the box its :create got) a value found in the sound.
   It arrives at the box's :receive as {:inlet :audio :value value :at at}, at instant `at` (an
   AudioContext time; now if nil). Only while the engine runs."
  [id value at]
  (when-let [f @comp/audio-report] (f id value at)))

(defn effect!
  "From an audio node: an effect of box `id` for the page, such as [:sample [:set d]] (keep a recording
   as the data of the box). Unlike report!, it also works when the engine has just stopped."
  [id e]
  (when-let [f @comp/audio-effect] (f id e)))

(def tap-source
  "class KairoticTap extends AudioWorkletProcessor {
  // Listens to its input and hands it to the page every `hop` samples, in one of three forms:
  //  frames  — the last `size` samples of each channel, oldest first
  //  summary — for each channel its last sample, its level (rms) and its peak over the last `size`
  //  trace   — for each channel `columns` pairs [min, max] over `size` samples, starting at the first
  //            rising zero crossing of the older half of a ring of 2 × size (a steady picture of a
  //            periodic wave; where there is none, the newest `size` samples)
  // with the AudioContext time of the last sample. No output: the input connected to it keeps it
  // running. A message {size, hop, columns} changes them; {active: false} stops handing (true starts again,
  // from the next hop: frames with size = hop then hold only samples heard since); {flush: true} hands at
  // once the samples heard since the last hand-over (frames only), marked last.
  constructor(o) {
    super();
    const p = (o && o.processorOptions) || {};
    this.C = Math.max(1, p.channels | 0 || 1);
    this.mode = p.mode || 'frames';
    this.active = p.active !== false;
    this.columns = Math.max(2, p.columns | 0 || 128);
    this.resize(p.size | 0 || 2048, p.hop | 0 || 1024);
    this.port.onmessage = (e) => {
      const d = e.data || {};
      if (d.columns) this.columns = Math.max(2, Math.min(2000, d.columns | 0));
      if (d.size || d.hop) this.resize(d.size | 0 || this.size, d.hop | 0 || this.hop);
      if (d.flush) {
        const data = [];
        for (let c = 0; c < this.C; c++) data.push(this.ordered(c).slice(this.R - Math.min(this.count, this.R)));
        this.port.postMessage({ data, at: currentTime, sr: sampleRate, last: true }, data.map((x) => x.buffer));
        this.count = 0;
      }
      if (d.active !== undefined) { if (d.active && !this.active) this.count = 0; this.active = !!d.active; }
    };
  }
  resize(size, hop) {
    this.size = Math.max(16, Math.min(1 << 17, size)); this.hop = Math.max(16, Math.min(1 << 17, hop));
    this.R = this.mode === 'trace' ? 2 * this.size : this.size;
    this.rings = []; for (let c = 0; c < this.C; c++) this.rings.push(new Float32Array(this.R));
    this.w = 0; this.count = 0;
  }
  ordered(c) {
    const r = this.rings[c], f = new Float32Array(this.R);
    f.set(r.subarray(this.w)); f.set(r.subarray(0, this.w), this.R - this.w);
    return f;
  }
  block() {
    const out = [];
    for (let c = 0; c < this.C; c++) {
      if (this.mode === 'summary') {
        const r = this.rings[c], N = this.R; let s = 0, pk = 0;
        for (let i = 0; i < N; i++) { const x = r[i]; s += x * x; const a = x < 0 ? -x : x; if (a > pk) pk = a; }
        out.push([r[(this.w + N - 1) % N], Math.sqrt(s / N), pk]);
      } else if (this.mode === 'trace') {
        const f = this.ordered(c), S = this.size, K = this.columns;
        let t = S;
        for (let i = 1; i < S; i++) if (f[i - 1] <= 0 && f[i] > 0) { t = i; break; }
        const col = new Float32Array(2 * K);
        for (let k = 0; k < K; k++) {
          const a = t + Math.floor(k * S / K), b = Math.max(a + 1, t + Math.floor((k + 1) * S / K));
          let lo = Infinity, hi = -Infinity;
          for (let i = a; i < b && i < f.length; i++) { const x = f[i]; if (x < lo) lo = x; if (x > hi) hi = x; }
          col[2 * k] = lo === Infinity ? 0 : lo; col[2 * k + 1] = hi === -Infinity ? 0 : hi;
        }
        out.push(col);
      } else out.push(this.ordered(c));
    }
    return out;
  }
  process(inputs) {
    const inp = inputs[0] || [];
    const n = inp[0] ? inp[0].length : 128;
    for (let i = 0; i < n; i++) {
      for (let c = 0; c < this.C; c++) { const ch = inp[c] || inp[0]; this.rings[c][this.w] = ch ? ch[i] : 0; }
      this.w = (this.w + 1) % this.R;
      if (++this.count >= this.hop) {
        this.count = 0;
        if (!this.active) continue;
        const data = this.block();
        this.port.postMessage({ data, at: currentTime + (i + 1) / sampleRate, sr: sampleRate, last: false },
                              data.filter((d) => d instanceof Float32Array).map((d) => d.buffer));
      }
    }
    return true;
  }
}
registerProcessor('kairotic-tap', KairoticTap);
")

(defn tap
  "Promise of an AudioWorkletNode that listens to a signal and gives it to the page in blocks; connect
   the signal to it. Every `hop` samples, (on-block data at sr) gets the AudioContext time of the last
   sample, the sample rate and, one entry per channel, according to :mode
     :frames  (default) a Float32Array of the last `size` samples, oldest first
     :summary [last rms peak] over the last `size` samples
     :trace   a Float32Array of `columns` pairs min, max over `size` samples, from a rising zero
              crossing (a steady oscilloscope picture)
   The loops over samples run in the worklet, so the page only handles small arrays (except :frames).
   (retap w {:size n :hop n :columns n}) changes the sizes while it runs; {:active false} stops handing
   blocks (:active true in the options starts it so) and {:flush true} hands at once, as :frames, what
   was heard since the last block. on-block also gets a fourth argument, {:last true} for that block."
  [ac {:keys [channels size hop mode columns active]} on-block]
  (.then (worklet-node ac "kairotic-tap" tap-source
                       {:numberOfInputs 1 :numberOfOutputs 0
                        :channelCount (or channels 1) :channelCountMode "explicit" :channelInterpretation "discrete"
                        :processorOptions {:channels (or channels 1) :size (or size 2048) :hop (or hop 1024)
                                           :mode (name (or mode :frames)) :columns (or columns 128)
                                           :active (not (false? active))}})
         (fn [w]
           (set! (.. w -port -onmessage)
                 (fn [e] (let [d (.-data e)]
                           (try (on-block (vec (array-seq (.-data d))) (.-at d) (.-sr d) {:last (true? (.-last d))})
                                (catch :default ex (js/console.error ex))))))
           w)))

(defn untap
  "A tap is done with (the box is gone, or the engine stopped): it stops handing blocks and is disconnected.
   Without it, a tap whose input was disconnected goes on handing silence to its box."
  [w]
  (when w
    (try (set! (.. w -port -onmessage) nil) (.postMessage (.-port w) #js {:active false}) (.disconnect w)
         (catch :default _ nil))))

(defn retap "A tap while it runs: new sizes {:size n :hop n :columns n}, {:active bool}, {:flush true}." [w sizes]
  (.postMessage (.-port w) (clj->js sizes)))

(defn db "A level (0…1) in decibels, -100 for silence." [x]
  (if (> x 1e-5) (* 20 (/ (js/Math.log x) js/Math.LN10)) -100))

;; ───────── pitch ─────────

(defn hz->midi "A frequency as a MIDI pitch (fractional: 440 → 69)." [hz] (cv/hz->midi hz))
(defn midi->hz "A MIDI pitch as a frequency (69 → 440)." [m] (cv/midi->hz m))
(defn midi-name "The name of a whole MIDI pitch: 60 → \"C4\", 61 → \"C#4\"." [m] (cv/midi-name m))
(defn pitch-class "The pitch class of a MIDI pitch as a keyword: 61 → :c#." [m]
  (keyword (str/lower-case (nth cv/note-names (mod (js/Math.round m) 12)))))

;; ───────── libraries ─────────

(defonce scripts (atom {}))   ; url → Promise

(defn load-script
  "Promise that resolves when the classic script at `url` has run, once per page whoever asks first.
   npm:package@version/path is served by jsDelivr (the only place a page inside claude.ai can load
   code from). For libraries that put a global on window, such as Meyda: (.-Meyda js/window)."
  [url]
  (let [u (if (str/starts-with? url "npm:") (str "https://cdn.jsdelivr.net/npm/" (subs url 4)) url)]
    (or (get @scripts u)
        (let [p (js/Promise.
                 (fn [ok fail]
                   (let [s (.createElement js/document "script")]
                     (set! (.-src s) u)
                     (set! (.-async s) true)
                     (set! (.-onload s) (fn [_] (ok true)))
                     (set! (.-onerror s) (fn [_] (swap! scripts dissoc u) (fail (js/Error. (str "could not load " u)))))
                     (.appendChild (.-head js/document) s))))]
          (swap! scripts assoc u p)
          p))))

(defonce modules (atom {}))   ; [origin …] → Promise

(defn import-module
  "Promise of the default export of an ES module, once per page whoever asks first. `origins` is one
   place or a list of them, tried in order until one answers: npm:package@version/path (jsDelivr) or a
   path of this page (kairotic/packages/…, the page's own copy of a package's files). For modules a
   package carries beside its components, such as a WebAssembly wrapped in JavaScript."
  [origins]
  (let [os (if (string? origins) [origins] (vec origins))]
    (or (get @modules os)
        (let [imp (.-kairoticImport js/window)
              go (fn go [[o & more] errors]
                   (if-not o
                     (js/Promise.reject (js/Error. (str "could not load " (str/join " nor " os) " (" (str/join "; " errors) ")")))
                     (.catch (imp (if (str/starts-with? o "npm:") (str "https://cdn.jsdelivr.net/npm/" (subs o 4)) o))
                             (fn [e] (go more (conj errors (str (or (.-message e) e))))))))
              p (.catch (go os [])
                        (fn [e] (swap! modules dissoc os) (throw e)))]
          (swap! modules assoc os p)
          p))))

;; ───────── the network (for :tasks) ─────────
;; A component never fetches from its :receive: it asks for a task (:tasks), and these help the task.

(defn url-of
  "A URL from a message: a string, or a word as a msg box sends it (msg https://… arrives as a name).
   github:owner/repo@ref/path is served by jsDelivr (@main without @ref), the one site a page inside
   claude.ai can read. nil if it is not a URL."
  [v]
  (let [s (cond (string? v) v (symbol? v) (str v) (keyword? v) (subs (str v) 1) :else nil)
        s (some-> s str/trim (str/replace #"^\"|\"$" ""))
        gh (when s (re-matches #"github:([^/\s]+)/([^/@\s]+)(@[^/\s]+)?/(\S+)" s))]
    (cond (nil? s) nil
          (re-matches #"https?://\S+" s) s
          gh (let [[_ owner repo ref path] gh]
               (str "https://cdn.jsdelivr.net/gh/" owner "/" repo (or ref "@main") "/" path))
          :else nil)))

(defn- readable-key
  "A key of a JSON object as EDN: a keyword when it can be written and read back as one, else the string."
  [k]
  (if (and (string? k) (re-matches #"[A-Za-z*+!_?<>=][A-Za-z0-9*+!_?<>=.\-]*" k)) (keyword k) k))

(defn json->edn
  "Parsed JSON (js->clj) as EDN that can be written and read back: the keys of objects become keywords
   where they can (\"name\" → :name; \"2024\" and \"a b\" stay strings)."
  [x]
  (cond (map? x) (into {} (map (fn [[k v]] [(readable-key k) (json->edn v)])) x)
        (vector? x) (mapv json->edn x)
        :else x))

(defn http-get
  "Promise of what is at `url` (https://…, or github:owner/repo@ref/path): with {:as :json} (the default)
   parsed into EDN (json->edn), :text as a string, :edn read as EDN. It fails with a reason in words when
   the site refuses this page (CORS) or cannot be reached, answers an error, takes longer than :timeout
   seconds (20) or sends more than :max characters (1000000)."
  ([url] (http-get url {}))
  ([url {:keys [as timeout max] :or {as :json timeout 20 max 1000000}}]
   (if-let [u (url-of url)]
     (let [ctl (js/AbortController.)
           timer (js/setTimeout (fn [] (.abort ctl)) (* 1000 timeout))]
       (-> (js/fetch u #js {:signal (.-signal ctl)})
           (.then (fn [r]
                    (if (.-ok r)
                      (.text r)
                      (throw (js/Error. (str "the site answered " (.-status r) (when (= 404 (.-status r)) " (not found)")))))))
           (.then (fn [text]
                    (when (> (count text) max)
                      (throw (js/Error. (str "too long: " (count text) " characters (" max " at most)"))))
                    (case as
                      :text text
                      :edn (edn/read-string text)
                      (json->edn (js->clj (js/JSON.parse text))))))
           (.catch (fn [e]
                     (throw (cond (= "AbortError" (.-name e)) (js/Error. (str "no answer in " timeout " s"))
                                  ;; fetch itself fails (a TypeError) when the site refuses the page or cannot be reached
                                  (instance? js/TypeError e) (js/Error. "the site does not let this page read it (CORS), or cannot be reached")
                                  (instance? js/SyntaxError e) (js/Error. (str "not " (name as) ": " (.-message e)))
                                  :else e))))
           (.finally (fn [] (js/clearTimeout timer)))))
     (js/Promise.reject (js/Error. (str (pr-str url) " is not a URL (https://… or github:owner/repo/path)"))))))

;; ───────── code boxes ─────────
;; A component whose data is a source text in some language (:display :code :language "…" :model
;; api/code-model): each tab compiles the source with the compiler registered for that language.

(def code-model "The model of a code box: its data is {:source \"…\"}, with its own history." code/model)

(defn compiled
  "The compilation of a source in a language: {:status :ok :value x :info {…}}, {:status :compiling},
   {:status :error :error \"…\"} or {:status :empty}. Asked again when it is done (the page is told)."
  [language source]
  (code/compiled language source))

;; ───────── patterns (kairotic.patterns, for @kairotic/patterns) ─────────
;; A pattern value is a factory of streams: lazy seqs of event maps ({:degree 2 :dur 1/2}). It travels
;; along lines; the sequences are made in each tab, from a source and a seed.

(defn pattern? "Is x a pattern value?" [x] (pat/pattern? x))
(defn pattern-events "A new stream of a pattern: a lazy, perhaps endless, seq of event maps." [p] (pat/events p))
(defn make-pattern
  "A pattern value made by a component: make gives a new stream (a lazy seq of event maps) each time it is called; key
   tells whether two patterns are the same (equal keys, the same music); info a few words about it (#450)."
  [make key info] (pat/pattern make key info))
(defn pattern-refill
  "The rest of a stream of the pattern old, going on from its next event with what the holes of p hold (#pat/in, in); nil
   when p is another pattern." [old p stream] (pat/refill old p stream))
(defn pattern-holes
  "The names of the holes in a source (language \"pbind\" or \"pattern\"), as written: the inlets of its box from 1 on."
  [language source] (pat/hole-names language source))
(defn hole-message
  "What a message says to a box with holes names: [hole value], [hole] (back to what is written) or nil (not for one)."
  [names inlet value] (pat/hole-message names inlet value))
(defn hole-problem "Why value cannot fill the hole nm of a pbind map, or nil." [m nm value] (pat/hole-problem m nm value))
(defn pbind-pattern "The pattern of a pbind map, with {:seed n :repeat n|:inf :in {hole value}}." [m opts] (pat/pbind-pattern m opts))
(defn code-pattern "The pattern of a compiled \"pattern\" source, with {:seed :repeat :source :in {hole value}}." [f opts] (pat/code-pattern f opts))
(defn read-pbind "The text of a pbind as a map (#pat/… as generators); throws when it does not read." [source] (pat/read-spec source))
(defn pbind-problems "What is wrong with a pbind map: a list of reasons, empty if nothing." [m] (pat/problems m))
(defn pbind-source "A pbind map written back as the text of its box." [m] (pat/spec->source m))
(defn event-dur "The length of an event in beats (:dur, 1 if none)." [e] (pat/dur-of e))
(defn event-sustain "How long the notes of an event sound, in beats (:sustain, or :dur × :legato 0.8)." [e] (pat/sustain e))
(defn event-hz "The frequencies an event plays (a vector of Hz), [] for a rest, nil if it has no pitch." [e] (pat/hz e))
(defn rest-event? "Is the event a silence?" [e] (pat/rest? e))
(defn render-tree
  "A stretch of a pattern as a musical tree, through time maps ({:from :to}, or {:maps [[[x y] …] …]}: x the
   beats of the result, y those of the pattern), :tex / :tone the keys drawn as texture and colour."
  [p opts] (pat/render-tree p opts))
(defn canvas-maps
  "The strokes of a canvas, in order, as time maps for render-tree: [[[x y] …] …]."
  [d] (mapv (fn [[_ s]] (:pts s)) (cv/sorted-strokes d)))

;; ───────── form: how alike the moments are (kairotic.structure, issue #120) ─────────

(defn ssm "The self-similarity matrix of frames (vectors of one length): {:n :data}, the cosine of every two." [vs] (st/ssm vs))
(defn ssm-at "The similarity of frames i and j in a matrix of ssm." [S i j] (st/at S i j))
(defn novelty "How much the music changes at each frame (a checkerboard of half-width L frames), scaled to 0 … 1." [S L] (st/novelty S L))
(defn novelty-at "The novelty of frame i alone, -1 … 1 (nil without L frames on either side): for a stream." [S L i] (st/novelty-at S L i))
(defn beat-spectrum "How alike frames are at each lag 0 … max-lag: its peaks are the periods that repeat." [S max-lag] (st/beat-spectrum S max-lag))
(defn periods "The peaks of a beat spectrum, strongest first: [[lag value] …]." [bs] (st/periods bs))
(defn boundaries "Where segments begin, from a novelty curve: {:shortest 8 :longest 64 :k 0.5} (frames)." [nov opts] (st/boundaries nov opts))
(defn note-frames "Notes ({:on :off :attrs {:pitch :vel}}) as one vector per frame between the times given." [notes times] (st/note-frames notes times))

;; ───────── following a performer through a tree (discussion #204) ─────────

(defn tree-events
  "The events of a musical tree, in time order: {:kind :note|… :t :dur (beats) :pitch (MIDI) :voice :path}, with every other
   key of its node (a bass note's :fig, :key…)."
  [tree] (mt/events tree))
(defn tree-bars
  "The measures of a tree, as its first voice in measures has them: [{:t :dur :meter :attrs} …] (beats), [] without any."
  [tree] (mt/bars-of tree))
(defn tree-in-bars
  "A tree's voices without measures written in bars (tree-bars of another tree), the notes over a bar line cut and tied."
  [tree bars] (mt/in-bars tree bars))
(defn tree-tag? "Is k the tag of a node of a musical tree (:voice, :measure, :note…)?" [k] (contains? mt/known-tags k))
(defn tree? "Is x a musical tree (a node, or a string of melody)?" [x] (mt/tree? x))
(defn sung-syllables "The syllables a tree sings, each where it falls ({:voice :verse :path :bar :pos :level :rank :syl :accent …}): mt/sung-syllables." [tree] (mt/sung-syllables tree))
(defn prosody-claims
  "Where a tree's text and its meter disagree, each clash with its rule, its cost and its why (mt/prosody-claims):
   prominence the weight of each class of :accent ({:S 3 :C 2 …}), opts {:pairs {[:C :F] 0.75} :rules [:stress-on-weaker]}."
  ([tree prominence] (mt/prosody-claims tree prominence))
  ([tree prominence {:keys [pairs rules]}] (mt/prosody-claims tree prominence (or rules (keys mt/prosody-rules)) {:pairs pairs})))
(defn prosody-rules "The rules prosody-claims applies: {id {:doc :cost}}." [] (into {} (for [[k v] mt/prosody-rules] [k (select-keys v [:doc :cost])])))
(defn prosody-annotate "The tree with each clash's why and cost on its note (the analysis layer), as cac judge writes a broken rule." [tree claims] (mt/prosody-annotate tree claims))
(defn tree-attrs "The attributes of a tree's root node ({:key \"G major\"}…), {} for a string of melody." [tree] (mt/attrs (mt/expand tree)))
(defn tree-layer
  "The tree without the keys of a layer (:analysis, :performance) — the written tree under what lies over it."
  [tree layer] (mt/without-layers tree #{layer}))

(defn follow-score "The notes a tree is followed by ({:id :midi :ws :wd :beat :wire}), its first voice." [tree] (fl/score tree))
(defn follow-start "A follower at the beginning of a score; opts :ahead (4) :band (0.6 semitones) :octave (true) :wires." [evs opts] (fl/start evs opts))
(defn follow-hear "A note heard at t (seconds) at midi (nil: a sound without a pitch), with what is heard of it (obs: {descriptor value}) → [state found]: [:at {:id :i :beat :t :skipped}] and [:wire {:send :id :status}]." ([state t midi] (fl/hear state t midi nil)) ([state t midi obs] (fl/hear state t midi obs)))
(defn follow-learn "What rehearsals learned of how each note sounds, from takes with :profile → {note-id {:n :mean :sd :w}}." [evs takes] (fl/learn evs takes))
(defn follow-wires "The wires of a score (its notes' :wire), for follow-start's :wires." [evs] (fl/wires evs))
(defn follow-tick "Time passes until t: the elastic wires due go on → [state found]." [state t] (fl/tick state t))
(defn follow-due "When the next elastic wire would go on by itself, or nil." [state] (fl/next-due state))
(defn follow-here "The performer is told to be at note j at t (a correction: \"I am here\") → [state found]." [state t j] (fl/here state t j))
(defn follow-view "What a follower shows on the tree it follows: {:played :skipped :now :fired}." [state] (fl/view state))
(defn follow-dtw-start "A follower frame by frame (online DTW) against what the score should sound like, timed by a take if given." [state take] (fl/dtw-start state take))
(defn follow-frame "One frame heard at t (obs: {descriptor value}, :midi when a pitch sounds) → [state found]." [state t obs] (fl/dtw-step state t obs))
(defn follow-release "The note found last stopped sounding at t." [state t] (fl/release state t))
(defn follow-take "What was followed, as a take {:id :when {note-id [onset dur]} …}, or nil." [state m] (fl/take-of state m))

;; ───────── open form: a work of fragments, the performer choosing the path (discussion #212) ─────────

(defn paths-open? "Is x the tree of an open work ([:open {…} [:frag {…} …] …])?" [x] (paths/open? x))
(defn paths-work "An open work from its tree: {:name :start :end :tempo :frags [{:id :next :not :near :then :final :midi …}]}." [tree] (paths/work tree))
(defn paths-ids "The ids of a work's fragments, in its order." [w] (paths/ids w))
(defn paths-choices "The fragments that can come next after a path (ids); [] when the performance has ended." [w path] (paths/choices w path))
(defn paths-done? "Has the performance ended (a fragment come a n-th time, n fragments, a final one)?" [w path] (paths/done? w path))
(defn paths-legal? "Is a path one the work allows?" [w path] (paths/legal? w path))
(defn paths-draw "A performance drawn at random." [w] (paths/draw w))
(defn paths-indications "How the next fragment is played after a path: {:tempo :dyn :touch}." [w path] (paths/indications w path))
(defn paths-fragment "A fragment as a tree to play, with the indications the path before it left." [w path id] (paths/fragment-tree w path id))
(defn paths-realize "A path as one tree to play." [w path] (paths/realize w path))
(defn paths-seconds "How long a fragment lasts played after a path, in seconds." [w path id] (paths/fragment-seconds w path id))
(defn paths-recognize "Which fragment that can come next is being played, from the pitches heard (MIDI): [{:id :cost :p} …] best first." [w path heard] (paths/recognize w path heard))
(defn paths-follow-start "A performance to follow, from its beginning." [] (paths/follow-start))
(defn paths-hear "A note heard (MIDI) → [state found]: [[:frag id {:after :p}]] when a fragment is recognised." [w st m sure] (paths/hear w st m sure))
(defn paths-decode "A whole performance read again once it is over (MIDI heard) → {:path :cost}." [w heard] (paths/decode w heard))
(defn paths-distance "The fragments to change, add or leave out to make one performance the other." [a b] (paths/path-distance a b))
(defn paths-branches "Performances (paths) as a tree of branches {:id :n :children}." [ps] (paths/branches ps))

;; ───────── motives: what comes back, and how it is related (kairotic.motif) ─────────

(defn motif-notes "Notes for kairotic.motif: from a melody \"C5 D5 E5\" (a unit each), or [{:on :dur :pitch}] / [[on dur pitch] …]." [x] (motif/notes-of x))
(defn motif-relate "How notes S are related to motive M: an exact transformation, named, or a kinship 0 … 1 (tol for played rhythms)." [M S tol] (motif/relate M S (or tol 0)))
(defn motif-find "Where in notes ns motive M (or its head or tail) is most related: {:from :to :notes :kinship :name …}." [M ns opts] (motif/find-in M ns (or opts {})))
(defn motif-discover "The motive of notes: the span of 3 to 5 that recurs most, or the head: {:from :to :notes :why}." [ns tol] (motif/discover ns (or tol 0)))
(defn motif-annotate "A tree with its motives written on its notes (:motif, :motif.rel: the analysis layer), as quantizing with :describe does." [t] (motif/annotate t))
