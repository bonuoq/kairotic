;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 101 · assist: the page. A tree (EDN), its continuum (kairotic.continuum, the app's), and the assistants
;; wired to it (assist.mjs). Two wires: the tree goes to the box, and what the box has to say comes back to the tree, where it
;; is marked and offered; without the second, it is only read in the box. An assistant is a style, data: a rule switched off or
;; a criterion dragged is written in its box.
(ns assist-page
  (:require [clojure.string :as str] [clojure.edn :as edn] [kairotic.mt :as mt] [kairotic.continuum :as ct] [kairotic.spell :as sp]))

(def K (.-kairoticAssist js/window))
(def J (.-J K))
(def pieces (edn/read-string (.-pieces K)))
(def criteria (js->clj (.-CRITERIA J) :keywordize-keys true))
(defn $ [id] (.getElementById js/document id))
(defn esc [s] (-> (str s) (str/replace "&" "&amp;") (str/replace "<" "&lt;") (str/replace ">" "&gt;") (str/replace "\"" "&quot;")))
(defn html! [id s] (set! (.-innerHTML ($ id)) s))

;; :tree the data · :assistants [{:text (its box's) :wired :back}] · :on whose ghosts are shown · :cur the beat of the cursor (nil:
;; where the voice ends) · :len the length written · :sel [voice id] · :ask the ghosts shown · :focus which ·
;; :ends the lines shown, by which criterion · :try a line seen while it is pointed at · :mark units marked
(defonce S (atom {}))
(defonce past (atom []))

;; ── an assistant's box: its text is its style ──
(defn box-text [style] (str "cac assist [:style " (pr-str style) "]"))
(defn style-in "The style a box's text names: {:style} or {:error}." [text]
  (try
    (let [t (str/trim text)
          _ (when-not (str/starts-with? t "cac assist") (throw (js/Error. "the box is cac assist")))
          rest-of (str/trim (subs t (count "cac assist")))
          [k v] (if (= "" rest-of) [:style :partimento-1] (edn/read-string rest-of))]
      (if (and (= k :style) (or (map? v) (keyword? v) (string? v)))
        {:style (if (map? v) v {:extends v})}
        {:error "write [:style :partimento-1], or [:style {:extends … :rules … :weights …}]"}))
    (catch :default e {:error (.-message e)})))
(defn style->clj "A style from the kernel, as EDN writes it: names as keywords, but a version." [s]
  (let [m (js->clj s :keywordize-keys true)
        rule (fn [[id p]] (if (nil? p) [(keyword id)] [(keyword id) p]))
        x (:extends m)]
    (cond-> m
      (string? x) (assoc :extends (keyword x))
      (vector? x) (assoc :extends [(keyword (first x)) (second x)])
      (:rules m) (update :rules #(mapv rule %)))))

;; ── the tree as the assistant takes it: a unit is the bass's shortest note; the voice is read where each unit begins ──
(def VOICE 0) (def BASS 1)
(defn events [t v] (filterv :midi (ct/voice-events t nil v)))
(defn at [es b] (some (fn [e] (when (and (<= (:beat e) (+ b 1e-6)) (< b (- (+ (:beat e) (:wbeats e)) 1e-6))) e)) es))
(defn reading "{:u the unit in beats :bass (the kernel's notes) :notes (the voice, a note a unit, or nil) :n}" [t]
  (let [bs (events t BASS) u (reduce min (map :wbeats bs))
        bass (mapv (fn [e] {:midi (:midi e) :name (:name e) :units (max 1 (js/Math.round (/ (:wbeats e) u)))}) bs)
        n (reduce + (map :units bass)) es (events t VOICE)]
    {:u u :bass bass :n n :notes (mapv #(at es (* u %)) (range n))}))
(defn spec [r t j] (clj->js {:bass (:bass r) :key (:key (mt/attrs t)) :style (:style j)}))

(defonce kept (atom {}))
(defn judged
  "What every wired assistant says of the tree: {:r (the reading) :js [{:style :J :U :claims :error :unread} …]}, kept while neither changes."
  []
  (let [{:keys [tree assistants]} @S k [tree assistants]]
    (if (= k (:k @kept)) (:v @kept)
      (let [r (reading tree)
            one (fn [b]
                  (let [s (assoc (style-in (:text b)) :back (:back b))]
                    (if (or (:error s) (not (:wired b))) (assoc s :wired (:wired b))
                      (try (let [o (.assist J (spec r tree s)) rd (.read o (clj->js (mapv #(when % (select-keys % [:midi :name])) (:notes r))))]
                             (assoc s :wired true :J o :U (.-codes rd) :unread (vec (.-unread rd)) :claims (js->clj (.claims o (.-codes rd)) :keywordize-keys true)))
                           (catch :default e (assoc s :wired true :error (.-message e)))))))
            v {:r r :js (mapv one assistants)}]
        (reset! kept {:k k :v v}) v))))
(defn chief "The assistant whose ghosts are shown." [] (let [v (judged) j (get (:js v) (:on @S))] (when (and (:J j) (:back j)) (assoc j :r (:r v)))))
(defonce asked (atom {}))
(defn next-of [] (when-let [j (chief)]
                   (let [k [(:tree @S) (:style j)]]
                     (if (= k (:k @asked)) (:v @asked)
                       (let [v (js->clj (.next (:J j) (:U j)) :keywordize-keys true)] (reset! asked {:k k :v v}) v)))))
(defn offered [] (when (and (:ask @S) (not (:sel @S))) (filterv :offered (:alternatives (next-of)))))

;; ── writing: every edit is of the tree ──
(defn splice "Notes ls (untied) with what sounds in the beats [b, b + d) taken out and node there; silence before it if the voice ends sooner." [ls b d node]
  (let [e (+ b d) dur mt/written-dur
        cut (fn [n k] (mt/with-attrs n (dissoc (assoc (mt/attrs n) :dur k) :tie)))
        [before after end] (reduce (fn [[bf af s] n]
                                     (let [z (+ s (dur n))]
                                       [(cond (<= z (+ b 1e-6)) (conj bf n) (< s (- b 1e-6)) (conj bf (cut n (- b s))) :else bf)
                                        (cond (>= s (- e 1e-6)) (conj af n) (> z (+ e 1e-6)) (conj af (assoc (mt/make :rest {:dur (- z e)} []) 0 :rest)) :else af)
                                        z]))
                                   [[] [] 0] ls)
        gap (- b end)]
    (vec (concat before (when (> gap 1e-6) [(mt/make :rest {:dur gap} [])]) [node] after))))
(defn push! [] (swap! past conj (select-keys @S [:tree :assistants :on :cur :piece])) (when (> (count @past) 200) (swap! past subvec 1)))
(defn edit! "One event: the voice as f leaves its notes." [v f]
  (when-let [r (ct/rewrite-voice (:tree @S) v f)]
    (push!)
    (swap! S update :tree (fn [t] (reduce mt/apply-op t (ct/edit-ops t (ct/spelled-in t r)))))
    true))
(defonce ids (atom 0))
(defn new-id [] (str "n" (.toString (js/Date.now) 36) (swap! ids inc)))
(defn put! "A note of the voice at beat b, d beats long; the same pitch as the one it follows, that one held." [b d midi nm]
  (let [prev (at (events (:tree @S) VOICE) (- b 1e-3))]
    (if (and nm prev (= midi (:midi prev)) (< (js/Math.abs (- b (+ (:beat prev) (:wbeats prev)))) 1e-6))
      (edit! VOICE (fn [ls] (splice ls (:beat prev) (+ (:wbeats prev) d) (mt/make :note {:pitch (:name prev) :dur (+ (:wbeats prev) d) :id (:id prev)} []))))
      (edit! VOICE (fn [ls] (splice ls b d (mt/make :note {:pitch (or nm midi) :dur d :id (new-id)} [])))))))
(defn total [] (let [r (:r (judged))] (* (:u r) (:n r))))
(defn end-beat "Where the voice ends: after its last note, at the start of a unit when an assistant is to go on." []
  (reduce max 0 (map #(+ (:beat %) (:wbeats %)) (events (:tree @S) VOICE))))
(defn gap-beat "The first unit the voice has no note for." []
  (let [{:keys [r]} (judged)] (* (:u r) (count (take-while some? (:notes r))))))
(defn cursor [] (let [c (or (:cur @S) (end-beat))] (when (< c (- (total) 1e-6)) c)))
(defn names-of [c] (.spell (:J (chief)) c))

(declare render!)
(defn nearest [midi letter] (let [pc ({"c" 0 "d" 2 "e" 4 "f" 5 "g" 7 "a" 9 "b" 11} letter)
                                  sig (or (:sig (sp/parse-key (:key (mt/attrs (:tree @S))))) 0)
                                  pc (+ pc (sp/key-alter sig ({"c" 0 "d" 1 "e" 2 "f" 3 "g" 4 "a" 5 "b" 6} letter)))]
                              (apply min-key #(js/Math.abs (- % midi)) (map #(+ pc (* 12 %)) (range 1 9)))))
(declare hear!)
(defn write! [letter]
  (when-let [b (cursor)]
    (let [prev (last (filter #(< (:beat %) b) (events (:tree @S) VOICE))) d (min (:len @S) (- (total) b))
          m (nearest (or (:midi prev) 67) letter)]
      (when (put! b d m nil) (swap! S assoc :cur (+ b d) :sel nil :focus 0 :try nil) (hear! m) (render!)))))
(defn keep-ghost! [i]
  (when-let [g (get (offered) i)]
    (let [u (get-in (judged) [:r :u]) b (gap-beat)]
      (put! b u (:midi g) (names-of (:code g))) (swap! S assoc :cur nil :focus 0) (hear! (:midi g)) (render!))))
(defn put-code! "Any note of the list, allowed or not: at the gap, or in place of the selected one." [c midi]
  (let [u (get-in (judged) [:r :u]) nm (names-of c)]
    (if-let [[v id] (:sel @S)]
      (edit! v (fn [ls] (mapv (fn [n] (if (= id (:id (mt/attrs n))) (mt/with-attrs n (assoc (mt/attrs n) :pitch nm)) n)) ls)))
      (do (put! (gap-beat) u midi nm) (swap! S assoc :cur nil :focus 0)))
    (hear! midi) (render!)))
(defn keep-line! [l]
  (let [{:keys [r]} (judged) u (:u r) from (int (js/Math.round (/ (gap-beat) u))) names (vec (:names l))
        runs (partition-by second (map vector (range from (:n r)) (subvec names from)))
        prev (at (events (:tree @S) VOICE) (- (* u from) 1e-3))]
    (edit! VOICE (fn [ls]
                   (reduce (fn [ls run]
                             (let [[t nm] (first run) d (* u (count run))]
                               (if (and prev (= t from) (= nm (:name prev)))
                                 (splice ls (:beat prev) (+ (- (* u from) (:beat prev)) d) (mt/make :note {:pitch nm :dur (+ (- (* u from) (:beat prev)) d) :id (:id prev)} []))
                                 (splice ls (* u t) d (mt/make :note {:pitch nm :dur d :id (new-id)} [])))))
                           ls runs)))
    (swap! S assoc :cur nil :try nil :sel nil) (render!)))
(defn move! [k]
  (when-let [[v id] (:sel @S)]
    (when-let [e (first (filter #(= id (:id %)) (events (:tree @S) v)))]
      (let [m (+ (:midi e) k)]
        (when (< 28 m 96)
          (edit! v (fn [ls] (mapv (fn [n] (if (= id (:id (mt/attrs n))) (mt/with-attrs n (mt/set-midi (mt/attrs n) m)) n)) ls)))
          (hear! m) (render!))))))
(defn delete! []
  (let [es (events (:tree @S) VOICE) e (if-let [[v id] (:sel @S)] (when (= v VOICE) (first (filter #(= id (:id %)) es))) (last es))]
    (when e
      (edit! VOICE (fn [ls] (splice ls (:beat e) (:wbeats e) (mt/make :rest {:dur (:wbeats e)} []))))
      (swap! S assoc :sel nil :cur nil :focus 0) (render!))))
(defn undo! [] (when-let [p (peek @past)] (swap! past pop) (swap! S merge {:sel nil :try nil :focus 0} p) (render!)))
(defn set-style! "The style of assistant i, written in its box." [i style]
  (push!) (swap! S assoc-in [:assistants i :text] (box-text style)) (render!))

;; ── the drawing ──
(def W 1200) (def LANE 150) (def H (* 2 LANE))
(defn spb [] (/ 60 (or (:tempo (mt/attrs (:tree @S))) 60)))
(defn x-of [b] ((ct/time-x W LANE (* (spb) (total)) nil) (* b (spb))))
(defn y-of "The height of a note by its name, on the melody's staff." [nm]
  (let [{:keys [step base]} (ct/layout W LANE) s (sp/parse nm)] (- base (* step (- (+ (* 7 (:oct s)) (:step s)) (second (get ct/clef-bottom "G")))))))
(defn ghost-svg [b d nm cls attrs title op]
  (let [{:keys [step base]} (ct/layout W LANE) x (x-of b) y (y-of nm) s (sp/parse nm)
        sig (or (:sig (sp/parse-key (:key (mt/attrs (:tree @S))))) 0) h (js/Math.round (/ (- base y) step))
        led (concat (range -2 (dec h) -2) (range 10 (inc h) 2))]
    (str "<g class='gh " cls "' " attrs " opacity='" op "'>"
         (str/join (for [l led] (str "<line x1='" (- x 9) "' x2='" (+ x 9) "' y1='" (- base (* l step)) "' y2='" (- base (* l step)) "'/>")))
         "<line x1='" (+ x 7) "' x2='" (- (x-of (+ b d)) 6) "' y1='" y "' y2='" y "'/>"
         "<ellipse cx='" x "' cy='" y "' rx='" (* 1.1 step) "' ry='" (* 0.78 step) "' transform='rotate(-20 " x " " y ")'/>"
         (when (not= (:alter s) (sp/key-alter sig (:step s)))
           (str "<text text-anchor='end' x='" (- x (* 1.8 step)) "' y='" (+ y step) "'>" ({-2 "𝄫" -1 "♭" 0 "♮" 1 "♯" 2 "𝄪"} (:alter s)) "</text>"))
         "<title>" (esc title) "</title></g>")))
(defn ghosts-svg []
  (when-let [j (chief)]
    (let [u (get-in j [:r :u]) from (count (:U j)) nm #(names-of %)]
      (if-let [l (:try @S)]
        (str/join (map-indexed (fn [i n] (when (>= i from) (ghost-svg (* u i) u n "focus" "" n 1))) (:names l)))
        (let [gs (offered) f (:focus @S)]
          (str/join (concat (when-let [g (get gs f)] (map-indexed (fn [i c] (ghost-svg (* u (+ from 1 i)) u (nm c) "" "" "how it would go on" (nth [0.6 0.4 0.25] i 0.2))) (:tail g)))
                            (map-indexed (fn [i g] (ghost-svg (* u from) u (nm (:code g)) (when (= i f) "focus") (str "data-ghost='" i "'") (str (:label g) ": " (:why g)) 1)) gs))))))))
(defn broken "{id [why …]} of the notes that break a rule of any wired assistant." []
  (let [{:keys [r js]} (judged)]
    (reduce (fn [m c] (let [t (second (first (:at c))) e (get (:notes r) t)] (update m (:id e) (fnil conj []) (str (:why c) (when (next js) (str " (" (:by c) ")"))))))
            {} (mapcat :claims (filter :back js)))))

(defonce preludes (atom {}))
(defn prelude-svg [tk k meter clef]
  (let [ck (str k meter clef)]
    (or (get @preludes ck)
        (let [[p q] (str/split meter #"/")]
          (.setOptions tk (clj->js {:scale 60 :pageWidth 3000 :adjustPageWidth true :adjustPageHeight true :header "none" :footer "none" :pageMarginTop 0 :pageMarginBottom 0 :pageMarginLeft 0 :pageMarginRight 0 :breaks "none"}))
          (.loadData tk (str "<mei xmlns='http://www.music-encoding.org/ns/mei' meiversion='5.0'><music><body><mdiv><score><scoreDef><staffGrp><staffDef n='1' lines='5' "
                             (if (= clef "F") "clef.shape='F' clef.line='4'" "clef.shape='G' clef.line='2'") " keysig='" (cond (pos? k) (str k "s") (neg? k) (str (- k) "f") :else "0")
                             "' meter.count='" p "' meter.unit='" q "'/></staffGrp></scoreDef><section><measure n='1' right='invis'><staff n='1'><layer n='1'><space dur='1'/></layer></staff></measure></section></score></mdiv></body></music></mei>"))
          (let [s (.renderToSVG tk 1)] (swap! preludes assoc ck s) s)))))
(defn local-box [el ref]
  (let [b (.getBBox el) m (.multiply (.inverse (.getScreenCTM ref)) (.getScreenCTM el)) q (.createSVGPoint (.-ownerSVGElement ref))]
    (set! (.-x q) (.-x b)) (set! (.-y q) (.-y b))
    (let [a (.matrixTransform q m)] {:left (.-x a) :top (.-y a)})))
(defn place-preludes! "The clefs, as the app and Study 88 place them: Verovio's staff over the continuum's." []
  (-> (.-kairoticVerovio js/window)
      (.then (fn [tk]
               (doseq [slot (array-seq (.querySelectorAll ($ "paper") ".prelude-slot"))]
                 (let [d (.-dataset slot) step (js/parseFloat (.-step d)) base (js/parseFloat (.-base d)) g (js/document.createElementNS "http://www.w3.org/2000/svg" "g")]
                   (when-not (.-firstChild slot)
                     (set! (.-innerHTML g) (prelude-svg tk (js/parseInt (.-key d) 10) (.-meter d) (.-clef d)))
                     (.appendChild slot g)
                     (let [ls (array-seq (.querySelectorAll g ".staff > path")) clef (.querySelector g ".clef")]
                       (if (and (= 5 (count ls)) clef)
                         (let [ys (sort (map #(:top (local-box % slot)) ls)) k (/ (* 2 step) (/ (- (last ys) (first ys)) 4))]
                           (.setAttribute g "transform" (str "translate(" (- 10 (* k (:left (local-box clef slot)))) " " (- base (* 8 step) (* k (first ys))) ") scale(" k ")")))
                         (.remove g))))))))
      (.catch (fn [_] nil))))

(defonce playing (atom nil))
(defn draw! []
  (let [t (:tree @S) bad (broken) c (cursor) sel (second (:sel @S)) m (:mark @S) r (:r (judged))
        sig (or (:sig (sp/parse-key (:key (mt/attrs t)))) 0) {:keys [step base]} (ct/layout W LANE)]
    (html! "paper" (str "<svg class='ct' xmlns='http://www.w3.org/2000/svg' width='" W "' height='" H "' viewBox='0 0 " W " " H "'>"
                        (ct/svg t W H (cond-> {:lens :open :selected sel :prelude {:key sig :meter "2/2"}}
                                        (and c (not (:sel @S))) (assoc :cursor {:staff 0 :beat c :grid (:len @S)})))
                        (ghosts-svg)
                        (str/join (for [e (events t VOICE) :let [w (get bad (:id e))] :when w]
                                    (str "<text class='warned' text-anchor='middle' x='" (x-of (:beat e)) "' y='" (- base (* 13.5 step)) "'>⚠<title>" (esc (str/join "\n" w)) "</title></text>")))
                        "<line id='now' class='now' y1='8' y2='" (- H 8) "' visibility='hidden'/></svg>"))
    (doseq [el (array-seq (.querySelectorAll ($ "paper") ".ct-head[data-id]")) :let [id (.. el -dataset -id)]]
      (when (get bad id) (.add (.-classList el) "broken") (set! (.-innerHTML (.querySelector el "title")) (esc (str (str/capitalize (:name (first (filter #(= id (:id %)) (events t VOICE))))) ": " (str/join "; " (get bad id))))))
      (when (and m (some (fn [t] (or (= id (:id (get (:notes r) t))) (= id (:id (at (events (:tree @S) BASS) (* (:u r) t)))))) m)) (.add (.-classList el) "marked")))
    (place-preludes!)))

(defn many [s] (if (> (count s) 9) (str (.toLocaleString (js/Number (subs s 0 (- (count s) 6))) "en") " million") (.toLocaleString (js/Number s) "en")))
(defn claim-words [c] (str (:note c) ": " (:why c)))
(defn says []
  (let [{:keys [sel ask focus assistants on]} @S j (chief) r (:r (judged)) b (get (:js (judged)) on)]
    (cond
      (:error b) (str "<span class='why'>⚠ " (esc (:error b)) "</span>")
      (and (:J b) (not (:back b))) "The assistant listens, and nothing comes back: what it has to say is in its box."
      (nil? j) "No assistant is wired: write as you like."
      (and sel (= BASS (first sel))) "A note of the bass: move it, and everything is judged again."
      sel (let [e (first (filter #(= (second sel) (:id %)) (events (:tree @S) VOICE))) t (js/Math.round (/ (:beat e) (:u r)))
                cs (filter #(= (second sel) (:id (get (:notes r) (second (first (:at %)))))) (:claims j))]
            (cond (or (> (js/Math.abs (- (:beat e) (* t (:u r)))) 1e-6)) (str "<b>" (str/capitalize (:name e)) "</b> sounds inside a unit of the bass: this assistant does not hear it.")
                  (>= t (count (:U j))) (str "<b>" (str/capitalize (:name e)) "</b> comes after a silence: the assistant reads as far as the silence.")
                  :else (str "<b>" (str/capitalize (:name e)) "</b> " (esc (.does (:J j) (.slice (:U j) 0 t) (aget (:U j) t))) ". "
                             (if (seq cs) (str "<span class='why'>⚠ " (esc (str/join "; " (map :why cs))) ".</span> It stays as you wrote it.") "No rule has anything against it."))))
      :else (let [n (next-of) g (get (offered) focus)]
              (cond (seq (:unread j)) "<span class='why'>⚠ A note this key cannot spell: the assistant reads as far as it.</span>"
                    (nil? n) (if (seq (:claims j)) (let [k (count (:claims j))] (str "To the end, with " k (if (= 1 k) " warning." " warnings."))) "To the end, by the rules.")
                    (= "0" (:ways n)) "<span class='why'>⚠ From here no line gets to the end by these rules.</span> Go on as you like, change a note, or switch a rule off."
                    g (str "<b style='color:var(--ghost)'>" (:label g) "</b> " (esc (:why g)) ". It leaves " (many (:futures g)) " of the " (many (:ways n)) " ways to the end.")
                    :else (str (many (:ways n)) " ways to the end from here."))))))
(defn fits []
  (let [j (chief) sel (:sel @S)]
    (cond
      (or (nil? j) (= BASS (first sel))) ""
      sel (let [r (:r j) e (first (filter #(= (second sel) (:id %)) (events (:tree @S) VOICE))) t (/ (:beat e) (:u r))]
            (if (and (= t (js/Math.floor t)) (< t (count (:U j))) (= (:wbeats e) (:u r)))
              (str "<h3>Instead of it, and what the whole voice would then break</h3><div class='chips'>"
                   (str/join (for [x (sort-by :midi (js->clj (.instead (:J j) (:U j) t) :keywordize-keys true))]
                               (str "<button data-code='" (:code x) "' data-midi='" (:midi x) "' class='" (if (zero? (:breaks x)) "open" "shut") "' title=\"" (esc (str/join "\n" (map claim-words (:claims x)))) "\">" (:id x) "<small>" (if (zero? (:breaks x)) "clean" (str "⚠ " (:breaks x))) "</small></button>"))) "</div>")
              ""))
      (not (:ask @S)) ""
      :else (when-let [n (next-of)]
              (str "<h3>Everything that fits here, and why the rest does not</h3><div class='chips'>"
                   (str/join (for [x (sort-by :midi (concat (:alternatives n) (:refused n)))]
                               (str "<button data-code='" (:code x) "' data-midi='" (:midi x) "' class='" (if (:futures x) "open" "shut") "' title=\"" (esc (or (:why x) (:why (first (:claims x))))) "\">" (:label x)
                                    "<small>" (if (:futures x) (many (:futures x)) "✕") "</small></button>"))) "</div>")))))
(defonce fam (atom {}))
(defn family []
  (when-let [j (chief)]
    (let [k [(:tree @S) (:style j) (:ends @S)]]
      (if (= k (:k @fam)) (:v @fam)
        (let [v (js->clj (.lines J (spec (:r j) (:tree @S) j) (:U j) (:ends @S)) :keywordize-keys true)] (reset! fam {:k k :v v}) v)))))
(defn family! []
  (let [on (:ends @S) c (first (filter #(= on (:id %)) criteria)) ls (when on (family)) from (count (:U (chief)))]
    (set! (.-hidden ($ "family")) (not on))
    (when on
      (set! (.-textContent ($ "family-title")) (str "To the end, along “" (:label c) "”, from none to all of it"))
      (html! "lines" (if (empty? ls) "<p class='key'>No line gets to the end from here by these rules.</p>"
                       (str/join (map-indexed (fn [i l]
                                                (let [ms (:midi l) lo (reduce min ms) hi (reduce max ms) w (/ 260 (count ms))]
                                                  (str "<button data-line='" i "'><svg viewBox='0 0 260 56' aria-hidden='true'>"
                                                       (str/join (map-indexed (fn [t m] (str "<rect class='" (if (< t from) "w" "g") "' x='" (+ 1 (* t w)) "' y='" (- 48 (* 42 (/ (- m lo) (max 1 (- hi lo))))) "' width='" (- w 2) "' height='5' rx='2'/>")) ms))
                                                       "</svg>" (:value l) " · " (case (:leaps l) 0 "no leaps" 1 "1 leap" (str (:leaps l) " leaps")) "</button>")))
                                              ls)))))))
(defn assistants! []
  (let [{:keys [js r]} (judged) {:keys [assistants on]} @S foc (.-activeElement js/document) fid (when foc (.-id foc))]
    (html! "assistants"
      (str/join
        (map-indexed
          (fn [i b]
            (let [j (get js i) st (:style j) cs (:claims j) ok (and st (try (.rulesOf J (clj->js st)) (catch :default _ nil)))
                  ws (when ok (js->clj (.weightsOf J (clj->js st))))]
              (str "<div class='assist" (when (= i on) " on") (when-not (:wired b) " off") (when-not (:back b) " noback") "' data-assist='" i "'>"
                   "<button class='wire' data-wire='" i "' aria-pressed='" (:wired b) "'>" (if (:wired b) "tree → assist" "Wire the tree to it") "</button>"
                   "<button class='wire back' data-back='" i "' aria-pressed='" (:back b) "'>" (if (:back b) "assist → tree" "Wire it back to the tree") "</button><div class='body'>"
                   "<textarea class='box-text' id='box-" i "' data-box='" i "' spellcheck='false' aria-label='The text of the box'>" (esc (:text b)) "</textarea>"
                   (when (:error j) (str "<p class='err'>" (esc (:error j)) "</p>"))
                   (when (next assistants) (str "<div class='bar'><button data-chief='" i "' aria-pressed='" (= i on) "'>Its ghosts</button><button data-away='" i "'>Remove this assistant</button></div>"))
                   (when (and (:wired b) (:J j))
                     (str "<h3>" (case (count cs) 0 "No warnings" 1 "1 warning" (str (count cs) " warnings")) "</h3><ul>"
                          (str/join (for [c cs :let [t (second (first (:at c)))]]
                                      (str "<li><button class='w' data-units='" (str/join "," (:units c)) "'>⚠ bar " (inc (js/Math.floor (/ (* t (:u r)) 4))) ", " (esc (claim-words c)) "</button>"
                                           "<button class='rule' data-off='" (:rule c) "' data-j='" i "'>Switch this rule off</button></li>"))) "</ul>"))
                   (when ok
                     (str "<h3>What it prefers</h3><div class='crit'>"
                          (str/join (for [c criteria] (str "<label for='c" i "-" (:id c) "'>" (:label c) "</label><input type='range' min='0' max='" (:max c) "' step='0.25' id='c" i "-" (:id c) "' data-crit='" (:id c) "' data-j='" i "' value='" (get ws (:id c)) "'><span>" (get ws (:id c)) "</span>")))
                          "</div><h3>Its rules</h3><div class='rules'>"
                          (str/join (for [x (array-seq ok) :let [k (count (filter #(= (.-id x) (:rule %)) cs))]]
                                      (str "<label><input type='checkbox' id='r" i "-" (.-id x) "' data-rule='" (.-id x) "' data-j='" i "'" (when (.-on x) " checked") ">" (esc (.-says x)) (when (pos? k) (str " <b>" k "</b>")) "</label>")))
                          "</div>"))
                   "</div></div>")))
          assistants)))
    (when (seq fid) (some-> ($ fid) .focus))))
(defn render! []
  (let [n (count (offered))] (when (>= (:focus @S) (max 1 n)) (swap! S assoc :focus 0)))
  (draw!) (html! "says" (says)) (html! "fits" (or (fits) "")) (family!) (assistants!)
  (let [w? (boolean (chief))]
    (set! (.-disabled ($ "undo")) (empty? @past))
    (doseq [[id on] [["ask" (:ask @S)] ["ends" (:ends @S)]]] (.setAttribute ($ id) "aria-pressed" (str (boolean on))) (set! (.-disabled ($ id)) (not w?)))
    (set! (.-hidden ($ "another")) (> (count (:assistants @S)) 1))
    (set! (.-value ($ "piece")) (name (:piece @S)))
    (html! "lens" (str/join (for [[l nm] [[2 "half notes"] [1 "quarters"] [0.5 "eighths"]]] (str "<button data-len='" l "' aria-pressed='" (= l (:len @S)) "'>" nm "</button>"))))))

;; ── sound: a plain tone for each note of the tree ──
(defonce ac (atom nil))
(defn audio [] (try (when-not @ac (reset! ac (js/AudioContext.))) (.resume @ac) @ac (catch :default _ nil)))
(defn tone! [out m t d v]
  (let [a @ac o (.createOscillator a) g (.createGain a) p (.-gain g)]
    (set! (.-type o) "triangle") (set! (.. o -frequency -value) (* 440 (js/Math.pow 2 (/ (- m 69) 12))))
    (.setValueAtTime p 0 t) (.linearRampToValueAtTime p v (+ t 0.015)) (.linearRampToValueAtTime p (* 0.4 v) (+ t (* 0.8 d))) (.linearRampToValueAtTime p 0 (+ t d))
    (.connect o g) (.connect g out) (.start o t) (.stop o (+ t d 0.02))))
(defn hear! [m] (when (and (not @playing) (.-isActive (or (.-userActivation js/navigator) #js {:isActive true})) (audio)) (tone! (.-destination @ac) m (+ 0.01 (.-currentTime @ac)) 0.5 0.15)))
(defn stop! [] (when-let [p @playing] (js/cancelAnimationFrame (:raf @playing)) (.disconnect (:out p)) (reset! playing nil))
  (set! (.-textContent ($ "play")) "▶ Play") (some-> ($ "now") (.setAttribute "visibility" "hidden")))
(defn play! []
  (if @playing (stop!)
    (when (audio)
      (let [out (.createGain @ac) t0 (+ 0.08 (.-currentTime @ac)) q (spb) end (* q (total))]
        (.connect out (.-destination @ac))
        (doseq [[v g] [[VOICE 0.2] [BASS 0.17]] e (events (:tree @S) v)] (tone! out (:midi e) (+ t0 (* q (:beat e))) (* q (:wbeats e) 0.97) g))
        (reset! playing {:out out}) (set! (.-textContent ($ "play")) "■ Stop")
        ((fn step [] (when @playing
                       (let [s (- (.-currentTime @ac) t0)]
                         (if (> s end) (stop!)
                           (do (when-let [l ($ "now")] (let [x (x-of (/ (max 0 s) q))] (.setAttribute l "x1" x) (.setAttribute l "x2" x) (.setAttribute l "visibility" "visible")))
                               (swap! playing assoc :raf (js/requestAnimationFrame step)))))))))))) 

;; ── gestures ──
(defn load! [id]
  (stop!)
  (let [p (first (filter #(= id (:id %)) pieces))]
    (reset! S {:piece id :tree (mt/with-meters (mt/expand (mt/read-tree (pr-str (:tree p))))) :assistants [{:text (box-text (:style p)) :wired true :back true}] :on 0
               :cur nil :len 2 :sel nil :ask true :focus 0 :ends nil :try nil :mark nil})
    ;; (every note named, once, so that an edit keeps the others' names)
    (swap! S update :tree (fn [t] (letfn [(go [n] (cond (not (mt/node? n)) n (= :note (mt/tag n)) (mt/with-attrs n (update (mt/attrs n) :id #(or % (new-id)))) :else (mt/with-kids n (mapv go (mt/kids n)))))] (go t))))))
(defn ask! [] (swap! S (fn [s] (assoc s :ask (or (some? (:sel s)) (not (:ask s))) :sel nil :cur nil :focus 0))) (render!))
(defn ends! ([] (swap! S update :ends (fn [e] (when-not e "leap-size"))) (swap! S assoc :try nil :sel nil :cur nil) (render!)))
(defn near [e sel] (.closest (.-target e) sel))
(defn data [el k] (aget (.-dataset el) k))
(defn on! [id ev f] (.addEventListener ($ id) ev f))
(defn style-at [i] (clj->js (:style (style-in (get-in @S [:assistants i :text])))))

(on! "piece" "change" (fn [e] (push!) (load! (keyword (.. e -target -value))) (render!)))
(on! "play" "click" play!) (on! "undo" "click" undo!) (on! "ask" "click" ask!) (on! "ends" "click" #(ends!))
(on! "another" "click" (fn [] (push!) (swap! S update :assistants conj {:text (box-text {:extends [:partimento-1 "1.0.0"] :rules [[:leaps {:line "strict"}]]}) :wired true :back true}) (render!)))
(on! "lens" "click" (fn [e] (when-let [b (near e "[data-len]")] (swap! S assoc :len (js/parseFloat (data b "len"))) (render!))))
(on! "fits" "click" (fn [e] (when-let [b (near e "[data-code]")] (put-code! (js/parseInt (data b "code") 10) (js/parseInt (data b "midi") 10)))))
(on! "lines" "mouseover" (fn [e] (when-let [b (near e "[data-line]")] (let [l (get (family) (js/parseInt (data b "line") 10))] (when (not= l (:try @S)) (swap! S assoc :try l) (draw!))))))
(on! "lines" "mouseleave" (fn [_] (swap! S assoc :try nil) (draw!)))
(on! "lines" "click" (fn [e] (when-let [b (near e "[data-line]")] (keep-line! (get (family) (js/parseInt (data b "line") 10))))))
(on! "paper" "click"
  (fn [e]
    (.focus ($ "paper") #js {:preventScroll true})
    (let [g (near e "[data-ghost]") h (near e ".ct-head[data-id]")]
      (cond g (let [i (js/parseInt (data g "ghost") 10)] (keep-ghost! i))
            h (let [id (data h "id") v (if (some #(= id (:id %)) (events (:tree @S) VOICE)) VOICE BASS)]
                (swap! S assoc :sel [v id] :try nil) (hear! (:midi (first (filter #(= id (:id %)) (events (:tree @S) v))))) (render!))
            :else (when-let [svg (.querySelector ($ "paper") "svg")]
                    (let [r (.getBoundingClientRect svg) p (ct/point (:tree @S) W H (- (.-clientX e) (.-left r)) (- (.-clientY e) (.-top r)) {:lens :open})
                          b (* (:len @S) (js/Math.floor (+ 0.25 (/ (:beat p) (:len @S)))))]
                      (swap! S assoc :sel nil :cur (when (and (= 0 (:staff p)) (not= b (end-beat))) (min b (- (total) (:len @S))))) (render!)))))))
(on! "assistants" "click"
  (fn [e]
    (let [t (.-target e) i #(js/parseInt % 10)]
      (cond (near e "[data-wire]") (do (push!) (swap! S update-in [:assistants (i (data (near e "[data-wire]") "wire")) :wired] not) (render!))
            (near e "[data-back]") (do (push!) (swap! S update-in [:assistants (i (data (near e "[data-back]") "back")) :back] not) (render!))
            (near e "[data-off]") (let [b (near e "[data-off]") j (i (data b "j"))] (swap! S assoc :mark nil) (set-style! j (style->clj (.without J (style-at j) (data b "off")))))
            (near e "[data-chief]") (do (swap! S assoc :on (i (data t "chief")) :focus 0) (render!))
            (near e "[data-away]") (do (push!) (swap! S (fn [s] (assoc s :assistants (vec (keep-indexed (fn [k x] (when (not= k (i (data t "away"))) x)) (:assistants s))) :on 0))) (render!))))))
(defn mark! [e] (let [b (near e "[data-units]") m (when b (mapv #(js/parseInt % 10) (str/split (data b "units") #",")))] (when (not= m (:mark @S)) (swap! S assoc :mark m) (draw!))))
(on! "assistants" "mouseover" mark!) (on! "assistants" "focusin" mark!) (on! "assistants" "mouseleave" mark!)
(on! "assistants" "input"
  (fn [e] (when-let [c (data (.-target e) "crit")]
            (let [j (js/parseInt (data (.-target e) "j") 10) v (js/parseFloat (.. e -target -value))]
              ;; (one step of ⌘Z for a drag, whatever it goes through)
              (when-not (:dragged @S) (push!) (swap! S assoc :dragged true))
              (swap! S (fn [s] (-> s (assoc-in [:assistants j :text] (box-text (style->clj (.weigh J (style-at j) c v)))) (assoc :focus 0) (cond-> (:ends s) (assoc :ends c)))))
              ;; (not the assistants' panel: it holds what is being dragged)
              (set! (.-value ($ (str "box-" j))) (get-in @S [:assistants j :text]))
              (set! (.. e -target -nextSibling -textContent) v)
              (draw!) (html! "says" (says)) (html! "fits" (or (fits) "")) (family!)))))
(on! "assistants" "change"
  (fn [e]
    (let [t (.-target e)]
      (cond (data t "crit") (do (swap! S assoc :dragged nil) (render!))
            (data t "rule") (let [j (js/parseInt (data t "j") 10)] (set-style! j (style->clj ((if (.-checked t) (.-withRule J) (.-without J)) (style-at j) (data t "rule")))))
            (data t "box") (do (push!) (swap! S assoc-in [:assistants (js/parseInt (data t "box") 10) :text] (.-value t)) (render!))))))
(on! "paper" "keydown"
  (fn [e]
    (let [k (.-key e) gs (offered) n (count gs) hit (fn [f] (.preventDefault e) (f)) turn (fn [d] (swap! S assoc :focus (mod (+ d (:focus @S)) n)) (render!))
          es (events (:tree @S) (or (first (:sel @S)) VOICE))]
      (cond (and (or (.-metaKey e) (.-ctrlKey e)) (= k "z")) (hit undo!)
            (or (.-metaKey e) (.-ctrlKey e)) nil
            (and (.-altKey e) (= k "Enter")) (hit (if (.-shiftKey e) ends! ask!))
            (.-altKey e) nil
            (re-matches #"[a-gA-G]" k) (hit #(write! (str/lower-case k)))
            (and (:sel @S) (#{"ArrowUp" "ArrowDown"} k)) (hit #(move! (* (if (= k "ArrowUp") 1 -1) (if (.-shiftKey e) 12 1))))
            (and (:sel @S) (#{"ArrowLeft" "ArrowRight"} k)) (hit #(let [[v id] (:sel @S) i (first (keep-indexed (fn [i x] (when (= id (:id x)) i)) es)) x (get es (+ i (if (= k "ArrowLeft") -1 1)))]
                                                                    (when x (swap! S assoc :sel [v (:id x)]) (render!))))
            (and (pos? n) (#{"ArrowRight" "ArrowDown"} k)) (hit #(turn 1))
            (and (pos? n) (#{"ArrowLeft" "ArrowUp"} k)) (hit #(turn -1))
            (and (pos? n) (= k "Enter")) (hit #(keep-ghost! (:focus @S)))
            (= k "Escape") (hit #(do (if (:sel @S) (swap! S assoc :sel nil) (swap! S assoc :ask false :try nil)) (render!)))
            (#{"Backspace" "Delete"} k) (hit delete!)
            (= k " ") (hit play!)))))

(html! "piece" (str/join (for [p pieces] (str "<option value='" (name (:id p)) "'>" (esc (:title p)) "</option>"))))
(load! (:id (first pieces)))
(render!)
(set! (.-textContent ($ "status")) "")
(set! (.-kairoticAssistPage js/window)
      #js {:tree (fn [] (pr-str (:tree @S))) :voice (fn [] (clj->js (mapv #(select-keys % [:name :beat :wbeats]) (events (:tree @S) VOICE))))
           :errors (fn [] (clj->js (mt/errors (:tree @S)))) :state (fn [] (clj->js (select-keys @S [:focus :ask :sel :ends :assistants])))})
