;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · what was changed by hand in a tree that came made (#650, #323)
;; A tree box that keeps a tree from its inlet (a layer: what cac wrote, a fn made) holds {:tree t :layer L :touches [T …]}: L is the
;; layer as it came, and what t has that L has not was changed by hand: the touches. When the layer is made again they are put
;; back on it, one by one, and a touch where the layer now says another thing than it said is asked about (✎?): it stays, and
;; the musician says whether it is still wanted. Nothing here judges whether a note is good: cac judge does, when asked.
;;
;; A touch is data:
;;   {:voice {:name "cello" :i 1} :bar 0 :at 2 :dur 1   where: a voice, a measure (from 0; a voice without measures is one), a stretch in beats
;;    :mine [[:note {…}] …]                               what was written there
;;    :set {:pitch "d4"}                                  a note for a note: only what changed of it (the layer's rhythm and syllables stay)
;;    :seen [[["b3" 1]] …]}                               what the layer said there when it was written (and each time it was said to stay)
;;   {:voice … :bar … :set {:key "g minor"} :attrs true}  attributes of a voice, a measure or (without :voice) the tree
;;   {:voice … :whole [:voice …] :seen [n]}               a voice whose measures no longer line up with the layer's, one added, or (nil) taken away
;; :layer is :same while the tree is the layer.

(ns kairotic.retouch
  (:require [clojure.string :as str]
            [kairotic.canvas :as cv]
            [kairotic.mt :as mt]))

(def ^:private eps 1e-6)
(defn- same? [a b] (< (js/Math.abs (- a b)) eps))
(defn- before? [a b] (< a (- b eps)))
(defn- r6 [x] (cv/round-to x 6))

(defn- full [t] (mt/explicit (mt/expand t)))

(defn- clean "A node without what is not music: its ids." [n]
  (if (mt/node? n) (mt/make (mt/tag n) (dissoc (mt/attrs n) :id) (mapv clean (mt/kids n))) n))

;; ───────── where things are ─────────

(defn- find-tags [t tag path]
  (cond (not (mt/node? t)) []
        (= tag (mt/tag t)) [{:path path :node t}]
        :else (vec (mapcat (fn [[i k]] (find-tags k tag (conj path i))) (map-indexed vector (mt/kids t))))))

(defn- voices [t]
  (let [vs (find-tags t :voice []) vs (if (seq vs) vs [{:path [] :node t}])]
    (vec (map-indexed (fn [i v] (let [n (:name (mt/attrs (:node v)))] (assoc v :key (cond-> {:i i} n (assoc :name n))))) vs))))

(defn- bars [v] (let [ms (find-tags v :measure [])] (if (seq ms) ms [{:path [] :node v}])))

(defn- find-voice [vs {:keys [name i]}]
  (if name (first (filter #(= name (:name (:key %))) vs)) (get vs i)))

(defn- dur-of [n]
  (cond (not (mt/node? n)) 0
        (mt/leaf-tags (mt/tag n)) (if (:grace (mt/attrs n)) 0 (or (:dur (mt/attrs n)) 1))
        :else (try (mt/duration (mt/make :seq {} [n])) (catch :default _ 0))))

(defn- items
  "What a measure (or a voice without them) holds, in time: [{:t :d :ns [node …]} …]. One with things placed by :at is one item."
  [n]
  (let [ks (mt/kids n)]
    (if (some #(:at (mt/attrs %)) (filter mt/node? ks))
      [{:t 0 :d (dur-of (mt/make :seq {} ks)) :ns ks}]
      (loop [ks (seq ks) t 0 out []]
        (if-not ks out
          (let [d (dur-of (first ks))] (recur (next ks) (+ t d) (conj out {:t t :d d :ns [(first ks)]}))))))))

(defn- end-of [its] (reduce (fn [e x] (max e (+ (:t x) (:d x)))) 0 its))
(defn- nodes [its] (vec (mapcat :ns its)))
(defn- leaf [x] (let [n (first (:ns x))] (when (and (= 1 (count (:ns x))) (mt/leaf-tags (mt/tag n))) n)))

(defn- untied [n]
  (cond (= :chord (mt/tag n)) (mt/with-kids n (mapv untied (mt/kids n)))
        (contains? (mt/attrs n) :tie) (mt/update-attrs n dissoc :tie)
        :else n))

(defn- sized [n d] (mt/update-attrs n assoc :dur (r6 d)))

(defn- cut
  "The items around the stretch [a b): {:pre :mid :post nodes, :held (a note that began before goes on into it), :tail (beats
   the last one goes on after it)}. What cannot be cut (a tuplet) leaves a rest where it stood outside the stretch."
  [its a b]
  (reduce
   (fn [o {:keys [t d ns] :as x}]
     (let [e (+ t d) into* (fn [o k n] (update o k into n)) rest* (fn [d] [:rest {:dur (r6 d)}])]
       (cond
         (or (before? t a) (same? t a))
         (cond (and (before? t a) (or (before? e a) (same? e a))) (into* o :pre ns)
               (same? t a) (cond (or (zero? d) (before? e b) (same? e b)) (into* o :mid ns)
                                 (leaf x) (-> o (into* :mid [(untied (sized (leaf x) (- b a)))]) (assoc :tail (- e b)))
                                 :else (-> o (into* :mid [(rest* (- b a))]) (into* :post [(rest* (- e b))])))
               :else
               (let [n (leaf x) on? (before? b e)
                     o (-> o (into* :pre [(if n (untied (sized n (- a t))) (rest* (- a t)))])
                           (into* :mid [(if n (untied (sized n (- (min e b) a))) (rest* (- (min e b) a)))])
                           (assoc :held true))]
                 (cond (not on?) o n (assoc o :tail (- e b)) :else (into* o :post [(rest* (- e b))]))))
         (or (same? t b) (before? b t)) (into* o :post ns)
         (or (before? e b) (same? e b)) (into* o :mid ns)
         (leaf x) (-> o (into* :mid [(untied (sized (leaf x) (- b t)))]) (assoc :tail (- e b)))
         :else (-> o (into* :mid [(rest* (- b t))]) (into* :post [(rest* (- e b))])))))
   {:pre [] :mid [] :post []} its))

;; ───────── what is said there ─────────

(defn- said-of [n]
  (let [a (mt/attrs n) nm (fn [a] (or (:pitch a) (:hz a)))]
    (case (mt/tag n)
      :note [(nm a) (r6 (or (:dur a) 1))]
      :rest [nil (r6 (or (:dur a) 1))]
      :chord [(mapv #(nm (mt/attrs %)) (mt/kids n)) (r6 (or (:dur a) 1))]
      [(pr-str (clean n)) (r6 (dur-of n))])))

(defn- said
  "What a stretch says: [[pitch beats] …] (nil a rest, a vector a chord), after :held when a note that began before goes on into it."
  [{:keys [mid held]}]
  (into (if held [:held] []) (map said-of (remove #(zero? (dur-of %)) mid))))

(defn- heard "The same, by its sound: d#4 is eb4." [s]
  (let [h (fn [p] (or (when (string? p) (try (mt/midi-of {:pitch p}) (catch :default _ nil))) p))]
    (mapv (fn [x] (if (vector? x) [(if (vector? (first x)) (mapv h (first x)) (h (first x))) (second x)] x)) s)))

(defn- in-words [s]
  (let [held (= :held (first s)) xs (remove keyword? s)
        w (fn [[p]] (cond (nil? p) "a rest" (vector? p) (str/join "+" p) :else (str p)))]
    (cond (empty? xs) "nothing" held (str "a longer " (str/join " " (map w xs))) :else (str/join " " (map w xs)))))

;; ───────── what was changed ─────────

(defn- changed-attrs [a b & but]
  (let [a (apply dissoc a :id but) b (apply dissoc b :id but)]
    (when (not= a b) (into {} (for [k (distinct (concat (keys a) (keys b))) :when (not= (get a k) (get b k))] [k (get b k)])))))

(defn- note-for-note
  "What changes of the layer's note when mine is one note (or chord, or rest) in the place of one, or nil."
  [mid mine]
  (let [[x] mid [y] mine]
    (when (and (= 1 (count mid) (count mine)) (mt/node? x) (mt/node? y) (= (mt/tag x) (mt/tag y)) (#{:note :rest} (mt/tag x)))
      (changed-attrs (mt/attrs x) (mt/attrs y) :dur))))

(defn- touch-at
  "The touch of the stretch [a b) of a bar: what layer items la say there, and items mine; nil if they are the same."
  [la mine a b where]
  (let [l (cut la a b) m (:mid (cut mine a b))]
    (when (or (:held l) (:tail l) (not= (mapv clean (:mid l)) (mapv clean m)))
      (let [s (when-not (:held l) (note-for-note (:mid l) m))]
        (cond-> (assoc where :at (r6 a) :dur (r6 (- b a)) :mine (mapv clean m) :seen [(said l)]) s (assoc :set s))))))

(defn- bar-stretches
  "Where two bars differ: the stretches [a b) between the instants where something begins in both."
  [a b]
  (let [ia (items a) ib (items b) ea (end-of ia) eb (end-of ib)]
    (cond
      (= (mapv clean (mt/kids a)) (mapv clean (mt/kids b))) []
      (not (same? ea eb)) [[0 (max ea eb)]]
      :else
      (let [ts (fn [its] (map :t (remove #(zero? (:d %)) its)))
            common (vec (dedupe (filter (fn [t] (some #(same? t %) (ts ib))) (ts ia))))
            edges (if (seq common) (conj common ea) [0 ea])
            edges (if (same? 0 (first edges)) edges (into [0] edges))]
        (vec (for [[x y] (partition 2 1 edges)
                   :let [f (fn [its] (mapv clean (:mid (cut its x y))))]
                   :when (not= (f ia) (f ib))]
               [x y]))))))

(defn- whole-seen [v] (hash (clean v)))

(defn- differences
  "Where tree b differs from tree a (both full), in a's places: [{:voice :bar :stretch [a b]} | an attribute touch | {:voice :whole}]."
  [a b]
  (let [va (voices a) vb (voices b)
        pairs (if (= (count va) (count vb))
                (map vector va vb)
                (map (fn [v] [v (first (filter #(= (:name (:key %)) (:name (:key v))) vb))]) va))
        new (when (not= (count va) (count vb)) (remove (fn [v] (some #(identical? v (second %)) pairs)) vb))
        at-root (when-not (= [] (:path (first va))) (changed-attrs (mt/attrs a) (mt/attrs b)))]
    (vec
     (concat
      (when at-root [{:set at-root :attrs true}])
      (mapcat
       (fn [[x y]]
         (if-not y
           [{:voice (:key x) :whole nil}]
           (let [bx (bars (:node x)) by (bars (:node y)) vs (changed-attrs (mt/attrs (:node x)) (mt/attrs (:node y)))]
             (concat
              (when vs [{:voice (:key x) :set vs :attrs true}])
              (if (or (not= (count bx) (count by)) (not= (= [] (:path (first bx))) (= [] (:path (first by)))))
                [{:voice (:key x) :whole (:node y)}]
                (mapcat (fn [k p q]
                          (concat (when-let [s (when (seq (:path p)) (changed-attrs (mt/attrs (:node p)) (mt/attrs (:node q))))]
                                    [{:voice (:key x) :bar k :set s :attrs true}])
                                  (for [s (bar-stretches (:node p) (:node q))] {:voice (:key x) :bar k :stretch s})))
                        (range) bx by))))))
       pairs)
      (for [v new] {:voice (:key v) :whole (:node v) :added true})))))

;; ───────── putting them back ─────────

(defn- longer [ns extra]
  (let [n (peek ns)]
    (if (and n (mt/node? n) (mt/leaf-tags (mt/tag n)) (not (:grace (mt/attrs n))))
      (conj (pop ns) (sized n (+ (dur-of n) extra)))
      (conj ns [:rest {:dur (r6 extra)}]))))

(defn- put-notes
  "A bar's nodes with touch t written in them, or nil where the bar has no room for it."
  [its {:keys [at dur mine set]}]
  (let [end (end-of its)]
    (when (before? at end)
      (let [b (min end (+ at dur)) {:keys [pre mid post held tail]} (cut its at b)
            sounding (remove #(zero? (dur-of %)) mid)
            mine (if (and set (not held) (= 1 (count mid) (count sounding)) (= (mt/tag (first mid)) (mt/tag (first mine))))
                   [(let [n (first mid) a (merge (mt/attrs n) set)]
                      (mt/with-attrs n (into {} (remove (fn [[k v]] (and (contains? set k) (nil? v))) a))))]
                   (vec (:mid (cut (items (mt/make :seq {} mine)) 0 (- b at)))))]
        (vec (concat pre (if tail (longer mine tail) mine) post))))))

(defn- state-of
  "How touch t stands on a layer that says l there: :same (the layer writes it too), :kept, or :asked (it says another thing than
   when it was written)."
  [{:keys [mine seen set]} l]
  (let [now (heard (said l))]
    (cond (and (= now (heard (said {:mid mine}))) (or (nil? set) (= [:pitch] (keys set)))) :same
          (some #(= now (heard %)) seen) :kept
          (= now (heard (said {:mid mine}))) :kept
          :else :asked)))

(defn put
  "Layer l with touches ts written on it: {:tree … :states [{:state :kept|:asked|:same|:waiting :now what the layer says there …}
   …]}, one for each touch (:waiting: the layer has no such voice or measure). A layer nothing changes is itself."
  [l ts]
  (if (empty? ts)
    {:tree l :states []}
    (let [f (full l) vs (voices f)
          one (fn [[tree out] {:keys [voice bar whole attrs set] :as t}]
                (let [v (when voice (find-voice vs voice)) wait [tree (conj out {:state :waiting})]
                      write (fn [path n] (if (= path []) n (mt/apply-op tree [:set path n])))
                      attr (fn [path] [(let [n (mt/node-at tree path) a (merge (mt/attrs n) set)]
                                         (write path (mt/with-attrs n (into {} (remove (fn [[k x]] (and (contains? set k) (nil? x))) a)))))
                                       (conj out {:state :kept})])]
                  (cond
                    (and attrs (nil? voice)) (attr [])
                    (contains? t :whole)
                    (let [st (if (or (nil? v) (some #{(whole-seen (:node v))} (:seen t))) :kept :asked)]
                      (cond (and v whole) [(write (:path v) whole) (conj out {:state st})]
                            ;; (taken away when all else is written: the places of the other voices stay)
                            v [(write (:path v) [:voice {:retouch/gone true}]) (conj out {:state st})]
                            whole [(if (#{:piece :par} (mt/tag tree)) (mt/with-kids tree (conj (mt/kids tree) whole)) [:par tree whole])
                                   (conj out {:state :kept})]
                            :else wait))
                    (nil? v) wait
                    (nil? bar) (attr (:path v))
                    :else
                    (let [b (get (bars (:node v)) bar) path (when b (into (:path v) (:path b)))]
                      (cond (nil? b) wait
                            attrs (attr path)
                            :else
                            (let [its (items (:node b)) ks (put-notes (items (mt/node-at tree path)) t)]
                              (if-not ks wait
                                (let [c (cut its (:at t) (min (end-of its) (+ (:at t) (:dur t))))]
                                  [(write path (mt/with-kids (mt/node-at tree path) ks))
                                   (conj out {:state (state-of t c) :now (said c)})]))))))))
          order (sort-by (fn [[_ t]] [(if (contains? t :whole) 1 0) (or (:at t) -1)]) (map-indexed vector ts))
          [tree out] (reduce one [f []] (map second order))
          states (mapv second (sort-by first (map (fn [[i _] s] [i s]) order out)))
          gone (fn gone [n] (if (mt/node? n) (mt/with-kids n (into [] (comp (remove #(and (mt/node? %) (:retouch/gone (mt/attrs %)))) (map gone)) (mt/kids n))) n))]
      {:tree (cond (every? #(= :waiting (:state %)) states) l
                   (some #(and (contains? % :whole) (nil? (:whole %))) ts) (gone tree)
                   :else tree)
       :states states})))

;; ───────── the data of a tree box ─────────

(defn layer-of "The layer a tree box's data were written on, or nil." [{:keys [layer tree]}]
  (if (= :same layer) tree layer))

(defn- merged
  "The touches there were (ts), with what tree t has now that they do not say (ds: differences with put l ts)."
  [l t ts ds]
  (let [fl (full l) ft (full t) lv (voices fl) tv (voices ft)
        ;; the same voice in the tree as it is now: by its place, or by its name when there are more or fewer
        tree-voice (fn [k] (if (= (count lv) (count tv)) (get tv (:i k)) (find-voice tv k)))
        note? (fn [t] (and (:bar t) (not (:attrs t))))
        whole-of (fn [k] (some #(when (and (contains? % :whole) (= k (:voice %))) %) ts))
        ;; attributes: what changed now, over what had
        ts (reduce (fn [ts d]
                     (let [i (first (keep-indexed (fn [i t] (when (and (:attrs t) (= (select-keys t [:voice :bar]) (select-keys d [:voice :bar]))) i)) ts))]
                       (if i (update-in ts [i :set] merge (:set d)) (conj ts d))))
                   (vec ts) (filter :attrs ds))
        ;; voices written whole
        wholes (filter #(contains? % :whole) ds)
        ts (reduce (fn [ts d]
                     (let [v (find-voice lv (:voice d))]
                       (conj (vec (remove #(and (= (:voice d) (:voice %)) (or (note? %) (contains? % :whole))) ts))
                             {:voice (:voice d) :whole (:whole d) :seen (if (and v (not (:added d))) [(whole-seen (:node v))] [])})))
                   ts wholes)
        ts (mapv (fn [t] (if (and (:whole t) (some #(= (:voice t) (:voice %)) ds)) (assoc t :whole (:node (or (find-voice tv (:voice t)) {:node (:whole t)}))) t)) ts)
        ;; notes: a new stretch takes in the touches it meets, and is read again from the layer and from the tree
        news (remove #(whole-of (:voice %)) (filter :stretch ds))]
    (reduce
     (fn [ts [where ds]]
       (let [mine? (fn [t] (and (note? t) (= where (select-keys t [:voice :bar]))))
             lb (get (bars (:node (find-voice lv (:voice where)))) (:bar where)) tb (get (bars (:node (tree-voice (:voice where)))) (:bar where))
             la (when lb (items (:node lb))) ta (when tb (items (:node tb)))]
         (if-not (and la ta) ts
           (reduce (fn [ts [a b]]
                     (let [[a b met] (loop [a a b b]
                                       (let [met (filter (fn [t] (and (mine? t) (before? (:at t) b) (before? a (+ (:at t) (:dur t))))) ts)
                                             a2 (reduce min a (map :at met)) b2 (reduce max b (map #(+ (:at %) (:dur %)) met))]
                                         (if (and (same? a a2) (same? b b2)) [a b met] (recur a2 b2))))
                           t (touch-at la ta a b where)]
                       (cond-> (vec (remove (set met) ts)) t (conj t))))
                   ts (map :stretch ds)))))
     ts (group-by #(select-keys % [:voice :bar]) news))))

(defn touches
  "What was changed by hand in the data of a tree box, over its layer: [touch …]; [] without a layer."
  [d]
  (let [l (layer-of d) ts (vec (:touches d))]
    (if (or (nil? l) (= :same (:layer d)) (nil? (:tree d)))
      ts
      (let [p (:tree (put l ts)) ds (if (= p (:tree d)) [] (differences (full p) (full (:tree d))))]
        (if (empty? ds) ts (merged l (:tree d) ts ds))))))

(defn- with-touches [l ts]
  (let [t (:tree (put l ts))]
    (cond-> {:tree t :layer (if (= t l) :same l)} (seq ts) (assoc :touches (vec ts)))))

(defn again
  "The data of a tree box when its layer is made again as l: what was changed by hand in d put back on it."
  [d l]
  (with-touches l (touches d)))

(defn settle
  "The data d with its touch n (all with nil) settled: :mine, it stays and what the layer says now is no longer asked about;
   :layer, it goes and the layer's notes come back."
  [d how n]
  (let [l (layer-of d) ts (touches d) {:keys [states]} (put l ts) on? (fn [i] (or (nil? n) (= n i)))]
    (with-touches l
      (vec (keep-indexed (fn [i t]
                           (cond (not (on? i)) t
                                 (= how :layer) nil
                                 (contains? t :whole) (if-let [v (find-voice (voices (full l)) (:voice t))] (update t :seen #(vec (distinct (cons (whole-seen (:node v)) %)))) t)
                                 (:now (nth states i)) (update t :seen #(vec (distinct (cons (:now (nth states i)) %))))
                                 :else t))
                         ts)))))

(defn- bar-start [v k]
  (+ (or (mt/late-by v) 0) (reduce + 0 (map #(end-of (items (:node %))) (take k (bars v))))))

(defn report
  "The touches of a tree box's data, as they are shown: [{:n :state :voice (its name) :i (its place) :bar (from 1) :beat (from the start)
   :mine :was :now (in words) :why} …]."
  [d]
  (let [l (layer-of d) ts (touches d)]
    (if (empty? ts) []
      (let [{:keys [states]} (put l ts) vs (voices (full (:tree d))) lvs (voices (full l))]
        (vec (map-indexed
              (fn [n t]
                (let [{:keys [state now]} (nth states n) k (:voice t)
                      v (when k (if (= (count vs) (count lvs)) (get vs (:i k)) (find-voice vs k)))
                      mine (cond (:attrs t) (str/join " " (map (fn [[k v]] (str (name k) " " (if (nil? v) "–" (if (string? v) v (pr-str v))))) (:set t)))
                                 (contains? t :whole) (if (:whole t) "the voice" "no voice")
                                 :else (in-words (said {:mid (:mine t)})))
                      was (when (:mine t) (in-words (first (:seen t)))) now (when now (in-words now))]
                  (cond-> {:n n :state state :mine mine
                           :why (case state
                                  :same (str "Yours: " mine ". The layer writes it too.")
                                  :waiting (str "Yours: " mine ". The layer has no place for it now; it waits.")
                                  :asked (if now
                                           (str "Yours: " mine ". You wrote it where the layer said " was "; now it says " now ".")
                                           (str "Yours: " mine ". The layer has changed under it."))
                                  (str "Yours: " mine "." (when now (str " The layer says " now "."))))}
                    k (assoc :i (or (some (fn [[i x]] (when (identical? x v) i)) (map-indexed vector vs)) (:i k)))
                    (:name k) (assoc :voice (:name k))
                    (:bar t) (assoc :bar (inc (:bar t)))
                    was (assoc :was was) now (assoc :now now)
                    (and v (:mine t) (get (bars (:node v)) (:bar t))) (assoc :beat (r6 (+ (bar-start (:node v) (:bar t)) (:at t)))))))
              ts))))))
