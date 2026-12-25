;; SPDX-License-Identifier: MPL-2.0
;; prosody · where a sung text and its meter disagree, judged with the language's weights (discussion #536)
;; (This file is not prosody.cljs: its build, dist/prosody.mjs, would meet the engine's assets/prosody.mjs.)
;; Part of @kairotic/melopoeia. Written against the Kairotic API (api/…).
;; A tree with lyrics in (a text box's, a chorale's, any tree whose notes carry :syl and :accent): the same tree out,
;; each clash's why and cost on its note (the analysis layer, as cac judge writes a broken rule: a score that shows
;; the analysis says it there), and the clashes on the right, each with its rule. The weights are the language's
;; (lang/*.edn: :prominence of each class, :pairs of each kind of clash), brought as a task; a weight can be changed by
;; a message, or dragged in the box, and the tree is judged again while it is dragged.
(let [origins ["npm:@kairotic/melopoeia@0.7.0/dist/melopoeia.mjs" "kairotic/packages/melopoeia/melopoeia.mjs"]
      word (fn [x] (cond (keyword? x) (name x) (symbol? x) (name x) (nil? x) nil :else (str x)))
      kw (fn [x] (when-let [w (word x)] (keyword w)))
      ;; the language a tree sings in: the box's word, or the first :lang its syllables or its voices say
      lang-of (fn [args tree]
                (or (word (:lang args))
                    (some :lang (api/sung-syllables tree))
                    (some (fn [x] (when (and (vector? x) (map? (second x))) (:lang (second x)))) (tree-seq vector? seq tree))))
      round (fn [x] (/ (js/Math.round (* 100 x)) 100))
      weights-of (fn [st] (let [w (get-in st [:langs (:lang st)])]
                            {:prominence (merge (:prominence w) (:prominence (:own st)))
                             :pairs (merge (:pairs w) (:pairs (:own st)))}))
      ;; each claim with the kind of pair it is ([more less]), read from its syllables
      with-kinds (fn [tree cs]
                   (let [by-path (into {} (map (fn [s] [[(:voice s) (:verse s) (:path s)] s]) (api/sung-syllables tree)))]
                     (mapv (fn [c] (let [a (by-path [(:voice c) (:verse c) (:at c)]) b (by-path [(:voice c) (:verse c) (:against c)])]
                                     (cond-> c (and a b) (assoc :pair-kind [(:accent a) (:accent b)]))))
                           cs)))
      result (fn [st]
               (let [{:keys [prominence pairs]} (weights-of st)
                     cs (with-kinds (:tree st) (api/prosody-claims (:tree st) prominence {:pairs pairs}))
                     ;; the kinds of clash in this tree, and those weighed here (one weighed 0 stays, to drag back up)
                     kinds (->> (concat (keep :pair-kind cs) (keys (:pairs (:own st)))) distinct (sort-by pr-str) vec)
                     st (assoc st :kinds kinds :n (count cs) :total (round (reduce + 0 (map :cost cs))))]
                 {:state st
                  :show {:lang (:lang st) :n (:n st) :total (:total st)
                         :kinds (mapv (fn [k] [k (get pairs k 1)]) kinds)}
                  :out [[1 cs] [0 (api/prosody-annotate (:tree st) cs)]]}))
      ready? (fn [st] (and (:tree st) (contains? (:langs st) (:lang st))))]
  {;; ── about ──
   :class "prosody"
   :license "MPL-2.0"
   :doc "Where a sung text and its meter disagree. A tree with lyrics in (a text box's, a chorale's: notes with :syl and :accent): the same tree out (left), each clash's why and cost on its note — the analysis layer, so a score after it that shows its analysis marks each clashing note red, the stronger the more it costs, its why on hover —, and the clashes on the right, each {:rule :at :against :cost :cost-of :why}. A clash: a syllable more prominent than its neighbour falls on a weaker place in the bar (mt/prosody-claims' rule :stress-on-weaker); its cost, the prominence between them × the metric levels between their places × the weight of that kind of pair. The weights are the language's (the tree's :lang, or the box's word: de, grc, ja): :prominence of each class, :pairs of each kind of clash — German's counted from how much Bach avoids each. [:pair :C :F 0.5] weighs a kind of clash anew (0: none), [:prominence :S 2] a class; a weight in the box can be dragged, and the tree is judged again as it moves. :reset takes the language's weights again; :weights sends those it judges with (right)."
   :usage "prosody [de|grc|ja]"
   :io [1 2]
   :size [230 58]

   ;; ── arguments ──
   :args [[:lang nil]]

   ;; ── tasks: the language's weights, from the package's module ──
   :tasks {:weights (fn [id _]
                      (.then (api/import-module origins)
                             (fn [m]
                               (let [w (js->clj (.weights m id))]
                                 {:prominence (into {} (map (fn [[k v]] [(keyword k) v]) (get w "prominence")))
                                  :pairs (into {} (map (fn [[a b v]] [[(keyword a) (keyword b)] v]) (get w "pairs")))}))))}

   ;; ── logic ──
   :receive (fn [{:keys [inlet value state args]}]
              (let [st (or state {})
                    go (fn [st] (cond (ready? st) (result st)
                                      (and (:lang st) (not (contains? (:asked st) (:lang st))))
                                      {:state (update st :asked (fnil conj #{}) (:lang st)) :effects [[:weights (:lang st)]]}
                                      :else {:state st}))]
                (cond
                  (= inlet :task)
                  (if (:error value)
                    {:out [[1 [:error (:error value)]]]}
                    (go (assoc-in st [:langs (:arg value)] (:value value))))

                  (and (sequential? value) (= :pair (first value)) (= 4 (count value)) (number? (nth value 3)))
                  (go (assoc-in st [:own :pairs [(kw (nth value 1)) (kw (nth value 2))]] (max 0 (nth value 3))))
                  (and (sequential? value) (= :prominence (first value)) (= 3 (count value)) (number? (nth value 2)))
                  (go (assoc-in st [:own :prominence (kw (nth value 1))] (nth value 2)))
                  (= value :reset) (go (dissoc st :own))
                  (= value :weights) {:out [[1 (weights-of st)]]}
                  (= value :bang) (if (ready? st) (result st) {})
                  (api/tree? value)
                  (go (assoc st :tree value :lang (lang-of args value)))
                  :else {})))

   ;; a weight dragged: up heavier, down lighter, by 0.05
   ;; (the kind and its weight as they were when pressed: weighed 0, a kind may leave the box while it is dragged)
   :gesture (fn [{:keys [hit dy start shown]}]
              (when (number? hit)
                (when-let [[[a b] w0] (or (get (:kinds start) hit) (get (:kinds shown) hit))]
                  [:pair a b (max 0 (/ (js/Math.round (* 20 (- w0 (/ dy 100)))) 20))])))

   ;; ── view ──
   :draw (fn [{:keys [shown w]}]
           (let [{:keys [lang n total kinds]} shown
                 head (cond (nil? n) (str "prosody" (when lang (str " " lang)) " · a tree with lyrics in")
                            (zero? n) (str "prosody " lang " · no clash")
                            :else (str "prosody " lang " · " n (if (= 1 n) " clash" " clashes") " · cost " total))]
             (into [[:rect {:x 1 :y 1 :w (- w 2) :h 56 :r 4 :stroke :grid :fill :bg}]
                    [:circle {:cx 12 :cy 14 :r 4 :fill (if (and n (pos? n)) :accent :grid)}]
                    [:text {:x 22 :y 17 :size 10 :fill :ink} head]]
                   ;; each kind of clash in this tree and its weight, a place to drag it (up heavier, down lighter)
                   (mapcat (fn [i [[a b] wt]]
                             (let [x (+ 8 (* 54 (mod i 4))) y (+ 34 (* 14 (quot i 4)))]
                               [[:rect {:x (- x 3) :y (- y 9) :w 50 :h 12 :r 2 :stroke :grid :fill :bg :hit i}]
                                [:text {:x x :y y :size 8 :fill :ink} (str (name a) "/" (name b) " " wt)]]))
                           (range) (take 8 kinds)))))

   ;; ── help ──
   :help {:inlets ["a tree with lyrics (text, a chorale); [:pair :C :F 0.5]; [:prominence :S 2]; :reset; :weights; bang"]
          :outlets ["the tree, each clash's why and cost on its note (the analysis layer)" "the clashes ({:rule :at :against :cost :cost-of :why}), the weights, or [:error \"…\"]"]
          :messages [["a tree" "judged with its language's weights"]
                     ["[:pair :C :F 0.5]" "a kind of clash weighed anew (0: no clash); dragging it in the box does the same"]
                     ["[:prominence :S 2]" "a class weighed anew"]
                     [":reset" "the language's weights again"]
                     [":weights" "sends the weights it judges with (right)"]
                     ["bang" "judges the tree again"]]
          :try "Write a line in text de: the tree comes through with its clashes. A score after it, with its analysis shown, marks each clashing note red (point at one for its why); drag a weight in the prosody box and watch the clashes change."}})
