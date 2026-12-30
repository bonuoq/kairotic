;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · the page: futuribles from an outlet (discussion #172, Study 84)
;; The page's ClojureScript, in the order it is evaluated (app/index.html lists the files).

(in-ns 'user)
(require '[kairotic.futures :as fut] '[kairotic.futurestable :as ft])

;; What may follow an outlet (kairotic.futures): (futures :b3 0) lists them, each with its why; (offer-futures! :b3 0)
;; shows them as ghosts — new boxes under the box, each wired from that outlet, with its tail fainter below it (the
;; box that came after it most often) — written only when one is kept (its ✓, or (keep! :bN)), which takes the others
;; away and leaves its tail, a ghost still; keeping a tail keeps its futurible too. (discard!) forgets them.
;; ⌥+drag from an outlet asks for them (05-gestures.cljs).

(def futures-gap "How far below its box the futuribles of an outlet are placed, and how far apart." [80 48])

(defn futures
  "(futures :b3 0): what may follow outlet 0 of box :b3, the likeliest first (five; (futures :b3 0 8) more), each
   {:class :inlet :text :p :why {:does :seen :implies :line} :tail}: what the corpus wired from that outlet."
  ([id o] (futures id o 5))
  ([id o k]
   (let [b (need-box id) cls (klass (:text b))
         [_ outs] (comp/io b)]
     (when-not (and (integer? o) (< -1 o outs)) (fail (str id " has no outlet " o)))
     (fut/futures ft/table cls o k))))

(defn handle-futures
  "(handle-futures :b3): what may follow box :b3 from whichever of its outlets (the single handle): five, the
   likeliest first, each with the :outlet it would go from and its why."
  ([id] (handle-futures id 5))
  ([id k]
   (let [b (need-box id) [_ outs] (comp/io b)]
     (when (pos? outs) (fut/handle-futures ft/table (klass (:text b)) outs k)))))

(defn place-futures!
  "The futuribles fs of box id (each with the :outlet it goes from) as ghosts, under it, each wired from its outlet,
   in place of any shown before; keeping one (its ✓, Enter, (keep! :bN)) writes it with its wire as one event and
   takes the others away. Each has its tail, fainter below it: kept, it brings its futurible with it. Returns the ids
   of the futuribles (not of the tails)."
  [id fs at]
  (let [b (need-box id)
        _ (swap! ghost update :boxes (fn [bs] (into {} (remove (comp :new val)) bs)))
        [dy gap] futures-gap
        n0 (js/parseInt (subs (name (next-id)) 1) 10)
        ids (mapv (fn [i] (keyword (str "b" (+ n0 i)))) (range (count fs)))
        ;; side by side, each in a place as wide as it is drawn with its ✓ ✕ and its why, the row centred under the box
        ws (mapv (fn [nid f] (let [gb {:text (:text f)}]
                               (ghost-slot-w (first (box-dims nid gb)) (contains? #{:canvas :score :html :continuum :code} (display-of gb)))))
                 ids fs)
        total (+ (reduce + ws) (* (/ gap 4) (max 0 (dec (count ws)))))
        x0 (- (+ (:x b) (/ (first (box-dims id b)) 2)) (/ total 2))
        ;; inside what the patch pane shows (shorter now, with the dock under it): not cut by its left or right edge
        x0 (if-let [wr (when-not embed-mode ($ "canvas-wrap"))]
             (let [z (zoom-now) l (/ (+ (.-scrollLeft wr) 8) z) r (/ (- (+ (.-scrollLeft wr) (.-clientWidth wr)) 8) z)]
               (max l (min x0 (- r total))))
             x0)
        xs (reductions (fn [x w] (+ x w (/ gap 4))) x0 ws)
        many? (= :all at)
        new (into {} (map (fn [nid f x]
                            [nid {:text (:text f) :x (js/Math.round x) :y (+ (:y b) dy)
                                  :wire [id (:outlet f) (:inlet f)] :group [id at]
                                  :why (str (when many? (str "out " (:outlet f) " · ")) (get-in f [:why :line]))}])
                          ids fs xs))
        ;; each with its tail, fainter, below it: the box that came after it most often (written only if kept)
        tails (keep-indexed (fn [i f] (when-let [t (:tail f)] [(nth ids i) f t])) fs)
        n1 (+ n0 (count ids))
        new (into new (map-indexed
                       (fn [j [hid f t]]
                         [(keyword (str "b" (+ n1 j)))
                          ;; below its futurible, however tall that one is drawn (a scope, a canvas)
                          {:text (fut/text-of ft/table (:class t)) :x (get-in new [hid :x])
                           :y (+ (:y b) dy (second (box-dims hid {:text (get-in new [hid :text])})) 40)
                           :wire [hid (:outlet t) (:inlet t)] :group [id at] :tail-of hid
                           :why (str (:class t) " · then, after " (:class f) ": " (:n t) " of " (:of t) " times")}])
                       tails))]
    (reset! ghost-focus nil)
    (reset! futures-at (when (seq new) [id at]))
    (if (seq new) (preview! {:new new :why "a futurible" :by :futures}) (render-scene (current)))
    ids))

(defn offer-futures!
  "(offer-futures! :b3 0): the futuribles of outlet 0 of :b3 as ghosts, under it, each wired from it; keeping one
   (its ✓, Enter, (keep! :bN)) writes it with its wire as one event and takes the others away. Each has its tail,
   fainter below it: kept, it brings its futurible with it. Returns the ids of the futuribles (not of the tails)."
  ([id o] (offer-futures! id o 5))
  ([id o k] (place-futures! id (mapv #(assoc % :outlet o) (futures id o k)) o)))

(defn offer-handle!
  "(offer-handle! :b3): the single handle (⇧⌥+Enter): the futuribles of :b3 from whichever of its outlets, as ghosts,
   each wired from the outlet the corpus used for it and saying which. Returns their ids."
  ([id] (offer-handle! id 5))
  ([id k] (place-futures! id (or (handle-futures id k) []) :all)))
