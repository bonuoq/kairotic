;; SPDX-License-Identifier: MPL-2.0
;; Study 92 · fold: a history as the app tells it. Evaluated inside the app (its page's namespace, user), by the
;; tool that wrote histories.edn and by the study's page for a .kairotic of your own: the types of the changes are the
;; app's (tx-log, #765), not a copy of them. Gives the text of an EDN vector, one map for each change of the line on
;; screen, along its longest way from the start (:fork, where another branch leaves it).
(in-ns 'user)

(let [short (fn [s n] (let [s (str s)] (if (> (count s) n) (str (subs s 0 (dec n)) "…") s)))
      one (fn [e] (if (= 1 (count e)) (first e) (vec e)))     ; [:b3] → :b3; [:b5 :b2], a box inside another, stays
      place (fn [b] [(short (:text b) 60) (:x b) (:y b)])
      ;; the work open, or the one a file holds (the page puts it here: read, not opened, so nothing is kept)
      d (or (.-kairoticFoldDb js/window) (db))
      nodes (vals (:nodes d))
      depth (fn [p] (reduce + (map second (db-segments d p))))
      txs (vec (when (seq nodes) (tx-log d (apply max-key depth (for [n nodes] [(:id n) (count (:events n))])))))
      way (set (map (comp first :pos) txs))
      forks (set (for [n nodes :when (and (:parent n) (not (way (:id n))))] [(:parent n) (:at n)]))
      t0 (some :t txs)
      change
      (fn [i tx]
        (let [facts (tx-datoms d tx)
              of (fn [a] (filter (fn [f] (= a (:a f))) facts))
              pairs (fn [a] (for [[e fs] (group-by :e (of a))]
                              [e (:v (first (remove :added fs))) (:v (first (filter :added fs)))]))
              texts (pairs :text)
              made (for [[e u v] texts :when (and (nil? u) v)] e)
              gone (for [[e u v] texts :when (and u (nil? v))] e)
              after (as-of d (:pos tx))
              box-at (fn [e] (when (= 1 (count e)) (get-in after [:boxes (first e)])))
              whole (set (concat made gone))
              touched (distinct (for [f facts :when (and (seq (:e f)) (not (whole (:e f))) (not= :line (:a f))
                                                         (some #{(:a f)} box-attrs))] (:e f)))]
          (filter (fn [[_ v]] (if (coll? v) (seq v) (some? v)))      ; without what is empty
                  [[:i (inc i)] [:type (:type tx)] [:types (:types tx)]
                   [:fork (when (forks (:pos tx)) true)]
                   [:s (when (and t0 (:t tx)) (js/Math.round (/ (- (:t tx) t0) 1000)))]
                   [:via (:via tx)] [:made-via (:made-via tx)] [:proposed-by (:proposed-by tx)]
                   [:why (some-> (:why tx) (short 160))]
                   [:label (when (= :mark (:type tx))
                             (let [m (second (:event tx))] (short (or (when (map? m) (:label m)) (name (first (:event tx)))) 40)))]
                   [:event (short (pr-str (:event tx)) 120)]
                   [:made (into {} (for [[e u v] texts :when (and (nil? u) v)]
                                     [(one e) (if-let [b (box-at e)] (place b) [(short v 60)])]))]
                   [:gone (mapv one gone)]
                   [:texts (into {} (for [[e u v] texts :when (and u v)] [(one e) [(short u 60) (short v 60)]]))]
                   [:moved (into {} (for [e (distinct (map :e (concat (of :x) (of :y)))) :when (not (whole e))
                                          :let [b (box-at e)] :when b] [(one e) [(:x b) (:y b)]]))]
                   [:touched (mapv one touched)]
                   [:wired (vec (for [f (of :line) :when (and (:added f) (= [] (:e f)))] (:v f)))]
                   [:unwired (vec (for [f (of :line) :when (and (not (:added f)) (= [] (:e f)))] (:v f)))]
                   [:inside (let [n (count (filter (fn [f] (seq (:e f))) (of :line)))] (when (pos? n) n))]
                   [:notes (let [n (count (distinct (map :e (mapcat of [:layer :mark :projection]))))] (when (pos? n) n))]])))
      line (fn [kvs] (str "{" (str/join " " (for [[k v] kvs] (str k " " (pr-str v)))) "}"))]
  (str "[" (str/join "\n   " (map line (map-indexed change txs))) "]"))
