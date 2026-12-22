;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · the page: the variants of a faust~'s control, and its keys (discussion #650, Study 87)
;; The page's ClojureScript, in the order it is evaluated (app/index.html lists the files).

(in-ns 'user)

;; Show what is possible: ⌥+click a slider of a faust~ (a click, not a drag) and a panel under the box shows its
;; sound at seven values across the slider's range; ⇧⌥+click a second slider of the same box and it shows a 4 × 4 grid
;; of both, one by row and one by column. Each cell is rendered offline from the code already compiled (a slider is a
;; parameter, so nothing is compiled again; @kairotic/faust-units's renderer) and drawn as its wave and its spectrum
;; (kairotic/variants.mjs). Hearing a cell (a click, the arrows) moves the sliders there, only sounding, as moving them
;; by hand does; Enter keeps it, writing its values as the sliders' initial ones in the code (one event, as Enter keeps
;; a futurible); Esc closes. (variants :b3 "cutoff") and (variants :b3 "cutoff" "res") open it from the REPL.
;;
;; The instrument plays it: with a faust~ selected (and no note of a tree or a continuum), the keys a s d f g h j k
;; are white keys from C4 and w e t y u o p the black ones; z and x move the octave. A key sends the box the Hz of
;; its note, as a keyboard or a reader does ([hz] sets freq and presses gate, [] lifts it): it only sounds.

(defonce variants-state (atom nil))   ; {:id :labels :rows [[{:vals {label v} :y :wave :spec}]] :focus [r c] :now [r c] :seq n}
(defonce variants-seq (atom 0))
(declare close-variants! hear-variant! keep-variant! variants-key!)

(defn variant-values
  "n values spread over a slider's range, on its step: (variant-values {:min 50 :max 5000 :step 1} 7) → 50 875 … 5000."
  [p n]
  (let [lo (:min p) hi (:max p) st (:step p)]
    (vec (distinct
          (for [i (range n)]
            (let [f (if (= n 1) 0.5 (/ i (dec n)))
                  v (+ lo (* f (- hi lo)))
                  v (if (and (number? st) (pos? st)) (+ lo (* st (js/Math.round (/ (- v lo) st)))) v)]
              (js/parseFloat (.toPrecision (max lo (min hi v)) 12))))))))

(defn variant-rows
  "The cells of one slider (a row of seven) or of two (4 × 4, the first by row and the second by column): [[{label v}…]…]."
  [[p q]]
  (if q
    (vec (for [a (variant-values p 4)] (vec (for [b (variant-values q 4)] {(:label p) a (:label q) b}))))
    [(vec (for [a (variant-values p 7)] {(:label p) a}))]))

(defn set-init
  "The Faust source with the initial value of slider `label` written as v: hslider(\"label\", v, …), its label read
   without metadata ([unit:Hz]); nil if no slider of the source has that label."
  [src label v]
  (let [re (js/RegExp. "\\b(hslider|vslider|nentry)\\s*\\(\\s*\"([^\"]*)\"\\s*,\\s*" "g")]
    (loop []
      (when-let [m (.exec re src)]
        (if (= (str/trim (str/replace (aget m 2) #"\[[^\]]*\]" "")) label)
          (let [at (+ (.-index m) (count (aget m 0)))
                num (re-find #"^[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?" (subs src at))]
            (when num (str (subs src 0 at) (cv/round-to v 6) (subs src (+ at (count num))))))
          (recur))))))

(defn- variant-sliders [b] (filterv (fn [p] (#{"hslider" "vslider" "nentry"} (:type p))) (code-params b)))

(defn- faust-box [id]
  (let [b (get-in (current) [:boxes id])]
    (when (and b (= "faust~" (klass (:text b)))) b)))

(defn- variants-el [] ($ "variants"))

(defn- variants-lib [] ((.-kairoticImport js/window) "kairotic/variants.mjs"))

(defn- variant-renderer
  "Promise of render(values, opts) for the code box id as compiled now (a polyphonic one: one of its voices)."
  [id b]
  (let [r (cbox/compiled "faust" (str (get-in b [:data :source]))) gen (:value r)
        fac (when gen (or (.-voiceFactory gen) (.-factory gen)))]
    (if-not fac
      (js/Promise.reject (js/Error. "it is not compiled yet"))
      (.then (api/import-module (lib/module-origins "@kairotic/faust-units" "recipe.mjs"))
             (fn [m] (.renderer m (or (.-module fac) (.-code fac)) (js/JSON.parse (.-json fac))))))))

(defn- cell-html [{:keys [wave spec y]}]
  (str "<svg viewBox=\"0 0 160 54\" preserveAspectRatio=\"none\">"
       (when y (str "<path class=\"w\" d=\"" wave "\"/><g transform=\"translate(0,28)\"><path class=\"s\" d=\"" spec "\"/></g>"))
       "</svg>"))

(defn render-variants! []
  (let [{:keys [id labels rows focus now]} @variants-state b (when id (get-in (current) [:boxes id])) el (variants-el)]
    (cond
      (nil? b) (when el (.remove el))
      :else
      (let [el (or el (let [el (js/document.createElement "div")]
                        (set! (.-id el) "variants")
                        (.setAttribute el "tabindex" "0")
                        (.setAttribute el "aria-label" "Variants: the sound at several values")
                        (.addEventListener el "pointerdown" (fn [e] (.stopPropagation e)))
                        (.addEventListener el "click"
                          (fn [e] (if (.closest (.-target e) ".v-close")
                                    (close-variants!)
                                    (when-let [c (.closest (.-target e) ".v-cell")]
                                      (hear-variant! (js/parseInt (.. c -dataset -r) 10) (js/parseInt (.. c -dataset -c) 10))))))
                        (.addEventListener el "keydown" (fn [e] (variants-key! e)))
                        (.appendChild ($ "canvas-wrap") el)
                        el))
            two? (= 2 (count labels)) [_ h] (box-dims id b)
            [px py] (wrap-px (:x b) (+ (:y b) h 8))]
        (set! (.. el -style -left) (str px "px"))
        (set! (.. el -style -top) (str py "px"))
        (.setProperty (.-style el) "--cols" (count (first rows)))
        (set! (.-innerHTML el)
              (str "<div class=\"v-head\"><b>" (if two? (str (first labels) " by row × " (second labels) " by column")
                                                    (str (first labels) ", seven values"))
                   "</b> <span>click or ← → ↑ ↓ hears · Enter keeps it in the code · Esc</span>"
                   "<button class=\"v-close\" title=\"Close (Esc)\" aria-label=\"Close\">✕</button></div>"
                   "<div class=\"v-grid\">"
                   (when two? (str "<span></span>" (apply str (for [c (first rows)] (str "<span class=\"v-ax top\">" (get (:vals c) (second labels)) "</span>")))))
                   (apply str
                          (map-indexed
                           (fn [r row]
                             (str "<span class=\"v-ax\">" (if two? (get (:vals (first row)) (first labels)) (esc (first labels))) "</span>"
                                  (apply str
                                         (map-indexed
                                          (fn [c cell]
                                            (str "<div class=\"v-cell" (when (= focus [r c]) " focus") (when (= now [r c]) " now")
                                                 (when-not (:y cell) " pending") "\" data-r=\"" r "\" data-c=\"" c "\" title=\""
                                                 (esc (str/join " · " (for [[k v] (:vals cell)] (str k " " v)))) "\">"
                                                 (cell-html cell)
                                                 (when-not two? (str "<span class=\"v-val\">" (get (:vals cell) (first labels)) "</span>"))
                                                 "</div>"))
                                          row))))
                           rows))
                   "</div>"))))))

(defn- fill-variants! [my render lib]
  (when (= my @variants-seq)
    (let [{:keys [rows id]} @variants-state
          todo (first (for [[r row] (map-indexed vector rows) [c cell] (map-indexed vector row) :when (not (:y cell))] [r c]))
          b (get-in (current) [:boxes id])]
      (when (and todo b)
        (let [base (into {} (for [p (code-params b)] [(:label p) (param-value id b p)]))
              cell (get-in rows todo)
              y (render (clj->js (merge base (:vals cell))) #js {:dur 0.6 :gate 0.3})]
          (swap! variants-state update-in (into [:rows] todo) assoc
                 :y y :wave (.wavePath lib y 160 26 80) :spec (.specPath lib y 160 26))
          (render-variants!)
          (js/setTimeout (fn [] (fill-variants! my render lib)) 0))))))

(defn open-variants!
  "The variants of slider `label` of faust~ id; widen? (⇧) adds it as the second slider of the variants on screen."
  [id label widen?]
  (let [b (faust-box id) ps (when b (variant-sliders b)) p (first (filter #(= label (:label %)) ps))]
    (when p
      (let [{was :id ls :labels} @variants-state
            labels (if (and widen? (= was id) (= 1 (count ls)) (not= label (first ls))) [(first ls) label] [label])
            sliders (mapv (fn [l] (first (filter #(= l (:label %)) ps))) labels)
            my (swap! variants-seq inc)]
        (reset! variants-state {:id id :labels labels :focus [0 0] :now nil
                                :rows (mapv (fn [row] (mapv (fn [vals] {:vals vals}) row)) (variant-rows sliders))})
        (render-variants!)
        (some-> (variants-el) (.focus #js {:preventScroll true}))
        (-> (js/Promise.all #js [(variant-renderer id b) (variants-lib)])
            (.then (fn [[render lib]] (fill-variants! my render lib)))
            (.catch (fn [e] (when (= my @variants-seq)
                              (some-> (variants-el) (.querySelector ".v-head span")
                                      (aset "textContent" (str "✗ " (or (.-message e) e))))))))))))

(defn close-variants! []
  (swap! variants-seq inc)
  (reset! variants-state nil)
  (some-> (variants-el) .remove))

(defn hear-variant!
  "Cell [r c] of the variants: its sliders move there (only sounding); with the engine stopped, its render plays."
  [r c]
  (when-let [{:keys [id rows]} @variants-state]
    (when-let [cell (get-in rows [r c])]
      (swap! variants-state assoc :focus [r c] :now [r c])
      (doseq [[label v] (:vals cell)] (send-quiet! id [(param-k label) v]))
      (when (and (not (eng/running?)) (:y cell))
        (let [y (:y cell) ac (eng/ctx) buf (.createBuffer ac 1 (.-length y) 44100) src (.createBufferSource ac)]
          (.copyToChannel buf y 0)
          (set! (.-buffer src) buf)
          (.connect src (.-destination ac))
          (.then (.resume ac) (fn [_] (.start src)))))
      (render-variants!))))

(defn keep-variant!
  "Cell [r c] kept: its values written as the sliders' initial values in the code of the box (one event)."
  [r c]
  (when-let [{:keys [id rows]} @variants-state]
    (let [b (get-in (current) [:boxes id]) cell (get-in rows [r c])
          src (reduce (fn [s [label v]] (when s (set-init s label v))) (str (get-in b [:data :source])) (:vals cell))]
      (if-not src
        (repl-print! "err" (esc (str "; no slider of " id " declares " (str/join ", " (keys (:vals cell))) " in its code")))
        (do (close-variants!)
            (gesture! (str "(code " id " " (pr-str src) ")")))))))

(defn variants-key! [e]
  (when-let [{[r c] :focus rows :rows} @variants-state]
    (let [k (.-key e) nr (count rows) nc (count (first rows))
          mv (get {"ArrowLeft" [0 -1] "ArrowRight" [0 1] "ArrowUp" [-1 0] "ArrowDown" [1 0]} k)]
      (cond
        mv (do (.preventDefault e) (.stopPropagation e)
               (hear-variant! (max 0 (min (dec nr) (+ r (first mv)))) (max 0 (min (dec nc) (+ c (second mv))))))
        (= k "Enter") (do (.preventDefault e) (.stopPropagation e) (keep-variant! r c))
        (= k "Escape") (do (.preventDefault e) (.stopPropagation e) (close-variants!))
        :else nil))))

(defn variants
  "(variants :b3 \"cutoff\"): the sound of faust~ :b3 at seven values of its slider cutoff; (variants :b3 \"cutoff\"
   \"res\"): a 4 × 4 grid of both. Each cell rendered offline; hearing one moves the sliders, Enter keeps it."
  ([id label] (close-variants!) (open-variants! id label false) nil)
  ([id label other] (close-variants!) (open-variants! id label false) (open-variants! id other true) nil))

;; ───── the keys play a faust~ selected ─────

(defonce key-octave (atom 4))
(defonce keys-held (atom []))   ; [[id midi]…], the last one sounding

(def note-keys {"a" 0 "w" 1 "s" 2 "e" 3 "d" 4 "f" 5 "t" 6 "g" 7 "y" 8 "h" 9 "u" 10 "j" 11 "k" 12 "o" 13 "l" 14 "p" 15})

(defn key-note "The MIDI note key k plays (a = C4), or nil." [k] (when-let [n (get note-keys k)] (+ n (* 12 (inc @key-octave)))))

(defn playable-faust
  "The faust~ the keys play: the box selected, when it is one."
  []
  (let [[kind id] (:sel @ui)] (when (and (= kind :box) (faust-box id)) id)))

(defn faust-key-down!
  "A key of the computer pressed with a faust~ selected: a note (its Hz to the box) or the octave. True if it was one."
  [k]
  (when-let [id (playable-faust)]
    (cond
      (#{"z" "x"} k) (do (swap! key-octave (fn [o] (max 0 (min 8 (+ o (if (= k "z") -1 1)))))) true)
      (key-note k) (let [n (key-note k)]
                     (swap! keys-held conj [id n])
                     (send-quiet! id [(api/midi->hz n)])
                     true)
      :else nil)))

(defn faust-key-up! [k]
  (when-let [n (key-note k)]
    (let [ids (distinct (keep (fn [[id m]] (when (= m n) id)) @keys-held))
          held (swap! keys-held (fn [h] (vec (remove #(= n (second %)) h))))]
      ;; the box plays the key still held last, or lets go
      (doseq [id ids]
        (if-let [[_ m] (last (filter #(= id (first %)) held))]
          (send-quiet! id [(api/midi->hz m)])
          (send-quiet! id []))))))

(.addEventListener js/document "keyup"
  (fn [e] (when-not (#{"INPUT" "TEXTAREA"} (.. js/document -activeElement -tagName))
            (faust-key-up! (str/lower-case (.-key e))))))
(add-watch ui ::variants (fn [_ _ o n] (when (and @variants-state (not= (:sel o) (:sel n)) (not= (:sel n) [:box (:id @variants-state)]))
                                          (when (:sel n) (close-variants!)))))
