;; SPDX-License-Identifier: MPL-2.0
;; pbind · a pattern as data: an EDN map of sequences and #pat/… generators
;; Part of @kairotic/patterns. Written against the Kairotic API (api/…).
;; Its source is EDN, read without evaluating anything: safe in a shared room, like a tree box. What it
;; sends is a pattern value (a factory of streams), never the sequence, so a player makes the events in
;; each tab from the same source and seed and everyone hears the same.
(let [;; the seed, the passes and loop, from the box text: pbind 7 · pbind 7 4 · pbind 7 loop
      opts-of (fn [args] {:seed (or (:seed args) 0)
                          :repeat (if (:loop args) :inf (max 1 (js/Math.round (or (:repeat args) 1))))})
      holes (fn [data] (api/pattern-holes "pbind" (:source data)))
      spec-of (fn [data] (let [r (api/compiled "pbind" (:source data))] (when (= :ok (:status r)) (:value r))))
      ;; a new map for the box: written in its source, one gesture of the history
      rewrite (fn [m now]
                (let [ps (api/pbind-problems m)]
                  (cond (seq ps) {:effects [[:print (str "pbind: " (first ps))]]}
                        (= m now) {}                            ; the same again: nothing changes
                        :else {:effects [[:keep {:source (api/pbind-source m)}]]})))]
  {;; ── about ──
   :class "pbind"
   :license "MPL-2.0"
   :doc "A pattern as data: an EDN map whose values are sequences (vectors, each going round on its own, so different lengths shift against each other), constants and generators (#pat/choose [0.25 0.5], #pat/white [0 7], #pat/shuffle, #pat/walk, #pat/series, #pat/hold [4 [:c :g]] one value per 4 beats, #pat/chord [0 4 7]) and rhythms (#pat/euclid [3 8], #pat/pulses [1 0 0 1 0 0 1 0], #pat/necklace \"x..x..x.\", #pat/chance [5 16]: in :dur the lengths between onsets, the other keys going on note by note; in another key, :pulse by custom, the pulses one by one, :pulse 0 a silence). It sends its pattern whenever it changes, for a player: the seed (pbind 7) makes its randomness the same for everyone, each key with its own. pbind 7 4 repeats it four times, pbind 7 loop for ever. A map on its inlet replaces it, [:set :dur [1 0.5]] one key, [:unset :amp] removes one. :tree is a musical tree whose notes are the events (:midinote :sustain :dur :voice :amp, notes that start together at :dur 0), every other key going on over them note by note ({:tree … :dur #pat/euclid [3 8]} its pitches on a tresillo; {:tree {:of … :voices [0]}} some of its voices); a tree on its inlet (a tree box, cac partimento, comes) becomes its :tree. #pat/in [:pitches [\"c4\" \"e4\"]] is a hole: a value that a message changes while it plays, with an inlet of its own (or by name on the left, [:pitches [60 64]]); it is heard from the next note, nothing starts again and nothing is written. What fills it is read for its key: a tree gives pitches to :note and durations to :dur, a necklace or a euclid its rhythm to :dur; :clear puts back what is written."
   :usage "pbind [seed] [repeat] [loop]"
   :io (fn [{:keys [data]}] [(inc (count (holes data))) 1])
   :dynamic-io true
   :inlet-names (fn [{:keys [data]}] (holes data))

   ;; ── arguments ──
   :args [[:seed 0] [:repeat 1] [:loop false]]

   ;; ── data: its source, with its own history ──
   :display :code
   :language "pbind"
   :model api/code-model
   :template "{:degree [0 2 4 7 4 2]\n :dur    [0.5 0.5 0.5 0.5 1 1]\n :amp    #pat/white [0.2 0.4]}"

   ;; ── what it sends when it changes ──
   :sends (fn [{:keys [data args state]}]
            (when-let [m (spec-of data)] (api/pbind-pattern m (assoc (opts-of args) :in (:in state)))))
   ;; another seed or number of passes: what its holes hold stays
   :retext (fn [{:keys [state]}] {:state state})

   ;; ── logic ──
   :receive (fn [{:keys [inlet value data args state]}]
              (let [r (api/compiled "pbind" (:source data))
                    m (when (= :ok (:status r)) (:value r))
                    names (holes data)
                    [hole v :as msg] (api/hole-message names inlet value)]
                (cond
                  ;; a value for a hole: heard from the next event, and nothing is written
                  msg
                  (if-let [p (when (and m (= 2 (count msg))) (api/hole-problem m hole v))]
                    {:effects [[:print (str "pbind: " p)]]}
                    (let [in (if (= 2 (count msg)) (assoc (:in state) hole v) (dissoc (:in state) hole))]
                      (cond-> {:state (assoc state :in in)}
                        m (assoc :out [[0 (api/pbind-pattern m (assoc (opts-of args) :in in))]]))))
                  (and (number? inlet) (pos? inlet)) {}
                  (and (map? value) (not (api/pattern? value))) (rewrite value m)
                  (and (vector? value) (= :set (first value)) (keyword? (second value)) (= 3 (count value)))
                  (if m (rewrite (assoc m (second value) (nth value 2)) m) {:effects [[:print "pbind: its source does not read yet"]]})
                  (and (vector? value) (= :unset (first value)) (keyword? (second value)))
                  (if m (rewrite (dissoc m (second value)) m) {})
                  ;; with holes, a name that is none of them is a slip, not a tree
                  (and (seq names) (vector? value) (keyword? (first value)) (not (api/tree-tag? (first value))))
                  {:effects [[:print (str "pbind: " (first value) " is not one of its holes (" (apply str (interpose " " names)) ")")]]}
                  ;; a musical tree (a tree box, cac, comes, a transcription): its notes are the events (#450)
                  (and (some? value) (not (keyword? value)) (api/tree? value))
                  (rewrite (assoc (or m {}) :tree value) m)
                  m {:out [[0 (api/pbind-pattern m (assoc (opts-of args) :in (:in state)))]] :show :bang}
                  (= :compiling (:status r)) {}
                  :else {:effects [[:print (str "pbind: " (or (:error r) "empty"))]]})))})
