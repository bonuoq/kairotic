;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · the page, part 3 of 12: patch-view
;; The page's ClojureScript, in the order it is evaluated (app/index.html lists the files).

(in-ns 'user)

;; ───────────────────────── interface: patch ─────────────────────────

(defn $ [id] (js/document.getElementById id))

;; ───── embedding (Study 22): the address says what to show and how ─────
;;   ?code=…  a patch (its code, compressed) · ?tutorial=id&step=n · ?help=class · ?lang=es|en
;;   ?embed   only the patch, to put inside another page (an iframe, a Notion /embed block)
;;   ?present only the presentation, filling the window (with a fullscreen button)

;;   the same after # (issue #55): #code=…&present. What is after # never reaches the server, so a long patch
;;   is not refused there (a request line too long is answered 414); after #, a parameter wins over ?.

(defn port-doc
  "What port i (of n, :in or :out) of box b takes or sends, as the help of its class says (shown on hover). An
   agent's own ports, as Claude described them when it built it (issue #275); its last one, the agent's own."
  [b dir i n]
  (let [k (klass (:text b)) h (hlp/of k) general (get h (if (= dir :in) :inlets :outlets))]
    (if (= k "agent")
      (if (= i (dec n))
        (last general)
        (get (get-in b [:data (if (= dir :in) :inlets :outlets)]) i))
      ;; a hole of a pbind or a pattern: its name
      (or (when (and (= dir :in) (pos? i))
            (when-let [f (:inlet-names (comp/lookup k))] (some-> (nth (f (comp/box-info b)) (dec i) nil) str)))
          (get general i)))))

(def agent-shown 34)   ; how much of a long agent request a box shows

(declare number-spans)

(defn marked-numbers
  "The text of a box, escaped, with each number written after its class in a tspan.num: what ⌥ drags (#650)."
  [t]
  (loop [out "" at 0 [{:keys [start end]} & more] (number-spans t)]
    (if start
      (recur (str out (esc (subs t at start)) "<tspan class=\"num\">" (esc (subs t start end)) "</tspan>") end more)
      (str out (esc (subs t at))))))

(defn marked-ref
  "The text of a `class @name` box, escaped, with its @name in a tspan.ref: a link, a click on it enters the line."
  [t]
  (if-let [m (re-find #"^(.*?)(@\S+)(.*)$" t)]
    (let [[_ a r z] m] (str (esc a) "<tspan class=\"ref\">" (esc r) "</tspan>" (esc z)))
    (esc t)))

(defn shown-text
  "The text a box shows: its own, but of an agent only the start of a long request (the whole of it on hover,
   in its help and in the Agents section of the Claude panel), so the box does not grow as wide as the request."
  [t]
  (let [t (str t)]
    (if (and (= "agent" (klass t)) (> (count t) (+ 8 agent-shown)))
      ;; agent "…", or agent 3 "…" (three offers, discussion #351)
      (if-let [[_ pre] (re-find #"^(agent\s+(?:\d+\s+)?)\"" t)]
        (str (subs t 0 (+ (count pre) 1 agent-shown)) "…\"")
        (str (subs t 0 (+ 6 agent-shown)) "…"))
      t)))

(defn hash-part [] (subs (str (.-hash js/location)) 1))

(def url-params
  (let [q (js/URLSearchParams. (.-search js/location))]
    (.forEach (js/URLSearchParams. (hash-part)) (fn [v k] (.set q k v)))
    q))
(defn url-param [k] (.get url-params k))
(defn raw-param
  "A parameter as written in the address, where + stays + (code written by hand: ?src=… or #src=…)."
  [k]
  (some (fn [part]
          (let [i (.indexOf part "=")]
            (when (and (pos? i) (= k (subs part 0 i)))
              (try (js/decodeURIComponent (subs part (inc i))) (catch :default _ nil)))))
        (concat (str/split (hash-part) #"&")
                (str/split (subs (str (.-search js/location)) 1) #"&"))))

(def link-keys
  "The parameters that say what a link opens: a new one after # (pasted in the same tab) opens it."
  #{"code" "src" "ask" "tutorial" "help" "embed" "present"})

(.addEventListener js/window "hashchange"
  (fn [_]
    (let [ks (set (map (fn [part] (first (str/split part #"=" 2))) (str/split (hash-part) #"&")))]
      (when (some link-keys ks) (.reload js/location)))))
(def embed-mode (cond (.has url-params "present") :present (.has url-params "embed") :embed))

(defonce line-zoom (atom {}))   ; line → the scale its patch is seen at (only in this tab, as its scroll: #650)
(defn zoom-now "The scale the patch of the line on screen is seen at: 1 is its own size." [] (get @line-zoom (active-line) 1))

;; The paper has no size of its own (#650): it reaches past the boxes on its four sides, half of what the pane shows, so
;; there is always room for one more, above and on the left too. Its corner moves with the boxes, and what is on screen
;; stays where it is.
(defonce paper (atom {:x 0 :y 0 :z 1}))   ; the patch point at its corner, and the scale it was last drawn at
(defonce paper-view (atom nil))           ; [x y] to be shown at the corner of the pane as soon as it is on screen
(declare pres-mode)

(defn view-corner "The patch point at the top left corner of the pane." []
  (let [w ($ "canvas-wrap") {:keys [x y z]} @paper]
    [(+ x (/ (.-scrollLeft w) z)) (+ y (/ (.-scrollTop w) z))]))

(defn paper-span
  "One side of the paper, [from to v]: the boxes go from lo to hi, with room m around them, and the pane shows len from v.
   What is on screen stays on the paper, unless nothing of it is near a box any more (or in presentation)."
  [lo hi m v len held?]
  (let [lo (- (min 0 lo) m) hi (max (+ (max 0 hi) m) (+ lo len))
        v (if (or held? (<= (+ v len) lo) (>= v hi)) (max lo (min v (- hi len))) v)]
    [(* 20 (js/Math.floor (/ (min lo v) 20))) (max hi (+ v len)) v]))

(defn size-paper!
  "The paper of the patch, for boxes from [x0 y0] to [x1 y1], drawn at the zoom of the line on screen, with the point view
   at the corner of the pane (without it, what is there now). The canvas scrolls as always; its viewBox and its size say
   where it begins and the zoom."
  ([bounds] (size-paper! bounds nil))
  ([[x0 y0 x1 y1] view]
   (let [cv ($ "canvas") st (.-style cv) wrap ($ "canvas-wrap") z (zoom-now) was @paper pres? (boolean @pres-mode)
         cw (.-clientWidth wrap) ch (.-clientHeight wrap) vw (/ cw z) vh (/ ch z)
         [vx vy] (or view @paper-view (view-corner))
         [ox ex vx] (paper-span x0 x1 (if pres? 0 (max 160 (/ vw 2))) vx vw pres?)
         [oy ey vy] (paper-span y0 y1 (if pres? 0 (max 160 (/ vh 2))) vy vh pres?)
         w (- ex ox) h (- ey oy) bg (.querySelector cv ".bg")
         ;; what floats over the patch (a field, the inspector) stays by its box, at its own size
         floats (when (not= [ox oy z] [(:x was) (:y was) (:z was)])
                  (doall (for [el (array-seq (.-children wrap)) :when (and (not (identical? el cv)) (seq (.. el -style -left)))]
                           [el (+ (:x was) (/ (js/parseFloat (.. el -style -left)) (:z was)))
                               (+ (:y was) (/ (js/parseFloat (.. el -style -top)) (:z was)))])))]
     (.setAttribute cv "viewBox" (str ox " " oy " " w " " h))
     (.setAttribute cv "preserveAspectRatio" "xMinYMin meet")
     (set! (.-width st) (str (* w z) "px"))
     (set! (.-height st) (str (* h z) "px"))
     (.setAttribute bg "x" ox)
     (.setAttribute bg "y" oy)
     (reset! paper {:x ox :y oy :z z})
     (doseq [[el x y] floats]
       (set! (.. el -style -left) (str (* (- x ox) z) "px"))
       (set! (.. el -style -top) (str (* (- y oy) z) "px")))
     (if (pos? cw)
       (let [l (* (- vx ox) z) t (* (- vy oy) z)]
         (reset! paper-view nil)
         (when (> (js/Math.abs (- l (.-scrollLeft wrap))) 0.6) (set! (.-scrollLeft wrap) l))
         (when (> (js/Math.abs (- t (.-scrollTop wrap))) 0.6) (set! (.-scrollTop wrap) t)))
       (reset! paper-view [vx vy]))
     (.toggle (.-classList cv) "far" (< z 0.5))
     (set! (.-textContent ($ "zoom-pct")) (str (js/Math.round (* 100 z)) " %")))))

(defn wrap-px
  "Where a point of the patch is inside the patch pane, in pixels (it may be zoomed, or an embed, shown scaled)."
  [x y]
  (let [cv ($ "canvas")]
    (if-not (.hasAttribute cv "viewBox")
      [x y]
      (let [q (.createSVGPoint cv) wrap ($ "canvas-wrap") r (.getBoundingClientRect wrap)]
        (set! (.-x q) x)
        (set! (.-y q) y)
        (let [s (.matrixTransform q (.getScreenCTM cv))]
          [(+ (- (.-x s) (.-left r)) (.-scrollLeft wrap)) (+ (- (.-y s) (.-top r)) (.-scrollTop wrap))])))))

(def box-h 24)
(def pw 10)
(defn box-w [text] (max 56 (+ 20 (* 7.6 (count text)))))

(def ref-badge-w "The room a `class @name` box keeps after its name for its badge (↻, ⌖12, ▸120, ⚠), apart from it." 40)
(def mute-w "The room a lab~ @name box keeps before its badge for its S and M (solo and mute, #650)." 44)
(defn mute-box? "Does box b have an M (a lab~ @name: a channel of sound)?" [b] (and (line-ref? b) (= "lab~" (klass (:text b)))))
(defn port-x [w n i] (if (<= n 1) 0 (* i (/ (- w pw) (dec n)))))

;; ───── buffer boxes (canvas, score) and action boxes (number, msg, bang) ─────

(def hdr 20)
(def grip 8)
(defn grip-of "The width of the grip of box b: none in a box that is dragged from anywhere." [b] (if (touched? b) grip 0))
(defonce score-cache (atom {}))   ; box → {:key data :node <g> :h height :pieces [...] :anchors [...]}
(defonce vrv (atom nil))
(defonce vrv-status (atom :loading))

(def code-w 260)
(def code-lh 13)
(def code-row 22)   ; the row of a code box: the comment its code starts with (#650); { } or ⌘↓ opens the code
(def param-h 18)

(defn code-lines [b] (str/split-lines (let [f (str (get-in b [:data :source]))] (if (str/blank? f) " " f))))

(defn code-params [b]
  (when-let [f (:params (box-def b))] (f (comp/box-info b))))

(defn code-note
  "The comment the code of a box starts with (its first line, if it is a comment: ; or //), as what the box says it
   does; nil if it starts with code. A faust~'s layout comment (//@) is not one."
  [b]
  (let [l (first (remove str/blank? (code-lines b)))]
    (when-let [[_ t] (when l (re-find #"^\s*(?:;+|//(?!@))\s*(.*)$" l))]
      (not-empty (str/trim t)))))

(defn code-geom
  "Parts of a code box: its row (the comment its code starts with), the status of its compilation,
   its parameters. The code itself is written in the code window ({ } in its header, or ⌘↓), not in the patch
   (issue #8, #650)."
  [b]
  (let [ch (if (code-note b) code-row 0)
        y-st (+ hdr ch 13)
        ;; a code box that shows its value has a row for it, under its status: the overlay writes it there
        y-val (when (:shows-value (box-def b)) (+ y-st 15))
        y-par (+ (or y-val y-st) 7)
        ps (code-params b)]
    {:ch ch :y-st y-st :y-val y-val :y-par y-par :params ps :h (+ y-par (* (count ps) param-h) 4)}))

(declare panel-layout)

(def html-size "The size an html box is drawn at until it is given one (issue #146)." [260 150])

(defonce staff-counts (atom {}))   ; box → [its data, its lens, how many staves its continuum draws]

(defn continuum-staves
  "How many staves the continuum of tree box b draws (one a voice, by its lens: #380)."
  [id b]
  (let [[d l n] (get @staff-counts id)]
    (if (and (identical? d (:data b)) (= l (:lens b)))
      n
      (let [n (count (ct/staves (or (mtb/tree-of (:data b)) [:voice]) (:lens b)))]
        (swap! staff-counts assoc id [(:data b) (:lens b) n])
        n))))

(defn box-size
  "The size a canvas, score or html box is drawn at: the one being dragged at its corner, its own
   (:size, issue #40), or the default. For a score only the width counts: its height follows the notation; a
   continuum's default height grows with its staves."
  [id b]
  (let [r (:resize @ui)]
    (if (and r (= (:id r) id))
      [(:w r) (:h r)]
      (or (:size b)
          (case (display-of b)
            :html html-size
            :continuum [cv/W (+ hdr (* 80 (max 1 (continuum-staves id b))))]
            [cv/W cv/H])))))

(def msg-icon-w 15)
(defn msg-icon
  "The symbol of the order a msg box sends (:start, :stop, :rec 4…), as shapes in the box, or nil."
  [t] (shp/order-icon (comp/msg-order t) (+ grip 11) 12))

(defn box-dims [id b]
  (let [t (shown-text (:text b))]
    (cond
      (= :code (display-of b)) [code-w (:h (code-geom b))]
      (panel-layout b) (let [{:keys [w h]} (panel-layout b)] [w h])
      (own-view? b) (let [[w h] (comp/size-of b)] [(+ (grip-of b) w) h])
      (#{:canvas :html :continuum} (display-of b)) (box-size id b)
      (= :score (display-of b)) [(first (box-size id b)) (max 90 (+ hdr 8 (or (get-in @score-cache [id :h]) 70)))]
      ;; any box written `class @name` (patch @, lab~ @, tree @…): its name, then its badge, with room between them
      (comp/at-ref (:text b)) [(+ (box-w t) ref-badge-w (if (= "lab~" (klass t)) mute-w 0)) box-h]
      :else
    (case (klass t)
      "bang" [34 26]
      "loadbang" [(+ (box-w t) 18) box-h]
      "number" [76 box-h]
      ;; its expression, and under it what it gave last (#650)
      "fn" [(max 110 (box-w t)) (+ box-h 16)]
      "msg" [(max 44 (+ grip 14 (if (msg-icon t) msg-icon-w 0) (* 7.6 (count (str/trim (subs (str/trim t) 3)))))) box-h]
      [(box-w t) box-h]))))

(defn box-pos [id b]
  (let [d (:drag @ui)]
    (cond
      ;; several boxes moving together: each from where it started, by the same offset
      (and d (:moved d) (:ids d) (contains? (:ids d) id))
      (let [[x0 y0] (get (:ids d) id)] [(+ x0 (:gx d)) (+ y0 (:gy d))])
      (and d (= (:id d) id) (:moved d)) [(:x d) (:y d)]
      :else [(:x b) (:y b)])))

(defn out-xy [p id o]
  (let [b (get-in p [:boxes id]) [x y] (box-pos id b) [w h] (box-dims id b) [_ n] (io b)]
    [(+ x (port-x w n o) (/ pw 2)) (+ y h)]))

(defn in-xy [p id i]
  (let [b (get-in p [:boxes id]) [x y] (box-pos id b) [w _] (box-dims id b) [n _] (io b)]
    [(+ x (port-x w n i) (/ pw 2)) y]))

;; ───── patching: the same feel in every patcher of Kairotic (the patch, and the patch of a faust~) ─────
;; Wires are curves that leave an outlet downwards and reach an inlet from above; one that goes back up
;; loops out below and above the boxes. An outlet within `reach` of the pointer can be grabbed (it lights
;; up, and the pointer is a cross), and a wire is dropped on the nearest inlet of the box under the
;; pointer, or of an inlet within reach above it. packages/faust-units/assets/view.mjs does the same.

(def reach 10)

(defn wire-d
  "The curve of a wire from an outlet at (x1 y1) to an inlet at (x2 y2), as an SVG path."
  [x1 y1 x2 y2]
  (let [dy (- y2 y1)
        k (if (>= dy 24) (max 16 (* 0.45 dy)) (+ 36 (min 70 (* 0.25 (js/Math.abs (- x2 x1))))))
        r (fn [v] (/ (js/Math.round (* 10 v)) 10))]
    (str "M" (r x1) "," (r y1) " C" (r x1) "," (r (+ y1 k)) " " (r x2) "," (r (- y2 k)) " " (r x2) "," (r y2))))

(defn port-near
  "The outlet (:out) or inlet (:in) of a box in patch p nearest to (x y), within reach: [id k], or nil.
   An outlet is reached from its edge of the box a little inside and a little more outside; an inlet
   the same way from above. Seen from far away, the reach grows with the distance, up to twice."
  [p kind x y]
  (let [best (atom nil) reach (max reach (min (* 2 reach) (/ reach (zoom-now))))]
    (doseq [[id b] (:boxes p)]
      (let [[bx by] (box-pos id b) [w h] (box-dims id b) [ins outs] (io b)
            n (if (= kind :out) outs ins)
            py (if (= kind :out) (+ by h) by)
            dy (if (= kind :out) (- y py) (- py y))]   ; positive: outside the box
        (when (and (pos? n) (<= -4 dy (+ reach 2)) (<= (- bx reach) x (+ bx w reach)))
          (dotimes [k n]
            (let [px (+ bx (port-x w n k) (/ pw 2)) dx (js/Math.abs (- x px))]
              (when (<= dx (+ (/ pw 2) reach))
                (let [d (+ (* dx dx) (* dy dy))]
                  (when (or (nil? @best) (< d (first @best))) (reset! best [d [id k]])))))))))
    (second @best)))

(defn canvas-geom
  "Where a canvas draws its data (d), in the box b (its size: issue #40) or in one of the default size."
  ([d] (cv/geom (or d cv/empty) hdr))
  ([d id b] (cv/geom (or d cv/empty) hdr (box-size id b))))

;; a tree box shown as a score (discussion #30): its own tree, expanded, remembering where each note is
;; written, so its notes edit it directly
(defn own-tree [id b]
  (when-let [t (mtb/tree-of (:data b))] (try (mt/expand-source t id) (catch :default _ nil))))

(defn kept-tree
  "The tree a buffer was kept from, while the buffer has not changed since (its recipe is not stale)."
  [b] (let [r (:recipe b)] (when (and r (not (:stale r))) (:tree r))))

(defn mark-judged!
  "The notes of a drawn score that a judgement wrote on (the analysis layer's :why): red, the stronger the more they
   cost against the others (:cost, as prosody-annotate writes it: --judged, 0.35…1; red is what a rule finds wrong,
   docs/interface.md), and their why on hover. A why with no cost (a rule cac judge finds broken) at full strength."
  [g pieces]
  (let [js (filter :why pieces)
        top (reduce max 0 (keep (fn [p] (when (number? (:cost p)) (:cost p))) js))]
    (doseq [{:keys [id why cost]} js]
      (when-let [el (.querySelector g (str "#" id))]
        (.add (.-classList el) "judged")
        (.setProperty (.-style el) "--judged" (str (if (and (number? cost) (pos? top)) (+ 0.35 (* 0.65 (/ cost top))) 1)))
        (let [tt (js/document.createElementNS "http://www.w3.org/2000/svg" "title")]
          (set! (.-textContent tt) why)
          (.prepend el tt))))))

;; score: Verovio draws the buffer quantized into measures (kairotic.quantize); the SVG node is kept and put back on every repaint
(defn score-entry! [id b]
  (let [tree-box? (= "tree" (box-class (:text b)))
        d0 (if tree-box? cv/empty (canvas-data b))
        ;; a tree shown live, or the tree a buffer was kept from while it is unchanged (its recipe)
        lt (if tree-box? (own-tree id b) (or (live-tree id) (kept-tree b)))
        ;; the layers a box does not show (show-layers, its own) its score hides too: the analysis, its figures under the
        ;; bass (discussion #323); the lyrics, the text under the notes (#192)
        an (shown-layers b)
        hide (when lt (set (filter #(and (not (an %)) (mt/has-layer? lt %)) [:analysis :lyrics])))
        lt (if (seq hide) (mt/without-layers lt hide) lt)
        sw (first (box-size id b))
        ;; the staves, the order of its voices and their clefs: the lens the box shows (discussion #380)
        lz (when (or tree-box? (= "score" (box-class (:text b)))) (:lens b))
        d [d0 lt sw an lz] c (get @score-cache id)]
    (cond
      (and c (= (:key c) d)) c
      (nil? @vrv) nil
      :else
      (try
        (let [tk @vrv scale 30
              ;; a measured tree as it is; a tree without measures, or the strokes of the buffer, quantized (#86)
              {:keys [mei pieces]} (cond
                                     lt (qz/->score (try (ln/through lt lz) (catch :default _ lt)) (str (name id) "-"))
                                     (cv/generic? d0) (sc/->mei-voice (cv/->voice d0) (str (name id) "-"))
                                     :else (qz/->score d0 (str (name id) "-") (:quant d0)))
              g (js/document.createElementNS "http://www.w3.org/2000/svg" "g")]
          (.setOptions tk (clj->js {:pageWidth (js/Math.round (/ (* (- sw 8) 100) scale)) :pageHeight 60000
                                    :adjustPageHeight true :breaks "auto" :scale scale
                                    :header "none" :footer "none" :lyricSize 3.2
                                    :pageMarginTop 24 :pageMarginBottom 12 :pageMarginLeft 20 :pageMarginRight 20}))
          (.loadData tk mei)
          (set! (.-innerHTML g) (.renderToSVG tk 1))
          (mark-judged! g pieces)
          (let [sv (.querySelector g "svg")
                h (if sv (js/parseFloat (.getAttribute sv "height")) 70)
                e {:key d :node g :h (if (js/isNaN h) 70 h) :pieces pieces :anchors nil :from (:from (meta lt))}]
            (swap! score-cache assoc id e)
            e))
        (catch :default ex
          (let [e {:key d :node nil :h 40 :error (or (.-message ex) (str ex))}]
            (swap! score-cache assoc id e)
            e))))))

(defn local-box
  "Box of an SVG element in the coordinates of `ref` (without going through screen pixels,
   which change when the page is zoomed in or out)."
  [el ref]
  (let [b (.getBBox el)
        m (.multiply (.inverse (.getScreenCTM ref)) (.getScreenCTM el))
        tp (fn [x y] (let [q (.createSVGPoint ($ "canvas"))] (set! (.-x q) x) (set! (.-y q) y) (.matrixTransform q m)))
        a (tp (.-x b) (.-y b))
        c (tp (+ (.-x b) (.-width b)) (+ (.-y b) (.-height b)))]
    {:left (.-x a) :top (.-y a) :right (.-x c) :bottom (.-y c) :w (- (.-x c) (.-x a))}))

(defn score-anchors
  "Time ⇄ space anchors of a placed score, in the coordinates of its box."
  [node pieces]
  (when (and node (.querySelector node "svg") (.-isConnected node))
    (->> pieces
         (keep (fn [{:keys [id t]}]
                 (when-let [el (.querySelector node (str "#" id))]
                   (let [head (or (.querySelector el ".notehead") el)
                         r (local-box head node)
                         sys (or (.closest el ".system") el)
                         sr (local-box sys node)]
                     (when (pos? (:w r))
                       {:t t :x (:left r) :y0 (- (:top sr) 6) :y1 (+ (:bottom sr) 6) :right (:right sr)})))))
         (group-by :t)
         (map (fn [[_ as]] (apply min-key :x as)))
         (sort-by :t)
         vec)))

;; ───── live layer: number values, flashes, reading cursors ─────

(defn shown-flat
  "The last thing a box (by its engine id) showed: with the engine running, up to the instant sounding now."
  [f]
  (if (eng/running?)
    (eng/shown-at f (eng/now))
    (last (get-in @eng/rt [:shows f]))))

(defn last-shown "The same, for a box of the current view." [id] (shown-flat (fid id)))

(defn recent? [[at _]] (and at (eng/running?) (< (- (eng/now) at) 0.15)))

(defn cursor-at
  "A vertical line at time t of box `bid` (canvas or score), with dots on what sounds."
  ([p bid t cls dots?] (cursor-at p bid t cls dots? :x nil))
  ([p bid t cls dots? axis] (cursor-at p bid t cls dots? axis nil))
  ([p bid t cls dots? axis pt]
  (when-let [b (get-in p [:boxes bid])]
    (let [[x y] (box-pos bid b) d (canvas-data b)]
      (case (display-of b)
        :canvas
        (cond
          (= axis :path)
          (when pt
            (let [g (canvas-geom d bid b)]
              (str "<circle class=\"sounding\" cx=\"" (+ x (cv/t->x g (first pt))) "\" cy=\"" (+ y (cv/f->y g (second pt))) "\" r=\"6\"></circle>")))
          (= axis :y)
          (let [g (canvas-geom d bid b) cy (+ y (cv/f->y g (max (:ya g) (min t (:yb g)))))]
            (str "<line class=\"" cls "\" x1=\"" (+ x (:x0 g)) "\" x2=\"" (+ x (:x0 g) (:w g)) "\" y1=\"" cy "\" y2=\"" cy "\"></line>"
                 (when dots?
                   (apply str (for [[_ v] (cv/read-along d :y t)]
                                (str "<circle class=\"sounding\" cx=\"" (+ x (cv/t->x g v)) "\" cy=\"" cy "\" r=\"4\"></circle>"))))))
          :else
          (let [g (canvas-geom d bid b) cx (+ x (cv/t->x g (max (:xa g) (min t (:xb g)))))]
                   (str "<line class=\"" cls "\" x1=\"" cx "\" x2=\"" cx "\" y1=\"" (+ y (:y0 g)) "\" y2=\"" (+ y (:y0 g) (:h g)) "\"></line>"
                        (when dots?
                          (apply str (for [[_ f] (cv/read-at d t)]
                                       (str "<circle class=\"sounding\" cx=\"" cx "\" cy=\"" (+ y (cv/f->y g f)) "\" r=\"4\"></circle>")))))))
        :score (when-let [a (sc/t->pos (get-in @score-cache [bid :anchors]) t)]
                  (let [cx (+ x 4 (:x a)) oy (+ y hdr 4)]
                    (str "<line class=\"" cls "\" x1=\"" cx "\" x2=\"" cx "\" y1=\"" (+ oy (max 0 (:y0 a))) "\" y2=\"" (+ oy (:y1 a)) "\"></line>")))
        nil)))))

(def param-x0 96)

;; ───── own view of a component: its :view template filled by :derive (or what :draw returns),
;;       from the last thing it showed ─────

(defn ctl-shown [id] (second (last-shown id)))

(defn ctl-m*
  "What :derive, :draw and :gesture receive, for box b known to the engine as f."
  [f b]
  (let [[w h] (comp/size-of b)]
    {:id f :shown (second (shown-flat f)) :state (get-in @eng/rt [:states f]) :args (comp/args-for (box-def b) (:text b))
     :text (:text b) :data (:data b) :w w :h h}))

(defn ctl-m [id b] (ctl-m* (fid id) b))

(defn ctl-shapes*
  "The shapes of a component's own view: :view filled with its holes, or :draw."
  [m b]
  (let [d (box-def b)]
    (cond
      (some? (:view d))
      (let [derived (if-let [f (:derive d)] (f m) {})]
        (shp/fill (:view d) (merge (when (map? (:args m)) (:args m)) (select-keys m [:shown :w :h]) derived)))
      (fn? (:draw d)) ((:draw d) m)
      :else [])))

(defn shapes-at
  "The SVG of the own view of box b (engine id f) with its top-left corner at x y."
  [f b x y]
  (let [shape-list (try (ctl-shapes* (ctl-m* f b) b)
                        (catch :default e [[:text {:x 4 :y 14 :fill :kairos :size 10} (str "✗ " (or (.-message e) e))]]))]
    (str "<g class=\"shapes\" transform=\"translate(" x "," y ")\">" (shp/svg shape-list) "</g>")))

(defn press-flash
  "The button just pressed (or whose message just came in) of a box with :on-press, lit for a moment."
  [f b x y]
  (let [[_ k :as sh] (shown-flat f)]
    (when (and (:on-press (box-def b)) (some? k) (recent? sh))
      (when-let [hs (seq (shp/only-hit (ctl-shapes* (ctl-m* f b) b) k))]
        (str "<g class=\"shapes press-flash\" transform=\"translate(" x "," y ")\">" (shp/svg hs) "</g>")))))

(defn ctl-overlay
  "The own view of a component, and the part of it under (or near) the pointer, highlighted."
  [id b x y]
  (str (shapes-at (fid id) b (+ x (grip-of b)) y)
       (press-flash (fid id) b (+ x (grip-of b)) y)
       (when-let [[hid k] (:hover-hit @ui)]
         (when (= hid id)
           (let [hs (try (shp/only-hit (ctl-shapes* (ctl-m id b) b) k) (catch :default _ nil))]
             (when (seq hs)
               (str "<g class=\"shapes hit-hover\" transform=\"translate(" (+ x grip) "," y ")\">" (shp/svg hs) "</g>")))))))

;; ───── panels: a sub-patch seen from outside shows the boxes presented inside it ─────

(defn child-dims
  "Size of a box in presentation: its own view, or a small chip with its text."
  [b]
  (if (own-view? b) (comp/size-of b) [(box-w (:text b)) box-h]))

(def panel-pad 4)

(defn panel-layout
  "The presented boxes of a sub-patch box and the size of its panel, or nil if none is presented."
  [b]
  (when (comp/subpatch? b)
    (let [inner (eng/inner-patch b)
          kids (vec (for [[cid cb] (sort-by (fn [[k _]] (box-num k)) (:boxes inner))
                          :let [[px py] (:present cb)] :when px]
                      (let [[w h] (child-dims cb)] {:id cid :b cb :x px :y py :w w :h h})))]
      (when (seq kids)
        {:kids kids
         :w (max (box-w (shown-text (:text b))) (+ (* 2 panel-pad) (apply max (map (fn [k] (+ (:x k) (:w k))) kids))))
         :h (+ hdr (* 2 panel-pad) (apply max (map (fn [k] (+ (:y k) (:h k))) kids)))}))))

(defn kid-origin [x y k] [(+ x panel-pad (:x k)) (+ y hdr panel-pad (:y k))])

(defn panel-svg
  "The fixed part of a panel: its header and, for each presented box, a hit area or a chip."
  [id b w]
  (let [{:keys [kids]} (panel-layout b) idn (esc (name id))]
    (str "<rect class=\"head\" x=\"0.5\" y=\"0.5\" width=\"" (- w 1) "\" height=\"" (- hdr 1) "\"></rect>"
         "<text class=\"lbl\" x=\"8\" y=\"14\">" (if (and (line-ref? b) (= (shown-text (:text b)) (:text b))) (marked-ref (:text b)) (esc (shown-text (:text b)))) (when (not= (shown-text (:text b)) (:text b)) (str "<title>" (esc (:text b)) "</title>")) "</text>"
         (apply str
                (for [k kids :let [[kx ky] (kid-origin 0 0 k)]]
                  (if (own-view? (:b k))
                    (str "<rect class=\"pres-area\" data-box=\"" idn "\" data-kid=\"" (esc (name (:id k))) "\" x=\"" kx "\" y=\"" ky
                         "\" width=\"" (:w k) "\" height=\"" (:h k) "\"><title>" (esc (:text (:b k))) "</title></rect>")
                    (str "<rect class=\"chip\" x=\"" kx "\" y=\"" ky "\" width=\"" (:w k) "\" height=\"" (:h k) "\" rx=\"3\"></rect>"
                         "<text x=\"" (+ kx 8) "\" y=\"" (+ ky 16) "\">" (esc (:text (:b k))) "</text>")))))))

(defn panel-overlay
  "The live part of a panel: the own views of its presented boxes."
  [id b x y]
  (apply str (for [k (:kids (panel-layout b)) :when (own-view? (:b k)) :let [[kx ky] (kid-origin x y k)]]
               (let [f (eng/flat-id (conj (engine-path) id) (:id k))]
                 (str (shapes-at f (:b k) kx ky) (press-flash f (:b k) kx ky))))))

;; ───── presentation mode: only the presented boxes, at their presentation places ─────

(defonce pres-mode (atom false))   ; or {box [x y]}: the boxes to present and where, for a view the patch does not write

(defn present-at "Where box id is presented, [x y], or nil if it is not." [id b]
  (if (map? @pres-mode) (get @pres-mode id) (:present b)))

(defn view-box
  "A box as it is placed on screen: in presentation, at its presentation place."
  [id b]
  (if-let [[x y] (when @pres-mode (present-at id b))] (assoc b :x x :y y) b))

(defn scene-of
  "The patch that is drawn: in presentation, only its presented boxes, without lines; never the boxes
   that define components (they are in the Components tab, issue #8)."
  [p]
  (if @pres-mode
    {:boxes (into (sorted-map) (for [[id b] (:boxes p) :when (and (present-at id b) (not (definition? b)))] [id (view-box id b)])) :lines []}
    (update p :boxes without-definitions)))

(defn presentation
  "Switches the patch between editing and presentation (only the presented boxes, where the performer sees them).
   (presentation {:b2 [0 0] :b7 [0 260]}) presents those boxes there and writes nothing in the patch: a view of it."
  ([] (presentation (not @pres-mode)))
  ([on]
   (reset! pres-mode (if (map? on) on (boolean on)))
   ;; in presentation nothing is selected (issue #57)
   (when on (swap! ui assoc :sel nil :insp nil :nsel nil :tsel nil :marquee nil))
   (.toggle (.-classList ($ "canvas-wrap")) "pres" (boolean @pres-mode))
   (.toggle (.-classList ($ "pres-toggle")) "on" (boolean @pres-mode))
   (set! (.-textContent ($ "pres-toggle")) (if @pres-mode "Edit" "Present"))
   (swap! ui assoc :sel nil :nsel nil)
   (render-all!)
   @pres-mode))

(declare code-win-box)

(defn value-gist
  "A value in one short line: a tree by its summary, anything else as it is written."
  [v]
  (if (mt/tree? v) (str (mt/summary v)) (let [s (pr-str v)] (if (> (count s) 40) (str (subs s 0 40) "…") s))))

(defn code-view
  "SVG of a code box: the source text, the status of its compilation and its parameters."
  [id b w]
  (let [d (box-def b) idn (esc (name id))
        {:keys [ch y-st y-par params]} (code-geom b)
        source (str (get-in b [:data :source]))
        open? (= id (code-win-box))
        r (cbox/compiled (:language d) source)
        inf (:info r)
        [st cls] (case (:status r)
                   :empty ["empty · { } to write" "st-wait"]
                   :compiling ["compiling…" "st-wait"]
                   :ok [(str "✓ " (or (:summary inf) "ready")) "st-ok"]
                   :error [(str "✗ " (first (str/split-lines (str (:error r))))) "st-err"]
                   ["" "st-wait"])]
    (str (when (pos? ch)
           (let [shown (code-note b)]
             (str "<svg x=\"2\" y=\"" hdr "\" width=\"" (- w 4) "\" height=\"" ch "\" overflow=\"hidden\">"
                  "<rect class=\"code-area note" (when open? " open") "\" data-box=\"" idn "\" x=\"0\" y=\"0\" width=\"" (- w 4) "\" height=\"" ch "\">"
                  "<title>{ } in its header (or ⌘↓) opens its code</title></rect>"
                  "<text class=\"code note\" xml:space=\"preserve\" x=\"6\" y=\"15\">"
                  (esc (if (> (count shown) 34) (str (subs shown 0 34) "…") shown))
                  "</text>"
                  "</svg>")))
         "<text class=\"lbl " cls "\" x=\"8\" y=\"" y-st "\">" (esc (if (> (count st) 52) (str (subs st 0 52) "…") st))
         (when (= :error (:status r)) (str "<title>" (esc (:error r)) "</title>")) "</text>"
         (apply str (map-indexed
                     (fn [i p]
                       (let [y (+ y-par (* i param-h))]
                         (str "<text class=\"lbl pname\" x=\"8\" y=\"" (+ y 12) "\">" (esc (:label p)) "</text>"
                              "<rect class=\"param" (when (#{"button" "checkbox"} (:type p)) " button") "\" data-box=\"" idn "\" data-param=\"" (esc (:label p))
                              "\" x=\"" param-x0 "\" y=\"" (+ y 3) "\" width=\"" (- w param-x0 64) "\" height=\"11\" rx=\"2\"></rect>"
                              ;; its value (drawn on top, in the live layer): a double-click there types it (issue #32)
                              (when-not (#{"button" "checkbox"} (:type p))
                                (str "<rect class=\"pval-hit\" data-box=\"" idn "\" data-param=\"" (esc (:label p))
                                     "\" x=\"" (- w 62) "\" y=\"" (+ y 1) "\" width=\"58\" height=\"15\">"
                                     "<title>Double-click to type a value</title></rect>")))))
                     params)))))

(defn param-value [id b p]
  (let [v (when-let [nd (eng/node (fid id))] (get @(:values nd) (:label p)))]
    (if (number? v) v (:init p))))

(defn params-overlay
  "Fill and value of the parameters of a code box (they change while it sounds)."
  [id b x y w]
  (let [{:keys [y-par params]} (code-geom b) tw (- w param-x0 64)]
    (apply str (map-indexed
                (fn [i p]
                  (let [v (param-value id b p)
                        u (if (> (:max p) (:min p)) (/ (- v (:min p)) (- (:max p) (:min p))) (if (pos? v) 1 0))
                        yy (+ y y-par (* i param-h))]
                    (str "<rect class=\"pfill\" x=\"" (+ x param-x0) "\" y=\"" (+ yy 3) "\" width=\"" (* tw (max 0 (min 1 u))) "\" height=\"11\" rx=\"2\"></rect>"
                         "<text class=\"pval\" x=\"" (+ x (- w 8)) "\" y=\"" (+ yy 12) "\" text-anchor=\"end\">" (cv/fmt v) "</text>")))
                params))))

;; ───── layers (Study 26): marks anchored to boxes or to the paper, and projections ─────

(defn view-name "Where the patch is seen now: :patch or :present (the presentation)." [] (if @pres-mode :present :patch))

(defn layer-shown? [p lid] (contains? (get-in p [:layers lid :show] #{:patch :present}) (view-name)))

(defn resolve-anchor
  "Where an anchor is on screen now: [x y], or nil if its box is not drawn (not presented, or gone)."
  [p [a x y]]
  (if (= a :patch)
    [x y]
    (when-let [b (get-in p [:boxes a])]
      ;; in the presentation a box is where it is presented, and one that is not presented is not there
      (when-let [b (if @pres-mode (when (present-at a b) (view-box a b)) b)]
        (let [[bx by] (box-pos a b)] [(+ bx x) (+ by y)])))))

(defn mark-points
  "The points of a mark on screen, or nil if one of them is not (then the mark is not drawn)."
  [p m]
  (let [ps (map (fn [a] (resolve-anchor p a)) (if (#{:text :image} (:kind m)) [(:at m)] (:pts m)))]
    (when (every? some? ps) (vec ps))))

(defn mark-svg [p id m]
  (when-let [ps (mark-points p m)]
    (let [r (fn [v] (/ (js/Math.round (* 10 v)) 10)) pts (str/join " " (map (fn [[x y]] (str (r x) "," (r y))) ps))
          idn (esc (name id))]
      (case (:kind m)
        :line (str "<polyline class=\"amark\" data-mark=\"" idn "\" points=\"" pts "\"></polyline>")
        :arrow (let [[[x1 y1] [x2 y2]] ps a (js/Math.atan2 (- y2 y1) (- x2 x1)) L 11
                     h (fn [d] [(- x2 (* L (js/Math.cos (+ a d)))) (- y2 (* L (js/Math.sin (+ a d))))])]
                 (str "<line class=\"amark\" data-mark=\"" idn "\" x1=\"" (r x1) "\" y1=\"" (r y1) "\" x2=\"" (r x2) "\" y2=\"" (r y2) "\"></line>"
                      "<polygon class=\"ahead\" points=\"" (str/join " " (map (fn [[x y]] (str (r x) "," (r y))) [[x2 y2] (h 0.4) (h -0.4)])) "\"></polygon>"))
        :text (let [[[x y]] ps] (str "<text class=\"atext\" data-mark=\"" idn "\" x=\"" (r x) "\" y=\"" (r y) "\">" (esc (:txt m)) "</text>"))
        :image (let [[[x y]] ps] (str "<image class=\"aimage\" data-mark=\"" idn "\" x=\"" (r x) "\" y=\"" (r y) "\" width=\"" (:w m) "\" height=\"" (:h m) "\" href=\"" (esc (:src m)) "\"></image>"))
        ""))))

(defn projection-svg
  "The view of box id drawn again in rect, from what it shows now (its :draw or :view at that size)."
  [p id {[x y w h] :rect}]
  (when-let [b (get-in p [:boxes id])]
    (when (own-view? b)
      (let [sh (try (ctl-shapes* (assoc (ctl-m* (fid id) b) :w w :h h) b)
                    (catch :default e [[:text {:x 8 :y 18 :fill :kairos :size 11} (str "✗ " (or (.-message e) e))]]))]
        (str "<g class=\"proj shapes\" transform=\"translate(" x "," y ")\">" (shp/svg sh) "</g>")))))

(defn as-dragged
  "Mark id as it is while it is being moved with the Annotate bar (all of it, or one end), else m."
  [id m]
  (let [{:keys [kind x0 y0 x y end] did :id} (:adraw @ui)]
    (if (and (= :move kind) (= did id) (number? x))
      (let [dx (- x x0) dy (- y y0)]
        (if (some? end)
          (update-in m [:pts end] (fn [[a px py]] [a (+ px dx) (+ py dy)]))
          (shift-mark m dx dy)))
      m)))

(defn layers-svg
  "The layers of patch p that go at z (:over or :under the boxes), as seen now."
  [p z]
  (let [ls (filter (fn [[lid l]] (and (= z (:z l)) (layer-shown? p lid))) (sort-by key (:layers p)))
        on (set (map first ls))]
    (str (apply str (for [[id pr] (:projections p) :when (on (:layer pr))] (projection-svg p id pr)))
         (apply str (for [[id m] (:marks p) :when (on (:layer m))] (mark-svg p id (as-dragged id m)))))))

(declare annot-preview render-annot-bar!)
;; html boxes (issue #146), in 19-html.cljs
(declare html-slot-svg html-save-focus! mount-html-slots! refresh-html-boxes!)

(defn render-layers! []
  (let [p (current) under ($ "layers-under") over ($ "layers-over")]
    (when under (set! (.-innerHTML under) (layers-svg p :under)))
    (when over (set! (.-innerHTML over) (str (layers-svg p :over) (annot-preview))))
    (render-annot-bar!)))

(defonce probe-hooks
  ;; probes on wires (page 26-probes): is a wire probed, and the labels of the probes of a patch
  (atom {:probed? (constantly false) :labels (constantly "")}))

;; ───── a follow box on the continuum of the tree it follows (discussions #204, #308): the notes it found, the ones
;;       skipped, where the performer is (a line through it), the wires that went on ─────

(defn follow-overlay!
  "Marks, on the continuum of each tree box a follow box follows, what that follow box shows. Only classes and one
   line change: the drawing itself stays."
  []
  (let [scene ($ "scene")]
    (doseq [[id b] (:boxes (current)) :when (= "follow" (box-class (:text b)))]
      (when-let [[_ sh] (last-shown id)]
        (when-let [from (some-> (:from sh) local-id)]
          (when-let [root (.querySelector scene (str "g.ct-root[data-box=\"" (esc (name from)) "\"]"))]
            (let [key (pr-str (select-keys sh [:on :played :skipped :now :fired]))]
              (when (not= key (aget root "kairoticFollow"))
                (aset root "kairoticFollow" key)
                (let [on (:on sh)]
                  (doseq [el (array-seq (.querySelectorAll root ".ct-head[data-id]"))]
                    (let [nid (.getAttribute el "data-id") cl (.-classList el)]
                      (.toggle cl "ct-found" (boolean (and on (contains? (:played sh) nid))))
                      (.toggle cl "ct-skipped" (boolean (and on (contains? (:skipped sh) nid))))
                      (.toggle cl "ct-now" (boolean (and on (= nid (:now sh)))))))
                  (doseq [el (array-seq (.querySelectorAll root ".ct-wire[data-wire]"))]
                    (.toggle (.-classList el) "ct-fired" (boolean (and on (contains? (:fired sh) (.getAttribute el "data-wire"))))))
                  (some-> (.querySelector root ".ct-cursor") .remove)
                  (when-let [h (and on (:now sh) (.querySelector root (str ".ct-head[data-id=\"" (esc (:now sh)) "\"]")))]
                    (let [ln (js/document.createElementNS "http://www.w3.org/2000/svg" "line") x (.getAttribute h "cx")]
                      (doseq [[k v] [["class" "ct-cursor"] ["x1" x] ["x2" x] ["y1" "6"] ["y2" (str (- (second (box-dims from (get-in (current) [:boxes from]))) hdr 6))]]]
                        (.setAttribute ln k v))
                      (.insertBefore root ln (.-firstChild root)))))))))))))

(defonce code-only?
  ;; the patch hidden, the code taking the whole work (live coding, #407): while so, the patch is not drawn
  (atom false))

(defn render-overlay!* []
  (let [p (scene-of (current))
        on (eng/running?)
        ;; what each box draws over itself, in its own slot (issue #166)
        own (for [[id b] (:boxes p) :let [kc (box-class (:text b)) [x y] (box-pos id b) [w h] (box-dims id b)]]
              [id (str
                (case kc
                  "number" (let [v (or (second (last-shown id)) (get-in @eng/rt [:states (fid id)])
                                       (eng/num-of (first (eng/args-of (:text b)))) 0)]
                             (str "<text class=\"value\" x=\"" (+ x grip 8) "\" y=\"" (+ y 16) "\">▸ " (esc (if (number? v) (cv/fmt v) (pr-str v))) "</text>"))
                  ("msg" "bang") (when (recent? (last-shown id))
                                   (str "<rect class=\"flash\" x=\"" (+ x grip) "\" y=\"" y "\" width=\"" (- w grip) "\" height=\"" h "\" rx=\"3\"></rect>"))
                  ("faust~") (params-overlay id b x y w)
                  "fn" (when-let [[_ v] (last-shown id)]
                         ;; what it gave last, under its expression, as natto shows the value of a pane
                         (str "<text class=\"value\" x=\"" (+ x grip 8) "\" y=\"" (+ y box-h 12) "\">→ "
                              (esc (value-gist v)) "</text>"))
                  ("reader" "canvas") nil
                  (when (own-view? b) (ctl-overlay id b x y)))
                (when (panel-layout b) (panel-overlay id b x y)))])
        ;; reading cursors are drawn over everything: they belong to the canvas they read, not to the reader
        parts (for [[id b] (:boxes p) :let [kc (box-class (:text b))]]
                (case kc
                  "reader" (when on
                             (when-let [[_ {:keys [t from axis pt]}] (last-shown id)]
                               (when-let [from (and from (number? t) (local-id from))] (cursor-at p from t "cur" true (or axis :x) pt))))
                  ("canvas" "score" "roll") (when on
                                       (when-let [[at {:keys [t]}] (last-shown id)]
                                         (when (and (number? t) (< (- (eng/now) at) 2)) (cursor-at p id t "cur2" false))))
                  nil))]
    (render-layers!)
    (refresh-html-boxes!)
    (follow-overlay!)
    (let [scene ($ "scene")]
      (doseq [[id html] own]
        (when-let [slot (.querySelector scene (str "g.live[data-live=\"" (esc (name id)) "\"]"))]
          ;; only when it changed (a new scene makes new slots)
          (when (not= html (aget slot "kairoticLive")) (aset slot "kairoticLive" html) (set! (.-innerHTML slot) html)))))
    (set! (.-innerHTML ($ "cursors"))
          (str (apply str parts)
               (when-not @pres-mode ((:labels @probe-hooks) p))
               ;; in presentation the readers are usually hidden, but their cursors still show on the canvases
               (when (and @pres-mode on)
                 (apply str (for [[id b] (:boxes (current))
                                  :when (and (= "reader" (box-class (:text b))) (not (get-in p [:boxes id])))]
                              (when-let [[_ {:keys [t from axis pt]}] (last-shown id)]
                                (when-let [from (and from (number? t) (local-id from))]
                                  (cursor-at p from t "cur" true (or axis :x) pt))))))))))

(defn render-overlay!
  "What the boxes draw over themselves; nothing while the patch is hidden (code-only)."
  [] (when-not @code-only? (render-overlay!*)))

;; ───── the header of a box with data: ⇄ shows it in its next view, { } opens its data as text in the
;;       code window (discussion #30) ─────

(defn next-view
  "The view after the one a box shows now, if its class has more than one."
  [b]
  (let [vs (vec (comp/views-of b)) cur (view-of b)]
    (when (> (count vs) 1)
      (nth vs (mod (inc (or (first (keep-indexed (fn [i v] (when (= v cur) i)) vs)) 0)) (count vs))))))

(defn ghost-of
  "The ghost of box id on screen (#650), if it has one: {:why … :data …}."
  [id] (let [{:keys [path boxes]} @ghost] (when (= path (cmd-path)) (get boxes id))))

;; the futurible chosen with the keys (#172), as in the suggestions of the field of a new box: ← → ↑ ↓ move it,
;; Enter or Tab keeps it, Esc lets it go (05-gestures.cljs)
(defonce ghost-focus (atom nil))

(defn focused-ghost "The futurible on screen the keys have chosen, if any." []
  (let [f @ghost-focus] (when (and f (:new (ghost-of f))) f)))

(declare grove-out)

(defn header-chips
  "[[kind label title on?] …] for the header of a box: from right to left."
  [id b]
  (let [g (ghost-of id)
        nv (next-view b)
        t (case (box-class (:text b)) "tree" (mtb/tree-of (:data b)) "score" (live-tree id) nil)
        an (contains? (shown-layers b) :analysis)
        ly (contains? (shown-layers b) :lyrics)]
    (cond-> (if g
              ;; a ghost (#650): what it would be, with what made it; ✓ writes it, ✕ forgets it
              [[:discard "✕" (str "Discard the ghost, writing nothing: (discard! " id ")")]
               [:keep "✓ keep" (str "Ghost: " (:why g) ". Keep it, as one event of the history: (keep! " id ")") true]]
              [])
      ;; what was changed by hand in it since it came made; ? how many the layer no longer agrees with
      (seq (when (= "tree" (box-class (:text b))) (touched id (:data b))))
      (conj (let [rs (touched id (:data b)) q (count (filter #(= :asked (:state %)) rs))]
              [:touches (str "✎ " (count rs) (when (pos? q) (str " · " q "?")))
               (str (count rs) " changed by hand since it came made" (when (pos? q) (str ", " q " where the layer now says another thing")) ": (retouches " id "). A click goes through them.")]))
      ;; its code or its data as text (#650: a code box too, whose code no longer shows in the patch)
      (comp/source-of b)
      (conj [:code "{ }" (str (if (= :code (display-of b)) "Its code" "Its data as text") ", in the code window (⌘↓ too): (source " id ")") (= id (code-win-box))])
      nv (conj [:view (str "⇄ " (name nv)) (str "Show it as " (name nv) ": (view " id " " nv ")")])
      ;; a camera on a tree: what it shows fixed as a tree box of its own (#650, a grove @'s output)
      (and (#{"score" "roll"} (box-class (:text b))) (live-tree id))
      (conj [:bake "✓ tree" (str "Keep what it shows as a new tree box, which the trees upstream no longer change: (bake! " id ")")])
      ;; a tree with an analysis (figures under its bass…): this box shows it, or not — its own (show-layers)
      (and t (mt/has-layer? t :analysis))
      (conj [:analysis "analysis" (str (if an "Hide" "Show") " its analysis (the figures under the bass, degrees, keys) in its score and its code: (show-layers " id (when-not an " :analysis") ")") an])
      ;; a tree that sings a text: its syllables under the notes, shown or hidden — its own
      (and t (mt/has-layer? t :lyrics))
      (conj [:lyrics "lyrics" (str (if ly "Hide" "Show") " the text it sings (its syllables under the notes) in its score and its code: (show-layers " id
                                   (apply str (map #(str " " (pr-str %)) (sort (if ly (disj (shown-layers b) :lyrics) (conj (shown-layers b) :lyrics))))) ")") ly]))))

(def chip-ch 6.4)   ; width of a character of a chip (10.5px mono)

(defn chips-svg
  "The chips drawn from the right edge `x1` of the header; returns [svg width]."
  [id chips x1]
  (reduce (fn [[acc right] [kind label title on]]
            (let [cw (+ 10 (* chip-ch (count label))) x (- right cw)]
              [(str acc "<g class=\"hchip" (when on " on") "\" data-chip=\"" (name kind) "\" data-box=\"" (esc (name id)) "\">"
                    "<rect x=\"" x "\" y=\"3\" width=\"" cw "\" height=\"" (- hdr 6) "\" rx=\"3\"></rect>"
                    "<text x=\"" (+ x (/ cw 2)) "\" y=\"" (- hdr 6) "\" text-anchor=\"middle\">" (esc label) "</text>"
                    "<title>" (esc title) "</title></g>")
               (- x 4)]))
          ["" x1] chips))

(defonce summaries (js/WeakMap.))   ; tree → its summary: a tree does not change, so a redraw need not walk it again

(defn summary-of
  "(mt/summary t), remembered for this very tree (a redraw of the patch read every tree and score header again)."
  [t]
  (if (or (map? t) (vector? t))
    (or (.get summaries t) (let [s (mt/summary t)] (.set summaries t s) s))
    (mt/summary t)))

(defn box-header [id b w]
  (let [tree-box? (= "tree" (box-class (:text b)))
        [chips x1] (chips-svg id (header-chips id b) (- w 4))
        ;; what does not fit between the text and the chips is left out, from its end, by its parts
        room (- x1 16 (* chip-ch (count (:text b))))
        fits (fn [s] (loop [ps (str/split (str s) #" · ")]
                       (cond (empty? ps) "" (<= (* chip-ch (count (str/join " · " ps))) room) (str/join " · " ps) :else (recur (pop (vec ps))))))]
    (str "<rect class=\"head\" x=\"0.5\" y=\"0.5\" width=\"" (- w 1) "\" height=\"" (- hdr 1) "\"></rect>"
         "<text class=\"lbl\" x=\"8\" y=\"14\">" (esc (:text b)) "</text>"
         "<text class=\"lbl info\" x=\"" (- x1 (if (seq chips) 2 4)) "\" y=\"14\" text-anchor=\"end\">"
         (esc (fits (cond
                (= :code (display-of b)) (str (:language (box-def b)))
                tree-box? (if-let [t (mtb/tree-of (:data b))] (summary-of t) "empty")
                ;; a score holds no music: the tree it shows, or nothing yet
                (#{"score" "roll"} (box-class (:text b))) (if-let [t (live-tree id)] (str "tree · " (summary-of t)) "no tree yet: send it one")
                (= :html (display-of b)) (let [n (hic/outlets (hic/view-of (:data b)))] (str n (if (= 1 n) " outlet" " outlets")))
                :else (cond
                        (live-tree id) (str "tree · " (summary-of (live-tree id)) " · (keep! " id ")")
                        (kept-tree b) (str "kept · " (summary-of (kept-tree b))
                                           (when-let [f (:from (:recipe b))] (str " · from " f)))
                        :else (str (when (= :score (display-of b)) (if (cv/generic? (canvas-data b)) "approx. · " (str "quantized" (when (:quant (canvas-data b)) " (quant)") " · alt-click: divisions, ⌥⌘: starts a bar · "))) (cv/summary (canvas-data b))
                                   (when (:recipe b) (str " · changed since kept (remake! " id ")"))))))) "</text>"
         chips)))

(declare gesture! line-name)

(def ghost-chips-w "The room ✓ ✕ take beside a futurible without a header." 40)

(defn ghost-slot-w
  "How wide the place of a futurible is in its row (#172): the box, its ✓ ✕ if it has no header, and room for its why."
  [w header?] (max 120 (+ w (if header? 0 ghost-chips-w))))

(def why-ch 5.9)   ; width of a character of a futurible's why (10px)

(defn why-lines
  "A futurible's why in at most two lines of n characters, by words, the second ending in … if it is cut."
  [why n]
  (let [ws (str/split (str/trim why) #"\s+")
        fill (fn [ws] (loop [l "" ws ws]
                        (let [w (first ws) l2 (if (= l "") w (str l " " w))]
                          (if (and w (or (= l "") (<= (count l2) n))) (recur l2 (rest ws)) [l ws]))))
        [l1 more] (fill ws) [l2 rest*] (fill more)
        l2 (if (seq rest*) (str (subs l2 0 (max 0 (min (count l2) (dec n)))) "…") l2)]
    (remove str/blank? [(if (> (count l1) n) (str (subs l1 0 (dec n)) "…") l1) l2])))

(defn ghost-new-svg
  "What a box a ghost would add (a futurible, #172) shows besides itself: its why under it, in two lines at most (all
   of it in its tooltip), and ✓ ✕ to the right of it when it has no header to hold them."
  [id b w h header?]
  (let [g (ghost-of id) why (str (:why g))
        n (js/Math.floor (/ (ghost-slot-w w header?) why-ch))
        lines (why-lines why n)
        ;; the one chosen with the keys shows all of its why
        lines (if (= id (focused-ghost)) (why-lines why (* n 3)) lines)
        [chips left] (when-not header?
                       (chips-svg id [[:discard "✕" (str "Discard the futuribles, writing nothing: (discard!) or Esc")]
                                      [:keep "✓" (str (:why g) ". Keep it, with its wire, as one event of the history: (keep! " id ")") true]] 0))]
    (str (when (seq why)
           (str "<text class=\"ghost-why\" y=\"" (+ h 12) "\"><title>" (esc why) "</title>"
                (apply str (map-indexed (fn [i l] (str "<tspan x=\"0\" dy=\"" (if (zero? i) 0 12) "\">" (esc l) "</tspan>"))
                                        lines))
                "</text>"))
         (when (seq chips)
           (str "<g class=\"ghost-chips\" transform=\"translate(" (- (+ w 4) left) "," (/ (- h hdr) 2) ")\">" chips "</g>")))))

;; the lines entered through the @name of a box (18-lines.cljs, enter-line): the way back, shown in the crumbs
(defonce trail (atom []))   ; [{:lid line :line name :path view-path :box id :to the line entered} …]

(defn live-trail
  "The way down to the line on screen, as far as it is still true (a tab chosen by hand forgets it)."
  []
  (let [t @trail]
    (if (and (seq t) (not= (:to (peek t)) (active-line))) (do (reset! trail []) []) t)))

(defn render-crumbs!
  "Where the patch on screen is: work › :b5 patch voice › …"
  []
  (let [path @view-path root (root-patch) trail (live-trail)]
    (set! (.-innerHTML ($ "crumbs"))
          (if (and (empty? path) (empty? trail))
            ""
            (str (apply str (map-indexed
                             (fn [i {:keys [line box]}]
                               (str (when (pos? i) " › ") "<button data-back=\"" (- (count trail) i) "\" title=\"Back to the line "
                                    (esc line) " (Esc, ⌘/Ctrl+↑)\">" (esc line) "</button>"
                                    " › " (esc (str box))))
                             trail))
                 (when (seq trail) (str " › <span class=\"here\">" (esc (line-name (active-line))) "</span>" (when (seq path) " › ")))
                 (when (seq path)
                   (str "<button data-up=\"" (count path) "\">" (if (seq trail) (esc (line-name (active-line))) "work") "</button>"
                 (apply str (map-indexed
                             (fn [i id]
                               (let [b (get-in (patch-in root (take i path)) [:boxes id])
                                     label (esc (str id " " (:text b)))]
                                 (str " › " (if (= i (dec (count path)))
                                              (str "<span class=\"here\">" label "</span>")
                                              (str "<button data-up=\"" (- (count path) i 1) "\">" label "</button>")))))
                             path)))))))))

;; ───── Present with boxes selected (issue #42): those not in the presentation yet can join it, where they are ─────

(defn pres-ask-el []
  (or ($ "pres-ask")
      (let [el (js/document.createElement "div")]
        (set! (.-id el) "pres-ask")
        (set! (.-className el) "perform-pop")
        (set! (.-hidden el) true)
        (.appendChild (.-body js/document) el)
        (.addEventListener el "click"
          (fn [e]
            (when-let [a (.. e -target -dataset -pres)]
              (set! (.-hidden el) true)
              (case a
                "cancel" nil
                "all" (gesture! "(presentation true)")
                (do (gesture! (str "(present-in-place " a ")"))
                    (gesture! "(presentation true)"))))))
        el)))

(defn unpresented-selection
  "The selected boxes that are not in the presentation yet."
  []
  (let [p (current)] (vec (sort (filter (fn [id] (and (get-in p [:boxes id]) (not (get-in p [:boxes id :present])))) (sel-ids))))))

(defn ask-present-selection!
  "Asks whether the selected boxes `ids` should join the presentation, where they are in the patch."
  [ids]
  (let [el (pres-ask-el) n (count ids)]
    (set! (.-innerHTML el)
          (str "<p><b>Present</b> · " (if (= 1 n) "the selected box is" (str "the " n " selected boxes are"))
               " not in the presentation yet. Present " (if (= 1 n) "it" "them") " where " (if (= 1 n) "it is" "they are") " in the patch?</p>"
               "<div class=\"pp-actions\">"
               "<button class=\"act primary\" data-pres=\"" (esc (str/join " " ids)) "\">Present the selection</button>"
               "<button class=\"act\" data-pres=\"all\">Present without " (if (= 1 n) "it" "them") "</button>"
               "<button class=\"act\" data-pres=\"cancel\">Cancel</button>"
               "</div>"))
    (set! (.-hidden el) false)))

(.addEventListener ($ "pres-toggle") "click"
  (fn [_]
    (let [ids (when-not @pres-mode (unpresented-selection))]
      (if (seq ids)
        (ask-present-selection! ids)
        (do (set! (.-hidden (pres-ask-el)) true)
            (gesture! (str "(presentation " (not @pres-mode) ")")))))))

(.addEventListener ($ "crumbs") "click"
  (fn [e] (if-let [n (.. e -target -dataset -back)]
            (gesture! (str "(back-line " n ")"))
            (when-let [n (.. e -target -dataset -up)] (gesture! (str "(up " n ")"))))))

(declare render-inspector! render-inspector-now!)

(declare place-preludes!)

;; ───── a tree as a continuum (discussion #217): kairotic.continuum draws it; its clef, key signature and meter are
;; Verovio's, scaled onto its staff after the scene is drawn ─────

(defonce my-takes (atom {}))   ; box → takes kept "only for me" (22-learn's way: in this browser), see 19-files

(defonce ct-trees (atom {}))   ; box → [its data, my takes, the tree drawn]: the same tree while they stay the same

(declare continuum-tree*)

(defn continuum-tree
  "The tree a continuum box draws: its own, with the takes kept only for me beside the work's. The same tree while
   its data and takes stay the same, so what the drawing keeps beside it (kairotic.continuum) is used again when it
   is zoomed, panned or a note selected (#650)."
  [id b]
  (let [d (:data b) mine (get @my-takes id) [d0 m0 t0] (get @ct-trees id)]
    (if (and (some? d0) (identical? d d0) (= mine m0))
      t0
      (let [t (continuum-tree* id b)]
        (swap! ct-trees (fn [m] (assoc (if (> (count m) 200) {} m) id [d mine t])))
        t))))

(defn- continuum-tree* [id b]
  (when-let [t (mtb/tree-of (:data b))]
    ;; expanded remembering where each note is written, so its notes edit the tree (as its score did)
    (let [t (try (mt/expand-source t id) (catch :default _ t))
          mine (get @my-takes id)]
      (if (seq mine) (mt/update-attrs t update :takes (fn [ts] (into (vec ts) mine))) t))))

(defonce ct-pieces (atom {}))   ; box → the notes its continuum draws, as a score's pieces (to select and edit them)

(declare tsel-piece-id)

(defn linked-ids
  "In a view other than the one a note was selected in, the ids of the pieces that are that note: the same place in
   the same tree box (#650: linked views, a grove @'s output and its sources)."
  [view-id pieces]
  (let [ts (:tsel @ui) at (fn [s] (select-keys s [:src :sub :box]))]
    (when (and ts (not= view-id (:score ts)) (:box (:src ts)))
      (set (keep (fn [pc] (when (= (at (:src pc)) (at (:src ts))) (:id pc))) pieces)))))

(defonce ct-drawn (atom {}))   ; box → [what it was drawn from, its SVG, its pieces]: drawn again only when that changes

(declare continuum-svg*)

(defn continuum-svg
  "A tree's continuum as SVG, kept while its tree, takes, lens, size and selected note stay the same: every tree box
   is a continuum now (#650), and the scene is drawn again at every gesture."
  [id b w h]
  (let [ts (:tsel @ui)
        cc (:ccur @ui)
        k [(:data b) (get @my-takes id) (:lens b) w h ts (when (= id (:box cc)) cc) (get (:ctview @ui) id)
           (when (= id (:box (:calts @ui))) (:calts @ui)) (when (= id (:box (:ctouch @ui))) (:ctouch @ui))]
        c (get @ct-drawn id)]
    (if (and c (= (first c) k))
      (do (swap! ct-pieces assoc id (nth c 2)) (second c))
      (let [out (continuum-svg* id b w h)]
        (swap! ct-drawn (fn [m] (assoc (if (> (count m) 200) {} m) id [k out (get @ct-pieces id)])))
        out))))

(defn- continuum-svg* [id b w h]
  (let [idn (esc (name id)) t (continuum-tree id b)
        ps (when t (try (ct/pieces t (:lens b)) (catch :default _ [])))
        _ (swap! ct-pieces assoc id ps)
        ts (:tsel @ui)
        selected (when (= id (:score ts)) (tsel-piece-id ts ps))
        a (when t (mt/attrs (first (filter #(= :voice (mt/tag %)) (tree-seq mt/node? mt/kids t)))))
        k (or (some-> (or (when t (ct/key-at t)) (:key a) (when t (:key (mt/attrs t)))) sp/parse-key :sig) 0)
        m (or (some (fn [x] (when (= :measure (mt/tag x)) (:meter (mt/attrs x)))) (when t (tree-seq mt/node? mt/kids t))) [4 4])]
    (str "<rect class=\"paper mus-body\" data-box=\"" idn "\" x=\"2\" y=\"" hdr "\" width=\"" (- w 4) "\" height=\"" (- h hdr 2) "\"></rect>"
         "<g class=\"ct-root\" data-box=\"" idn "\" transform=\"translate(0," hdr ")\">"
         (if t
           (try (ct/svg t w (- h hdr)
                        (cond-> {:lens (:lens b) :selected selected :linked (linked-ids id ps) :prelude {:key k :meter (str/join "/" m)}
                                 ;; the window in time, yours alone: zoom and pan (#650)
                                 :view (get (:ctview @ui) id)}
                          ;; where a new note will be written (a click on its paper, #650)
                          (= id (:box (:ccur @ui))) (assoc :cursor (select-keys (:ccur @ui) [:staff :beat :grid :cell]))
                          ;; the other names of the selected note, as ghosts beside it (⌥, #88)
                          (and selected (= id (:box (:calts @ui)))) (assoc :alts (assoc (select-keys (:calts @ui) [:names :focus]) :id selected))
                          ;; what was changed by hand in a tree that came made: ✎, or ✎? where the layer now says another thing
                          (:layer (:data b))
                          (assoc :box id :touches (map (fn [r] (assoc r :open (= [id (:n r)] ((juxt :box :n) (:ctouch @ui)))))
                                                       (filter (fn [r] (and (:beat r) (#{:kept :asked} (:state r)))) (touched id (:data b)))))
                          ;; once rehearsed ((learn! :bN)), how sure a follower can be at each note
                          (:profiles (mt/attrs t))
                          (assoc :confidence (fl/confidence (ct/events t) (:profiles (mt/attrs t)) (:takes (mt/attrs t)))))) (catch :default e (str "<text class=\"wait\" x=\"12\" y=\"26\">" (esc (str "Could not draw: " (.-message e))) "</text>")))
           "<text class=\"wait\" x=\"12\" y=\"26\">an empty tree</text>")
         "</g>")))

(defonce preludes (atom {}))   ; "key|meter" → SVG text

(def clef-mei
  "A clef as kairotic.lens names it, as MEI's staffDef attributes."
  {"G" "clef.shape='G' clef.line='2'" "F" "clef.shape='F' clef.line='4'"
   "G8" "clef.shape='G' clef.line='2' clef.dis='8' clef.dis.place='below'"
   "G8va" "clef.shape='G' clef.line='2' clef.dis='8' clef.dis.place='above'"
   "G15ma" "clef.shape='G' clef.line='2' clef.dis='15' clef.dis.place='above'"
   "F8vb" "clef.shape='F' clef.line='4' clef.dis='8' clef.dis.place='below'"
   "F15mb" "clef.shape='F' clef.line='4' clef.dis='15' clef.dis.place='below'"
   "C3" "clef.shape='C' clef.line='3'" "C4" "clef.shape='C' clef.line='4'"})

(defn prelude-svg [k meter clef]
  (let [tk @vrv clef (if (contains? clef-mei clef) clef "G") ck (str k "|" meter "|" clef)]
    (when tk
      (or (get @preludes ck)
          (try
            (let [[p q] (str/split meter #"/")]
              (.setOptions tk (clj->js {:scale 60 :pageWidth 3000 :adjustPageWidth true :adjustPageHeight true :header "none" :footer "none"
                                        :pageMarginTop 0 :pageMarginBottom 0 :pageMarginLeft 0 :pageMarginRight 0 :breaks "none"}))
              (.loadData tk (str "<mei xmlns='http://www.music-encoding.org/ns/mei' meiversion='5.0'><music><body><mdiv><score>"
                                 "<scoreDef><staffGrp><staffDef n='1' lines='5' " (clef-mei clef) " keysig='" (sp/mei-key-sig k)
                                 "' meter.count='" p "' meter.unit='" q "'/></staffGrp></scoreDef>"
                                 "<section><measure n='1' right='invis'><staff n='1'><layer n='1'><space dur='1'/></layer></staff></measure></section>"
                                 "</score></mdiv></body></music></mei>"))
              ;; (a score drawn after this sets its own options again)
              (let [s (.renderToSVG tk 1)] (swap! preludes assoc ck s) s))
            (catch :default _ nil))))))

(defonce placed-preludes (atom {}))   ; "key|meter|clef|step|base" → {:node <g> placed}, or {:node nil} when it cannot be

(defn place-preludes!
  "Each continuum's clef, key signature and meter (Verovio's), scaled so that its five lines fall on the drawing's."
  []
  (doseq [slot (array-seq (.querySelectorAll ($ "scene") ".prelude-slot"))
          :when (nil? (.-firstElementChild slot))]   ; a box kept from the last drawing has its prelude already
    (let [d (.-dataset slot) s (prelude-svg (js/parseInt (.-key d) 10) (.-meter d) (.-clef d))
          step (js/parseFloat (.-step d)) base (js/parseFloat (.-base d))]
      (when s
        (let [pk (str (.-key d) "|" (.-meter d) "|" (.-clef d) "|" step "|" base) placed (get @placed-preludes pk)]
          (if placed
            ;; drawn and measured once: a copy, with no new measuring (a redraw of the patch measured every one)
            (when-let [g (:node placed)] (.appendChild slot (.cloneNode g true)))
            (let [g (js/document.createElementNS "http://www.w3.org/2000/svg" "g")]
              (set! (.-innerHTML g) s)
              (.appendChild slot g)
              (let [lines (array-seq (.querySelectorAll g ".staff > path")) clef (.querySelector g ".clef")]
                (if (and (= 5 (count lines)) clef)
                  (let [ys (sort (map #(:top (local-box % slot)) lines))
                        sp (/ (- (last ys) (first ys)) 4)
                        k (/ (* 2 step) sp)
                        cx (:left (local-box clef slot))
                        top (- base (* step 8))]
                    (.setAttribute g "transform" (str "translate(" (- 10 (* k cx)) " " (- top (* k (first ys))) ") scale(" k ")"))
                    (swap! placed-preludes assoc pk {:node (.cloneNode g true)}))
                  (do (.remove g) (swap! placed-preludes assoc pk {:node nil})))))))))))

;; the time threads (#172): from each timeline box to each line it governs (a track with keys), dashed, apart from
;; wires — they take no inlet: what a line box's inlets receive goes into the line. Drag from the ◷ handle of a
;; timeline to a line box to make it a track (30-timeline.cljs); select a thread and Delete to take it away.
(require '[kairotic.timeline :as tl])

(defonce time-drag (atom nil))   ; a thread being drawn from a timeline: {:from id :x :y}

(defn timeline-tracks "The tracks of timeline box b, in order: lines by name (\"@bass\"), or box ids of an older one." [b]
  (keys (:tracks (tl/sane (:data b)))))

(defn thread-ends
  "The boxes of patch p a track k reaches: every box using line k (\"@bass\"), or box k."
  [p k]
  (if (string? k)
    (keep (fn [[id b]] (when (= k (some->> (eng/line-ref b) (str "@"))) id)) (:boxes p))
    (when (get-in p [:boxes k]) [k])))

(defn thread-line "The name a track's line goes by on patch p (\"@bass\"), to see two timelines holding one." [p k]
  (if (string? k) k (some->> (get-in p [:boxes k]) eng/line-ref (str "@"))))

(defn time-handle-xy "Where the ◷ handle of timeline box id is: the middle of its right edge." [id b]
  (let [[x y] (box-pos id b) [w h] (box-dims id b)] [(+ x w 6) (+ y (/ h 2))]))

(defn time-threads-svg [p]
  (let [tls (for [[id b] (:boxes p) :when (= "timeline" (klass (:text b)))] [id b])
        by (reduce (fn [m [tid b]] (reduce (fn [m k] (update m (thread-line p k) (fnil conj []) tid)) m (timeline-tracks b))) {} tls)
        sel (:sel @ui) r (fn [v] (/ (js/Math.round (* 10 v)) 10))]
    (str
     (apply str
            (for [[tid tb] tls :let [[hx hy] (time-handle-xy tid tb)]]
              (str (apply str
                          (for [k (timeline-tracks tb) box (thread-ends p k) :let [bb (get-in p [:boxes box])]]
                            (let [[bx by*] (box-pos box bb) [bw _] (box-dims box bb)
                                  tx (+ bx (/ bw 2)) d (wire-d hx hy tx by*)
                                  ln (thread-line p k) more (get by ln) two? (> (count more) 1)
                                  why (if two?
                                        (str ln " is governed by " (count more) " timelines (" (str/join ", " more) "): only one should hold it")
                                        (str ln " is a track of timeline " tid ": select this thread and press Delete to take it away"))]
                              (str "<path class=\"timethread" (when (= sel [:thread tid k]) " sel") (when two? " warn") "\" d=\"" d "\"></path>"
                                   "<path class=\"timethread-hit\" data-timeline=\"" (esc (name tid)) "\" data-track=\"" (esc (if (string? k) k (name k))) "\" data-box=\"" (esc (name box)) "\" d=\"" d "\"><title>" (esc why) "</title></path>"
                                   (when two? (str "<text class=\"timethread-warn\" x=\"" (r (+ tx 6)) "\" y=\"" (r (- by* 4)) "\">⚠<title>" (esc why) "</title></text>"))))))
                   "<circle class=\"time-handle\" data-timeline=\"" (esc (name tid)) "\" cx=\"" (r hx) "\" cy=\"" (r hy) "\" r=\"5\">"
                   "<title>Drag to a line box (patch @…) to make it a track of " (esc (name tid)) "</title></circle>")))
     (when-let [{:keys [from x y]} @time-drag]
       (when-let [tb (get-in p [:boxes from])]
         (let [[hx hy] (time-handle-xy from tb)]
           (str "<path class=\"timethread temp\" d=\"" (wire-d hx hy x y) "\"></path>")))))))

(defonce box-nodes (atom {}))   ; box id → [its markup, its <g> in the scene]

(defn write-scene!
  "Writes the scene: the wires, then each box from the bottom of the stack up, then the wire being drawn. A box whose
   markup did not change keeps its element where it is, with what was put in it (its score, its prelude, what plays
   in it): rebuilding every box on each selection or click made a patch of trees and scores slow to touch, and so did
   taking them all out and back (the page laid out every score again)."
  [under bxs over]
  (let [scene ($ "scene") old @box-nodes
        tmp (js/document.createElementNS "http://www.w3.org/2000/svg" "g")
        layer (fn [cls]
                (or (.querySelector scene (str ":scope > g." cls))
                    (let [g (js/document.createElementNS "http://www.w3.org/2000/svg" "g")]
                      (.setAttribute g "class" cls) g)))
        wires (layer "scene-under") top (layer "scene-over")
        nodes (vec (for [[id s] bxs]
                     (let [[s0 n0] (get old id)]
                       [id s (if (and n0 (= s s0)) n0 (do (set! (.-innerHTML tmp) s) (.-firstElementChild tmp)))])))
        keep (set (keep #(nth % 2) nodes))]
    (set! (.-innerHTML wires) under)
    (set! (.-innerHTML top) (or over ""))
    ;; what is not drawn any more leaves; then each element in its place, moving only what is out of order
    (doseq [c (vec (array-seq (.-children scene)))]
      (when-not (or (identical? c wires) (identical? c top) (contains? keep c)) (.remove c)))
    (when-not (identical? (.-firstElementChild scene) wires) (.prepend scene wires))
    (loop [prev wires [[_ _ n] & more] nodes]
      (if n
        (do (when-not (identical? (.-nextElementSibling prev) n) (.insertBefore scene n (.-nextElementSibling prev)))
            (recur n more))
        (when more (recur prev more))))
    (when-not (identical? (.-lastElementChild scene) top) (.appendChild scene top))
    (reset! box-nodes (into {} (for [[id s n] nodes :when n] [id [s n]])))))

(defn render-scene* [p]
  (let [p (scene-of p)
        {:keys [sel wire hover-in hover-out nsel ldrag]} @ui
        chosen (sel-ids)
        _ (doseq [[id b] (:boxes p) :when (= :score (display-of b))] (score-entry! id b))
        lines (map-indexed
               (fn [idx [a o b i :as l]]
                 (if (and (get-in p [:boxes a]) (get-in p [:boxes b]))
                   (let [[x1 y1] (out-xy p a o) [x2 y2] (in-xy p b i)
                         s (str (if (= sel [:line l]) " sel" "")
                                ;; the wire of a futurible not kept yet (#172): dashed, fainter to its tail
                                (when (get-in p [:boxes b :ghost-new]) (str " ghost" (when (:tail-of (ghost-of b)) " faint")))
                                (when (and (not @pres-mode) ((:probed? @probe-hooks) l)) " probed"))
                         sig (try (and (eng/audio? p a) (eng/audio? p b)) (catch :default _ false))
                         buf (and (= i 1) (let [k (klass (get-in p [:boxes a :text]))] (or (music-classes k) (= "sample" k) (= "tree" k))))
                         ;; a signal into a dac~ can be muted at it (#545): an M by its inlet, seen while the pointer is
                         ;; over the wire or while it is on; muted, the wire is at half light, as the visual norm says
                         to-dac (and sig (not @pres-mode) (= "dac~" (klass (get-in p [:boxes b :text]))))
                         muted (and to-dac (wire-muted? p l))]
                     (let [d (wire-d x1 y1 x2 y2)]
                       (str "<path class=\"wire" s (when buf " buffer") (when (and sig (not buf)) " sig") (when muted " muted") "\" d=\"" d "\"></path>"
                            ;; a double line for music travelling: the inside of the wide stroke drawn again in the sheet's colour
                            (when buf (str "<path class=\"wire buffer-in\" d=\"" d "\"></path>"))
                            "<path class=\"wire-hit\" data-line=\"" idx "\" d=\"" d "\"></path>"
                            (when to-dac
                              (str "<g class=\"wire-mute" (when muted " on") "\" data-line=\"" idx "\" transform=\"translate("
                                   (- x2 8.5) "," (- y2 24) ")\"><rect width=\"17\" height=\"17\" rx=\"4\"></rect>"
                                   "<text x=\"8.5\" y=\"12.5\" text-anchor=\"middle\">M</text><title>"
                                   (if muted "Muted: this wire does not reach the dac~ · click (unmute " "Mute this wire at the dac~ · click (mute ")
                                   (esc (pr-str l)) ")</title></g>")))))
                   ""))
               (:lines p))
        ;; from the bottom of the stack to the top (issue #166): the last one drawn is the one on top
        bxs (for [[id b] (by-z (:boxes p))]
              [id (let [[x y] (box-pos id b) t (:text b) [w h] (box-dims id b) [ins outs] (io b)
                    kc (klass t)
                    music-box? (contains? #{:canvas :score :html :continuum} (display-of b))
                    code-box? (= :code (display-of b))
                    ctl? (own-view? b)
                    action-box? (touched? b)
                    ;; what a box says is wrong in what it made (mt par: voices barred apart), as ⚠ and why (#650)
                    bw (get-in @eng/rt [:states (fid id) :warning])
                    cls (str "box" (when bw " warns") (when (comp/subpatch? b) " sub") (when (line-ref? b) (str " ref" (when (:pin b) " pinned") (when (ref-warning b id) " warn"))) (when (or music-box? code-box?) " mus") (when code-box? " code")
                             (when action-box? (str " act " (if ctl? "ctl" kc)))
                             (when (contains? chosen id) " sel") (when-let [g (ghost-of id)] (str " ghost" (when (:tail-of g) " faint") (when (= id (focused-ghost)) " focus"))) (when (= id (first hover-in)) " drop")
                             (when (and (:present b) (not @pres-mode)) " presented") (when (panel-layout b) " panel"))
                    idn (esc (name id))
                    d (if (or (music? b) (= "roll" kc)) (shown-data id b) (canvas-data b))
                    content (case (if music-box? (display-of b) kc)
                              :canvas (let [dr (when (and ldrag (= (:box ldrag) id)) ldrag)
                                             g (if dr (:g dr) (canvas-geom d id b))]
                                         (cv/svg idn d g (when (= (first nsel) id) (second nsel))
                                                 (when (and dr (= :move (:kind dr)) (:moved dr)) {(:tid dr) (:pts dr)})
                                                 (when (and dr (= :draw (:kind dr))) (:pts dr))))
                              :score (let [c (get @score-cache id)]
                                        (str "<rect class=\"paper mus-body\" data-box=\"" idn "\" x=\"2\" y=\"" hdr "\" width=\"" (- w 4) "\" height=\"" (- h hdr 2) "\"></rect>"
                                             "<g class=\"score-slot\" data-box=\"" idn "\" transform=\"translate(4," (+ hdr 4) ")\"></g>"
                                             (cond
                                               (nil? c) (str "<text class=\"wait\" x=\"12\" y=\"" (+ hdr 26) "\">"
                                                             (if (= :error @vrv-status)
                                                               "Could not load Verovio (the notation): ⇄ shows it another way"
                                                               "Loading the notation (Verovio, about 8 MB)…")
                                                             "</text>")
                                               (:error c) (str "<text class=\"wait\" x=\"12\" y=\"" (+ hdr 26) "\">"
                                                               (esc (str "Could not draw: " (:error c))) "</text>"))))
                              :continuum (continuum-svg id b w h)
                              :html (html-slot-svg id b w h)
                              "bang" (str "<circle class=\"bangc\" cx=\"" (+ grip (/ (- w grip) 2)) "\" cy=\"" (/ h 2) "\" r=\"7\"></circle>")
                              "msg" (str (when-let [ic (msg-icon t)] (str "<g class=\"shapes\">" (shp/svg ic) "</g>"))
                                         "<text x=\"" (+ grip 6 (if (msg-icon t) msg-icon-w 0)) "\" y=\"16\">" (esc (str/trim (subs (str/trim t) 3))) "</text>")
                              (when ctl?
                                (str "<rect class=\"ctl-area\" x=\"" (grip-of b) "\" y=\"0\" width=\"" (- w (grip-of b)) "\" height=\"" h "\"><title>"
                                     (esc (str t (when-let [u (:doc (box-def b))] (str " — " u)))) "</title></rect>")))]
                (str "<g class=\"" cls "\" data-box=\"" idn "\" transform=\"translate(" x "," y ")\">"
                     "<rect class=\"body\" width=\"" w "\" height=\"" h "\" rx=\"3\"></rect>"
                     ;; presented, seen outside the presentation: a mark in its corner (an attribute, not a dashed outline: docs/interface.md)
                     (when (and (:present b) (not @pres-mode))
                       (str "<path class=\"pres-mark\" d=\"M" (- w 9) " 0 L" w " 0 L" w " 9 Z\"><title>presented</title></path>"))
                     (cond code-box? (str (box-header id b w) (code-view id b w))
                           music-box? (str (box-header id b w) content
                                           (when-not @pres-mode
                                             (str "<path class=\"resize-corner\" data-box=\"" idn "\" d=\"M" (- w 14) " " (- h 3) " L" (- w 3) " " (- h 14)
                                                  " L" (- w 3) " " (- h 3) " Z\"><title>Drag to resize"
                                                  (when (= :score (display-of b)) " (its width; the height follows the notation)")
                                                  " · double-click: default size</title></path>")))
                           (panel-layout b) (panel-svg id b w)
                           ;; a view of its own that is only looked at: no grip, dragged from anywhere
                           (and ctl? (not action-box?)) content
                           action-box? (str "<rect class=\"grip\" x=\"0\" y=\"0\" width=\"" grip "\" height=\"" h "\" rx=\"2\"></rect>" content)
                           ;; a patch @name: its line, followed (↻) or pinned (⌖ moment), ⚠ when something is wrong (#117)
                           (line-ref? b) (str "<text x=\"10\" y=\"16\"" (when (and (mute-box? b) (or (:mute b) (solo-silenced? id))) " class=\"muted\"") ">" (if (= t (shown-text t)) (marked-ref t) (esc (shown-text t))) "</text>"
                                              ;; the badge in its own place after the name, a rule between them
                                              "<line class=\"ref-sep\" x1=\"" (- w ref-badge-w) "\" y1=\"5\" x2=\"" (- w ref-badge-w) "\" y2=\"" (- box-h 5) "\"></line>"
                                              ;; pinned to a point: the badge filled in kairos (time), the outline as any written box's
                                              "<rect class=\"ref-badge-bg\" x=\"" (- w ref-badge-w -4) "\" y=\"4\" width=\"" (- ref-badge-w 8) "\" height=\"" (- box-h 8) "\" rx=\"4\"></rect>"
                                              "<text class=\"ref-badge\" x=\"" (- w (/ ref-badge-w 2)) "\" y=\"16\" text-anchor=\"middle\">" (esc (ref-badge b id)) "</text>"
                                              ;; a lab~ @name is a channel of sound: its M mutes what comes out of it (#650). As the visual
                                              ;; norm says: a button (a chip) filled in ink when on, the box's text at half light, its border whole
                                              (when (mute-box? b)
                                                (let [x0 (- w ref-badge-w mute-w -3) so? (in-solo? id)]
                                                  (str "<g class=\"ref-solo" (when so? " on") "\" transform=\"translate(" x0 ",3.5)\">"
                                                       "<rect width=\"17\" height=\"17\" rx=\"4\"></rect><text x=\"8.5\" y=\"12.5\" text-anchor=\"middle\">S</text><title>"
                                                       (if so? "In solo: the other lab~ are silent · click (unsolo " "Solo: hear it apart from the other lab~ (not kept in the work) · click (solo ")
                                                       id ")</title></g>"
                                                       "<g class=\"ref-mute" (when (:mute b) " on") "\" transform=\"translate(" (+ x0 21) ",3.5)\">"
                                                       "<rect width=\"17\" height=\"17\" rx=\"4\"></rect><text x=\"8.5\" y=\"12.5\" text-anchor=\"middle\">M</text><title>"
                                                       (if (:mute b) "Muted: nothing comes out of it, inside it goes on sounding · click (unmute " "Mute what comes out of it · click (mute ")
                                                       id ")</title></g>")))
                                              "<title>" (esc (or (ref-warning b id)
                                                                 (let [r (resolve-ref b)]
                                                                   (str (when (not= t (shown-text t)) (str t "\n"))
                                                                        "the line " (line-name (:line r)) (if (:pinned r) ", pinned to a point of its history" ", at its newest point")
                                                                        " · double-click opens it"))))
                                              "</title>")
                           :else (str "<text x=\"10\" y=\"16\">" (if (= t (shown-text t)) (marked-numbers t) (esc (shown-text t)))
                                      (cond bw (str "<title>" (esc (str "⚠ " bw)) "</title>")
                                            (not= t (shown-text t)) (str "<title>" (esc t) "</title>")) "</text>"
                                      ;; a loadbang's own bang: pressed, it sends its bang again, without stopping the engine
                                      (when (= kc "loadbang")
                                        (str "<circle class=\"lbang\" data-box=\"" idn "\" cx=\"" (- w 11) "\" cy=\"" (/ h 2) "\" r=\"5.5\">"
                                             "<title>Send its bang again</title></circle>"))))
                     (apply str (for [i (range ins)]
                                  (str "<rect class=\"port in" (when (= hover-in [id i]) " target") "\" data-box=\"" idn "\" data-in=\"" i "\" x=\"" (port-x w ins i) "\" y=\"-1\" width=\"" pw "\" height=\"4\">"
                                       (when-let [d (port-doc b :in i ins)] (str "<title>" (esc (str "in " i ": " d)) "</title>")) "</rect>")))
                     (apply str (for [o (range outs)]
                                  (str "<rect class=\"port out" (when (= hover-out [id o]) " hot") "\" data-box=\"" idn "\" data-out=\"" o "\" x=\"" (port-x w outs o) "\" y=\"" (- h 3) "\" width=\"" pw "\" height=\"4\">"
                                       (when-let [d (port-doc b :out o outs)] (str "<title>" (esc (str "out " o ": " d)) "</title>")) "</rect>")))
                     ;; its id, over its top right corner: shown when it is hovered or selected, or for all with I
                     ;; (issue #163)
                     (when-not @pres-mode
                       (str "<text class=\"idtag\" x=\"" w "\" y=\"-5\" text-anchor=\"end\">" idn
                            ;; and the name live code calls it by (#407)
                            (when-let [nm (:name b)] (str " " (esc (str nm)))) "</text>"))
                     ;; what changes while it plays (a value, a flash, its own view) is drawn here, in the box,
                     ;; so that a box over it covers it too (issue #166); in patch coordinates
                     "<g class=\"live\" data-live=\"" idn "\" transform=\"translate(" (- x) "," (- y) ")\"></g>"
                     ;; a futurible not kept yet (#172): its why under it, and ✓ ✕ beside it when it has no header
                     (when (:ghost-new b) (ghost-new-svg id b w h (or code-box? music-box?)))
                     "</g>"))])
        temp (when (and wire (get-in p [:boxes (:from wire)]))
               (let [[x1 y1] (out-xy p (:from wire) (:out wire))]
                 (str "<path class=\"wire temp\" d=\"" (wire-d x1 y1 (:x wire) (:y wire)) "\"></path>")))]
    ;; html boxes keep their own elements (issue #146): taken out before the scene is written, put back after
    (html-save-focus!)
    (write-scene! (str (apply str lines) (time-threads-svg p)) bxs temp)
    (mount-html-slots!)
    ;; the paper grows with what is on it, on its four sides (with room to keep going), so nothing is cut off
    (let [[lx ly mx my] (reduce (fn [[lx ly mx my] [id b]]
                                  (let [[x y] (box-pos id b) [w h] (box-dims id b)]
                                    [(min lx x) (min ly y) (max mx (+ x w)) (max my (+ y h))]))
                                [0 0 0 0] (:boxes p))
          cv ($ "canvas") st (.-style cv)]
      (if (and embed-mode (seq (:boxes p)))
        ;; embedded: the whole patch in the frame, scaled (a patch only shrinks; a presentation fills it)
        (let [[x0 y0] (reduce (fn [[ax ay] [id b]] (let [[x y] (box-pos id b)] [(min ax x) (min ay y)]))
                              [js/Infinity js/Infinity] (:boxes p))
              pad 14 x0 (- x0 pad) y0 (- y0 pad)
              bw (- (+ mx pad) x0) bh (- (+ my pad) y0)
              wrap ($ "canvas-wrap") cw (max 1 (.-clientWidth wrap)) ch (max 1 (.-clientHeight wrap))
              fill? (= embed-mode :present)
              [vw vh] (if fill? [bw bh] [(max bw cw) (max bh ch)])]
          (.setAttribute cv "viewBox" (str x0 " " y0 " " vw " " vh))
          (.setAttribute cv "preserveAspectRatio" (if fill? "xMidYMid meet" "xMinYMin meet"))
          (set! (.-width st) "100%")
          (set! (.-height st) "100%"))
        (size-paper! [lx ly mx my])))
    (render-crumbs!)
    ;; scores already drawn are put back in their box, with the chosen stroke marked
    (doseq [slot (array-seq (.querySelectorAll ($ "scene") ".score-slot"))]
      (let [id (keyword (.. slot -dataset -box)) c (get @score-cache id)]
        (when-let [node (:node c)]
          (when-not (identical? (.-firstChild slot) node) (.replaceChildren slot node))
          ;; the note selected for editing (Study 20)
          (doseq [el (array-seq (.querySelectorAll node ".tsel"))] (.remove (.-classList el) "tsel"))
          (when-let [ts (:tsel @ui)]
            (when (= (:score ts) id)
              (when-let [pid (tsel-piece-id ts (:pieces c))]
                (when-let [el (.querySelector node (str "#" pid))] (.add (.-classList el) "tsel")))))
          ;; the same note selected in another view: its source tree, or a camera on the way (#650)
          (doseq [el (array-seq (.querySelectorAll node ".tlink"))] (.remove (.-classList el) "tlink"))
          (doseq [pid (linked-ids id (:pieces c))]
            (when-let [el (.querySelector node (str "#" pid))] (.add (.-classList el) "tlink")))
          (when (empty? (:anchors c))
            (swap! score-cache assoc-in [id :anchors] (score-anchors node (:pieces c))))
          (doseq [el (array-seq (.querySelectorAll node "g.note.sel"))] (.remove (.-classList el) "sel"))
          (when (= (first nsel) id)
            (doseq [el (array-seq (.querySelectorAll node (str "[id^=\"n-" (name id) "-" (name (second nsel)) "-\"]")))]
              (.add (.-classList el) "sel"))))))
    (place-preludes!)
    (render-overlay!)
    (render-inspector!)))

(defn render-scene
  "Draws patch p; nothing while the patch is hidden (code-only): the sound and the history go on."
  [p] (when-not @code-only? (render-scene* p)))

;; ───── inspector: the selected box, editable from the patch ─────
;; Under a box opened with ⌘/Ctrl+click (a plain click only selects and moves it): its class and usage,
;; one field per declared argument (:args) and its whole text. Changing a field rewrites the box with
;; (text! …), as if it had been typed.

(defonce insp-key (atom nil))

(defn arg-kind [v] (cond (boolean? v) :flag (or (number? v) (keyword? v)) :num :else :word))

(defn spec-of [d]
  (let [sp (:args d)] (when (and (sequential? sp) (seq sp) (every? (fn [x] (and (vector? x) (keyword? (first x)))) sp)) sp)))

(defn insp-field [a v cur]
  (case (arg-kind v)
    :flag (str "<label><input type=\"checkbox\" data-arg=\"" (name a) "\"" (when cur " checked") "> " (name a) "</label>")
    :num (str "<label class=\"insp-num\" data-arg=\"" (name a) "\" title=\"Drag to change it (⇧: finer)\"><span class=\"insp-drag\">" (name a) "</span> <input data-arg=\"" (name a) "\" value=\"" (if (number? cur) (cv/fmt cur) "") "\" size=\"6\" inputmode=\"decimal\"></label>")
    (str "<label>" (name a) " <input data-arg=\"" (name a) "\" value=\"" (esc (if (keyword? cur) (name cur) (str (or cur "")))) "\" size=\"8\"></label>")))

(defn number-spans
  "The numbers written in the text of a box after its class, each {:start :end :s}: where it is, and how."
  [text]
  (let [re (js/RegExp. "\\S+" "g") t (str text)]
    (loop [acc [] first? true]
      (if-let [m (.exec re t)]
        (let [w (aget m 0) i (.-index m)]
          (recur (if (and (not first?) (re-matches #"-?(\d+\.?\d*|\.\d+)" w))
                   (conj acc {:start i :end (+ i (count w)) :s w})
                   acc)
                 false))
        acc))))

(defn usage-words
  "The names of the arguments in the usage of a class (\"metro ms\" → [\"ms\"]), without brackets."
  [d] (vec (map (fn [w] (str/replace w #"[\[\]()<>?.…]" "")) (rest (str/split (str/trim (str (:usage d))) #"\s+")))))

(declare start-arg-drag!)

(defonce insp-busy (atom false))

(defn insp-commit! [input]
  (let [id (first @insp-key) b (when id (get-in (current) [:boxes id]))]
    (when b
      (let [d (box-def b) role (.. input -dataset -role) arg (.. input -dataset -arg)]
        (reset! insp-busy true)
        (try (cond
          (.. input -dataset -tok)
          (let [{:keys [start end]} (get (number-spans (:text b)) (js/parseInt (.. input -dataset -tok) 10))
                raw (str/trim (.-value input))]
            (when (and start (re-matches #"-?(\d+\.?\d*|\.\d+)" raw))
              (let [t (str (subs (:text b) 0 start) raw (subs (:text b) end))]
                (when (not= t (:text b)) (gesture! (str "(text! " id " " (pr-str t) ")"))))))
          (= role "text")
          (let [v (str/trim (.-value input))]
            (when (and (seq v) (not= v (:text b))) (gesture! (str "(text! " id " " (pr-str v) ")"))))
          arg
          (let [a (keyword arg) sv (some (fn [[k v]] (when (= k a) v)) (spec-of d))
                vals (comp/args-for d (:text b)) raw (str/trim (.-value input))
                nv (case (arg-kind sv)
                     :flag (.-checked input)
                     :num (let [n (js/parseFloat raw)] (if (js/isNaN n) (get vals a) n))
                     (when (seq raw) (keyword raw)))
                t (comp/args-text d (klass (:text b)) (assoc vals a nv))]
            (when (not= t (:text b)) (gesture! (str "(text! " id " " (pr-str t) ")")))))
          (finally (reset! insp-busy false)))))))

(defn render-inspector! []
  ;; while one of its numbers is dragged, the inspector stays as it is (the dragged field shows the value)
  (when-not (:argdrag @ui) (render-inspector-now!)))

(defn render-inspector-now! []
  (let [old ($ "inspector") [kind id] (:sel @ui)
        moving? (let [d (:drag @ui)] (and d (:moved d)))   ; hidden while a box is being moved
        b (when (and (= kind :box) (= id (:insp @ui)) (not @pres-mode) (not moving?)) (get-in (current) [:boxes id]))
        k (when b [id (:text b) (:x b) (:y b) (cmd-path)])
        focused (.-activeElement js/document)]
    ;; a field being edited is applied before the inspector goes away or is redrawn
    (when (and old (not @insp-busy) (not= k @insp-key) (.contains old focused) (= "INPUT" (.-tagName focused)))
      (insp-commit! focused))
    (cond
      (nil? b) (do (reset! insp-key nil) (when old (.remove old)))
      (= k @insp-key) nil
      :else
      (let [d (box-def b) spec (spec-of d) vals (when spec (comp/args-for d (:text b)))
            [_ h] (box-dims id b)
            el (or old (let [el (js/document.createElement "div")]
                         (set! (.-id el) "inspector")
                         (.addEventListener el "change" (fn [e] (insp-commit! (.-target e))))
                         ;; what a patch box can do with lines (#117): extract it to one, or pin, follow, inline the one it uses
                         (.addEventListener el "click"
                           (fn [e]
                             (when-let [a (some-> (.closest (.-target e) "[data-insp-act]") (.getAttribute "data-insp-act"))]
                               (let [id (first @insp-key)]
                                 (if (= a "extract-line")
                                   (let [nm (str/trim (.-value (.querySelector el "[data-role=line-name]")))]
                                     (when (seq nm) (gesture! (str "(extract-line " id " " (pr-str nm) ")"))))
                                   (gesture! (str "(" a " " id ")")))))))
                         ;; a number is dragged by its name (or with ⌥, by its field): the box sounds with it (#650)
                         (.addEventListener el "pointerdown"
                           (fn [e]
                             (when-let [lab (.closest (.-target e) "label.insp-num")]
                               (when (or (.closest (.-target e) ".insp-drag") (.-altKey e))
                                 (.preventDefault e)
                                 (start-arg-drag! e (first @insp-key)
                                                  (if-let [a (.. lab -dataset -arg)] [:arg (keyword a)]
                                                    [:tok (js/parseInt (.. lab -dataset -tok) 10)])
                                                  (.querySelector lab "input"))))))
                         (.addEventListener el "keydown"
                           (fn [e] (case (.-key e)
                                     "Enter" (.blur (.-target e))
                                     "Escape" (do (reset! insp-key nil) (swap! ui assoc :insp nil) (render-inspector!))
                                     nil)))
                         (.appendChild ($ "canvas-wrap") el)
                         el))]
        (reset! insp-key k)
        (set! (.-title el) (or (:doc d) ""))
        (let [[px py] (wrap-px (:x b) (+ (:y b) h 8))]
          (set! (.. el -style -left) (str px "px"))
          (set! (.. el -style -top) (str py "px")))
        (set! (.-innerHTML el)
              (str "<div class=\"insp-head\"><b>" (esc (klass (:text b))) "</b> <span>" (esc (or (:usage d) "")) "</span></div>"
                   (if spec
                     (str "<div class=\"insp-args\">" (apply str (for [[a v] spec] (insp-field a v (get vals a)))) "</div>")
                     ;; a class without declared arguments: each number written in its text, named by its usage
                     (let [ns (number-spans (:text b)) ws (usage-words d)]
                       (when (seq ns)
                         (str "<div class=\"insp-args\">"
                              (apply str (map-indexed
                                          (fn [i {:keys [s]}]
                                            (str "<label class=\"insp-num\" data-tok=\"" i "\" title=\"Drag to change it (⇧: finer)\"><span class=\"insp-drag\">"
                                                 (esc (let [w (get ws i)] (if (seq w) w (str "#" (inc i))))) "</span> <input data-tok=\"" i
                                                 "\" value=\"" (esc s) "\" size=\"6\" inputmode=\"decimal\"></label>"))
                                          ns))
                              "</div>"))))
                   "<input class=\"insp-text\" data-role=\"text\" spellcheck=\"false\" value=\"" (esc (:text b)) "\">"
                   (cond
                     (line-ref? b)
                     (str "<div class=\"insp-acts\">"
                          (if (:pin b)
                            "<button class=\"act\" data-insp-act=\"follow-ref\" title=\"Follow its line again (its newest point)\">Follow</button>"
                            "<button class=\"act\" data-insp-act=\"pin-ref\" title=\"Keep it at the point of its line it reads now\">Pin</button>")
                          "<button class=\"act\" data-insp-act=\"inline-ref\" title=\"A copy of the line inside this box, detached from it\">Inline</button>"
                          "<button class=\"act\" data-insp-act=\"open-ref\" title=\"Open its line, in its tab\">Open line</button></div>")
                     ;; a fn that is only a chain of mt transformations unfolds into mt boxes (#650: one step, one box)
                     (and (= "fn" (klass (comp/strip-meta (:text b)))) (cbox/unfold-steps (cbox/fn-source (:text b))))
                     (str "<div class=\"insp-acts\"><button class=\"act\" data-insp-act=\"unfold!\" title=\""
                          (esc (str "Unfold into " (str/join " → " (cbox/unfold-steps (cbox/fn-source (:text b))))))
                          "\">Unfold into boxes</button></div>")
                     (and (embedded? b) (not @perf) (not @scratch))
                     (str "<div class=\"insp-acts\"><input data-role=\"line-name\" placeholder=\"line name\" size=\"12\" spellcheck=\"false\" aria-label=\"Name of the new line\">"
                          "<button class=\"act\" data-insp-act=\"extract-line\" title=\"A new line with what this patch has, and its history inside the box; the box uses it\">Extract to line</button></div>")
                     :else "")))))))

;; ───── engine: start, stop and messages ─────

(defn transport-info! []
  (let [on (eng/running?)]
    (set! (.-textContent ($ "transport-info"))
          (cond (not on) "engine stopped"
                ;; it plays another line than the one on screen (#117): which
                (playing-elsewhere?) (let [n (count (view-instances))]
                                       (str "playing " (line-name (playing-line))
                                            (case n 0 "" 1 (str " · " (line-name (active-line)) " inside it")
                                              (str " · " (line-name (active-line)) " ×" n ": what you play goes to all"))))
                :else "engine running"))
    (.toggle (.-classList ($ "play")) "on" on)))

(declare sync-live-trees!)

(defn live! []
  (when (eng/running?)
    (when (sync-live-trees!) (render-scene (current)))
    (render-overlay!)
    (let [ps (eng/take-prints!)]
      (doseq [[_ v label] (take 12 ps)] (repl-print! "out" (esc (print-line v label))))
      (when (> (count ps) 12) (repl-print! "out" (esc (str "print: … and " (- (count ps) 12) " more")))))
    (js/requestAnimationFrame (fn [_] (live!)))))

(declare play-data!)
(declare reset-patch-state! refill-data! sent-shape)

(defn hold-line!
  "The engine holds line lid from now on, as its root. The boxes of two lines may share their ids, and a root's are known
   by them alone: what the line before showed and held is forgotten, or the new one's boxes would show it. What the line
   on screen holds goes with it to the name the engine knows it by now, and the data boxes send theirs again."
  [lid]
  (when (not= lid (engine-line))
    (let [prefix (fn [] (let [s (name (eng/flat-id (view-prefix) :x))] (subs s 0 (dec (count s)))))
          old (prefix) held (select-keys @eng/rt [:shows :states]) trees @live-trees [lines texts recomputes] @sent-shape
          _ (swap! line-state assoc :playing lid)
          new (prefix)
          renamed (fn [k] (when (str/starts-with? (name k) old) (keyword (str new (subs (name k) (count old))))))
          carried (fn [m] (into {} (for [[k v] m :let [k (renamed k)] :when k] [k v])))]
      (reset-patch-state!)
      (swap! eng/rt merge {:shows (carried (:shows held)) :states (carried (:states held))})
      (reset! live-trees (carried trees))
      ;; (they are not new there: emit-trees! would empty them)
      (reset! sent-shape [(vec (for [[a o b i] lines :let [a (renamed a) b (renamed b)] :when (and a b)] [a o b i])) (carried texts) (carried recomputes)])
      (refill-data!))))

(defn play-from!
  "Starts the engine on line lid (it plays from now on, whatever tab is on screen: #117, decision 6)."
  [lid]
  (risky! "▶ play")
  (let [was-on (eng/running?)]
    (hold-line! lid)
    (swap! line-state assoc :playing lid)
    (eng/start! engine-patch true)
    (transport-info!)
    (render-lines!)
    (when-not was-on (js/requestAnimationFrame (fn [_] (live!))))
    :running))

(defn play
  "Starts the engine and fires the loadbang boxes. Everything else acts when messages reach it. ▶ plays the main
   line, the work, from any tab (#650): a line main uses is heard there, as main wires it, and S isolates a lab~ @;
   a line on its own, with its adc~ and dac~, is (play-line), the ▶ on its tab.
   (play x …): puts each patch written as data in the patch first — a chain, (=> …), or voices (discussion #407) —
   and starts the engine if it is not running: what plays goes on playing. Returns what the last one made."
  ([] (play-from! main-line))
  ([x & more]
   (let [r (reduce (fn [_ v] (play-data! v)) nil (cons x more))]
     (when-not (eng/running?) (play))
     r)))

(defn play-line
  "Plays the line on screen on its own, as the root (its adc~ and dac~ sound): the ▶ on its tab. For a line main does
   not use; one main uses is heard in main with ▶, and a lab~ @ isolated with S."
  [] (play-from! (active-line)))

(defn stop
  "Stops the engine: silence, and ramps, metros and counters go back to their initial state."
  []
  (eng/stop!)
  (transport-info!)
  (render-overlay!)
  ;; back to the initial state: the data boxes send what they hold again, so what depends on them has it
  (refill-data!)
  :stopped)

(defn send!
  "Sends a message to a box, as if it came through a line: (send! :b5 2.5) · (send! :b4 0 [0 8 2]) · (send! :b8 :bang)."
  ([id v] (send! id 0 v))
  ([id inlet v]
   (need-box id)
   (let [was-on (eng/running?)]
     (let [[tid ti] (target id inlet)] (inject-local! tid ti v))
     (when-not was-on (transport-info!) (js/requestAnimationFrame (fn [_] (live!))))
     v)))

;; ───── the Code tab and the REPL line: CodeMirror once it is loaded (14-editor.cljs), a textarea and an
;; input until then (or if it cannot be loaded). Everything reads and writes them through these.

(defonce code-ed (atom nil))   ; the editor of the Code tab
(defonce repl-ed (atom nil))   ; the editor of the REPL line

(defn code-text [] (if-let [e @code-ed] (.getValue e) (.-value ($ "code"))))
(declare code-tab-refresh!)
(defn set-code-text! [v] (if-let [e @code-ed] (when (not= v (.getValue e)) (.setValue e v) (code-tab-refresh!)) (set! (.-value ($ "code")) v)))
(defn repl-text [] (if-let [e @repl-ed] (.getValue e) (.-value ($ "repl-in"))))
(defn set-repl-text! [v] (if-let [e @repl-ed] (do (.setValue e v) (.cursorToEnd e)) (set! (.-value ($ "repl-in")) v)))
(defn focus-repl! []
  ;; the REPL lives in the dock under the work (04-panels): it opens on its tab first
  (when (some-> ($ "repl-pane") .-hidden) (some-> ($ "dock-repl") .click))
  (when (some-> ($ "dock") .-classList (.contains "folded")) (some-> ($ "dock-fold") .click))
  (if-let [e @repl-ed] (.focus e) (.focus ($ "repl-in"))))

(defonce data-ed (atom nil))   ; the read-only editor of the Data view of the Code tab

(defn data-view? [] (= :data (:code-view @ui)))

(defn set-data-text! [v]
  (if-let [e @data-ed]
    (when (not= v (.getValue e)) (.setValue e v))
    (when (not= v (.-textContent ($ "edn"))) (set! (.-textContent ($ "edn")) v))))

(defn render-code [p]
  (let [{:keys [dirty]} @ui data (data-view?) live (= :live (:code-view @ui))]
    (when-not dirty (set-code-text! (shown-code p)))
    ;; the data is written only while it is shown: it is the whole state, pretty-printed
    (when data (set-data-text! (patch->edn p)))
    (let [st ($ "code-state")]
      (set! (.-textContent st) (cond live "yours, kept in this browser · ⇧+Enter a form · Ctrl/⌘+Enter a block"
                                     data "read-only: the state the history produces"
                                     dirty "edited: run it to apply it to the patch"
                                     :else "in sync with the patch"))
      (set! (.-className st) (if (and dirty (not data) (not live)) "state dirty" "state")))
    (set! (.-hidden ($ "code-run")) (or data live))
    (set! (.-hidden ($ "code-chains")) (or data live))
    (.setAttribute ($ "code-chains") "aria-pressed" (str (= :chains @code-style)))
    (set! (.-hidden ($ "code-asdata")) (or data live))
    (.setAttribute ($ "code-asdata") "aria-pressed" (str (= :data @code-style)))
    (set! (.-hidden ($ "code-revert")) (or data live))
    (set! (.-disabled ($ "code-run")) (not dirty))
    (set! (.-disabled ($ "code-revert")) (not dirty))))
