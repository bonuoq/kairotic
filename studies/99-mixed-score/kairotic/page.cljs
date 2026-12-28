;; SPDX-License-Identifier: MPL-2.0
(ns kairotic.mixed-page
  "Study 99 · the page: one tree, drawn on three staves, heard, and changed by its points, its signs or its text."
  (:require [clojure.string :as str] [clojure.edn :as edn] [kairotic.mt :as mt] [kairotic.mei :as mei]
            [kairotic.continuum :as ct] [kairotic.mixed :as mx]))

(defn $ [id] (.getElementById js/document id))
(def S (.-sound js/window.kairoticStudy))
(def sr 22050)

;; :tree the work · :hist what it was before each change [{:tree :signs :why}] · :signs · :sel {:kind :note|:object :id} ·
;; :held the point being dragged {:h "obj|id|hz|1" :from tree} · :from where to play from (seconds)
(defonce state (atom {:tree (edn/read-string (.-fragment js/window.kairoticStudy))
                      :signs (edn/read-string (.-signs js/window.kairoticStudy))
                      :hist [] :sel nil :held nil :from 0}))
(defn tree [] (:tree @state))

;; ───────── the sound: each note and each object its own samples, made again only when what it depends on changes ─────────

(defonce made (atom {}))      ; [voice id] → {:on (what it was made from) :samples :t :dur}

(defn make! [k on t f]
  (when (not= on (:on (get @made k)))
    (swap! made assoc k {:on on :t t :samples (f)})
    k))

(defn sound!
  "Make what has changed. Returns the parts made again."
  []
  (let [t (tree) c (mx/cello t (:signs @state)) curves (clj->js (select-keys c [:dyn :position :weight]))
        obs (mx/objects t)
        ks (concat (map (fn [n] [:cello (:id n)]) (:notes c)) (map (fn [o] [:el (:id o)]) obs))
        gone (remove (set ks) (keys @made))
        out (vec (concat
                  (keep (fn [n] (let [j (clj->js (dissoc n :path))]
                                  (make! [:cello (:id n)] (.dependsOn S j curves) (:t n) #(.bowed S j curves sr))))
                        (:notes c))
                  (keep (fn [{:keys [id dur o] t0 :t}]
                          (make! [:el id] (pr-str [t0 dur (dissoc o :like)]) t0 #(.object S (clj->js (assoc o :id id :dur dur)) sr)))
                        obs)))]
    (doseq [k gone] (swap! made dissoc k))
    (into out gone)))

(defonce spec (atom nil))     ; {:lv levels}
(def spec-size {:cols 916 :rows 170 :lo mx/lo-hz :hi mx/hi-hz})
(defn ink [] (let [m (re-matches #"#(..)(..)(..)" (str/trim (.getPropertyValue (js/getComputedStyle js/document.documentElement) "--ink-soft")))]
               (clj->js (mapv #(js/parseInt % 16) (rest m)))))
(defonce canvas (js/document.createElement "canvas"))

(defn spectrogram!
  "The spectrogram behind the electronics; with ks, only the columns those parts are in."
  [ks]
  (let [of (.-value ($ "spec-of")) end (mx/total (tree)) img ($ "spec")]
    (if (= "" of)
      (do (reset! spec nil) (.removeAttribute img "href"))
      (let [parts (vals (if (= "all" of) @made (into {} (filter #(= :el (ffirst %)) @made))))
            m (.mix S (clj->js (map #(select-keys % [:samples :t]) parts)) sr end)
            {:keys [cols]} spec-size old (:lv @spec)
            ps (keep @made ks)
            t0 (reduce min end (map :t ps)) t1 (reduce max 0 (map #(+ (:t %) (/ (.-length (:samples %)) sr)) ps))
            part? (and old (seq ks) (every? @made ks))
            lv (if part?
                 (.levels S m sr (clj->js spec-size) old (- (js/Math.floor (* cols (/ t0 end))) 2) (+ (js/Math.ceil (* cols (/ t1 end))) 2))
                 (.levels S m sr (clj->js spec-size)))]
        (reset! spec {:lv lv})
        (doseq [[k v] {"x" 92 "y" mx/el-top "width" (- mx/W 14 92) "height" mx/el-h}] (.setAttribute img k v))
        (.setAttribute img "href" (.paint S canvas lv cols (:rows spec-size) (ink)))))))

(defonce audio (atom nil))    ; {:ctx :out}
(defonce playing (atom nil))  ; {:t0 (context time of the piece's 0) :src {part source}}
(defonce trial (atom nil))    ; the part heard on its own while a point is held: {:k :src :t0}

(defn ctx [] (or (:ctx @audio)
                 (let [c (js/AudioContext.) g (.createGain c)]
                   (set! (.-value (.-gain g)) 0.8) (.connect g (.-destination c)) (reset! audio {:ctx c :out g}) c)))

(defn source!
  "Part k sounding from offset (seconds into it), at context time when, with a short fade so that a change does not click."
  [k when offset loop?]
  (let [c (ctx) x (:samples (get @made k)) b (.createBuffer c 1 (max 1 (.-length x)) sr) s (.createBufferSource c) g (.createGain c)]
    (.copyToChannel b x 0)
    (set! (.-buffer s) b) (set! (.-loop s) (boolean loop?))
    (.setValueAtTime (.-gain g) 0 when) (.linearRampToValueAtTime (.-gain g) 1 (+ when 0.02))
    (.connect s g) (.connect g (:out @audio)) (.start s when (max 0 offset))
    {:node s :gain g}))
(defn quiet! [{:keys [node gain]}]
  (let [t (.-currentTime (ctx))]
    (try (.cancelScheduledValues (.-gain gain) t) (.setTargetAtTime (.-gain gain) 0 t 0.008) (.stop node (+ t 0.06)) (catch :default _ nil))))

(defn wanted? [[v _]] (.-checked ($ (if (= v :cello) "on-cello" "on-el"))))
(defn length [k] (/ (.-length (:samples (get @made k))) sr))

(defn sound-part! "Part k from where the piece is now." [k]
  (when-let [{:keys [t0]} @playing]
    (some-> (get-in @playing [:src k]) quiet!)
    (swap! playing update :src dissoc k)
    (when (and (get @made k) (wanted? k))
      (let [now (+ 0.02 (.-currentTime (ctx))) at (+ t0 (:t (get @made k))) off (- now at)]
        (when (< off (length k)) (swap! playing assoc-in [:src k] (source! k (max now at) (max 0 off) false)))))))

(defn now "Where the piece is, in seconds, while it plays." [] (when @playing (- (.-currentTime (ctx)) (:t0 @playing))))

(defn stop! []
  (doseq [s (vals (:src @playing))] (quiet! s))
  (reset! playing nil)
  (set! (.-textContent ($ "play")) "▶ Play")
  (doseq [n (array-seq (.querySelectorAll ($ "score") ".now"))] (.remove (.-classList n) "now")))

(declare place-cursor!)
(defn tick! []
  (when @playing
    (let [t (max (:from @state) (now)) end (mx/total (tree))]
      (if (>= t (+ end 0.3))
        (do (stop!) (swap! state assoc :from 0) (place-cursor! 0))
        (do (place-cursor! (min t end))
            (doseq [[[v id] {p :t}] @made
                    n (array-seq (.querySelectorAll ($ "score") (str (if (= v :cello) ".ct-head[data-id='" ".object[data-object='") id "']")))]
              (.toggle (.-classList n) "now" (and (>= t p) (< t (+ p (length [v id]))))))
            (js/requestAnimationFrame tick!))))))

(defn play! []
  (.resume (ctx))
  (when @trial (quiet! (:src @trial)) (reset! trial nil))
  (reset! playing {:t0 (- (+ 0.08 (.-currentTime (ctx))) (:from @state)) :src {}})
  (doseq [k (keys @made)] (sound-part! k))
  (set! (.-textContent ($ "play")) "■ Stop")
  (tick!))

(defn try-part!
  "While a point is held and nothing plays, the part it belongs to goes round and round; made again, it goes on from
   where it was."
  [k]
  (when (and (not @playing) (get @made k))
    (let [c (ctx) at (.-currentTime c) {old :src t0 :t0 ok :k} @trial t0 (if (= ok k) t0 at)]
      (.resume c)
      (when old (quiet! old))
      (reset! trial {:k k :t0 t0 :src (source! k at (mod (- at t0) (length k)) true)}))))
(defn end-trial! [] (when-let [{:keys [src]} @trial] (quiet! src) (reset! trial nil)))

;; ───────── the drawing ─────────

(defn x-of [t] ((mx/x-at (mx/total (tree))) t))
(defn place-cursor! [t] (doseq [k ["x1" "x2"]] (.setAttribute ($ "cursor") k (x-of t))))
(defn put! [id s] (set! (.-innerHTML ($ id)) s))

;; the clef and meter, as Study 88 draws them: Verovio's, so that its five lines fall on the continuum's
(defonce prelude (atom nil))
(defn local-box [el ref]
  (let [b (.getBBox el) m (.multiply (.inverse (.getScreenCTM ref)) (.getScreenCTM el)) q (.createSVGPoint (.-ownerSVGElement ref))]
    (set! (.-x q) (.-x b)) (set! (.-y q) (.-y b))
    (let [p (.matrixTransform q m)] {:left (.-x p) :top (.-y p)})))
(defn place-prelude! []
  (-> (.-kairoticVerovio js/window)
      (.then (fn [tk]
               (when-not @prelude
                 (.setOptions tk (clj->js {:scale 60 :pageWidth 3000 :adjustPageWidth true :adjustPageHeight true :header "none" :footer "none"
                                           :pageMarginTop 0 :pageMarginBottom 0 :pageMarginLeft 0 :pageMarginRight 0 :breaks "none"}))
                 (.loadData tk (str "<mei xmlns='http://www.music-encoding.org/ns/mei' meiversion='5.0'><music><body><mdiv><score>"
                                    "<scoreDef><staffGrp><staffDef n='1' lines='5' clef.shape='F' clef.line='4' keysig='0' meter.count='4' meter.unit='4'/></staffGrp></scoreDef>"
                                    "<section><measure n='1' right='invis'><staff n='1'><layer n='1'><space dur='1'/></layer></staff></measure></section>"
                                    "</score></mdiv></body></music></mei>"))
                 (reset! prelude (.renderToSVG tk 1)))
               (when-let [slot (.querySelector ($ "l-cello") ".prelude-slot")]
                 (let [d (.-dataset slot) step (js/parseFloat (.-step d)) base (js/parseFloat (.-base d))
                       g (js/document.createElementNS "http://www.w3.org/2000/svg" "g")]
                   (set! (.-innerHTML g) @prelude) (.replaceChildren slot g)
                   (let [lines (array-seq (.querySelectorAll g ".staff > path")) clef (.querySelector g ".clef")]
                     (if (and (= 5 (count lines)) clef)
                       (let [ys (sort (map #(:top (local-box % slot)) lines)) k (/ (* 8 step) (- (last ys) (first ys)))]
                         (.setAttribute g "transform" (str "translate(" (- 10 (* k (:left (local-box clef slot)))) " " (- base (* step 8) (* k (first ys))) ") scale(" k ")")))
                       (.remove g)))))))
      (.catch (fn [_] nil))))   ; without Verovio the staff has no clef; the rest works

(defn chosen-path []
  (let [{:keys [kind id]} (:sel @state)]
    (case kind
      :note (:path (first (filter #(= id (:id (:a %))) (mx/flat (tree) "cello"))))
      :object (:path (first (filter #(= id (:id %)) (mx/objects (tree)))))
      nil)))

(defn mark-held! []
  (when-let [h (:h (or (:held @state) (:point @state)))]
    (some-> (.querySelector ($ "score") (str "[data-h='" h "']")) .-classList (.add "held"))))
(defn draw-el! [] (put! "l-el" (mx/electronics-svg (tree) (when (= :object (:kind (:sel @state))) (:id (:sel @state))))) (mark-held!))
(defn draw-bow! [] (put! "l-bow" (mx/bow-svg (tree))) (mark-held!))
(defn mark-note! []
  (doseq [n (array-seq (.querySelectorAll ($ "l-cello") ".ct-head"))]
    (.toggle (.-classList n) "sel" (and (= :note (:kind (:sel @state))) (= (:id (:sel @state)) (.getAttribute n "data-id"))))))
(defn draw-cello! []
  (put! "l-cello" (mx/cello-svg (tree) (:signs @state)))
  (put! "l-bars" (mx/bars-svg (tree)))
  ;; a head its sign draws is not drawn twice
  (doseq [{:keys [a]} (mx/flat (tree) "cello") :when (:head (get (:signs @state) (:tech a)))]
    (some-> (.querySelector ($ "l-cello") (str ".ct-head[data-id='" (:id a) "']")) .-classList (.add "drawn")))
  (mark-note!) (place-prelude!))

(defn draw-node! []
  (let [p (chosen-path) n (when p (mt/node-at (tree) p)) box ($ "node")]
    (set! (.-disabled box) (nil? p)) (set! (.-disabled ($ "node-ok")) (nil? p))
    (set! (.-textContent ($ "node-err")) "")
    (set! (.-value box)
          (if n
            ;; an object's curves one a line
            (if-let [o (:object (mt/attrs n))]
              (str "[:rest " (pr-str (dissoc (mt/attrs n) :object)) "\n {" (str/join "\n  " (map (fn [[k v]] (str (pr-str k) " " (pr-str v))) o)) "}]")
              (pr-str n))
            "Choose a note or a sound object."))
    (doseq [b (array-seq (.querySelectorAll js/document "[data-tech],[data-dyn]"))]
      (let [a (when (= :note (:kind (:sel @state))) (mt/attrs n)) d (.-dataset b)]
        (set! (.-disabled b) (nil? a))
        (.toggle (.-classList b) "on" (boolean (and a (if (.-tech d) (= (keyword (.-tech d)) (:tech a)) (= (.-dyn d) (:dyn a))))))))
    (let [o (:object (mt/attrs n))]
      (put! "kinds" (if-not o ""
                      (str (apply str (for [[k t] [["pitched" "● pitched"] ["dystonic" "◆ inharmonic"] ["complex" "■ noise"]]]
                                        (str "<button data-kind='" k "' class='" (when (= k (name (:kind o))) "on") "'>" t "</button>")))
                           "<label>density <input type='range' id='density' min='0' max='1' step='0.01' value='" (or (:density o) 0.5) "'></label>"))))))

(defn draw-hist! []
  (set! (.-disabled ($ "undo")) (empty? (:hist @state)))
  (put! "hist" (apply str (map #(str "<li>" (mt/esc-xml (:why %)) "</li>") (:hist @state)))))

(defn draw-palette! []
  (put! "palette" (apply str (for [[k s] (:signs @state)]
                               (str "<button data-tech='" (name k) "' title='" (mt/esc-xml (or (:say s) "")) "'>"
                                    (when (seq (:draw s)) (str "<svg viewBox='-17 -14 34 24' aria-hidden='true'>" (mx/sign-svg s 0 0 9) "</svg>"))
                                    (mt/esc-xml (or (:name s) (name k))) "</button>"))))
  (put! "dyns" (apply str (for [d ["ppp" "pp" "p" "mp" "mf" "f" "ff" "fff" "sf"]] (str "<button data-dyn='" d "' class='dyn'>" d "</button>")))))

(defn mei-text [] (mei/->mei (mx/with-signs (tree) (:signs @state))))
(defonce mei-timer (atom nil))
(defn check-mei! []
  (js/clearTimeout @mei-timer)
  (reset! mei-timer
          (js/setTimeout (fn []
                           (let [t (mx/with-signs (tree) (:signs @state)) s (try (mei/->mei t) (catch :default e (str (.-message e))))
                                 same (try (= t (mei/<-mei s)) (catch :default _ false)) e ($ "mei-says")]
                             (set! (.-className e) (if same "key good" "err"))
                             (set! (.-textContent e) (if same (str "✓ Written as MEI (" (js/Math.round (/ (count s) 1024)) " KB) and read back, it is the same tree: signs, bow and electronics too.")
                                                         "⚠ The MEI does not read back as the same tree."))))
                         300)))

(defn heard!
  "Make again what changed; heard at once where the piece is, or on its own while a point is held."
  []
  (let [ks (sound!)]
    (when (seq ks)
      (if @playing (doseq [k ks] (sound-part! k))
          (when (:held @state) (when-let [k (or (first (filter #(= % (:k @trial)) ks)) (:part (:held @state)) (first ks))] (try-part! k))))
      (spectrogram! ks))))

(defn draw! [] (draw-cello!) (draw-bow!) (draw-el!) (draw-node!) (draw-hist!) (check-mei!))

(defn commit!
  "The work is now t (and its signs), one change with its why."
  [t signs why]
  (let [{:keys [tree]} @state old (:signs @state)]
    (when (or (not= t tree) (not= signs old))
      (swap! state #(-> % (assoc :tree t :signs signs) (update :hist conj {:tree tree :signs old :why why})))
      (draw!) (heard!))))

(defn signs-text [signs]
  (str "{" (str/join "\n\n " (map (fn [[k s]] (str (pr-str k) "\n {" (str/join "\n  " (map (fn [[a b]] (str (pr-str a) " " (pr-str b))) s)) "}")) signs)) "}"))

(defn undo! []
  (when-let [h (peek (:hist @state))]
    (swap! state #(-> % (assoc :tree (:tree h) :signs (:signs h) :point nil) (update :hist pop)))
    (set! (.-value ($ "signs")) (signs-text (:signs h)))
    (draw-palette!) (draw!) (heard!)))

;; ───────── the points of the curves ─────────

(defn split-h [h] (let [[a b c d] (str/split h #"\|")] (if (= a "bow") {:bow (keyword b) :i (js/parseInt c)} {:id b :k (keyword c) :i (js/parseInt d)})))

(defn object-by [t id] (first (filter #(= id (:id %)) (mx/objects t))))

(defn put-point "Tree t with the point h at x y of the drawing." [t h x y]
  (let [{:keys [bow i id k]} (split-h h)]
    (case bow
      :bow-position (mx/set-bow-point t bow i (mx/tidy (max 0 (min 1 (mx/y-bow y)))))
      :bow-weight (let [p (nth (mx/bow-points t :bow-position) i)]   ; as far over the bow as the stroke is thick
                    (mx/set-bow-point t bow i (mx/tidy (max 0 (min 1 (/ (- (mx/bow-y (:v p)) 11.5 y) 11))))))
      (let [ob (object-by t id) end (mx/total t) {:keys [x0 x1]} (ct/layout mx/W mx/cello-h)
            s (* end (/ (- x x0) (- x1 x0))) u (/ (- s (:t ob)) (:dur ob))]
        (mx/update-node t (:path ob) (fn [a] (update-in a [:object k] mx/move-point i [u (if (= k :amp) (mx/y-amp y) (mx/y-hz y))] (get mx/bounds k))))))))

(defn why-point [h]
  (let [{:keys [bow i id k]} (split-h h)]
    (case bow :bow-position "the bow moved" :bow-weight "the bow's weight changed"
          (str id ": " (get {:hz "its place" :lo "the lower edge" :hi "the upper edge" :amp "its loudness"} k) ", point " i))))

(defn part-of "What is heard while a point is held: its object, or the bowed note where the bow is." [h]
  (let [{:keys [bow i id]} (split-h h)]
    (if-not bow [:el id]
      (let [t (tree) at (* (/ 60 (mx/tempo t)) (:beat (nth (mx/bow-points t bow) i)))
            ns (remove #(:decay (:sound %)) (:notes (mx/cello t (:signs @state))))]
        [:cello (:id (or (first (filter #(<= (:t %) at (+ (:t %) (:dur %))) ns)) (first (sort-by #(js/Math.abs (- at (:t %))) ns))))]))))

(defonce asked (atom false))
(defn later! "The sound, once a frame at most." []
  (when-not @asked
    (reset! asked true)
    (js/requestAnimationFrame (fn [] (reset! asked false) (heard!)))))

(defn svg-point [e] (let [s ($ "score") q (.createSVGPoint s)] (set! (.-x q) (.-clientX e)) (set! (.-y q) (.-clientY e))
                      (let [p (.matrixTransform q (.inverse (.getScreenCTM s)))] [(.-x p) (.-y p)])))

(defn hold! [h] (swap! state assoc :held {:h h :from (tree) :part (part-of h)} :point {:h h}) (mark-held!) (try-part! (part-of h)))
(defn drag! [x y]
  (when-let [{:keys [h from]} (:held @state)]
    (swap! state assoc :tree (put-point from h x y))
    (if (:bow (split-h h)) (draw-bow!) (draw-el!))
    (draw-node!) (later!)))
(defn let-go! [keep?]
  (when-let [{:keys [h from]} (:held @state)]
    (let [t (if keep? (tree) from)]
      (swap! state assoc :tree from :held nil)
      (end-trial!)
      (if (= t from) (do (draw!) (heard!)) (commit! t (:signs @state) (why-point h))))))

(defn nudge! "The point last held, moved by dx dy pixels: one change." [dx dy]
  (when-let [h (:h (:point @state))]
    (when-let [n (.querySelector ($ "score") (str "[data-h='" h "']"))]
      (let [{:keys [bow i id k]} (split-h h) t (tree)
            [x y] (if bow
                    [0 (case bow :bow-position (mx/bow-y (:v (nth (mx/bow-points t bow) i)))
                             (- (mx/bow-y (:v (nth (mx/bow-points t :bow-position) i))) 11.5 (* 11 (:v (nth (mx/bow-points t bow) i)))))]
                    (nth (mx/curve-px (mx/x-at (mx/total t)) (object-by t id) k) i))]
        (commit! (put-point t h (+ x dx) (+ y dy)) (:signs @state) (why-point h))))))

(defn drop-held! []
  (when-let [{:keys [bow i id k]} (some-> (:h (:point @state)) split-h)]
    (when-not bow
      (swap! state assoc :point nil)
      (commit! (mx/update-node (tree) (:path (object-by (tree) id)) (fn [a] (update-in a [:object k] mx/drop-point i))) (:signs @state) (str id ": a point taken away")))))

(defn add-at! "A point more in the curve of the chosen object that passes nearest." [x y]
  (when (= :object (:kind (:sel @state)))
    (let [t (tree) ob (object-by t (:id (:sel @state))) u (/ (- (* (mx/total t) (/ (- x 92) (- mx/W 14 92))) (:t ob)) (:dur ob))]
      (when (< 0 u 1)
        (let [near (fn [k] (let [v (.at S (clj->js (get-in ob [:o k])) u (not= k :amp))] [k v (js/Math.abs (- y (if (= k :amp) (mx/amp-y v) (mx/hz-y v))))]))
              [k v d] (first (sort-by last (map near [:hz :lo :hi :amp])))
              [c i] (mx/add-point (get-in ob [:o k]) [u v])]
          (when (and i (< d 12))
            (swap! state assoc :point {:h (str "obj|" (:id ob) "|" (name k) "|" i)})
            (commit! (mx/update-node t (:path ob) (fn [a] (assoc-in a [:object k] c))) (:signs @state) (str (:id ob) ": a point more"))))))))

(defn choose! [sel] (swap! state assoc :sel sel :point nil) (mark-note!) (draw-el!) (draw-node!))

;; ───────── text ─────────

(defn apply-signs! []
  (try (let [s (edn/read-string (.-value ($ "signs")))]
         (when-not (and (map? s) (every? map? (vals s))) (throw (js/Error. "a map of signs, each a map")))
         (set! (.-textContent ($ "signs-err")) "")
         (commit! (tree) s "the signs, rewritten") (draw-palette!) (draw-node!))
       (catch :default e (set! (.-textContent ($ "signs-err")) (.-message e)))))

(defn apply-node! []
  (try (let [p (chosen-path) n (edn/read-string (.-value ($ "node")))
             ;; an object is shown after its rest, a map of its own: put back in it
             n (if (and (vector? n) (map? (get n 2))) [:rest (assoc (get n 1) :object (get n 2))] n)
             t (mt/apply-op (tree) [:set p n]) bad (seq (mt/errors t))]
         (when-not (mt/node? n) (throw (js/Error. "a note or a rest")))
         (when bad (throw (js/Error. (str (or (:text (first bad)) (:message (first bad)) (pr-str (first bad)))))))
         (when-let [o (:object (mt/attrs n))]
           (doseq [k [:hz :lo :hi :amp]]
             (when-not (and (vector? (get o k)) (seq (get o k)) (every? #(and (vector? %) (every? number? %)) (get o k))) (throw (js/Error. (str (name k) " is a curve: [[0 …] [1 …]]"))))))
         (when-let [i (:id (mt/attrs n))] (swap! state assoc-in [:sel :id] i))
         (commit! t (:signs @state) "rewritten as text"))
       (catch :default e (set! (.-textContent ($ "node-err")) (.-message e)))))

(defn change-chosen! [f why] (when-let [p (chosen-path)] (commit! (mx/update-node (tree) p f) (:signs @state) why)))

(defn open-mei! [text]
  (try (let [t (mei/<-mei text) names (set (map #(:name (mt/attrs %)) (mt/kids t)))]
         (when-not (names "cello") (throw (js/Error. "this study reads a piece with a voice called cello, and bow and electronics beside it")))
         (when @playing (stop!))
         (let [signs (merge (:signs @state) (:signs (mt/attrs t)))
               t (mt/with-attrs t (dissoc (mt/attrs t) :signs))]
           (swap! state assoc :sel nil :point nil :from 0)
           (set! (.-value ($ "signs")) (signs-text signs))
           (reset! spec nil)
           (commit! t signs "a MEI opened") (draw-palette!) (draw-node!)))
       (catch :default e (set! (.-className ($ "mei-says")) "err") (set! (.-textContent ($ "mei-says")) (.-message e)))))

;; ───────── the gestures ─────────

(defn on [id ev f] (.addEventListener ($ id) ev f))
(defn ctrl-enter [f] (fn [e] (when (and (= "Enter" (.-key e)) (or (.-ctrlKey e) (.-metaKey e))) (.preventDefault e) (f))))

(defn wire! []
  (on "play" "click" #(if @playing (do (swap! state assoc :from (max 0 (min (now) (mx/total (tree))))) (stop!)) (play!)))
  (doseq [i ["on-cello" "on-el"]] (on i "change" #(doseq [k (keys @made)] (sound-part! k))))
  (on "spec-of" "change" #(do (reset! spec nil) (spectrogram! nil)))
  (on "undo" "click" undo!)
  (on "score" "pointerdown"
      (fn [e]
        (let [h (.closest (.-target e) "[data-h]") o (.closest (.-target e) "[data-object]") n (.closest (.-target e) ".ct-head[data-id]") [x _] (svg-point e)]
          (cond
            h (do (try (.setPointerCapture ($ "score") (.-pointerId e)) (catch :default _ nil)) (hold! (.getAttribute h "data-h")) (.focus ($ "score")))
            n (choose! {:kind :note :id (.getAttribute n "data-id")})
            o (when-not (= (.getAttribute o "data-object") (:id (:sel @state))) (choose! {:kind :object :id (.getAttribute o "data-object")}))
            (>= x 92) (let [t (max 0 (min (mx/total (tree)) (* (mx/total (tree)) (/ (- x 92) (- mx/W 14 92)))))
                            was @playing]
                        (when was (stop!))
                        (swap! state assoc :from t) (place-cursor! t)
                        (when was (play!)))))))
  (on "score" "pointermove" (fn [e] (when (:held @state) (let [[x y] (svg-point e)] (drag! x y)))))
  (on "score" "pointerup" (fn [_] (let-go! true)))
  (on "score" "pointercancel" (fn [_] (let-go! false)))
  (on "score" "dblclick" (fn [e] (let [[x y] (svg-point e)] (add-at! x y))))
  (.setAttribute ($ "score") "tabindex" "0")
  (on "score" "keydown"
      (fn [e]
        (when-let [h (some-> (.-target e) (.getAttribute "data-h"))] (swap! state assoc :point {:h h}))
        (let [k (.-key e) d (if (.-shiftKey e) 10 2)
              f (case k "ArrowUp" #(nudge! 0 (- d)) "ArrowDown" #(nudge! 0 d) "ArrowLeft" #(nudge! (- d) 0) "ArrowRight" #(nudge! d 0)
                      ("Delete" "Backspace") drop-held! "Escape" #(if (:held @state) (let-go! false) (choose! nil)) " " #(.click ($ "play")) nil)]
          (when f (.preventDefault e) (f)))))
  (.addEventListener js/document "keydown"
                     (fn [e] (when (and (= "z" (.-key e)) (or (.-ctrlKey e) (.-metaKey e)) (not= "TEXTAREA" (.-tagName (.-target e)))) (.preventDefault e) (undo!))))
  (on "palette" "click" (fn [e] (when-let [b (.closest (.-target e) "[data-tech]")]
                                  (let [k (keyword (.-tech (.-dataset b)))]
                                    (change-chosen! (fn [a] (if (= k (:tech a)) (dissoc a :tech) (assoc a :tech k))) (str "the sign " (name k)))))))
  (on "dyns" "click" (fn [e] (when-let [b (.closest (.-target e) "[data-dyn]")]
                               (let [k (.-dyn (.-dataset b))]
                                 (change-chosen! (fn [a] (if (= k (:dyn a)) (dissoc a :dyn) (assoc a :dyn k))) (str "the dynamic " k))))))
  (on "kinds" "click" (fn [e] (when-let [b (.closest (.-target e) "[data-kind]")] (change-chosen! #(assoc-in % [:object :kind] (keyword (.-kind (.-dataset b)))) (str "now " (.-kind (.-dataset b)))))))
  (on "kinds" "input" (fn [e] (when-let [p (chosen-path)]   ; heard while it slides, one change when it is let go
                                (when-not (:held @state) (swap! state assoc :held {:from (tree) :part [:el (:id (:sel @state))]}))
                                (swap! state assoc :tree (mx/update-node (tree) p #(assoc-in % [:object :density] (js/Number (.-value (.-target e))))))
                                (draw-el!) (later!))))
  (on "kinds" "change" (fn [_] (when-let [{:keys [from]} (:held @state)]
                                 (let [t (tree)] (swap! state assoc :tree from :held nil) (end-trial!) (commit! t (:signs @state) "its density")))))
  (on "signs-ok" "click" apply-signs!) (on "signs" "keydown" (ctrl-enter apply-signs!))
  (on "node-ok" "click" apply-node!) (on "node" "keydown" (ctrl-enter apply-node!))
  (on "save" "click" (fn [_] (let [a (js/document.createElement "a") u (js/URL.createObjectURL (js/Blob. #js [(mei-text)] #js {:type "application/mei+xml"}))]
                               (set! (.-href a) u) (set! (.-download a) "mixed-fragment.mei") (.click a) (js/setTimeout #(js/URL.revokeObjectURL u) 1000))))
  (on "open" "change" (fn [e] (when-let [f (aget (.-files (.-target e)) 0)] (-> (.text f) (.then open-mei!)))))
  (.addEventListener (js/matchMedia "(prefers-color-scheme: dark)") "change" #(spectrogram! nil)))

(put! "l-axis" (mx/axis-svg))
(set! (.-value ($ "signs")) (signs-text (:signs @state)))
(draw-palette!)
(draw!)
(sound!)
(spectrogram! nil)
(wire!)
(set! (.-disabled ($ "play")) false)
(set! (.-textContent ($ "status")) "")
(set! (.-kairoticPage js/window)
      #js {:tree #(pr-str (tree)) :mei mei-text :open open-mei! :history #(count (:hist @state)) :sel #(pr-str (:sel @state))
           :made (fn [v id] (:samples (get @made [(keyword v) id]))) :playing #(boolean @playing) :now now :trying #(boolean @trial)
           :parts #(count @made) :levels #(:lv @spec)})
(set! (.-kairoticReady js/window) true)
