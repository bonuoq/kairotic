;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 86 · tracks: the lines of a work (#117) as tracks of a sequencer (#172, #650).
;;
;; A work is a project of lines, each an independent history (a tree of segments, as the app keeps it:
;; {:id :line :parent :at :author :t :events}). A host patch uses other lines through `patch @name` boxes, and each
;; such box reads its line at a point ([:pin id [segment n]]) or follows its newest point. Here every `patch @name`
;; box of the host is a track: its line's history is the track's height, and a sequence — EDN data kept by a box of
;; the host, {:length n :tracks {box [[time point] …]}} — says at which point of its line each box stands at each
;; moment, as an animation program keyframes a property. Playing the sequence moves the pins without writing the
;; history; a pin set by hand is one [:pin …] event of the host, and a keyframe changed is one [:data …] event of
;; the box that keeps the sequence.
;;
;; Pure: the page (index.html) draws it. The events are those of the app (app/page/00-work.cljs, step); only what a
;; patch's drawing needs is read here (boxes, texts, places, wires, pins, data).

(ns kairotic.tracks
  (:require [clojure.string :as str]))

(def empty-patch {:boxes {} :lines []})

(defn step
  "A patch after one event of the history."
  [p [op & args :as ev]]
  (case op
    :box        (let [[id text x y] args] (assoc-in p [:boxes id] {:text (str text) :x x :y y}))
    :text       (let [[id text] args] (if (get-in p [:boxes id]) (assoc-in p [:boxes id :text] (str text)) p))
    :move       (let [[id x y] args] (if (get-in p [:boxes id]) (update-in p [:boxes id] assoc :x x :y y) p))
    :pin        (let [[id pos] args]
                  (cond (not (get-in p [:boxes id])) p
                        (and (vector? pos) (= 2 (count pos))) (assoc-in p [:boxes id :pin] (vec pos))
                        :else (update-in p [:boxes id] dissoc :pin)))
    :data       (let [[id d] args] (if (get-in p [:boxes id]) (assoc-in p [:boxes id :data] d) p))
    :connect    (let [l (vec args)] (if (some #{l} (:lines p)) p (update p :lines conj l)))
    :disconnect (let [l (vec args)] (update p :lines (fn [ls] (vec (remove #{l} ls)))))
    :delete     (let [[id] args] (-> p (update :boxes dissoc id)
                                     (update :lines (fn [ls] (vec (remove (fn [[a _ b _]] (or (= a id) (= b id))) ls))))))
    :batch      (reduce step p (first args))
    :load       (let [[q] args] (if (map? q) (merge empty-patch q) p))
    :clear      empty-patch
    p))

;; ───────── a work's lines ─────────

(defn line-ids
  "The lines of a work, the main one first, then as the work lists them."
  [work]
  (let [ls (keys (:lines work))]
    (vec (concat (filter #{"main"} ls) (sort-by (fn [l] [(get-in work [:lines l :created] 0) l]) (remove #{"main"} ls))))))

(defn line-name [work lid] (or (not-empty (get-in work [:lines lid :name])) lid))

(defn slug "How a box writes a line's name after @: spaces as -." [nm] (str/replace (str/trim (str nm)) #"\s+" "-"))

(defn line-by-ref
  "The line a `patch @r` box uses: by its name (spaces as -), or by its id."
  [work r]
  (or (first (filter (fn [l] (= r (slug (line-name work l)))) (line-ids work)))
      (when (contains? (:lines work) r) r)))

(defn ref-of "The line name a box's text refers to (`patch @source` → \"source\"), or nil." [text]
  (second (re-matches #"\s*patch\s+@(\S+).*" (str text))))

(defn nodes
  "The segments of line lid, by id."
  [work lid]
  (into {} (for [s (:history work) :when (= lid (or (:line s) "main"))] [(:id s) s])))

(defn front
  "The newest point of a line: the end of its newest segment."
  [ns]
  (when (seq ns) (let [n (apply max-key (fn [n] (or (:t n) 0)) (vals ns))] [(:id n) (count (:events n))])))

(defn path
  "The segments from the root to point pos: [[segment n] …], the last one pos itself."
  [ns [nid k :as pos]]
  (loop [p pos acc () guard 0]
    (let [n (get ns (first p))]
      (if (and n (:parent n) (get ns (:parent n)) (< guard 512))
        (recur [(:parent n) (:at n)] (cons p acc) (inc guard))
        (vec (cons p acc))))))

(defn events-to "Every event from the root to pos, in order." [ns pos]
  (vec (for [[nid k] (path ns pos) ev (take k (:events (get ns nid)))] ev)))

(defn patch-at "The patch of a line at a point." [ns pos] (if pos (reduce step empty-patch (events-to ns pos)) empty-patch))

;; ───────── a line as a track: its spine, its snapshots, its branches ─────────

(defn spine
  "The points of a line along the way from its root to its newest point, a point after each event: [[seg n] …],
   the root's start first. The height of the track: a point's place in it is its height."
  [ns]
  (if-let [f (front ns)]
    (let [pth (path ns f)]
      (vec (cons [(first (first pth)) 0]
                 (for [[nid k] pth i (range 1 (inc k))] [nid i]))))
    []))

(defn- index-of [xs x] (or (first (keep-indexed (fn [i y] (when (= x y) i)) xs)) -1))

(defn height
  "The place of point pos in the spine; a point of another branch, the place where its branch leaves the spine
   (with :off true)."
  [ns sp pos]
  (let [i (index-of sp pos)]
    (if (>= i 0)
      {:h i}
      (let [on (set sp)
            fork (some (fn [p] (when (on p) p)) (reverse (path ns pos)))
            fork (or fork (first sp))]
        {:h (max 0 (index-of sp fork)) :off true}))))

(defn same-point? [ns a b] (= (vec (events-to ns a)) (vec (events-to ns b))))

(defn snapshots
  "The keyframes of a line on its spine (a snapshot or a take kept: [:mark {…}]): [{:h :pos :label :kind} …]."
  [ns sp]
  (vec (for [[i [nid k]] (map-indexed vector sp)
             :when (pos? k)
             :let [ev (nth (:events (get ns nid)) (dec k))]
             :when (= :mark (first ev))
             :let [m (if (map? (second ev)) (second ev) {})]]
         {:h i :pos [nid k] :label (str (or (:label m) "")) :kind (or (:kind m) :snapshot)})))

(defn branches
  "The branches that leave the spine: [{:h where it leaves :seg its first segment :events how many}]."
  [ns sp]
  (let [on (set (map first sp))]
    (vec (for [[id n] ns
               :when (not (on id))
               :when (on (:parent n))
               :let [{:keys [h]} (height ns sp [(:parent n) (:at n)])]]
           {:h h :seg id :events (count (:events n)) :label (str (or (:name n) ""))}))))

;; ───────── the host: its tracks, and the sequence ─────────

(defn tracks
  "The `patch @name` boxes of patch p, in order of their place (top to bottom, left to right): [{:box :line} …]."
  [work p]
  (vec (for [[id b] (sort-by (fn [[id b]] [(:y b) (:x b) (str id)]) (:boxes p))
             :let [r (ref-of (:text b))] :when r]
         {:box id :ref r :line (line-by-ref work r)})))

(defn sequence-box
  "The box of p that keeps the sequence: the first `sequence` box."
  [p]
  (first (for [[id b] (sort-by key (:boxes p)) :when (= "sequence" (first (str/split (str/trim (:text b)) #"\s+")))] id)))

(defn sequence-of [p] (when-let [id (sequence-box p)] (merge {:length 16 :tracks {}} (get-in p [:boxes id :data]))))

(defn key-at
  "The keyframe of a track's keys [[time point] …] in force at time t: the last one at or before t (the first one
   before the first)."
  [ks t]
  (let [ks (sort-by first ks)]
    (or (last (filter (fn [[kt]] (<= kt t)) ks)) (first ks))))

(defn resolve-point
  "A point as a sequence or a pin writes it — [seg n], or :front / nil for the newest point — on its line."
  [ns x]
  (if (and (vector? x) (= 2 (count x)) (get ns (first x))) x (front ns)))

(defn pins-at
  "Where each track stands at time t of the sequence: {box point}. A track without keys stands at its pin in the
   host (or its line's newest point)."
  [work p t]
  (let [sq (sequence-of p)]
    (into {} (for [{:keys [box line]} (tracks work p)
                   :let [ns (nodes work line)
                         k (key-at (get-in sq [:tracks box]) t)
                         x (if k (second k) (get-in p [:boxes box :pin]))]]
               [box (resolve-point ns x)]))))

(defn set-key
  "The sequence with track box's keyframe at time t set to point (replacing one at that time)."
  [sq box t point]
  (update-in (merge {:length 16 :tracks {}} sq) [:tracks box]
             (fn [ks] (vec (sort-by first (conj (vec (remove (fn [[kt]] (= kt t)) ks)) [t point]))))))

(defn remove-key [sq box t]
  (update-in sq [:tracks box] (fn [ks] (vec (remove (fn [[kt]] (= kt t)) ks)))))

(defn curve
  "A track's keys as steps of height over the sequence's time: [[t0 t1 h off?] …], each key held until the next
   one (the last to the end)."
  [work line ks length]
  (let [ns (nodes work line) sp (spine ns) ks (vec (sort-by first ks))]
    (vec (for [[i [t x]] (map-indexed vector ks)
               :let [t1 (if (< (inc i) (count ks)) (first (nth ks (inc i))) length)
                     {:keys [h off]} (height ns sp (resolve-point ns x))]]
           [t t1 h (boolean off)]))))
