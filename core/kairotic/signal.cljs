;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · signal
;; Reading at audio rate. A reader reads a canvas once per message; reader~ reads it once per sample,
;; driven by a signal position (usually a phasor~). The canvas is sampled into a table that is sent to
;; an AudioWorklet whenever it changes, and the worklet interpolates the table while it plays.
;;
;;   phasor~ [hz]                 a ramp signal from 0 to 1, hz times per second (a number changes hz)
;;   reader~ [x|y|path] [voices] [gate]
;;                                position signal on the left (the buffer's units; 0…1 with norm),
;;                                buffer on the right:
;;                                · x (default): along X, one outlet per voice
;;                                · y: along Y, the same
;;                                · path [stroke]: along a stroke, two outlets x and y
;;                                · gate: then one more outlet per voice (one for path): 1 where the
;;                                  voice has something, 0 where not (into an adsr~ of @kairotic/synth)
;;   sig~ [value]                 a constant signal; a number changes it
;;
;; With norm, the position 0…1 covers the X axis of a canvas, or a freqt from 0 to its last point (y: the Y axis,
;; or the lowest … highest frequency). Where nothing passes a voice keeps its last value (so an
;; oscillator it drives does not fall to 0 Hz); the gate says whether it sounds. Voices are given like
;; a synth gives them: a stroke keeps its voice while it lasts, and a new one takes the first free voice.

(ns kairotic.signal
  (:require [kairotic.components :as comp]
            [kairotic.canvas :as cv]
            [kairotic.api :as api]
            [kairotic.sounds :as snd]
            [kairotic.ringaudio :as ringa]))

(def table-size 1024)

(def worklet-source
  "class KairoticReader extends AudioWorkletProcessor {
  // tab: V value channels of n points (NaN where nothing passes), sampled over span [lo, hi] (log: on a log
  // scale). The position is in the span's units, or 0…1 with norm (and always along a path). Outputs: the V
  // values, held where nothing passes, then G gates (gate g follows value channel g): 1 where it has something.
  constructor(o) {
    super();
    this.tab = null; this.n = 0; this.V = 0; this.G = 0; this.span = null; this.norm = true;
    this.last = [];
    this.port.onmessage = (e) => {
      const { tab, n, V, G, span, norm } = e.data;
      this.tab = tab; this.n = n; this.V = V; this.G = G; this.span = span || null; this.norm = norm !== false;
      for (let c = 0; c < V; c++) {
        if (this.last[c] === undefined || isNaN(this.last[c])) {
          let v = NaN; for (let i = 0; i < n; i++) { const x = tab[c * n + i]; if (!isNaN(x)) { v = x; break; } }
          this.last[c] = isNaN(v) ? 0 : v;
        }
      }
    };
  }
  process(inputs, outputs) {
    const inp = inputs[0] && inputs[0][0];
    const out = outputs[0];
    const C = out.length, L = out[0].length, n = this.n, tab = this.tab, V = this.V, G = this.G;
    for (let i = 0; i < L; i++) {
      if (!tab || n < 2) { for (let c = 0; c < C; c++) out[c][i] = 0; continue; }
      let p = inp ? inp[i] : 0;
      const sp = this.span;
      if (!this.norm && sp) {
        p = sp[2] && sp[0] > 0 && sp[1] > 0 ? (p > 0 ? Math.log(p / sp[0]) / Math.log(sp[1] / sp[0]) : 0)
                                             : (sp[1] !== sp[0] ? (p - sp[0]) / (sp[1] - sp[0]) : 0);
      }
      p = p < 0 ? 0 : (p > 1 ? 1 : p);
      const f = p * (n - 1), k = Math.min(Math.floor(f), n - 2), r = f - k;
      for (let c = 0; c < V && c < C; c++) {
        const a = tab[c * n + k], b = tab[c * n + k + 1];
        if (!isNaN(a)) this.last[c] = isNaN(b) ? a : a + (b - a) * r;
        out[c][i] = this.last[c];
        if (c < G && V + c < C) out[V + c][i] = isNaN(a) ? 0 : 1;
      }
    }
    return true;
  }
}
class KairoticPhasor extends AudioWorkletProcessor {
  static get parameterDescriptors() { return [{ name: 'freq', defaultValue: 1 }]; }
  constructor() { super(); this.ph = 0; }
  process(inputs, outputs, params) {
    const o = outputs[0][0], f = params.freq;
    for (let i = 0; i < o.length; i++) {
      o[i] = this.ph;
      this.ph += (f.length > 1 ? f[i] : f[0]) / sampleRate;
      this.ph -= Math.floor(this.ph);
    }
    return true;
  }
}
registerProcessor('kairotic-reader', KairoticReader);
registerProcessor('kairotic-phasor', KairoticPhasor);
")

(defonce modules (atom {}))

(defn ready
  "Promise that resolves when the worklet module is loaded in this AudioContext."
  [ac]
  (or (get @modules ac)
      (let [url (js/URL.createObjectURL (js/Blob. #js [worklet-source] #js {:type "application/javascript"}))
            p (.addModule (.-audioWorklet ac) url)]
        (swap! modules assoc ac p)
        p)))

;; ───────── tables ─────────

(defn mode-of [args] (cond (some #{:path} args) :path (some #{:y} args) :y :else :x))

(defn voices-of
  "How many voices: the first number that is not the value of a word (d 1, speed 0.5, jump 1 are a head's on a
   ring~)."
  [args]
  (let [free (keep-indexed (fn [i x] (when (and (number? x) (not (#{:d :speed :jump :mix} (get (vec args) (dec i))))) x)) args)]
    (if (= :path (mode-of args)) 2 (max 1 (min 16 (or (comp/num-of (first free)) 1))))))

(defn gate? [args] (boolean (some #{:gate} args)))

(defn gates-of [args] (if (gate? args) (if (= :path (mode-of args)) 1 (voices-of args)) 0))

(defn stroke-of
  "The stroke a reader~ path follows: its word that is not one of reader~'s own (nor of a head's on a ring~)."
  [args]
  (first (remove #{:path :x :y :gate :norm :d :speed :jump :mix} (filter keyword? args))))

(defn allocate
  "Voices for a run of readings [[[id v] …] …]: a reading keeps the voice its id had at the step
   before, a new id takes the first free voice (none if all V are taken). [{voice v} …]"
  [readings V]
  (first
   (reduce (fn [[acc held] rd]
             (let [ids (set (map first rd))
                   kept (into {} (filter (fn [[vid _]] (ids vid)) held))
                   held (reduce (fn [h [vid _]]
                                  (if (contains? h vid) h
                                      (if-let [free (first (remove (set (vals h)) (range V)))] (assoc h vid free) h)))
                                kept rd)]
               [(conj acc (into {} (keep (fn [[vid v]] (when-let [c (held vid)] [c v])) rd))) held]))
           [[] {}] readings)))

(defn readings
  "What the canvas holds at each of n points of the span (as cv/read-along gives it, in stroke order), but
   each stroke is only asked where it can pass: between its lowest and highest coordinate on that axis.
   A canvas of short notes is crossed by one or two strokes at a time, not by all of them."
  [d mode span n]
  (let [k (if (= mode :y) 1 0)
        logs [(cv/x-log? d) (cv/y-log? d)]
        strokes (vec (for [[id s] (cv/sorted-strokes d) :let [cs (map (fn [p] (nth p k)) (:pts s))]]
                       [id (:pts s) (apply min cs) (apply max cs)]))]
    (vec (for [i (range n)]
           (let [v (cv/at-unit span (/ i (dec n)))]
             (vec (mapcat (fn [[id pts lo hi]]
                            (when (and (<= lo v) (<= v hi))
                              (map-indexed (fn [j val] [(if (zero? j) id (keyword (str (name id) "-" (inc j)))) val])
                                           (cv/crossings pts k v logs))))
                          strokes)))))))

(defn compute-table
  "The buffer d sampled for reader~: a Float32Array of voices × table-size (NaN where nothing passes)."
  [d mode V sid]
  (let [n table-size tab (js/Float32Array. (* V n))]
    (.fill tab js/NaN)
    (case mode
      :path (when-let [pts (cv/stroke-for d sid)]
              (dotimes [i n]
                (when-let [[x y] (cv/point-along d pts (/ i (dec n)))]
                  (aset tab i x)
                  (aset tab (+ n i) y))))
      (let [span (if (= mode :y) (cv/y-range d) (cv/x-range d))]
        (doseq [[i vs] (map-indexed vector (allocate (readings d mode span n) V)) [c v] vs]
          (aset tab (+ (* c n) i) v))))
    tab))

;; Several reader~ often read the same canvas the same way, and a canvas that has not changed must not
;; be sampled again: the tables are kept by what they depend on (the buffer compared by value).
(defonce tables (atom []))   ; [[key table] …], the newest last
(def tables-kept 16)

(defn table [d mode V sid]
  (let [k [d mode V sid]]
    (or (some (fn [[k2 t]] (when (= k k2) t)) @tables)
        (let [t (compute-table d mode V sid)]
          (swap! tables (fn [ts] (vec (take-last tables-kept (conj ts [k t])))))
          t))))

(defn send-table! [node]
  (when-let [w @(:worklet node)]
    (when-let [t @(:pending node)]
      (.postMessage (.-port w) #js {:tab t :n table-size :V (:V node) :G (:G node)
                                    :span (some-> @(:span node) clj->js) :norm (or (:norm node) (= :path (:mode node)))})
      (reset! (:pending node) nil))))

;; ───────── a reader~ that reads a sound ─────────
;; A sample box (kairotic.sounds) is a buffer too: then the reader~ plays it, the position 0…1 going from
;; its start to its end, through a player worklet that takes the place of the table reader.

(defn route!
  "Puts the table reader (:table), the player (:sound) or a ring~ (:ring: the position goes to the slot of the
   ring this reader~ has, and what it reads comes back) between the position and the outlets."
  [node which]
  (let [w @(:worklet node) pl @(:player node) in (:in node)]
    (doseq [x [w pl (:m node)] :when x]
      (try (.disconnect in x) (catch :default _ nil)))
    (doseq [x [w pl] :when x]
      (try (.disconnect x) (catch :default _ nil)))
    (when (and (= :ring @(:route node)) (not= which :ring)) (ringa/hook! node nil nil))
    (if (= which :ring)
      (.connect in (:m node) 0 1)
      (when-let [x (if (= which :sound) pl w)]
        (.connect in x) (.connect x (:split node))))
    (reset! (:route node) which)))

(defn play-sound!
  "Gives a reader~ the sound described by d: from this browser's store (or fetched from its URL), into
   its player."
  [node d]
  (reset! (:route node) :sound)
  (-> (snd/sound-for d)
      (.then (fn [s]
               (when (and @(:alive node) (= d @(:fed node)))
                 (if-not s
                   (api/report! (:id node) {:error (str "reader~: the sound of the sample is not in this browser"
                                                        " (recorded elsewhere): (load-sound! :bN) brings a file into it")} nil)
                   (-> (or @(:player node) (snd/player (:ac node) (:V node) (:G node)))
                       (js/Promise.resolve)
                       (.then (fn [pl]
                                (when @(:alive node)
                                  (reset! (:player node) pl)
                                  (snd/give! pl s (:norm node))
                                  (when (= :sound @(:route node)) (route! node :sound))))))))))
      (.catch (fn [e] (api/report! (:id node) {:error (str "reader~: " (or (.-message e) e))} nil)))))

;; ───────── classes ─────────

(comp/define! "reader~"
  {:doc "Reads a buffer at audio rate, as reader does once per message: a position signal on the left, the buffer on the right. The position is in the buffer's own units — the X axis of a canvas (Y with `reader~ y`), the time of a freqt, the seconds of a sample or a ring~ — or, with `norm`, from 0 to 1 (a phasor~ straight in); along a stroke (`reader~ path`) it is always 0…1. On a canvas or freqt: one signal outlet per voice, or x and y with path; where nothing passes a voice keeps its last value; with `gate`, one more outlet per voice, 1 where it has something. A sample: it plays it. A ring~: it reads there, or, with nothing on its left, follows the ring's head d behind, then a speed (reader~ d 1 speed 0.5; msg :d, :speed, :jump, :gain)."
   :usage "reader~ [x|y|path [stroke]] [voices] [gate] [norm] [d s] [speed x] [jump s]"
   :io (fn [b] [2 (+ (voices-of (:args b)) (gates-of (:args b)))]) :dynamic-io true
   :reads-buffer true
   :receive (fn [{:keys [inlet value]}]
              (cond
                (and (= inlet :audio) (:error value)) {:effects [[:print (:error value)]]}
                ;; on a ring~: msg :d 2, :speed 0.5, :jump 1, :gain 0.5
                (and (= inlet 0) (ringa/head-message value)) {:effects [[:head (ringa/head-message value)]]}
                :else {}))
   :audio {:create (fn [ac b _]
                     (let [args (:args b) V (voices-of args) G (gates-of args) C (+ V G)
                           in (.createGain ac)
                           split (.createChannelSplitter ac C)
                           node {:in in :split split :V V :G G :mode (mode-of args) :stroke (stroke-of args)
                                 :ac ac :id (:id b) :player (atom nil) :route (atom :table)
                                 :worklet (atom nil) :pending (atom nil) :fed (atom ::none) :alive (atom true)
                                 ;; the position: in the buffer's units (the canvas's axis, seconds…) or, with norm, 0…1
                                 :span (atom nil) :norm (boolean (some #{:norm} args))
                                 ;; as a head of a ring~: the position into channel 1 of its slot, what it reads into the outlets
                                 :m (.createChannelMerger ac 2) :out split :ring (atom nil) :slot (atom nil)
                                 :opts (atom (merge {:mode "follow"} (ringa/head-args args)))
                                 :inlets [[in 0]]
                                 :outlets (vec (for [c (range C)] [split c]))}]
                       (-> (ready ac)
                           (.then (fn [_]
                                    (when @(:alive node)
                                      (let [w (js/AudioWorkletNode. ac "kairotic-reader"
                                                                    #js {:numberOfInputs 1 :numberOfOutputs 1
                                                                         :outputChannelCount #js [C]
                                                                         :channelCount 1 :channelCountMode "explicit"})]
                                        (reset! (:worklet node) w)
                                        (when (= :table @(:route node)) (route! node :table))
                                        (send-table! node)))))
                           (.catch (fn [e] (js/console.error "reader~" e))))
                       node))
           :feed (fn [node d]
                   (cond
                     (ringa/handle? d) (do (route! node :ring) (ringa/hook! node d "read"))
                     (snd/sample? d) (do (when (= :ring @(:route node)) (route! node :table)) (play-sound! node d))
                     :else
                     (do (when (#{:sound :ring} @(:route node)) (route! node :table))
                         (reset! (:span node) (let [d (or d cv/empty)]
                                                (case (:mode node) :path nil :y (cv/y-range d) (cv/x-range d))))
                         (reset! (:pending node) (table (or d cv/empty) (:mode node) (:V node) (:stroke node)))
                         (send-table! node))))
           ;; on a ring~: a position signal on the left, it reads there; without one, it follows the ring's head
           :wired (fn [node ins] (ringa/set-head! node {:mode (if (contains? ins 0) "pos" "follow")}))
           :effects {:head (fn [node x _] (ringa/set-head! node x))}
           :dispose (fn [node]
                      (reset! (:alive node) false)
                      (ringa/hook! node nil nil)
                      (doseq [x [@(:worklet node) @(:player node)] :when x] (try (.disconnect x) (catch :default _ nil))))}})

(comp/define! "phasor~"
  {:doc "A ramp signal from 0 to 1, repeated hz times per second (0.25 = once every 4 seconds). A number on the left changes hz."
   :usage "phasor~ [hz]"
   :io [1 1]
   :receive (fn [{:keys [value]}] (if (comp/num-of value) {:effects [[:freq (comp/num-of value)]]} {}))
   :audio {:create (fn [ac b _]
                     (let [out (.createGain ac)
                           hz (atom (or (comp/num-of (first (:args b))) 1))
                           node {:out out :hz hz :worklet (atom nil) :alive (atom true) :outlets [[out 0]]}]
                       (-> (ready ac)
                           (.then (fn [_]
                                    (when @(:alive node)
                                      (let [w (js/AudioWorkletNode. ac "kairotic-phasor" #js {:numberOfInputs 0 :numberOfOutputs 1
                                                                                             :outputChannelCount #js [1]})]
                                        (set! (.-value (.get (.-parameters w) "freq")) @hz)
                                        (.connect w out)
                                        (reset! (:worklet node) w)))))
                           (.catch (fn [e] (js/console.error "phasor~" e))))
                       node))
           :effects {:freq (fn [node x at]
                             (reset! (:hz node) x)
                             (when-let [w @(:worklet node)] (.setValueAtTime (.get (.-parameters w) "freq") x at)))}
           ;; a new text (phasor~ 0.5, a number dragged): the same ramp goes on at the new rate, no jump (#650)
           :update (fn [node b at]
                     (let [x (or (comp/num-of (first (:args b))) 1)]
                       (reset! (:hz node) x)
                       (when-let [w @(:worklet node)] (.setValueAtTime (.get (.-parameters w) "freq") x at))))
           :dispose (fn [node]
                      (reset! (:alive node) false)
                      (when-let [w @(:worklet node)] (try (.disconnect w) (catch :default _ nil))))}})

(comp/define! "sig~"
  {:doc "A constant signal (a frequency for osc~, a factor for gain~, a position for reader~). A number on the left changes it."
   :usage "sig~ [value]"
   :io [1 1]
   :receive (fn [{:keys [value]}] (if (comp/num-of value) {:effects [[:value (comp/num-of value)]] :show (comp/num-of value)} {}))
   :audio {:create (fn [ac b _]
                     (let [c (.createConstantSource ac)]
                       (set! (.. c -offset -value) (or (comp/num-of (first (:args b))) 0))
                       (.start c)
                       {:c c :outlets [[c 0]]}))
           :effects {:value (fn [node x at] (.setValueAtTime (.-offset (:c node)) x at))}
           ;; a new text (sig~ 0.3, a number dragged): the same signal goes there smoothly, no click (#650)
           :update (fn [node b at] (.setTargetAtTime (.-offset (:c node)) (or (comp/num-of (first (:args b))) 0) at 0.01))
           :dispose (fn [node] (try (.stop (:c node)) (catch :default _ nil)))}})

;; adsr~ moved to the package @kairotic/synth (Study 14)
