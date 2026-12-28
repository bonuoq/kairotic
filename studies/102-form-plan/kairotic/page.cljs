;; SPDX-License-Identifier: MPL-2.0
(ns form-plan-page
  "Study 102 · the plan of a form: the page. The form drawn and edited (its data is the text; a gesture writes in it), and
   its two realizations, performed and on a timeline, made again at each change."
  (:require [clojure.string :as str]))

(def K (.-kairoticPlan js/window))
(def F (.-F K)) (def R (.-R K)) (def E (.-E K)) (def D (.-D K)) (def H (.-H K)) (def V (.-V K)) (def SOUND (.-sound K))
(declare render! edit!)
(defn $ [id] (js/document.getElementById id))
(defn esc [s] (-> (str s) (str/replace "&" "&amp;") (str/replace "<" "&lt;") (str/replace ">" "&gt;") (str/replace "\"" "&quot;")))
(defn html! [id s] (set! (.-innerHTML ($ id)) s))
(defn text! [id s] (set! (.-textContent ($ id)) s))
(defn on! [id ev f] (.addEventListener ($ id) ev f))
(defn attr [e sel k] (when-let [b (.closest (.-target e) sel)] (aget (.-dataset b) k)))
(defn ks [o] (array-seq (js/Object.keys (or o #js {}))))
(defn r2 [x] (if (number? x) (/ (js/Math.round (* 100 x)) 100) x))

;; :texts {"form" "live"} the two files edited, :tab which is shown; :P the form made ready (the last that had no problem),
;; :real its realization; :sel the section chosen; :L the performance, :t its time, :clock {:t0 :from} while it plays;
;; :way the way laid on the timeline; :undo [the texts of the form before]; :manual (tests): time only by hand
(defonce S (atom {:texts {} :tab "form" :P nil :real nil :sel nil :L nil :t 0 :clock nil :way nil :undo [] :manual false}))
(defn P [] (:P @S))
(defn L [] (:L @S))
(defn value [id k] (.value (P) id k))
(def HEAR {:h (.hearing H) :tap (.tapped H 0.5)})

;; ── the drawing ──
(def KINDS {"returns" "returns" "contrasts" "contrasts" "grows-from" "grows from"})
(defn worked? [v] (and (some? (.-v v)) (not (#{"written" "change"} (.-by v)))))
(defn section-svg [s]
  (let [id (.-id s) x (.-x s) y (.-y s) w (.-w s) h (.-h s) base (.-BASE D) mid (+ x (/ w 2))
        t (value id "tension") d (value id "density")
        n (if (number? (.-v d)) (js/Math.round (+ 1 (/ (* (.-v d) w) 6))) 0)]
    (str "<g class='sec" (when (worked? t) " worked") (when (worked? d) " worked-density") (when (= id (some-> (L) .-now)) " now") "' data-id=\"" (esc id) "\" tabindex='0' role='button' aria-label=\"section " (esc id) "\">"
         "<rect class='body' x='" x "' y='" y "' width='" w "' height='" h "' rx='4'/>"
         "<path class='strokes' d='" (str/join (for [i (range n)] (str "M" (+ x (/ (* w (+ i 0.5)) n)) " " (+ y 14) "V" (- base 6)))) "'/>"
         (when (= id (:sel @S)) (str "<rect class='focus' x='" (- x 4) "' y='" (- y 4) "' width='" (+ w 8) "' height='" (+ h 8) "' rx='7'/>"))
         "<text class='name' x='" mid "' y='" (+ base 24) "' text-anchor='middle'>" (esc id) "</text>"
         "<text class='soft' x='" mid "' y='" (+ base 43) "' text-anchor='middle'>" (esc (or (.-v (value id "key")) "")) "</text>"
         "<rect class='grip' data-grip=\"" (esc id) "\" x='" x "' y='" (- y 10) "' width='" w "' height='22'/></g>")))
(defn view! []
  (let [d (.layout D (P) (max 640 (- (.-clientWidth ($ "view")) 2))) h (.-height d) base (.-base d)
        holder (into {} (map (juxt #(+ (.-x %) (/ (.-w %) 2)) #(.-id %)) (array-seq (.-holders d))))]
    (html! "view"
      (str "<svg width='" (.-width d) "' height='" h "' viewBox='0 0 " (.-width d) " " h "'>"
           (str/join (for [g (array-seq (.-grounds d))]
                       (str "<rect class='ground' x='" (.-x g) "' y='" (- (.-TOP D) 14) "' width='" (.-w g) "' height='" (+ (.-HEIGHT D) 64) "' rx='14'/>")))
           (str/join (for [g (array-seq (.-grounds d)) :let [m (+ (.-x g) (/ (.-w g) 2)) id (get holder m)]]
                       (str "<text class='soft' x='" m "' y='" (+ base 70) "' text-anchor='middle'>" (when id (str (esc id) ": ")) "in any order</text>")))
           (str/join (for [j (array-seq (.-joins d))] (str "<line class='join' x1='" (.-x1 j) "' x2='" (.-x2 j) "' y1='" base "' y2='" base "'/>")))
           (str/join (map section-svg (array-seq (.-sections d))))
           (str/join (for [a (array-seq (.-arcs d))]
                       (str "<path class='arc' d='" (.-d a) "'/><circle class='soft' cx='" (.-x2 a) "' cy='" (.-y2 a) "' r='3'/>")))
           (str/join (for [a (array-seq (.-arcs d))]
                       (str "<text class='on-line' x='" (.-x a) "' y='" (+ 5 (.-y a)) "' text-anchor='middle'>" (KINDS (.-kind a)) "</text>")))
           "</svg>"))))

;; ── the orders, and the section chosen ──
(defn option [v label now] (str "<option value=\"" (esc v) "\"" (when (= (str v) (str now)) " selected") ">" (esc label) "</option>"))
(defn nodes [] (letfn [(go [n] (when (not= "leaf" (.-type n)) (cons n (mapcat go (array-seq (.-kids n))))))] (vec (go (.-tree (P))))))
(defn node-name [n] (or (.-id n) (str/join " " (map #(if (= "leaf" (.-type %)) (.-id %) (str "(" (node-name %) ")")) (array-seq (.-kids n))))))
(def ENDS [["" "ends when all have come"] ["after 3" "ends after 3 sections"] ["after 5" "ends after 5 sections"]
           ["repeat 2" "ends when one comes a 2nd time"] ["repeat 3" "ends when one comes a 3rd time"]])
(defn select-with "A select whose value may be one it does not list." [attrs options now]
  (str "<select " attrs ">" (str/join (map (fn [[v l]] (option v l now)) (if (some #(= (first %) now) options) options (conj options [now now])))) "</select>"))
(defn orders! []
  (html! "orders"
    (str/join (map-indexed (fn [i n] (let [open (= "open" (.-type n)) e (.-end n)]
                                       (str "<button data-order='" i "' aria-pressed='" open "'>" (esc (node-name n)) ": " (if open "any order" "in this order") "</button>"
                                            (when open (select-with (str "data-end='" i "' aria-label='When it ends'") ENDS (if e (str (first (ks e)) " " (aget e (first (ks e)))) ""))))))
                           (nodes)))))
(defn field [cls label id control value why]
  (str "<div class='f" cls "'><label for='" id "'>" label "</label>" control (when value (str "<b>" value "</b>")) (when why (str "<span class='why'>" why "</span>")) "</div>"))
(defn seek-field [id k]
  (let [v (value id k) x (.-v v) own (some-> (.section (P) id) .-seeks (aget k))]
    (if (or (number? x) (contains? #{"tension" "density"} k))
      (field (when (worked? v) " worked") (str/capitalize k) (str "s-" k)
             (str "<input type='range' id='s-" k "' data-seek='" k "' min='0' max='1' step='0.05' value='" (if (number? x) x 0.5) "'>") (if (number? x) (r2 x) "–")
             (str (esc (.-why v)) (when (and (some? own) (.relation (P) id)) (str " <button data-free='" k "'>Work it out again</button>"))
                  (when (.-weak v) (str "<br><span class='warn'>⚠ :" (esc (.-of v)) " is near the middle: its opposite hardly contrasts</span>"))))
      (field (when (worked? v) " worked") (str/capitalize k) (str "s-" k)
             (select-with (str "id='s-" k "' data-word='" k "'")
                          (into [["" "not decided"]] (map (fn [x] [x (str/replace x #"^:" "")])
                                                          (if (= k "electronics") [":listen" ":accompany" ":answer" ":contradict" ":lead"] ["C" "cm" "D" "dm" "Eb" "E" "em" "F" "fm" "G" "gm" "A" "am" "Bb" "bm"])))
                          (or x "")) nil (esc (.-why v))))))
(defn section! []
  (let [id (:sel @S) p (P) s (.section p id) r (.relation p id) l (.lengthOf p id) order (.orderOf p id) open (= "open" (some-> order .-type))
        others (filter #(not= % id) (array-seq (.-sections p)))
        depends (fn dep [x] (or (= x id) (when-let [q (.relation p x)] (dep (.-of q)))))
        times (when (.-times s) (str/join " " (array-seq (.-times s))))
        refused (set (map #(subs % 1) (some-> s .-not .-set array-seq)))]
    (html! "section"
      (str "<h2>Section " (esc id) "</h2>"
           (field "" "Relation" "s-rel" (str "<select id='s-rel'>" (option "" "none: it begins from itself" (if r "x" ""))
                                             (str/join (for [o others :when (not (depends o)) [k label] KINDS] (option (str k " " o) (str label " " o) (if r (str (.-kind r) " " (.-of r)) "")))) "</select>") nil nil)
           (str/join (map #(seek-field id %) (distinct (concat ["tension" "density"] (array-seq (.-kinds p)) ["key" "electronics"]))))
           (field "" "Weight" "s-len" (str "<input type='range' id='s-len' min='0.25' max='4' step='0.25' value='" (.-k l) "'>") (str "×" (.-k l)) (if (.-of l) (str "that of :" (esc (.-of l))) "beside the others"))
           (field "" "Comes" "s-times" (select-with "id='s-times'" [["" "as its order says"] ["0 1" "once at most"] ["1 3" "one to three times"] ["0 3" "up to three times"]] (or times "")) nil nil)
           (when open
             (str (field "" "After it" "s-near" (select-with "id='s-near'" [["" "any"] ["0.2" "one of a like tension (0.2)"] ["0.3" "one of a like tension (0.3)"] ["0.5" "one of a like tension (0.5)"]]
                                                             (str (or (some-> s .-near .-tension) ""))) nil
                         (str "never: " (str/join " " (for [o (map #(.-id %) (filter #(= "leaf" (.-type %)) (array-seq (.-kids order))))]
                                                        (str "<button data-not=\"" (esc o) "\" aria-pressed='" (contains? refused o) "'>" (esc o) "</button>")))))
                  (field "" "Final" "s-final" (str "<span class='why'><input type='checkbox' id='s-final'" (when (.-final s) " checked") "> the open order ends with it</span>") nil nil)))
           "<div class='bar' style='margin:12px 0 0'><button id='remove'" (when (< (.-length (.-ids p)) 2) " disabled") ">Take " (esc id) " away</button></div>"))))

;; ── performed ──
(defn sync-sound! []
  (when (and (.-checked ($ "sound")) (.-playing SOUND))
    (let [ls (.. (L) -perf lines) sent (some-> (aget ls "@drone") .-sent (aget "1"))]
      (.sync SOUND ls (if (number? sent) sent js/undefined)))))
(defn moved! [f] (let [n (.. (L) -visits -length)] (f) (when (not= n (.. (L) -visits -length)) (.reset (:h HEAR)) (view!) (when-let [x (.-now (L))] (swap! S assoc :sel x) (section!) (view!))))
  (sync-sound!))
(defn ways-says [n] (cond (nil? n) "more ways to the end than can be counted here" (= 1 n) "one way to the end" :else (str (.toLocaleString n "en") " ways to the end")))
(defn live! []
  (let [l (L) now (.-now l) cs (array-seq (.choices l)) no (filter #(not (.-ok %)) cs) yes (filter #(.-ok %) cs) path (array-seq (.-path l)) t (:t @S)
        opens (when now (array-seq (.. l -perf (open t))))
        offered (fn [id] (some #(and (= id (.-id %)) (.-offered %)) opens))]
    (text! "clock" (str (.toFixed t 1) " s"))
    (text! "play" (if (:clock @S) "■ Stop" "▶ Play"))
    (text! "now" (cond (.-ended l) "It is over" now now (:clock @S) "Choose where to begin" :else "Not begun"))
    (set! (.-className ($ "now")) (if now "on" ""))
    (html! "says" (let [sh (.. l -perf shows)] (str/join (for [k (ks sh)] (str "<div>" (when (not= k "all") (str (esc k) ": ")) (esc (aget sh k)) "</div>")))))
    (text! "left" (cond (.-ended l) (str "Played: " (str/join " " path))
                        (and (seq path) (empty? yes) (not (.canEnd l))) (str "⚠ No section can come now. " (str/join "; " (map #(str (.-id %) ": " (.-why %)) no)))
                        :else (str (when (seq path) (str (str/join " " path) " · ")) (ways-says (.count (P) (.-path l))))))
    (html! "next" (str (str/join (for [c yes :let [auto (some #(and (= (.-id c) (.-id %)) (not= "hand" (.-by %)) (.-words %)) opens)]]
                                   (str "<button data-go=\"" (esc (.-id c)) "\"" (when (offered (.-id c)) " aria-pressed='true'") ">" (esc (.-id c)) (when auto (str " <span class='why'>" (esc (str/replace auto #"^:\S+ · " "")) "</span>")) "</button>")))
                       (when (.canEnd l) "<button data-go='end'>End here</button>")
                       (str/join (for [c no] (str "<button class='no' data-go=\"" (esc (.-id c)) "\" title=\"" (esc (.-why c)) "\">⚠ " (esc (.-id c)) " <span class='why'>" (esc (.-why c)) "</span></button>")))))
    (html! "log" (str "<table><tr><th>s</th><th>section</th><th>why</th></tr>"
                      (let [moves (vec (filter #(#{"go" "max" "event" "jump"} (.-kind %)) (array-seq (.. l -perf -log))))]
                        (str/join (reverse (map-indexed (fn [i v] (str "<tr><td>" (.toFixed (.-t v) 1) "</td><td>" (esc (.-id v)) "</td><td>"
                                                                       (if (.-against v) (str "<span class='warn'>⚠ by hand, against the plan: " (esc (.-against v)) "</span>")
                                                                         (let [m (nth moves i nil)] (esc (cond (zero? i) "it begins" (= "go" (some-> m .-kind)) "by hand" :else (or (some-> m .-why) "")))))
                                                                       "</td></tr>")) (array-seq (.-visits l)))))) "</table>"))))
(defn at! [t]
  (swap! S assoc :t t)
  (let [level (if (some? (.-level SOUND)) (.-level SOUND) (.level (:tap HEAR) t)) evs (.step (:h HEAR) level t)]
    (moved! (fn [] (when (pos? (.-length evs)) (.step (L) evs t)) (.at (L) t))))
  (live!))
(defn attack! [] (let [t (:t @S)] (.tap (:tap HEAR) t) (.step (:h HEAR) 1 t) (moved! #(.step (L) #js [#js {:event "onset/attack" :from "@mic"}] t)) (live!)))
(defn go! [id] (moved! #(.go (L) id (:t @S))) (live!))
(defn frame! []
  (when-let [{:keys [t0 from]} (:clock @S)]
    (at! (+ from (/ (- (js/performance.now) t0) 1000)))
    (if (.-ended (L)) (do (.off SOUND) (swap! S assoc :clock nil) (live!)) (js/requestAnimationFrame frame!))))
(defn stop! [] (swap! S assoc :clock nil) (.off SOUND) (live!))
(defn fresh! [] (let [l (.live R (P) (:real @S))] (.start l) (.reset (:h HEAR)) (swap! S assoc :L l :t 0)))
(defn play! []
  (when (.-ended (L)) (fresh!))
  (when (.-checked ($ "sound")) (.on SOUND))
  (moved! #(.begin (L) (:t @S)))
  (when-not (:manual @S)
    (swap! S assoc :clock {:t0 (js/performance.now) :from (:t @S)}) (js/requestAnimationFrame frame!))
  (live!))

;; ── on a timeline ──
(defn track! []
  (let [p (P) n (js/parseInt (.-value ($ "steps")) 10) open (not= 1 (.count p))
        way (let [w (:way @S)] (if (and w (.legal p w) (.canEnd p w)) w (.draw p)))]
    (swap! S assoc :way way)
    (text! "steps-says" n)
    (set! (.-disabled ($ "another")) (not open))
    (set! (.-className ($ "track")) (if open "ghost" ""))
    (if-not way
      (do (html! "track" "") (html! "lost" "") (text! "keys" "") (text! "track-says" "No way through the form reaches its end."))
      (let [r (.timeline R p (:real @S) way #js {:length n})]
        (html! "track" (str/join (for [s (array-seq (.-spans r))] (str "<div style='flex:" (max 0.01 (.-length s)) " 1 0' title=\"" (esc (.-id s)) " from step " (.-at s) "\">" (esc (.-id s)) "<br>" (.-at s) "</div>"))))
        (text! "track-says" (if open "One of its ways. A timeline has one order: this one is proposed." "The order is written; each section has the steps that it weighs."))
        (text! "keys" (.timelineText R (.-timeline r)))
        (html! "lost" (str/join (for [x (array-seq (.-lost r))] (str "<li><b>" (esc (.-what x)) "</b> (" (esc (str/join " " (distinct (array-seq (.-in x))))) ") is not on it: " (esc (.-why x)) "</li>"))))))))

;; ── the text is the data ──
(defn render! [] (view!) (orders!) (live!) (track!) (set! (.-disabled ($ "undo")) (empty? (:undo @S))))
(defn read! "The two texts read again: what is wrong is told, and what was right before stays."
  [replay]
  (let [say (fn [f] (try (f) (catch :default e [(.-message e)])))
        pf (say #(let [p (.make F (.read F (get-in @S [:texts "form"])))] (if (seq (.-problems p)) (vec (array-seq (.-problems p))) p)))
        ok (not (vector? pf)) p (if ok pf (P))
        rl (when p (say #(let [r ((.-readEdn K) (get-in @S [:texts "live"])) ps (.problems R p r)] (if (seq ps) (vec (array-seq ps)) r))))
        ok2 (and rl (not (vector? rl)))]
    (text! "problems" (if ok "" (str/join "\n" (map #(str "✗ " %) pf))))
    (text! "edit-problems" (if (vector? rl) (str/join "\n" (map #(str "✗ the realization: " %) rl)) ""))
    ;; (a section renamed or taken away leaves the realization with one too many: told, and the rest still works)
    (when p
      (let [real (if ok2 rl (or (:real @S) #js {})) L0 (:L @S)]
        (swap! S assoc :P p :real real)
        (when-not (some #{(:sel @S)} (array-seq (.-ids p))) (swap! S assoc :sel (first (array-seq (.-ids p)))))
        (if (and replay L0 (pos? (.. L0 -visits -length)))
          (swap! S assoc :L (.again R p real (.-visits L0) (:t @S)))
          (fresh!))
        (sync-sound!) (render!)
        (text! "status" (if ok (ways-says (.count p)) "the last form that had no problem is the one drawn"))))))
(defn heading "The comments a text begins with." [text] (or (re-find #"^(?:;[^\n]*\n)*" text) ""))
(defn undo-point! [] (swap! S update :undo (fn [u] (let [t (get-in @S [:texts "form"])] (if (= t (peek u)) u (vec (take-last 60 (conj u t))))))))
(defn edit! "A form a gesture gives, written in the text. more: the section to choose, :quiet inside a drag."
  [form & [{:keys [sel quiet]}]]
  (when form
    (when-not quiet (undo-point!))
    (let [text (str (heading (get-in @S [:texts "form"])) (.write F form))]
      (swap! S assoc-in [:texts "form"] text)
      (when (= "form" (:tab @S)) (set! (.-value ($ "edit")) text))
      (when sel (swap! S assoc :sel sel))
      (read! true)
      (when-not quiet (section!)))))
(defn tab! [t]
  (swap! S assoc :tab t)
  (html! "tabs" (str/join (for [[k l] [["form" "The plan"] ["live" "Its realization"]]] (str "<button data-tab='" k "' aria-pressed='" (= k t) "'>" l "</button>"))))
  (set! (.-value ($ "edit")) (get-in @S [:texts t])))
(defn load! [i]
  (let [f (aget (.-files K) i)]
    (.off SOUND)
    (swap! S assoc :texts {"form" (.-form f) "live" (.-live f)} :sel nil :way nil :undo [] :L nil :clock nil :P nil :real nil)
    (tab! "form") (read! false) (section!)))

;; ── gestures ──
(defn choose! [id] (swap! S assoc :sel id) (view!) (section!))
(defonce DRAG (atom nil))
(on! "view" "pointerdown"
  (fn [e] (when-let [id (attr e ".sec" "id")]
            (.preventDefault e)
            (when (attr e ".grip" "grip") (reset! DRAG {:id id :y (.-clientY e) :v (let [v (.-v (value id "tension"))] (if (number? v) v 0.5)) :last nil}))
            (choose! id))))
(.addEventListener js/window "pointermove"
  (fn [e] (when-let [{:keys [id y v last]} @DRAG]
            (when (:y @DRAG)
              (let [n (/ (js/Math.round (* 20 (max 0 (min 1 (+ v (/ (- y (.-clientY e)) (- (.-HEIGHT D) 24))))))) 20)]
                (when (not= n (or last v))
                  (when-not last (undo-point!))
                  (swap! DRAG assoc :last n)
                  (edit! (.seek E (P) id "tension" n) {:quiet true}) (section!)))))))
(on! "view" "keydown" (fn [e] (when (contains? #{"Enter" " "} (.-key e)) (when-let [id (attr e ".sec" "id")] (.preventDefault e) (.stopPropagation e) (choose! id)))))
(on! "orders" "click" (fn [e] (when-let [i (attr e "[data-order]" "order")] (edit! (.turn E (P) (nth (nodes) (js/parseInt i 10)))))))
(on! "orders" "change"
  (fn [e] (when-let [i (attr e "[data-end]" "end")]
            (let [[k n] (str/split (.-value (.-target e)) #" ")]
              (edit! (.end E (P) (nth (nodes) (js/parseInt i 10)) (if (seq k) (js-obj k (js/parseInt n 10)) js/undefined)))))))
(defonce SLIDE (atom false))
(on! "section" "input"
  (fn [e] (let [t (.-target e) id (:sel @S) v (js/parseFloat (.-value t)) k (.. t -dataset -seek)]
            (when (= "range" (.-type t))
              (when-not @SLIDE (undo-point!) (reset! SLIDE true))
              (edit! (if k (.seek E (P) id k v) (.weigh E (P) id v)) {:quiet true})
              ;; (the slider held is not drawn again: its number and its why are)
              (let [f (.closest t ".f") x (when k (value id k))]
                (.. f -classList (toggle "worked" (boolean (and x (worked? x)))))
                (set! (.-textContent (.querySelector f "b")) (if k (r2 v) (str "×" v)))
                (when x (set! (.-textContent (.querySelector f ".why")) (.-why x))))))))
(on! "section" "change"
  (fn [e] (let [t (.-target e) id (:sel @S) v (.-value t) p (P) or-none (fn [x] (if (seq v) x js/undefined))]
            (cond (= "range" (.-type t)) (do (reset! SLIDE false) (section!) (some-> ($ (.-id t)) .focus))
                  (.. t -dataset -word) (edit! (.seek E p id (.. t -dataset -word) (or-none v)))
                  :else (case (.-id t)
                          "s-rel" (let [[k o] (str/split v #" ")] (edit! (if (seq k) (.relate E p id k o) (.relate E p id nil))))
                          "s-times" (edit! (.rule E p id "times" (or-none (clj->js (mapv #(js/parseInt % 10) (str/split v #" "))))))
                          "s-near" (edit! (.rule E p id "near" (or-none #js {:tension (js/parseFloat v)})))
                          "s-final" (edit! (.rule E p id "final" (if (.-checked t) true js/undefined)))
                          nil)))))
(on! "section" "click"
  (fn [e] (let [id (:sel @S)]
            (when-let [k (attr e "[data-free]" "free")] (edit! (.seek E (P) id k js/undefined)))
            (when-let [o (attr e "[data-not]" "not")] (edit! (.forbid E (P) id o)))
            (when (= "remove" (.. e -target -id)) (edit! (.remove E (P) id))))))
(on! "add" "click" (fn [] (let [r (.add E (P))] (edit! (aget r 0) {:sel (aget r 1)}))))
(on! "undo" "click" (fn [] (let [now (get-in @S [:texts "form"]) u (vec (reverse (drop-while #(= now %) (reverse (:undo @S)))))]
                             (swap! S (fn [s] (cond-> (assoc s :undo (if (seq u) (pop u) [])) (seq u) (assoc-in [:texts "form"] (peek u)))))
                             (tab! (:tab @S)) (read! true) (section!))))
(on! "tabs" "click" (fn [e] (when-let [t (attr e "[data-tab]" "tab")] (tab! t))))
(defn typed! [] (swap! S assoc-in [:texts (:tab @S)] (.-value ($ "edit"))) (read! true) (when (P) (section!)))
(on! "edit" "focus" undo-point!)
(on! "edit" "input" typed!)
;; any number of the text, dragged with ⌥ where it is written (as in Studies 83 and 90)
(on! "edit" "pointerdown"
  (fn [e] (when (.-altKey e)
            (let [x (.-clientX e)]
              (js/requestAnimationFrame (fn [] (let [t ($ "edit") a (.numberAt V (.-value t) (.-selectionStart t))]
                                                 (when a (undo-point!) (reset! DRAG {:x x :src (.-value t) :path (.-path a) :text (.-text a)})))))))))
(defn nudge! [src path text n fine] (set! (.-value ($ "edit")) (.setAt V src path (.nudge V text n #js {:fine fine}))) (typed!))
(.addEventListener js/window "pointermove"
  (fn [e] (when-let [{:keys [x src path text]} @DRAG] (when x (nudge! src path text (js/Math.round (/ (- (.-clientX e) x) 8)) (.-shiftKey e))))))
(.addEventListener js/window "pointerup" (fn [_] (reset! DRAG nil)))

(on! "play" "click" (fn [] (if (:clock @S) (stop!) (play!))))
(on! "restart" "click" (fn [] (stop!) (fresh!) (render!)))
(on! "attack" "click" attack!)
(on! "mic" "click" (fn [] (if (some? (.-level SOUND)) (do (.deaf SOUND) (text! "mic" "Turn on the microphone"))
                            (-> (.listen SOUND attack!) (.then #(text! "mic" "Turn off the microphone")) (.catch #(text! "status" "The microphone could not be turned on"))))))
(on! "sound" "change" (fn [] (if (and (.-checked ($ "sound")) (:clock @S)) (do (.on SOUND) (sync-sound!)) (.off SOUND))))
(on! "next" "click" (fn [e] (when-let [id (attr e "[data-go]" "go")] (go! id))))
(on! "steps" "input" track!)
(on! "another" "click" (fn [] (let [was (some-> (:way @S) .join)]
                                (loop [i 0] (let [w (.draw (P))] (if (and w (= (.join w) was) (< i 20)) (recur (inc i)) (swap! S assoc :way w)))) (track!))))
(on! "played" "click" (fn [] (let [w (.-path (L))]
                               (if (and (.legal (P) w) (.canEnd (P) w)) (do (swap! S assoc :way w) (track!))
                                 (text! "track-says" "What has been played is not a whole way through the form, by its rules.")))))
(.addEventListener js/document "keydown"
  (fn [e] (when (and (= " " (.-key e)) (not (contains? #{"TEXTAREA" "INPUT" "SELECT" "BUTTON"} (.-tagName (.-target e))))) (.preventDefault e) (attack!))))
(on! "form" "change" (fn [] (load! (js/parseInt (.-value ($ "form")) 10))))

(html! "form" (str/join (map-indexed (fn [i f] (option i (or (some->> (.-form f) (re-find #":title \"([^\"]+)\"") second) (.-name f)) -1)) (array-seq (.-files K)))))
(load! 0)
(let [w (atom (.-clientWidth ($ "view")))]
  (.observe (js/ResizeObserver. (fn [] (let [n (.-clientWidth ($ "view"))] (when (not= n @w) (reset! w n) (view!))))) ($ "view")))
(set! (.-kairoticPlanPage js/window)
      #js {:manual (fn [] (swap! S assoc :manual true)) :at at! :attack attack! :go go! :nudge (fn [path n] (undo-point!) (let [src (.-value ($ "edit")) a (.spanAt V src path)] (nudge! src path (.-text a) n false)))
           :state (fn [] #js {:P (P) :L (L) :way (:way @S) :sel (:sel @S) :text (get-in @S [:texts "form"])})})
(set! (.-kairoticReady js/window) true)
