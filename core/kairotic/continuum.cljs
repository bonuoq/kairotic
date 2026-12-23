;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · continuum: a tree drawn at a resolution per axis (Study 52, discussion #217)
;;
;; A tree knows both domains of each note: where it is written (its beat, its value, its spelled name) and where it
;; really sounded (:tstamp.real, :dur.real, its exact Hz). The continuum draws it at a resolution per axis, each a
;; curve over the piece's time:
;;   time    0 where it sounded (proportional)            → 1 where it is written (its beat, with bar lines)
;;   pitch   0 its exact frequency → ½ the nearest key    → 1 its step on the staff, by its written name
;;   glyph   0 a stroke as thick as it is loud            → ½ a head with a line as long as it lasts → 1 its value
;; The curves are kept in the tree, on its root: {:continuum {:res {:time [r …] :pitch [r …] :glyph [r …]}}} (samples
;; evenly over the piece, 0…1), so they are part of the work and of its MEI. A take (kairotic.mei) can be shown in
;; place of the notes' own real time.
;;
;;   events   the sounds of a tree (a tied note is one), with both domains
;;   project  where each part of each sound is drawn, and how much of it, at a resolution
;;   svg      the drawing, as SVG text, for a box of w × h (the clef and key signature are the page's: Verovio)

(ns kairotic.continuum
  (:require [clojure.string :as str]
            [kairotic.canvas :as cv]
            [kairotic.spell :as sp]
            [kairotic.mei :as mei]
            [kairotic.lens :as ln]
            [kairotic.mt :as mt]))

(def N 41)

(defn clamp [x] (max 0 (min 1 x)))
(defn lerp [a b r] (+ a (* (- b a) r)))
(defn- r3 [x] (/ (js/Math.round (* 1000 x)) 1000))

(def presets
  "Resolution curves by name, as functions of the piece's time u (0…1): [time pitch glyph]."
  {:written      [(constantly 1) (constantly 1) (constantly 1)]
   :proportional [(constantly 0) (constantly 1) (constantly 0.5)]
   :tempered     [(constantly 0) (constantly 0.5) (constantly 0.5)]
   :graphic      [(constantly 0) (constantly 0) (constantly 0)]
   :mixed        [(constantly 0) (constantly 1) (constantly 0.6)]
   :dissolve     [(fn [u] (clamp (- 1 (* 2.2 (- u 0.18))))) (fn [u] (clamp (- 1 (* 1.6 (- u 0.35))))) (fn [u] (clamp (- 1 (* 1.5 (- u 0.25)))))]
   :crystallize  [(fn [u] (clamp (* 2.2 (- u 0.45)))) (fn [u] (clamp (* 1.6 (- u 0.2)))) (fn [u] (clamp (* 1.5 (- u 0.3))))]})

(defn preset-res
  "The resolution curves of a preset, as samples: {:time [r …] :pitch [r …] :glyph [r …]}."
  [k]
  (when-let [[ft fp fg] (get presets (keyword k))]
    (let [s (fn [f] (mapv (fn [i] (/ (js/Math.round (* 100 (f (/ i (dec N))))) 100)) (range N)))]
      {:time (s ft) :pitch (s fp) :glyph (s fg)})))

(defn at
  "A curve (samples evenly over 0…1, or one number) at u."
  [xs u]
  (cond (number? xs) (clamp xs)
        (empty? xs) 1
        (= 1 (count xs)) (clamp (first xs))
        :else (let [x (* (clamp u) (dec (count xs))) i (min (- (count xs) 2) (js/Math.floor x))]
                (clamp (lerp (nth xs i) (nth xs (inc i)) (- x i))))))

;; ───────── the sounds of a tree ─────────

(defn note-wires
  "A note's :wire as a vector of wires ({:send … :kind :rigid|:elastic :tol s :leader :performer|:electronics}): one
   map, or several in a vector."
  [w]
  (cond (map? w) [w] (sequential? w) (vec (filter map? w)) :else []))

(def ^:private bases [4 2 1 0.5 0.25 0.125])

(defn note-value
  "A written length in beats → {:base :dots :filled :flags :stem :exact}."
  [beats]
  (let [flags (fn [b] (if (>= b 1) 0 (js/Math.round (/ (js/Math.log (/ 1 b)) (js/Math.log 2)))))
        v (fn [b dots exact] {:base b :dots dots :filled (< b 2) :flags (flags b) :stem (< b 4) :exact exact})]
    (or (some (fn [b] (cond (< (js/Math.abs (- beats (* 1.5 b))) 1e-9) (v b 1 true)
                            (< (js/Math.abs (- beats b)) 1e-9) (v b 0 true)))
              bases)
        (v (or (first (filter #(<= % beats) bases)) 0.125) 0 false))))

(defn- all-voices
  "The voices of a tree, written out (melody strings as notes, fragments expanded, every measure its meter), in the
   order they are written; a tree with no :voice is one voice."
  [tree]
  (let [x (mt/with-meters (mt/explicit (mt/expand tree)))]
    (if (= :voice (mt/tag x)) [x] (or (seq (filter #(= :voice (mt/tag %)) (tree-seq mt/node? mt/kids x))) [x]))))

(defn- first-voice [tree] (first (all-voices tree)))

(declare voice-events)

(defn events
  "The sounds of a tree's first voice, in order: {:id :beat :wbeats (written, a tied note's whole length) :wire :ws :wd
   (written, in seconds at its tempo) :t :dur (where it really sounded, or as written) :midi (exact) :midi2 (the end
   of its glissando) :name (written) :amp :src (where the note is written, when the tree remembers it: mt/expand-source)}.
   With a take, :amp is how loud the take heard the note when it kept that. With a take, where that take played each
   note (notes it did not play are left out)."
  ([tree] (events tree nil))
  ([tree take] (voice-events tree take 0)))

(defn voice-events
  "The sounds of voice i of a tree (its i-th :voice, as written), as events gives them for the first."
  [tree take i]
  (let [tree (mei/with-note-ids tree)
         v (or (nth (all-voices tree) i nil) (first-voice tree))
         a0 (mt/attrs v)
         tempo (or (:tempo a0) (:tempo (mt/attrs tree)) 60) spb (/ 60 tempo)
         sig (or (:sig (sp/parse-key (or (:key a0) (:key (mt/attrs tree))))) 0)
         tk (when take (first (filter #(= take (:id %)) (:takes (mt/attrs tree)))))
         tw (:when tk)
         ;; what the take heard of each note (its :profile, discussion #308): how loud, as the stroke's weight
         lk (first (filter (fn [k] (some #(number? (get % k)) (vals (:profile tk)))) [:loudness :rms :energy]))
         lmax (when lk (reduce max 1e-9 (keep #(get % lk) (vals (:profile tk)))))
         name-of (fn [a m]
                   (or (when (or (string? (:pitch a)) (keyword? (:pitch a))) (name (:pitch a)))
                       (let [bm (js/Math.round m)]
                         (sp/->name (first (sort-by (fn [x] (js/Math.abs (- (sp/fifths x) (sp/key-center sig)))) (sp/spellings bm)))))))
         out (atom []) open (atom nil) beat (atom 0)
         close! (fn [] (when-let [o @open] (swap! out conj o) (reset! open nil)))]
     (letfn [(walk [n sc]
               (cond
                 (not (mt/node? n)) nil
                 ;; a rest with a :wire: an event for the electronics, silent (no pitch), at its written time; a rest with
                 ;; :listen: something the performer does that has no pitch (a slap, a breath, a noise), heard by what
                 ;; it is to sound like (discussion #308)
                 (= :rest (mt/tag n)) (let [a (mt/attrs n)]
                                        (close!)
                                        (cond
                                          (some? (:listen a))
                                          (swap! out conj (cond-> {:id (str "r" (r3 @beat)) :beat @beat :wbeats (* sc (or (:dur a) 0))
                                                                   :listen (:listen a) :amp 0.6}
                                                            (some? (:wire a)) (assoc :wire (:wire a))))
                                          (some? (:wire a))
                                          (swap! out conj {:id (str "r" (r3 @beat)) :rest true :beat @beat :wbeats (* sc (or (:dur a) 0))
                                                           :wire (:wire a) :amp 0}))
                                        (swap! beat + (* sc (or (:dur a) 0))))
                 (= :note (mt/tag n))
                 (let [a (mt/attrs n) d (* sc (or (:dur a) 0))]
                   (if (:grace a)
                     nil
                     (do
                       (if-let [o @open]
                         (reset! open (update o :wbeats + d))
                         (let [m (if (number? (:hz a)) (cv/hz->midi (:hz a)) (mt/midi-of a))]
                           (when m
                             (reset! open (cond-> {:id (:id a) :beat @beat :wbeats d :midi m :name (name-of a m)
                                                   :amp (or (:vel a) 0.6) :t (:tstamp.real a) :dur (:dur.real a)}
                                            (:src (meta n)) (assoc :src (select-keys (meta n) [:src :sub :box]))
                                            (some? (:wire a)) (assoc :wire (:wire a))
                                            (some? (:listen a)) (assoc :listen (:listen a))
                                            (seq (:gliss a)) (assoc :midi2 (+ m (/ (second (last (:gliss a))) 100))))))))
                       (when-not (:tie a) (close!))
                       (swap! beat + d))))
                 (= :chord (mt/tag n)) (do (close!) (swap! beat + (* sc (or (:dur (mt/attrs n)) 0))))
                 ;; a tuplet: its children sound shorter (or longer) than written, by its ratio
                 :else (let [sc (if (and (= :tuplet (mt/tag n)) (vector? (:ratio (mt/attrs n))))
                                  (let [[p q] (:ratio (mt/attrs n))] (* sc (/ q p)))
                                  sc)]
                         (doseq [k (mt/kids n)] (walk k sc)))))]
       (walk v 1)
       (close!))
     (->> @out
          (map (fn [e]
                 (let [ws (* (:beat e) spb) wd (* (:wbeats e) spb)
                       [pt pd] (when take (get tw (:id e)))
                       heard (when lk (get-in tk [:profile (:id e) lk]))]
                   (cond-> (assoc e :ws ws :wd wd
                                  :t (if take (or pt ws) (or (:t e) ws))
                                  :dur (if take (or pd wd) (or (:dur e) wd)))
                     (number? heard) (assoc :amp (/ heard lmax))
                     (and take (nil? pt) (not (:rest e))) (assoc :skip true)))))
          (remove :skip)
          vec)))

(defn bar-starts
  "Where the measures of a tree's first voice start, in written seconds."
  [tree]
  (let [v (first-voice tree)
        spb (/ 60 (or (:tempo (mt/attrs v)) (:tempo (mt/attrs tree)) 60))
        ms (filter #(= :measure (mt/tag %)) (tree-seq mt/node? mt/kids v))]
    (vec (butlast (reductions + 0 (map (fn [m] (* spb (or (some-> (:meter (mt/attrs m)) ((fn [[p q]] (* p (/ 4 q))))) (mt/duration m)))) ms))))))

;; ───────── the grid of a measure (#650) ─────────
;; Each measure has a grid: a tree of divisions, as an :rtm's shares divide its length (kairotic.mt). By default it
;; comes from the meter: 4/4 is 4 beats, each in 2, each in 2 again…; 6/8 is 2 dotted beats, each in 3, then in 2. The
;; continuum draws its levels as the zoom makes room for them, and the cursor moves on the finest one seen.

(defn division
  "The divisions of a measure of meter [p q], level by level, from the measure down: 4/4 → [4 2 2 2], 6/8 → [2 3 2 2]
   (a compound meter: its dotted beats, then their thirds), 3/8 → [3 2 2]."
  [[p q]]
  (cond
    (and (= q 8) (> p 3) (zero? (mod p 3))) [(/ p 3) 3 2 2]
    (>= q 8) [p 2 2]
    :else [p 2 2 2]))

(defn grid-levels
  "The grid of each measure of a tree's first voice: [{:start beat :len beats :division [n …]} …] (beats as written,
   a quarter each). A tree not in measures has one, every 4 beats."
  [tree]
  (let [v (first-voice (mt/with-meters tree))
        ms (filter #(= :measure (mt/tag %)) (tree-seq mt/node? mt/kids v))]
    (if (seq ms)
      (let [lens (map (fn [m] (if-let [[p q] (:meter (mt/attrs m))] (* p (/ 4 q)) (mt/duration m))) ms)
            starts (reductions + 0 lens)]
        (mapv (fn [m st len] {:start st :len len :division (division (or (:meter (mt/attrs m)) [4 4]))}) ms starts lens))
      (let [d (mt/duration v)]
        (mapv (fn [st] {:start st :len 4 :division [4 2 2 2]}) (range 0 (max 4 d) 4))))))

(defn level-step
  "How long a cell of level l of measure g is, in beats (level 0: the measure itself)."
  [g l]
  (/ (:len g) (reduce * 1 (take l (:division g)))))

(def ^:private seen-px 20)   ; a level begins to be seen once its cells are half this wide, and is whole at twice

(defn level-alpha
  "How present level l is when its cells are px wide: none under seen-px / 2, whole from seen-px * 2."
  [px]
  (clamp (/ (- px (* 0.5 seen-px)) (* 1.5 seen-px))))

(defn seen-step
  "The finest step of the grid seen well at beat b (cells 1.5 × seen-px wide or more), when a beat is px-per-beat wide:
   what the cursor moves on there (#650); a beat when even beats are narrower."
  [levels b px-per-beat]
  (let [g (or (last (filter #(<= (:start %) (+ b 1e-6)) levels)) (first levels))]
    (if-not g
      1
      (or (last (filter #(>= (* px-per-beat %) (* 1.5 seen-px)) (map #(level-step g %) (range 1 (inc (count (:division g)))))))
          (level-step g 1)))))

;; ───────── where things are drawn ─────────

(defn- step-of [nm] (when-let [s (sp/parse nm)] (+ (* 7 (:oct s)) (:step s))))

(def clef-bottom
  "The lowest line of each clef's staff: [its MIDI note, its diatonic step] (E4 for the treble clef)."
  {"G" [64 30] "F" [43 18] "G8" [52 23] "G8va" [76 37] "G15ma" [88 44] "F8vb" [31 11] "F15mb" [19 4] "C3" [53 24] "C4" [50 22]})

(defn- heights [m nm clef]
  (let [[bm bs] (get clef-bottom clef (get clef-bottom "G"))]
    {:free (* (- m bm) (/ 7 12)) :grid (* (- (js/Math.round m) bm) (/ 7 12))
     :staff (- (or (step-of nm) (+ bs (* (- (js/Math.round m) bm) (/ 7 12)))) bs)}))

(defn height-at [h r] (let [r (clamp r)] (if (<= r 0.5) (lerp (:free h) (:grid h) (* 2 r)) (lerp (:grid h) (:staff h) (* 2 (- r 0.5))))))

(defn project
  "Where each part of each sound is drawn (x in seconds, y in diatonic steps above E4) and how much of it (0…1), at
   the resolution res: {:notes [...] :bars [{:x :alpha}] :span [t0 t1]} — see the top of this file."
  [evs res {:keys [key bars clef t1]}]
  (let [sig (or key 0)
        ;; the end of the piece: its own, or the one of every staff drawn beside it (t1)
        t1 (or t1 (reduce max 0.001 (mapcat (fn [e] [(+ (:t e) (:dur e)) (+ (:ws e) (:wd e))]) evs)))
        u (fn [t] (/ t t1))
        r (fn [ax t] (at (get res ax 1) (u t)))]
    {:span [0 t1] :clef clef :sig sig
     :staff-alpha (fn [t] (clamp (* 2 (- (r :pitch t) 0.5))))
     :grid-alpha (fn [t] (- 1 (* 2 (js/Math.abs (- (r :pitch t) 0.5)))))
     :bars (mapv (fn [x] {:x x :alpha (r :time x)}) (rest bars))
     :notes (mapv (fn [e]
                    (if (or (:rest e) (nil? (:midi e)))
                      ;; an event for the electronics, or one without a pitch (:listen): its wires from the top of the
                      ;; staff, and for the second a mark of what is to be heard
                      (let [rt (r :time (:t e))]
                        {:id (:id e) :rest true :listen (:listen e) :wires (note-wires (:wire e)) :r {:time rt :pitch 1 :glyph 1}
                         :x (lerp (:t e) (:ws e) rt) :x1 (lerp (+ (:t e) (:dur e)) (+ (:ws e) (:wd e)) rt) :y 9 :y1 9})
                    (let [rt (r :time (:t e)) rp (r :pitch (:t e)) rg (r :glyph (:t e))
                          h0 (heights (:midi e) (:name e) clef)
                          h1 (if (:midi2 e) (heights (:midi2 e) nil clef) h0)
                          v (note-value (:wbeats e))
                          w (sp/parse (:name e))
                          staffness (clamp (* 2 (- rp 0.5)))
                          acc (when w (when (not= (:alter w) (sp/key-alter sig (:step w))) ({-2 "𝄫" -1 "♭" 0 "♮" 1 "♯" 2 "𝄪"} (:alter w))))]
                      {:id (:id e) :name (:name e) :midi (:midi e) :wires (note-wires (:wire e)) :r {:time rt :pitch rp :glyph rg}
                       :x (lerp (:t e) (:ws e) rt) :x1 (lerp (+ (:t e) (:dur e)) (+ (:ws e) (:wd e)) rt)
                       :y (height-at h0 rp) :y1 (height-at h1 rp) :gliss (some? (:midi2 e))
                       :stroke (- 1 rg) :thick (clamp (:amp e)) :head rg
                       :dur-line (* rg (- 1 rt))
                       :stem (if (:stem v) (* rg rt) 0) :filled (:filled v) :flags (:flags v) :dots (:dots v)
                       :acc acc :acc-alpha (if acc (* rg staffness) 0)
                       :cents (js/Math.round (* 100 (- (:midi e) (js/Math.round (:midi e)))))})))
                  evs)}))

;; ───────── the drawing ─────────

(defn- f1 [x] (str (r3 x)))
(defn- op [a] (f1 (clamp a)))
(defn- esc [s] (-> (str s) (str/replace "&" "&amp;") (str/replace "<" "&lt;") (str/replace ">" "&gt;")))

(defn layout
  "The geometry of a drawing of w × h: {:x0 :x1 :step :base} (x0 leaves room for the clef and key signature)."
  [w h]
  {:x0 92 :x1 (- w 14) :step (max 3.2 (min 6 (/ h 34))) :base (* h 0.66)})

;; ───────── the window: zoom and pan in time (#650) ─────────
;; A view [a b] is the part of the piece's time drawn between x0 and x1, as fractions of it (0…1): [0 1] the whole
;; piece. It belongs to whoever looks, not to the work: it is not written in the tree nor in the history.

(def whole [0 1])
(def ^:private min-width 1e-4)

(defn- view-of [view] (let [[a b] (or view whole)] (if (and (number? a) (number? b) (< a b)) [a b] whole)))

(defn time-x
  "x of the time t (in seconds) in a drawing of w × h, of a piece that ends at t1, through the window view."
  [w h t1 view]
  (let [{:keys [x0 x1]} (layout w h) [a b] (view-of view)]
    (fn [t] (+ x0 (* (- x1 x0) (/ (- (/ t t1) a) (- b a)))))))

(defn x-frac
  "Where x falls in the piece (0…1), in a drawing of w × h through the window view (the inverse of time-x, over t1)."
  [w h view x]
  (let [{:keys [x0 x1]} (layout w h) [a b] (view-of view)]
    (+ a (* (- b a) (/ (- x x0) (- x1 x0))))))

(defn- fit [a wd] (let [wd (max min-width (min 1 wd)) a (max 0 (min (- 1 wd) a))] [a (+ a wd)]))

(defn zoom-view
  "The window view zoomed by f (2: twice as close; ½: twice as far) around u, where the pointer is (0 at x0, 1 at x1):
   the time under it stays under it. Never farther than the whole piece."
  [view f u]
  (let [[a b] (view-of view) wd (- b a) c (+ a (* u wd)) wd' (max min-width (min 1 (/ wd f)))]
    (fit (- c (* u wd')) wd')))

(defn pan-view
  "The window view moved by du of its own width (a drag of the paper: du = -dx / (x1 - x0)), inside the piece."
  [view du]
  (let [[a b] (view-of view) wd (- b a)] (fit (+ a (* du wd)) wd)))

(defn zoomed? [view] (not= (view-of view) whole))

(defn- seen-fn
  "Whether something between the times ta and tb (in seconds, of a piece that ends at t1) can be seen through the
   window view, with some room on each side (a head, its stem and its accidental reach past its time): what lies
   outside is not drawn, so a large tree zooms and pans as fast as the part of it in view (#650)."
  [view t1]
  (if-not (zoomed? view)
    (fn [_ _] true)
    (let [[a b] (view-of view) m (* 0.15 (- b a)) lo (* t1 (- a m)) hi (* t1 (+ b m))]
      (fn [ta tb] (and (<= ta hi) (>= tb lo))))))

;; What a drawing needs from a tree that does not change when it is zoomed, panned or a note selected: its events,
;; projected (the slow part). Kept beside each tree for as long as it lives (#650).
(defonce ^:private preps (js/WeakMap.))

(defn- kept
  "f's value for tree and k, kept beside the tree (a new tree, a new value)."
  [store tree k f]
  (if-not (coll? tree)
    (f)
    (let [m (or (.get store tree) {})]
      (if (contains? m k)
        (get m k)
        (let [v (f)] (.set store tree (assoc m k v)) v)))))

(defn- windowed
  "body seen only between the clef's room and the right edge (w × h) when the view is zoomed: what lies outside the
   window is cut there, not drawn over the clef."
  [view w h body]
  (if-not (zoomed? view)
    body
    (let [{:keys [x0]} (layout w h) l (- x0 4) ww (- w l)]
      (str "<svg class=\"ct-window\" x=\"" (f1 l) "\" y=\"" (f1 (- h)) "\" width=\"" (f1 ww) "\" height=\"" (f1 (* 3 h))
           "\" viewBox=\"" (f1 l) " " (f1 (- h)) " " (f1 ww) " " (f1 (* 3 h)) "\" overflow=\"hidden\">" body "</svg>"))))

(defn- acc-sign
  "The accidental a spelling w takes in a key of sig sharps (negative: flats), or nil when the key gives it."
  [w sig]
  (when (and w (not= (:alter w) (sp/key-alter sig (:step w)))) ({-2 "𝄫" -1 "♭" 0 "♮" 1 "♯" 2 "𝄪"} (:alter w))))

(defn- alts-svg
  "The other names of one note, as ghosts beside it (alts {:id :names [\"db4\" …] :focus i}): each head where that
   name puts it on the staff, with its accidental and its name; the one in focus brighter (#88, #650)."
  [p sx sy step alts]
  (when-let [n (and alts (first (filter (fn [n] (and (:id n) (= (:id n) (:id alts)) (not (:rest n)))) (:notes p))))]
    (let [x (sx (:x n)) rp (get-in n [:r :pitch])]
      (apply str
             (for [[k nm] (map-indexed vector (:names alts))]
               (let [gx (+ x (* (inc k) 4.6 step))
                     y (sy (height-at (heights (:midi n) nm (:clef p)) rp))
                     acc (acc-sign (sp/parse nm) (:sig p))]
                 (str "<g class=\"ct-alt" (when (= k (:focus alts)) " ct-alt-focus") "\" data-alt=\"" k "\">"
                      "<ellipse cx=\"" (f1 gx) "\" cy=\"" (f1 y) "\" rx=\"" (f1 (* 1.1 step)) "\" ry=\"" (f1 (* 0.78 step))
                      "\" transform=\"rotate(-20 " (f1 gx) " " (f1 y) ")\"/>"
                      (when acc (str "<text class=\"ct-acc\" text-anchor=\"end\" x=\"" (f1 (- gx (* 1.8 step))) "\" y=\"" (f1 (+ y step)) "\">" acc "</text>"))
                      "<text class=\"ct-alt-name\" text-anchor=\"middle\" x=\"" (f1 gx) "\" y=\"" (f1 (- y (* 2.4 step))) "\">" (esc nm) "</text>"
                      "<title>" (esc (str nm " · Enter or a click writes it")) "</title></g>")))))))

(defn- lane-svg
  "One staff of a continuum (the sounds of its voices, projected: p) in w × h, through the window (:view opts)."
  [p w h opts]
  (let [{:keys [x0 x1 step base]} (layout w h)
        [_ t1] (:span p)
        sx (time-x w h t1 (:view opts))
        sy (fn [s] (- base (* step s)))
        slices 60 dt (/ t1 slices)
        staff (fn [t] ((:staff-alpha p) t)) grid (fn [t] ((:grid-alpha p) t))
        lane 12
        seen? (seen-fn (:view opts) t1)
        notes (filterv (fn [n] (seen? (min (:x n) (:x1 n)) (max (:x n) (:x1 n)))) (:notes p))]
    (str
     ;; the staff before time 0 (the clef and key signature sit there), outside the window
     (let [a (staff 0)]
       (when (> a 0.01)
         (apply str (for [k [0 2 4 6 8]] (str "<line class=\"ct-staff\" x1=\"6\" x2=\"" (f1 x0) "\" y1=\"" (f1 (sy k)) "\" y2=\"" (f1 (sy k)) "\" opacity=\"" (op a) "\"/>")))))
     (windowed (:view opts) w h (str
     ;; what is to be heard where there is no pitch (:listen): a hollow diamond over the staff, its descriptors as a title
     (apply str
            (for [n notes :when (and (:rest n) (some? (:listen n)))]
              (let [x (sx (:x n)) y (sy 10)]
                (str "<path class=\"ct-head ct-listen\" data-id=\"" (esc (or (:id n) "")) "\" d=\"M" (f1 x) " " (f1 (- y 5)) " l5 5 l-5 5 l-5 -5 z\"><title>"
                     (esc (str (:id n) " · listen " (pr-str (:listen n)))) "</title></path>"))))
     ;; how sure a follower can be at each note (opts :confidence {id 0…1}, discussion #308): a mark under it, from red
     ;; (rehearse there) to green
     (when-let [cf (:confidence opts)]
       (apply str
              (for [n (remove :rest notes) :let [c (get cf (:id n))] :when (number? c)]
                (let [x (sx (:x n))]
                  (str "<rect class=\"ct-conf\" data-id=\"" (esc (or (:id n) "")) "\" x=\"" (f1 (- x 3)) "\" y=\"" (f1 (- h 9)) "\" width=\"6\" height=\"6\" rx=\"1.5\""
                       " style=\"fill:hsl(" (js/Math.round (* 120 c)) ",60%,42%)\"><title>" (esc (str (:id n) " · " (js/Math.round (* 100 c)) "% sure")) "</title></rect>")))))
     ;; the wires (discussion #217), written on their notes (:wire): from the note up to the electronics' lane —
     ;; rigid solid, elastic dashed with its tolerance along the lane, led by the electronics with a diamond
     (apply str
            (for [n notes [i w] (map-indexed vector (:wires n))
                  ;; a rest's wires (the electronics' own events) are led, at their time
                  :let [led (and (:rest n) (nil? (:listen n)))
                        kind (if led :elastic (keyword (name (or (:kind w) :rigid))))
                        lead (if led :electronics (keyword (name (or (:leader w) :performer))))
                        x (sx (:x n)) y (- (sy (:y n)) (* 1.4 step))
                        wid (str (:id n) (when (> (count (:wires n)) 1) (str "/" i)))
                        label (pr-str (:send w))]]
              (str "<g class=\"ct-wire ct-" (name kind) (when (= lead :electronics) " ct-led") "\" data-wire=\"" (esc wid) "\">"
                   "<line x1=\"" (f1 x) "\" x2=\"" (f1 x) "\" y1=\"" (f1 y) "\" y2=\"" (f1 lane) "\"/>"
                   (when (and (= kind :elastic) (pos? (or (:tol w) 0)))
                     (str "<line class=\"ct-tol\" x1=\"" (f1 x) "\" x2=\"" (f1 (sx (+ (:x n) (:tol w)))) "\" y1=\"" (f1 lane) "\" y2=\"" (f1 lane) "\"/>"))
                   (if (= lead :electronics)
                     (str "<path d=\"M" (f1 x) " " (f1 (- lane 4)) " l4 4 l-4 4 l-4 -4 z\"/>")
                     (str "<circle cx=\"" (f1 x) "\" cy=\"" (f1 lane) "\" r=\"2.5\"/>"))
                   "<text x=\"" (f1 (+ x 5)) "\" y=\"" (f1 (- lane 3)) "\">" (esc label) "</text></g>")))
     ;; the staff, slice by slice
     (apply str
            (for [s (range slices) :when (seen? (* s dt) (* (inc s) dt))]
              (let [t (* (+ s 0.5) dt) a (staff t) g (grid t) xa (sx (* s dt)) xb (sx (* (inc s) dt))]
                (str (when (> a 0.01)
                       (apply str (for [k [0 2 4 6 8]] (str "<line class=\"ct-staff\" x1=\"" (f1 xa) "\" x2=\"" (f1 xb) "\" y1=\"" (f1 (sy k)) "\" y2=\"" (f1 (sy k)) "\" opacity=\"" (op a) "\"/>"))))
                     (when (> g 0.01)
                       (apply str (for [m (range -8 22)]
                                    (str "<line class=\"ct-semi\" x1=\"" (f1 xa) "\" x2=\"" (f1 xb) "\" y1=\"" (f1 (sy (* m (/ 7 12)))) "\" y2=\"" (f1 (sy (* m (/ 7 12)))) "\" opacity=\"" (op (* 0.5 g (if (zero? (mod m 12)) 1.6 1))) "\"/>"))))))))
     (apply str
            (for [n (remove :rest notes)]
              (let [x (sx (:x n)) xe (sx (:x1 n)) y (sy (:y n)) y1 (sy (:y1 n))
                    head (:head n) st (staff (:x n)) up (< (:y n) 4) sd (if up -1 1)]
                (str
                 (when (> (:stroke n) 0.01)
                   (str "<path class=\"ct-stroke\" d=\"M" (f1 x) " " (f1 y) " L" (f1 xe) " " (f1 y1) "\" stroke-width=\"" (f1 (+ 1.5 (* 8 (:thick n)))) "\" opacity=\"" (op (* 0.85 (:stroke n))) "\"/>"))
                 (when (> head 0.01)
                   (str
                    (when (> st 0.01)
                      (let [s (js/Math.round (:y n))
                            ls (concat (when (< s 0) (range -2 (dec s) -2)) (when (> s 8) (range 10 (inc s) 2)))]
                        (apply str (for [l ls] (str "<line class=\"ct-ledger\" x1=\"" (f1 (- x 8)) "\" x2=\"" (f1 (+ x 8)) "\" y1=\"" (f1 (sy l)) "\" y2=\"" (f1 (sy l)) "\" opacity=\"" (op (* head st)) "\"/>")))))
                    (when (> (:dur-line n) 0.01)
                      (str "<path class=\"ct-line\" d=\"M" (f1 (+ x 5)) " " (f1 y) " L" (f1 xe) " " (f1 y1) "\" opacity=\"" (op (:dur-line n)) "\"/>"))
                    (when (and (:gliss n) (> (:stem n) 0.01))
                      (str "<path class=\"ct-line\" d=\"M" (f1 (+ x 6)) " " (f1 y) " L" (f1 (- xe 3)) " " (f1 y1) "\" opacity=\"" (op (:stem n)) "\"/>"))
                    (str "<ellipse class=\"ct-head" (when (and (:id n) (= (:id n) (:selected opts))) " ct-sel")
                         (when (and (:id n) (contains? (:linked opts) (:id n))) " ct-link") "\" data-id=\"" (esc (or (:id n) "")) "\" cx=\"" (f1 x) "\" cy=\"" (f1 y) "\" rx=\"" (f1 (* 1.1 step)) "\" ry=\"" (f1 (* 0.78 step))
                         "\" transform=\"rotate(-20 " (f1 x) " " (f1 y) ")\" fill-opacity=\"" (op (if (:filled n) 1 (- 1 (get-in n [:r :time])))) "\" opacity=\"" (op head) "\"><title>"
                         (esc (str (:name n) (when-not (zero? (:cents n)) (str " " (when (pos? (:cents n)) "+") (:cents n) "¢")) (when (:id n) (str " · " (:id n))))) "</title></ellipse>")
                    (when (> (:stem n) 0.01)
                      (let [sxp (if up (+ x (* 1.0 step)) (- x (* 1.0 step))) y2 (+ y (* sd 7 step))]
                        (str "<line class=\"ct-stem\" x1=\"" (f1 sxp) "\" x2=\"" (f1 sxp) "\" y1=\"" (f1 y) "\" y2=\"" (f1 y2) "\" opacity=\"" (op (:stem n)) "\"/>"
                             (apply str (for [k (range (:flags n))]
                                          (let [fy (- y2 (* sd k 1.4 step))]
                                            (str "<path class=\"ct-flag\" d=\"M" (f1 sxp) " " (f1 fy) " q" (f1 (* 1.5 step)) " " (f1 (* -1 sd 1.3 step)) " " (f1 (* 1.3 step)) " " (f1 (* -1 sd 3 step)) "\" opacity=\"" (op (:stem n)) "\"/>")))))))
                    (when (and (pos? (:dots n)) (> (:stem n) 0.01))
                      (str "<circle class=\"ct-head\" cx=\"" (f1 (+ x (* 1.9 step))) "\" cy=\"" (f1 (- y (* 0.4 step))) "\" r=\"" (f1 (* 0.3 step)) "\" opacity=\"" (op (:stem n)) "\"/>"))
                    (when (> (:acc-alpha n) 0.01)
                      ;; (its right edge clear of the head, a double sharp or flat as well as a single one)
                      (str "<text class=\"ct-acc\" text-anchor=\"end\" x=\"" (f1 (- x (* 1.8 step))) "\" y=\"" (f1 (+ y step)) "\" opacity=\"" (op (:acc-alpha n)) "\">" (:acc n) "</text>"))))
                 (when (and (< (get-in n [:r :pitch]) 0.25) (not (zero? (:cents n))))
                   (str "<text class=\"ct-cents\" x=\"" (f1 (+ x 3)) "\" y=\"" (f1 (- y (* 1.6 step))) "\" opacity=\"" (op (- 1 (* 4 (get-in n [:r :pitch])))) "\">"
                        (when (pos? (:cents n)) "+") (:cents n) "¢</text>"))))))
     (alts-svg p sx sy step (:alts opts)))))))

(defn- grid-svg
  "The levels of the grid of every measure (below the bar lines), each as present as the zoom makes room for it:
   thin lines across the staves, finer and fainter level by level (#650)."
  [levels sx spb w h view & [t1]]
  (let [ppb (- (sx spb) (sx 0))
        seen? (if t1 (seen-fn view t1) (fn [_ _] true))]
    (windowed view w h
      (apply str
             (for [g levels
                   l (range 1 (inc (count (:division g))))
                   :let [st (level-step g l) a (level-alpha (* ppb st)) n (reduce * 1 (take l (:division g)))]
                   :when (> a 0.02)
                   k (range 1 n)
                   ;; (a point of a coarser level is drawn there already)
                   :when (not= 0 (mod k (/ n (reduce * 1 (take (dec l) (:division g))))))
                   :let [t (* spb (+ (:start g) (* k st)))]
                   :when (seen? t t)]
               (let [x (sx t)]
                 (str "<line class=\"ct-sub\" data-level=\"" l "\" x1=\"" (f1 x) "\" x2=\"" (f1 x) "\" y1=\"14\" y2=\"" (f1 h)
                      "\" opacity=\"" (op (* a (/ 0.5 l))) "\"/>")))))))

(defn- bars-svg
  "The bar lines of a continuum: dashed, across the whole drawing (every staff), each measure's number above it; as
   present as the written time is (p: the first staff, projected). bars: where the measures start, t1: the end."
  [p bars w h t1 view]
  (let [sx (time-x w h t1 view)
        seen? (seen-fn view t1)
        staff (fn [t] ((:staff-alpha p) t))]
    (windowed view w h (apply str
           ;; the first measure's number, where the time begins
           (when-let [a (:alpha (first (:bars p)))]
             (when (> a 0.02) (str "<text class=\"ct-barno\" data-bar=\"1\" x=\"" (f1 (+ (sx 0) 2)) "\" y=\"9\" opacity=\"" (op a) "\">1</text>")))
           (map-indexed
            (fn [i {:keys [x alpha]}]
              (let [al (when (seen? x x) (* alpha (max (staff x) 0.35)))]
                (when (and al (> al 0.02))
                  (str "<line class=\"ct-bar\" x1=\"" (f1 (sx x)) "\" x2=\"" (f1 (sx x)) "\" y1=\"12\" y2=\"" (f1 h) "\" opacity=\"" (op al) "\"/>"
                       "<text class=\"ct-barno\" data-bar=\"" (+ i 2) "\" x=\"" (f1 (+ (sx x) 2)) "\" y=\"9\" opacity=\"" (op al) "\">" (+ i 2) "</text>"))))
            (:bars p))))))

(defn staves
  "The staves a continuum draws a tree on: the lens's (kairotic.lens, discussion #380; the open score by default),
   [{:name :clef :voices [i …]} …], from the top down, each voice on its own staff."
  [tree lens]
  (or (try (let [{:keys [voices staves]} (ln/layout tree lens)]
             (seq (keep (fn [st] (let [is (vec (keep (fn [v] (when (= (:staff v) (:name st)) (:i v))) voices))]
                                   (when (seq is) {:name (:name st) :clef (str (or (:clef st) "G")) :voices is})))
                        staves)))
           (catch :default _ nil))
      [{:name "" :clef "G" :voices [0]}]))

(defn key-at
  "The key a tree says at the start (its own :key, a section's or a voice's, or its first measure's), or nil."
  [tree]
  (some (fn [[b k]] (when (zero? b) k)) (mt/key-times tree)))

(defn beat-px
  "How wide a written beat is, in pixels, in a continuum of tree in w × h (opts as svg's: :take, :lens, :view): where
   the grid is seen and how fine the cursor moves (seen-step)."
  [tree w h & [opts]]
  (let [take (if (contains? opts :take) (:take opts) (:take (:continuum (mt/attrs tree))))
        evs (mapcat (fn [st] (mapcat #(voice-events tree take %) (:voices st))) (staves tree (:lens opts)))
        t1 (reduce max 0.001 (mapcat (fn [e] [(+ (:t e) (:dur e)) (+ (:ws e) (:wd e))]) evs))
        a (mt/attrs (first-voice tree))
        spb (/ 60 (or (:tempo a) (:tempo (mt/attrs tree)) 60))
        n (count (staves tree (:lens opts)))
        tx (time-x w (/ h (max 1 n)) t1 (:view opts))]
    (- (tx spb) (tx 0))))

(declare written-tuplets pieces*)

(defn svg
  "A tree drawn as a continuum in a box of w × h, as SVG text (its parts have classes ct-…): every voice, on the staves
   of a lens (one staff a voice by default, each with its clef), one above the other. opts: {:res … :take id} (by
   default the tree's own :continuum, else written), :lens, :confidence {id 0…1}, :selected (a note's id, marked), :linked
   (a set of ids: the note selected in another view, marked less, #650),
   :alts {:id :names :focus} (the other names of a note, as ghosts beside it, #88),
   :cursor {:staff i :beat b :grid g :cell {:start :len :n}} (where a new note will be written, and the grid of beats it moves on), :view [a b] (the window in time: zoom and pan),
   :prelude {:key k :meter \"3/4\"} for
   a slot, on each staff, where the page puts its clef, key signature and meter."
  [tree w h & [opts]]
  (let [c (:continuum (mt/attrs tree))
        res (or (:res opts) (:res c) (preset-res :written))
        take (if (contains? opts :take) (:take opts) (:take c))
        a (mt/attrs (first-voice tree))
        {:keys [bars lanes t1 ps levels tuplets]}
        (kept preps tree [:svg take (:lens opts) res]
              (fn []
                (let [key (or (:sig (sp/parse-key (or (key-at tree) (:key a) (:key (mt/attrs tree))))) 0)
                      bars (bar-starts tree)
                      lanes (mapv (fn [st] (assoc st :evs (vec (sort-by :ws (mapcat #(voice-events tree take %) (:voices st))))))
                                  (staves tree (:lens opts)))
                      t1 (reduce max 0.001 (mapcat (fn [e] [(+ (:t e) (:dur e)) (+ (:ws e) (:wd e))]) (mapcat :evs lanes)))]
                  {:bars bars :lanes lanes :t1 t1
                   :levels (try (grid-levels tree) (catch :default _ nil))
                   :tuplets (mapv (fn [l] (vec (mapcat #(written-tuplets tree %) (:voices l)))) lanes)
                   :ps (mapv (fn [l] (project (:evs l) res {:key key :bars bars :clef (:clef l) :t1 t1})) lanes)})))
        n (count lanes) lh (/ h n)]
    (str
     ;; the grid of each measure, its levels as the zoom makes room for them (#650)
     (when-not (:no-grid opts)
       (try (grid-svg levels (time-x w h t1 (:view opts)) (/ 60 (or (:tempo a) (:tempo (mt/attrs tree)) 60)) w h (:view opts) t1)
            (catch :default _ nil)))
     (bars-svg (first ps) bars w h t1 (:view opts))
     (apply str
           (map-indexed
            (fn [i [l p]]
              (let [{:keys [step base]} (layout w lh)
                    slot (when-let [{pk :key pm :meter} (:prelude opts)]
                           (str "<g class=\"prelude-slot\" data-clef=\"" (esc (:clef l)) "\" data-key=\"" pk "\" data-meter=\"" (esc pm)
                                "\" data-step=\"" step "\" data-base=\"" base "\"></g>"))
                    cur (when-let [{cs :staff cb :beat} (:cursor opts)]
                          (when (= cs i)
                            (let [spb (/ 60 (or (:tempo a) (:tempo (mt/attrs tree)) 60))
                                  tx (time-x w lh t1 (:view opts))
                                  cx (tx (* cb spb))
                                  g (:grid (:cursor opts))
                                  ;; the cursor's grid: a tick at each of its points along the top of the staff
                                  cell (:cell (:cursor opts))
                                  tick (fn [b cls] (let [x (tx (* b spb))]
                                                     (str "<line class=\"" cls "\" x1=\"" (f1 x) "\" x2=\"" (f1 x) "\" y1=\"" (f1 (- base (* 9 step))) "\" y2=\"" (f1 (- base (* 8 step))) "\"/>")))
                                  ticks (cond
                                          ;; a divided cell: its slots, and the cell marked, with its number when a tuplet (#650)
                                          cell (let [{cs :start cl :len cn :n} cell xa (tx (* cs spb)) xb (tx (* (+ cs cl) spb))]
                                                 (str "<rect class=\"ct-cell\" x=\"" (f1 xa) "\" y=\"" (f1 (- base (* 10 step))) "\" width=\"" (f1 (- xb xa)) "\" height=\"" (f1 (* 2 step)) "\"/>"
                                                      (apply str (for [k (range (inc cn))] (tick (+ cs (* k (/ cl cn))) "ct-grid")))
                                                      "<text class=\"ct-cellno\" text-anchor=\"middle\" x=\"" (f1 (/ (+ xa xb) 2)) "\" y=\"" (f1 (- base (* 10.4 step))) "\">" cn "</text>"))
                                          (and (number? g) (pos? g) (< (/ t1 spb g) 600))
                                          (apply str (for [k (range 0 (inc (js/Math.floor (/ t1 spb g))))] (tick (* k g) "ct-grid"))))]
                              (windowed (:view opts) w lh (str ticks "<line class=\"ct-cursor\" x1=\"" (f1 cx) "\" x2=\"" (f1 cx) "\" y1=\"" (f1 (- base (* 12 step))) "\" y2=\"" (f1 (+ base (* 4 step))) "\"/>")))))
                    ;; the room of the clef, key signature and meter: a click there gives the tree its key (#88)
                    keyhit (str "<rect class=\"ct-keyhit\" fill=\"transparent\" x=\"30\" y=\"" (f1 (- base (* 10 step))) "\" width=\"58\" height=\"" (f1 (* 12 step)) "\"><title>the key: a click changes it</title></rect>")
                    ;; the tuplets written in its voices: a bracket over each, with its number (#650)
                    tups (let [spb (/ 60 (or (:tempo a) (:tempo (mt/attrs tree)) 60))
                               tx (time-x w lh t1 (:view opts))
                               {:keys [step base]} (layout w lh)
                               hk (* 0.6 step)
                               ;; (the deepest of them all, so that the brackets stay where they are as it pans)
                               dmax (reduce max 0 (map :depth (nth tuplets i)))]
                           (when-let [ts (seq (let [seen? (seen-fn (:view opts) t1)]
                                                (filter (fn [{ts0 :start tl :len}] (seen? (* ts0 spb) (* (+ ts0 tl) spb))) (nth tuplets i))))]
                             (windowed (:view opts) w lh
                                       (apply str
                                              ;; (one in another under it, nearer the staff)
                                              (for [{ts0 :start tl :len tn :n dp :depth} ts
                                                    :let [y (- base (* step (+ 9.6 (* 1.6 (- dmax dp)))))
                                                          xa (+ (tx (* ts0 spb)) 2) xb (- (tx (* (+ ts0 tl) spb)) 2) xm (/ (+ xa xb) 2)]]
                                                (str "<g class=\"ct-tuplet\" data-n=\"" tn "\" data-depth=\"" dp "\">"
                                                     "<path d=\"M" (f1 xa) " " (f1 (+ y hk)) "V" (f1 y) "H" (f1 (- xm 6)) "M" (f1 (+ xm 6)) " " (f1 y) "H" (f1 xb) "V" (f1 (+ y hk)) "\"/>"
                                                     "<text text-anchor=\"middle\" x=\"" (f1 xm) "\" y=\"" (f1 (+ y (* 0.4 step))) "\">" tn "</text></g>"))))))
                    body (str (lane-svg p w lh opts) tups slot cur keyhit)]
                (if (= n 1)
                  body
                  (str "<g class=\"ct-lane\" data-staff=\"" (esc (:name l)) "\" transform=\"translate(0," (f1 (* i lh)) ")\">" body "</g>"))))
            (map vector lanes ps))))))

(defn pieces
  "The notes a continuum draws, as a score's pieces are (to select and edit them): [{:id :src :staff :t} …], in the
   order they sound (by beat, then from the top staff down); :src where each is written, when the tree remembers it."
  [tree lens]
  (kept preps tree [:pieces lens] #(pieces* tree lens)))

(defn- pieces* [tree lens]
  (->> (staves tree lens)
       (map-indexed (fn [si st] (for [i (:voices st) e (voice-events tree nil i) :when (and (:midi e) (not (:rest e)))]
                                  {:id (:id e) :src (:src e) :staff si :t (:beat e)})))
       (apply concat)
       (sort-by (juxt :t :staff))
       vec))

;; ───────── writing new notes (#650) ─────────
;; A click on the paper of a continuum puts a cursor there: a staff, a beat and the pitch nearest the click. A letter
;; writes a note at the cursor; the notes after it in its voice come later, and a voice in measures is barred again
;; (a note that crosses a bar line is tied over it). On a rest, the letter fills it.

(defn point
  "Where a click at x y (in the drawing of w × h) falls: {:staff i :voice v :beat b :midi m} — the staff under it (and
   its first voice), the written beat (from 0), the pitch (MIDI, unrounded) at that height on that staff's clef.
   opts: :lens, :view (the window it is drawn through)."
  [tree w h x y & [opts]]
  (let [sts (staves tree (:lens opts))
        evs (mapcat (fn [st] (mapcat #(voice-events tree nil %) (:voices st))) sts)
        t1 (reduce max 0.001 (mapcat (fn [e] [(+ (:t e) (:dur e)) (+ (:ws e) (:wd e))]) evs))
        n (count sts) lh (/ h n)
        i (max 0 (min (dec n) (js/Math.floor (/ y lh))))
        st (nth sts i)
        {:keys [x0 x1 step base]} (layout w lh)
        a (mt/attrs (first (all-voices tree)))
        spb (/ 60 (or (:tempo a) (:tempo (mt/attrs tree)) 60))
        sec (* t1 (x-frac w lh (:view opts) x))
        s (/ (- base (- y (* i lh))) step)
        [bm _] (get clef-bottom (:clef st) (get clef-bottom "G"))]
    {:staff i :voice (first (:voices st)) :beat (max 0 (/ sec spb)) :midi (+ bm (* s (/ 12 7)))}))

(defn voice-paths
  "Where each voice of a written tree is (the paths of its :voice nodes, in order; the root, for a tree with none)."
  [tree]
  (let [out (atom [])]
    (letfn [(go [n p] (when (mt/node? n)
                        (if (= :voice (mt/tag n))
                          (swap! out conj p)
                          (doseq [[k c] (map-indexed vector (mt/kids n))] (go c (conj p k))))))]
      (go tree []))
    (or (seq @out) [[]])))

(def ^:private eps 1e-6)

(def ^:private leaf-tags #{:note :rest :chord})

(defn- flat-tuplet?
  "A tuplet with a ratio whose children are notes, rests, chords and tuplets like it (the grid's cells divided again,
   #650)."
  [n]
  (and (mt/node? n) (= :tuplet (mt/tag n)) (vector? (:ratio (mt/attrs n)))
       (every? (fn [k] (and (mt/node? k) (or (leaf-tags (mt/tag k)) (flat-tuplet? k)))) (mt/kids (mt/explicit n)))))

(defn- leaves
  "The notes, rests and chords of a voice in the order they are written, through its measures and sequences (each
   with its duration written in; a tuplet of them, or of tuplets like it, is one), or nil when it holds something
   written otherwise (parallel voices, a fragment, an :rtm)."
  [v]
  (let [ok (atom true) out (atom [])]
    (letfn [(go [n] (cond (string? n) (doseq [m (mt/melody n)] (go m))
                          (not (mt/node? n)) nil
                          (leaf-tags (mt/tag n)) (swap! out conj n)
                          ;; a tuplet of notes, rests and chords (the grid's divisions, #650) is one item, as long as it sounds
                          (flat-tuplet? n) (swap! out conj n)
                          (#{:seq :measure :voice} (mt/tag n)) (doseq [k (mt/kids (mt/explicit n))] (go k))
                          :else (reset! ok false)))]
      (go (mt/explicit (mt/expand v))))
    (when @ok (mapv mt/explicit @out))))

(defn- tuplet-scale
  "How long a beat written in tuplet n sounds: [3 2] (three in the time of two) ⅔."
  [n]
  (let [[p q] (:ratio (mt/attrs n))] (/ q p)))

(defn- dur-of
  "How long a note, rest or chord lasts (its :dur, 1 by default); a tuplet, what its children last, scaled."
  [n]
  (if (= :tuplet (mt/tag n))
    (* (tuplet-scale n) (reduce + 0 (map dur-of (mt/kids n))))
    (or (:dur (mt/attrs n)) 1)))

(defn written-tuplets
  "The tuplets written in voice vi of a tree (an :rtm's too, as they follow from its shares), in the order they begin
   (one in another after it): [{:start (the beat where it begins) :len (the beats it sounds) :n (in how many it divides
   its time: 3 of [3 2]) :depth (0 for one in no other)} …] (#650)."
  [tree vi]
  (when-let [v (nth (all-voices tree) vi nil)]
    (let [out (atom [])]
      (letfn [(go [n b sc depth]
                (cond
                  (not (mt/node? n)) b
                  (leaf-tags (mt/tag n)) (+ b (* sc (or (:dur (mt/attrs n)) 0)))
                  (and (= :tuplet (mt/tag n)) (vector? (:ratio (mt/attrs n))))
                  (do (swap! out conj {:start b :len (* sc (dur-of n)) :n (first (:ratio (mt/attrs n))) :depth depth})
                      (reduce (fn [b k] (go k b (* sc (tuplet-scale n)) (inc depth))) b (mt/kids n))
                      (+ b (* sc (dur-of n))))
                  (#{:par} (mt/tag n)) b
                  :else (reduce (fn [b k] (go k b sc depth)) b (mt/kids n))))]
        (go v 0 1 0))
      (vec (sort-by (juxt :start :depth) @out)))))

(defn cell-written?
  "Whether the cell {:start :len :n} of voice vi is a tuplet already written there (#650)."
  [tree vi {:keys [start len n]}]
  (boolean (some (fn [t] (and (= n (:n t)) (< (js/Math.abs (- start (:start t))) eps) (< (js/Math.abs (- len (:len t))) eps)))
                 (written-tuplets tree vi))))

(defn- untie
  "Notes tied to the next one of the same pitch made one note again (a bar line cut them; it is drawn again where it
   falls now): the continuum shows them as one, and so they are kept while they are rewritten."
  [ls]
  (reduce (fn [out n]
            (let [p (peek out) pa (when p (mt/attrs p)) a (mt/attrs n)]
              (if (and p (= :note (mt/tag p) (mt/tag n)) (:tie pa) (= (:pitch pa) (:pitch a)))
                (conj (pop out) (mt/with-attrs p (cond-> (assoc pa :dur (+ (dur-of p) (dur-of n)))
                                                    (not (:tie a)) (dissoc :tie))))
                (conj out n))))
          [] ls))

(defn- split-at-beat
  "A note, rest or chord of duration d cut at beat k (0 < k < d): [the part before, the part after]; a note's or a chord's
   first part is tied to the second."
  [n k]
  (let [d (dur-of n) a (mt/attrs n) tie (fn [x] (if (= :rest (mt/tag x)) x (mt/update-attrs x assoc :tie true)))]
    (case (mt/tag n)
      ;; (a tuplet is not cut by a bar line: the voice is not barred again, rewrite-voice gives nil)
      :tuplet (throw (ex-info "a tuplet across a bar line" {:tuplet n}))
      :chord [(mt/make :chord (assoc a :dur k) (mapv tie (mt/kids n))) (mt/make :chord (assoc a :dur (- d k)) (vec (mt/kids n)))]
      [(tie (mt/make (mt/tag n) (assoc a :dur k) [])) (mt/make (mt/tag n) (cond-> (assoc a :dur (- d k)) (:id a) (dissoc :id)) [])])))

(defn- bar-beats [meters k] (let [[p q] (or (get meters k) (last meters) [4 4])] (* p (/ 4 q))))

(defn rebar
  "Notes, rests and chords packed into measures: meters [[p q] …] (the last one goes on) and the attributes each
   measure keeps (those past the end start bare). A note that crosses a bar line is cut there and tied over it; the
   last measure is filled with a rest, so that every measure is whole (a score draws it as written)."
  [meters mattrs items]
  (let [beats (fn [k] (let [[p q] (or (get meters k) (last meters) [4 4])] (* p (/ 4 q))))
        bar (fn [k ns] (mt/make :measure (get mattrs k {}) ns))
        eps 1e-6]
    (loop [items (seq items) k 0 cur [] used 0 out []]
      (cond
        (empty? items) (if (seq cur)
                         (let [room (- (beats k) used)]
                           (conj out (bar k (if (> room eps) (conj cur (mt/make :rest {:dur room} [])) cur))))
                         out)
        (>= used (- (beats k) eps)) (recur items (inc k) [] 0 (conj out (bar k cur)))
        :else (let [n (first items) d (dur-of n) room (- (beats k) used)]
                (if (> d (+ room eps))
                  (let [[a b] (split-at-beat n room)]
                    (recur (cons b (rest items)) k (conj cur a) (beats k) out))
                  (recur (rest items) k (conj cur n) (+ used d) out)))))))

(defn rewrite-voice
  "Voice vi of a written tree with its notes, rests and chords changed by f (a vector of them → another), barred again
   if it is in measures: {:path where the voice is :voice the new one}, or nil when it is written otherwise (tuplets,
   parallel voices, fragments)."
  [tree vi f]
  (let [vp (nth (voice-paths tree) vi (first (voice-paths tree)))
        v (mt/node-at tree vp)
        ls (leaves v)]
    (when ls
      ;; (the rests at its end are left out: the last measure is filled again as it ends now)
      (let [ls' (vec (reverse (drop-while #(= :rest (mt/tag %)) (reverse (f (untie ls))))))
            raw (filter #(= :measure (mt/tag %)) (mt/kids (mt/expand v)))
            ms (filter #(= :measure (mt/tag %)) (mt/kids (mt/with-meters (mt/expand v))))]
        (when-let [ks (try (if (seq ms) (rebar (mapv #(:meter (mt/attrs %)) ms) (mapv mt/attrs raw) ls') ls')
                           (catch :default _ nil))]
          {:path vp :voice (mt/make (mt/tag v) (mt/attrs v) ks)})))))

(defn snap
  "Beat b on a grid of g beats (1 a beat, ½ its halves, ¼ its quarters…): the nearest point of it."
  [b g]
  (let [g (if (and (number? g) (pos? g)) g 1)] (* g (js/Math.round (/ b g)))))

(defn- write-place
  "Where a note written at beat b goes among notes, rests and chords ls: [i :at] where the i-th begins, [i :inside]
   when b falls inside it, [n :end] after the last one."
  [ls b]
  (let [starts (vec (reductions + 0 (map dur-of ls)))]
    (or (first (keep-indexed (fn [i n]
                               (let [s0 (nth starts i) s1 (nth starts (inc i))]
                                 (cond (< (js/Math.abs (- b s0)) eps) [i :at]
                                       (and (< s0 b) (< b (- s1 eps))) [i :inside])))
                             ls))
        [(count ls) :end])))

(defn- descend
  "Where beat b falls among notes, rests, chords and tuplets ls, through every tuplet it falls in (#650): {:steps
   [{:i :s0 :sc :n} …] (each tuplet entered: its index among its siblings, the beat where it begins, how long a written
   beat lasts where it is written, the tuplet) :items (the children of the innermost) :b0 (where they begin) :sc (how
   long a written beat lasts among them) :j :how (as write-place gives it among them)}."
  [ls b]
  (loop [ls (vec ls) b0 0 sc 1 steps []]
    (let [[i how] (write-place ls (/ (- b b0) sc)) n (get ls i)]
      (if (and n (= :tuplet (mt/tag n)) (#{:at :inside} how))
        (let [s0 (+ b0 (* sc (reduce + 0 (map dur-of (take i ls)))))]
          (recur (vec (mt/kids n)) s0 (* sc (tuplet-scale n)) (conj steps {:i i :s0 s0 :sc sc :n n})))
        {:steps steps :items ls :b0 b0 :sc sc :j i :how how}))))

(defn write-beat
  "The beat where a note written at beat b of voice vi begins (see write-note): where the cursor is drawn. nil when
   the voice is written otherwise."
  [tree vi b]
  (when-let [ls (leaves (mt/node-at tree (nth (voice-paths tree) vi (first (voice-paths tree)))))]
    ;; inside a note or a rest, b; else where the one there begins, in the innermost tuplet b falls in
    (let [{:keys [items b0 sc j how]} (descend (untie ls) b)]
      (if (= how :inside) b (+ b0 (* sc (reduce + 0 (map dur-of (take j items)))))))))

(defn tuplet-at
  "The innermost tuplet of voice vi that beat b falls in: {:start :len (the beats it sounds) :n (in how many it divides
   its time) :slot (how long each of them sounds)}, or nil (#650)."
  [tree vi b]
  (when-let [ls (leaves (mt/node-at tree (nth (voice-paths tree) vi (first (voice-paths tree)))))]
    (when-let [{:keys [s0 sc n]} (peek (:steps (descend (untie ls) b)))]
      (let [len (* sc (dur-of n)) p (first (:ratio (mt/attrs n)))]
        {:start s0 :len len :n p :slot (/ len p)}))))

(defn spelled-in
  "An edit of a voice ({:path :voice}, as rewrite-voice gives it) with the notes it writes as numbers named in tree:
   by the key where the tree or the voice says it, else the key its notes suggest bar by bar, and the line around
   each note (mt/spell, kairotic.spell: in F, b♭; a chromatic line rises in sharps and falls in flats). The names
   already written stay."
  [tree r]
  (when r
    (let [t (mt/spell (mt/apply-op tree [:set (:path r) (:voice r)]))]
      (assoc r :voice (mt/node-at t (:path r))))))

(defn named-at
  "The note at path of tree with MIDI pitch m, named as the key and the notes around it ask (mt/spell: in F a b♭, a
   chromatic line rising in sharps and falling in flats, #88). A note written as a number or in Hz keeps that kind of
   value (mt/set-midi); so does a pitch with cents."
  [tree path m]
  (let [n (mt/node-at tree path) a (mt/attrs n)]
    (if (or (number? (:pitch a)) (number? (:hz a)) (not= m (js/Math.round m)))
      (mt/with-attrs n (mt/set-midi a m))
      (let [t (mt/spell (mt/apply-op tree [:attrs path (assoc a :pitch m)]))
            n2 (mt/node-at t path)]
        (if (string? (:pitch (mt/attrs n2))) n2 (mt/with-attrs n (mt/set-midi a m)))))))

(defn write-note
  "Voice vi with a note written at beat b (the written beat, from 0; on the cursor's grid), as rewrite-voice gives it.
   Where a note or rest begins, a rest is filled (the note takes its length), before a note the new one goes in, as
   long as the note before it (1 beat at the start), and the ones after come later; inside a note or a rest, it keeps
   what comes before b and the new note takes the rest of it (nothing moves); after the last, it is added. midi is its
   pitch, named as the key and the notes around it ask (spelled-in: f# or gb, #88); the note gets id."
  [tree vi b midi id]
  (spelled-in tree
   (rewrite-voice tree vi
                 (fn [ls]
                   (let [[at how] (write-place ls b)
                         starts (vec (reductions + 0 (map dur-of ls)))
                         prev (last (filter #(= :note (mt/tag %)) (take at ls)))
                         ;; (a number: spelled-in names it after)
                         note (fn [d] (mt/make :note {:pitch (js/Math.round midi) :dur d :id id} []))
                         n (get ls at)
                         ;; in a tuplet: a rest there filled, a note there given the new pitch, inside one the rest of it
                         ;; taken; the tuplet lasts as long as before (#650)
                         ;; (lb: the beat from the tuplet's start, as its siblings are written; one in it, the same)
                         in-tuplet (fn in-tuplet [t lb]
                                     (let [sc (tuplet-scale t) ks (vec (mt/kids t)) lb (/ lb sc)
                                           [j h] (write-place ks lb) k (get ks j)
                                           kst (reduce + 0 (map dur-of (take j ks)))]
                                       (mt/make :tuplet (mt/attrs t)
                                                (if (and k (= :tuplet (mt/tag k)) (#{:at :inside} h))
                                                  (assoc ks j (in-tuplet k (- lb kst)))
                                                  (case h
                                                    :at (assoc ks j (note (dur-of k)))
                                                    :inside (let [d (- lb kst)]
                                                              (vec (concat (take j ks) [(mt/with-attrs k (dissoc (assoc (mt/attrs k) :dur d) :tie)) (note (- (dur-of k) d))] (drop (inc j) ks))))
                                                    ks)))))]
                     (case (if (and n (= :tuplet (mt/tag n)) (#{:at :inside} how)) :tuplet how)
                       :tuplet (assoc ls at (in-tuplet n (- b (nth starts at))))
                       :inside (let [k (- b (nth starts at)) a (mt/attrs n)]
                                 (vec (concat (take at ls)
                                              [(mt/with-attrs n (dissoc (assoc a :dur k) :tie)) (note (- (dur-of n) k))]
                                              (drop (inc at) ls))))
                       :at (if (= :rest (mt/tag n))
                             (assoc ls at (note (dur-of n)))
                             (vec (concat (take at ls) [(note (if prev (dur-of prev) 1))] (drop at ls))))
                       (conj ls (note (if prev (dur-of prev) 1)))))))))

(defn pow2-below
  "The largest power of two under n (3 → 2, 5 6 7 → 4): what a tuplet of n is in the time of."
  [n]
  (loop [q 1] (if (< (* 2 q) n) (recur (* 2 q)) q)))

(defn- divide-items
  "Notes, rests, chords and tuplets ls (written from beat 0) with the cell of len beats from beat cs divided in n and
   the note (mk d) in its slot k, as divide-write says; inside a tuplet when the cell is a part of one (its slot,
   divided again: a tuplet in a tuplet). ok is reset to false when it cannot be."
  [ls cs len n k mk ok]
  (let [starts (vec (reductions + 0 (map dur-of ls)))
        ce (+ cs len)
        ;; a tuplet the cell is a part of (not all of it): divided inside, in its own beats
        enc (first (keep-indexed (fn [i x]
                                   (let [s0 (nth starts i) s1 (nth starts (inc i))]
                                     (when (and (= :tuplet (mt/tag x)) (>= cs (- s0 eps)) (<= ce (+ s1 eps))
                                                (not (and (< (js/Math.abs (- cs s0)) eps) (< (js/Math.abs (- ce s1)) eps))))
                                       i)))
                                 ls))]
    (if enc
      (let [x (nth ls enc) sc (tuplet-scale x) s0 (nth starts enc)]
        (assoc (vec ls) enc (mt/make :tuplet (mt/attrs x) (divide-items (vec (mt/kids x)) (/ (- cs s0) sc) (/ len sc) n k mk ok))))
      (let [pow2? (= n (pow2-below (* 2 n)))
            q (if pow2? n (pow2-below n))
            w (/ len q)
            ;; the notes and chords already in the cell, by the slot nearest where each begins (a tuplet there: refused)
            kept (reduce (fn [m i]
                           (let [x (nth ls i) s0 (nth starts i) s1 (nth starts (inc i))]
                             (if (and (not= :rest (mt/tag x)) (< s0 (- ce eps)) (> s1 (+ cs eps)))
                               (if (and (>= s0 (- cs eps)) (<= s1 (+ ce eps)) (not= :tuplet (mt/tag x)))
                                 (let [j (min (dec n) (js/Math.round (/ (- s0 cs) (/ len n))))] (if (contains? m j) m (assoc m j x)))
                                 (do (reset! ok false) m))
                               m)))
                         {} (range (count ls)))
            slot (fn [i d] (cond (= i k) (mk d)
                                 (contains? kept i) (let [x (get kept i)] (mt/with-attrs x (dissoc (assoc (mt/attrs x) :dur d) :tie)))
                                 :else (mt/make :rest {:dur d} [])))
            cell (if pow2?
                   (mapv (fn [i] (slot i (/ len n))) (range n))
                   [(mt/make :tuplet {:ratio [n q]} (mapv (fn [i] (slot i w)) (range n)))])
            total (peek starts)
            ls (if (< total (- cs eps)) (conj (vec ls) (mt/make :rest {:dur (- cs total)} [])) ls)
            starts (vec (reductions + 0 (map dur-of ls)))
            out (reduce (fn [out i]
                          (let [x (nth ls i) s0 (nth starts i) s1 (nth starts (inc i))]
                            (cond
                              (<= s1 (+ cs eps)) (conj out x)
                              (>= s0 (- ce eps)) (conj out x)
                              ;; (a note inside the cell went to its slot; one across its edge, refused above)
                              (not= :rest (mt/tag x)) out
                              :else (cond-> out
                                      (< s0 (- cs eps)) (conj (mt/make :rest {:dur (- cs s0)} []))
                                      (> s1 (+ ce eps)) (conj (mt/make :rest {:dur (- s1 ce)} []))))))
                        [] (range (count ls)))
            ;; the cell goes where its start is: after what ends by then
            at (count (take-while (fn [i] (<= (nth starts (inc i)) (+ cs eps))) (range (count ls))))
            ;; (a rest cut before the cell is in out just at that place)
            pre (count (filter (fn [i] (let [s0 (nth starts i)] (and (< s0 (- cs eps)) (> (nth starts (inc i)) (+ cs eps))))) (range (count ls))))]
        (vec (concat (take (+ at pre) out) cell (drop (+ at pre) out)))))))

(defn divide-write
  "Voice vi with the cell of len beats from beat cs divided in n and a note written in its slot k (#650): where the
   cell holds only rests, they make way for n slots (a tuplet of n in the time of the power of two under it, when n
   is not one: 3 in 2, 5 in 4), rests but the note; the notes already in the cell go to the slot nearest where they
   began (the first one there stays), with their pitch and their name; the new note takes its slot. A cell that is a
   slot of a tuplet (or a part of one) is divided inside it: a tuplet in a tuplet. The rest of the voice stays where
   it was. As rewrite-voice gives it; nil when a note, chord or tuplet crosses the cell's edge, a tuplet is in it, or
   the voice is written otherwise."
  [tree vi cs len n k midi id]
  (let [ok (atom true)
        mk (fn [d] (mt/make :note {:pitch (js/Math.round midi) :dur d :id id} []))
        r (rewrite-voice tree vi (fn [ls] (divide-items ls cs len n k mk ok)))]
    (when @ok (spelled-in tree r))))

;; ───────── a proportional rhythm (:rtm) edited where it is written (#650) ─────────
;; An :rtm is its shares (the grid of its measure as an RTM tree) and its pitches, given in turn (talea and color). In
;; the continuum it is edited as it is written: a letter on a share gives its note that pitch (a rest there becomes a
;; note), a number divides the share in n (as a cell of the grid is divided); the pitches are written out one for each
;; note when they repeated, so that a change is to that note alone.

(defn- rtm-spans
  "Each :rtm of voice vi of a tree: {path [start end]} (the beats it sounds, from the voice's start)."
  [tree vi]
  (let [x (mt/with-meters (mt/explicit (mt/expand-source tree nil)))
        v (or (nth (filter #(= :voice (mt/tag %)) (tree-seq mt/node? mt/kids x)) vi nil) x)
        out (atom {})]
    (letfn [(go [n b sc]
              (let [src (meta n)
                    e (cond
                        (leaf-tags (mt/tag n)) (+ b (* sc (or (:dur (mt/attrs n)) 0)))
                        (= :tuplet (mt/tag n)) (let [sc2 (* sc (tuplet-scale n))] (reduce (fn [b k] (go k b sc2)) b (mt/kids n)))
                        (#{:par :chord} (mt/tag n)) (reduce max b (map #(go % b sc) (mt/kids n)))
                        :else (reduce (fn [b k] (if (mt/node? k) (go k b sc) b)) b (mt/kids n)))]
                (when (and (:rtm src) (:src src) (leaf-tags (mt/tag n)))
                  (swap! out update (:src src) (fn [[a z]] [(if a (min a b) b) (if z (max z e) e)])))
                e))]
      (go v 0 1))
    @out))

(defn- share-leaves
  "The undivided shares of shares lasting len beats from s0, in order: [{:share [i …] (its path, as mt/cell-at reads
   it) :start :len :rest?} …]."
  [shares s0 len path]
  (let [xs (mt/cell-rotate 0 shares)
        w (fn [x] (js/Math.abs (if (sequential? x) (first x) x)))
        tot (reduce + (map w xs))]
    (first (reduce (fn [[out b] [i x]]
                     (let [d (* len (/ (w x) tot))]
                       [(if (sequential? x) (into out (share-leaves (second x) b d (conj path i)))
                            (conj out {:share (conj path i) :start b :len d :rest? (neg? x)}))
                        (+ b d)]))
                   [[] s0] (map-indexed vector xs)))))

(defn rtm-at
  "The share of an :rtm of voice vi that sounds at beat b: {:path (where the :rtm is written) :share (its path among
   the shares) :start :len (the beats it sounds) :rest? :note (how many notes come before it in the :rtm)}, or nil."
  [tree vi b]
  (some (fn [[p [s0 s1]]]
          (when (and (>= b (- s0 eps)) (< b (- s1 eps)))
            (let [ls (share-leaves (:shares (mt/attrs (mt/node-at tree p))) s0 (- s1 s0) [])]
              (some (fn [[k l]] (when (and (>= b (- (:start l) eps)) (< b (- (+ (:start l) (:len l)) eps)))
                                  (assoc l :path p :note (count (remove :rest? (take k ls))))))
                    (map-indexed vector ls)))))
        (rtm-spans tree vi)))

(defn- rtm-pool
  "The pitches of an :rtm written out, one for each of its n notes (as they come in turn): names, numbers, or \"r\"."
  [a n]
  (let [src (:pitches a)
        one (fn [x] (if (= :rest (mt/tag x)) "r" (let [p (:pitch (mt/attrs x))] (if (keyword? p) (name p) p))))
        pool (vec (cond (string? src) (map one (mt/melody src))
                        (sequential? src) (mapcat (fn [p] (cond (string? p) (map one (mt/melody p)) (number? p) [p] (mt/node? p) [(one p)] :else [])) src)
                        :else []))
        pool (if (seq pool) pool [(or (some-> (:pitch a) (#(if (keyword? %) (name %) %))) "c4")])]
    (mapv #(nth pool (mod % (count pool))) (range n))))

(defn- rtm-with
  "Attributes a of an :rtm with shares xs and pitches ps (a string when they are all names, as it is often written)."
  [a xs ps]
  (assoc (dissoc a :pitch) :shares xs :pitches (if (every? string? ps) (str/join " " ps) (vec ps))))

(defn- share-set
  "Shares xs with the share at path (as mt/cell-at reads it) made v."
  [xs [i & more] v]
  (let [xs (vec xs)] (assoc xs i (if (seq more) (let [x (nth xs i)] [(first x) (share-set (second x) more v)]) v))))

(defn- rtm-name
  "MIDI m named in the key of tree (the spelling nearest its center: in F, b♭)."
  [tree m]
  (let [sig (or (:sig (sp/parse-key (key-at tree))) 0)]
    (sp/->name (first (sort-by (fn [x] (js/Math.abs (- (sp/fifths x) (sp/key-center sig)))) (sp/spellings (js/Math.round m)))))))

(defn rtm-write
  "An edit ({:path :voice}, as write-note gives it) of the :rtm of voice vi that sounds at beat b, with the note of
   its share there at pitch midi: a rest there becomes a note. nil when no :rtm sounds at b (#650)."
  [tree vi b midi]
  (when-let [{:keys [path share rest? note]} (rtm-at tree vi b)]
    (let [n0 (mt/node-at tree path) a (mt/attrs n0)
          xs (mt/cell-rotate 0 (:shares a))
          total (count (remove :rest? (share-leaves xs 0 1 [])))
          ps (rtm-pool a total)
          nm (rtm-name tree midi)
          [xs ps] (if rest?
                    [(share-set xs share (js/Math.abs (mt/cell-at xs share))) (vec (concat (take note ps) [nm] (drop note ps)))]
                    [xs (assoc ps note nm)])]
      {:path path :voice (mt/make :rtm (rtm-with a xs ps) [])})))

(defn rtm-move
  "An edit of the :rtm of voice vi with the note of its share at beat b moved d semitones (↑ ↓, #650), named in the key;
   nil when no note of an :rtm sounds at b."
  [tree vi b d]
  (when-let [{:keys [path rest? note]} (rtm-at tree vi b)]
    (when-not rest?
      (let [a (mt/attrs (mt/node-at tree path))
            xs (mt/cell-rotate 0 (:shares a))
            ps (rtm-pool a (count (remove :rest? (share-leaves xs 0 1 []))))
            p (nth ps note)
            m (when-not (= "r" p) (mt/midi-of {:pitch p}))]
        (when m
          {:path path :voice (mt/make :rtm (rtm-with a xs (assoc ps note (rtm-name tree (+ m d)))) [])})))))

(defn rtm-weight
  "An edit of the :rtm of voice vi with the share at beat b weighing f times as much among its siblings (+ 2, − ½,
   #650): the :rtm lasts as long, the others take the rest. Weights stay whole numbers (a half of an odd one doubles
   its siblings instead). {:path :voice :start (where that share begins now)}, or nil when no :rtm sounds at b."
  [tree vi b f]
  (when-let [{:keys [path share]} (rtm-at tree vi b)]
    (let [a (mt/attrs (mt/node-at tree path))
          xs (mt/cell-rotate 0 (:shares a))
          lvl (butlast share) i (peek share)
          sibs (vec (if (seq lvl) (second (mt/cell-at xs (vec lvl))) xs))
          wt (fn [x] (if (sequential? x) (first x) x))
          scale (fn [x k] (if (sequential? x) [(* k (first x)) (second x)] (* k x)))
          w (js/Math.abs (wt (nth sibs i)))
          sibs' (if (and (< f 1) (odd? w))
                  (vec (map-indexed (fn [j x] (if (= j i) x (scale x 2))) sibs))
                  (update sibs i scale f))
          xs' (if (seq lvl) (share-set xs (vec lvl) [(wt (mt/cell-at xs (vec lvl))) sibs']) sibs')
          [s0 s1] (get (rtm-spans tree vi) path)
          st (:start (first (filter #(= share (:share %)) (share-leaves xs' s0 (- s1 s0) []))))]
      {:path path :voice (mt/make :rtm (assoc a :shares xs') []) :start st})))

(defn rtm-divide-write
  "An edit of the :rtm of voice vi with its share at beat b divided in n and a note at pitch midi in slot k: the share
   becomes [its weight [n shares]], rests but the note (and the note it was, in its first slot) — the grid of its
   measure divided where it is (#650). nil when no :rtm sounds at b."
  [tree vi b n k midi]
  (when-let [{:keys [path share rest? note]} (rtm-at tree vi b)]
    (let [n0 (mt/node-at tree path) a (mt/attrs n0)
          xs (mt/cell-rotate 0 (:shares a))
          total (count (remove :rest? (share-leaves xs 0 1 [])))
          ps (rtm-pool a total)
          old (when-not rest? (nth ps note))
          slots (mapv (fn [i] (if (or (= i k) (and old (zero? i))) 1 -1)) (range n))
          ;; the pitches of the slots that sound, in order: the note it was in the first, the new one in k
          mine (vec (keep (fn [i] (cond (= i k) (rtm-name tree midi) (and old (zero? i)) old)) (range n)))
          ps (vec (concat (take note ps) mine (drop (if old (inc note) note) ps)))]
      {:path path :voice (mt/make :rtm (rtm-with a (mt/cell-replace-at xs share slots) ps) [])})))

(defn change-note
  "Voice vi with the note called id changed by f (its attributes → others: a new :dur, a new pitch), as rewrite-voice
   gives it; the notes after it move with it."
  [tree vi id f]
  (letfn [(ch [n] (cond (= id (:id (mt/attrs n))) (mt/with-attrs n (f (mt/attrs n)))
                        ;; (a note in a tuplet too)
                        (= :tuplet (mt/tag n)) (mt/make :tuplet (mt/attrs n) (mapv ch (mt/kids n)))
                        :else n))]
    (rewrite-voice tree vi (fn [ls] (mapv ch ls)))))

;; ───────── the bars of every voice (#650) ─────────
;; A score draws a tree measure by measure, every voice beside the others: after a note is written into one voice (or
;; the meter changes), every voice in measures has as many as the one that goes furthest, each whole (rests fill them),
;; and those past the last note of every voice are taken away.

(defn- measured? [v] (some #(= :measure (mt/tag %)) (mt/kids v)))

(defn even-bars
  "tree with every voice in measures as long as the longest (the measures after the last note in every voice taken
   away, the shorter ones filled with rests, in the meter the longest has there)."
  [tree]
  (let [vps (voice-paths tree)
        vs (mapv #(mt/node-at tree %) vps)
        ms (fn [v] (vec (filter #(= :measure (mt/tag %)) (mt/kids (mt/expand v)))))
        sounding (fn [m] (some #(#{:note :chord} (mt/tag %)) (tree-seq mt/node? mt/kids m)))
        used (fn [v] (inc (or (last (keep-indexed (fn [i m] (when (sounding m) i)) (ms v))) 0)))
        measured (filter measured? vs)
        target (reduce max 1 (map used measured))
        ;; the voice with the most measures says the meter of each (and where a new one is written)
        ref (when (seq measured) (apply max-key #(count (ms %)) measured))
        ref-raw (when ref (ms ref))
        ref-meters (when ref (mapv #(:meter (mt/attrs %)) (filter #(= :measure (mt/tag %)) (mt/kids (mt/with-meters (mt/expand ref))))))
        rest-bar (fn [k] (mt/make :measure (select-keys (some-> (get ref-raw k) mt/attrs) [:meter])
                                  [(mt/make :rest {:dur (bar-beats ref-meters k)} [])]))]
    (reduce (fn [t [vp v]]
              (if-not (measured? v)
                t
                (let [m0 (ms v)
                      ;; (an :rtm stays as it is written: the measures as written, when as many)
                      raw (vec (filter #(= :measure (mt/tag %)) (mt/kids v)))
                      kept (if (and (= (count raw) (count m0)) (some #(= :rtm (mt/tag %)) (mapcat mt/kids raw))) raw m0)
                      m1 (vec (concat (take target kept) (map rest-bar (range (count m0) target))))]
                  (if (= m1 kept) t (mt/apply-op t [:set vp (mt/make (mt/tag v) (mt/attrs v) m1)])))))
            tree (map vector vps vs))))

(defn misaligned
  "Where the voices of a joint tree keep their measures but not how long they last (a source augmented under mt par,
   or in another meter): texts like \"bar 2 lasts 4 beats in melody, 6 in voice 1\". Not an error: said, not mended
   (#650, a grove @'s workshop)."
  [t]
  (let [vs (when (mt/node? t) (vec (filter (fn [n] (and (mt/node? n) (= :voice (mt/tag n)))) (mt/kids t))))
        nm (fn [i v] (or (:name (mt/attrs v)) (str "voice " i)))
        lens (map-indexed (fn [i v] [(nm i v) (mapv mt/duration (filter #(= :measure (mt/tag %)) (mt/kids v)))]) vs)
        n (reduce max 0 (map (comp count second) lens))]
    (vec (for [k (range n)
               :let [ds (keep (fn [[nm ls]] (when-let [d (get ls k)] [nm d])) lens)]
               :when (> (count (distinct (map second ds))) 1)]
           (str "bar " (inc k) " lasts " (str/join ", " (map (fn [[nm d]] (str (cv/fmt d) " beats in " nm)) ds)))))))

(defn combine
  "The joint tree of trees ts (#650: mt par, mt seq, a grove @'s workshop). :par sounds them together: the voices
   of each, one tree after another (a name already taken gets the number of its tree, from 1). :seq plays them one
   after the other: voice i of each, its measures after those of the tree before; a tree without that voice is silent
   there. Either way every voice is barred alike, each measure whole (even-bars). A voice alone, with no piece around
   it (as a necklace writes a rhythm), is a piece of one voice. Trees not written in measured voices are joined as
   they are, in a [:par …] or a [:seq …]."
  [mode ts]
  (let [voices (fn [t] (when (mt/node? t) (vec (filter #(and (mt/node? %) (= :voice (mt/tag %))) (mt/kids t)))))
        measured (fn [t] (and (mt/node? t) (= :piece (mt/tag t)) (seq (voices t)) (every? measured? (voices t))))
        ts (mapv (fn [t] (if (and (mt/node? t) (= :voice (mt/tag t)) (measured? t)) [:piece t] t)) ts)]
    (if-not (and (seq ts) (every? measured ts))
      (into [(if (= mode :par) :par :seq)] (map mt/expand ts))
      (let [ts (mapv (comp even-bars mt/with-meters mt/expand) ts)
            a0 (mt/attrs (first ts))
            ms (fn [v] (vec (filter #(= :measure (mt/tag %)) (mt/kids v))))
            rest-measure (fn [m] (mt/make :measure (select-keys (mt/attrs m) [:meter :groups])
                                          [(mt/make :rest {:dur (mt/duration m)} [])]))]
        (even-bars
         (mt/with-meters
          (case mode
            :par (into [:piece a0]
                       (second (reduce (fn [[seen out] [j v]]
                                         (let [nm (:name (mt/attrs v)) nm' (if (and nm (seen nm)) (str nm " " (inc j)) nm)]
                                           [(conj seen nm') (conj out (if (= nm nm') v (mt/with-attrs v (assoc (mt/attrs v) :name nm'))))]))
                                       [#{} []]
                                       (for [[j t] (map-indexed vector ts) v (voices t)] [j v]))))
            :seq (let [n (reduce max 0 (map (comp count voices) ts))]
                      (into [:piece a0]
                            (for [i (range n)]
                              (into [:voice (mt/attrs (some #(get (voices %) i) ts))]
                                    (mapcat (fn [t] (if-let [v (get (voices t) i)] (ms v) (map rest-measure (ms (first (voices t))))))
                                            ts))))))))))))

(defn voice-ops
  "The edits from tree a to tree b, voice by voice: [[:set path voice] …] for the voices that changed."
  [a b]
  (vec (for [vp (voice-paths b) :let [v (mt/node-at b vp)] :when (not= v (try (mt/node-at a vp) (catch :default _ nil)))]
         [:set vp v])))

(defn edit-ops
  "The edits that make an edit of one voice ({:path :voice}, as write-note and change-note give it) whole: that voice
   and the others barred alike (even-bars), as [[:set path voice] …]; nil when there is no edit."
  [tree r]
  (when r (voice-ops tree (even-bars (mt/apply-op tree [:set (:path r) (:voice r)])))))

(defn set-key
  "tree in the key k (\"F\", \"dm\", \"Eb\"…; nil: none said) from measure n (from 1) on: from the first, the key of the
   whole tree (said once, at its root; the keys of its voices and first measures taken away); from a later one, the
   :key of measure n in every voice in measures. The notes keep their names (#88)."
  [tree n k]
  (if (<= n 1)
    (let [vps (voice-paths tree)
          t (reduce (fn [t vp]
                      (let [v (mt/node-at t vp)
                            v (if (some? (:key (mt/attrs v))) (mt/with-attrs v (dissoc (mt/attrs v) :key)) v)
                            ks (vec (mt/kids v))
                            i (first (keep-indexed (fn [i x] (when (= :measure (mt/tag x)) i)) ks))
                            v (if (and i (some? (:key (mt/attrs (nth ks i)))))
                                (mt/make (mt/tag v) (mt/attrs v) (assoc ks i (mt/with-attrs (nth ks i) (dissoc (mt/attrs (nth ks i)) :key))))
                                v)]
                        (if (= [] vp) v (mt/apply-op t [:set vp v]))))
                    tree vps)]
      (mt/with-attrs t (if (some? k) (assoc (mt/attrs t) :key k) (dissoc (mt/attrs t) :key))))
    (reduce (fn [t vp]
              (let [v (mt/node-at t vp)]
                (if-not (measured? v)
                  t
                  (let [ev (mt/expand v)
                        ks (vec (mt/kids ev))
                        idx (vec (keep-indexed (fn [i x] (when (= :measure (mt/tag x)) i)) ks))
                        i (get idx (dec n))]
                    (if-not i
                      t
                      (let [m (nth ks i)
                            m' (mt/with-attrs m (if (some? k) (assoc (mt/attrs m) :key k) (dissoc (mt/attrs m) :key)))]
                        (mt/apply-op t [:set vp (mt/make (mt/tag ev) (mt/attrs ev) (assoc ks i m'))])))))))
            tree (voice-paths tree))))

(defn respell-around
  "tree with every note of the stretch in one key around beat b (from the key said at or before it to the next one said,
   in every voice) named again as that key and the notes around it ask (mt/spell), the names written there before
   forgotten: ⇧⌥+click on a note (#88). nil when a voice is written otherwise (tuplets, parallel voices, fragments)."
  [tree b]
  (let [kt (sort-by first (mt/key-times tree))
        b0 (or (last (keep (fn [[x]] (when (<= x (+ b 1e-6)) x)) kt)) 0)
        b1 (or (first (keep (fn [[x]] (when (> x (+ b 1e-6)) x)) kt)) js/Infinity)
        unname (fn unname [n]
                 (case (mt/tag n)
                   :note (let [a (mt/attrs n) m (when (string? (:pitch a)) (mt/midi-of a))]
                           (if (and m (== m (js/Math.round m))) (mt/with-attrs n (assoc a :pitch m)) n))
                   :chord (mt/make :chord (mt/attrs n) (mapv (fn [k] (if (mt/node? k) (unname k) k)) (mt/kids n)))
                   n))
        t (reduce (fn [t vi]
                    (when t
                      (when-let [r (rewrite-voice t vi
                                                  (fn [ls]
                                                    (let [starts (vec (reductions + 0 (map dur-of ls)))]
                                                      (vec (map-indexed (fn [i n] (let [st (nth starts i)]
                                                                                    (if (and (>= st (- b0 1e-6)) (< st (- b1 1e-6))) (unname n) n)))
                                                                        ls)))))]
                        (mt/apply-op t [:set (:path r) (:voice r)]))))
                  tree (range (count (voice-paths tree))))]
    (some-> t mt/spell even-bars)))

(defn set-meter
  "tree with the meter m ([p q]) from measure k (from 1) on, in every voice in measures: each barred again from there,
   its notes kept (one that crosses a new bar line tied over it), every voice as long as the longest. nil when a voice
   is written otherwise (tuplets, parallel voices, fragments)."
  [tree k m]
  (let [vps (voice-paths tree)]
    (some-> (reduce (fn [t vp]
                      (when t
                        (let [v (mt/node-at t vp)]
                          (if-not (measured? v)
                            t
                            (when-let [ls (leaves v)]
                              (let [raw (vec (filter #(= :measure (mt/tag %)) (mt/kids (mt/expand v))))
                                  metered (vec (filter #(= :measure (mt/tag %)) (mt/kids (mt/with-meters (mt/expand v)))))
                                  i (min (count metered) (dec (max 1 k)))
                                  meters (conj (vec (take i (map #(:meter (mt/attrs %)) metered))) m)
                                  mattrs (conj (vec (take i (map mt/attrs raw))) (assoc (if-let [r (get raw i)] (mt/attrs r) {}) :meter m))
                                  ls (vec (reverse (drop-while #(= :rest (mt/tag %)) (reverse (untie ls)))))]
                                (mt/apply-op t [:set vp (mt/make (mt/tag v) (mt/attrs v) (rebar meters mattrs ls))])))))))
                    tree vps)
            even-bars)))
