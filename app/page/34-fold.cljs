;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · the page: the history folded (discussion #298; tried in Study 92), and the changes of the box selected
;; The page's ClojureScript, in the order it is evaluated (app/index.html lists the files).

(in-ns 'user)
(require '[kairotic.fold :as fold])

;; The History can be read at four distances (kairotic.fold): every change, a point each, as always; and folded by box,
;; by type, or from mark to mark, where neighbouring changes are one piece that says what it did and opens with a click.
;; Only the view folds: the history, its points and ⌘Z are the same. The lanes are the branches in both; a piece never
;; goes through a point where a branch leaves, nor from one session to another (the colour is the session's).
;; Under it, with one box of the patch selected, the changes of that box, with its numbers as curves.

(def fold-names {:change "every change" :box "by box" :type "by type" :passage "mark to mark"})
(def fold-pause 600)     ; seconds: nothing for longer than this and the next change begins a piece

(defonce fold-state      ; how this browser reads the history: not part of the work
  (atom {:distance (let [k (try (some-> (.getItem js/localStorage "kairotic.fold") keyword) (catch :default _ nil))]
                     (if (contains? fold-names k) k :box))
         :open #{}}))     ; the pieces open, each by its first point

(defn fold-history
  "How folded the History is drawn: (fold-history :change) every change, (fold-history :box), (fold-history :type),
   (fold-history :passage) from mark to mark. Without arguments, how it is. Only for this browser: the history does not
   change."
  ([] (:distance @fold-state))
  ([d]
   (when-not (fold-names d) (fail "Use (fold-history :change), (fold-history :box), (fold-history :type) or (fold-history :passage)."))
   (reset! fold-state {:distance d :open #{}})
   (try (.setItem js/localStorage "kairotic.fold" (name d)) (catch :default _ nil))
   d))

;; ───── the changes, read from the history once each ─────

(defn- change-at
  "Event k of segment n, from the work before it to the work after, as kairotic.fold reads it."
  [n k before after]
  (let [ev (nth (:events n) (dec k)) meta (nth (metas-of n) (dec k) nil)
        mark? (= :mark (ev-kind before ev))
        facts (when-not mark? (ev-datoms before after ev))
        types (if mark? #{:mark} (change-types-of facts))
        one (fn [e] (if (= 1 (count e)) (first e) (vec e)))
        short (fn [s n] (ai/cut (str s) n))
        texts (for [[e fs] (group-by :e (filter (fn [f] (= :text (:a f))) facts))]
                [(one e) (:v (first (remove :added fs))) (:v (first (filter :added fs)))])
        whole (set (for [[e u v] texts :when (or (nil? u) (nil? v))] e))
        of-box (filter (fn [f] (and (seq (:e f)) (some #{(:a f)} box-attrs))) facts)
        lines (filter (fn [f] (and (= :line (:a f)) (= [] (:e f)))) facts)]
    {:pos [(:id n) k] :type (if mark? :mark (main-type types)) :types types :session (node-session n) :author (:author n) :meta meta
     :op (first ev) :s (some-> (:t meta) (/ 1000)) :event (short (pr-str ev) 120)
     :label (when mark? (let [m (second ev)] (cond (= :merge-from (first ev)) "merge"
                                                   (seq (str (:label m))) (short (:label m) 40)
                                                   (= :take (:kind m)) "take")))
     :made (into {} (for [[e u v] texts :when (and (nil? u) v)] [e [(short v 60)]]))
     :gone (vec (for [[e u v] texts :when (and u (nil? v))] e))
     :texts (into {} (for [[e u v] texts :when (and u v)] [e [(short u 60) (short v 60)]]))
     :moved (into {} (for [f of-box :when (and (#{:x :y} (:a f)) (not (whole (one (:e f)))))] [(one (:e f)) true]))
     :touched (vec (distinct (for [f of-box :when (not (whole (one (:e f))))] (one (:e f)))))
     :wired (vec (for [f lines :when (:added f)] (:v f)))
     :unwired (vec (for [f lines :when (not (:added f))] (:v f)))
     :notes (count (distinct (map :e (filter (fn [f] (#{:layer :mark :projection} (:a f))) facts))))}))

(defonce fold-read (atom {}))     ; segment → its changes read so far: an event is read once

(defn changes-of
  "The changes of segment n, in order."
  [n]
  (let [evs (:events n) had (get @fold-read (:id n)) k (count (:cs had))
        ;; points forgotten (excise!), another work: the segment is read again
        had (if (and had (<= k (count evs)) (= (:events had) (vec (take k evs))) (= (:at had) [(:parent n) (:at n)])) (:cs had) [])
        k (count had)]
    (if (= k (count evs)) had
        (let [cs (loop [i (inc k) before (patch-at [(:id n) k]) cs had]
                   (if (> i (count evs)) cs
                       (let [after (step before (nth evs (dec i)))] (recur (inc i) after (conj cs (change-at n i before after))))))]
          (swap! fold-read assoc (:id n) {:events (vec evs) :at [(:parent n) (:at n)] :cs cs})
          cs))))

(defn chain-changes
  "The changes of a chain of segments, each one going on from the end of the one before, with their moments; forks: the
   points where another branch leaves."
  [ns forks]
  (vec (mapcat (fn [n] (let [s (start-of (:id n))]
                         (map-indexed (fn [j c] (cond-> (assoc c :i (+ s j 1)) (forks (:pos c)) (assoc :fork true))) (changes-of n))))
               ns)))

(defn- titled
  "Pieces ps, each with its title. What its boxes say is read from the changes themselves; what was there before
   them, from the work the chain begins at. old: the pieces before this change, kept as they were while they hold the
   same changes (a gesture at the end of a long history titles one piece, not all of them)."
  [ps packages base old]
  (let [there (fn [id] (let [path (if (vector? id) id [id])] (:text (get-in (patch-in base (pop path)) [:boxes (peek path)]))))]
    (loop [[p & more] ps [o & olds] old texts {} acc []]
      (cond
        (nil? p) acc
        (and o (= (:n p) (:n o)) (= (:from p) (:from o)) (= (:asides p) (:asides o)) (= (map :pos (:changes p)) (map :pos (:changes o))))
        (recur more olds (:texts o) (conj acc o))
        :else
        (let [texts (reduce (fn [m c] (-> m (into (map (fn [[id [t]]] [id t])) (:made c)) (into (map (fn [[id [_ v]]] [id v])) (:texts c))))
                            texts (:changes p))]
          (recur more nil texts
                 (conj acc (assoc p :texts texts :title (ai/cut (fold/title packages (fn [id] (or (get texts id) (there id))) p) 44)
                                    :first (:pos (first (:changes p))) :end (:pos (peek (:changes p)))))))))))

(defonce fold-kept (atom {}))     ; a chain's first segment → [what its pieces came from, its pieces]

(defn chain-pieces [ns forks distance]
  (let [ids (set (map :id ns))
        k [distance (mapv (fn [n] [(:id n) (count (:events n)) (peek (vec (:events n)))]) ns) (set (filter (comp ids first) forks))]
        n0 (first ns) [k0 ps packages0 cs0] (get @fold-kept (:id n0))]
    (if (= k k0) ps
        (let [cs (chain-changes ns forks) packages (fold/package-boxes cs)
              ;; only what goes on from the pieces kept: the same packages, and no point forgotten since
              grown? (and (= distance (first k0)) (= packages packages0) (<= (count cs0) (count cs))
                          (every? true? (map (fn [a b] (and (= (:pos a) (:pos b)) (= (:event a) (:event b)))) cs0 cs)))
              ps (titled (fold/fold cs distance {:gap fold-pause :cut (fn [a b] (not= (:session a) (:session b)))})
                         packages (patch-at (or (norm [(:id n0) 0]) [(:id n0) 0]))
                         (when grown? ps))]
          (swap! fold-kept assoc (:id n0) [k ps packages cs])
          ps))))

;; ───── shapes: the type of a change is told by its shape, never by its colour ─────

(defn type-shape [{:keys [type op]} x y r]
  (case type
    :structure (str "<circle class=\"tmk\" cx=\"" x "\" cy=\"" y "\" r=\"" r "\"/>")
    :material (str "<path class=\"tmk\" d=\"M" x " " (- y r 1) " L" (+ x r 1) " " (+ y r) " L" (- x r 1) " " (+ y r) " Z\"/>")
    :parameter (str "<rect class=\"tmk\" x=\"" (- x r 1) "\" y=\"" (- y 1) "\" width=\"" (* 2 (inc r)) "\" height=\"2\"/>")
    :annotation (str "<path class=\"tmk\" d=\"M" (- x r) " " (- y r) " L" (+ x r) " " (+ y r) " M" (- x r) " " (+ y r) " L" (+ x r) " " (- y r) "\"/>")
    :mark (str "<rect class=\"tmk\" x=\"" (- x r) "\" y=\"" (- y r) "\" width=\"" (* 2 r) "\" height=\"" (* 2 r) "\""
               (when (= op :merge-from) (str " transform=\"rotate(45 " x " " y ")\"")) "/>")
    (str "<circle class=\"tmk hollow\" cx=\"" x "\" cy=\"" y "\" r=\"" (dec r) "\"/>")))

(defn- change-tip [c]
  (str (:i c) " · " (person-name (:author c)) (tx-label (:meta c)) " · " (str/join " + " (map name (:types c))) "\n" (:event c)))

(defn- goto-attr [[nid k]] (str " data-goto=\"" (esc nid) "|" k "\""))

(defn step-svg "A change by itself, to be clicked: x its middle." [c x y w h]
  (str "<g class=\"step\"" (goto-attr (:pos c)) " style=\"color:" (esc (session-color (:session c))) "\"><title>" (esc (change-tip c)) "</title>"
       "<rect class=\"hit\" x=\"" (- x (/ w 2)) "\" y=\"" (- y (/ h 2)) "\" width=\"" w "\" height=\"" h "\" rx=\"3\"/>" (type-shape c x y 4) "</g>"))

(defn curve-svg "The values of a number as steps: fx, moment → x; to x1; in a height h from y." [points fx x1 y h]
  (let [vs (map second points) lo (apply min vs) hi (apply max vs)
        fy (fn [v] (if (= lo hi) (+ y (/ h 2)) (- (+ y h) (* h (/ (- v lo) (- hi lo))))))
        [[i0 v0] & more] points]
    (str "<path class=\"curve\" d=\"M" (fx i0) " " (fy v0) (apply str (map (fn [[i v]] (str " H" (fx i) " V" (fy v))) more)) " H" x1 "\"/>")))

;; ───── the folded history ─────

(def piece-h 40)
(def piece-gap 6)
(defonce fold-places (atom {}))     ; point → where it is drawn {:x :y :piece}

(defn- piece-moments [{:keys [from to n]}] (if (= n 1) (str from) (str from "–" to " ×" n)))

(defn- piece-width [{:keys [title n type box changes] :as p} open?]
  (max 60 (+ 18 (* 7 (count title))) (+ 38 (* 6.5 (count (piece-moments p))) (if (and (= :parameter type) box (> n 2)) 76 0))
       (if open? (+ 16 (* 17 n)) 0)))

(defn- piece-svg [{:keys [x y w from to n type box changes title asides first end open?] :as p}]
  (str "<g class=\"piece\"" (goto-attr end) (when (> n 1) (str " data-piece=\"" (esc (pr-str first)) "\""))
       " style=\"color:" (esc (session-color (:session (peek changes)))) "\"><title>"
       (esc (if (= n 1) (change-tip (peek changes))
                (str title "\n" (piece-moments p)
                     (when-let [k (:package asides)] (str "\n" k " of them: official packages that came with it"))
                     (when-let [k (:moved asides)] (str "\n" k " of them: boxes moved"))
                     (if open? "\nClick: fold it" "\nClick: open it"))))
       "</title><rect class=\"frame\" x=\"" x "\" y=\"" y "\" width=\"" w "\" height=\"" piece-h "\" rx=\"4\"/>"
       "<rect class=\"side\" x=\"" x "\" y=\"" (+ y 4) "\" width=\"2.5\" height=\"" (- piece-h 8) "\"/>"
       "<text x=\"" (+ x 9) "\" y=\"" (+ y 15) "\">" (esc title) "</text>"
       (if open?
         (apply str (map-indexed (fn [j c] (step-svg c (+ x 16 (* 17 j)) (+ y 28) 16 16)) changes))
         (let [s (piece-moments p) x0 (+ x 26 (* 6.5 (count s)) 6) x1 (- (+ x w) 7)
               nums (when (and (= :parameter type) box (> n 2)) (clojure.core/first (fold/numbers box changes)))]
           (str (type-shape (assoc (peek changes) :type type) (+ x 14) (+ y 28) 4)
                "<text class=\"soft\" x=\"" (+ x 24) "\" y=\"" (+ y 32) "\">" s "</text>"
                (when (> (count (:points nums)) 2)
                  (curve-svg (:points nums) (fn [i] (+ x0 (* (- x1 x0) (/ (- i (dec from)) (+ 2 (- to from)))))) x1 (+ y 22) 12)))))
       "</g>"))

(defonce piece-svgs (atom {}))     ; the pieces as last drawn: one that has not changed nor moved is not written again

(defn- drawn [p]
  (let [k [(:first p) (:from p) (:n p) (:title p) (:x p) (:y p) (:open? p)]] [k (or (get @piece-svgs k) (piece-svg p))]))

(defn render-folded!
  "The history folded, drawn in the History's svg. order, lane-of, lanes: the segments and their lanes, as lane-layout
   gives them."
  [order lane-of lanes]
  (let [{:keys [distance open]} @fold-state
        svg ($ "tree") lane-ns (group-by (comp lane-of :id) order)
        forks (set (for [n order :when (and (:parent n) (lane-of (:parent n)) (not= (lane-of (:id n)) (lane-of (:parent n))))] [(:parent n) (:at n)]))
        Y (fn [lane] (+ 8 (* lane (+ piece-h 10))))
        places (atom {}) back (atom []) out (atom []) right (atom 0) svgs (atom {})]
    (doseq [lane (range lanes) :let [ns (get lane-ns lane) n0 (first ns) y (Y lane)] :when n0]
      (let [root? (not (and (:parent n0) (lane-of (:parent n0))))
            from (when-not root? (get @places [(:parent n0) (:at n0)]))
            ;; a branch that leaves from the start leaves from the origin
            x0 (cond root? 24 from (+ (:end from) 14) :else 24)
            c (session-color (node-session n0))
            ps (loop [[p & more] (chain-pieces ns forks distance) x (+ x0 (if root? 10 0)) acc []]
                 (if (nil? p) acc
                     (let [open? (and (> (:n p) 1) (contains? open (:first p))) w (piece-width p open?)]
                       (recur more (+ x w piece-gap) (conj acc (assoc p :x x :y y :w w :open? open?))))))
            x-end (if-let [p (peek ps)] (+ (:x p) (:w p)) x0)]
        (when root? (swap! places assoc [(:id n0) 0] {:x x0 :y (+ y 20) :end x0}))
        (doseq [p ps [j ch] (map-indexed vector (:changes p))]
          (swap! places assoc (:pos ch)
                 {:x (if (:open? p) (+ (:x p) 16 (* 17 j)) (+ (:x p) (* (:w p) (/ (inc j) (:n p))))) :y y :end (+ (:x p) (:w p))
                  :piece p :last (= j (dec (:n p)))}))
        (swap! right max x-end)
        (swap! back conj      ; the lanes and forks lie behind every piece
               (str (when from (str "<path class=\"fork\" stroke=\"" c "\" d=\"M" (+ (:end from) 3) " " (+ (:y from) (if (:piece from) 20 0)) " V" (+ y 20) " H" x0 "\"></path>"))
                    (when (seq ps) (str "<line class=\"lane\" stroke=\"" c "\" stroke-opacity=\"0.5\" x1=\"" x0 "\" x2=\"" x-end "\" y1=\"" (+ y 20) "\" y2=\"" (+ y 20) "\"></line>"))))
        (swap! out conj
               (str (when root? (str "<circle class=\"origin\" data-goto=\"" (esc (:id n0)) "|0\" cx=\"" x0 "\" cy=\"" (+ y 20) "\" r=\"4.5\"><title>origin</title></circle>"))
                    (apply str (map (fn [p] (let [[k s] (drawn p)] (swap! svgs assoc k s) s)) ps))))))
    (reset! fold-places @places)
    (reset! piece-svgs @svgs)
    (let [place (fn [pos] (when-let [p (norm pos)] (get @places p)))
          ring (fn [pos cls color out]
                 (when-let [{:keys [x y piece last]} (place pos)]
                   (let [st (when color (str " stroke=\"" (esc color) "\""))]
                     (cond (nil? piece) (str "<circle class=\"" cls "\" cx=\"" x "\" cy=\"" y "\" r=\"" (+ 8 out) "\"" st "></circle>")
                           (:open? piece) (str "<rect class=\"" cls "\" x=\"" (- x 8 out) "\" y=\"" (- (+ y 20) out) "\" width=\"" (+ 16 out out) "\" height=\"" (+ 16 out out) "\" rx=\"4\"" st "></rect>")
                           :else (str "<rect class=\"" cls "\" x=\"" (- (:x piece) out) "\" y=\"" (- y out) "\" width=\"" (+ (:w piece) out out) "\" height=\"" (+ piece-h out out) "\" rx=\"4\"" st "></rect>"
                                      ;; inside a folded piece: how far
                                      (when (and (= cls "here") (not last)) (str "<path class=\"inside\" d=\"M" x " " (+ y 20) " V" (+ y piece-h) "\"></path>")))))))
          merges (for [n order :when (vector? (:merge n))
                       :let [a (place (:merge n)) b (get @places [(:id n) 1])] :when (and a b)]
                   (let [y1 (+ (:y a) (if (:piece a) piece-h 4)) y2 (if (> (:y b) (:y a)) (:y b) (+ (:y b) piece-h)) y1 (if (> (:y b) (:y a)) y1 (:y a)) xb (if (:open? (:piece b)) (:x b) (+ 14 (:x (:piece b))))]
                     (str "<path class=\"merge\" stroke=\"" (session-color (node-session n)) "\" d=\"M" (:x a) " " y1 " C" (:x a) " " (/ (+ y1 y2) 2) " " xb " " (/ (+ y1 y2) 2) " " xb " " y2 "\"></path>")))
          others (filter (fn [p] (and (not (:same p)) (:pos p) (same-line? p))) @peers)]
      (.setAttribute svg "width" (+ @right 48))
      (.setAttribute svg "height" (+ (Y (dec lanes)) piece-h 8))
      (set! (.-innerHTML svg)
            (str (apply str @back) (apply str @out) (apply str merges)
                 (apply str (map-indexed (fn [k p] (ring (:pos p) "peer" (peer-color p) (+ 2 (* 2 k)))) others))
                 (ring (:pos @world) "here" nil 0)
                 (when-let [st @perf] (ring (:origin st) "perform-at" nil 2))))
      (mark-picked! svg))))

(defn folded-x "Where point p (normalized) is drawn, if the history is folded." [p]
  (:x (get @fold-places p)))

(defn toggle-piece! "Opens a piece of the folded history, or folds it: k, its first point as text." [k]
  (let [p (clojure.edn/read-string k)]
    (swap! fold-state update :open (fn [o] (if (contains? o p) (disj o p) (conj o p))))))

;; ───── the changes of the box selected ─────

(defn- line-way
  "The segments from the start of the line to the end of the branch you are on, each up to where the next leaves it."
  []
  (let [{:keys [order lane-of]} (lane-layout) [nid] (norm (:pos @world))
        tip (last (filter (fn [n] (= (lane-of (:id n)) (lane-of nid))) order))]
    (when tip (segments (tip-of (:id tip))))))

(defn draw-box-history! []
  (let [sel (sel-ids) el ($ "box-hist") pane ($ "hist-pane")
        id (when (and (= 1 (count sel)) (seq (:nodes @hist)) (not (.-hidden pane))) (first sel))
        id (when id (if (seq @view-path) (conj (vec @view-path) id) id))
        cs (when id (vec (mapcat (fn [[nid k]] (let [s (start-of nid)] (map-indexed (fn [j c] (assoc c :i (+ s j 1))) (take k (changes-of (node nid)))))) (line-way))))
        mine (when (seq cs) (fold/of-box id cs))]
    (set! (.-hidden el) (empty? mine))
    (when (seq mine)
      (let [W (max 280 (- (.-clientWidth pane) 24)) L 44 k (/ (- W L 8) (count cs))
            fx (fn [i] (+ L (* k (- i 0.5))))
            nums (fold/numbers id cs) at (depth-of (norm (:pos @world)))
            H (+ 24 (* 34 (count nums))) svg ($ "box-hist-svg")]
        (set! (.-textContent ($ "box-hist-name"))
              (str (if (vector? id) (str/join "/" (map name id)) (name id)) " · " (or (some-> (get-in (current) [:boxes (if (vector? id) (peek id) id) :text]) (ai/cut 40)) "")
                   " · " (count mine) " of " (count cs) " changes"))
        (.setAttribute svg "width" W) (.setAttribute svg "height" H)
        (set! (.-innerHTML svg)
              (str "<path class=\"line\" d=\"M" L " 12 H" (- W 8) "\"/>"
                   (when (pos? at) (str "<path class=\"now\" d=\"M" (fx at) " 1 V" (- H 1) "\"/>"))
                   (apply str (for [c mine] (step-svg c (fx (:i c)) 12 (min 16 (max 6 k)) 18)))
                   (apply str (map-indexed
                               (fn [j {:keys [points]}]
                                 (let [y (+ 28 (* 34 j)) vs (map second points)]
                                   (str "<text x=\"0\" y=\"" (+ y 7) "\">" (apply max vs) "</text><text x=\"0\" y=\"" (+ y 25) "\">" (apply min vs) "</text>"
                                        (curve-svg points (fn [i] (max L (fx i))) (- W 8) (+ y 2) 20))))
                               nums))))))))

(.addEventListener ($ "box-hist-svg") "click"
  (fn [e] (when-let [el (.closest (.-target e) "[data-goto]")]
            (let [[nid k] (str/split (.getAttribute el "data-goto") #"\|")] (gesture! (str "(goto " (pr-str nid) " " k ")"))))))

;; ───── the distance ─────

(defn- show-distance! []
  (let [d (:distance @fold-state)]
    (set! (.-value ($ "fold-distance")) (str (count (take-while (fn [x] (not= x d)) fold/distances))))
    (set! (.-textContent ($ "fold-name")) (fold-names d))))

(.addEventListener ($ "fold-distance") "input" (fn [e] (fold-history (nth fold/distances (js/parseInt (.. e -target -value) 10)))))
(add-watch fold-state ::render
  (fn [_ _ o n] (show-distance!) (render-tree!) (when (not= (:distance o) (:distance n)) (scroll-to-here!))))
(add-watch dock-state ::box-history (fn [_ _ _ _] (js/requestAnimationFrame (fn [_] (render-box-history!)))))
(reset! fold-view {:folded? (fn [] (not= :change (:distance @fold-state))) :render! render-folded! :x folded-x :box! draw-box-history!})
(show-distance!)
(render-tree!)
