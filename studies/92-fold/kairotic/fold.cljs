;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 92 · fold: a history read at several distances (#298, #382).
;;
;; The history of a work is every change, and stays so. What is folded is how it is read: neighbouring changes become
;; one piece that says what is in it, and opens. Four distances, from the ground up:
;;   0  every change
;;   1  by box: the changes of a number, or of the notes, of one box; a stretch of boxes and wires
;;   2  by type: neighbours of the same type, whichever the box
;;   3  passages: what lies between two marks (a snapshot, a take), or between two pauses
;; A mark is never folded nor crossed, a branch that leaves the line is never hidden inside a piece, and moments keep
;; their number. What does not change what the work is or says — a box moved, an official package that came with the
;; box that needs it — does not cut a piece: it goes inside, counted apart.
;;
;; Pure: a change is a map as reader.cljs gives it ({:i :type :types :s :made :gone :texts :moved :wired …}); the page
;; draws the pieces.

(ns kairotic.fold
  (:require [clojure.string :as str]))

(def distances [:change :box :type :passage])

(defn klass "The class of a box's text: \"osc~ 220\" → \"osc~\"." [text] (first (str/split (str/trim (str text)) #"\s+")))

(defn short-name "What names a box: its class, and its line when it has one: \"patch @second\"." [text]
  (let [[c l] (str/split (str/trim (str text)) #"\s+")] (if (and l (str/starts-with? l "@")) (str c " " l) c)))

(defn mark? [c] (= :mark (:type c)))

(defn package-boxes
  "The boxes (ids) that hold an official package: a component box whose source is one's."
  [changes]
  (let [comps (set (for [c changes [id [text]] (:made c) :when (= "component" (klass text))] id))]
    (set (for [c changes id (:touched c) :when (and (comps id) (str/includes? (str (:event c)) ":source \";; @kairotic/"))] id))))

(defn aside
  "Why a change does not cut a piece: :moved (only how the work is shown changed), :package (an official package came),
   or nil if it does."
  [packages c]
  (let [ids (concat (keys (:made c)) (:touched c) (:gone c))]
    (cond (= #{:interface} (:types c)) :moved
          (and (seq ids) (every? packages ids) (empty? (:wired c))) :package)))

(defn box-of "The one box a change is about, or nil." [c]
  (let [ids (:touched c)] (when (= 1 (count ids)) (first ids))))

(defn- joins?
  "Does change c go on with piece p at this distance? (Marks, pauses and branches are seen to before.)"
  [distance p c]
  (case distance
    :change false
    :passage true
    :type (= (:type p) (:type c))
    :box (and (= (:type p) (:type c))
              (or (not (#{:parameter :material} (:type c)))
                  (and (some? (box-of c)) (= (:box p) (box-of c)))))
    false))

(defn fold
  "The pieces of a history at a distance (:change, :box, :type or :passage): a vector of
   {:from :to (moments) :type :types :box :n :asides {:moved n :package n} :changes [c …]}, in order, every change in
   one of them. opts: :gap, seconds without a change that always cut (none if nil); :keep, a test of changes that are
   never folded."
  ([changes distance] (fold changes distance {}))
  ([changes distance {:keys [gap keep]}]
   (let [packages (package-boxes changes)
         alone? (fn [c] (or (mark? c) (and keep (keep c))))
         start (fn [c a] (cond-> {:from (:i c) :to (:i c) :type (:type c) :types (:types c) :n 1 :asides {} :changes [c]
                                  :alone (boolean (alone? c)) :quiet (some? a)}
                           a (assoc :asides {a 1})
                           (box-of c) (assoc :box (box-of c))))
         into-piece (fn [p c a]
                      (cond-> (-> p (assoc :to (:i c)) (update :n inc) (update :changes conj c) (update :types into (:types c)))
                        a (update-in [:asides a] (fnil inc 0))
                        ;; the first change that counts names the piece
                        (and (:quiet p) (nil? a)) (assoc :quiet false :type (:type c) :box (box-of c))))
         step (fn [ps c]
                (let [p (peek ps) before (peek (:changes p)) a (aside packages c)
                      cut? (or (nil? p) (= :change distance) (:alone p) (alone? c) (:fork before)
                               (and gap (:s c) (:s before) (> (- (:s c) (:s before)) gap)))]
                  (if (and (not cut?) (or a (:quiet p) (joins? distance p c)))
                    (conj (pop ps) (into-piece p c a))
                    (conj ps (start c a)))))]
     (reduce step [] changes))))

;; ───── what a piece says ─────

(defn net
  "What a piece did in the end: {:made :gone (boxes there now and not before, and the other way round) :wired
   :unwired :classes (boxes of another class) :params :edited (boxes) :moved :packages :notes}. What was made and
   taken away inside it is not counted."
  [packages {:keys [changes]}]
  (let [made (distinct (mapcat (comp keys :made) changes)) gone (mapcat :gone changes)
        last-word (fn [plus minus]                     ; x → was it there at the end (true), at the start (false)?
                    (reduce (fn [m c] (merge (reduce (fn [m x] (assoc m x -1)) m (minus c)) (zipmap (plus c) (repeat 1)))) {} changes))
        first-word (fn [plus minus]
                     (reduce (fn [m c] (merge (zipmap (plus c) (repeat 1)) (zipmap (minus c) (repeat -1)) m)) {} changes))
        kept (fn [plus minus sign]                     ; first and last say the same: it was made (or taken) for good
               (let [a (first-word plus minus) z (last-word plus minus)]
                 (vec (for [[x s] z :when (and (= s sign) (= (a x) sign))] x))))
        mk (comp keys :made)
        real (fn [ids] (vec (remove packages ids)))
        texts (for [c changes [id [u v]] (:texts c)] [id u v])]
    {:made (real (kept mk :gone 1)) :gone (real (kept mk :gone -1))
     :wired (kept :wired :unwired 1) :unwired (kept :wired :unwired -1)
     :classes (vec (distinct (for [[id u v] texts :when (not= (klass u) (klass v))] id)))
     :params (vec (distinct (for [[id u v] texts :when (= (klass u) (klass v))] id)))
     :edited (real (distinct (for [c changes :when ((:types c) :material) id (:touched c)] id)))
     :moved (vec (distinct (mapcat (comp keys :moved) changes)))
     :packages (vec (filter packages made))
     :notes (reduce + (keep :notes changes))}))

(defn- words [n one] (str n " " one (when (not= 1 n) (if (str/ends-with? one "x") "es" "s"))))

(defn numbers
  "The numbers of box id that its changes moved: [{:arg k :points [[moment value] …]} …], the first point the value it
   had before."
  [id changes]
  (let [num (fn [t] (when (and t (re-matches #"-?\d*\.?\d+" t)) (js/parseFloat t)))
        steps (for [c changes :let [[u v] (get (:texts c) id)] :when (and u (= (klass u) (klass v)))
                    :let [a (str/split u #"\s+") b (str/split v #"\s+")] :when (= (count a) (count b))
                    k (range 1 (count a)) :let [x (num (a k)) y (num (b k))] :when (and x y (not= x y))]
                [k (:i c) x y])]
    (vec (for [[k ss] (sort-by key (group-by first steps))]
           {:arg k :points (into [[(dec (second (first ss))) (nth (first ss) 2)]] (map (fn [[_ i _ y]] [i y])) ss)}))))

(defn title
  "A piece in a few words, given the texts of the boxes at its end (id → text): \"4 boxes, 8 wires\",
   \"gain~ 0.2 → 0.8\", \"tree edited 3 times\"."
  [packages texts {:keys [n type box changes] :as p}]
  (let [{:keys [made gone wired unwired classes params edited moved notes] :as w} (net packages p)
        name-of (fn [id] (or (some-> (get texts id) short-name) (if (vector? id) (str/join "/" (map name id)) (name id))))
        c (first changes)
        some-of (fn [ids one] (when (seq ids) (words (count ids) one)))
        parts (remove nil?
                      [(if (= 1 (count made)) (name-of (first made)) (some-of made "box"))
                       (some-of wired "wire")
                       (when (seq gone) (str "− " (words (count gone) "box")))
                       (when (seq unwired) (str "− " (words (count unwired) "wire")))
                       (when (seq classes) (if (= 1 (count classes))
                                             (let [id (first classes) ts (keep (fn [c] (get (:texts c) id)) changes)]
                                               (str (klass (ffirst ts)) " → " (klass (second (last ts)))))
                                             (str (count classes) " of another class")))
                       (when (and (seq params) (or (= 1 (count params)) (= type :parameter)))
                         (let [id (first params) [q & more] (numbers id changes)]
                           (cond (next params) (str "numbers of " (count params) " boxes")
                                 (and q (empty? more)) (str (name-of id) " " (second (first (:points q))) " → " (second (last (:points q))))
                                 :else (str (name-of id) " adjusted"))))
                       (when (and (next params) (not= type :parameter)) (str "numbers of " (count params) " boxes"))
                       (when (seq edited)
                         (let [k (count (filter (fn [c] ((:types c) :material)) changes))]
                           (if (= 1 (count edited)) (str (name-of (first edited)) " edited" (when (> k 1) (str " " k " times")))
                               (str (count edited) " boxes edited"))))
                       (when (pos? notes) (words notes "note"))])]
    (cond (mark? c) (str (or (not-empty (:label c)) "snapshot"))
          (seq parts) (str/join ", " parts)
          (seq moved) (if (= 1 (count moved)) (str (name-of (first moved)) " moved") (str (count moved) " boxes moved"))
          (seq (:packages w)) (words (count (:packages w)) "package")
          :else (if (= 1 n) (name (or type :change)) (str n " changes, back where it was")))))

;; ───── the work at a moment, and one box ─────

;; As much of the patch as a drawing needs: {:boxes {id [text x y]} :lines [[a o b i] …]}.

(defn- patch-step [p c]
  (let [p (-> p (update :boxes #(apply dissoc % (:gone c)))
              (update :boxes into (filter (fn [[id v]] (and (keyword? id) (= 3 (count v)))) (:made c))))
        p (reduce (fn [p [id [_ v]]] (if (get-in p [:boxes id]) (assoc-in p [:boxes id 0] v) p)) p (:texts c))
        p (reduce (fn [p [id [x y]]] (if (get-in p [:boxes id]) (update-in p [:boxes id] (fn [[t]] [t x y])) p)) p (:moved c))
        off (set (:unwired c))]
    (update p :lines (fn [ls] (into (vec (remove off ls)) (:wired c))))))

(defn patches "The patch at every moment, from 0 (nothing yet): a vector, moment → patch." [changes]
  (vec (reductions patch-step {:boxes {} :lines []} changes)))

(defn patch-at "The patch at moment i." [changes i]
  (reduce patch-step {:boxes {} :lines []} (take i changes)))

(defn texts-of "What the boxes of a patch say: id → text." [patch]
  (into {} (map (fn [[id [t]]] [id t])) (:boxes patch)))

(defn of-box
  "The changes of box id: made, rewritten, edited, moved, wired, taken away (and those of what is inside it)."
  [id changes]
  (let [mine? (fn [e] (or (= e id) (and (vector? e) (= id (first e)))))]
    (filterv (fn [c] (or (some mine? (concat (keys (:made c)) (:gone c) (:touched c) (keys (:moved c))))
                         (some (fn [[a _ b]] (or (= a id) (= b id))) (concat (:wired c) (:unwired c)))))
             changes)))

(defn piece-at "The index of the piece that holds moment i." [pieces i]
  (first (keep-indexed (fn [k p] (when (<= (:from p) i (:to p)) k)) pieces)))

(defn walk
  "The moment to go to from i, forwards (dir 1) or back (-1), as the folded history is walked: the end of each piece,
   or of each change of one that is open (open: the :from of the pieces open)."
  [pieces open i dir]
  (let [stops (sort (into [0] (mapcat (fn [p] (if (contains? open (:from p)) (map :i (:changes p)) [(:to p)]))) pieces))]
    (or (if (pos? dir) (first (filter (fn [s] (> s i)) stops)) (last (filter (fn [s] (< s i)) stops))) i)))
