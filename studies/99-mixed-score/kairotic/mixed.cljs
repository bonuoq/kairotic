;; SPDX-License-Identifier: MPL-2.0
(ns kairotic.mixed
  "Study 99 · a mixed score: what one tree of a player, the player's bow and the electronics says, read as sound and
   drawn on three staves over one time. Pure functions: a tree and the signs (signs.edn) in, data or SVG text out.
   The notes themselves are the continuum's (kairotic.continuum); this adds what it does not draw yet."
  (:require [clojure.string :as str] [kairotic.mt :as mt] [kairotic.spell :as sp] [kairotic.continuum :as ct]))

;; ───────── reading the tree ─────────

(defn tempo [tree] (or (:tempo (mt/attrs tree)) 60))

(defn flat
  "What the voice called nm holds, in order: [{:tag :a (attributes) :beat :dur :path} …], notes, rests and marks."
  [tree nm]
  (let [i (first (keep-indexed (fn [i v] (when (= nm (:name (mt/attrs v))) i)) (mt/kids tree)))
        out (atom []) beat (atom 0)]
    (letfn [(walk [n path k]
              (when (mt/node? n)
                (let [tg (mt/tag n) a (mt/attrs n) d (* k (or (:dur a) 0))]
                  (case tg
                    (:note :rest) (do (swap! out conj {:tag tg :a a :beat @beat :dur d :path path}) (swap! beat + d))
                    (:dyn :text :param) (swap! out conj {:tag tg :a a :beat @beat :dur d :path path})
                    (let [k (if (and (= :tuplet tg) (:ratio a)) (* k (/ (second (:ratio a)) (first (:ratio a)))) k)]
                      (doall (map-indexed (fn [j x] (walk x (conj path j) k)) (mt/kids n))))))))]
      (when i (walk (nth (mt/kids tree) i) [i] 1)))
    @out))

(defn total "How long the tree lasts, in seconds." [tree]
  (* (/ 60 (tempo tree)) (reduce max 0 (mapcat (fn [v] (map (fn [e] (if (#{:note :rest} (:tag e)) (+ (:beat e) (:dur e)) 0))
                                                            (flat tree (:name (mt/attrs v)))))
                                               (mt/kids tree)))))

(def levels {"ppp" 0.05 "pp" 0.1 "p" 0.2 "mp" 0.32 "mf" 0.45 "f" 0.65 "ff" 0.85 "fff" 1 "sf" 0.85 "sfz" 0.95})

(defn dynamics
  "How loud the cello is over the time, [[t v] …]: held from one dynamic to the next, in a line under a hairpin, which
   ends on the dynamic written there (or a little further on, when none is). An sf is of its note alone."
  [tree]
  (let [s (/ 60 (tempo tree)) es (flat tree "cello")
        marks (sort-by :beat (keep (fn [e] (when-let [v (and (= :note (:tag e)) (get levels (:dyn (:a e))))] (assoc e :v v))) es))
        pins (filter #(and (= :dyn (:tag %)) (#{"<" ">"} (:mark (:a %)))) es)
        at (fn [b] (some #(when (< (js/Math.abs (- b (:beat %))) 0.01) %) marks))]
    (loop [bs (sort (distinct (concat (map :beat marks) (map :beat pins)))) v 0.32 out []]
      (if-let [b (first bs)]
        (let [m (at b) v0 (or (:v m) v)
              pin (some #(when (= b (:beat %)) %) pins)
              out (conj out [(* s b) v] [(* s b) v0])]
          (cond
            pin (let [e (+ b (:dur pin))
                      to (or (:v (at e)) (max 0.03 (min 1 (if (= "<" (:mark (:a pin))) (+ v0 0.25) (- v0 0.25)))))]
                  (recur (rest bs) to (conj out [(* s e) to])))
            (and m (str/starts-with? (:dyn (:a m)) "sf"))
            (let [e (+ b (:dur m))] (recur (rest bs) v (conj out [(* s e) v0] [(* s e) v])))
            :else (recur (rest bs) v0 out)))
        (if (seq out) out [[0 v]])))))

(defn bow-points
  "The points of a parameter of the bow, in order: {:beat :v :from path :to path}, where :from is the ramp that begins
   there and :to the one that ends there. Two ramps that meet share a point."
  [tree nm]
  (let [ps (filter #(and (= :param (:tag %)) (= nm (:name (:a %)))) (flat tree "bow"))]
    (reduce (fn [out {:keys [beat dur a path]}]
              (let [p (peek out)
                    out (if (and p (:to p) (< (js/Math.abs (- beat (:beat p))) 0.001) (= (:v p) (:value a)))
                          (conj (pop out) (assoc p :from path))
                          (conj out {:beat beat :v (:value a) :from path}))]
                (if (:to a) (conj out {:beat (+ beat dur) :v (:to a) :to path}) out)))
            [] ps)))

(defn set-bow-point "The tree with point i of the bow's parameter nm at v." [tree nm i v]
  (let [{:keys [from to]} (nth (bow-points tree nm) i)
        put (fn [t path k] (if path (mt/apply-op t [:attrs path (assoc (mt/attrs (mt/node-at t path)) k v)]) t))]
    (-> tree (put from :value) (put to :to))))

(defn- hz-of [a] (* (or (:hz a) (* 440 (js/Math.pow 2 (/ (- (mt/midi-of (dissoc a :cents)) 69) 12)))) (js/Math.pow 2 (/ (or (:cents a) 0) 1200))))

(defn cello
  "What the stand-in cello plays: {:notes [{:id :t :dur :hz :gliss :sound :path}] :dyn :position :weight}, in seconds. Tied notes
   are one."
  [tree signs]
  (let [s (/ 60 (tempo tree))
        curve (fn [nm] (let [ps (mapv (fn [p] [(* s (:beat p)) (:v p)]) (bow-points tree nm))] (if (seq ps) ps [[0 0.5]])))]
    {:notes (:out (reduce (fn [{:keys [out open]} {:keys [a beat dur path]}]
                            {:open (:tie a)
                             :out (if open
                                    (update-in out [(dec (count out)) :dur] + (* s dur))
                                    (conj out {:id (or (:id a) (str "b" beat)) :t (* s beat) :dur (* s dur) :hz (hz-of a) :gliss (or (:gliss a) 0)
                                               :sound (or (:sound (get signs (:tech a))) {}) :path path}))})
                          {:out [] :open false} (filter #(= :note (:tag %)) (flat tree "cello"))))
     :dyn (dynamics tree) :position (curve :bow-position) :weight (curve :bow-weight)}))

(defn objects "The sound objects: [{:id :t :dur (seconds) :path :o (the object, as written)} …]." [tree]
  (let [s (/ 60 (tempo tree))]
    (vec (keep (fn [{:keys [a beat path dur]}]
                 (when-let [o (:object a)]
                   {:id (or (:id a) (str "o" beat)) :t (* s beat) :dur (* s (or (:dur o) dur)) :path path :o o}))
               (flat tree "electronics")))))

;; ───────── changing it ─────────

(defn update-node [tree path f] (mt/apply-op tree [:attrs path (f (mt/attrs (mt/node-at tree path)))]))

(defn tidy "A number as one would write it: three figures." [x]
  (if (or (zero? x) (not (js/isFinite x))) 0 (js/Number (.toPrecision x 3))))

(def bounds "What each curve of an object may be." {:hz [25 9000] :lo [25 9000] :hi [25 9000] :amp [0 1]})

(defn move-point
  "A curve with its point i at [x v]: the first and the last keep their place in time, one between stays between its
   neighbours."
  [curve i [x v] [lo hi]]
  (let [n (count curve)
        x (if (or (zero? i) (= i (dec n))) (first (nth curve i))
              (max (+ 0.01 (first (nth curve (dec i)))) (min (- (first (nth curve (inc i))) 0.01) x)))]
    (assoc curve i [(tidy x) (tidy (max lo (min hi v)))])))

(defn add-point "A curve with one more point: [curve its-index]." [curve [x v]]
  (let [i (count (take-while #(< (first %) x) curve))]
    (if (or (zero? i) (= i (count curve))) [curve nil]
        [(vec (concat (subvec curve 0 i) [[(tidy x) (tidy v)]] (subvec curve i))) i])))

(defn drop-point "Without its point i; the ends stay." [curve i]
  (if (< 0 i (dec (count curve))) (vec (concat (subvec curve 0 i) (subvec curve (inc i)))) curve))

(defn with-signs "The tree with the signs its notes ask for written in it (:signs), so that a file has all it needs." [tree signs]
  (let [used (set (keep #(:tech (:a %)) (flat tree "cello")))]
    (mt/with-attrs tree (assoc (mt/attrs tree) :signs (select-keys signs used)))))

;; ───────── drawing it ─────────

(def W 1400)
(def cello-h 200)
(def bow-top 224) (def bow-h 92)
(def el-top 340) (def el-h 300)
(def amp-top 650) (def amp-h 34)
(def H 696)
(def lo-hz 25) (def hi-hz 9000)

(defn- r1 [x] (/ (js/Math.round (* 10 x)) 10))
(defn- esc [s] (mt/esc-xml (str s)))
(defn el [tg a & body] (str "<" tg (apply str (map (fn [[k v]] (when (some? v) (str " " (name k) "=\"" (esc (if (number? v) (r1 v) v)) "\""))) a)) ">" (apply str body) "</" tg ">"))
(defn- path-d [pts] (str "M" (str/join "L" (map (fn [[x y]] (str (r1 x) " " (r1 y))) pts))))

(defn x-at "x of a time in seconds." [end] (ct/time-x W cello-h end nil))
(defn hz-y [hz] (+ el-top (* el-h (- 1 (/ (js/Math.log (/ (max lo-hz (min hi-hz hz)) lo-hz)) (js/Math.log (/ hi-hz lo-hz)))))))
(defn y-hz [y] (* lo-hz (js/Math.pow (/ hi-hz lo-hz) (- 1 (/ (- y el-top) el-h)))))
(defn amp-y [v] (+ amp-top (* amp-h (- 1 v))))
(defn y-amp [y] (- 1 (/ (- y amp-top) amp-h)))
(defn bow-y [v] (+ bow-top (* bow-h (- 1 v))))
(defn y-bow [y] (- 1 (/ (- y bow-top) bow-h)))
(defn weight-px [v] (+ 1.5 (* 11 v)))

(defn- head-y [a]
  (let [{:keys [step base]} (ct/layout W cello-h) s (sp/parse (name (:pitch a)))]
    (- base (* step (- (+ (* 7 (:oct s)) (:step s)) (second (get ct/clef-bottom "F")))))))

(defn sign-svg "A sign's strokes, sp pixels to a staff space, standing at x y." [{:keys [draw]} x y sp]
  (apply str (map (fn [{:keys [d fill]}]
                    (el "path" {:d d :transform (str "translate(" (r1 x) " " (r1 y) ") scale(" sp ")")
                                :class (if fill "sg fill" "sg") :stroke-width (str (/ 1.4 sp))}))
                  draw)))

(defn cello-svg
  "The first staff: the continuum's notes, and over them the signs, the words, the dynamics, hairpins and slurs."
  [tree signs]
  (let [end (total tree) s (/ 60 (tempo tree)) x (x-at end) es (flat tree "cello")
        {:keys [step base]} (ct/layout W cello-h) sp (* 2 step) top (- base (* 8 step)) dy (+ base (* 10.4 step))
        voice (first (filter #(= "cello" (:name (mt/attrs %))) (mt/kids tree)))
        by-id (into {} (keep (fn [e] (when-let [i (:id (:a e))] [i e])) es))
        above (fn [a] (- (min top (head-y a)) (* 2.4 sp)))]
    (str
     (ct/svg [:par (mt/attrs tree) voice] W cello-h {:no-grid true :prelude {:key 0 :meter "4/4"}})
     (apply str
            (for [[before {:keys [tag a beat dur]}] (map vector (cons nil es) es) :let [nx (x (* s beat)) sg (get signs (:tech a))]]
              (case tag
                :note (let [y (head-y a)]
                        (el "g" {:class "over" :data-over (:id a)}
                            (case (:head sg)
                              :cross (el "path" {:class "sg" :stroke-width "1.6" :d (str "M" (- nx step) " " (- y step) "l" (* 2 step) " " (* 2 step) "m0 " (- (* 2 step)) "l" (- (* 2 step)) " " (* 2 step))})
                              :hollow (el "path" {:class "hollow" :stroke-width "1.4" :d (let [r (* 1.3 step)] (str "M" nx " " (- y r) "l" r " " r "l" (- r) " " r "l" (- r) " " (- r) "Z"))})
                              "")
                            (when (and sg (seq (:draw sg))) (sign-svg sg nx (above a) sp))
                            (when (and (:text sg) (not= (:tech a) (:tech (:a before)))) (el "text" {:x nx :y (- (above a) 2) :class "tech" :text-anchor "middle"} (esc (:text sg))))
                            (when (some #{:accent} (:art a)) (el "path" {:class "sg" :stroke-width "1.4" :d (str "M" (- nx 6) " " (- y (* 2 step) 4) "l12 4l-12 4")}))
                            ;; tied over a barline, one sound: a line as long as it lasts
                            (when (and (:tie a) (not (:tie (:a before))))
                              (let [after (drop-while #(<= (:beat %) beat) (filter #(= :note (:tag %)) es)) n (count (take-while #(:tie (:a %)) after))
                                    e (nth after n nil)]
                                (when e (el "path" {:class "held-line" :d (str "M" (+ nx 12) " " y "H" (- (x (* s (+ (:beat e) (:dur e)))) 10))}))))
                            (when (:text a) (el "text" {:x (+ nx 7) :y 12 :class "words"} (esc (:text a))))
                            (when (:dyn a) (el "text" {:x nx :y dy :class "dyn" :text-anchor "middle"} (esc (:dyn a))))
                            (when-let [b (get by-id (:slur a))]
                              (let [bx (x (* s (:beat b))) by (- (head-y (:a b)) 10) y (- y 10)]
                                (el "path" {:class "slur" :d (str "M" (r1 nx) " " (r1 y) "Q" (r1 (/ (+ nx bx) 2)) " " (r1 (- (min y by) 26)) " " (r1 bx) " " (r1 by))})))))
                :dyn (let [x0 (+ nx 14) x1 (- (x (* s (+ beat dur))) 14) y (- dy 5) up (= "<" (:mark a))]
                       (el "path" {:class "pin" :d (if up (str "M" x1 " " (- y 6) "L" x0 " " y "L" x1 " " (+ y 6))
                                                       (str "M" x0 " " (- y 6) "L" x1 " " y "L" x0 " " (+ y 6)))}))
                ""))))))

(defn- handle [x y h cls] (el "circle" {:cx x :cy y :r 5 :class (str "handle " cls) :data-h h :tabindex "0"}))

(defn bow-svg
  "The second staff, the action: the bow between fingerboard and bridge, as a stroke as thick as its weight."
  [tree]
  (let [end (total tree) s (/ 60 (tempo tree)) x (x-at end)
        ps (bow-points tree :bow-position) ws (bow-points tree :bow-weight)
        at (fn [t] (let [pts (map (fn [p] [(:beat p) (:v p)]) ws)
                         a (last (filter #(<= (first %) (+ t 1e-6)) pts)) b (first (filter #(>= (first %) (- t 1e-6)) pts))]
                     (cond (nil? a) (second b) (nil? b) (second a) (= (first a) (first b)) (second a)
                           :else (+ (second a) (* (- (second b) (second a)) (/ (- t (first a)) (- (first b) (first a))))))))
        ;; the ramps that follow one another are one stroke
        runs (reduce (fn [rs p] (if (:to p) (conj (pop rs) (conj (peek rs) p)) (conj rs [p]))) [] ps)]
    (str
     (apply str (for [[v t] [[1 "bridge"] [0.5 "ord."] [0 "fingerboard"]]]
                  (str (el "line" {:x1 92 :x2 (- W 14) :y1 (bow-y v) :y2 (bow-y v) :class "rule"})
                       (el "text" {:x 86 :y (+ 3 (bow-y v)) :text-anchor "end" :class "lab"} t))))
     (apply str
            (for [r runs :let [q (map (fn [p] [(x (* s (:beat p))) (bow-y (:v p)) (weight-px (or (at (:beat p)) 0.3))]) r)]]
              (el "path" {:class "bow" :d (str (path-d (concat (map (fn [[a b w]] [a (- b (/ w 2))]) q) (reverse (map (fn [[a b w]] [a (+ b (/ w 2))]) q)))) "Z")})))
     (apply str (map-indexed (fn [i p] (handle (x (* s (:beat p))) (bow-y (:v p)) (str "bow|bow-position|" i) "pos")) ps))
     ;; the weight is held by the upper edge of the stroke
     (apply str (map-indexed (fn [i w] (let [p (nth ps i nil)]
                                         (when p (let [px (x (* s (:beat w))) py (- (bow-y (:v p)) 9 (weight-px (:v w)))]
                                                   (el "path" {:class "handle weight" :data-h (str "bow|bow-weight|" i) :tabindex "0"
                                                               :d (str "M" (- px 5) " " (+ py 3) "h10l-5 -8Z")})))))
                             ws)))))

(def ^:private staff-names ["g2" "b2" "d3" "f3" "a3" "e4" "g4" "b4" "d5" "f5"])
(defn- note-hz [nm] (hz-of {:pitch nm}))

(defn axis-svg "The third staff's paper: every C with its Hz, and the lines of a grand staff at their true pitch." []
  (str
   (apply str (for [o (range 1 9) :let [f (note-hz (str "c" o)) y (hz-y f)]]
                (str (el "line" {:x1 92 :x2 (- W 14) :y1 y :y2 y :class "rule"})
                     (el "text" {:x 86 :y (+ 3 y) :text-anchor "end" :class "lab"} (str "C" o " · " (js/Math.round f))))))
   (apply str (for [n staff-names :let [y (hz-y (note-hz n))]] (el "line" {:x1 92 :x2 (- W 14) :y1 y :y2 y :class "line"})))
   (el "text" {:x 86 :y (- el-top 1) :text-anchor "end" :class "lab"} "Hz")
   (el "text" {:x 86 :y (+ 4 (amp-y 0.5)) :text-anchor "end" :class "lab"} "loudness")
   (el "line" {:x1 92 :x2 (- W 14) :y1 (amp-y 0) :y2 (amp-y 0) :class "rule"})))

(defn comb "A comb of n teeth, w × h, lying (grains) or standing (density)." [x y w h n lying]
  (el "path" {:class "comb" :d (if lying
                                  (str "M" (r1 x) " " (r1 y) "h" (r1 w) (apply str (for [i (range n)] (str "M" (r1 (+ x (* w (/ i (dec n))))) " " (r1 y) "v" (r1 h)))))
                                  (str "M" (r1 x) " " (r1 y) "v" (r1 h) (apply str (for [i (range n)] (str "M" (r1 x) " " (r1 (+ y (* h (/ i (dec n))))) "h" (r1 w))))))}))

(defn curve-px "A curve of an object, in pixels." [x ob k]
  (mapv (fn [[u v]] [(x (+ (:t ob) (* u (:dur ob)))) ((if (= :amp k) amp-y hz-y) v)]) (get-in ob [:o k])))

(defn object-svg
  "A sound object after Mattias Sköld's notation: its place (● pitched, ◆ dystonic, ■ complex) and how it moves, the
   width of its spectrum, how dense it is (a comb with more teeth), its grains (a comb lying down), what it is like; and
   under the staff how loud it is. Chosen, each point of its curves can be held."
  [ob x chosen]
  (let [{:keys [kind density grain like]} (:o ob) hz (curve-px x ob :hz) lo (curve-px x ob :lo) hi (curve-px x ob :hi) amp (curve-px x ob :amp)
        [sx sy] (first hz) [_ ly] (first lo) [_ hy] (first hi)
        ;; the first grain's speed, in teeth: 2 when slow … 6 when fast
        teeth (fn [r] (max 2 (min 6 (js/Math.round (inc (/ (js/Math.log (max 2 r)) (js/Math.log 2)))))))]
    (el "g" {:class (str "object" (when chosen " sel")) :data-object (:id ob)}
        (el "path" {:class "band" :d (str (path-d (concat hi (reverse lo))) "Z")})
        (el "path" {:class "edge" :d (path-d hi)}) (el "path" {:class "edge" :d (path-d lo)})
        (el "line" {:class "width" :x1 sx :x2 sx :y1 hy :y2 ly})
        (el "path" {:class "contour" :d (path-d hz)})
        (case (keyword kind)
          :pitched (el "circle" {:class "sym" :cx sx :cy sy :r 6})
          :dystonic (el "path" {:class "sym" :d (str "M" (r1 sx) " " (r1 (- sy 7.5)) "l7.5 7.5l-7.5 7.5l-7.5 -7.5Z")})
          (el "rect" {:class "sym" :x (- sx 5.5) :y (- sy 5.5) :width 11 :height 11}))
        (if (>= (or density 0.5) 1)
          (el "rect" {:class "sym" :x (- sx 18) :y (- (/ (+ ly hy) 2) 10) :width 5 :height 20})
          (comb (- sx 18) (- (/ (+ ly hy) 2) 10) 7 20 (+ 2 (js/Math.round (* 4 (or density 0.5)))) false))
        (when grain (comb (+ sx 10) (- hy 14) 22 7 (teeth (second (first (:rate grain)))) true))
        (when like (el "text" {:class "like" :x (+ sx (if grain 40 8)) :y (- hy 6)} (str "[" (esc like) "]")))
        (el "path" {:class "amp" :d (str (path-d (concat amp [[(first (last amp)) (amp-y 0)] [sx (amp-y 0)]])) "Z")})
        (when chosen
          (apply str (for [k [:lo :hi :hz :amp]]
                       (apply str (map-indexed (fn [i [px py]] (handle px py (str "obj|" (:id ob) "|" (name k) "|" i) (name k))) (curve-px x ob k)))))))))

(defn electronics-svg [tree chosen]
  (let [x (x-at (total tree))] (apply str (map #(object-svg % x (= chosen (:id %))) (objects tree)))))

(defn bars-svg "The barlines through the action and the electronics, and the number of each measure, to play from it." [tree]
  (let [x (x-at (total tree)) s (/ 60 (tempo tree))
        bs (reductions + 0 (map (fn [m] (reduce + (map #(or (:dur (mt/attrs %)) 0) (filter #(#{:note :rest} (mt/tag %)) (mt/kids m))))) (mt/kids (first (mt/kids tree)))))]
    (apply str (map-indexed (fn [i b] (str (el "line" {:class "bar" :x1 (x (* s b)) :x2 (x (* s b)) :y1 (- bow-top 4) :y2 (+ amp-top amp-h)}))) (rest bs)))))
