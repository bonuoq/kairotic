;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · the page, part 1 of 12: work
;; The page's ClojureScript, in the order it is evaluated (app/index.html lists the files).

(ns user (:require [clojure.string :as str] [clojure.set] [kairotic.score :as sc] [kairotic.canvas :as cv]
                   [kairotic.components :as comp] [kairotic.api :as api] [kairotic.code :as cbox] [kairotic.faust] [kairotic.library :as lib] [kairotic.help :as hlp] [kairotic.mt :as mt] [kairotic.quantize :as qz] [kairotic.tempo :as tm] [kairotic.spell :as sp] [kairotic.treecanvas :as tc] [kairotic.retouch :as rt] [kairotic.mei :as mei] [kairotic.optics :as optics] [kairotic.lens :as ln] [kairotic.continuum :as ct] [kairotic.follow :as fl] [kairotic.mtboxes :as mtb] [kairotic.hiccup :as hic] [kairotic.assistant :as ai] [kairotic.engine :as eng] [kairotic.presets :as pst] [kairotic.release :as rel] [kairotic.sounds :as snd] [kairotic.talk :as tk]
                   [kairotic.shapes :as shp] [kairotic.signal] [kairotic.links :as links] [clojure.edn]))

(def version "0.3.0-alpha")

;; kairotic.code is aliased `cbox` (not `code`) because `code` is a REPL command defined below.

;; ───────────────────────── model of the work ─────────────────────────

(def empty-patch {:boxes (sorted-map) :lines []})

;; Box classes are components registered in kairotic.components: their ports, their view,
;; their data with its own history, their behaviour with messages and their audio all come from there.

(declare make-ref-line! in-solo? solo-silenced? open-work-file! view-instances inline-lines on-lines render-lines! line-name switch-line! check-ref-text! ref-badge ref-warning resolve-ref refs-in followed-fronts open-ref es? docs open-work! show-help! refresh-help! tsel-piece-id refill-data! forget-box! update-trust-bar! render-askbar! present-what! url-with copy-text! set-lang!)   ; the Help tab (Study 18), defined further down
(def klass comp/klass)
;; the class a box behaves as: a `grove @name` (any class written with @name, kairotic.components/at-ref) is a
;; `patch @name` in everything but its text (discussion #117)
(def box-class comp/box-class)
;; boxes whose state was forgotten here and now (a box made, its text rewritten, one deleted or pasted): the tree
;; emitter, which runs a moment later, forgets what a new box or a new text held for changes that came from
;; elsewhere (the history, a jam), and must not forget these again — a message sent to the box in between (the
;; REPL right after (box …), a line that delivers at once) would be lost. {box text}: the text the engine was told
;; here, nil when it was only forgotten — a change undone before the emitter runs leaves the text as it was last
;; sent, and only this says that the engine still holds the other one
(defonce forgotten-now (atom {}))
(defn box-def [b] (comp/lookup (box-class (:text b))))
(defn coming?
  "Whether box b is of a class of an official package that has not come into the work yet."
  [b]
  (let [k (box-class (:text b))] (boolean (and (nil? (comp/lookup k)) (lib/package-of k)))))
(defn data-model
  "The model that reads the data of box b. While its class is coming, the source it was given is kept as that of a
   code box: a patch from a link, or made by Claude, writes the code of a pbind before its package is here."
  [b]
  (or (comp/model-of b) (when (coming? b) cbox/model)))
;; how a box is shown: the view it chose among those of its class (a canvas hz as a canvas or a score:
;; discussion #30), or the :display of its class (a tree: its continuum)
(defn display-of "How a box is drawn (a canvas hz's score as a score, its drawing as a canvas)." [b] (comp/drawn-as b))
(defn view-of "The view a box is shown in, by its name (:score, :roll, :canvas…)." [b] (comp/shown-as b))
(def own-view? comp/own-view?)

(defn io
  "Inlets and outlets of a box (or of a bare text)."
  [b] (comp/io (if (string? b) {:text b} b)))

;; boxes with a graphic buffer inside: score is another view of the same buffer
(def music-classes #{"canvas"})
;; boxes that act when pressed (they are moved by their left grip)
(def action-classes #{"number" "msg" "bang"})

(defn touched?
  "Does pressing the body of box b do something? One of action-classes, or a view of its own with a :gesture or
   :on-press. Those have the grey grip on their left, to be moved by; any other box is dragged from anywhere (#650)."
  [b]
  (let [d (comp/lookup (comp/box-class (:text b)))]
    (boolean (or (contains? action-classes (comp/klass (:text b)))
                 (and (own-view? b) (or (fn? (:gesture d)) (:on-press d)))))))

(defn prune-lines
  "Removes the lines that no longer fit the ports of their boxes. Boxes with computed ports
   (such as faust~, which depends on its compilation) are not pruned: so the history does not depend
   on when each tab finished compiling."
  [p]
  (let [bx (:boxes p)
        ok? (fn [[a o b i]]
              (and (contains? bx a) (contains? bx b)
                   (or (comp/dynamic? (get bx a)) (< o (second (io (get bx a)))))
                   (or (comp/dynamic? (get bx b)) (< i (first (io (get bx b)))))))]
    (update p :lines (fn [ls] (vec (filter ok? ls))))))

;; ───── recipes (discussion #17) ─────
;; A buffer filled from a tree with (keep! :bN) keeps, beside its :data, the recipe that made it:
;; {:tree the tree as it arrived (measures, tuplets, dynamics…), :calls the boxes and lines upstream as
;; code, :from the box it came from, :stale true once the buffer has been changed since}. The recipe is
;; not part of the buffer: the buffer stays plain data, and the recipe says where it came from.

(defn sane-recipe [r]
  (when (and (map? r) (or (vector? (:tree r)) (string? (:tree r))))
    (cond-> {:tree (:tree r)}
      (string? (:calls r)) (assoc :calls (:calls r))
      (keyword? (:from r)) (assoc :from (:from r))
      (true? (:stale r)) (assoc :stale true))))


;; ───── layers: annotations and projections over or under the boxes (Study 26) ─────
;; A patch can have layers, drawn over or under its boxes, in the patch view, in the presentation or in
;; both. A layer holds marks — a line drawn by hand, an arrow, a text — whose points are anchored to a box
;; ([:b4 dx dy], from its top-left corner: they follow it when it moves) or to the paper ([:patch x y]),
;; and projections: the view of a box drawn again, at another size, somewhere on the paper.
;;   :layers      {:notes {:z :over :show #{:patch :present}}}
;;   :marks       {:a1 {:layer :notes :kind :line :pts [[:b4 -10 20] [:b7 0 -8] …]}
;;                 :a2 {:layer :notes :kind :text :at [:patch 400 60] :txt "enters the clarinet"}}
;;   :projections {:b9 {:layer :viz :rect [x y w h]}}
;; A mark anchored to a box that is deleted stays where it was, anchored to the paper.

(def layer-default {:z :over :show #{:patch :present}})

(defn sane-layer [l]
  (let [l (if (map? l) l {})
        show (set (filter #{:patch :present} (if (coll? (:show l)) (:show l) [])))]
    {:z (if (= :under (:z l)) :under :over)
     :show (if (and (coll? (:show l)) (contains? l :show)) show (:show layer-default))}))

(defn sane-anchor [a]
  (when (and (sequential? a) (= 3 (count a)) (keyword? (first a)) (number? (second a)) (number? (nth a 2))
             (js/isFinite (second a)) (js/isFinite (nth a 2)))
    [(first a) (/ (js/Math.round (* 10 (second a))) 10) (/ (js/Math.round (* 10 (nth a 2))) 10)]))

(defn sane-mark [m]
  (when (and (map? m) (keyword? (:layer m)))
    (case (:kind m)
      (:line :arrow) (let [ps (vec (keep sane-anchor (take 400 (:pts m))))]
                       (when (>= (count ps) 2) {:layer (:layer m) :kind (:kind m) :pts (if (= :arrow (:kind m)) [(first ps) (peek ps)] ps)}))
      :text (when-let [a (sane-anchor (:at m))]
              (let [t (str (:txt m))] (when (seq t) {:layer (:layer m) :kind :text :at a :txt (subs t 0 (min 200 (count t)))})))
      ;; a small picture (a frame kept from a room's camera, #135): a data URL of an image, at most 48 KB
      :image (when-let [a (sane-anchor (:at m))]
               (let [src (str (:src m)) w (:w m) h (:h m)]
                 (when (and (re-matches #"data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+" src) (<= (count src) 48000)
                            (number? w) (number? h) (< 0 w 1000) (< 0 h 1000))
                   {:layer (:layer m) :kind :image :at a :src src :w (js/Math.round w) :h (js/Math.round h)})))
      nil)))

(defn sane-projection [pr]
  (let [[x y w h] (:rect pr)]
    (when (and (map? pr) (keyword? (:layer pr)) (every? number? [x y w h]))
      {:layer (:layer pr) :rect [(js/Math.round x) (js/Math.round y) (max 40 (min 2400 (js/Math.round w))) (max 30 (min 2400 (js/Math.round h)))]})))

(defn with-layers
  "The layers, marks and projections of x, normalized, into patch p (only those it has)."
  [p x]
  (let [ls (into {} (for [[k l] (:layers x) :when (keyword? k)] [k (sane-layer l)]))
        ms (into (sorted-map) (for [[k m] (:marks x) :let [m (sane-mark m)] :when (and (keyword? k) m)] [k m]))
        ps (into (sorted-map) (for [[k pr] (:projections x) :let [pr (sane-projection pr)] :when (and (keyword? k) pr)] [k pr]))]
    (cond-> p (seq ls) (assoc :layers ls) (seq ms) (assoc :marks ms) (seq ps) (assoc :projections ps))))

(defn ensure-layer [p id] (if (get-in p [:layers id]) p (assoc-in p [:layers id] layer-default)))

(defn unanchor
  "The marks anchored to box id, with those points on the paper where they were (the box is going)."
  [p id]
  (let [b (get-in p [:boxes id])
        fix (fn [[a x y :as pt]] (if (and b (= a id)) [:patch (+ (:x b) x) (+ (:y b) y)] pt))]
    (if-not (:marks p)
      p
      (update p :marks (fn [ms] (into (sorted-map) (for [[k m] ms]
                                                      [k (cond-> m (:pts m) (update :pts (fn [ps] (mapv fix ps)))
                                                                   (:at m) (update :at fix))])))))))

(defn drop-empty [p k] (if (empty? (get p k)) (dissoc p k) p))

;; A wire into a dac~ can be muted (#545): M on the wire, as a lab~ @ has M for its channel. It is kept on the dac~,
;; as {:mute #{[:b2 0 1]}}: the box and outlet it comes from and the inlet it goes to.

(defn wire-mutes
  "The muted wires of a dac~'s :mute, as a set of [from outlet inlet] (nothing else counts)."
  [x]
  (if (coll? x)
    (into (sorted-set) (filter (fn [k] (and (vector? k) (= 3 (count k)) (keyword? (first k)) (int? (second k)) (int? (nth k 2))))) x)
    (sorted-set)))

(defn wire-muted?
  "Is the wire [a o b i] of patch p muted at its dac~?"
  [p [a o b i]]
  (contains? (wire-mutes (get-in p [:boxes b :mute])) [a o i]))

(defn unmute-wires
  "Patch p without the mutes of the wires [a o b i] that gone? names (a wire taken away, or a box)."
  [p gone?]
  (reduce (fn [p [id b]]
            (let [ks (wire-mutes (:mute b))
                  left (into (sorted-set) (remove (fn [[a o i]] (gone? [a o id i])) ks))]
              (cond (= left ks) p
                    (seq left) (assoc-in p [:boxes id :mute] left)
                    :else (update-in p [:boxes id] dissoc :mute))))
          p (filter (fn [[_ b]] (coll? (:mute b))) (:boxes p))))

(defn shift-mark
  "Mark m moved by dx dy: each point keeps its anchor (a box or the paper) and moves from it."
  [m dx dy]
  (let [f (fn [[a x y]] (sane-anchor [a (+ x dx) (+ y dy)]))]
    (cond-> m (:pts m) (update :pts (fn [ps] (mapv f ps))) (:at m) (update :at f))))

(defn set-point
  "Mark m with its point i (of a line or an arrow) anchored as a, now [anchor dx dy]."
  [m i a]
  (if (and (:pts m) (< -1 i (count (:pts m))) (sane-anchor a)) (assoc-in m [:pts i] (sane-anchor a)) m))

(defn live-name?
  "Whether k can be a box's live-code name: a keyword that is not a box id (:osc, :lead; not :b7)."
  [k] (boolean (and (keyword? k) (nil? (namespace k)) (not (re-matches #"b\d+" (name k))))))

(defn sane-lens
  "A lens as a box keeps it (discussion #380): a known name other than the default, or [name {params}]; else nil."
  [x]
  (let [[k m] (cond (keyword? x) [x {}]
                    (and (vector? x) (keyword? (first x)) (<= (count x) 2) (or (nil? (second x)) (map? (second x)))) [(first x) (or (second x) {})]
                    :else nil)]
    (when (and k (contains? ln/lenses k) (not (and (= k :open) (empty? m))))
      (if (empty? m) k [k m]))))

(defn sane-patch
  "Events may come from other people: whatever arrives is normalized."
  [x]
  (if (map? x)
    (with-layers
    {:boxes (into (sorted-map)
                  (for [[k b0] (:boxes x) :when (and (keyword? k) (map? b0))
                        :let [b (comp/upgrade-box b0)]]
                    [k (cond-> {:text (str (:text b)) :x (or (:x b) 0) :y (or (:y b) 0)}
                         (and (vector? (:present b)) (= 2 (count (:present b))) (every? number? (:present b)))
                         (assoc :present (:present b))
                         (keyword? (:view b)) (assoc :view (:view b))
                         ;; the layers a tree box turned from their default (discussion #323): [:analysis :performance], [:lyrics] hidden
                         (sequential? (:shows b)) (assoc :shows (vec (filter #{:analysis :performance :lyrics} (:shows b))))
                         ;; the lens a tree box shows its tree through (discussion #380): :closed, [:closed {:upper 1}]
                         (sane-lens (:lens b)) (assoc :lens (sane-lens (:lens b)))
                         ;; a lab~ @name muted, as a channel of a mixer (#650)
                         (true? (:mute b)) (assoc :mute true)
                         ;; the wires into a dac~ that are muted, each [from outlet inlet] (#545)
                         (and (coll? (:mute b)) (seq (wire-mutes (:mute b)))) (assoc :mute (wire-mutes (:mute b)))
                         ;; a `patch @name` pinned to a point of its line (#117)
                         (and (vector? (:pin b)) (= 2 (count (:pin b))) (string? (first (:pin b))) (number? (second (:pin b))))
                         (assoc :pin (:pin b))
                         (and (vector? (:size b)) (= 2 (count (:size b))) (every? number? (:size b)))
                         (assoc :size (:size b))
                         (and (map? (:data b)) (data-model b)) (assoc :data ((:load (data-model b)) (:data b)))
                         (sane-recipe (:recipe b)) (assoc :recipe (sane-recipe (:recipe b)))
                         ;; its live-code name (discussion #407): (box :osc "osc~ 220")
                         (live-name? (:name b)) (assoc :name (:name b)))]))
     ;; a tree box has one outlet (#650): a wire from its old second one (its notes for a reader~) comes from the first
     :lines (let [tree? (fn [a] (= "tree" (comp/klass (str (get-in x [:boxes a :text])))))]
              (vec (distinct (for [l (:lines x) :when (and (vector? l) (= 4 (count l)))
                                   :let [[a o b i] l]]
                               (if (and (= 1 o) (tree? a)) [a 0 b i] l)))))}
    x)
    empty-patch))

(defn step [p [op & args]]
  (case op
    ;; a box written with the name of a class that became a view of another one (score → canvas hz) is read
    ;; as that class, in that view: older works and histories keep working
    :box        (let [[id text x y] args] (if (keyword? id) (assoc-in p [:boxes id] (comp/upgrade-box {:text (str text) :x x :y y})) p))
    :text       (let [[id text] args]
                  (if (get-in p [:boxes id])
                    (prune-lines (update-in p [:boxes id] (fn [b] (comp/upgrade-box (assoc b :text (str text))))))
                    p))
    :move       (let [[id x y] args] (if (get-in p [:boxes id]) (update-in p [:boxes id] assoc :x x :y y) p))
    ;; where a box appears in presentation (and in the panel of the sub-patch it is in), or nil
    :present    (let [[id x y] args]
                  (cond (not (get-in p [:boxes id])) p
                        (and (number? x) (number? y)) (assoc-in p [:boxes id :present] [x y])
                        :else (update-in p [:boxes id] dissoc :present)))
    ;; [:name :b3 :osc]: the name live code calls a box by (discussion #407), one box per name; nil takes it away
    :name       (let [[id nm] args]
                  (cond (not (get-in p [:boxes id])) p
                        (live-name? nm) (-> p
                                            (update :boxes (fn [bs] (into (empty bs) (for [[k b] bs] [k (if (= nm (:name b)) (dissoc b :name) b)]))))
                                            (assoc-in [:boxes id :name] nm))
                        :else (update-in p [:boxes id] dissoc :name)))
    ;; how a box is shown, among the views of its class (discussion #30), or nil for its default
    :view       (let [[id k] args]
                  (cond (not (get-in p [:boxes id])) p
                        (keyword? k) (assoc-in p [:boxes id :view] k)
                        :else (update-in p [:boxes id] dissoc :view)))
    ;; [:shows :b3 [:analysis]]: the layers a tree box turned from their default, in its score and its code window: the
    ;; analysis and the performance shown, the lyrics (shown by default) hidden; [] or nil none (the lyrics shown)
    :shows      (let [[id ks] args ks (when (sequential? ks) (vec (sort (distinct (filter #{:analysis :performance :lyrics} ks)))))]
                  (cond (not (get-in p [:boxes id])) p
                        (seq ks) (assoc-in p [:boxes id :shows] ks)
                        :else (update-in p [:boxes id] dissoc :shows)))
    ;; [:lens :b3 :closed]: the lens a tree box shows its tree through (#380), its name or [name {params}]; nil the
    ;; default (the open score)
    :lens       (let [[id x] args x (sane-lens x)]
                  (cond (not (get-in p [:boxes id])) p
                        x (assoc-in p [:boxes id :lens] x)
                        :else (update-in p [:boxes id] dissoc :lens)))
    ;; [:mute :b3 true]: a lab~ @name muted, as a channel of a mixer (#650); false or nil sounds again.
    ;; [:mute [:b2 0 :b3 1] true]: a wire into a dac~ muted (#545), kept on the dac~ as #{[:b2 0 1]}
    :mute       (let [[id on] args]
                  (cond (vector? id)
                        (let [[a o b i] id k [a o i] was (wire-mutes (get-in p [:boxes b :mute]))]
                          (cond (not (get-in p [:boxes b])) p
                                (true? on) (assoc-in p [:boxes b :mute] (conj was k))
                                (seq (disj was k)) (assoc-in p [:boxes b :mute] (disj was k))
                                :else (update-in p [:boxes b] dissoc :mute)))
                        (not (get-in p [:boxes id])) p
                        (true? on) (assoc-in p [:boxes id :mute] true)
                        ;; the muted wires of a dac~ at once, as a Release writes them: [:mute :b3 #{[:b2 0 1]}]
                        (seq (wire-mutes on)) (assoc-in p [:boxes id :mute] (wire-mutes on))
                        :else (update-in p [:boxes id] dissoc :mute)))
    ;; [:pin :b3 [node n]]: a `patch @name` reads its line at that point (#117); nil follows its front again
    :pin        (let [[id pos] args]
                  (cond (not (get-in p [:boxes id])) p
                        (and (vector? pos) (= 2 (count pos)) (string? (first pos)) (number? (second pos)))
                        (assoc-in p [:boxes id :pin] (vec pos))
                        :else (update-in p [:boxes id] dissoc :pin)))
    ;; the size of a box drawn with a size of its own (a canvas, a score: issue #40), or nil for its default
    :size       (let [[id w h] args]
                  (cond (not (get-in p [:boxes id])) p
                        (and (number? w) (number? h)) (assoc-in p [:boxes id :size] [w h])
                        :else (update-in p [:boxes id] dissoc :size)))
    :connect    (let [l (vec args)] (if (some #{l} (:lines p)) p (update p :lines conj l)))
    :disconnect (let [l (vec args)] (-> p (update :lines (fn [ls] (vec (remove #{l} ls)))) (unmute-wires #(= % l))))
    :delete     (let [[id] args]
                  (-> p (unanchor id)
                      (update :boxes dissoc id)
                      (unmute-wires (fn [[a _ _ _]] (= a id)))
                      (update :lines (fn [ls] (vec (remove (fn [[a _ b _]] (or (= a id) (= b id))) ls))))
                      (update :projections dissoc id) (drop-empty :projections)))
    ;; [:layer :notes {:z :under :show #{:present}}] · [:layer :notes nil] removes it with its marks and projections
    :layer      (let [[id l] args]
                  (cond (not (keyword? id)) p
                        (nil? l) (-> p (update :layers dissoc id)
                                     (update :marks (fn [ms] (into (sorted-map) (remove (fn [[_ m]] (= id (:layer m))) ms))))
                                     (update :projections (fn [ps] (into (sorted-map) (remove (fn [[_ pr]] (= id (:layer pr))) ps))))
                                     (drop-empty :layers) (drop-empty :marks) (drop-empty :projections))
                        :else (assoc-in p [:layers id] (sane-layer l))))
    ;; [:annot :a1 {:layer :notes :kind :line :pts […]}] (its layer is made if missing) · [:annot :a1 nil] erases it
    ;; (not [:mark …]: that one is a point of the history, a snapshot or a take)
    :annot      (let [[id m] args]
                  (cond (not (keyword? id)) p
                        (nil? m) (-> p (update :marks dissoc id) (drop-empty :marks))
                        :else (if-let [m (sane-mark m)]
                                (-> p (ensure-layer (:layer m)) (update :marks (fnil assoc (sorted-map)) id m))
                                p)))
    ;; [:project :b9 {:layer :viz :rect [x y w h]}] · [:project :b9 nil]
    :project    (let [[id pr] args]
                  (cond (not (get-in p [:boxes id])) (if (nil? pr) (-> p (update :projections dissoc id) (drop-empty :projections)) p)
                        (nil? pr) (-> p (update :projections dissoc id) (drop-empty :projections))
                        :else (if-let [pr (sane-projection pr)]
                                (-> p (ensure-layer (:layer pr)) (update :projections (fnil assoc (sorted-map)) id pr))
                                p)))
    ;; event addressed to the data of a box, interpreted by its component:
    ;; [:in :b2 [:stroke :t1 [[0 440] [1 440]]]] · [:in :b7 [:source "process = …;"]]
    :in         (let [[id ev] args dd (data-model (get-in p [:boxes id]))]
                  (if (and dd (vector? ev))
                    (let [d0 (get-in p [:boxes id :data])
                          d1 ((:step dd) (or d0 (:empty dd)) ev)]
                      (cond-> (assoc-in p [:boxes id :data] d1)
                        ;; the buffer changed after it was kept: its recipe no longer made it
                        (and (get-in p [:boxes id :recipe]) (not= d0 d1)) (assoc-in [:boxes id :recipe :stale] true)))
                    p))
    ;; [:kept :b5 data recipe]: a buffer written from a tree, with the recipe that made it, as one event
    :kept       (let [[id data r] args b (get-in p [:boxes id]) dd (comp/model-of b) r (sane-recipe r)]
                  (if (and dd (map? data) r)
                    (-> p (assoc-in [:boxes id :data] ((:load dd) data))
                        (assoc-in [:boxes id :recipe] (dissoc r :stale)))
                    p))
    ;; [:recipe :b5 r] sets the recipe of a box (as the code of a work writes it); nil removes it
    :recipe     (let [[id r] args]
                  (cond (not (get-in p [:boxes id])) p
                        (sane-recipe r) (assoc-in p [:boxes id :recipe] (sane-recipe r))
                        :else (update-in p [:boxes id] dissoc :recipe)))
    ;; [:data :b5 d]: the whole data of a box (a release, points forgotten: issue #45), nil to empty it
    :data       (let [[id d] args b (get-in p [:boxes id]) dd (comp/model-of b)]
                  (cond (not b) p
                        (and dd (map? d)) (assoc-in p [:boxes id :data] ((:load dd) d))
                        ;; a class not defined yet (a package still loading): its data as it was written
                        (map? d) (assoc-in p [:boxes id :data] d)
                        (nil? d) (update-in p [:boxes id] dissoc :data)
                        :else p))
    ;; [:batch [ev …]]: several changes as one event of the history (a preset recalled: issue #35)
    :batch      (let [[evs] args] (if (sequential? evs) (reduce step p (filter vector? evs)) p))
    :load       (sane-patch (first args))
    :clear      empty-patch
    p))

;; ───── the schema of the events (discussion #382, idea 5) ─────
;; As the attributes of a tree (kairotic.mt/attr-schema), the events of the history are data: what each one is and
;; what it changes — :work, :layout (where a box is, or how it is shown: issue #5) or :mark (a point of the history
;; itself: a keyframe, a merge's mark). A take's summary, (tx-at) and (tx-log) read it here.

(def event-schema
  {:box        {:kind :work   :doc "a box made: [:box id text x y]"}
   :text       {:kind :work   :doc "a box's text: [:text id text]"}
   :move       {:kind :layout :doc "a box moved: [:move id x y]"}
   :present    {:kind :layout :doc "where a box appears in presentation: [:present id x y]"}
   :view       {:kind :layout :doc "the view a box is shown in: [:view id :score]"}
   :size       {:kind :layout :doc "a box's own size: [:size id w h]"}
   :shows      {:kind :layout :doc "the layers a tree box turns from their default: [:shows id [:analysis]] shows the analysis, [:lyrics] hides the lyrics"}
   :lens       {:kind :layout :doc "the lens a tree box shows its tree through: [:lens id :closed], [:lens id [:closed {:upper 1}]]"}
   :pin        {:kind :work   :doc "a `patch @name` pinned to a point of its line: [:pin id [node n]]"}
   :mute       {:kind :work   :doc "muted, as a channel of a mixer: a lab~ @name, [:mute id true], [:mute id nil] sounds again; a wire into a dac~, [:mute [a o b i] true] (#545)"}
   :name       {:kind :work   :doc "the name live code calls a box by: [:name id :osc]"}
   :connect    {:kind :work   :doc "a line between two ports: [:connect a o b i]"}
   :disconnect {:kind :work   :doc "a line taken away: [:disconnect a o b i]"}
   :delete     {:kind :work   :doc "a box deleted: [:delete id]"}
   :layer      {:kind :work   :doc "a layer of marks: [:layer id {…}]"}
   :annot      {:kind :work   :doc "a mark on a layer: [:annot id {…}]"}
   :project    {:kind :work   :doc "a projection of a box's view: [:project id {…}]"}
   :in         {:kind :work   :doc "an event of a box's data, or of a sub-patch: [:in id event]"}
   :kept       {:kind :work   :doc "a buffer written from a tree, with its recipe: [:kept id data recipe]"}
   :recipe     {:kind :work   :doc "a box's recipe: [:recipe id r]"}
   :data       {:kind :work   :doc "the whole data of a box: [:data id d]"}
   :batch      {:kind :work   :doc "several changes as one: [:batch [event …]]"}
   :load       {:kind :work   :doc "the whole patch: [:load patch]"}
   :clear      {:kind :work   :doc "the patch emptied: [:clear]"}
   :mark       {:kind :mark   :doc "a keyframe: a snapshot, or a take kept from Perform: [:mark {:kind :label}]"}
   :merge-from {:kind :mark   :doc "where a merge brought a branch from: [:merge-from node n]"}})

(defn ev-op-kind "What an event of op changes, by the schema (:work if it says nothing)." [op] (get-in event-schema [op :kind] :work))

;; ───────────────────────── EDN ⇄ JSON encoding ─────────────────────────
;; db stores JSON; keywords, names (symbols) and maps are tagged so they come back as EDN without evaluating anything.

(defn enc [x]
  (cond (keyword? x) {"k" (if (namespace x) (str (namespace x) "/" (name x)) (name x))}
        ;; a name (a msg sends inc, e4, 6/5 as names): its whole text, tagged like a keyword
        (symbol? x) {"y" (str x)}
        (map? x) {"m" (mapv (fn [[k v]] [(enc k) (enc v)]) x)}
        ;; a set (the views a layer is shown in) travels as a list: whoever reads it makes it a set again
        (or (sequential? x) (set? x)) (mapv enc x)
        :else x))

(defn dec* [x]
  (cond (map? x) (cond (contains? x "k") (keyword (str (get x "k")))
                       (contains? x "y") (symbol (str (get x "y")))
                       (contains? x "m") (into {} (for [kv (get x "m") :when (and (sequential? kv) (= 2 (count kv)))]
                                                    [(dec* (first kv)) (dec* (second kv))]))
                       :else nil)
        (sequential? x) (mapv dec* x)
        :else x))

;; ───────────────────────── history: a tree of segments ─────────────────────────
;; node = segment of consecutive events by one person: {:id :parent :at :author :t :events}
;; position = [node-id n] = after the first n events of that node.
;;
;; A work is a project of lines (discussion #117, phase 1): independent histories, each a whole tree of its
;; own, shown as tabs above the patch. Their segments live in the same collection as always, each with the
;; line it belongs to (:line, nil for the main line), so a work without lines is what it always was. :nodes
;; holds the segments of the line on screen, and everything that reads the history reads only that line;
;; :other holds the segments of the other lines, by line id, until their tab is chosen.

(def max-events 64)

(defonce hist (atom {:nodes {} :other {} :loaded false :mode :connecting :writable false}))

;; the lines of the open work: their names (in <work>/lines, one document per line), which one is on screen,
;; and where each one was left (its tab remembers its point of the history)
;;   {:active "main" :index {"main" {:name "main" :created 0} "Xk3…" {:name "sketch" :created … :archived false}}
;;    :pos {"Xk3…" [node n]}}
(def main-line "main")
(defonce line-state (atom {:active main-line :index {} :pos {}}))
(defn active-line [] (:active @line-state))
(defn on-main-line? [] (= main-line (active-line)))
(defonce world (atom {:pos nil :auto true :prev-pos nil :jumped-at 0}))
(defonce me (atom {:id nil}))
(defonce peers (atom []))
(defonce profiles (atom {}))
(defonce scratch (atom nil))
(defonce cache (atom {}))
(defonce dbref (atom nil))
(defonce roomref (atom nil))
(defonce userref (atom nil))
(defonce settings (atom {:simul-ms 1500}))

;; ───── the work's time (discussion #382, idea 8, phase 1) ─────
;; When things are made — each transaction, each segment (the front is its newest), each change of a jam — is read
;; from one clock for the whole room when there is one: the relay's, as this page reads it (talk.cljs asks it for
;; its time on /signal and keeps this page's offset). 20-talk.cljs gives it here once the page is in a room;
;; elsewhere (a local or solo work, a room without a relay, claude.ai) it is this machine's clock, as before.

(defonce clock-source (atom nil))   ; nil, or a fn of no arguments: the shared time in ms, or nil before it is known

(defn work-now
  "The time things are made at (ms): the room's shared time when there is one, this machine's otherwise."
  []
  (js/Math.round (or (when-let [f @clock-source] (try (f) (catch :default _ nil))) (js/Date.now))))

;; a session = a tab; it survives reloads of that tab
(def session-id
  (or (try (.getItem js/sessionStorage "kairotic-session") (catch :default _ nil))
      (let [s (str "s" (.toString (js/Math.floor (* (js/Math.random) 2176782336)) 36))]
        (try (.setItem js/sessionStorage "kairotic-session" s) (catch :default _ nil))
        s)))

(defn my-author [] (or (:id @me) "local"))
(defn node [nid] (get-in @hist [:nodes nid]))
(defn node-session [n] (or (:session n) (:author n)))

(defn norm
  "A position at the start of a child node is the same as its branching point."
  [pos]
  (loop [[nid idx :as pos] pos guard 0]
    (let [n (node nid)]
      (cond (or (nil? pos) (nil? n) (> guard 512)) pos
            (and (zero? idx) (:parent n) (node (:parent n))) (recur [(:parent n) (:at n)] (inc guard))
            :else [nid (max 0 (min idx (count (:events n))))]))))

(defn patch-at
  ([pos] (patch-at pos 0))
  ([pos depth]
   (if (or (nil? pos) (> depth 512))
     empty-patch
     (or (get @cache pos)
         (let [[nid idx] pos n (node nid)]
           (if (nil? n)
             empty-patch
             (let [base (if (and (:parent n) (node (:parent n))) (patch-at [(:parent n) (:at n)] (inc depth)) empty-patch)
                   p (reduce step base (take idx (:events n)))]
               (swap! cache assoc pos p)
               p)))))))

;; ───── where the commands act: the work, or a sub-patch inside it ─────
;; view-path is the sub-patch on screen ([] = the work, [:b5] = inside :b5 …); (inside :b5 …) adds to it
;; while its body runs. Commands read (current) and their events are wrapped as [:in :b5 event].

;; ───── Perform (issue #5): a time of its own to rehearse, try and improvise with the work ─────
;; In Perform the changes do not go to the history: they make a take that starts from a point of it
;; (:origin), and the patch on screen (and in the engine) is that take. Leaving it (compose) keeps the
;; take as a new point or discards it. In a shared room, the takes of those who perform from the same
;; point are one jam: everyone's changes, in time order. 13-perform.cljs has the rest.
;; {:from pos  :origin pos  :base patch  :patch patch  :own [{:t :s :ev :tx (where from, if said)}]  :others {session [{:t :s :ev}]}
;;  :redo [entry]  :cut t  :jam id-or-nil}

(declare jam-push!)

(declare tx-now sane-tx)
(defonce perf (atom nil))

(defn perf-events
  "The changes of the take after its last snapshot (:cut), from everyone in the jam, in time order."
  [{:keys [own others cut]}]
  (sort-by (juxt :t :s) (filter (fn [e] (> (:t e) (or cut 0))) (concat own (apply concat (vals others))))))

(defn perf-recompute [st] (assoc st :patch (reduce step (:base st) (map :ev (perf-events st)))))

(defn perform-event!
  "A change made in Perform: it goes to the take (and to the jam), not to the history."
  [ev]
  (swap! perf (fn [st] (-> st (update :own conj (let [tx (sane-tx @tx-now)] (cond-> {:t (work-now) :s session-id :ev ev} tx (assoc :tx tx)))) (assoc :redo []) (update :patch step ev))))
  (jam-push!))

;; ───── the ghost (#650): what a box would be, seen and heard before it is written ─────
;; While a number is dragged (in a box, its inspector, the Live view or the code window), or while an engine shows
;; what it would give, the change is only a ghost: the patch drawn and played has it, the history does not. It is
;; written as one event when it is kept (letting go of the drag, (keep! :bN), the message :keep), or forgotten
;; ((discard! :bN)). Commands in 01-commands.cljs: preview!, keep!, discard!, preview.
(defonce ghost (atom nil))   ; {:path [ids of the sub-patch] :boxes {box {:text "osc~ 230" :source "(fn …)" :data … :why "…"}}}
                             ; a new box (#172): {:new true :text :x :y :wire [from outlet inlet] :group … :tail-of id}
(defonce preview-cache (atom [nil nil nil]))

(defn drop-ghost!
  "Forgets the ghost of box id of the sub-patch path, quietly: the box was written, made or taken away, so what it
   would have been no longer stands."
  [path id]
  (swap! ghost (fn [g] (if (and (= path (:path g)) (get-in g [:boxes id]))
                         (let [left (dissoc (:boxes g) id)] (when (seq left) (assoc g :boxes left)))
                         g))))

(defn with-preview
  "Patch p with the ghost, if any (the same object while neither changes): the text, the source or the data each
   box would have."
  [p]
  (if-let [{:keys [path boxes]} @ghost]
    (let [[a b v] @preview-cache]
      (if (and (identical? a p) (identical? b @ghost))
        v
        (let [at (vec (mapcat (fn [i] [:boxes i :data]) path))
              ;; a tail after its futurible: the box it is wired from comes first
              ordered (sort-by (fn [[_ g]] (if (:tail-of g) 1 0)) boxes)
              v (reduce (fn [q [id g]]
                          (let [ks (into at [:boxes id])]
                            (cond
                              ;; a box that is not there yet (a futurible, #172): it and its wire, as they would be
                              (and (:new g) (not (get-in q ks)) (get-in q (into at [:boxes (first (:wire g))])))
                              (let [[a o i] (:wire g)]
                                (-> q (assoc-in ks {:text (:text g) :x (:x g) :y (:y g) :ghost-new true})
                                    (update-in (conj at :lines) (fnil conj []) [a o id i])))
                              (get-in q ks)
                              (update-in q ks (fn [b] (cond-> b
                                                        (contains? g :text) (assoc :text (:text g))
                                                        (contains? g :data) (assoc :data (:data g))
                                                        (contains? g :source) (assoc-in [:data :source] (:source g)))))
                              :else q)))
                        p ordered)]
          (reset! preview-cache [p @ghost v])
          v)))
    p))

(defn work-patch [] (with-preview (or (:patch @perf) (patch-at (:pos @world)))))

(defonce unghosted-cache (atom [nil nil]))

(defn without-new-ghosts
  "Patch p without the boxes a ghost would add (futuribles, #172) and their wires, inside sub-patches too: they are
   seen, not played, until one is kept. The same object when there are none."
  [p]
  (let [[k v] @unghosted-cache]
    (if (identical? k p)
      v
      (let [strip (fn strip [q]
                    (if-not (map? q)
                      q
                      (let [gone (set (keep (fn [[id b]] (when (:ghost-new b) id)) (:boxes q)))
                            q (if (seq gone)
                                (-> q (update :boxes (fn [bx] (into (empty bx) (remove (fn [[id _]] (gone id)) bx))))
                                    (update :lines (fn [ls] (vec (remove (fn [[a _ b _]] (or (gone a) (gone b))) ls)))))
                                q)]
                        (update q :boxes (fn [bx] (into (empty bx) (map (fn [[id b]] [id (if (map? (:data b)) (if (:boxes (:data b)) (update b :data strip) b) b)]) bx)))))))
            v (if (some-> @ghost :boxes vals (->> (some :new))) (strip p) p)]
        (reset! unghosted-cache [p v])
        v))))

;; ───── the line that plays (discussion #117, decision 6) ─────
;; The engine plays main (▶), or a line main does not use on its own (the ▶ on its tab, #650); the tab on screen is only what you see and edit, so
;; changing tabs does not stop it. While another line plays, the one on screen still runs its messages
;; (they travel without ▶), as a part of the engine's patch apart from the line that plays: its boxes are
;; known by the prefix @<its line> (:@l3x.b1), so ids of two lines never meet. Its audio boxes stay out:
;; only the line that plays sounds.
;; With the engine stopped it is the same: messages travel without ▶, so the engine still holds the patch of a
;; line (the last that played, main at first), and entering a line it uses shows it where it is used, with what
;; its boxes hold.

(defn playing-line [] (when (eng/running?) (:playing @line-state)))

(defn engine-line "The line whose patch the engine holds, playing or stopped." [] (or (:playing @line-state) main-line))

(defn playing-elsewhere?
  "Does the engine hold (and, running, play) a line other than the one on screen?"
  [] (not= (engine-line) (active-line)))

(defn view-prefix
  "Where the engine knows the line on screen while another plays: inside the line that plays, where it uses
   it (its first instance: what the tab shows), or, if it does not, under @<its line> (#117)."
  []
  (if (playing-elsewhere?)
    (or (first (view-instances)) [(keyword (str "@" (active-line)))])
    []))

(defn nodes-patch
  "The patch at pos of a line whose segments are nodes (a line not on screen)."
  [nodes pos]
  (let [evs (loop [[nid idx] pos acc () guard 0]
              (let [n (get nodes nid)]
                (if (or (nil? n) (> guard 512))
                  acc
                  (let [acc (cons (take idx (:events n)) acc)]
                    (if (and (:parent n) (get nodes (:parent n)))
                      (recur [(:parent n) (:at n)] acc (inc guard))
                      acc)))))]
    (reduce step empty-patch (apply concat evs))))

(defonce off-screen-cache (atom [nil nil nil]))

(defn off-screen-patch
  "The patch of line lid, not on screen: where its tab was left (or its newest point)."
  [lid]
  (let [nodes (get-in @hist [:other lid] {})
        saved (get-in @line-state [:pos lid])
        pos (if (and saved (get nodes (first saved)))
              saved
              (when (seq nodes)
                (let [n (apply max-key (fn [n] (or (:t n) 0)) (vals nodes))] [(:id n) (count (:events n))])))
        [k1 k2 v] @off-screen-cache]
    (if (and (identical? k1 nodes) (= k2 pos))
      v
      (let [p (if pos (nodes-patch nodes pos) empty-patch)] (reset! off-screen-cache [nodes pos p]) p))))

(defn silent
  "Patch p without its audio boxes (nor the lines to and from them)."
  [p]
  (let [audio (set (keep (fn [[id b]] (when (:audio (comp/lookup (box-class (:text b)))) id)) (:boxes p)))]
    (if (empty? audio)
      p
      (-> p (update :boxes (fn [bx] (into (sorted-map) (remove (fn [[id _]] (audio id)) bx))))
          (update :lines (fn [ls] (vec (remove (fn [[a _ b _]] (or (audio a) (audio b))) ls))))))))

(defonce engine-patch-cache (atom [nil nil nil nil nil]))

(defn engine-patch
  "The patch the engine runs: the work on screen, or, while another line plays, that line — with the one on
   screen beside it (under its prefix, and silent while the engine runs) when it does not use it already. The same object while neither
   changes (the engine flattens it again only when it is another)."
  []
  (if (and (playing-elsewhere?) (empty? (view-instances)))
    (let [off (off-screen-patch (engine-line)) here (work-patch) k (first (view-prefix))
          on? (eng/running?)
          [a b c d v] @engine-patch-cache]
      (if (and (identical? a off) (identical? b here) (= c k) (= d on?))
        v
        (let [v (assoc-in off [:boxes k] {:text "patch" :x 0 :y 0 :data (if on? (silent here) here)})]
          (reset! engine-patch-cache [off here k on? v])
          v)))
    (if (playing-elsewhere?) (off-screen-patch (engine-line)) (without-new-ghosts (work-patch)))))

(declare played!)

(defn inject-local!
  "A message played here (a gesture, the REPL) into box f of the engine. In a jam it is also played to the
   others (issue #11): messages are not events of the take, so they travel apart (13-perform.cljs)."
  [f inlet v]
  ;; from the tab of a line used more than once by the line that plays: to every instance of it (#117)
  (let [ins (view-instances)
        pre (when (next ins) (str (str/join "." (map name (first ins))) "."))
        n (name f)]
    (if (and pre (str/starts-with? n pre))
      (doseq [path ins]
        (eng/inject! engine-patch (keyword (str (str/join "." (map name path)) "." (subs n (count pre)))) inlet v true))
      (eng/inject! engine-patch f inlet v true)))
  (played! f inlet v))
(defn root-patch [] (or @scratch (work-patch)))

(defonce view-path (atom []))
(def ^:dynamic *inside* [])

(defn cmd-path [] (if @scratch *inside* (into @view-path *inside*)))

(defn line-ref? "A `patch @name` box: a line used as a sub-patch (#117)." [b] (boolean (and b (eng/line-ref b))))

;; an embedded patch keeps its inside in the box; a `patch @name` reads a line, and is not entered
(defn embedded? [b] (and b (= "patch" (box-class (:text b))) (not (line-ref? b))))

;; a component box defines a class: it has no inlets nor outlets, so it is not drawn in the patch but kept
;; in the Components tab (issue #8). It is still a box of the work: its history, its code and links.
(defn definition? [b] (and b (= "component" (box-class (:text b)))))

(defn without-definitions [boxes] (into (or (empty boxes) (sorted-map)) (remove (fn [[_ b]] (definition? b)) boxes)))

(defn valid-prefix
  "The longest part of `path` that still leads through embedded patches of p."
  [p path]
  (loop [q p acc [] ids (seq path)]
    (if-let [id (first ids)]
      (let [b (get-in q [:boxes id])]
        (if (embedded? b) (recur (or (:data b) empty-patch) (conj acc id) (next ids)) acc))
      acc)))

(defn patch-in [p path]
  (reduce (fn [q id] (or (get-in q [:boxes id :data]) empty-patch)) p (valid-prefix p path)))

(defn current []
  (let [r (root-patch)]
    (when-not @scratch
      (let [ok (valid-prefix r @view-path)]
        (when (< (count ok) (count @view-path)) (reset! view-path ok))))
    (patch-in r (cmd-path))))

(defn wrap-in [path ev] (reduce (fn [e id] [:in id e]) ev (reverse path)))

(defn engine-path
  "Where the engine knows the sub-patch on screen: its path, after the prefix of its line while another plays."
  [] (into (view-prefix) (cmd-path)))

(defn rid
  "The id of a box of the view on screen given by its id (:b7) or by its live-code name (:osc, discussion #407)."
  [k]
  (let [bs (:boxes (current))]
    (if (or (not (keyword? k)) (contains? bs k))
      k
      (or (some (fn [[id b]] (when (= k (:name b)) id)) bs) k))))

(defn fid
  "The id the engine knows a box of the current view by (or by its name)."
  [id] (eng/flat-id (engine-path) (rid id)))

;; ───── which box is drawn over which (issue #166) ─────
;; Boxes are drawn in the order of the number of their ids (not as text, which put :b10–:b19 under :b2): a
;; patch is drawn in the order its boxes were made, the newest on top. A box dragged here comes to the front,
;; so that what is being moved is never hidden. That order is only for this tab, as the selection is: it is
;; not part of the work, not in the history and not in its code.

(defonce dragged-front (atom []))   ; engine ids of the boxes dragged here, the last one on top

(defn id-z [id] (let [m (re-matches #"b(\d+)" (name id))] (if m (js/parseInt (second m) 10) 0)))

(defn to-front!
  "Brings boxes of the current view to the front, in this tab only, keeping their order among themselves."
  [ids]
  (let [fs (map fid (sort-by id-z ids)) fs (sort-by (fn [f] (.indexOf (to-array @dragged-front) f)) fs)]
    (swap! dragged-front (fn [v] (vec (take-last 400 (concat (remove (set fs) v) fs)))))))

(defn by-z
  "The [id box] pairs of a map of boxes of the current view, from the bottom to the top: the ones dragged in
   this tab on top, in the order they were dragged; the others in the order of the number of their ids."
  [boxes]
  (let [rank (into {} (map-indexed (fn [i f] [f i]) @dragged-front))]
    (sort-by (fn [[id _]] [(get rank (fid id) -1) (id-z id) (name id)]) boxes)))

(defn target
  "Where a message to inlet i of box id goes in the engine: a sub-patch receives it in its i-th inlet box."
  [id inlet]
  (let [id (rid id) b (get-in (current) [:boxes id])]
    (if (and b (comp/subpatch? b))
      (let [inner (eng/inner-patch b) x (get (:inlets (comp/patch-ports inner)) inlet)]
        (if x [(eng/flat-id (conj (engine-path) id) x) 0] (throw (js/Error. (str id " has no inlet " inlet)))))
      [(fid id) inlet])))

(defn local-id
  "From an engine id back to an id of the current view (nil if it lives elsewhere)."
  [fid*]
  (let [path (engine-path) n (name fid*)]
    (if (empty? path)
      (when-not (str/includes? n ".") fid*)
      (let [pre (str (str/join "." (map name path)) ".") rest-n (subs n (min (count n) (count pre)))]
        (when (and (str/starts-with? n pre) (not (str/includes? rest-n "."))) (keyword rest-n))))))

(defn start-of
  "Depth (number of events from the root) at which a node starts."
  ([nid] (start-of nid 0))
  ([nid depth]
   (let [n (node nid)]
     (if (and n (:parent n) (node (:parent n)) (< depth 512))
       (+ (start-of (:parent n) (inc depth)) (:at n))
       0))))

(defn depth-of [[nid idx]] (+ (start-of nid) idx))

(defn tip-of [nid] [nid (count (:events (node nid)))])

(defn newest-tip []
  (let [ns (vals (:nodes @hist))]
    (when (seq ns) (tip-of (:id (apply max-key (fn [n] (or (:t n) 0)) ns))))))

;; ───────────────────────── storage ─────────────────────────

(defonce queues (atom {}))

(defonce recent-errors (atom []))   ; the last errors the REPL showed (for the Feedback tab)

(defn print-line
  "How the REPL writes what a print box received: its label (or print), then the value — a string as it is
   (what format and str make), anything else as EDN."
  [v label]
  (str (if (seq label) label "print") ": " (if (string? v) v (pr-str v))))

(defn repl-print! [cls html]
  (when (= cls "err")
    (let [d (js/document.createElement "div")]
      (set! (.-innerHTML d) html)
      (swap! recent-errors (fn [es] (vec (take-last 10 (conj es (.-textContent d))))))))
  (let [out (js/document.getElementById "repl-out") d (js/document.createElement "div")]
    (set! (.-className d) cls)
    (set! (.-innerHTML d) html)
    (.appendChild out d)
    (set! (.-scrollTop out) (.-scrollHeight out))))

(defn esc [s] (-> (str s) (str/replace "&" "&amp;") (str/replace "<" "&lt;") (str/replace ">" "&gt;") (str/replace "\"" "&quot;")))


;; ───────────────────────── transactions (discussion #382, idea 4) ─────────────────────────
;; As in Datomic, a transaction is a thing of its own, with what made it. Each event of a segment has its
;; transaction beside it, in :meta, a vector parallel to :events:
;;   {:t     when it was made (ms)
;;    :via   where it came from: :gesture (the patch) · :repl · :code (the Code tab, a code window) · :claude (the
;;           Claude tab) · :agent · :merge ·
;;           :take (kept from Perform) · :with (tried first with `with`, then transacted) · …
;;    :box   the box that made it (an agent box)
;;    :why   its request, for what Claude or an agent built; what a ghost said of itself, for a ghost kept (#650)
;;    :proposed-by  who proposed the ghost that was kept: :futures, or the box whose tree it was (:b4); the gesture
;;           that kept it is still its :via. A number dragged is a ghost too, but nobody proposed it: none
;;    :made-via     for a :take, where the change came from when it was made in Perform}
;; Who made it is the segment's (:author, :session). What a change is (layout, or the work: issue #5) is
;; not kept: it is read from the event itself (tx-at). Segments written before #382 have no :meta, and their
;; events have none (nil).
;; Whatever makes events says where they come from, while it makes them: (with-tx {:via :claude} f) calls f
;; with that said. (An atom set and restored rather than a dynamic var: it must reach code evaluated through
;; scittle, and calls made from callbacks set it again.)

(defonce tx-now (atom nil))

(defn with-tx
  "Calls f with the events it makes coming from tx ({:via :agent :box :b3 :why \"…\"}); what was said
   before is said again afterwards."
  [tx f]
  (let [prev @tx-now]
    (reset! tx-now tx)
    (try (f) (finally (reset! tx-now prev)))))

(defn sane-tx
  "A transaction as it may arrive (from the shared history, from a file): only what it can say, or nil."
  [m]
  (when (map? m)
    (let [why (:why m)]
      (not-empty
       (cond-> {}
         (and (number? (:t m)) (js/isFinite (:t m))) (assoc :t (:t m))
         (keyword? (:via m)) (assoc :via (:via m))
         (keyword? (:box m)) (assoc :box (:box m))
         (keyword? (:proposed-by m)) (assoc :proposed-by (:proposed-by m))
         (keyword? (:made-via m)) (assoc :made-via (:made-via m))
         (and (string? why) (seq why)) (assoc :why (subs why 0 (min 300 (count why)))))))))

(defn tx-meta
  "The transaction of an event made now: when, and where from (as with-tx says)."
  []
  (merge (sane-tx @tx-now) {:t (work-now)}))

(defn sane-metas
  "The transactions of n events (nil for an event without one), or nil if there are none."
  [ms n]
  (when (sequential? ms)
    (let [v (vec (take n (concat (map sane-tx ms) (repeat nil))))]
      (when (some some? v) v))))

(defn sane-excised
  "The record a segment keeps of what was excised from it (#382): [{:t :author :points} …], or nil."
  [xs]
  (when (sequential? xs)
    (not-empty (vec (for [x xs :when (and (map? x) (number? (:t x)))]
                      (cond-> {:t (:t x) :author (str (:author x))} (number? (:points x)) (assoc :points (:points x))))))))

(defn metas-of
  "The transactions of segment n, one per event (nil where there is none)."
  [n]
  (vec (take (count (:events n)) (concat (:meta n) (repeat nil)))))

(defn db-failed! [e]
  (let [code (or (.-code e) "error")]
    (when (#{"invalid_argument" "revoked" "not_granted"} code)
      (swap! hist assoc :writable false :mode :readonly))
    (repl-print! "err" (esc (str "Could not save to the shared history (" code "). Your gestures stay in this tab.")))))

(defn enqueue! [k f]
  (let [prev (get @queues k (js/Promise.resolve nil))
        p (-> prev (.then (fn [_] (f))) (.catch db-failed!))]
    (swap! queues assoc k p)))

(def db-schema "The shape of the works and of their history segments (the reset, discussion #382)." 2)

(defn node->js [n]
  (clj->js (cond-> {:parent (:parent n) :at (:at n) :author (:author n) :session (:session n) :t (:t n)
                    :merge (:merge n) :events (mapv enc (:events n)) :schema db-schema}
             (:meta n) (assoc :meta (mapv enc (:meta n)))
             (seq (:excised n)) (assoc :excised (mapv enc (:excised n)))
             (:line n) (assoc :line (:line n)))))

;; ───────────────────────── works: shared rooms and solo work ─────────────────────────
;; room:  rooms/<id>                      (metadata)  ·  rooms/<id>/history/<segment>
;; solo:  data/users/<uid>/<id>          (private)   ·  data/users/<uid>/<id>/history/<segment>

(defonce work (atom {:kind nil :id nil :name nil}))

;; ───────────────────────── safe mode: a page that froze ─────────────────────────
;; Code of a work (a component, a script, a package's kernel) can keep the page's only thread busy, and then nothing
;; answers. A page frozen cannot say so; the next one can. Each gesture, opening a work, ▶ and an agent's content
;; arriving open a window of a few seconds, written in this tab's session storage (what, in which work, when — a reload keeps it, another tab has its own) and erased
;; when the window closes — or when the page is closed or reloaded normally. A page that froze inside one never erases
;; it: the next page finds it and starts in safe mode — the engine held, no code of the work or of the packages run —
;; so the work can be opened, the cause found and taken away (an agent's offer chosen again, a box deleted). Reloading
;; leaves it. (safe-mode!) enters it by hand.

(def risky-key "kairotic-risky")
(def risky-ms 4000)
(defonce safe-mode (atom nil))   ; nil, or {:what :work :t}: what the page was doing when it froze

(defn risky!
  "A few seconds in which this page may freeze, and if it does, what it was doing (for the next page)."
  [what]
  (try
    (let [v (js/JSON.stringify #js {:what (str what) :work (str (or (:name @work) "")) :t (js/Date.now)})]
      (.setItem js/sessionStorage risky-key v)
      (js/setTimeout (fn [] (try (when (= v (.getItem js/sessionStorage risky-key)) (.removeItem js/sessionStorage risky-key))
                                 (catch :default _ nil)))
                     risky-ms))
    (catch :default _ nil))
  nil)

(defn froze-last-time
  "What the last page was doing when it froze ({:what :work :t}, within the last half hour), or nil; and forgets it."
  []
  (try
    (let [raw (.getItem js/sessionStorage risky-key)]
      (.removeItem js/sessionStorage risky-key)
      (when raw
        (let [o (js->clj (js/JSON.parse raw) :keywordize-keys true)]
          (when (< (- (js/Date.now) (:t o 0)) (* 30 60 1000)) o))))
    (catch :default _ nil)))

(defn safe-banner!
  "The notice of safe mode, on top of the page, with a button to leave it (reload)."
  []
  (try
    (when-not (.getElementById js/document "safe-banner")
      (let [el (.createElement js/document "div")
            {:keys [what work]} @safe-mode]
        (set! (.-id el) "safe-banner")
        (.setAttribute el "role" "alert")
        (set! (.. el -style -cssText)
              (str "position:fixed;top:0;left:0;right:0;z-index:99999;padding:8px 14px;font:13px/1.4 ui-sans-serif,system-ui,sans-serif;"
                   "background:#fff4d6;color:#4a3800;border-bottom:1px solid #e2c26a;display:flex;gap:12px;align-items:center"))
        (set! (.-innerHTML el)
              (str "<span><b>Safe mode</b>: " (if (seq (str what))
                                                (str "the page froze last time" (when (seq (str work)) (str " in «" (esc work) "»"))
                                                     ", while: <code>" (esc (ai/cut what 140)) "</code>. ")
                                                "")
                   "Nothing plays and no code of the work runs, so you can open it and take away what froze it "
                   "(choose another offer of an agent, delete a box). </span>"
                   "<button class=\"act\" id=\"safe-leave\" style=\"margin-left:auto\">Leave safe mode</button>"))
        (.appendChild (.-body js/document) el)
        (.addEventListener (.getElementById js/document "safe-leave") "click" (fn [_] (.reload js/location)))))
    (catch :default _ nil)))

(defn safe-mode!
  "Safe mode: the engine held and no code of the work or of the packages run (a page that froze last time starts
   in it). (safe-mode!) enters it by hand; reloading the page leaves it."
  ([] (safe-mode! {:what "" :work (:name @work) :t (js/Date.now)}))
  ([info]
   (reset! safe-mode info)
   (eng/stop!)
   (reset! eng/held true)
   (reset! cbox/held true)
   (safe-banner!)
   :safe))

;; a page closed or reloaded normally did not freeze
(try (.addEventListener js/window "pagehide" (fn [_] (try (.removeItem js/sessionStorage risky-key) (catch :default _ nil))))
     (catch :default _ nil))

(defn uid [] (:id @me))

(defn base-of [kind id]
  (case kind
    :room (str "rooms/" id)
    :solo (when (uid) (str "data/users/" (uid) "/" id))
    ;; a work of the archive (the base before the reset): its id is its whole path there
    :archive (str id)
    nil))

;; ───────────────────────── the database, version 2 (the reset, discussion #382) ─────────────────────────
;; The works written before the reset (the base of 0.1–0.3) stay where they were, read only: the session
;; manager lists them under Archive, where each can be opened (to look at it or download it as a .kairotic)
;; or brought into this base. The page writes and reads its works at paths of their own, the same in GUN
;; and inside claude.ai:
;;   rooms/<id>             → rooms-v2/<id>
;;   data/users/<uid>/<id>  → data/users/<uid>/v2/works/<id>     (what is yours stays private under data/users/<uid>/)
;; Everything else (library/) is the same in both. Each work and each segment of its history now carries
;; :schema, so that the next change of shape can be read or migrated without another reset.

(defonce archive-db (atom nil))   ; the database as it was before the reset: only read

(defn v2-path
  "Where path p of the page lives in the database of version 2."
  [p]
  (let [p (str p)]
    (if-let [[_ more] (re-matches #"rooms(/.*)?" p)]
      (str "rooms-v2" more)
      (if-let [[_ u more] (re-matches #"data/users/([^/]+)(/.*)?" p)]
        (str "data/users/" u "/v2/works" more)
        p))))

(defn versioned-db
  "The database db seen at the paths of version 2 (v2-path): the same collection and doc."
  [db]
  #js {:collection (fn [p] (.collection db (v2-path p)))
       :doc (fn [p] (.doc db (v2-path p)))})

(defn work-db
  "The database the open work is read from: the archive for a work of the archive, else this base."
  []
  (if (= :archive (:kind @work)) @archive-db @dbref))

(defn work-base [] (base-of (:kind @work) (:id @work)))
(defn hist-path [] (when-let [b (work-base)] (str b "/history")))
;; what belongs to one line besides its segments (its jams): the work's own place for the main line
(defn line-base [] (when-let [b (work-base)] (if (on-main-line?) b (str b "/lines/" (active-line)))))

(defn persist? []
  (and @dbref (:writable @hist) (#{:room :solo} (:kind @work)) (hist-path)))

(defn new-id []
  (if (persist?)
    (.-id (.doc (.collection @dbref (hist-path))))
    (str "local-" (.toString (js/Math.floor (* (js/Math.random) 2176782336)) 36) (.toString (js/Date.now) 36))))

(defn new-node!
  "A new segment with events evs, from point [parent at]; metas are their transactions (by default, each one
   made now, as with-tx says)."
  ([parent at evs merge] (new-node! parent at evs merge nil))
  ([parent at evs merge metas]
  (let [id (new-id)
        evs (vec evs)
        n (cond-> {:id id :parent parent :at at :author (my-author) :session session-id :t (work-now)
                   :merge merge :events evs :meta (or (sane-metas metas (count evs)) (vec (repeat (count evs) (tx-meta))))}
            (not (on-main-line?)) (assoc :line (active-line)))]
    (swap! hist assoc-in [:nodes id] n)
    (when (and (persist?) (not (str/starts-with? id "local-")))
      (let [path (str (hist-path) "/" id) body (node->js n)]
        (enqueue! path (fn [] (.set (.doc @dbref path) body)))))
    id)))

(defn append-event! [nid ev]
  (swap! hist update-in [:nodes nid] (fn [n] (-> n (assoc :meta (conj (metas-of n) (tx-meta))) (update :events conj ev) (assoc :t (work-now)))))
  (when (and (persist?) (not (str/starts-with? nid "local-")))
    (let [n (node nid)
          path (str (hist-path) "/" nid)
          body (clj->js {:events (mapv enc (:events n)) :meta (mapv enc (:meta n)) :t (:t n)})]
      (enqueue! path (fn [] (.update (.doc @dbref path) body))))))

(defn own-open-tip? [[nid idx]]
  (let [n (node nid)]
    (and n (= (node-session n) session-id) (= idx (count (:events n))) (< idx max-events))))

(defn commit!
  "Adds an event where you are. If you have just moved forward over someone else's event less than the
   simultaneity interval ago, your event is considered parallel and starts from where you were (a branch)."
  [ev]
  (let [{:keys [pos prev-pos jumped-at]} @world
        parallel? (and prev-pos (< (- (js/Date.now) jumped-at) (:simul-ms @settings)))
        base (if parallel? prev-pos pos)]
    (if (and base (own-open-tip? base))
      (do (append-event! (first base) ev)
          (swap! world assoc :pos [(first base) (inc (second base))] :auto true :prev-pos nil))
      (let [id (new-node! (first base) (if base (second base) 0) [ev] nil)]
        (swap! world assoc :pos [id 1] :auto true :prev-pos nil)))))

;; ───────────────────────── paths, front and merge ─────────────────────────

(defn segments
  "Path from the root to a position, as [[segment n] ...]."
  [pos]
  (loop [[nid idx :as p] pos acc () guard 0]
    (let [n (node nid)]
      (if (and n (:parent n) (node (:parent n)) (< guard 512))
        (recur [(:parent n) (:at n)] (cons p acc) (inc guard))
        (vec (cons p acc))))))

(defn reaches?
  "Is `tip` reached by moving forward from `pos`?"
  [pos tip]
  (let [[pn pi] pos]
    (boolean (some (fn [[sn si]] (and (= sn pn) (>= si pi))) (segments tip)))))

(defn front-from
  "The newest tip reached by moving forward from pos."
  [pos]
  (let [cands (filter (fn [t] (reaches? pos t)) (map (fn [n] (tip-of (:id n))) (vals (:nodes @hist))))]
    (when (seq cands) (apply max-key (fn [[nid _]] (or (:t (node nid)) 0)) cands))))

(defn seg-events [[nid n] from]
  (let [evs (vec (take n (:events (node nid))))]
    (subvec evs (min from (count evs)))))

(defn diverge
  "Common point of two paths and the events each one adds from there."
  [ts ss]
  (loop [i 0]
    (let [t (nth ts i nil) s (nth ss i nil)]
      (when (and t s (= (first t) (first s)))
        (let [nt (nth ts (inc i) nil) nx (nth ss (inc i) nil)]
          (if (and (= (second t) (second s)) nt nx (= (first nt) (first nx)))
            (recur (inc i))
            (let [k (min (second t) (second s))
                  extra (fn [segs] (vec (concat (seg-events (nth segs i) k) (mapcat (fn [g] (seg-events g 0)) (drop (inc i) segs)))))]
              {:base [(first t) k] :t-extra (extra ts) :s-extra (extra ss)})))))))

(defn unbatch
  "The events of a history with the changes of every [:batch …] in its place."
  [evs]
  (mapcat (fn [e] (if (and (vector? e) (= :batch (first e)) (sequential? (second e))) (unbatch (second e)) [e])) evs))

(defn summarize [evs]
  (reduce (fn [acc [op & args]]
            (case op
              (:box :text :move :size) (update acc :mod conj (first args))
              ;; each mark, layer and projection is its own unit; a mark refers to the boxes it is anchored to
              :annot (-> acc (update :mod conj [:annot (first args)])
                        (update :ref into (let [m (second args)] (filter (fn [a] (and (keyword? a) (not= a :patch)))
                                                                         (map first (concat (:pts m) (when (:at m) [(:at m)])))))))
              :layer (update acc :mod conj [:layer (first args)])
              :project (-> acc (update :mod conj [:project (first args)]) (update :ref conj (first args)))
              :delete (-> acc (update :mod conj (first args)) (update :del conj (first args)))
              (:connect :disconnect) (update acc :ref into [(first args) (nth args 2 nil)])
              :load (assoc acc :load true)
              ;; a kept buffer rewrites the whole box data; a recipe alone is its own unit
              :data (-> acc (update :mod conj (first args)) (update :ref conj (first args)) (update :whole conj (first args)))
              :kept (-> acc (update :mod conj (first args)) (update :ref conj (first args)) (update :whole conj (first args)))
              :recipe (-> acc (update :mod conj [(first args) :recipe]) (update :ref conj (first args)))
              :pin (-> acc (update :mod conj [(first args) :pin]) (update :ref conj (first args)))
              :mute (let [id (first args) b (if (vector? id) (nth id 2) id)]
                      (-> acc (update :mod conj [b :mute]) (update :ref into (if (vector? id) [(first id) b] [b]))))
              ;; in a canvas, each stroke is its own unit of change, and so is each grid;
              ;; clear or load affects the whole canvas
              :in (let [[id [iop eid]] args]
                    (case iop
                      (:stroke :move :stretch :erase) (-> acc (update :mod conj [id eid]) (update :ref conj id))
                      :grid-x (-> acc (update :mod conj [id :grid-x]) (update :ref conj id))
                      :tuning (-> acc (update :mod conj [id :tuning]) (update :ref conj id))
                      :quantize (-> acc (update :mod conj [id :quant]) (update :ref conj id))
                      ;; in a tree, each edited node is its own unit; inserting or removing changes its container
                      ;; units: [box path kind] — :node (replaced), :kids (children added or removed, so their
                      ;; indices move), :attrs (only its attributes)
                      :edit (-> acc
                                (update :tree into (for [[op p] eid :let [p (vec p)]]
                                                     (case op
                                                       :attrs [id p :attrs]
                                                       (:insert :remove) [id (if (seq p) (pop p) p) :kids]
                                                       [id p :node])))
                                (update :ref conj id))
                      (-> acc (update :mod conj id) (update :ref conj id) (update :whole conj id))))
              acc))
          {:mod #{} :ref #{} :del #{} :whole #{} :tree #{} :load false} (unbatch evs)))

(defn remap-ev [m [op & args :as e]]
  (let [f (fn [x] (get m x x))]
    (case op
      (:box :text :move :size :delete :kept :recipe :data :project :pin :mute) (into [op (f (first args))] (rest args))
      :annot (let [[id m] args fa (fn [[a x y]] [(f a) x y])]
              [op id (cond-> m (:pts m) (update :pts (fn [ps] (mapv fa ps))) (:at m) (update :at fa))])
      :in (let [[id inner] args]
            [op (f id) (if-let [ne (get-in m [:stroke-ids [id (second inner)]])] (assoc inner 1 ne) inner)])
      (:connect :disconnect) (let [[a o b i] args] [op (f a) o (f b) i])
      :batch [op (mapv (fn [x] (remap-ev m x)) (first args))]
      e)))

(defn free-box-id [used]
  (loop [k 1] (let [id (keyword (str "b" k))] (if (used id) (recur (inc k)) id))))

(defn tree-units-clash?
  "Whether two edits of one tree touch the same thing: a replaced node and anything inside it, children
   added or removed and anything below them (their indices move), or the attributes of the same node."
  [[p kp] [q kq]]
  (let [prefix? (fn [a b] (and (<= (count a) (count b)) (= a (subvec b 0 (count a)))))
        proper? (fn [a b] (and (< (count a) (count b)) (prefix? a b)))
        one-way (fn [[a ka] [b kb]]
                  (case ka
                    :node (prefix? a b)
                    :kids (or (proper? a b) (and (= a b) (= kb :kids)))
                    :attrs (and (= a b) (= kb :attrs))))]
    (or (one-way [p kp] [q kq]) (one-way [q kq] [p kp]))))

(defn tree-clash
  "Edits of the same tree that touch the same thing in both branches: [[box path] …]."
  [S T]
  (concat
   (for [[i p kp] (:tree S) [j q kq] (:tree T) :when (and (= i j) (tree-units-clash? [p kp] [q kq]))]
     [i (if (<= (count p) (count q)) p q)])
   (for [[i] (:tree S) :when (contains? (:whole T) i)] [i []])
   (for [[i] (:tree T) :when (contains? (:whole S) i)] [i []])))

(defn plan-merge
  "Which events of branch `src` must be brought to `tgt`, or why it cannot be done."
  [tgt src]
  (let [ts (segments tgt) ss (segments src)
        ;; what was already brought by earlier merges is not brought again
        merged (keep (fn [g] (:merge (node (first g)))) ts)
        done (last (filter (fn [m] (and (vector? m) (node (first m)) (reaches? m src))) merged))
        d (diverge ts ss)
        s-extra (if done (or (:s-extra (diverge (segments done) ss)) []) (:s-extra d))]
    (cond
      (nil? d) {:error "Those two positions do not share an origin."}
      (empty? s-extra) {:error "That branch has nothing new to bring here: it is already included."}
      :else
      (let [base (patch-at (:base d))
            base-ids (set (keys (:boxes base)))
            in-base? (fn [x] (if (vector? x)
                               (or (#{:grid-x :tuning :quant} (second x)) (get-in base [:boxes (first x) :data :strokes (second x)]))
                               (base-ids x)))
            S (summarize s-extra) T (summarize (:t-extra d))
            note-boxes (fn [X] (set (keep (fn [x] (when (vector? x) (first x))) (:mod X))))
            clash (filter in-base? (concat (clojure.set/intersection (:mod S) (:mod T))
                                           (clojure.set/intersection (:ref S) (:del T))
                                           (clojure.set/intersection (:ref T) (:del S))
                                           (clojure.set/intersection (:whole S) (note-boxes T))
                                           (clojure.set/intersection (:whole T) (note-boxes S))))
            clash-name (fn [x] (cond (not (vector? x)) (str x)
                                     (#{:grid-x :tuning :quant} (second x)) (str "the " (name (second x)) " of " (first x))
                                     :else (str "stroke " (second x) " of " (first x))))]
        (cond
          (or (and (:load S) (seq (:t-extra d))) (and (:load T) (seq s-extra)))
          {:error "They are not compatible: one of the branches rebuilds the whole work (:load)."}
          (seq (concat clash (tree-clash S T)))
          {:error (str "They are not compatible: both branches change "
                       (str/join ", " (concat (map clash-name (distinct clash))
                                              (map (fn [[id p]] (str "the tree of " id (when (seq p) (str " at " (pr-str p)))))
                                                   (distinct (tree-clash S T)))))
                       ".")}
          :else
          (let [target (patch-at tgt)
                created (distinct (keep (fn [[op id]] (when (and (= op :box) (not (base-ids id))) id)) s-extra))
                m (loop [[c & more] created used (into (set (keys (:boxes target))) created) m {}]
                    (cond (nil? c) m
                          (contains? (:boxes target) c) (let [nid (free-box-id used)] (recur more (conj used nid) (assoc m c nid)))
                          :else (recur more used m)))
                ;; new strokes in both branches with the same id: the incoming ones are renamed
                tbox (fn [id] (get-in target [:boxes (get m id id) :data :strokes]))
                created-notes (distinct (keep (fn [[op id inner]]
                                                (when (and (= op :in) (vector? inner) (= :stroke (first inner))
                                                           (not (get-in base [:boxes id :data :strokes (second inner)])))
                                                  [id (second inner)]))
                                              s-extra))
                nm (loop [[[id eid :as c] & more] created-notes used {} nm {}]
                     (cond (nil? c) nm
                           (contains? (tbox id) eid)
                           (let [taken (into (set (keys (tbox id))) (get used id))
                                 ne (loop [k 1] (let [x (keyword (str "t" k))] (if (taken x) (recur (inc k)) x)))]
                             (recur more (update used id (fnil conj #{}) ne eid) (assoc nm c ne)))
                           :else (recur more (update used id (fnil conj #{}) eid) nm)))]
            {:events (vec (cons [:merge-from (first src) (second src)] (map (fn [e] (remap-ev (assoc m :stroke-ids nm) e)) s-extra)))
             :renamed (merge m (into {} (for [[[id eid] ne] nm] [(keyword (str (name id) "." (name eid))) ne])))}))))))
