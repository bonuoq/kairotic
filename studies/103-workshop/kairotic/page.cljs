;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 103 · workshop: the page. A notebook of Study 98 whose lines are exercises made by recipes: each page draws what
;; its recipe makes (:levels, :sequence, :weights), sounds it and hears the player. What happened is told, without a mark.
(ns workshop-page (:require [clojure.string :as str]))

(def K (.-kairoticWorkshop js/window))
(def N (.-N K)) (def L (.-L K)) (def SC (.-S K)) (def W (.-W K)) (def X (.-X K)) (def SOUND (.-sound K)) (def VRV (.-verovio K))
(def PIECE (.readMei SC (.-mei K)))
(defn $ [id] (js/document.getElementById id))
(defn $$ [sel] (array-seq (js/document.querySelectorAll sel)))
(defn esc [s] (-> (str s) (str/replace "&" "&amp;") (str/replace "<" "&lt;") (str/replace ">" "&gt;") (str/replace "\"" "&quot;") (str/replace "'" "&#39;")))
(defn html! [el s] (when-not (= s (.-__html el)) (set! (.-innerHTML el) s) (set! (.-__html el) s) true))

(defonce lang (atom (let [saved (try (.getItem js/localStorage "kairotic.lang") (catch :default _ nil))]
                      (cond (#{"es" "en"} saved) saved (str/starts-with? (str (.-language js/navigator)) "es") "es" :else "en"))))
(def WORDS
  {"hear" ["Hear it" "Oírlo"] "stop" ["Stop" "Parar"] "play" ["Count me in" "Dame la entrada"] "restart" ["Start over" "Empezar de nuevo"] "other" ["Castellano" "English"]
   "i-play" ["I play" "Toco"] "cello" ["the cello" "el violonchelo"] "piano" ["the piano" "el piano"] "with" ["with the other part" "con la otra parte"]
   "heard-by" ["heard by" "me oye"] "keys" ["the computer's keys" "el teclado del ordenador"] "midi" ["MIDI" "MIDI"] "mic" ["the microphone" "el micrófono"]
   "phones" ["The microphone hears the other part too: use headphones." "El micrófono también oye la otra parte: usa auriculares."]
   "one-line" ["The microphone hears one note at a time: for the piano, use MIDI." "El micrófono oye una nota a la vez: para el piano, usa MIDI."]
   "level" ["Level" "Nivel"] "kept" ["Where those notes are on the page" "Dónde están esas notas en la página"]
   "original" ["Hear bars 28 to 34 as written" "Oír los compases 28 a 34 como están escritos"]
   "found" ["It is in the sonata, within the bars of this study, at:" "Está en la sonata, dentro de los compases de este estudio, en:"] "bar" ["bar" "compás"]
   "grid" ["All its studies: a leap a row, a key a column. The thick border is the sonata's; filled, those you have played." "Todos sus estudios: un salto por fila, una tonalidad por columna. El borde grueso es el de la sonata; rellenos, los que ya has tocado."]
   "image" ["Before anything else: what is it like? A scene, a gesture, someone speaking." "Antes de nada: ¿a qué se parece? Una escena, un gesto, alguien que habla."]
   "readings" ["Three ways to weigh it" "Tres maneras de pesarlo"] "yours" ["Yours" "La tuya"] "images" ["See an image for each" "Ver una imagen para cada una"]
   "beside" ["Beside it" "A su lado"] "again" ["Again:" "Otra vez:"] "recipes" ["The recipes, as data" "Las recetas, como datos"]
   "recipes-say" ["How the bars become exercises. Change a level, a leap or a reading and the pages follow." "Cómo se convierten los compases en ejercicios. Cambia un nivel, un salto o una lectura y las páginas te siguen."]
   "wrong" ["The pages use the last recipes that could be read." "Las páginas usan las últimas recetas que se pudieron leer."]
   "listening" ["Play when the count ends." "Toca cuando acabe la cuenta."]})
(defn tr [k] (let [[en es] (WORDS k)] (if (= @lang "es") es en)))
(defn in-lang [x] (.inLanguage N x @lang))
(def INTERVALS {4 ["a 4th" "cuarta"] 5 ["a 5th" "quinta"] 6 ["a 6th" "sexta"] 7 ["a 7th" "séptima"] 8 ["an octave" "octava"]})
(defn key-name [k] (let [t (.-tonic (aget (.-KEYS W) k))]
                     (if (= @lang "es") (str ({"C" "do" "D" "re" "E" "mi" "F" "fa" "G" "sol" "A" "la" "B" "si"} (subs t 0 1)) (str/replace (str/replace (subs t 1) "#" "♯") "b" "♭"))
                       (str/replace (str/replace t "#" "♯") #"b$" "♭"))))

;; ── the state ──
;; :nb :work :book as Study 98's · :recipes read · :playing the line sounding · :take {:line :evs :ids :tempo :played} the player being heard ·
;; :told {line what was judged} · :images whether each reading's image is shown
(defonce S (atom {}))
(defonce CLOCK (atom nil))   ; (tests: the time by hand)
(defn now [] (or @CLOCK (/ (js/performance.now) 1000)))
(defn work [] (:work @S)) (defn book [] (:book @S)) (defn nb [] (:nb @S))
(defn page-of [id] (aget (.-states (nb)) id))
(defn line-of [id] (first (array-seq (.-lines (page-of id)))))
(defn value [n] (js->clj ((.-readEdn K) (.text (work) n)) :keywordize-keys true))
(defn recipe [n] (aget (:recipes @S) (subs n 1)))
(defn make-of [n] (.-make (recipe n)))
(defn instrument [] (:instrument (value "@player")))

;; ── what each line makes: a score, and which of its staves is whose ──
(defn piece-bars [from to] (.bars SC PIECE from to))
(defn made
  "{:score :parts [who plays each staff] :breaks} of a line, as the reader has set it."
  [n]
  (let [v (value n) r (recipe n)]
    (case (make-of n)
      "levels" (let [s (.level W PIECE r (:level v))] {:score s :parts (into ["cello"] (repeat (dec (.-length (.-staves s))) "piano")) :breaks (if (= 3 (:level v)) [30] [])})
      "sequence" {:score (.leapStudy W r (clj->js {:key (:key v) :leap (:leap v) :instrument (instrument)})) :parts [(instrument)] :breaks []}
      "weights" (let [[a b] (array-seq (.-bars r)) s (piece-bars a b)] {:score (js/Object.assign #js {} s #js {:staves #js [(aget (.-staves s) (.-melody r))]}) :parts ["cello"] :breaks []}))))
(defonce ROLES (atom nil))
(defn weight-of
  "How much a note of the tune weighs by @phrase's numbers: by what it is in the page (its own note's place), or in a study (its role)."
  [x]
  (let [id (or (when-let [s (.-src x)] (aget s 0)) (.-id x)) role (if (.-role x) x (aget @ROLES id))]
    (if role (.weight W role (clj->js (value "@phrase"))) 0.45)))
(defn notes-of
  "A made score as notes to sound: whose each is, and how much it weighs."
  [{:keys [score parts]}]
  (for [x (array-seq (.sounding SC score)) :let [who (nth parts (.-staff x) "piano") tune (or (= who "cello") (some? (.-role x)))]]
    (js/Object.assign #js {} x #js {:who who :bowed (= who "cello") :weight (if tune (weight-of x) 0.4)})))
(defn original [from to] {:score (piece-bars from to) :parts ["cello" "piano" "piano"]})

;; ── drawn: a score by Verovio, kept while its MEI is the same ──
(defonce DRAWN (atom {}))
(defn engrave [score breaks]
  (let [mei (.writeMei SC score #js {:breaks (clj->js breaks)}) k mei]
    (or (get @DRAWN k)
        (let [_ (.setOptions VRV #js {:breaks (if (seq breaks) "encoded" "none") :header "none" :footer "none" :adjustPageHeight true :adjustPageWidth true :pageWidth 2600 :scale 40 :svgViewBox true :svgRemoveXlink true
                                      :pageMarginTop 40 :pageMarginBottom 40 :pageMarginLeft 40 :pageMarginRight 40})
              _ (.loadData VRV mei) svg (.renderToSVG VRV 1)]
          (when (> (count @DRAWN) 60) (reset! DRAWN {}))
          (swap! DRAWN assoc k svg) svg))))
(defn score-html [id score breaks least] (str "<div class='scroll'><div class='score' data-score='" id "' style='--least:" least "px'>" (engrave score breaks) "</div></div>"))
(defn el-in [box id] (.querySelector box (str "[id='" id "']")))
(defn button [act label & [more]] (str "<button data-act='" act "' " more ">" (esc label) "</button>"))
(defn hear-bar [n] (str "<div class='bar'>" (if (= n (:playing @S)) (button "stop" (tr "stop")) (button "hear" (tr "hear")))
                        (when-not (= "weights" (make-of n)) (if (= n (:line (:take @S))) (button "stop" (tr "stop")) (button "play" (tr "play")))) "</div>"
                        "<p class='say' aria-live='polite'>" (esc (cond (= n (:line (:take @S))) (tr "listening") (get-in @S [:told n]) (get-in @S [:told n :words @lang]) :else "")) "</p>"))

(defn ladder-html [n]
  (let [r (recipe n) v (value n) k (:level v) lv (aget (.-levels r) k) {:keys [score breaks]} (made n)]
    (str "<div class='bar' role='group' aria-label='" (tr "level") "'>"
         (str/join (map-indexed (fn [i l] (str "<button data-act='set' data-path='" (esc (js/JSON.stringify #js [n "level"])) "' data-v='" i "' aria-pressed='" (= i k) "'>" i " · " (esc (in-lang (.-title l))) "</button>")) (array-seq (.-levels r)))) "</div>"
         "<p>" (esc (in-lang (.-why lv))) "</p>" (score-html n score breaks (if (< k 3) 640 760)) (hear-bar n)
         (when (< k 3) (let [[a b] (array-seq (.-bars r))] (str "<h3>" (tr "kept") "</h3>" (score-html (str n "/page") (piece-bars a b) [30] 760)))))))
(defn done-set [] (set (keep (fn [w] (let [e (.-event w)] (when (and (= "rubric/judged" (.-event e)) (= "@leap" (.-of e))) [(.-leap e) (.-key e)]))) (array-seq (.-walk (book))))))
(defn leap-html [n]
  (let [r (recipe n) v (value n) [lo hi] (array-seq (.-leap (.-vary r))) done (done-set) {:keys [score]} (made n)]
    (str (score-html n score [] 640) (hear-bar n)
         "<div class='bar'>" (button "original" (tr "original")) "</div>"
         "<p class='soft small'>" (tr "found") " " (str/join ", " (for [f (array-seq (.find W PIECE r))] (str (tr "bar") " " (.-bar f) " (" (tr (if (zero? (.-part f)) "cello" "piano")) ")"))) ".</p>"
         "<p class='small'>" (tr "grid") "</p><div style='overflow-x:auto'><table><tr><th></th>" (str/join (for [k (range 12)] (str "<th scope='col'>" (key-name k) "</th>"))) "</tr>"
         (str/join (for [l (range lo (inc hi)) :let [nm (nth (INTERVALS l) (if (= @lang "es") 1 0))]]
                     (str "<tr><th scope='row'>" nm "</th>"
                          (str/join (for [k (range 12)] (str "<td><button data-act='cell' data-leap='" l "' data-key='" k "' aria-label='" nm ", " (key-name k) "' aria-pressed='" (and (= l (:leap v)) (= k (:key v)))
                                                              "' class='" (when (and (= l 5) (= k 0)) "home ") (when (done [l k]) "done") "'>" (when (done [l k]) "✓") "</button></td>"))) "</tr>"))) "</table></div>")))
(defn phrase-html [n]
  (let [r (recipe n) v (value n) {:keys [score]} (made n) b (.-beside r) shown (:images @S)]
    (str "<label><b>" (tr "image") "</b><textarea id='image' rows='2' data-image='" n "'></textarea></label>"
         (score-html n score [] 640) (hear-bar n) "<h3>" (tr "readings") "</h3><div class='readings'>"
         (str/join (for [x (array-seq (.-readings r)) :let [s (js->clj (.-set x) :keywordize-keys true)]]
                     (str "<button data-act='reading' data-id='" (.-id x) "' aria-pressed='" (= s (select-keys v [:lean :leap :grow])) "'><b>" (esc (in-lang (.-title x))) "</b><span>" (esc (in-lang (.-why x))) "</span>"
                          (when shown (str "<span><i>" (esc (in-lang (.-image x))) "</i></span>")) "</button>"))) "</div>"
         (when-not shown (str "<div class='bar'>" (button "images" (tr "images")) "</div>"))
         "<h3>" (tr "beside") ": " (esc (.-title b)) "</h3><p>" (esc (in-lang (.-why b))) "</p>" (score-html (str n "/beside") (.scoreOf W b) [] 420)
         "<div class='bar'>" (if (= "beside" (:playing @S)) (button "stop" (tr "stop")) (button "beside" (tr "hear"))) "</div>")))

;; ── after drawing: what is left out, what each note weighs ──
(defn dress! []
  (doseq [box ($$ "[data-score='@ladder/page']")]
    (let [kept (set (mapcat (fn [s] (mapcat (fn [b] (mapcat #(some-> (.-src %) array-seq) (array-seq b))) (array-seq (.-bars s)))) (array-seq (.-staves (:score (made "@ladder"))))))]
      (doseq [s (array-seq (.-staves (piece-bars 26 34))) b (array-seq (.-bars s)) e (array-seq b)]
        (when-let [el (el-in box (.-id e))] (.toggle (.-classList el) "out" (not (contains? kept (.-id e))))))))
  (doseq [box ($$ "[data-score='@phrase']")]
    (let [svg (.querySelector box "svg.definition-scale, svg svg, svg") w (value "@phrase") inner (or (.querySelector box ".page-margin") svg)]
      (some-> (.querySelector box ".weights") .remove)
      (let [g (js/document.createElementNS "http://www.w3.org/2000/svg" "g") bot (let [bb (.getBBox inner)] (+ (.-y bb) (.-height bb)))
            root (.closest inner "svg") vb (some-> (.getAttribute root "viewBox") (str/split #"\s+"))]
        (.setAttribute g "class" "weights")
        (doseq [x (array-seq (.sounding SC (:score (made "@phrase"))))]
          (when-let [el (el-in box (.-id x))]
            (let [bb (.getBBox (or (.querySelector el ".notehead") el)) h (* 700 (weight-of x)) r (js/document.createElementNS "http://www.w3.org/2000/svg" "rect")]
              (doseq [[k v] {"x" (.-x bb) "y" (- (+ bot 800) h) "width" (.-width bb) "height" h "rx" 30}] (.setAttribute r k v))
              (.appendChild g r))))
        (.appendChild inner g)
        ;; (room for them under the staff)
        (when-not (.-__room box)
          (set! (.-__room box) true)
          (let [outer (.querySelector box "svg") ob (some-> (.getAttribute outer "viewBox") (str/split #"\s+")) k 900
                add! (fn [s v dy] (when v (.setAttribute s "viewBox" (str (v 0) " " (v 1) " " (v 2) " " (+ (js/parseFloat (v 3)) dy)))))]
            (if (= outer root) (add! outer (vec vb) k)
              (let [scale (/ (js/parseFloat (nth ob 2)) (js/parseFloat (nth vb 2)))] (add! root (vec vb) k) (add! outer (vec ob) (* k scale))))))))))

;; ── the page drawn ──
(defonce OFFERS (doto (js/document.createElement "div") (aset "id" "offers")))
(defn offers [] (array-seq (.offers (book) (now))))
(defn title-of [id] (in-lang (.-title (page-of id))))
(defn hole-html [h]
  (let [path (.-path h) v (.valueAt N (.texts (work)) h)]
    (if (number? v) (str "<span class='live' role='slider' tabindex='0' aria-valuenow='" v "' aria-label='" (esc (last path)) "' data-path='" (esc (js/JSON.stringify path)) "'>" (esc (.-text (.locate L (.texts (work)) path))) "</span>") (esc (str v)))))
(defn paragraph [p] (str "<p>" (str/join (map #(if (string? %) (esc %) (hole-html %)) (array-seq (.pieces L p)))) "</p>"))
(defn player-html []
  (let [v (value "@player") set-b (fn [k val label] (str "<button data-act='set' data-path='[\"@player\",\"" k "\"]' data-v='" (esc (pr-str val)) "' aria-pressed='" (= val ((keyword k) v)) "'>" (esc label) "</button>"))]
    (str "<span>" (tr "i-play") "</span>" (set-b "instrument" "cello" (tr "cello")) (set-b "instrument" "piano" (tr "piano"))
         "<label><input type='checkbox' id='with'" (when (:with v) " checked") "> " (tr "with") "</label>"
         "<label>" (tr "heard-by") " <select id='input'>" (str/join (for [k ["keys" "midi" "mic"]] (str "<option value='" k "'" (when (= k (:input @S)) " selected") ">" (tr k) "</option>"))) "</select></label>"
         (when (= "mic" (:input @S)) (str (when (:with v) (str "<span class='small'>" (tr "phones") "</span>")) (when (= "piano" (:instrument v)) (str "<span class='small'>" (tr "one-line") "</span>")))))))
(defn render! []
  (let [os (offers) here (.-page (book)) read (set (array-seq (.-pages (book)))) order (filter read (array-seq (js/Object.keys (.-states (nb)))))
        f js/document.activeElement again (when (and f (.closest f "[data-act], .live"))
                                             (str (when-let [p (.closest f ".page")] (str "#" (.-id p) " "))
                                                  (if (.matches f ".live") (str ".live[data-path='" (.-path (.-dataset f)) "']")
                                                    (str/join (for [k ["act" "path" "v" "leap" "key" "id"] :let [x (.getAttribute f (str "data-" k))] :when x] (str "[data-" k "='" x "']"))))))]
    (set! (.-textContent ($ "title")) (in-lang (.-title (nb)))) (set! (.-textContent ($ "about")) (in-lang (.-about (nb))))
    (set! (.-lang js/document.documentElement) @lang)
    (set! (.-textContent ($ "lang")) (tr "other")) (set! (.-textContent ($ "again")) (tr "restart"))
    (set! (.-textContent ($ "recipes-title")) (tr "recipes")) (set! (.-textContent ($ "recipes-say")) (tr "recipes-say"))
    (html! ($ "map") (str/join (for [id (array-seq (js/Object.keys (.-states (nb))))]
                                 (str "<button data-go='" id "' class='" (cond (= id here) "here" (some #(= id (.-to %)) os) "offered" (read id) "read" :else "") "'" (when (= id here) " aria-current='page'") ">" (esc (title-of id)) "</button>"))))
    (html! ($ "player") (player-html))
    (when-not (= order (:order @S))
      (swap! S assoc :order order)
      (.remove OFFERS)
      (html! ($ "pages") (str/join (for [id order] (str "<section class='page' id='p-" id "' data-page='" id "'><h2></h2><div class='text'></div><div class='body'></div></section>")))))
    (doseq [s ($$ ".page") :let [id (.-page (.-dataset s)) n (line-of id)]]
      (set! (.-textContent (.querySelector s "h2")) (title-of id))
      (html! (.querySelector s ".text") (str/join (map paragraph (array-seq (.paragraphs N (page-of id) @lang)))))
      (html! (.querySelector s ".body") (case (make-of n) "levels" (ladder-html n) "sequence" (leap-html n) "weights" (phrase-html n)))
      (when-let [t (.querySelector s "#image")] (let [v (:image (value n))] (when-not (= v (.-value t)) (set! (.-value t) v)))))
    (dress!)
    (when-let [s ($ (str "p-" here))] (when-not (= s (.-parentNode OFFERS)) (.appendChild s OFFERS)))
    (html! OFFERS (str (when (and (:take @S) (= "keys" (:input @S))) (str "<div class='keys'>" (.keyboard X (clj->js (:keys (:take @S))) #js {:oct (:oct (:take @S)) :down (:down @S)}) "</div>"))
                       (str/join (map-indexed (fn [i o] (str "<button class='offer' data-offer='" i "'><b>" (when (= here (.-to o)) (str (tr "again") " ")) (esc (title-of (.-to o)))
                                                             (when-let [x (.-set o)] (str " · " (.-was x) " → " (.-value x))) "</b><span>" (esc (in-lang (.-why o))) "</span></button>")) os))))
    (when (and again (not (.-isConnected f))) (some-> (js/document.querySelector again) (.focus #js {:preventScroll true})))))

;; ── kept in this browser ──
(def STORE "kairotic.workshop.op5-2")
(defn keep! [] (try (.setItem js/localStorage STORE (js/JSON.stringify (.texts (work)))) (catch :default _ nil)))

;; ── what happens ──
(defn happened! [ev on] (.event (book) (clj->js ev) on (now)) (render!))
(defn silence! [] (swap! S assoc :take nil) (.stop SOUND) (doseq [e ($$ ".score .on")] (.remove (.-classList e) "on")))
(defn show-page! [] (some-> ($ (str "p-" (.-page (book)))) (.scrollIntoView #js {:behavior (if (.-matches (js/matchMedia "(prefers-reduced-motion: reduce)")) "auto" "smooth")})))
(defn arrived! [] (keep!) (render!) (show-page!))
(defn take-offer! [i] (when-let [o (nth (offers) i nil)] (silence!) (swap! S assoc :told {}) (.go (book) (.-state o) (.-tr o) (now)) (arrived!)))
(defn jump! [id] (silence!) (.jump (book) id (now)) (arrived!))
;; (what the recipes as they are now allow: a level that is there, a leap they make)
(defn allowed [[n k] tok]
  (let [[lo hi] (case [n k] ["@leap" "leap"] (array-seq (.-leap (.-vary (recipe n)))) ["@ladder" "level"] [0 (dec (.-length (.-levels (recipe n))))] nil)]
    (if lo (str (max lo (min hi (js/parseInt tok 10)))) tok)))
(defn change! [path v gesture]
  (let [tok (allowed path (if (and (string? v) (re-matches #"-?\d+(\.\d+)?" v)) (.within N (nb) (clj->js path) v) v))]
    (when (.set (work) (clj->js path) tok #js {:t (now) :gesture gesture}) (swap! S update :told dissoc (first path)) (keep!) (render!) true)))
(defn light!
  "A note lit while it sounds, in the scores of a line."
  [box-id x tempo]
  (doseq [b ($$ (str "[data-score='" box-id "']")) id (cons (.-id x) (when (str/ends-with? box-id "/page") (some-> (.-src x) array-seq)))]
    (when-let [e (el-in b id)] (.add (.-classList e) "on") (js/setTimeout (fn [] (.remove (.-classList e) "on")) (* 950 (.-dur x) (/ 60 tempo))))))
(defn sounding! [k notes tempo boxes on-over]
  (silence!) (swap! S assoc :playing k)
  (.play SOUND (clj->js notes) tempo
         #js {:onNote (fn [x] (doseq [b boxes] (light! b x tempo)))
              :onOver (fn [whole] (swap! S assoc :playing nil) (when whole (on-over)) (render!))})
  (render!))
(defn hear! [n on] (sounding! n (notes-of (made n)) (:tempo (value n)) [n (str n "/page")] (fn [] (happened! {:event "sound/end" :of n} on))))

;; ── the player heard ──
(def FIRST (atom 1))
(defn told-words [j first-bar]
  (let [bars (fn [xs] (str/join ", " (map #(+ first-bar -1 %) xs))) st (array-seq (.-barsStopped j)) ms (array-seq (.-barsMissed j))]
    {"en" (str (.-heard j) " of " (.-of j) " notes sounded" (when (pos? (.-wrong j)) (str ", and " (.-wrong j) " that are not there")) ". "
               (if (seq st) (str "You stopped in bar " (bars st) ". ") "You did not stop. ") (when (seq ms) (str "Notes were missing in bar " (bars ms) ".")))
     "es" (str "Han sonado " (.-heard j) " de " (.-of j) " notas" (when (pos? (.-wrong j)) (str ", y " (.-wrong j) " que no están")) ". "
               (if (seq st) (str "Te has parado en el compás " (bars st) ". ") "No te has parado. ") (when (seq ms) (str "Faltan notas en el compás " (bars ms) ".")))}))
(defn take! [n on]
  (let [{:keys [score parts] :as m} (made n) who (instrument) names (map-indexed (fn [i p] (if (= p who) (str p i) nil)) parts) tempo (:tempo (value n))
        ex (.exerciseOf W (subs n 1) (recipe n) #js {:work "op5-2-allegro" :tempo tempo :play (clj->js (remove nil? names))})
        evs (.expected W ex score (clj->js (vec names))) midis (map #(.-midi %) (array-seq evs)) others (if (:with (value "@player")) (remove #(= who (.-who %)) (notes-of m)) [])]
    (silence!) (swap! S update :told dissoc n)
    (swap! S assoc :take {:line n :on on :ex ex :evs evs :tempo tempo :first (.-first score) :played [] :open false :keys midis :oct (* 12 (js/Math.floor (/ (apply min midis) 12)))})
    (let [end (reduce max 1 (map #(+ (.-beat %) (.-dur %)) (array-seq evs)))]
      (.play SOUND (clj->js (concat others [#js {:on 0 :dur end :midi 60 :weight 0 :mute true}])) tempo
             #js {:count 3 :onNote (fn [x] (when-not (.-mute x) (light! n x tempo)))}))
    (js/setTimeout (fn [] (swap! S update :take #(when % (assoc % :open true)))) (- (* 3 (/ 60000 tempo)) 300))
    (render!)))
(defn judge! []
  (when-let [{:keys [line on ex evs tempo played first]} (:take @S)]
    (when (.over X evs (clj->js played) tempo (now))
      (let [j (.told X ex evs (clj->js played) tempo 3) v (value line)]
        (silence!)
        (swap! S assoc-in [:told line] {:words (told-words j first)})
        (happened! (merge (js->clj j) {:of line} (select-keys v [:level :leap :key]) (when (= "sequence" (make-of line)) {:home (= [5 0] [(:leap v) (:key v)])})) on)))))
(defn heard! [midi]
  (when (:open (:take @S))
    (swap! S update-in [:take :played] conj {:t (now) :midi midi :dur 0.3})
    (swap! S assoc :down midi)
    (js/setTimeout (fn [] (when (= midi (:down @S)) (swap! S assoc :down nil) (when (:take @S) (render!)))) 180)
    (judge!) (when (:take @S) (render!))))
(defonce TICK (js/setInterval (fn [] (when (seq (:played (:take @S))) (judge!))) 250))
(defn press! [m] (.note SOUND #js {:midi m :dur 0.4 :weight 0.5 :bowed (= "cello" (instrument))}) (heard! m))
(defn say! [s] (set! (.-textContent ($ "status")) s))
(defn midi-on! []
  (if-not (.-requestMIDIAccess js/navigator) (say! (if (= @lang "es") "Este navegador no tiene Web MIDI." "This browser has no Web MIDI."))
    (-> (.requestMIDIAccess js/navigator)
        (.then (fn [acc] (doseq [i (array-seq (js/Array.from (.values (.-inputs acc))))]
                           (set! (.-onmidimessage i) (fn [e] (let [d (.-data e)] (when (and (= 0x90 (bit-and (aget d 0) 0xf0)) (pos? (aget d 2)) (= "midi" (:input @S))) (heard! (aget d 1)))))))
                 (say! (str (.-size (.-inputs acc)) " MIDI"))))
        (.catch (fn [e] (say! (str "MIDI: " (.-message e))))))))
(defn input! [k] (swap! S assoc :input k) (.deaf SOUND) (say! "")
  (case k "midi" (midi-on!) "mic" (-> (.listen SOUND heard!) (.catch (fn [e] (say! (.-message e))))) nil) (render!))

;; ── the recipes read again as they are written ──
(defn recipes! [text]
  (try (let [r ((.-readEdn K) text) ps (array-seq (.problems W r PIECE))]
         (if (seq ps) (set! (.-textContent ($ "recipes-wrong")) (str (str/join "\n" (map #(str "✗ " %) ps)) "\n" (tr "wrong")))
           (do (set! (.-textContent ($ "recipes-wrong")) "") (reset! ROLES (.roles W PIECE (.-phrase r))) (swap! S assoc :recipes r)
               (when (book)
                 (doseq [[n k] [["@ladder" "level"] ["@leap" "leap"]] :let [v (str ((keyword k) (value n))) a (allowed [n k] v)]] (when-not (= a v) (.set (work) #js [n k] a #js {:t (now)})))
                 (keep!) (render!)) true)))
       (catch :default e (set! (.-textContent ($ "recipes-wrong")) (str "✗ " (.-message e) "\n" (tr "wrong"))) false)))
(defn start! [fresh]
  (silence!)
  (let [authored (.readWork N (.-work K)) w (.openWork N authored) x ((.-readEdn K) (.-notebook K)) ps (array-seq (.problems N x authored))]
    (when (seq ps) (throw (js/Error. (str/join "; " ps))))
    (when-not fresh
      (try (let [kept (js/JSON.parse (or (.getItem js/localStorage STORE) "{}"))]
             (doseq [n (array-seq (js/Object.keys kept))] (when (aget (.-lines w) n) ((.-readEdn K) (aget kept n)) (.write w n (aget kept n) #js {:t 0}))))
           (catch :default _ nil)))
    (swap! S merge {:work w :nb x :book (.openNotebook N x w) :told {} :order nil :images false :input "keys"})
    (set! (.-value ($ "recipes-text")) (.-recipes K))
    (when-not (recipes! (.-recipes K)) (throw (js/Error. (.-textContent ($ "recipes-wrong")))))
    (keep!) (render!)))

;; ── gestures ──
(defonce DRAG (atom nil)) (defonce GESTURE (atom 0))
(defn page-at [el] (some-> (.closest el "[data-page]") .-dataset .-page))
(defn changed! [path on] (happened! {:event "value/changed" :of (first path)} on))
(.addEventListener js/document "pointerdown"
  (fn [e] (when-let [el (.closest (.-target e) ".live")]
            (.preventDefault e) (.focus el #js {:preventScroll true}) (swap! GESTURE inc)
            (reset! DRAG {:path (js->clj (js/JSON.parse (.-path (.-dataset el)))) :text (.-textContent el) :x (.-clientX e) :g @GESTURE :on (page-at el)}))))
(.addEventListener js/window "pointermove"
  (fn [e] (when-let [{:keys [path text x g]} @DRAG]
            (when (change! path (.nudge L text (js/Math.round (/ (- (.-clientX e) x) 10)) #js {:fine (.-shiftKey e)}) g) (swap! DRAG assoc :moved true)))))
(doseq [k ["pointerup" "pointercancel"]] (.addEventListener js/window k (fn [] (when-let [d @DRAG] (reset! DRAG nil) (when (:moved d) (changed! (:path d) (:on d)))))))
(.addEventListener js/document "click"
  (fn [e]
    (when-let [b (.closest (.-target e) "button, .key")]
      (let [d (.-dataset b) on (page-at b) n (when on (line-of on)) g (swap! GESTURE inc)]
        (cond
          (.-go d) (jump! (.-go d))
          (.-offer d) (take-offer! (js/parseInt (.-offer d) 10))
          (.-midi d) (press! (js/parseInt (.-midi d) 10))
          (= "lang" (.-id b)) (do (swap! lang #(if (= % "es") "en" "es")) (try (.setItem js/localStorage "kairotic.lang" @lang) (catch :default _ nil)) (render!))
          (= "again" (.-id b)) (start! true)
          :else
          (case (.-act d)
            "hear" (hear! n on) "stop" (do (silence!) (render!)) "play" (take! n on)
            "set" (let [path (js->clj (js/JSON.parse (.-path d)))] (when-not (= "@player" (first path)) (silence!)) (when (= "@player" (first path)) (silence!)) (when (and (change! path (.-v d) g) on) (changed! path on)))
            "cell" (do (silence!) (let [a (change! [n "leap"] (.-leap d) g) b2 (change! [n "key"] (.-key d) g)] (when (or a b2) (changed! [n] on))))
            "original" (sounding! "original" (notes-of (original 28 34)) (:tempo (value "@phrase")) [] (fn []))
            "beside" (sounding! "beside" (map (fn [x] (js/Object.assign #js {} x #js {:bowed true :weight (if (<= (.-dur x) 0.5) 0.45 0.7)})) (array-seq (.sounding SC (.scoreOf W (.-beside (recipe "@phrase")))))) 200 ["@phrase/beside"] (fn []))
            "images" (do (swap! S assoc :images true) (render!))
            "reading" (let [x (some #(when (= (.-id %) (.-id d)) %) (array-seq (.-readings (recipe n))))]
                        (doseq [k ["lean" "leap" "grow"]] (change! [n k] (.toFixed (aget (.-set x) k) 1) g))
                        (.event (book) #js {:event "value/changed" :of n} on (now)) (hear! n on))
            nil))))))
(.addEventListener js/document "change"
  (fn [e] (let [t (.-target e)] (case (.-id t) "input" (input! (.-value t)) "with" (do (silence!) (change! ["@player" "with"] (str (.-checked t)) nil)) nil))))
(.addEventListener js/document "input"
  (fn [e] (let [t (.-target e)] (case (.-id t)
                                  "recipes-text" (recipes! (.-value t))
                                  "image" (do (.set (work) #js [(.-image (.-dataset t)) "image"] (js/JSON.stringify (.-value t)) #js {:t (now) :gesture "image"}) (keep!)) nil))))
(.addEventListener js/document "keydown"
  (fn [e]
    (let [t (.-target e) live (.closest t ".live") up ({"ArrowUp" 1 "ArrowRight" 1 "ArrowDown" -1 "ArrowLeft" -1} (.-key e)) l (aget (.-LETTERS X) (str/lower-case (.-key e)))]
      (cond (and live up) (let [path (js->clj (js/JSON.parse (.-path (.-dataset live)))) on (page-at live)]
                            (.preventDefault e) (when (change! path (.nudge L (.-textContent live) up #js {:fine (.-shiftKey e)}) (swap! GESTURE inc)) (changed! path on)))
            (or (.-repeat e) (.-altKey e) (.-metaKey e) (.-ctrlKey e) (.matches t "textarea, select") (nil? (:take @S)) (not= "keys" (:input @S))) nil
            (#{"z" "x"} (.-key e)) (do (swap! S update-in [:take :oct] #(max 24 (min 96 (+ % (if (= "x" (.-key e)) 12 -12))))) (render!))
            (some? l) (press! (+ (:oct (:take @S)) l))))))

(start! false)
(say! "")
(set! (.-kairoticWorkshopPage js/window)
      #js {:clock (fn [t] (reset! CLOCK t)) :now now :heard heard! :value (fn [n] (clj->js (value n))) :book book :judge judge!
           :take (fn [] (when-let [t (:take @S)] #js {:open (:open t) :evs (:evs t) :played (count (:played t))}))
           :open (fn [] (swap! S update :take assoc :open true)) :offers (fn [] (clj->js (map #(.-to %) (offers)))) :weight (fn [id] (weight-of #js {:id id}))})
