;; SPDX-License-Identifier: MPL-2.0
;; pattern · a pattern as code: a Clojure expression that returns events, its randomness seeded
;; Part of @kairotic/patterns. Written against the Kairotic API (api/…).
;; Its source is evaluated (like a script), so in a shared room it does not run until this tab allows it:
;; (trust-scripts true). Inside it, rand, rand-int, rand-nth and shuffle are seeded by the box (pattern 7),
;; and pbind, pseq, pwhite, pchoose, pshuffle, pseries and pwalk are at hand.
(let [holes (fn [data] (api/pattern-holes "pattern" (:source data)))
      opts-of (fn [args source in]
                {:in in :seed (or (:seed args) 0) :source source
                 :repeat (if (:loop args) :inf (max 1 (js/Math.round (or (:repeat args) 1))))})
      pattern-of (fn [data args state]
                   (let [r (api/compiled "pattern" (:source data))]
                     (when (= :ok (:status r)) (api/code-pattern (:value r) (opts-of args (:source data) (:in state))))))]
  {;; ── about ──
   :class "pattern"
   :license "MPL-2.0"
   :doc "A pattern as code: a Clojure expression that returns a sequence of event maps (phrases inside are flattened) or one map, read as a pbind. Its randomness is seeded by the box (pattern 7: the same for everyone), and pbind, pseq, pwhite, pchoose, pshuffle, pseries and pwalk give lazy sequences, as in Overtone. pattern 7 4 plays four passes and pattern 7 loop goes round for ever: a (pbind m) takes them, and events written by hand, or phrases with their passes counted, (pbind m 1), are made again each time, drawing at random anew. It sends its pattern whenever it changes, for a player. In a shared room it runs only after (trust-scripts true); a pbind needs no trust. (in :pitches [\"c4\" \"e4\"]) as a value of a pbind or an event is a hole, as #pat/in in a pbind box: an inlet that changes it while it plays."
   :usage "pattern [seed] [repeat] [loop]"
   :io (fn [{:keys [data]}] [(inc (count (holes data))) 1])
   :dynamic-io true
   :inlet-names (fn [{:keys [data]}] (holes data))

   ;; ── arguments ──
   :args [[:seed 0] [:repeat 1] [:loop false]]

   ;; ── data: its source, with its own history ──
   :display :code
   :language "pattern"
   :model api/code-model
   :template "(pbind {:degree (pwhite 0 7)\n        :dur    (pchoose [0.25 0.25 0.5])\n        :octave [5 5 6]}\n       :inf)"

   ;; ── what it sends when it changes ──
   :sends (fn [{:keys [data args state]}] (pattern-of data args state))
   ;; another seed or number of passes: what its holes hold stays
   :retext (fn [{:keys [state]}] {:state state})

   ;; ── logic ──
   :receive (fn [{:keys [inlet value data args state]}]
              (let [r (api/compiled "pattern" (:source data)) ok? (= :ok (:status r))
                    [hole v :as msg] (api/hole-message (holes data) inlet value)]
                (cond ;; a value for a hole: heard from the next event, and nothing is written
                      msg
                      (let [st (assoc state :in (if (= 2 (count msg)) (assoc (:in state) hole v) (dissoc (:in state) hole)))]
                        (cond-> {:state st} ok? (assoc :out [[0 (pattern-of data args st)]])))
                      (and (number? inlet) (pos? inlet)) {}
                      ok? {:out [[0 (pattern-of data args state)]] :show :bang}
                      (= :compiling (:status r)) {}
                      :else {:effects [[:print (str "pattern: " (or (:error r) "empty"))]]})))})
