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

(def futures-gap "How far below its box the futuribles of an outlet are placed, and how far apart." [80 130])

(defn futures
  "(futures :b3 0): what may follow outlet 0 of box :b3, the likeliest first (five; (futures :b3 0 8) more), each
   {:class :inlet :text :p :why {:does :seen :implies :line} :tail}: what the corpus wired from that outlet."
  ([id o] (futures id o 5))
  ([id o k]
   (let [b (need-box id) cls (klass (:text b))
         [_ outs] (comp/io b)]
     (when-not (and (integer? o) (< -1 o outs)) (fail (str id " has no outlet " o)))
     (fut/futures ft/table cls o k))))

(defn offer-futures!
  "(offer-futures! :b3 0): the futuribles of outlet 0 of :b3 as ghosts, under it, each wired from it; keeping one
   (its ✓, (keep! :bN)) writes it with its wire as one event and takes the others away. Each has its tail, fainter
   below it: kept, it brings its futurible with it. Returns the ids of the futuribles (not of the tails)."
  ([id o] (offer-futures! id o 5))
  ([id o k]
   (let [b (need-box id)
         fs (futures id o k)
         [dy gap] futures-gap
         n0 (js/parseInt (subs (name (next-id)) 1) 10)
         ids (mapv (fn [i] (keyword (str "b" (+ n0 i)))) (range (count fs)))
         ;; side by side, each as wide as it is drawn, the row centred under the box
         ws (mapv (fn [nid f] (first (box-dims nid {:text (:text f)}))) ids fs)
         total (+ (reduce + ws) (* (/ gap 4) (max 0 (dec (count ws)))))
         x0 (- (+ (:x b) (/ (first (box-dims id b)) 2)) (/ total 2))
         xs (reductions (fn [x w] (+ x w (/ gap 4))) x0 ws)
         new (into {} (map (fn [nid f x]
                             [nid {:text (:text f) :x (js/Math.round x) :y (+ (:y b) dy)
                                   :wire [id o (:inlet f)] :group [id o] :why (get-in f [:why :line])}])
                           ids fs xs))
         ;; each with its tail, fainter, below it: the box that came after it most often (written only if kept)
         tails (keep-indexed (fn [i f] (when-let [t (:tail f)] [(nth ids i) f t])) fs)
         n1 (+ n0 (count ids))
         new (into new (map-indexed
                        (fn [j [hid f t]]
                          [(keyword (str "b" (+ n1 j)))
                           {:text (fut/text-of ft/table (:class t)) :x (get-in new [hid :x]) :y (+ (:y b) dy dy)
                            :wire [hid (:outlet t) (:inlet t)] :group [id o] :tail-of hid
                            :why (str (:class t) " · then, after " (:class f) ": " (:n t) " of " (:of t) " times")}])
                        tails))]
     (when (seq new) (preview! {:new new :why "a futurible"}))
     ids)))
