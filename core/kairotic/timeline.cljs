;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · timeline (discussion #172, Study 86)
;; A host patch as a sequencer of lines: its `patch @name` boxes are tracks, and a timeline box keeps, for each
;; track, keys [time point] — at that time of the timeline the line plays from that point of its history (a
;; point is [node n], or nil for its newest point). The keys are the data of the box: they travel with the patch.
;;
;; Playing writes nothing: the box tells the page where each line stands now (an effect), and the page plays
;; them from there, outside the history, as Perform holds the lines it follows. :keep writes where they stand
;; as the pins of the boxes ([:pin id pos]), one event. The time of the timeline is counted in steps (beats):
;; at its own tempo, or on a transport's grid ([:sync t0 bpm]).
;;
;; This file is pure: the page moves the lines and writes the gestures (app/page/30-timeline.cljs).

(ns kairotic.timeline
  (:require [kairotic.components :as comp]))

(def empty-timeline {:length 16 :tracks {}})

(defn track-key?
  "What names a track: the line it plays, as its boxes write it (\"@bass\"); a box id (:b1) in timelines kept
   before tracks were named by their line, read as that box's line."
  [k]
  (or (keyword? k) (and (string? k) (> (count k) 1) (= "@" (subs k 0 1)))))

;; ───────── the data: keys of the tracks ─────────

(defn point?
  "A point of a line's history as a key holds it: [node n], or nil (its newest point)."
  [x]
  (or (nil? x)
      (and (vector? x) (= 2 (count x)) (string? (first x))
           (integer? (second x)) (>= (second x) 0))))

(defn sane-keys [ks]
  (when (sequential? ks)
    (->> ks
         (filter (fn [k] (and (vector? k) (= 2 (count k)) (number? (first k)) (>= (first k) 0) (point? (second k)))))
         (reduce (fn [m [t x]] (assoc m t x)) (sorted-map))
         (mapv (fn [[t x]] [t x])))))

(defn sane
  "The data of a timeline, as it is kept: {:length steps :tracks {box [[time point] …]}}, keys in order of time,
   one per time."
  [d]
  (let [d (if (map? d) d {})
        len (:length d)]
    {:length (if (and (number? len) (pos? len)) len (:length empty-timeline))
     ;; in order of their names: a box id (:b1) of an older timeline beside a line's name (\"@bass\")
     :tracks (into (sorted-map-by (fn [a b] (compare (str a) (str b))))
                   (for [[box ks] (:tracks d)
                         :let [ks (sane-keys ks)]
                         :when (and (track-key? box) (seq ks))]
                     [box ks]))}))

(defn by-line
  "The timeline with its tracks named by their line: f gives the \"@name\" of a box id (nil if it uses none, and
   the track goes); the keys of two names that turn out the same are put together."
  [d f]
  (let [d (sane d)]
    (sane (assoc d :tracks
                 (reduce (fn [m [k ks]]
                           (if-let [n (if (keyword? k) (f k) k)] (update m n (fnil into []) ks) m))
                         {} (:tracks d))))))

(defn by-box? "Are some of its tracks still named by a box id?" [d] (boolean (some keyword? (keys (:tracks (sane d))))))

(defn key-at
  "The key of a track in force at time t: the last one at or before t (the first one before the first)."
  [ks t]
  (or (last (filter (fn [[kt]] (<= kt t)) ks)) (first ks)))

(defn pins-at
  "Where each track stands at time t: {\"@line\" point} (:front for its newest point), for the tracks with keys."
  [d t]
  (into (sorted-map-by (fn [a b] (compare (str a) (str b))))
        (for [[box ks] (:tracks d) :let [k (key-at ks t)] :when k]
          [box (or (second k) :front)])))

(defn set-key
  "The timeline with track box's key at time t set to point (replacing one at that time)."
  [d box t point]
  (sane (update-in (sane d) [:tracks box] (fn [ks] (conj (vec (remove (fn [[kt]] (= kt t)) ks)) [t point])))))

(defn remove-key [d box t]
  (sane (update-in (sane d) [:tracks box] (fn [ks] (vec (remove (fn [[kt]] (= kt t)) ks))))))

(defn key-times
  "Every time a key changes something, in order."
  [d]
  (vec (sort (distinct (mapcat (fn [ks] (map first ks)) (vals (:tracks d)))))))

(defn step [d [op & xs]]
  (case op
    :key (let [[box t point] xs] (if (and (track-key? box) (number? t) (>= t 0) (point? point)) (set-key d box t point) d))
    :unkey (let [[box t] xs] (if (track-key? box) (remove-key d box t) d))
    :untrack (let [[box] xs] (if (track-key? box) (sane (update (sane d) :tracks dissoc box)) d))
    :length (let [[n] xs] (if (and (number? n) (pos? n)) (assoc (sane d) :length n) d))
    :store (sane (first xs))
    :clear (sane nil)
    d))

;; ───────── time ─────────

(defn span
  "The steps it plays: its loop [a b], or the whole timeline."
  [st d]
  (or (:loop st) [0 (:length d)]))

(defn sps
  "Steps per second."
  [st]
  (* (/ (:bpm st) 60) (:rate st)))

(defn raw-at
  "Where the timeline is at audio time `at`, not wrapped: from its anchor (time t0, position p0)."
  [st at]
  (if (:on st) (+ (:p0 st) (* (- at (:t0 st)) (sps st))) (:pos st)))

(defn wrap
  "A raw position folded into what it plays: [position turns], turns being how many ends it passed. Without a
   loop it stays at the end."
  [st d raw]
  (let [[a b] (span st d) w (- b a)]
    (cond (< raw b) [raw 0]
          (and (or (:loop st) (:sync st)) (pos? w)) (let [n (js/Math.floor (/ (- raw a) w))] [(+ a (- (- raw a) (* n w))) n])
          :else [b 1])))

(defn next-at
  "The audio time of the next tick after position p (wrapped) reached at audio time `at`: the next whole step,
   the next key or the end, whichever comes first."
  [st d p at]
  (let [[_ b] (span st d)
        cands (concat [(inc (js/Math.floor (+ p 1e-9))) b] (filter (fn [kt] (> kt (+ p 1e-9))) (key-times d)))
        nxt (apply min cands)]
    (+ at (max 0.001 (/ (- nxt p) (sps st))))))

(defn start-state [args]
  (let [bpm (some (fn [a] (when (and (number? a) (pos? a)) a)) args)]
    {:on false :gen 0 :bpm (or bpm 120) :rate 1 :pos 0 :p0 0 :t0 0 :pins nil
     :loop nil :looping (boolean (some #{:loop} args)) :sync nil}))

(defn- whole-loop [st d] (if (and (:looping st) (not (:loop st))) (assoc st :loop [0 (:length d)]) st))

(defn- anchor
  "Holds the timeline at raw position p from audio time at."
  [st p at] (assoc st :p0 p :t0 at :pos p))

(defn at-position
  "What the box sends and asks once it stands at position p: the position on the right, and the pins on the left
   (and to the page) when they changed."
  [st d p]
  (let [pins (pins-at d p)
        changed (not= pins (:pins st))]
    {:state (assoc st :pins pins)
     :out (cond-> [[1 (comp/r6 p)]] changed (conj [0 pins]))
     :effects (when changed [[:timeline [:pins pins]]])
     :show (comp/r6 p)}))

(defn tick [st d at]
  (let [raw (raw-at st at)
        [p turns] (wrap st d raw)
        ended (and (pos? turns) (not (or (:loop st) (:sync st))))
        st (if (pos? turns) (anchor st p at) st)
        st (if ended (assoc st :on false :gen (inc (:gen st)) :pos p) st)
        r (at-position st d p)]
    (cond-> r
      (pos? turns) (update :out conj [1 :bang])
      (not ended) (assoc :later [[(next-at st d p at) 0 [:tick (:gen st)]]]))))

(defn play [st d at]
  (let [st (whole-loop st d)
        [a b] (span st d)
        p (if (or (>= (:pos st) b) (< (:pos st) a)) a (:pos st))
        st (-> st (assoc :on true :gen (inc (:gen st))) (anchor p at))]
    (tick st d at)))

(defn- seek [st d p at]
  (let [p (max 0 (min p (:length d)))
        st (anchor st p at)]
    (if (:on st) (tick (assoc st :gen (inc (:gen st))) d at) (at-position st d p))))

(defn- msg-vec? [v k] (and (vector? v) (= k (first v))))

(defn receive [{:keys [state args inlet value at data]}]
  (let [d (sane data)
        st (or state (start-state args))]
    (cond
      (comp/tick? value nil) (if (and (:on st) (comp/tick? value (:gen st))) (tick st d at) {:state st})
      ;; a position on the right: it goes there at once (a knob, a ramp, a phasor scrubbing it)
      (= inlet 1) (if (number? value) (seek st d value at) {:state st})
      (#{:play :start :bang} value) (play st d at)
      (= value :stop) {:state (-> st (anchor (first (wrap st d (raw-at st at))) at) (assoc :on false :gen (inc (:gen st))))}
      (= value :reset) (seek st d (first (span (whole-loop st d) d)) at)
      (number? value) (seek st d value at)
      ;; the lines go back to their own pins (or their newest point)
      (= value :release) {:state (assoc st :on false :gen (inc (:gen st)) :pins nil) :effects [[:timeline [:release]]]}
      (= value :keep) {:state st :effects [[:timeline-keep [:keep (pins-at d (first (wrap st d (raw-at st at))))]]]}
      (msg-vec? value :loop) (let [[_ a b] value]
                               (cond (and (number? a) (number? b) (< a b)) {:state (assoc st :loop [(max 0 a) b] :looping true)}
                                     (false? a) {:state (assoc st :loop nil :looping false)}
                                     :else {:state (assoc st :loop [0 (:length d)] :looping true)}))
      (msg-vec? value :rate) (let [r (second value)]
                               (if (and (number? r) (pos? r))
                                 (let [p (raw-at st at)] {:state (-> st (assoc :rate r) (anchor p at))})
                                 {:state st}))
      ;; a transport's grid: the step is its beat, counted from its beat 0
      (and (msg-vec? value :sync) (number? (second value)) (number? (get value 2)) (pos? (get value 2)))
      (let [[_ t0 bpm] value
            st (-> st (assoc :sync [t0 bpm] :bpm bpm :rate 1 :p0 0 :t0 t0 :on true :gen (inc (:gen st))))]
        (tick st d at))
      (and (msg-vec? value :sync) (= 1 (count value)))
      {:state (-> st (anchor (first (wrap st d (raw-at st at))) at) (assoc :sync nil :on false :gen (inc (:gen st))))}
      (and (msg-vec? value :key) (= 4 (count value))) {:state st :effects [[:timeline-keep (vec value)]]}
      (and (msg-vec? value :unkey) (= 3 (count value))) {:state st :effects [[:timeline-keep (vec value)]]}
      :else {:state st :effects [[:print (str "timeline: " (pr-str value) " is not understood: :play, :stop, :reset, a position, [:loop a b], [:rate r], [:sync t0 bpm], :keep, :release, [:key box t point], [:unkey box t]")]]})))

(comp/define! "timeline"
  {:doc "A host patch as a sequencer of lines: each line its line boxes use (patch @name…) can be a track, named by its line (\"@name\"), and the timeline keeps, for each one, keys [time point] — from that step on, the line plays from that point of its history. Playing writes nothing; :keep writes where the lines stand as their pins."
   :usage "timeline [bpm] [loop]"
   :io [2 2]
   :model {:empty empty-timeline
           :step step
           :load sane
           :code (fn [id d] (when (seq (:tracks d)) [(str "(keep! " id " " (pr-str d) ")")]))}
   :receive receive})
