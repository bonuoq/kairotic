;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · the page, part 6 of 12: gestures
;; The page's ClojureScript, in the order it is evaluated (app/index.html lists the files).

(in-ns 'user)

;; ───────────────────────── gestures in the patch ─────────────────────────

(def svg ($ "canvas"))

(defn pt
  "Pointer position in patch coordinates (even when the patch is shown scaled)."
  [e]
  (let [p (.createSVGPoint svg)]
    (set! (.-x p) (.-clientX e))
    (set! (.-y p) (.-clientY e))
    (let [q (.matrixTransform p (.inverse (.getScreenCTM svg)))]
      [(.-x q) (.-y q)])))

(defn screen-px
  "n pixels of the screen, in patch units: a press that shakes is not a drag, however far the patch is seen from (#650)."
  [n]
  (if embed-mode n (/ n (zoom-now))))

(defn closest [e sel] (.closest (.-target e) sel))

;; on touch screens the pointer is captured: look at what is under the finger
(defn under [e sel]
  (when-let [el (.elementFromPoint js/document (.-clientX e) (.-clientY e))] (.closest el sel)))

(defn drop-target
  "Where a wire would land: the box under the pointer (other than the source one) and its inlet nearest
   to the cursor, or else an inlet within reach above a box."
  [e wire]
  (or (when-let [el (under e ".box")]
        (let [id (keyword (.. el -dataset -box)) b (get-in (current) [:boxes id])]
          (when (and b (not= id (:from wire)))
            (let [[ins _] (io b) [w _] (box-dims id b) [x _] (pt e)]
              (when (pos? ins)
                [id (apply min-key (fn [i] (js/Math.abs (- x (+ (:x b) (port-x w ins i) (/ pw 2))))) (range ins))])))))
      (let [[x y] (pt e) t (port-near (current) :in x y)]
        (when (and t (not= (first t) (:from wire))) t))))

(declare upgrade-repl-line! close-repl-line!)

(defn repl-line-run!
  "Runs a line of the REPL written on the patch: in the REPL's history, printed in the REPL as usual, and what it
   gave shown in element out (in red if it is an error)."
  [code out]
  (swap! ui (fn [u] (-> u (update :hist conj code) (assoc :hidx nil))))
  (let [n (.-childElementCount ($ "repl-out"))]
    (repl-eval! code :repl)
    (let [new (drop n (array-seq (.-children ($ "repl-out"))))
          last-el (last (filter (fn [k] (#{"out" "err"} (.-className k))) new))]
      (set! (.-className out) (str "edit-out" (when (and last-el (= "err" (.-className last-el))) " err")))
      (set! (.-textContent out) (if last-el (.-textContent last-el) "")))))

(declare auto-ref-text locked?)

(defn open-editor!
  "The field to write a box (a new one at x y, or the text of box id). What starts with ( is a line of the REPL
   instead (issue #163): Enter evaluates it, shows what it gave under the field and leaves it open for the next
   one (↑ ↓ go through the REPL's history); Esc, or Enter on an empty line, closes it. While the class is being
   written, a menu (#box-suggest) offers the classes that match: ↑ ↓ choose, Tab or Enter take one, a click too.
   Its ? (or F1, Ctrl/⌘ + ?, in the field) opens the help of the class chosen or written, the field still open.
   A double-click on a box opens it with the box's text, selected, and the menu already shown: typing replaces
   the class, with the same suggestions as for a new box. `from` [box outlet] (⌘/Ctrl+drag from an outlet, let go
   on the paper): the new box is wired from that outlet to its first inlet."
  [{:keys [id x y text from]}]
  (when-let [old ($ "box-edit")] (.remove old))
  (when-let [old ($ "box-edit-out")] (.remove old))
  (when-let [old ($ "box-suggest")] (.remove old))
  (close-repl-line!)
  (let [inp (js/document.createElement "input") done (atom false)
        out (js/document.createElement "div")
        menu (js/document.createElement "div")
        repl? (atom false) hidx (atom nil)
        helping (atom false)   ; while the Help tab opens: if it takes the focus, the field is not written
        ;; once: removing the field makes it lose the focus, and its blur closes it too
        close! (fn [] (when-not @done (reset! done true) (.remove inp) (.remove out) (.remove menu)))
        set-repl! (fn [on]
                    (reset! repl? on)
                    (.toggle (.-classList inp) "as-repl" on)
                    (set! (.-placeholder inp) (if on "(command) · Enter runs it · Esc closes" "canvas, reader, ramp 0 8 4, number, msg 1, synth~… · ( for a command")))
        ;; a line of the REPL: run, print in the REPL as usual, and show what it gave here
        run! (fn [code] (reset! hidx nil) (repl-line-run! code out))
        finish (fn [commit?]
                 (when-not @done
                   ;; a bare `patch` written gets a line of its own, @p1… (#650); the same text left as it was, nothing
                   (let [raw (str/trim (.-value inp)) v (if (= raw (str/trim (str text))) raw (auto-ref-text raw))]
                     (cond
                       (and @repl? commit? (seq v)) (do (run! v) (set! (.-value inp) "") (.focus inp))
                       @repl? (close!)
                       :else
                       (do
                         (close!)
                         (when (and commit? (seq v) (not= v text))
                           (cond
                             ;; a component is defined in the Components tab, not drawn in the patch (issue #8)
                             (and (= "component" (klass v)) (nil? id)) (gesture! "(new-component!)")
                             id (do (gesture! (str "(text! " id " " (pr-str v) ")"))
                                    (when (= "component" (klass v))
                                      (select-tab! "comp")
                                      (js/setTimeout (fn [] (open-code-editor-at! (cmd-path) id)) 0))
                                    ;; an agent's request written: Claude builds it (whoever writes it pays, #269)
                                    (when (= "agent" (klass v)) (js/setTimeout (fn [] (gesture! (str "(ask-agent " id ")"))) 0)))
                             :else (let [nid (next-id)]
                                     (gesture! (str "(box " (pr-str v) " " (js/Math.round x) " " (js/Math.round y) ")"))
                                     ;; opened from an outlet (⌘/Ctrl+drag): the new box gets its wire, to its first inlet
                                     (when-let [[a o] from]
                                       (when (get-in (current) [:boxes nid])
                                         (try (gesture! (str "(connect " a " " o " " nid " 0)")) (catch :default _ nil))))
                                     (when (= "agent" (klass v)) (js/setTimeout (fn [] (gesture! (str "(ask-agent " nid ")"))) 0))))))))))
        recall! (fn [dir]
                  (let [h (:hist @ui) n (count h)]
                    (when (pos? n)
                      (let [i (case dir :up (max 0 (dec (or @hidx n))) :down (min n (inc (or @hidx n))))]
                        (reset! hidx i)
                        (set! (.-value inp) (if (< i n) (nth h i) ""))))))
        ;; the menu of classes: what matches the first word while it is written, then what the class takes
        sugg (atom {:items [] :sel nil})
        help-button (fn [c] (str "<button type=\"button\" class=\"sg-help\" data-help=\"" (esc c) "\" title=\"Help of " (esc c)
                                 " (F1)\" aria-label=\"Help of " (esc c) "\">?</button>"))
        draw-menu! (fn []
                     (let [{:keys [items sel hint]} @sugg]
                       (set! (.-innerHTML menu)
                             (cond
                               (seq items)
                               (apply str (map-indexed
                                           (fn [i {:keys [cls from doc]}]
                                             (str "<div class=\"sg" (when (= i sel) " on") "\" data-i=\"" i "\" role=\"option\""
                                                  (when (= i sel) " aria-selected=\"true\"") ">"
                                                  "<span class=\"sg-name\">" (esc cls) "</span>"
                                                  "<span class=\"sg-from\">" (esc from) "</span>"
                                                  (help-button cls)
                                                  (when (seq doc) (str "<span class=\"sg-doc\">" (esc doc) "</span>")) "</div>"))
                                           items))
                               hint (str "<div class=\"sg hint\"><span class=\"sg-name\">" (esc (or (:usage hint) (:cls hint))) "</span>"
                                         "<span class=\"sg-from\">" (esc (:from hint)) "</span>"
                                         (help-button (:cls hint))
                                         (when (seq (:doc hint)) (str "<span class=\"sg-doc\">" (esc (:doc hint)) "</span>")) "</div>")
                               :else ""))))
        suggest! (fn []
                   (let [v (str/triml (.-value inp))]
                     (reset! sugg (cond
                                    (or @repl? (str/blank? v)) {:items []}
                                    (re-find #"\s" v) {:items [] :hint (hlp/about (klass v))}
                                    :else {:items (hlp/suggest v) :sel nil}))
                     (draw-menu!)))
        take! (fn [i commit?]
                (when-let [{:keys [cls usage]} (get (:items @sugg) i)]
                  (let [args? (and (seq usage) (not= (str/trim usage) cls))]
                    (set! (.-value inp) (str cls (when args? " ")))
                    (if (and commit? (not args?))
                      (finish true)
                      (do (.focus inp) (suggest!))))))
        ;; the help of the class chosen, or else the one written, or else the first offered; the field stays open
        help! (fn [c]
                (let [{:keys [items sel]} @sugg
                      w (klass (str/triml (.-value inp)))
                      c (or c (:cls (get items sel)) (when (hlp/about w) w) (:cls (first items)))]
                  (reset! helping true)
                  (show-help! c)
                  (.focus inp)
                  (js/setTimeout (fn [] (reset! helping false) (when-not @done (.focus inp))) 0)))
        move! (fn [d] (let [{:keys [items sel]} @sugg n (count items)]
                        (when (pos? n)
                          (swap! sugg assoc :sel (mod (if sel (+ sel d) (if (pos? d) 0 (dec n))) n))
                          (draw-menu!)
                          true)))]
    (set! (.-id menu) "box-suggest")
    (set! (.-className menu) "suggest")
    (.setAttribute menu "role" "listbox")
    ;; a click on a class takes it; pressing on the menu does not take the focus away from the field
    (.addEventListener menu "pointerdown" (fn [e] (.preventDefault e)))
    (.addEventListener menu "click" (fn [e] (if-let [h (.closest (.-target e) "[data-help]")]
                                              (help! (.. h -dataset -help))
                                              (when-let [el (.closest (.-target e) "[data-i]")]
                                                (take! (js/parseInt (.. el -dataset -i) 10) false)))))
    (set! (.-id inp) "box-edit")
    (set! (.-className inp) "edit")
    (.setAttribute inp "spellcheck" "false")
    (set! (.-value inp) (or text ""))
    (set! (.-id out) "box-edit-out")
    (set! (.-className out) "edit-out")
    (set-repl! (and (nil? id) (str/starts-with? (str text) "(")))
    (when-let [[a o] from] (set! (.-placeholder inp) (str "a box wired from " (name a) " · out " o " · Esc: none")))
    (let [[px py] (wrap-px x (- y 4))]
      (set! (.. inp -style -left) (str px "px"))
      (set! (.. inp -style -top) (str py "px"))
      (set! (.. out -style -left) (str px "px"))
      (set! (.. out -style -top) (str (+ py 32) "px"))
      (set! (.. menu -style -left) (str px "px"))
      (set! (.. menu -style -top) (str (+ py 30) "px")))
    (.appendChild ($ "canvas-wrap") inp)
    (.appendChild ($ "canvas-wrap") out)
    (.appendChild ($ "canvas-wrap") menu)
    (.focus inp)
    ;; the text of a box: what its class takes, or the classes like it, at once
    (when (and id (seq text)) (suggest!))
    (if @repl?
      (let [n (count (.-value inp))] (.setSelectionRange inp n n))
      (.select inp))
    ;; a new box whose text starts with ( is a line of the REPL; once it is one, it stays one, and becomes the
    ;; code editor of a line of the REPL (23-ids.cljs) as soon as that is loaded
    (when @repl? (upgrade-repl-line! inp x y close!))
    (.addEventListener inp "input"
      (fn [_] (if (and (nil? id) (not @repl?) (str/starts-with? (str/triml (.-value inp)) "("))
                (do (set-repl! true)
                    (suggest!)
                    (upgrade-repl-line! inp x y close!))
                (suggest!))))
    (.addEventListener inp "keydown"
      (fn [e] (let [{:keys [items sel]} @sugg k (.-key e)]
                (if (and (not @repl?) (or (= k "F1") (and (or (.-ctrlKey e) (.-metaKey e)) (#{"?" "/"} k))))
                  (do (.preventDefault e) (help! nil))
                (case k
                  "Enter" (do (.preventDefault e) (if sel (take! sel true) (finish true)))
                  "Tab" (when (seq items) (.preventDefault e) (take! (or sel 0) false))
                  "Escape" (do (.preventDefault e) (if sel (do (swap! sugg assoc :sel nil) (draw-menu!)) (finish false)))
                  "ArrowUp" (cond @repl? (do (.preventDefault e) (recall! :up))
                                  (move! -1) (.preventDefault e))
                  "ArrowDown" (cond @repl? (do (.preventDefault e) (recall! :down))
                                    (move! 1) (.preventDefault e))
                  nil)))))
    ;; leaving it writes the box; a line of the REPL is closed without running it
    (.addEventListener inp "blur" (fn [_] (cond @helping nil @repl? (close!) :else (finish true))))))

;; ───── typing a number into a numeric control (issue #32) ─────
;; A double-click on a number box, on a component whose :gesture gives numbers (a knob), on a parameter
;; of a code box (its slider or its value) or on such a control presented in the panel of a sub-patch
;; opens a small field with its value. Enter, or leaving the field, applies what is typed as the same
;; gesture a drag leaves in the history; Esc closes it with no change.

(defn typed-number
  "The number written in s, or nil: 440, -3.5, .25, 1e-3, a decimal comma (0,5) or a ratio (3/2)."
  [s]
  (let [t (str/replace (str/trim (str s)) #"\s+" "")
        t (if (and (str/includes? t ",") (not (str/includes? t "."))) (str/replace t "," ".") t)
        num (fn [u] (when (re-matches #"[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?" u)
                      (let [v (js/Number u)] (when (js/isFinite v) v))))]
    (if-let [[_ a b] (re-matches #"([^/]+)/([^/]+)" t)]
      (let [x (num a) y (num b)] (when (and x y (not (zero? y))) (/ x y)))
      (num t))))

(defn typed-str
  "A typed number as it is written in the field and in the code of the gesture: up to six decimals, so
   it is kept as typed (a drag rounds what it sends to three) without the noise of a float."
  [v] (let [r (cv/round-to v 6)] (if (= r (js/Math.round r)) (str (js/Math.round r)) (str r))))

(defn open-number-input!
  "A small field over a numeric control at x y (patch coordinates), with its value. Enter, or leaving the
   field, gives the number typed to commit!; Esc closes it and calls cancel!, if given (it undoes what
   the first click of the double-click did). What is not a number is not applied: on Enter the field
   stays open and says so; on leaving it, it closes as with Esc. The field opens after the click that
   asked for it has ended, so that click does not take the focus away from it."
  [{:keys [x y value commit! cancel!]}]
  (js/setTimeout
   (fn []
     (when-let [old ($ "num-edit")] (.remove old))
     (let [inp (js/document.createElement "input") done (atom false)
           close! (fn [] (reset! done true) (.remove inp))
           finish (fn [how]
                    (when-not @done
                      (let [v (typed-number (.-value inp))]
                        (cond
                          (and (not= how :cancel) (some? v)) (do (close!) (commit! v))
                          (= how :enter) (do (.add (.-classList inp) "bad")
                                             (set! (.-title inp) "Not a number (440, -3.5, 0,5, 3/2) · Esc closes"))
                          :else (do (close!) (when cancel! (cancel!)))))))]
       (set! (.-id inp) "num-edit")
       (set! (.-className inp) "edit num")
       (.setAttribute inp "inputmode" "decimal")
       (.setAttribute inp "aria-label" "Value")
       (set! (.-value inp) (if (number? value) (typed-str value) ""))
       (let [[px py] (wrap-px x y)]
         (set! (.. inp -style -left) (str px "px"))
         (set! (.. inp -style -top) (str py "px")))
       (.appendChild ($ "canvas-wrap") inp)
       (.focus inp)
       (.select inp)
       (.addEventListener inp "input" (fn [_] (.remove (.-classList inp) "bad") (set! (.-title inp) "")))
       (.addEventListener inp "keydown"
         (fn [e] (case (.-key e)
                   "Enter" (do (.preventDefault e) (finish :enter))
                   "Escape" (do (.preventDefault e) (finish :cancel))
                   nil)))
       (.addEventListener inp "blur" (fn [_] (finish :blur)))))
   0))

(defn double-click-on
  "When this pointerdown is the second of a double-click on control k, the first click [k ms before];
   otherwise nil, and this click is remembered (with `before`, the value the control had before it). The
   first click redraws the box, so the browser's dblclick does not reach it: as for the code row, the
   double-click is detected here."
  [k before]
  (let [now (js/Date.now) [lk lt :as first-click] (:num-click @ui)]
    (if (and (= lk k) (< (- now lt) 450))
      (do (swap! ui assoc :num-click nil) first-click)
      (do (swap! ui assoc :num-click [k now before]) nil))))

(defn el-box [el]
  (let [id (keyword (.. el -dataset -box)) b (get-in (current) [:boxes id])] [id (when b (view-box id b))]))

(defn pos-click!
  "Ask a buffer for an exact position: the box sends it through its left outlet (and marks it)."
  [id t]
  (gesture! (str "(send! " id " " (cv/fmt (max 0 t)) ")")))

(defn pts-code [pts] (str "[" (str/join " " (map (fn [[t f]] (str "[" (cv/fmt t) " " (cv/fmt f) "]")) pts)) "]"))

;; ───── editing a tree from its score (Study 20) ─────
;; A score that shows a tree coming from a tree box knows, for every note it draws, where that note is
;; written (kairotic.mt/expand-source). Click a note to select it; ↑ ↓ change its pitch (⇧ an octave),
;; + − double or halve its duration, ← → select the previous or next one, Delete turns it into a rest.
;; A rest can be selected too: Enter makes it a note (the pitch of the note before it), ↑ ↓ a note a step
;; above or below that one (⇧ an octave), and a letter a…g the nearest note of that name; on a note, a
;; letter changes its pitch to the nearest one of that name.
;; Every change is one (tree-edit! …) of the tree box: a node edit in its history.

(defn tsel-piece-id
  "The id, in the drawn score, of the selected note (it changes when the score is drawn again)."
  [ts pieces]
  (or (when (some (fn [pc] (= (:id pc) (:id ts))) pieces) (:id ts))
      (:id (first (filter (fn [pc] (= (:src pc) (:src ts))) pieces)))))

(defn select-tree-note! [score-id piece from]
  (swap! ui assoc :sel nil :nsel nil :ccur nil :calts nil :ctouch nil :tsel {:score score-id :from from :src (:src piece) :id (:id piece)})
  (render-scene (current)))

(defn writable-target
  "Edits that make a written note editable (a melody string becomes its nodes) and the path of the note:
   [ops path], or nil if it comes from a fragment (:defs)."
  [t {:keys [src sub use rtm]}]
  (cond
    (or use rtm (nil? src)) nil
    (nil? sub) [[] src]
    :else (let [s (mt/node-at t src) nodes (mt/melody s) parent (pop src) idx (peek src)]
            [(into [[:remove src]] (map-indexed (fn [k n] [:insert (conj parent (+ idx k)) n]) nodes))
             (into (conj parent (+ idx (first sub))) (rest sub))])))

(defn piece-midi
  "The pitch (MIDI) of a piece of a score drawn from a tree, read from the written tree t; nil for a rest."
  [t {:keys [src sub]}]
  (let [n (mt/node-at t src)
        n (if (and sub (string? n))
            (let [x (nth (mt/melody n) (first sub) nil)] (if (next sub) (nth (mt/kids x) (second sub) nil) x))
            n)
        n (if (= :chord (mt/tag n)) (first (filter (fn [k] (= :note (mt/tag k))) (mt/kids n))) n)]
    (when (= :note (mt/tag n)) (mt/midi-of (mt/attrs n)))))

(def letter-pcs {"c" 0 "d" 2 "e" 4 "f" 5 "g" 7 "a" 9 "b" 11})

(defn nearest-pc
  "The pitch nearest m whose pitch class is pc."
  [m pc]
  (let [r (js/Math.round m)]
    (first (sort-by (fn [x] (js/Math.abs (- x m))) (filter (fn [x] (= pc (mod x 12))) (range (- r 6) (+ r 7)))))))

(defn- path-before?
  "Whether path a comes before path b in a tree (in the order its nodes are written)."
  [a b]
  (let [n (min (count a) (count b))]
    (loop [k 0]
      (cond (= k n) (< (count a) (count b))
            (< (nth a k) (nth b k)) true
            (> (nth a k) (nth b k)) false
            :else (recur (inc k))))))

(defn- rest-neighbours
  "For a rest the view does not draw (a continuum's rests), the pieces of its voice written just before and after it."
  [order rp]
  (let [voice (fn [p] (subvec p 0 (max 0 (- (count p) 2))))
        mine (filter (fn [pc] (let [p (:src (:src pc))] (and (vector? p) (= (voice p) (voice rp))))) order)]
    [(last (filter (fn [pc] (path-before? (:src (:src pc)) rp)) mine))
     (first (filter (fn [pc] (path-before? rp (:src (:src pc)))) mine))]))

(defn tree-key!
  "A key on the selected note (or rest) of a score."
  [k shift?]
  (swap! ui assoc :calts nil)
  (let [{:keys [score from] :as ts} (:tsel @ui)
        ;; the notes of the score it was selected in, or of the continuum
        pieces (if (= :continuum (display-of (get-in (current) [:boxes score])))
                 (get @ct-pieces score)
                 (get-in @score-cache [score :pieces]))
        cur (tsel-piece-id ts pieces)
        order (vec (filter :src pieces))
        i (first (keep-indexed (fn [i pc] (when (= (:id pc) cur) i)) order))]
    (cond
      (= k "Escape") (do (swap! ui assoc :tsel nil) (render-scene (current)))
      (#{"ArrowLeft" "ArrowRight"} k)
      (when i (let [j (max 0 (min (dec (count order)) (+ i (if (= k "ArrowLeft") -1 1))))]
                (select-tree-note! score (nth order j) from)))
      :else
      (let [t (tree-data from)
            [pre target] (or (writable-target t (:src ts))
                             (fail (if (:rtm (:src ts))
                                     "That note comes from a proportional rhythm (:rtm): edit its :shares or :pitches"
                                     "That note comes from a fragment (:defs): edit the fragment, or write it out")))
            t1 (reduce mt/apply-op t pre)
            n (mt/node-at t1 target)
            parent (mt/node-at t1 (pop target))
            in-chord? (= :chord (mt/tag parent))
            dur-path (if in-chord? (pop target) target)
            dn (mt/node-at t1 dur-path)
            eff (or (:dur (mt/attrs dn)) (:dur (mt/attrs (mt/node-at (mt/explicit t1) dur-path))) 1)
            nxt-path (conj (pop dur-path) (inc (peek dur-path)))
            nxt (mt/node-at t1 nxt-path)
            keep-next (when (and (mt/node? nxt) (#{:note :rest :chord} (mt/tag nxt)) (nil? (:dur (mt/attrs nxt))))
                        [[:attrs nxt-path (assoc (mt/attrs nxt) :dur eff)]])
            ;; the pitch a rest becomes: from the note before it in the score (or after it), else B4
            staff (:staff (nth order (or i 0) nil))
            same (fn [pcs] (filter (fn [pc] (= staff (:staff pc))) pcs))
            rp (:src (:src ts))
            near (if (and (nil? i) (vector? rp))
                   ;; a rest not drawn (in a continuum): the notes of its voice written around it
                   (or (some (fn [pc] (when pc (piece-midi t (:src pc)))) (rest-neighbours order rp)) 71)
                   (or (last (keep (fn [pc] (piece-midi t (:src pc))) (same (take (or i 0) order))))
                       (first (keep (fn [pc] (piece-midi t (:src pc))) (same (drop (inc (or i 0)) order))))
                       71))
            ;; a rest becomes a note named as the key and the notes around it ask (mt/spell: f# or gb, #88)
            to-note (fn [m] (let [nn (mt/make :note (assoc (dissoc (mt/attrs n) :dur) :pitch (js/Math.round m) :dur eff) [])
                                  named (mt/node-at (mt/spell (mt/apply-op t1 [:set dur-path nn])) dur-path)]
                              [[:set dur-path (if (= :note (mt/tag named)) named nn)]]))
            letter (when (string? k) (get letter-pcs (str/lower-case k)))
            edits (if (vector? k)
                    ;; [:name "db4"]: the note written with that name (one of its other names, chosen with ⌥, #88)
                    (when (= :note (mt/tag n)) [[:attrs target (assoc (mt/attrs n) :pitch (second k))]])
                    (case (if (and (= :rest (mt/tag n)) (#{"ArrowUp" "ArrowDown" "Enter"} k)) :rest->note (if letter :letter k))
                    :rest->note
                    (into (to-note (case k "ArrowUp" (+ near (if shift? 12 1)) "ArrowDown" (- near (if shift? 12 1)) near)) keep-next)
                    :letter
                    (case (mt/tag n)
                      :rest (into (to-note (nearest-pc near letter)) keep-next)
                      :note [[:attrs target (mt/attrs (ct/named-at t1 target (nearest-pc (mt/midi-of (mt/attrs n)) letter)))]]
                      nil)
                    ("ArrowUp" "ArrowDown")
                    (when (= :note (mt/tag n))
                      (let [m (mt/midi-of (mt/attrs n)) d (* (if shift? 12 1) (if (= k "ArrowUp") 1 -1))]
                        ;; named as the key and the notes around it ask (in F, a4 ↑ is b♭4, #88)
                        [[:attrs target (mt/attrs (ct/named-at t1 target (+ m d)))]]))
                    ;; another name for the same sound: c#4 → db4 → b##3 …
                    "#"
                    (when (= :note (mt/tag n))
                      (let [a (mt/attrs n) m (js/Math.round (mt/midi-of a))
                            names (mapv sp/->name (sp/spellings m))
                            cur (some-> (mt/spelling-of a) sp/->name)]
                        [[:attrs target (assoc a :pitch (get names (mod (inc (max -1 (.indexOf names cur))) (count names))))]]))
                    ("+" "=" "-")
                    (into [[:attrs dur-path (assoc (mt/attrs dn) :dur (* eff (if (= k "-") 0.5 2)))]] keep-next)
                    ("Delete" "Backspace")
                    (if (and in-chord? (> (count (filter mt/node? (mt/kids parent))) 1))
                      [[:remove target]]
                      (into [[:set dur-path [:rest {:dur eff}]]] keep-next))
                    nil))]
        (when (seq edits)
          (let [ops (into pre edits)]
            ;; a tree's continuum: its notes edit its own tree, directly; a camera (score, roll) only shows it (#650)
            (when-not (= score from) (fail (str score " only shows " from ": its notes are changed in " from " itself")))
            (swap! ui assoc :tsel (assoc ts :src (assoc (select-keys (:src ts) [:box]) :src (if (#{"Delete" "Backspace"} k) dur-path target)) :id nil))
            (gesture! (str "(tree-edit! " from " " (str/join " " (map pr-str ops)) ")"))
            (render-scene (current))))))))

(defn note-names
  "The other names of the selected note of a tree's continuum (c#4 → db4, b##3), fewest sharps or flats first; nil
   when the note is not a note of a tree that can be edited there."
  []
  (let [{:keys [score from] :as ts} (:tsel @ui)]
    (when (and ts (= score from) (= :continuum (display-of (get-in (current) [:boxes score]))))
      (when-let [[pre target] (writable-target (tree-data from) (:src ts))]
        (let [n (mt/node-at (reduce mt/apply-op (tree-data from) pre) target)
              a (when (= :note (mt/tag n)) (mt/attrs n))
              m (when (and a (not (number? (:hz a)))) (mt/midi-of a))]
          (when (and m (== m (js/Math.round m)))
            (let [cur (some-> (mt/spelling-of a) sp/->name)]
              (vec (remove #{cur} (map sp/->name (sp/spellings m)))))))))))

(defn open-note-names!
  "⌥ on a note of a tree's continuum: its other names as ghosts beside it, the first in focus (#88, #650). ← → (or ↑ ↓)
   move the focus, Enter or a click writes it, Esc takes them away; # still goes round them without looking."
  []
  (if-let [names (seq (note-names))]
    (do (swap! ui assoc :calts {:box (:score (:tsel @ui)) :names (vec names) :focus 0})
        (render-scene (current)))
    (fail "That note has no other name to show (it is written as a number of Hz, with cents, or not here)")))

(defn respell-stretch!
  "⇧⌥ on a note of a tree's continuum (⇧⌥+click, or ⇧⌥+Enter on the selected one): every note of its stretch in one key
   named again as that key and the notes around it ask, the names written there before forgotten; one event (#88)."
  []
  (let [{:keys [score from] :as ts} (:tsel @ui)
        pc (first (filter (fn [pc] (= (:src pc) (:src ts))) (get @ct-pieces score)))]
    (when-not (and ts (= score from) pc) (fail "Select a note of a tree's continuum first"))
    (let [t (tree-data from) t2 (or (ct/respell-around t (:t pc))
                                    (fail "A voice is written with tuplets, parallel voices or fragments: its notes are named one by one"))
          ops (ct/voice-ops t t2)]
      (when (seq ops) (gesture! (str "(tree-edit! " from " " (str/join " " (map pr-str ops)) ")")))
      (render-scene (current)))))

(defn note-names-key!
  "A key while the other names of a note are shown: ← → ↑ ↓ move the focus, Enter writes the one in focus, Esc closes."
  [k]
  (let [{:keys [names focus]} (:calts @ui) n (count names)]
    (case k
      "Escape" (do (swap! ui assoc :calts nil) (render-scene (current)))
      "Enter" (tree-key! [:name (nth names focus)] false)
      (do (swap! ui update :calts assoc :focus (mod (+ focus (if (#{"ArrowLeft" "ArrowUp"} k) -1 1)) n))
          (render-scene (current))))))

(defn cursor-key!
  "A key at the cursor of a tree's continuum (#650): a…g writes a note there (the pitch with that letter nearest the
   click, or the note just written) and the cursor moves after it; + − make the note just written longer or shorter,
   ↑ ↓ move it a semitone (⇧ an octave); a number n divides the cell of the grid at the cursor in n (2 4 8 its halves,
   quarters, eighths; 3 5 6 7 a tuplet, written in the tree when a note goes in; 1 the cell whole again); Esc takes
   the cursor away. Each one event; every voice is barred again alike, each measure whole."
  [k shift?]
  (let [{:keys [box voice beat midi last] :as cc} (:ccur @ui)
        t (tree-data box)
        letter (get letter-pcs (str/lower-case k))
        refused #(fail "That voice is written with parallel voices or fragments, or a note crosses the cell: edit its notes one by one")
        ;; the voice edited and every voice barred alike (whole measures, as many in each), as one event
        edit! (fn [r cc']
                (gesture! (str "(tree-edit! " box " " (str/join " " (map pr-str (ct/edit-ops t r))) ")"))
                (swap! ui assoc :ccur cc')
                (render-scene (current)))
        after (fn [r] (reduce mt/apply-op t (ct/edit-ops t r)))
        end-of (fn [t' id] (some (fn [e] (when (= id (:id e)) (+ (:beat e) (:wbeats e)))) (ct/voice-events t' nil voice)))]
    (cond
      (= k "Escape") (do (swap! ui assoc :ccur nil) (render-scene (current)))
      ;; a number divides the cell of the grid at the cursor (#650): 2 4 8 in halves…, 3 5 6 7 a tuplet; 1 whole again
      (#{"1" "2" "3" "4" "5" "6" "7" "8" "9"} k)
      (let [n (js/parseInt k 10) g (or (:grid cc) 1) wc (:cell cc)
            ;; in a tuplet already written, the slot at the cursor is the cell: divided again, a tuplet in it
            ra (when-not wc (ct/rtm-at t voice beat))
            cell (cond (and wc (not= n 1) (ct/cell-written? t voice wc)) {:start beat :len g :g0 g}
                       ;; in a proportional rhythm, the share at the cursor (#650)
                       ra {:start (:start ra) :len (:len ra) :g0 g}
                       :else wc)]
        (swap! ui assoc :ccur
               (if (= n 1)
                 (cond-> (assoc cc :cell nil) cell (assoc :grid (:g0 cell) :beat (:start cell)))
                 (let [lv (ct/grid-levels t)
                       ms (or (:start (clojure.core/last (filter #(<= (:start %) (+ beat 1e-6)) lv))) 0)
                       st (or (:start cell) (+ ms (* g (js/Math.floor (+ 1e-6 (/ (- beat ms) g))))))
                       len (or (:len cell) g)]
                   (assoc cc :cell {:start st :len len :n n :g0 (or (:g0 cell) g)} :grid (/ len n) :beat st))))
        (render-scene (current)))
      ;; in a proportional rhythm (:rtm), edited as it is written (#650): a letter gives the share at the cursor its
      ;; pitch, or, in a cell divided there, divides the share and writes the note in its slot
      (and letter (ct/rtm-at t voice beat))
      (let [m (nearest-pc midi letter) ra (ct/rtm-at t voice beat) {:keys [cell]} cc
            div? (and cell (< (js/Math.abs (- (:start cell) (:start ra))) 1e-6) (< (js/Math.abs (- (:len cell) (:len ra))) 1e-6))
            k (when div? (js/Math.round (/ (- beat (:start cell)) (/ (:len cell) (:n cell)))))
            w (or (if div? (ct/rtm-divide-write t voice beat (:n cell) k m) (ct/rtm-write t voice beat m)) (refused))
            nb (if div? (+ (:start cell) (* (inc k) (/ (:len cell) (:n cell)))) (+ (:start ra) (:len ra)))
            out? (or (not div?) (>= (inc k) (:n cell)))]
        (edit! w (cond-> (assoc cc :beat nb :midi m :last nil :rlast (if div? (+ (:start cell) (* k (/ (:len cell) (:n cell)))) (:start ra)))
                   div? (assoc :cell nil :grid (if out? (:g0 cell) (/ (:len cell) (:n cell)))))))
      letter
      (let [m (nearest-pc midi letter) id (str "w" (.toString (js/Date.now) 36))
            {:keys [cell]} cc
            ;; in a divided cell not yet written: its slots made (a tuplet when n asks for one) and the note in its slot
            w (or (when (and cell (not (ct/cell-written? t voice cell)) (< beat (- (+ (:start cell) (:len cell)) 1e-6)))
                    (ct/divide-write t voice (:start cell) (:len cell) (:n cell)
                                     (js/Math.round (/ (- beat (:start cell)) (/ (:len cell) (:n cell)))) m id))
                  (ct/write-note t voice beat m id)
                  (refused))
            t' (after w)
            b' (or (end-of t' id) beat)
            ;; (out of the cell, the grid it was divided from again)
            out? (and cell (>= b' (- (+ (:start cell) (:len cell)) 1e-6)))]
        (edit! w (cond-> (assoc cc :beat b' :midi m :last id :rlast nil) out? (assoc :cell nil :grid (:g0 cell)))))
      (and last (#{"+" "=" "-"} k))
      (let [c (or (ct/change-note t voice last (fn [a] (update a :dur #(* (or % 1) (if (= k "-") 0.5 2))))) (refused))
            t' (after c)]
        (edit! c (assoc cc :beat (or (end-of t' last) beat))))
      ;; the note just written in an :rtm, + − : its share twice or half as heavy among its siblings; the measure as
      ;; long, the others take the rest (#650)
      (and (:rlast cc) (#{"+" "=" "-"} k))
      (let [r (or (ct/rtm-weight t voice (:rlast cc) (if (= k "-") 0.5 2)) (refused))]
        (edit! r (assoc cc :rlast (:start r) :beat (:start r))))
      ;; the note just written in an :rtm, a semitone (⇧ an octave) up or down: its pitch among the :rtm's (#650)
      (and (:rlast cc) (#{"ArrowUp" "ArrowDown"} k))
      (let [d (* (if shift? 12 1) (if (= k "ArrowUp") 1 -1))]
        (edit! (or (ct/rtm-move t voice (:rlast cc) d) (refused)) (assoc cc :midi (+ midi d))))
      (and last (#{"ArrowUp" "ArrowDown"} k))
      (let [d (* (if shift? 12 1) (if (= k "ArrowUp") 1 -1))
            ;; (a name becomes a number, and spelled-in names it as the key and the notes around it ask, #88)
            c (or (ct/spelled-in t (ct/change-note t voice last (fn [a] (let [m (+ (mt/midi-of a) d)]
                                                                          (if (and (string? (:pitch a)) (== m (js/Math.round m))) (assoc a :pitch m) (mt/set-midi a m))))))
                  (refused))]
        (edit! c (assoc cc :midi (+ midi d)))))))

(defn place-cursor!
  "A cursor on the paper of a tree's continuum, at x y: where a letter writes a new note (#650)."
  [id b x y]
  (let [[w h] (box-dims id b) [bx by] (box-pos id b)
        t (continuum-tree id b)
        pt (when t (try (let [o {:lens (:lens b) :view (get (:ctview @ui) id)}
                              p (ct/point t w (- h hdr) (- x bx) (- y by hdr) o)
                              ;; on the grid chosen (1 2 4 8), else on the finest level of the measure's grid seen (#650)
                              g (or (:cgrid @ui) (when p (ct/seen-step (ct/grid-levels t) (:beat p) (ct/beat-px t w (- h hdr) o))) 1)
                              sb (when p (ct/snap (:beat p) g))]
                          ;; on the cursor's grid, drawn where the note will begin: there inside a note or a rest, or
                          ;; the start next to it
                          (when p
                            (if-let [ra (ct/rtm-at t (:voice p) (:beat p))]
                              ;; in a proportional rhythm: on the share there (#650)
                              (assoc p :grid (:len ra) :beat (:start ra))
                            (if-let [tp (or (ct/tuplet-at t (:voice p) (:beat p))
                                            ;; a click in the cell divided last: its slots still (#650)
                                            (let [oc (when (= id (:box (:ccur @ui))) (:cell (:ccur @ui)))]
                                              (when (and oc (<= (:start oc) (+ (:beat p) 1e-6)) (< (:beat p) (- (+ (:start oc) (:len oc)) 1e-6))) (assoc oc :slot (/ (:len oc) (:n oc))))))]
                              ;; in a tuplet: its slots are the grid there (#650)
                              (let [sl (:slot tp) b (+ (:start tp) (* sl (js/Math.round (/ (- (:beat p) (:start tp)) sl))))]
                                (assoc p :grid sl :beat (min b (- (+ (:start tp) (:len tp)) sl))
                                       :cell {:start (:start tp) :len (:len tp) :n (:n tp) :g0 (or (:g0 tp) g)}))
                              (assoc p :grid g :beat (or (ct/write-beat t (:voice p) sb) sb))))))
                        (catch :default _ nil)))]
    (swap! ui assoc :tsel nil :sel nil :nsel nil :ccur (when pt (assoc pt :box id)))
    (render-scene (current))))

(defn open-meter-field!
  "A click on a bar number of a tree's continuum (or, with :key, on its clef and key signature, bar 1): a field for the
   meter and the key from that bar on (3/4, F, 6/8 dm…, either or both); Enter writes them in every voice, barred again
   from there, as one event; Esc closes it (#650, #88). The notes keep their names: ⇧⌥+click on one names its stretch
   again."
  [id bar x y & [what]]
  (when-let [old ($ "meter-edit")] (.remove old))
  (let [inp (js/document.createElement "input") done (atom false)
        close! (fn [] (when-not @done (reset! done true) (.remove inp)))
        t (tree-data id)
        m-at (nth (filter #(= :measure (mt/tag %)) (tree-seq mt/node? mt/kids (mt/with-meters (mt/expand t)))) (dec bar) nil)
        cur-meter (some-> m-at mt/attrs :meter)
        ;; (as Kairotic writes a key: a major one in capitals, Bb; one written bb reads the same)
        cur-key (some-> (if (= bar 1) (ct/key-at t) (some-> m-at mt/attrs :key)) sp/key-text)]
    (set! (.-id inp) "meter-edit")
    (set! (.-className inp) "edit")
    (.setAttribute inp "spellcheck" "false")
    (set! (.-value inp) (if (= what :key)
                          (str (or cur-key ""))
                          (str/trim (str (when cur-meter (str/join "/" cur-meter)) (when cur-key (str " " cur-key))))))
    (set! (.-placeholder inp) (str "from bar " bar " on: a meter (3/4) and/or a key (F, dm, Eb) · Esc: none"))
    (let [[px py] (wrap-px x (- y 4))]
      (set! (.. inp -style -left) (str px "px"))
      (set! (.. inp -style -top) (str py "px")))
    (.addEventListener inp "keydown"
      (fn [e]
        (.stopPropagation e)
        (case (.-key e)
          "Escape" (close!)
          "Enter" (let [txt (str/trim (.-value inp))
                        [_ p q rst] (re-matches #"(?:(\d+)\s*/\s*(\d+))?\s*(.*)" txt)
                        meter (when p [(js/parseInt p 10) (js/parseInt q 10)])
                        k (when (seq rst) (sp/key-text rst))
                        ok-meter (or (nil? meter) (and (#{1 2 4 8 16 32} (second meter)) (pos? (first meter))))
                        ok-key (or (nil? k) (some? (sp/parse-key k)))]
                    (if-not (and ok-meter ok-key (or meter k (= what :key)))
                      (do (.add (.-classList inp) "bad")
                          ;; a small letter alone is a note: say how a key is written (E, em)
                          (when-not ok-key (set! (.-title inp) (sp/key-problem rst)) (repl-print! "err" (esc (sp/key-problem rst)))))
                      (let [t1 (if meter (ct/set-meter t bar meter) t)
                            ;; a key field left empty takes the key away (from bar 1)
                            t2 (when t1 (if (or k (= what :key)) (ct/set-key t1 bar k) t1))]
                        (close!)
                        (if t2
                          (let [ops (into (if (not= (mt/attrs t) (mt/attrs t2)) [[:attrs [] (mt/attrs t2)]] []) (ct/voice-ops t t2))]
                            (when (seq ops) (gesture! (str "(tree-edit! " id " " (str/join " " (map pr-str ops)) ")"))))
                          (repl-print! "err" (esc "A voice is written with tuplets, parallel voices or fragments: its meter is changed in its code"))))))
          nil)))
    (.addEventListener inp "blur" (fn [_] (close!)))
    (.appendChild ($ "canvas-wrap") inp)
    (.focus inp)
    (.select inp)))

(defn continuum-paper!
  "A press on the paper of a tree's continuum: let go where it was, a cursor there (place-cursor!); dragged, the
   paper moves in time, when it is zoomed (#650)."
  [e id b x y]
  (if (and (= "tree" (box-class (:text b))) (not (locked?)))
    (do (.preventDefault e)
        (swap! ui assoc :drag nil :ctpan {:box id :x0 x :y0 y :view (get (:ctview @ui) id) :moved false}))
    (when (:tsel @ui) (swap! ui assoc :tsel nil) (render-scene (current)))))

(defn ct-span
  "The width in time of the paper of continuum id, in the scene's units (x1 - x0)."
  [id b]
  (let [[w h] (box-dims id b) {:keys [x0 x1]} (ct/layout w (- h hdr))] (- x1 x0)))

(defonce ct-frame (atom nil))

(defn ct-render-soon!
  "The scene drawn again at the next frame, once however many wheel or drag steps of a continuum came before it:
   zoom and pan follow the hand without drawing more often than the screen shows (#650)."
  []
  (when-not @ct-frame
    (reset! ct-frame (js/requestAnimationFrame (fn [_] (reset! ct-frame nil) (render-scene (current)))))))

(defn ct-pan-move! [x y]
  (let [{:keys [box x0 y0 view moved] :as p} (:ctpan @ui)
        b (get-in (current) [:boxes box])
        far (or moved (> (+ (js/Math.abs (- x x0)) (js/Math.abs (- y y0))) (screen-px 3)))]
    (when (and b far)
      (swap! ui assoc :ctpan (assoc p :moved true))
      (when (ct/zoomed? view)
        (swap! ui assoc-in [:ctview box] (ct/pan-view view (/ (- x0 x) (ct-span box b))))
        (swap! ui assoc :ctlast box)
        (ct-render-soon!)))))

(defn ct-pan-end! []
  (let [{:keys [box x0 y0 moved]} (:ctpan @ui) b (get-in (current) [:boxes box])]
    (swap! ui assoc :ctpan nil)
    (when (and b (not moved)) (place-cursor! box b x0 y0))))

(defn ct-zoom!
  "The wheel over a continuum, anywhere on its paper (#650). ⌘/Ctrl+wheel or a pinch: its time zoomed around the
   pointer. Once zoomed, ⇧+wheel or a sideways swipe moves it in time (without a modifier and not zoomed, the wheel
   scrolls the page as always). Yours alone, not in the work."
  [e]
  (when-let [root (or (closest e ".ct-root") (closest e ".mus-body"))]
    (let [[id b] (el-box root)
          zoom? (or (.-ctrlKey e) (.-metaKey e))
          unit (case (.-deltaMode e) 1 33 2 400 1)   ; a line of the wheel is about 33 pixels
          dx (* (.-deltaX e) unit) dy (* (.-deltaY e) unit)
          ;; ⇧+wheel: some systems already turn it into a sideways scroll (deltaX)
          side (if (.-shiftKey e) (if (zero? dx) dy dx) (when (> (js/Math.abs dx) (js/Math.abs dy)) dx))
          view (when b (get (:ctview @ui) id))]
      (when (and b (= "tree" (box-class (:text b))))
        (cond
          zoom?
          (do (.preventDefault e)
              (let [[x _] (pt e) [w h] (box-dims id b) [bx _] (box-pos id b)
                    {:keys [x0 x1]} (ct/layout w (- h hdr))
                    u (max 0 (min 1 (/ (- x bx x0) (- x1 x0))))
                    ;; a pinch comes as small ctrl+wheel steps
                    v (ct/zoom-view view (js/Math.exp (* -0.0025 dy)) u)]
                (swap! ui assoc-in [:ctview id] (when (ct/zoomed? v) v))
                (swap! ui assoc :ctlast id)
                (ct-render-soon!)))
          (and side (ct/zoomed? view))
          (do (.preventDefault e)
              (swap! ui assoc-in [:ctview id] (ct/pan-view view (/ side (ct-span id b))))
              (swap! ui assoc :ctlast id)
              (ct-render-soon!)))))))

(defn ct-whole!
  "⌘0 / Ctrl+0: the continuum zoomed last seen whole again; true if there was one."
  []
  (let [id (:ctlast @ui)]
    (when (and id (get (:ctview @ui) id))
      (swap! ui update :ctview dissoc id)
      (render-scene (current))
      true)))

(defn score-click!
  "Click on a score: a note picks its stroke; elsewhere, the nearest position of that system is requested."
  [e id b x y]
  (let [gn (or (.closest (.-target e) "g.note") (.closest (.-target e) "g.rest"))
        m (when gn (re-matches #"n-([^-]+)-([^-]+)-(\d+)" (str (.-id gn))))
        tid (when m (keyword (nth m 2)))
        c (get @score-cache id)
        piece (when (and gn (:from c)) (first (filter (fn [pc] (= (:id pc) (.-id gn))) (:pieces c))))
        ;; a note or rest of a canvas hz's own strokes, quantized: alt-click divides its beat another way
        qpiece (when (and gn (.-altKey e) (not (:from c)) (not (live-tree id)) (not (kept-tree b)))
                 (first (filter (fn [pc] (= (:id pc) (.-id gn))) (:pieces c))))]
    (cond
      ;; the note's own tree: after mt par or mt seq a score shows notes of several (#650)
      (and piece (:src piece))
      (select-tree-note! id piece (or (:box (:src piece)) (:from c)))
      ;; ⌥⌘-click (alt-ctrl-click): this note starts a bar (issue #106)
      (and qpiece (or (.-metaKey e) (.-ctrlKey e)))
      (do (downbeat! id (:t qpiece))
          (repl-print! "out" (esc (str "; " id " · the note at " (cv/fmt (:t qpiece)) " starts a bar ((downbeat! " id " nil) forgets it)"))))
      (and qpiece (.-shiftKey e) (:midi qpiece))
      (let [nm (enharmonic! id (:t qpiece) (:midi qpiece))]
        (repl-print! "out" (esc (str "; " id " · the note at " (cv/fmt (:t qpiece)) " written " nm " (shift-alt-click again: another name)"))))
      qpiece
      (let [ch (division! id (:t qpiece))]
        (repl-print! "out" (esc (str "; " id " · the beat at " (cv/fmt (:t qpiece)) " divided " (pr-str ch) " (alt-click again: another way; (division! " id " " (cv/fmt (:t qpiece)) " nil): the quantizer's)"))))
      (and tid (get-in b [:data :strokes tid]))
      (swap! ui assoc :sel nil :nsel [id tid])
      :else
      (let [lx (- x (:x b) 4) ly (- y (:y b) hdr 4)
            as (filter (fn [a] (<= (:y0 a) ly (:y1 a))) (get-in @score-cache [id :anchors]))]
        (swap! ui assoc :sel nil :nsel nil :tsel nil)
        (when (seq as)
          (pos-click! id (:t (apply min-key (fn [a] (js/Math.abs (- (:x a) lx))) as))))))))

(defn snap-t [d t] (let [q (cv/quantize-t (:gx d) t)] (if (cv/generic? d) q (max 0 q))))
(defn snap-f [d f] (cv/quantize-f (:gy d) f))

(defn number-value [id b]
  (let [v (or (second (last-shown id)) (get-in @eng/rt [:states (fid id)]) (eng/num-of (first (eng/args-of (:text b)))) 0)]
    (if (number? v) v 0)))

;; the code of a box opens in the editor window (14-editor.cljs)
(declare open-code-editor! open-code-when-here! close-code-win!)

(defn param-k
  "How a parameter is named in a message: a keyword if possible (:cutoff), otherwise a string."
  [label] (if (re-matches #"[A-Za-z][A-Za-z0-9_\-]*" (str label)) (keyword label) (str label)))

(defn param-of [b label] (first (filter (fn [p] (= (:label p) label)) (code-params b))))

(defn value-at-x [b p x]
  (let [[w _] (box-dims nil b) tw (- w param-x0 64)
        u (max 0 (min 1 (/ (- x (:x b) param-x0) tw)))
        v (+ (:min p) (* u (- (:max p) (:min p))))
        st (:step p)]
    (cv/round-to (if (and (number? st) (pos? st)) (* st (js/Math.round (/ v st))) v) 4)))

(defn send-quiet! [id v]
  (let [was-on (eng/running?)]
    (inject-local! (fid id) 0 v)
    (when-not was-on (transport-info!) (js/requestAnimationFrame (fn [_] (live!))))
    (render-overlay!)))

;; ───── dragging a number of a box (#650, Bret Victor's scrubbable numbers) ─────
;; In its inspector (by the name of the number, or ⌥ on its field) or with ⌥ on the number written in the box:
;; dragging to the right raises it, to the left lowers it, by its last decimal (⇧: one more decimal). While it
;; is dragged the box sounds with the new value (a ghost, preview!); releasing keeps it, one event.

(defn decimals [s] (let [i (.indexOf s ".")] (if (neg? i) 0 (- (count s) i 1))))

(defn dragged-number
  "The number written as s, moved dx pixels: a step of its last decimal every 4 pixels (fine: one more decimal)."
  [s dx fine?]
  (let [d (+ (decimals s) (if fine? 1 0))
        v (+ (js/parseFloat s) (* (js/Math.round (/ dx 4)) (js/Math.pow 10 (- d))))]
    (.toFixed v d)))

(defn arg-drag-text
  "The text of the box with the dragged number written as s."
  [{:keys [text0 what d]} s]
  (case (first what)
    :tok (let [{:keys [start end]} (get (number-spans text0) (second what))]
           (if start (str (subs text0 0 start) s (subs text0 end)) text0))
    :arg (comp/args-text d (klass text0) (assoc (comp/args-for d text0) (second what) (js/parseFloat s)))))

(defn start-arg-drag!
  "Starts dragging a number of box id: what is [:tok i] (the i-th number of its text) or [:arg a] (a declared
   argument); field, if any, shows the value while it moves."
  [e id what field]
  (when-let [b (get-in (current) [:boxes id])]
    (let [d (box-def b)
          s0 (case (first what)
               :tok (:s (get (number-spans (:text b)) (second what)))
               :arg (let [v (get (comp/args-for d (:text b)) (second what))] (when (number? v) (cv/fmt v))))]
      (when s0
        (when field (.blur field))
        (swap! ui assoc :argdrag {:id id :path (cmd-path) :text0 (:text b) :what what :d d :s0 s0
                                  :x0 (.-clientX e) :field field :text (:text b)})))))

(defn move-arg-drag! [e]
  (when-let [{:keys [id path s0 x0 field text] :as st} (:argdrag @ui)]
    (let [s (dragged-number s0 (- (.-clientX e) x0) (.-shiftKey e))
          t (arg-drag-text st s)]
      (when field (set! (.-value field) s))
      (when (not= t text)
        (swap! ui assoc-in [:argdrag :text] t)
        (preview! {:path path :texts {id t} :why (str "a number of " id ", dragged")})))))

(defn end-arg-drag! []
  (when-let [{:keys [id text0 text]} (:argdrag @ui)]
    (swap! ui assoc :argdrag nil)
    (if (not= text text0)
      (gesture! (str "(keep! " id ")"))
      (discard! id))
    (render-inspector!)))

;; ⌥ held (and not in presentation): the numbers that can be dragged are marked, on the boxes and in the inspector
(defn alt-held! [on] (.toggle (.-classList js/document.body) "alt-held" (boolean (and on (not @pres-mode)))))
(.addEventListener js/window "keydown" (fn [e] (when (= (.-key e) "Alt") (alt-held! true))))
(.addEventListener js/window "keyup" (fn [e] (when (= (.-key e) "Alt") (alt-held! false))))
(.addEventListener js/window "blur" (fn [_] (alt-held! false)))
(.addEventListener js/window "pointermove" (fn [e] (alt-held! (.-altKey e)) (when (:argdrag @ui) (move-arg-drag! e))))
(.addEventListener js/window "pointerup" (fn [_] (when (:argdrag @ui) (end-arg-drag!))))

(defn char-under
  "The index of the character of the box's text under the pointer (its text written whole), or nil."
  [e b]
  (when-let [t (some (fn [t] (when (= (.-textContent t) (str (:text b))) t))
                     (some-> (.-target e) (.closest ".box") (.querySelectorAll "text") array-seq))]
    (let [m (.getScreenCTM t)
          pt (when m (.matrixTransform (js/DOMPoint. (.-clientX e) (.-clientY e)) (.inverse m)))
          i (when pt (.getCharNumAtPosition t pt))]
      (when (and i (not (neg? i))) i))))

(defn number-under
  "The index of the number written in the box's text under the pointer (⌥+drag on a box), or nil."
  [e b]
  (when-let [i (char-under e b)]
    (some (fn [[k {:keys [start end]}]] (when (<= start i (dec end)) k))
          (map-indexed vector (number-spans (:text b))))))

(defn ref-under?
  "Is the pointer on the @name of a `class @name` box (its link)?"
  [e b]
  (when-let [i (char-under e b)]
    (let [t (str (:text b)) a (.indexOf t "@")]
      (and (>= a 0) (<= a i) (let [z (.indexOf t " " a)] (< i (if (neg? z) (count t) z)))))))

(defn send-flat-quiet! [f v]
  (let [was-on (eng/running?)]
    (inject-local! f 0 v)
    (when-not was-on (transport-info!) (js/requestAnimationFrame (fn [_] (live!))))
    (render-overlay!)))

(defn ctl-gesture!
  "Calls the :gesture of the box being dragged; if the value changes, sends it to its inlet 0."
  [x y fine]
  (when-let [{:keys [f b ox oy x0 y0 start hit] :as cd} (:ctldrag @ui)]
    (let [v (try ((:gesture (box-def b))
                  (assoc (ctl-m* f b) :start start :x (- x ox) :y (- y oy) :dx (- x x0) :dy (- y y0) :fine (boolean fine) :hit hit))
                 (catch :default e (js/console.error "gesture" e) nil))]
      (swap! ui update :ctldrag assoc :x x :y y :fine (boolean fine))
      (when (and (some? v) (not= v (:v cd)))
        (swap! ui assoc-in [:ctldrag :v] v)
        (send-flat-quiet! f v)))))

(defn ctl-release-value
  "On release, the :gesture of the box is asked once more with :up true; what it returns is the value
  that stays in the history. A :gesture that ignores :up returns the last value, as before."
  [{:keys [f b ox oy x0 y0 x y fine start v hit]}]
  (let [x (or x x0) y (or y y0)
        u (try ((:gesture (box-def b))
                (assoc (ctl-m* f b) :start start :x (- x ox) :y (- y oy) :dx (- x x0) :dy (- y y0)
                       :fine (boolean fine) :up true :hit hit))
               (catch :default e (js/console.error "gesture" e) v))]
    (if (some? u) u v)))

(defn ctl-commit!
  "Leaves the value v of a control in the history, as its drag does on release: a box whose class keeps
   it (:persist, a knob) is rewritten with its new arguments (this tab already sent the value); any other
   sends it as a gesture, whose code starts with `echo` ((send! :b3 … or (send-to! :b7.b4 …), the number
   written by `fmt`."
  [{:keys [f id echo]} v fmt]
  (let [b (when id (get-in (current) [:boxes id])) d (when b (box-def b))]
    (if (and b (:persist d))
      (when (some? v)
        (let [t (comp/args-text d (klass (:text b)) (merge (comp/args-for d (:text b)) ((:persist d) v)))]
          ;; this tab already sent the value: the new text need not send it again
          (swap! echoed assoc f t)
          (when (not= t (:text b)) (gesture! (str "(text! " id " " (pr-str t) ")")))))
      (gesture! (str echo (cond (number? v) (fmt v) (some? v) (pr-str v) :else ":bang") ")")))))

(defn send-to!
  "Sends a message to inlet 0 of a box inside a sub-patch of this view: (send-to! :b7.b4 0.5)."
  [rel v]
  (let [was-on (eng/running?)]
    (inject-local! (eng/flat-id (engine-path) rel) 0 v)
    (when-not was-on (transport-info!) (js/requestAnimationFrame (fn [_] (live!))))
    v))

(defn press-ctl!
  "A press on a box with :on-press: what its :gesture gives for the part pressed (buttons; between its parts nothing
   happens), or a bang if it has none (quantize, sample), is sent, once, as a msg box does."
  [f b ox oy x y echo alt]
  (let [m (ctl-m* f b)
        g (or (:gesture (box-def b)) (constantly :bang))
        v (try (g (assoc m :x (- x ox) :y (- y oy) :dx 0 :dy 0 :alt (boolean alt)
                         :hit (shp/hit-near (ctl-shapes* m b) [(- x ox) (- y oy)] 3)))
               (catch :default e (js/console.error "gesture" e) nil))]
    (when (some? v) (gesture! (str echo (pr-str v) ")")))))

(defn start-ctl-drag!
  ([f b ox oy x y echo] (start-ctl-drag! f b ox oy x y echo false))
  ([f b ox oy x y echo fine]
   (swap! ui assoc :sel nil :nsel nil
          :ctldrag {:f f :b b :ox ox :oy oy :x0 x :y0 y :start (second (shown-flat f)) :v nil :echo echo
                    ;; the part of its view pressed (a shape with :hit), worked out from the shapes themselves
                    :hit (try (shp/hit-near (ctl-shapes* (ctl-m* f b) b) [(- x ox) (- y oy)]) (catch :default _ nil))})
   (ctl-gesture! x y fine)))

;; ───── the number typed, for each kind of control (issue #32) ─────

(defn ctl-number
  "The number a control with a :gesture (engine id f) holds now, or nil if its gesture does not give
   numbers (a keyboard gives notes): what it last showed, its state, or what its gesture gives at rest."
  [f b]
  (let [g (:gesture (box-def b))]
    (when (fn? g)
      (let [m (ctl-m* f b)
            at-rest (try (g (assoc m :start (:shown m) :x 0 :y 0 :dx 0 :dy 0 :fine false))
                         (catch :default _ nil))]
        (when (number? at-rest)
          (first (filter number? [(:shown m) (:state m) at-rest])))))))

(defn ctl-typed!
  "A number typed into a control with a :gesture (cd as for a drag: :f :b :id :echo). One that keeps its
   value in its text (a knob) gets it first, so the text keeps what its :receive made of it (a knob keeps
   it between its min and max); any other is sent it by the gesture itself."
  [{:keys [f b id] :as cd} v]
  (if (and id (:persist (box-def b)))
    (do (send-flat-quiet! f v)
        (let [st (get-in @eng/rt [:states f])] (ctl-commit! cd (if (number? st) st v) typed-str)))
    (ctl-commit! cd v typed-str)))

(defn type-ctl!
  "Opens the field over a control with a :gesture whose top-left corner is at x y and size [w h]."
  [cd x y [w h] v]
  (open-number-input! {:x x :y (+ y (max 0 (- (/ h 2) 13))) :value v :commit! (fn [n] (ctl-typed! cd n))}))

(defn type-number-box!
  "Opens the field over the number box id."
  [id b]
  (open-number-input! {:x (+ (:x b) grip) :y (- (:y b) 2) :value (number-value id b)
                       ;; like a knob's: sent, and kept in its text
                       :commit! (fn [n] (ctl-typed! {:f (fid id) :b b :id id :echo (str "(send! " id " ")} n))}))

(defn param-typed-value
  "A typed value for parameter p of a code box, kept between its min and max (Faust clamps it too: so
   the history keeps what sounds)."
  [p v] (if (< (:min p) (:max p)) (max (:min p) (min (:max p) v)) v))

(defn send-param! [id label v]
  (gesture! (str "(send! " id " [" (pr-str (param-k label)) " " (typed-str v) "])")))

(defn type-param!
  "Opens the field over parameter `label` of code box id. `before` is the value it had before the first
   click of the double-click (a click on the slider moves it there): Esc puts that back."
  [id b label before]
  (let [{:keys [y-par params]} (code-geom b)
        i (or (first (keep-indexed (fn [i q] (when (= (:label q) label) i)) params)) 0)
        p (nth params i nil)]
    (when p
      (open-number-input!
       {:x (+ (:x b) param-x0) :y (+ (:y b) y-par (* i param-h) -4) :value before
        :commit! (fn [n] (send-param! id label (param-typed-value p n)))
        :cancel! (fn [] (when (and (number? before) (not= before (param-value id b p))) (send-param! id label before)))}))))

;; ───── selection: one box, several (⇧+click or a frame drawn on the paper), moved or deleted together ─────
;; A plain click selects a box and moves it; ⌘/Ctrl+click also opens its inspector (its arguments and text).

(defn scene-boxes
  "The boxes on screen, where they are drawn (their presentation places, in presentation)."
  [] (:boxes (scene-of (current))))

(defn group-drag
  "Several boxes start moving together from the pointer at x y (nil if none of them is on screen)."
  [ids x y]
  (let [bs (scene-boxes)
        from (into {} (for [id ids :let [b (get bs id)] :when b] [id [(:x b) (:y b)]]))]
    (when (seq from) {:ids from :x0 x :y0 y :gx 0 :gy 0 :moved false})))

;; In presentation (issue #57) the paper is for playing: no new boxes, no wires, no selection with the mouse
;; (no frame, ⇧+click, ⌘/Ctrl+click, ⌘/Ctrl+A; a click does not select, so Delete cannot remove a box). In the
;; editor's Present a box can still be dragged to a new place, one at a time; in a Release/Perform embed not.

(defn locked? "In presentation: the paper is for playing." [] (boolean @pres-mode))

;; ⌘/Ctrl held at the last press: in presentation, only ⌘+drag moves a box (a plain drag plays it, or
;; does nothing), so that a canvas hz, a canvas or a knob is not moved by its header or its grip by mistake
(defonce mod-press (atom false))

(defn pick-box!
  "A plain click on a box: if it is one of several selected, they all start moving; otherwise it alone is
   selected (its inspector closed) and starts moving. `extra` is merged into the ui state. In presentation
   nothing is selected: in the editor ⌘/Ctrl+drag moves the box to a new place (a plain drag leaves it where it
   is), in an embed it stays."
  ([id b x y] (pick-box! id b x y nil))
  ([id b x y extra]
   (let [ids (sel-ids)]
     (cond
       (locked?)
       (swap! ui merge {:sel nil :insp nil :nsel nil
                        :drag (when (and (not embed-mode) @mod-press)
                                {:id id :dx (- x (:x b)) :dy (- y (:y b)) :x (:x b) :y (:y b) :moved false})}
              extra)
       (and (> (count ids) 1) (contains? ids id))
       ;; released without moving, the click selects that box alone (see end-gesture!)
       (swap! ui merge {:nsel nil :drag (some-> (group-drag ids x y) (assoc :clicked id))} extra)
       :else
       (swap! ui merge {:sel [:box id] :insp nil :nsel nil
                        :drag {:id id :dx (- x (:x b)) :dy (- y (:y b)) :x (:x b) :y (:y b) :moved false}}
              extra)))))

(defn inspect-box!
  "⌘/Ctrl+click on a box: selects it, opens its inspector, and it can be moved."
  [id b x y]
  (swap! ui assoc :sel [:box id] :insp id :nsel nil :tsel nil :last-box-click nil
         :drag {:id id :dx (- x (:x b)) :dy (- y (:y b)) :x (:x b) :y (:y b) :moved false}))

(defn shift-pick
  "The box a ⇧+click adds to (or takes out of) the selection; nil where ⇧ already means something else
   (on the drawing area of a canvas it draws a straight stroke; on the body of a box with a
   :gesture it is part of the gesture, fine control or a chord: there the grip selects)."
  [e]
  (when (and (.-shiftKey e) (not (closest e ".port")) (not (locked?)))
    (when-let [el (closest e ".box")]
      (let [[id b] (el-box el)]
        (when (and b (not (and (closest e ".mus-body") (= :canvas (display-of b))))
                   (not (and (closest e ".box.act") (not (closest e ".grip")) (fn? (:gesture (box-def b))))))
          id)))))

(defn toggle-box!
  "⇧+click: the box joins the selection, or leaves it; what stays selected can be dragged at once."
  [id x y]
  (let [ids (sel-ids) now (if (contains? ids id) (disj ids id) (conj ids id))]
    (swap! ui assoc :sel (sel-of now) :insp nil :nsel nil :tsel nil
           :drag (when (contains? now id) (group-drag now x y)))))

(defn group-offset
  "The offset of a group being dragged. The paper has no edge (#650); a presentation has: no box goes past its top or its
   left, where the panel of a sub-patch would cut it."
  [{:keys [ids x0 y0]} x y]
  (if (locked?)
    [(max (- x x0) (- (apply min (map first (vals ids)))))
     (max (- y y0) (- (apply min (map second (vals ids)))))]
    [(- x x0) (- y y0)]))

;; the frame: drawn from an empty place of the paper, it selects every box it touches (⇧ adds to the selection)

(defn marquee-rect [{:keys [x0 y0 x y]}]
  [(min x0 x) (min y0 y) (js/Math.abs (- x x0)) (js/Math.abs (- y y0))])

(defn marquee-hits
  "The boxes on screen that the frame touches."
  [m]
  (let [[mx my mw mh] (marquee-rect m)]
    (set (for [[id b] (scene-boxes)
               :let [[w h] (box-dims id b)]
               :when (and (< mx (+ (:x b) w)) (< (:x b) (+ mx mw)) (< my (+ (:y b) h)) (< (:y b) (+ my mh)))]
           id))))

(defn mark-hits!
  "Marks on screen the boxes the frame is touching (without drawing the whole patch again)."
  [hits]
  (doseq [el (array-seq (.querySelectorAll ($ "scene") ".box"))]
    (.toggle (.-classList el) "hit" (contains? hits (keyword (.. el -dataset -box))))))

(defn draw-marquee! [m]
  (let [r (or ($ "marquee")
              (let [r (js/document.createElementNS "http://www.w3.org/2000/svg" "rect")]
                (.setAttribute r "id" "marquee")
                (.setAttribute r "class" "marquee")
                (.appendChild svg r)
                r))
        [x y w h] (marquee-rect m)]
    (.setAttribute r "x" x)
    (.setAttribute r "y" y)
    (.setAttribute r "width" w)
    (.setAttribute r "height" h)
    (mark-hits! (marquee-hits m))))

(defn end-marquee! [m]
  (when-let [r ($ "marquee")] (.remove r))
  (mark-hits! #{})
  (let [hits (if (:moved m) (marquee-hits m) #{})]
    (swap! ui assoc :marquee nil :insp nil :sel (sel-of (if (:add m) (into (:base m) hits) hits)))))

;; on a Mac, Ctrl+click is also a right click: on a box it opens the inspector, not the browser's menu
;; ───── annotating (Study 26): marks drawn on a layer, anchored to the box nearest each point ─────
;; (:annot @ui) = {:tool :draw|:arrow|:text|:move|:erase :layer :notes} while the Annotate bar is open;
;; (:adraw @ui) the mark being drawn. What is drawn stays in the history as (mark …).

(defn drawn-boxes
  "The boxes on screen now, with their place and size: [[id [x y w h]] …]."
  []
  (let [p (scene-of (current))]
    (for [[id b] (:boxes p)] (let [[x y] (box-pos id b) [w h] (box-dims id b)] [id [x y w h]]))))

(defn anchor-of
  "Where a point of a mark is anchored: to the box nearest it (within 150 px), from its top-left corner, or to the paper."
  [[x y]]
  (let [d (fn [[bx by bw bh]] (js/Math.hypot (max 0 (- bx x) (- x (+ bx bw))) (max 0 (- by y) (- y (+ by bh)))))
        [id [bx by] :as best] (first (sort-by (fn [[_ r]] (d r)) (drawn-boxes)))
        r1 (fn [v] (/ (js/Math.round (* 10 v)) 10))]
    (if (and best (< (d (second best)) 150))
      [id (r1 (- x bx)) (r1 (- y by))]
      [:patch (r1 x) (r1 y)])))

(defn annot-layer [] (or (:layer (:annot @ui)) (first (keys (:layers (current)))) :notes))

(defn mark-hit
  "The mark of a shown layer under [x y], or nil."
  [[x y :as q]]
  (let [p (current)
        sd (fn [[px py] [ax ay] [bx by]]
             (let [dx (- bx ax) dy (- by ay) L2 (+ (* dx dx) (* dy dy))
                   u (if (zero? L2) 0 (max 0 (min 1 (/ (+ (* (- px ax) dx) (* (- py ay) dy)) L2))))]
               (js/Math.hypot (- px (+ ax (* u dx))) (- py (+ ay (* u dy))))))]
    (->> (:marks p)
         (filter (fn [[_ m]] (layer-shown? p (:layer m))))
         (keep (fn [[id m]]
                 (when-let [ps (mark-points p m)]
                   (let [dist (if (= :text (:kind m))
                                (let [[[tx ty]] ps] (if (and (<= (- tx 4) x (+ tx (* 8 (count (:txt m))))) (<= (- ty 16) y (+ ty 5))) 0 99))
                                (apply min 99 (map (fn [a b] (sd q a b)) ps (rest ps))))]
                     (when (< dist 8) [dist id])))))
         (sort-by first) first second)))

(defn annot-preview []
  (when-let [{:keys [kind px]} (:adraw @ui)]
    (let [pts (str/join " " (map (fn [[x y]] (str (js/Math.round x) "," (js/Math.round y))) px))]
      (case kind
        :draw (str "<polyline class=\"amark new\" points=\"" pts "\"></polyline>")
        :arrow (str "<polyline class=\"amark new\" points=\"" pts "\"></polyline>")
        ""))))

(defn annot-down! [x y]
  (let [{:keys [tool]} (:annot @ui) lid (annot-layer)]
    (case tool
      :draw (swap! ui assoc :adraw {:kind :draw :px [[x y]]})
      :arrow (swap! ui assoc :adraw {:kind :arrow :px [[x y] [x y]]})
      :text (let [t (str/trim (str (some-> ($ "annot-text") .-value)))]
              (if (seq t)
                (gesture! (str "(mark " lid " " (next-mark-id) " " (pr-str {:kind :text :at (anchor-of [x y]) :txt t}) ")"))
                (some-> ($ "annot-text") .focus)))
      :erase (do (swap! ui assoc :adraw {:kind :erase})
                 (when-let [id (mark-hit [x y])] (gesture! (str "(unmark " id ")"))))
      ;; moving a mark: pressed near one end of a line or an arrow, only that end (it is anchored again where
      ;; it is let go); anywhere else on the mark, all of it (each point keeps its anchor)
      :move (when-let [id (mark-hit [x y])]
              (let [p (current) m (get-in p [:marks id]) ps (when (:pts m) (mark-points p m))
                    near (fn [i] (when-let [[px py] (and ps (nth ps i nil))] (< (js/Math.hypot (- x px) (- y py)) 9)))
                    end (cond (not ps) nil (near 0) 0 (near (dec (count ps))) (dec (count ps)) :else nil)]
                (swap! ui assoc :adraw {:kind :move :id id :x0 x :y0 y :x x :y y :end end})))
      nil)
    (render-layers!)))

(defn annot-move! [x y]
  (when-let [{:keys [kind px]} (:adraw @ui)]
    (case kind
      :draw (let [[lx ly] (peek px)]
              (when (> (js/Math.hypot (- x lx) (- y ly)) 3)
                (swap! ui update-in [:adraw :px] conj [x y])
                (render-layers!)))
      :arrow (do (swap! ui assoc-in [:adraw :px 1] [x y]) (render-layers!))
      :move (do (swap! ui update :adraw assoc :x x :y y) (render-layers!))
      :erase (when-let [id (mark-hit [x y])] (gesture! (str "(unmark " id ")")))
      nil)))

(defn annot-up! []
  (when-let [{:keys [kind px id x0 y0 x y end]} (:adraw @ui)]
    (swap! ui assoc :adraw nil)
    (let [lid (annot-layer)]
      (case kind
        :draw (when (> (count px) 1)
                (let [ps (cv/simplify (vec px) 1.2)]
                  (gesture! (str "(mark " lid " " (next-mark-id) " " (pr-str {:kind :line :pts (mapv anchor-of ps)}) ")"))))
        :arrow (let [[a b] px]
                 (when (> (js/Math.hypot (- (first b) (first a)) (- (second b) (second a))) 8)
                   (gesture! (str "(mark " lid " " (next-mark-id) " " (pr-str {:kind :arrow :pts [(anchor-of a) (anchor-of b)]}) ")"))))
        :move (let [r1 (fn [v] (/ (js/Math.round (* 10 v)) 10)) dx (r1 (- x x0)) dy (r1 (- y y0))
                    p (current) m (get-in p [:marks id])]
                (when (and m (> (+ (js/Math.abs dx) (js/Math.abs dy)) (screen-px 2)))
                  (if (some? end)
                    ;; one end: anchored again where it was let go (to the box nearest it, or to the paper)
                    (let [[ex ey] (nth (mark-points p m) end)]
                      (gesture! (str "(mark " (:layer m) " " id " " (pr-str (dissoc (set-point m end (anchor-of [(+ ex dx) (+ ey dy)])) :layer)) ")")))
                    (gesture! (str "(move-mark " id " " dx " " dy ")")))))
        nil))
    (render-layers!)))

(defn render-annot-bar!
  "The Annotate bar: its tool, its layer and how that layer is shown."
  []
  (let [bar ($ "annot-bar") a (:annot @ui)]
    (when bar
      (set! (.-hidden bar) (nil? a))
      (.toggle (.-classList ($ "annot-toggle")) "on" (some? a))
      (.toggle (.-classList js/document.body) "annotating" (some? (:tool a)))
      (.toggle (.-classList js/document.body) "annot-move" (= :move (:tool a)))
      (when a
        (let [p (current) lid (annot-layer) l (or (get-in p [:layers lid]) layer-default)
              inp ($ "annot-layer")]
          (doseq [btn (array-seq (.querySelectorAll bar "[data-atool]"))]
            (.setAttribute btn "aria-pressed" (str (= (name (or (:tool a) "")) (.. btn -dataset -atool)))))
          (when-not (= inp (.-activeElement js/document)) (set! (.-value inp) (name lid)))
          (set! (.-innerHTML ($ "annot-layers")) (apply str (for [k (sort (map name (keys (:layers p))))] (str "<option value=\"" (esc k) "\"></option>"))))
          (set! (.-textContent ($ "annot-z")) (name (:z l)))
          (set! (.-checked ($ "annot-show-patch")) (contains? (:show l) :patch))
          (set! (.-checked ($ "annot-show-present")) (contains? (:show l) :present)))))))

(defn annotate
  "Opens the Annotate bar (with a tool: :draw :arrow :text :erase), or closes it: (annotate) · (annotate :arrow) · (annotate false)."
  ([] (annotate (if (:annot @ui) false :draw)))
  ([tool]
   (if (false? tool)
     (swap! ui assoc :annot nil :adraw nil)
     (swap! ui assoc :annot {:tool (keyword tool) :layer (annot-layer)} :sel nil))
   (render-layers!)
   (boolean (:annot @ui))))

(.addEventListener ($ "annot-toggle") "click" (fn [_] (annotate)))
(.addEventListener ($ "annot-done") "click" (fn [_] (annotate false)))
(.addEventListener ($ "annot-bar") "click"
  (fn [e] (when-let [b (.closest (.-target e) "[data-atool]")] (annotate (.. b -dataset -atool)))))
(.addEventListener ($ "annot-layer") "change"
  (fn [e] (let [v (str/trim (.. e -target -value))]
            (when (re-matches #"[A-Za-z][A-Za-z0-9_-]*" v) (swap! ui assoc-in [:annot :layer] (keyword v)))
            (render-layers!))))
(.addEventListener ($ "annot-z") "click"
  (fn [_] (let [lid (annot-layer) l (or (get-in (current) [:layers lid]) layer-default)]
            (gesture! (str "(layer " lid " {:z " (if (= :over (:z l)) ":under" ":over") "})")))))
(doseq [[el k] [["annot-show-patch" :patch] ["annot-show-present" :present]]]
  (.addEventListener ($ el) "change"
    (fn [e] (let [lid (annot-layer) l (or (get-in (current) [:layers lid]) layer-default)
                  show ((if (.. e -target -checked) conj disj) (:show l) k)]
              (gesture! (str "(layer " lid " {:show " (pr-str show) "})"))))))

(.addEventListener svg "contextmenu"
  (fn [e] (when (and (.-ctrlKey e) (closest e ".box")) (.preventDefault e))))

(defn mod-content?
  "Is the press on something ⌘/Ctrl acts on inside a box (so ⌘+click there is not the inspector)?
   A stroke, the paper of a canvas, a note or rest of a score."
  [e]
  (let [t (.-target e)]
    (boolean (or (.closest t ".stroke-hit")
                 (and (or (.closest t ".score-slot") (.closest t ".mus-body"))
                      (or (.closest t "g.note") (.closest t "g.rest")))
                 (when-let [mb (.closest t ".mus-body")]
                   (let [[_ b] (el-box mb)] (and b (= :canvas (display-of b)))))))))

(declare offer-futures! offer-handle! faust-key-down!)

(defn offer-futures-of!
  "⌥+press on an outlet (#172): its futuribles as ghosts under its box, or a word in the REPL if none is known."
  [id o]
  (try (when (empty? (offer-futures! id o))
         (repl-print! "out" (esc (str "; nothing known to follow " id " out " o " yet"))))
       (catch :default ex (repl-print! "err" (esc (or (.-message ex) (str ex)))))))

;; the outlet whose futuribles are on screen, [id outlet] or [id :all] (the single handle): set by 31-futures.cljs
(defonce futures-at (atom nil))

(defn futures-key!
  "⌥+Enter on the box selected (#172): the futuribles of its first outlet; ⇧⌥+Enter: the single handle, those of
   whichever outlet."
  [id handle?]
  (try (if handle?
         (when (empty? (offer-handle! id)) (repl-print! "out" (esc (str "; nothing known to follow " id " yet"))))
         (let [[_ outs] (comp/io (get-in (current) [:boxes id]))]
           (if (pos? outs) (offer-futures-of! id 0) (repl-print! "out" (esc (str "; " id " has no outlet"))))))
       (catch :default ex (repl-print! "err" (esc (or (.-message ex) (str ex)))))))

(defn next-outlet-futures!
  "⌥+→ / ⌥+← while the futuribles of an outlet are on screen: those of the next or the previous outlet of its box."
  [d]
  (let [[id o] @futures-at b (get-in (current) [:boxes id]) [_ outs] (when b (comp/io b))]
    (when (and b (number? o) (> outs 1))
      (offer-futures-of! id (mod (+ o d) outs)))))

(defn new-ghosts? "Are there futuribles on screen, not kept yet?" []
  (boolean (some-> @ghost :boxes vals (->> (some :new)))))

(defn futurible-heads
  "The futuribles on screen that the keys go through from left to right: those whose box is not a ghost too (a tail
   becomes one once its futurible is kept)."
  []
  (let [bs (:boxes @ghost)]
    (->> bs (filter (fn [[_ g]] (and (:new g) (not (:new (get bs (:tail-of g))))))) (sort-by (comp :x val)) (mapv key))))

(defn focus-ghost! [id] (reset! ghost-focus id) (render-scene (current)))

(defn futurible-key!
  "A key while futuribles are on screen (#172), as in the suggestions of the field of a new box: ← → go from one to
   the next (↓ ↑ too when none is chosen), ↓ goes down to the tail of the one chosen and ↑ back up, Enter keeps the
   one chosen, Tab the one chosen or the first. Returns true if the key was taken."
  [k]
  (let [hs (futurible-heads) f (focused-ghost) g (when f (ghost-of f))
        head (if (and g (:new (ghost-of (:tail-of g)))) (:tail-of g) f)
        i (when head (.indexOf hs head))
        tail-of (fn [h] (some (fn [[id g]] (when (= h (:tail-of g)) id)) (:boxes @ghost)))
        step (fn [d] (if (and i (>= i 0)) (nth hs (mod (+ i d) (count hs))) (if (pos? d) (first hs) (peek hs))))]
    (when (seq hs)
      (case k
        "ArrowRight" (do (focus-ghost! (step 1)) true)
        "ArrowLeft" (do (focus-ghost! (step -1)) true)
        "ArrowDown" (do (focus-ghost! (cond (nil? f) (first hs) (= f head) (or (tail-of head) f) :else f)) true)
        "ArrowUp" (do (focus-ghost! (cond (nil? f) (peek hs) :else head)) true)
        "Enter" (when f (reset! ghost-focus nil) (gesture! (str "(keep! " f ")")) true)
        "Tab" (let [id (or f (first hs))] (reset! ghost-focus nil) (gesture! (str "(keep! " id ")")) true)
        nil))))

;; a press on a futurible chooses it too (it is kept by letting go of a wire on it, or by its ✓, Enter or Tab)
(.addEventListener svg "pointerdown"
  (fn [e] (when-let [el (closest e ".box.ghost")]
            (let [id (keyword (.. el -dataset -box))]
              (when (and (:new (ghost-of id)) (not= id @ghost-focus) (not (closest e ".hchip")))
                (reset! ghost-focus id)
                (js/setTimeout (fn [] (render-scene (current))) 0)))))
  true)

(defonce corner-click (atom nil))   ; the last press on the corner of a box: {:id :t} (a double-click resets it)

(.addEventListener svg "pointerdown"
  (fn [e]
    (reset! mod-press (boolean (or (.-metaKey e) (.-ctrlKey e))))
    (let [[x y] (pt e) mod? (or (.-metaKey e) (.-ctrlKey e))
          ;; an outlet within reach of the pointer (not only right on it) starts a wire
          out (when-not (or (locked?) (:annot @ui)) (port-near (current) :out x y))]
      (cond
        ;; annotating: the pointer draws marks (the Annotate bar is open)
        (and (:annot @ui) (:tool (:annot @ui)))
        (do (.preventDefault e) (annot-down! x y))

        out
        (do (.preventDefault e)
            (.add (.-classList svg) "wiring")
            ;; with ⌘/Ctrl: let go on the paper and a field writes the box it goes to (an idea of natto.dev)
            ;; with ⌥/Alt: what may follow that outlet, as ghosts (#172): let go on one to keep it
            (let [fut? (and (.-altKey e) (not mod?))]
              (swap! ui assoc :wire {:from (first out) :out (second out) :x x :y y :ask mod? :futures fut?})
              (when fut? (offer-futures-of! (first out) (second out)))))

        ;; the corner of a canvas or score: drag to resize it (issue #40)
        (closest e ".resize-corner")
        (let [[id b] (el-box (closest e ".resize-corner"))]
          (when b
            (.preventDefault e)
            (let [[w h] (box-size id b) now (js/Date.now) {pid :id pt :t} @corner-click]
              (reset! corner-click {:id id :t now})
              (if (and (= pid id) (< (- now pt) 400))
                ;; a double-click on the corner: back to its default size
                (do (reset! corner-click nil)
                    (when (:size b) (gesture! (str "(resize " id ")"))))
                (swap! ui assoc :sel nil :nsel nil :drag nil
                       :resize {:id id :x0 x :y0 y :w0 w :h0 h :w w :h h :moved false})))))

        ;; ⌘/Ctrl+click anywhere on a box: select it and open its inspector; not on what ⌘ itself acts on: a
        ;; stroke (moved off the measure), the paper of a canvas (a free stroke), a note of a score (it starts a bar)
        (and mod? (closest e ".box") (not (closest e ".port")) (not (locked?)) (not (mod-content? e)))
        (let [[id b] (el-box (closest e ".box"))]
          (when b
            (.preventDefault e)
            (inspect-box! id b x y)))

        ;; ⇧+click: add the box to the selection, or take it out
        (shift-pick e)
        (do (.preventDefault e)
            (toggle-box! (shift-pick e) x y))

        ;; the chips of a header (discussion #30): ⇄ shows the box in its next view, { } opens its data as text
        (closest e ".hchip")
        (let [el (closest e ".hchip") [id b] (el-box el)]
          (when b
            (.preventDefault e)
            (swap! ui assoc :drag nil)
            (case (.. el -dataset -chip)
              "view" (gesture! (str "(view " id " " (next-view b) ")"))
              "keep" (gesture! (str "(keep! " id ")"))
              "bake" (gesture! (str "(bake! " id ")"))
              "discard" (gesture! (str "(discard! " id ")"))
              ;; what was changed by hand (kairotic.retouch): through those asked about, or all if none is; and what to do with one
              "touches" (let [rs (filter :beat (touched id (:data b))) rs (or (seq (filter #(= :asked (:state %)) rs)) rs) ns (mapv :n rs) {:keys [box n]} (:ctouch @ui)
                              i (when (= box id) (first (keep-indexed (fn [i x] (when (= x n) i)) ns))) k (if i (inc i) 0)]
                          (swap! ui assoc :ctouch (when (< k (count ns)) {:box id :n (nth ns k)}))
                          (render-scene (current)))
              ("mine" "layer") (gesture! (str "(settle! " id " " (.. el -dataset -n) " :" (.. el -dataset -chip) ")"))
              "code" (js/setTimeout (fn [] (open-code-editor! id)) 0)
              ("analysis" "lyrics")
              (let [l (keyword (.. el -dataset -chip)) now (shown-layers b) ks (if (now l) (disj now l) (conj now l))]
                (gesture! (str "(show-layers " id (apply str (map #(str " " (pr-str %)) (sort ks))) ")")))
              nil)))

        ;; a control presented in the panel of a sub-patch
        (closest e ".pres-area")
        (let [el (closest e ".pres-area") [id b] (el-box el) kid (keyword (.. el -dataset -kid))
              k (when b (first (filter (fn [k] (= (:id k) kid)) (:kids (panel-layout b)))))]
          (when (and k (touched? (:b k)))
            (.preventDefault e)
            (let [[kx ky] (kid-origin (:x b) (:y b) k)
                  f (eng/flat-id (conj (engine-path) id) kid)
                  echo (str "(send-to! " (eng/flat-id [id] kid) " ")
                  v (ctl-number f (:b k))]
              ;; a double-click on a numeric control: its value is typed (issue #32)
              (cond
                (:on-press (box-def (:b k))) (press-ctl! f (:b k) kx ky x y echo (.-altKey e))
                (and (number? v) (double-click-on [:kid f] v))
                (type-ctl! {:f f :b (:b k) :echo echo} kx ky [(:w k) (:h k)] v)
                :else (start-ctl-drag! f (:b k) kx ky x y echo (.-shiftKey e))))))

        ;; action boxes: the grip selects and moves them (⌘/Ctrl+click opens the inspector), the body only plays
        (and (closest e ".box.act") (not (closest e ".grip")) (not (closest e ".port")))
        (let [[id b] (el-box (closest e ".box.act"))]
          (when b
            (.preventDefault e)
            (swap! ui (fn [u] (assoc u :nsel nil :sel (when-not (= (:sel u) [:box id]) (:sel u)))))
            (let [num-box? (= "number" (box-class (:text b)))
                  ctl? (fn? (:gesture (box-def b)))
                  press? (:on-press (box-def b))
                  cval (when (and ctl? (not num-box?) (not press?)) (ctl-number (fid id) b))
                  ;; a double-click on a number box, or on a control whose gesture gives numbers:
                  ;; its value is typed (issue #32); the first click did what a click does
                  again? (and (or num-box? (some? cval)) (some? (double-click-on [:box id] nil)))]
              (cond
                (and again? num-box?) (type-number-box! id b)
                again? (type-ctl! {:f (fid id) :b b :id id :echo (str "(send! " id " ")}
                                  (+ (:x b) grip) (:y b) (comp/size-of b) cval)
                press? (press-ctl! (fid id) b (+ (:x b) grip) (:y b) x y (str "(send! " id " ") (.-altKey e))
                num-box? (swap! ui assoc :numdrag {:id id :y0 y :v0 (number-value id b) :v nil})
                ctl? (do (start-ctl-drag! (fid id) b (+ (:x b) grip) (:y b) x y (str "(send! " id " ") (.-shiftKey e))
                         (swap! ui assoc-in [:ctldrag :id] id))
                :else (gesture! (str "(send! " id " :bang)"))))))

        ;; ⌥ on a slider of a faust~: its variants, opened when it is let go without moving (a ⌥+drag stays a drag)
        (and (.-altKey e) (closest e ".param")
             (let [el (closest e ".param") [_ b] (el-box el) p (param-of b (.. el -dataset -param))]
               (and p (#{"hslider" "vslider" "nentry"} (:type p)) (= "faust~" (klass (:text b))))))
        (let [el (closest e ".param") [id _] (el-box el)]
          (.preventDefault e)
          (swap! ui assoc :sel [:box id] :altparam {:id id :label (.. el -dataset -param) :x x :y y :widen (.-shiftKey e)}))

        (closest e ".param")
        (let [el (closest e ".param") [id b] (el-box el) label (.. el -dataset -param) p (param-of b label)]
          (when p
            (.preventDefault e)
            (swap! ui assoc :sel nil :nsel nil)
            (case (:type p)
              "button" (do (send-quiet! id [(param-k label) 1])
                           (swap! ui assoc :paramdrag {:id id :label label :button true}))
              "checkbox" (let [v (if (pos? (param-value id b p)) 0 1)]
                           (gesture! (str "(send! " id " [" (pr-str (param-k label)) " " v "])")))
              ;; a slider: a double-click types its value (issue #32), the one it had before the first click
              (if-let [[_ _ before] (double-click-on [:param id label] (param-value id b p))]
                (type-param! id b label before)
                (let [v (value-at-x b p x)]
                  (send-quiet! id [(param-k label) v])
                  (swap! ui assoc :paramdrag {:id id :label label :p p :v v}))))))

        ;; the bang inside a loadbang: pressed, it sends its bang again (what ▶ does for it), as a bang box does
        (closest e ".lbang")
        (let [[id b] (el-box (closest e ".lbang"))]
          (when b
            (.preventDefault e)
            (swap! ui assoc :drag nil)
            (gesture! (str "(send! " id " :bang)"))))

        ;; the value written beside a slider: a click is a click on the box, a double-click types the value
        (closest e ".pval-hit")
        (let [el (closest e ".pval-hit") [id b] (el-box el) label (.. el -dataset -param) p (param-of b label)]
          (when b
            (if-let [[_ _ before] (when p (double-click-on [:param id label] (param-value id b p)))]
              (do (.preventDefault e)
                  (swap! ui assoc :drag nil)
                  (type-param! id b label before))
              (pick-box! id b x y))))

        (closest e ".stroke-hit")
        (let [el (closest e ".stroke-hit") [id b] (el-box el) tid (keyword (.. el -dataset -stroke))
              d (canvas-data b) tr (get-in d [:strokes tid])]
          ;; (a roll only shows its tree: nothing in it is moved, #650)
          (when (and tr (not= "roll" (box-class (:text b))))
            (.preventDefault e)
            (swap! ui assoc :sel nil :nsel [id tid]
                   :ldrag {:kind :move :box id :tid tid :g (canvas-geom d id b) :d d :x0 x :y0 y :free (or (.-metaKey e) (.-ctrlKey e))
                           :pts0 (:pts tr) :pts (:pts tr) :dt 0 :dc 0 :moved false})))

        (closest e ".score-slot")
        (let [[id b] (el-box (closest e ".score-slot"))]
          (when b (score-click! e id b x y)))

        ;; the sign over a note changed by hand (✎, ✎?): what to do with it, beside it; again, away
        (closest e ".ct-touch[data-n]")
        (let [el (closest e ".ct-touch[data-n]") id (keyword (.. el -dataset -box)) n (js/parseInt (.. el -dataset -n) 10)]
          (.preventDefault e)
          (swap! ui (fn [u] (assoc u :drag nil :ctouch (when (not= {:box id :n n} (:ctouch u)) {:box id :n n}))))
          (render-scene (current)))

        ;; one of the other names of a note, shown with ⌥: written (#88)
        (and (closest e ".ct-alt[data-alt]") (closest e ".ct-root") (:calts @ui))
        (let [k (js/parseInt (.. (closest e ".ct-alt[data-alt]") -dataset -alt) 10)]
          (.preventDefault e)
          (swap! ui assoc :drag nil)
          (try (tree-key! [:name (nth (:names (:calts @ui)) k)] false)
               (catch :default ex (repl-print! "err" (esc (or (.-message ex) (str ex)))))))

        ;; a note of a tree's continuum: selected, to edit with the keys of a score (#650); with ⌥, its other names
        (and (closest e ".ct-head[data-id]") (closest e ".ct-root"))
        (let [[id b] (el-box (closest e ".ct-root")) nid (.. (closest e ".ct-head[data-id]") -dataset -id)
              pc (first (filter (fn [pc] (= nid (:id pc))) (get @ct-pieces id)))]
          (when (and b pc (:src pc) (= "tree" (box-class (:text b))))
            (.preventDefault e)
            (swap! ui assoc :drag nil)
            (select-tree-note! id pc id)
            (when (and (.-altKey e) (.-shiftKey e) (not (locked?)))
              (try (respell-stretch!) (catch :default ex (repl-print! "err" (esc (or (.-message ex) (str ex)))))))
            (when (and (.-altKey e) (not (.-shiftKey e)))
              (try (open-note-names!) (catch :default ex (repl-print! "err" (esc (or (.-message ex) (str ex)))))))))

        ;; the clef and key signature of a continuum: the key of the tree (#88)
        (and (closest e ".ct-keyhit") (closest e ".ct-root") (not (locked?)))
        (let [[id b] (el-box (closest e ".ct-root"))]
          (when (and b (= "tree" (box-class (:text b))))
            (.preventDefault e)
            (open-meter-field! id 1 x y :key)))

        ;; a bar number of a continuum: the meter from there on
        (and (closest e ".ct-barno[data-bar]") (closest e ".ct-root") (not (locked?)))
        (let [[id b] (el-box (closest e ".ct-root"))]
          (when (and b (= "tree" (box-class (:text b))))
            (.preventDefault e)
            (open-meter-field! id (js/parseInt (.getAttribute (closest e ".ct-barno[data-bar]") "data-bar") 10) x y)))

        ;; the paper of a continuum, on its staves (not a note)
        (and (closest e ".ct-root") (not (closest e ".ct-head")))
        (let [[id b] (el-box (closest e ".ct-root"))]
          (when b (continuum-paper! e id b x y)))

        (closest e ".mus-body")
        (let [[id b] (el-box (closest e ".mus-body"))]
          (when b
            (case (if (= "roll" (box-class (:text b))) :camera (display-of b))
              :camera nil
              :canvas (let [d (canvas-data b) g (canvas-geom d id b)
                             lx (- x (:x b)) ly (- y (:y b))
                             t0 (snap-t d (cv/x->t g lx)) f0 (snap-f d (cv/y->f g ly))
                             mode (cond (or (.-metaKey e) (.-ctrlKey e)) :free (.-shiftKey e) :line :else :note)]
                         (.preventDefault e)
                         (swap! ui assoc :sel nil :nsel nil
                                :ldrag {:kind :draw :mode mode :box id :g g :d d :x0 x :y0 y :bx (:x b) :by (:y b)
                                        :t0 t0 :f0 f0 :click-t (cv/x->t g lx) :raw [[lx ly]] :pts nil :moved false}))
              :score (score-click! e id b x y)
              ;; the paper of a tree's continuum: a cursor there, where a letter writes a new note (#650)
              :continuum (continuum-paper! e id b x y)
              nil)))

        ;; ⌥+drag on a number written in a box: the number changes, the box sounds with it (#650)
        (and (.-altKey e) (not (locked?)) (closest e ".box")
             (some? (number-under e (get-in (current) [:boxes (keyword (.. (closest e ".box") -dataset -box))]))))
        (let [id (keyword (.. (closest e ".box") -dataset -box))]
          (.preventDefault e)
          (swap! ui assoc :drag nil)
          (start-arg-drag! e id [:tok (number-under e (get-in (current) [:boxes id]))] nil))

        (closest e ".box")
        (let [el (closest e ".box") id (keyword (.. el -dataset -box)) b (some->> (get-in (current) [:boxes id]) (view-box id))]
          (when b
            ;; the first click redraws the box, so a double click on a patch box is detected here
            (let [now (js/Date.now) [lid lt] (:last-box-click @ui) again? (and (= lid id) (< (- now lt) 450))]
              (cond
                ;; the M of a lab~ @name mutes what comes out of it, as on a mixer, or lets it sound again (#650)
                (and (not (locked?)) (closest e ".ref-solo"))
                (do (.preventDefault e)
                    (swap! ui assoc :last-box-click nil :drag nil)
                    (js/setTimeout (fn [] (gesture! (str (if (in-solo? id) "(unsolo " "(solo ") id ")"))) 0))
                (and (not (locked?)) (closest e ".ref-mute"))
                (do (.preventDefault e)
                    (swap! ui assoc :last-box-click nil :drag nil)
                    (js/setTimeout (fn [] (gesture! (str (if (:mute b) "(unmute " "(mute ") id ")"))) 0))
                ;; the @name of a box is a link: a click enters its line (#117, #650); Esc comes back
                (and (not again?) (not (locked?)) (not (.-shiftKey e)) (not (.-altKey e)) (line-ref? b) (ref-under? e b))
                (do (.preventDefault e)
                    (swap! ui assoc :last-box-click nil :drag nil)
                    (js/setTimeout (fn [] (gesture! (str "(enter-line " id ")"))) 0))
                ;; any other box, a patch or a `class @name` too: its text in the field where a box is written, with
                ;; the menu of classes, to change it or write another class in its place (the browser's dblclick does
                ;; not reach it); what a box holds is entered by its @name, or ⌘/Ctrl+↓
                (and again? (not (locked?)) (not (.-shiftKey e)))
                (do (.preventDefault e)
                    (swap! ui assoc :last-box-click nil :drag nil :box-opened now)
                    (let [{:keys [x y text]} (get-in (current) [:boxes id])]
                      (js/setTimeout (fn [] (open-editor! {:id id :x x :y y :text text})) 0)))
                :else (pick-box! id b x y {:last-box-click [id now]})))))

        ;; the M of a wire into a dac~ mutes it there, or lets it sound again (#545)
        (and (not (locked?)) (closest e ".wire-mute"))
        (let [idx (js/parseInt (.. (closest e ".wire-mute") -dataset -line) 10)
              l (nth (:lines (scene-of (current))) idx nil)]
          (.preventDefault e)
          (when l (js/setTimeout (fn [] (gesture! (str (if (wire-muted? (scene-of (current)) l) "(unmute " "(mute ") (pr-str l) ")"))) 0)))

        (closest e ".wire-hit")
        (let [idx (js/parseInt (.. (closest e ".wire-hit") -dataset -line) 10)]
          (swap! ui assoc :sel [:line (nth (:lines (current)) idx)] :nsel nil))

        ;; an empty place of the paper: a frame starts (a plain click there deselects); in presentation, nothing
        (locked?) (swap! ui assoc :sel nil :nsel nil :tsel nil :insp nil)
        :else (let [add? (.-shiftKey e)]
                (swap! ui assoc :nsel nil :tsel nil :insp nil
                       :sel (when add? (:sel @ui))
                       :marquee {:x0 x :y0 y :x x :y y :moved false :add add? :base (if add? (sel-ids) #{})}))))))

(defn move-ldrag [ld x y]
  (let [{:keys [g d x0 y0 pts0]} ld
        [t0 f0] (first pts0)
        dt (cv/round-to (- (snap-t d (cv/x->t g (+ (cv/t->x g t0) (- x x0)))) t0) 4)
        ft (snap-f d (cv/y->f g (+ (cv/f->y g f0) (- y y0))))
        dc (cv/round-to (cv/delta-y d ft f0) 3)]
    (assoc ld :moved true :dt dt :dc dc :pts (mapv (fn [[t f]] [(+ t dt) (cv/shift-y d f dc)]) pts0))))

(defn draw-ldrag [ld x y]
  (let [{:keys [g d mode t0 f0 bx by raw]} ld
        lx (- x bx) ly (- y by)]
    (case mode
      :note (assoc ld :pts [[t0 f0] [(snap-t d (cv/x->t g lx)) f0]])
      :line (assoc ld :pts [[t0 f0] [(snap-t d (cv/x->t g lx)) (snap-f d (cv/y->f g ly))]])
      :free (let [[px py] (peek raw)
                  far? (if (cv/generic? d) (> (js/Math.hypot (- lx px) (- ly py)) 2) (> lx (+ px 1)))
                  raw (if far? (conj raw [lx ly]) raw)]
               (assoc ld :raw raw :pts (mapv (fn [[px py]] [(cv/x->t g px) (cv/y->f g py)]) raw))))))

(defn hover-hit!
  "The part of a component's view (a shape with :hit) the pointer is over or near, highlighted."
  [e x y]
  (let [el (closest e ".box.act")
        [id b] (when el (el-box el))
        h (when (and b (fn? (:gesture (box-def b))) (not (closest e ".grip")))
            (let [f (fid id)
                  k (try (shp/hit-near (ctl-shapes* (ctl-m* f b) b) [(- x (:x b) grip) (- y (:y b))]) (catch :default _ nil))]
              (when (some? k) [id k])))]
    (when (not= h (:hover-hit @ui))
      (swap! ui assoc :hover-hit h)
      (render-overlay!))))

(defn hover-out!
  "The outlet within reach of the pointer lights up, and the pointer becomes a cross: press there to wire."
  [x y]
  (let [h (when-not (or (locked?) (:annot @ui)) (port-near (current) :out x y))]
    (when (not= h (:hover-out @ui))
      (let [el-of (fn [[id o]] (.querySelector svg (str ".port.out[data-box=\"" (name id) "\"][data-out=\"" o "\"]")))]
        (some-> (:hover-out @ui) el-of .-classList (.remove "hot"))
        (some-> h el-of .-classList (.add "hot"))
        (.toggle (.-classList svg) "near-out" (some? h))
        (swap! ui assoc :hover-out h)))))

(.addEventListener svg "pointermove"
  (fn [e]
    (let [[x y] (pt e) {:keys [drag wire ldrag numdrag paramdrag ctldrag marquee resize adraw ctpan altparam]} @ui]
      (cond
        ;; ⌥ on a slider of a faust~ that moves more than 3 px: a drag of the slider after all, not its variants
        (and altparam (> (+ (js/Math.abs (- x (:x altparam))) (js/Math.abs (- y (:y altparam)))) (screen-px 3)))
        (let [{:keys [id label]} altparam b (get-in (current) [:boxes id]) p (when b (param-of b label))]
          (swap! ui assoc :altparam nil)
          (when p
            (let [v (value-at-x b p x)]
              (send-quiet! id [(param-k label) v])
              (swap! ui assoc :paramdrag {:id id :label label :p p :v v}))))
        altparam nil
        adraw (annot-move! x y)
        ctpan (ct-pan-move! x y)
        resize (let [[w0 h0] size-min [w1 h1] size-max
                     w (js/Math.round (max w0 (min w1 (+ (:w0 resize) (- x (:x0 resize))))))
                     h (js/Math.round (max h0 (min h1 (+ (:h0 resize) (- y (:y0 resize))))))]
                 (when (or (not= w (:w resize)) (not= h (:h resize)))
                   (swap! ui assoc :resize (assoc resize :w w :h h :moved true))
                   (render-scene (current))))
        marquee (let [far (> (+ (js/Math.abs (- x (:x0 marquee))) (js/Math.abs (- y (:y0 marquee)))) (screen-px 3))
                      m (assoc marquee :x x :y y :moved (or (:moved marquee) far))]
                  (swap! ui assoc :marquee m)
                  (when (:moved m) (draw-marquee! m)))
        (and drag (:ids drag))
        (let [[gx gy] (group-offset drag x y)]
          (when (or (:moved drag) (> (+ (js/Math.abs gx) (js/Math.abs gy)) (screen-px 2)))
            ;; what is being moved comes to the front, here (issue #166)
            (when-not (:moved drag) (to-front! (keys (:ids drag))))
            (swap! ui assoc :drag (assoc drag :gx gx :gy gy :moved true))))
        ctldrag (ctl-gesture! x y (.-shiftKey e))
        paramdrag (when-not (:button paramdrag)
                    (let [b (get-in (current) [:boxes (:id paramdrag)]) v (value-at-x b (:p paramdrag) x)]
                      (when (not= v (:v paramdrag))
                        (swap! ui assoc :paramdrag (assoc paramdrag :v v))
                        (send-quiet! (:id paramdrag) [(param-k (:label paramdrag)) v]))))
        numdrag (let [inc-size (if (.-shiftKey e) 0.01 0.1)
                      v (cv/round-to (+ (:v0 numdrag) (* inc-size (js/Math.round (- (:y0 numdrag) y)))) 4)]
                  (when (not= v (or (:v numdrag) (:v0 numdrag)))
                    (swap! ui assoc :numdrag (assoc numdrag :v v))
                    (let [was-on (eng/running?)]
                      (inject-local! (fid (:id numdrag)) 0 v)
                      (when-not was-on (transport-info!) (js/requestAnimationFrame (fn [_] (live!)))))
                    (render-overlay!)))
        ldrag (let [far (> (+ (js/Math.abs (- x (:x0 ldrag))) (js/Math.abs (- y (:y0 ldrag)))) (screen-px 3))]
                (when (or (:moved ldrag) far)
                  (swap! ui assoc :ldrag
                         (if (= :move (:kind ldrag))
                           (move-ldrag ldrag x y)
                           (assoc (draw-ldrag ldrag x y) :moved true)))))
        drag (let [[nx ny] (map (if (locked?) (partial max 0) identity) [(- x (:dx drag)) (- y (:dy drag))])]
               (when (or (:moved drag) (> (+ (js/Math.abs (- nx (:x drag))) (js/Math.abs (- ny (:y drag)))) (screen-px 2)))
                 (when-not (:moved drag) (to-front! [(:id drag)]))
                 (swap! ui assoc :drag (assoc drag :x nx :y ny :moved true))))
        wire (swap! ui assoc :wire (assoc wire :x x :y y) :hover-in (drop-target e wire))
        :else (do (hover-out! x y) (hover-hit! e x y))))))

(defn finish-drawing! [{:keys [box mode d g pts raw moved click-t]}]
  (if-not moved
    (pos-click! box click-t)
    (let [generic? (cv/generic? d)
          min-dur (if (:gx d) (cv/step-x (:gx d)) 0.05)
          pts (case mode
                :free (let [px (cv/simplify raw 1.5)]
                         (mapv (fn [[px py]] [(cv/round-to (cv/x->t g px) 4) (cv/round-to (cv/y->f g py) 4)]) px))
                (if generic? pts (sort-by first pts)))
          ps (cv/sane-pts-for d pts)]
      (when (and ps (or generic? (>= (- (first (peek ps)) (ffirst ps)) (* 0.99 min-dur))))
        ;; drawn freehand (⌘/Ctrl): in a measured tree, the note goes to its free voice
        (gesture! (if (= mode :free)
                    (str "(stroke " box " " (cv/next-id d) " " (pts-code ps) " true)")
                    (str "(stroke " box " " (pts-code ps) ")")))))))

(declare open-variants!)
(defn end-gesture! [e]
  (let [{:keys [drag wire ldrag numdrag paramdrag ctldrag marquee resize adraw ctpan altparam]} @ui]
    (cond
      ;; ⌥ on a slider of a faust~, let go where it was pressed: its variants (⇧: added as the second slider, #650)
      altparam (do (swap! ui assoc :altparam nil) (open-variants! (:id altparam) (:label altparam) (:widen altparam)))
      adraw (annot-up!)
      ctpan (ct-pan-end!)
      resize (do (swap! ui assoc :resize nil)
                 (if (:moved resize)
                   (gesture! (str "(resize " (:id resize) " " (:w resize) " " (:h resize) ")"))
                   (render-scene (current))))
      marquee (end-marquee! marquee)
      (and drag (:ids drag) (:moved drag))
      (let [{:keys [ids gx gy]} drag ks (sort-by box-num (keys ids)) r (fn [v] (js/Math.round v))]
        (swap! ui assoc :drag nil)
        (if (= 1 (count ks))
          (let [[x0 y0] (get ids (first ks))]
            (gesture! (str (if @pres-mode "(present " "(move ") (first ks) " " (r (+ x0 gx)) " " (r (+ y0 gy)) ")")))
          (gesture! (str (if @pres-mode "(present-by [" "(move-by [") (str/join " " ks) "] " (r gx) " " (r gy) ")"))))
      (and drag (:clicked drag))
      (swap! ui assoc :drag nil :sel [:box (:clicked drag)])
      ctldrag
      (let [v (ctl-release-value ctldrag)]
        (swap! ui assoc :ctldrag nil)
        ;; the change stays in the work (a knob is rewritten with its new arguments), or is sent as a gesture
        (ctl-commit! ctldrag v cv/fmt))
      paramdrag
      (do (swap! ui assoc :paramdrag nil)
          (if (:button paramdrag)
            (do (send-quiet! (:id paramdrag) [(param-k (:label paramdrag)) 0])
                (repl-print! "in from-patch" (str "<span class=\"p\">⟵</span>" (esc (str "(send! " (:id paramdrag) " [" (pr-str (param-k (:label paramdrag))) " 1]) … [" (pr-str (param-k (:label paramdrag))) " 0]")))))
            (gesture! (str "(send! " (:id paramdrag) " [" (pr-str (param-k (:label paramdrag))) " " (cv/fmt (:v paramdrag)) "])"))))
      numdrag
      (do (swap! ui assoc :numdrag nil)
          ;; let go after a drag: its value stays in its text, as a knob's (this tab already sent it); a click sends it again
          (if (:v numdrag)
            (ctl-commit! {:f (fid (:id numdrag)) :id (:id numdrag) :echo (str "(send! " (:id numdrag) " ")} (:v numdrag) cv/fmt)
            (gesture! (str "(send! " (:id numdrag) " :bang)"))))
      ldrag
      (do (swap! ui assoc :ldrag nil)
          (if (= :move (:kind ldrag))
            (when (and (:moved ldrag) (or (not (zero? (:dt ldrag))) (not (zero? (:dc ldrag)))))
              (gesture! (str "(move-stroke " (:box ldrag) " " (:tid ldrag) " " (cv/fmt (:dt ldrag)) " " (cv/fmt (:dc ldrag))
                             ;; ⌘/Ctrl: a note of a measured tree leaves its measures
                             (when (:free ldrag) " :free") ")")))
            (finish-drawing! ldrag)))
      (and drag (:moved drag))
      (do (swap! ui assoc :drag nil)
          (gesture! (str (if @pres-mode "(present " "(move ") (:id drag) " " (js/Math.round (:x drag)) " " (js/Math.round (:y drag)) ")")))
      drag (swap! ui assoc :drag nil)
      wire
      (let [[to in] (when e (drop-target e wire))
            onto-ghost? (boolean (and to (get-in (current) [:boxes to :ghost-new])))]
        (.remove (.-classList svg) "wiring")
        (swap! ui assoc :wire nil :hover-in nil)
        ;; ⌘/Ctrl+drag from an outlet let go where there is no inlet: the field of a new box, wired from it
        (when (and (not to) (:ask wire) e (not (closest e ".box")))
          (let [[x y] (pt e)]
            (js/setTimeout (fn [] (open-editor! {:x x :y y :from [(:from wire) (:out wire)]})) 0)))
        (cond
          ;; ⌥+drag from an outlet let go on one of its futuribles: that one is written, with its wire (one event)
          (and onto-ghost? (:futures wire))
          (gesture! (str "(keep! " to ")"))
          ;; on an inlet of a box that is there: a plain wire, and the futuribles go away
          (and to (:futures wire) (new-ghosts?))
          (gesture! (str "(discard!)"))
          ;; on the paper: they stay, with their ✓ ✕, until one is kept, or Esc
          :else nil)
        (when (and to (not onto-ghost?))
          (gesture! (str "(connect " (:from wire) " " (:out wire) " " to " " in ")")))))))

(.addEventListener svg "pointerup" end-gesture!)
;; ⇧+wheel over a continuum moves it in time; ⌘/Ctrl+wheel (and a pinch, which comes as ctrl+wheel) is shared by the
;; patch and the continuum (35-zoom.cljs), but in an embed, whose patch is always seen whole (#650)
(.addEventListener svg "wheel" (fn [e] (when (or embed-mode (not (or (.-ctrlKey e) (.-metaKey e)))) (ct-zoom! e))) #js {:passive false})
(.addEventListener svg "pointerleave" (fn [_] (when (:hover-out @ui) (hover-out! -1e6 -1e6)) (when (:hover-hit @ui) (swap! ui assoc :hover-hit nil) (render-overlay!)) (when (or (:adraw @ui) (:drag @ui) (:wire @ui) (:ldrag @ui) (:numdrag @ui) (:paramdrag @ui) (:ctldrag @ui) (:marquee @ui) (:resize @ui)) (end-gesture! nil))))

(.addEventListener svg "dblclick"
  (fn [e]
    (let [[x y] (pt e)]
      (cond
        ;; in presentation no box is written or created
        (locked?) nil
        ;; the second press of the double-click has already opened the field (on a box, above)
        (< (- (js/Date.now) (or (:box-opened @ui) 0)) 1000) nil
        (closest e ".resize-corner") nil
        (or (closest e ".param") (closest e ".pval-hit") (closest e ".pres-area")
            (closest e ".stroke-hit") (closest e ".score-slot") (closest e ".mus-body")) nil
        (and (closest e ".box.act") (not (closest e ".grip"))) nil
        (closest e ".hchip") nil
        (closest e ".box")
        (let [el (closest e ".box") id (keyword (.. el -dataset -box)) b (get-in (current) [:boxes id])]
          (when b (open-editor! {:id id :x (:x b) :y (:y b) :text (:text b)})))
        :else (open-editor! {:x x :y y})))))

(defn stroke-key!
  "Arrows, + − and Delete on the chosen stroke, respecting the grids of the canvas."
  [e k [id tid]]
  (let [b (get-in (current) [:boxes id]) d (:data b) tr (get-in d [:strokes tid]) sh (.-shiftKey e)]
    (if (nil? tr)
      (swap! ui assoc :nsel nil)
      (let [pts (:pts tr) [t0 f0] (first pts) dur (- (first (peek pts)) t0)
            gy (:gy d) stp (cv/step-x (:gx d)) cyc (cv/cycle (:gx d))
            g (canvas-geom d id b)
            dc (fn [dir] (cond
                           (cv/generic? d) (* dir (if sh 5 1) (or (:step gy) (cv/nice-step (- (:yb g) (:ya g)) 20)))
                           (:cents gy)
                           (cv/round-to (cv/hz->cents (cv/degree->hz gy (+ (cv/hz->degree gy f0) (* dir (if sh (count (cv/degrees gy)) 1)))) f0) 3)
                           :else (* dir (if sh 1200 100))))
            move-by (fn [dt c] (gesture! (str "(move-stroke " id " " tid " " (cv/fmt dt) " " (cv/fmt c) ")")))
            stretch-to (fn [nd] (gesture! (str "(stretch " id " " tid " " (cv/fmt (/ nd dur)) ")")))]
        (case k
          "ArrowUp" (move-by 0 (dc 1))
          "ArrowDown" (move-by 0 (dc -1))
          "ArrowLeft" (when (or (cv/generic? d) (pos? t0)) (move-by (- (if (cv/generic? d) (if sh cyc stp) (min t0 (if sh cyc stp)))) 0))
          "ArrowRight" (move-by (if sh cyc stp) 0)
          ("+" "=") (stretch-to (+ dur stp))
          "-" (when (> dur stp) (stretch-to (- dur stp)))
          ("Delete" "Backspace") (do (swap! ui assoc :nsel nil) (gesture! (str "(erase-stroke " id " " tid ")")))
          "Escape" (swap! ui assoc :nsel nil)
          nil)))))

(.addEventListener js/document "keydown"
  (fn [e]
    (let [tag (.. js/document -activeElement -tagName) k (.-key e) mod? (or (.-ctrlKey e) (.-metaKey e))]
      (when (and (= k "Escape") (:merge-pick @ui))
        (swap! ui assoc :merge-pick false)
        (.remove (.-classList ($ "hist-wrap")) "picking"))
      (when-not (#{"INPUT" "TEXTAREA"} tag)
        (cond
          (and (or (= k "?") (= k "F1")) (not mod?))
          (let [[kind v] (:sel @ui) b (when (= kind :box) (get-in (current) [:boxes v]))]
            (.preventDefault e)
            (swap! ui assoc :help-box (when b v))
            (show-help! (when b (klass (:text b)))))
          ;; the other names of a note of a continuum (#88): ⌥+Enter shows them, then the keys choose
          (and (:calts @ui) (:tsel @ui) (not mod?) (not (.-altKey e)) (#{"ArrowLeft" "ArrowRight" "ArrowUp" "ArrowDown" "Enter" "Escape"} k))
          (do (.preventDefault e)
              (try (note-names-key! k) (catch :default ex (repl-print! "err" (esc (or (.-message ex) (str ex)))))))
          (and (.-altKey e) (not mod?) (= k "Enter") (:tsel @ui))
          (do (.preventDefault e)
              (try (if (.-shiftKey e) (respell-stretch!) (open-note-names!))
                   (catch :default ex (repl-print! "err" (esc (or (.-message ex) (str ex)))))))
          ;; the futuribles of the box selected, with the keys (#172): ⌥+Enter those of its first outlet, ⇧⌥+Enter the
          ;; single handle (from whichever outlet); ⌥+→ ⌥+← those of the next or the previous outlet
          (and (.-altKey e) (not mod?) (= k "Enter") (= :box (first (:sel @ui))))
          (do (.preventDefault e) (futures-key! (second (:sel @ui)) (.-shiftKey e)))
          (and (.-altKey e) (not mod?) (#{"ArrowRight" "ArrowLeft"} k) (new-ghosts?) (number? (second @futures-at)))
          (do (.preventDefault e) (next-outlet-futures! (if (= k "ArrowRight") 1 -1)))
          ;; ⌘0 / Ctrl+0: the continuum zoomed last, whole again (else the browser's own)
          (and mod? (= k "0") (ct-whole!))
          (.preventDefault e)
          (and (:ccur @ui) (not mod?)
               (or (#{"ArrowUp" "ArrowDown" "+" "=" "-" "Escape" "1" "2" "3" "4" "5" "6" "7" "8" "9"} k) (letter-pcs (str/lower-case k))))
          (do (.preventDefault e)
              (try (cursor-key! k (.-shiftKey e))
                   (catch :default ex (repl-print! "err" (esc (or (.-message ex) (str ex)))))))
          (and (:tsel @ui) (not mod?)
               (or (#{"ArrowUp" "ArrowDown" "ArrowLeft" "ArrowRight" "+" "=" "-" "#" "Delete" "Backspace" "Escape" "Enter"} k)
                   (letter-pcs (str/lower-case k))))
          (do (.preventDefault e)
              (try (tree-key! k (.-shiftKey e))
                   (catch :default ex (repl-print! "err" (esc (or (.-message ex) (str ex)))))))
          (and (:nsel @ui) (not mod?)
               (#{"ArrowUp" "ArrowDown" "ArrowLeft" "ArrowRight" "+" "=" "-" "Delete" "Backspace" "Escape"} k))
          (do (.preventDefault e) (stroke-key! e k (:nsel @ui)))
          ;; a faust~ selected: the keys a…k play it, z x move the octave (32-variants.cljs)
          (and (not mod?) (not (.-altKey e)) (not (.-repeat e)) (faust-key-down! (str/lower-case k)))
          (.preventDefault e)
          (and (= k " ") (not= tag "BUTTON") (.-hidden ($ "manager")))
          (do (.preventDefault e) (gesture! (if (eng/running?) "(stop)" "(play)")))
          (and (#{"Delete" "Backspace"} k) (:sel @ui) (not (locked?)))
          (let [[kind v w] (:sel @ui)]
            (.preventDefault e)
            (swap! ui assoc :sel nil :insp nil)
            (case kind
              :box (gesture! (str "(delete " v ")"))
              :boxes (gesture! (str "(delete " (str/join " " (sort-by box-num v)) ")"))
              ;; a time thread (#172): the line is no longer a track of that timeline
              :thread (gesture! (str "(remove-track! " v " " (pr-str w) ")"))
              (gesture! (str "(disconnect " (str/join " " v) ")"))))
          ;; the futuribles on screen (#172), chosen with the keys as the suggestions of the field of a new box
          (and (new-ghosts?) (not mod?) (not (.-altKey e)) (#{"ArrowRight" "ArrowLeft" "ArrowDown" "ArrowUp" "Enter" "Tab"} k)
               (futurible-key! k))
          (.preventDefault e)
          ;; Esc lets go of the one chosen; then it takes away the futuribles, and a ⌥+drag that asked for them
          (and (= k "Escape") (new-ghosts?) (focused-ghost))
          (do (.preventDefault e) (focus-ghost! nil))
          (and (= k "Escape") (new-ghosts?))
          (do (.preventDefault e)
              (when (:futures (:wire @ui))
                (.remove (.-classList svg) "wiring")
                (swap! ui assoc :wire nil :hover-in nil))
              (gesture! "(discard!)"))
          (and (= k "Escape") (or (:sel @ui) (:insp @ui)))
          (swap! ui assoc :sel nil :insp nil)
          ;; down and up the levels: ⌘/Ctrl+↓ enters the box selected (its line, or its code as { } opens it),
          ;; ⌘/Ctrl+↑ or Esc goes back up (#650)
          (and mod? (= k "ArrowDown") (= :box (first (:sel @ui))))
          (let [id (second (:sel @ui)) b (get-in (current) [:boxes id])]
            (cond
              (or (line-ref? b) (embedded? b)) (do (.preventDefault e) (gesture! (str "(enter-line " id ")")))
              (comp/source-of b) (do (.preventDefault e) (js/setTimeout (fn [] (open-code-editor! id)) 0))
              ;; a pbind just made, its package on its way: its code opens when it comes
              (coming? b) (do (.preventDefault e) (open-code-when-here! id))))
          (and mod? (= k "ArrowUp") (code-win-box))
          (do (.preventDefault e) (close-code-win!))
          (and (or (and mod? (= k "ArrowUp")) (= k "Escape")) (or (seq @view-path) (seq (live-trail))))
          (do (.preventDefault e) (gesture! "(back-line)"))
          ;; ⌘/Ctrl+G: the boxes selected into a line of their own, a grove @, lab~ @ or patch @ by what they are
          ;; (an order, so ⌘: the name is chosen for it, and its tab renames it)
          (and mod? (= (str/lower-case k) "g") (seq (sel-ids)) (not (locked?)) (not @pres-mode))
          (do (.preventDefault e) (gesture! "(encapsulate)"))
          ;; ⌘/Ctrl+A: every box on screen
          ;; (in presentation it selects nothing, and the browser does not select the page either)
          (and mod? (= (str/lower-case k) "a") (.-hidden ($ "manager")))
          (do (.preventDefault e)
              (when-not (locked?) (swap! ui assoc :sel (sel-of (keys (scene-boxes))) :insp nil :nsel nil :tsel nil)))
          (and mod? (= (str/lower-case k) "z") (.-shiftKey e))
          (do (.preventDefault e) (gesture! "(forward)"))
          (and mod? (= (str/lower-case k) "z"))
          (do (.preventDefault e) (gesture! "(rewind)"))
          (and mod? (= (str/lower-case k) "y"))
          (do (.preventDefault e) (gesture! "(forward)")))))))
