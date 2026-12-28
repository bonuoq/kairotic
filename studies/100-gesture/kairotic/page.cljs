;; SPDX-License-Identifier: MPL-2.0
(ns gesture-page
  "Study 100 · gesture: the page. Three things over the kernels: the signs taught by the player's takes, the piece
   performed with the electronics listening, and their data edited."
  (:require [clojure.string :as str]))

(def K (.-kairoticGesture js/window))
(def L (.-L K)) (def G (.-G K)) (def T (.-T K)) (def D (.-D K)) (def H (.-H K)) (def V (.-V K))
(def SOUND (.-sound K))
(declare S stop! quiet! bars!)
(defn $ [id] (js/document.getElementById id))
(defn esc [s] (-> (str s) (str/replace "&" "&amp;") (str/replace "<" "&lt;") (str/replace ">" "&gt;") (str/replace "\"" "&quot;") (str/replace "'" "&#39;")))
(defn html! [id s] (set! (.-innerHTML ($ id)) s))
(defn text! [id s] (set! (.-textContent ($ id)) s))
(defn status! [s] (text! "status" s))
(defn ks [o] (array-seq (js/Object.keys o)))
(defn sr [] (or (:sr @S) (.-rate SOUND)))

;; :texts the EDN being edited, :data what it reads as; :takes and :performances (JS arrays); :mode :idle :teach :perform;
;; :perf the performance; :frames :grains (JS arrays) what is drawn; :teach {:sign :left [signs] :ear :gestures :rec}
(def S (atom {:texts (js->clj (.-files K)) :data {} :tab "piece" :takes #js [] :performances #js [] :mode :idle :quiet -50
              :frames #js [] :grains #js [] :rows [] :level -80 :says nil}))
(defn data [n] (get-in @S [:data n]))
(defn sign-ids [] (filter #(not= 0 (.-takes (aget (data "signs") %))) (ks (data "signs"))))
(defn own-takes "The player's, not the stand-in's." [id] (filter #(and (= id (.-sign %)) (not (.-standin %))) (array-seq (:takes @S))))
(defn takes-of [id] (filter #(= id (.-sign %)) (array-seq (:takes @S))))

;; ── drawing: a sign, a role, the piece ──
(defn strokes [id] (str/join (for [d (array-seq (or (some-> (aget (data "signs") id) .-draw) #js []))]
                               (str "<path class='stroke" (when (.-fill d) " fill") "' stroke-width='" (if (.-fill d) 0 (or (.-w d) 0.2)) "' d='" (esc (.-d d)) "'/>"))))
(defn sign-svg [id] (str "<svg viewBox='-4 -2.4 8 4.8' aria-hidden='true'>" (strokes id) "</svg>"))
(defn role-shape
  "A role as two lines over 0 … 100 × 0 … 50: the player, thin, above; the electronics, a mass that is thick where it is loud."
  [role plays]
  (let [r (aget (data "roles") role) you "<path class='el' d='M8 14C30 8 45 20 60 12'/>"
        mass (fn [x0 x1 a b y0 y1] (str "<path class='mass' d='M" x0 " " (- y0 a) "L" x1 " " (- y1 b) "L" x1 " " (+ y1 b) "L" x0 " " (+ y0 a) "Z'/>"))]
    (case (some-> r .-starts)
      "with" (let [a (+ 1 (* 7 (aget (.-loud r) 1))) b (+ 1 (* 7 (aget (.-loud r) 0))) down (> (aget (.-height r) 0) (aget (.-height r) 1))]
               (str you (mass 8 60 a b (if down 42 32) (if down 28 34))))
      "after" (str "<path class='el' d='M4 14C16 8 26 20 36 12'/>" (mass 50 92 (+ 1 (* 7 (aget (.-loud r) 1))) 1 34 32))
      "alone" (if plays
                (let [n 24 at (fn [k x] (.curve (.-X K) (aget plays k) x)) pts (for [i (range (inc n))] (/ i n))
                      y (fn [x] (- 44 (* 40 (/ (- (at "height" x) 30) 66)))) px (fn [x] (+ 4 (* 92 x)))
                      side (fn [s xs] (map (fn [x] (str (.toFixed (px x) 1) " " (.toFixed (+ (y x) (* s 6 (at "loud" x))) 1))) xs))]
                  (str "<path class='mass' d='M" (str/join "L" (concat (side -1 pts) (side 1 (reverse pts)))) "Z'/>"))
                (str (mass 4 40 1 7 36 24) (mass 40 92 7 1 24 36) "<path class='el' d='M30 14C50 8 60 12 84 16'/>"))
      "never" (str you "<path class='el' d='M30 34H40' stroke-opacity='.6'/>") "")))
(defn wrap [s n] (reduce (fn [ls w] (let [l (peek ls)] (if (and l (< (+ (count l) (count w)) n)) (conj (pop ls) (str l " " w)) (conj ls w)))) [] (str/split (str s) #" ")))
(defn moments [] (ks (.-states (data "piece"))))
(defn state-of [n] (aget (.-states (data "piece")) n))
(defn sent [n] (some (fn [a] (when (and (= "send" (aget a 0)) (= "@electronics" (aget a 1))) (aget a 3))) (array-seq (or (.-enter (state-of n)) #js []))))
(defn score! []
  (let [ms (vec (remove #(.-final (state-of %)) (moments))) w 200 now (some-> (:perf @S) .-moment)]
    (.setAttribute ($ "score") "viewBox" (str "0 0 " (* w (count ms)) " 250"))
    (html! "score"
      (str/join
        (map-indexed
          (fn [i n]
            (let [st (state-of n) ask (array-seq (or (.-ask st) #js [])) k (count ask) e (sent n) x (* w i)]
              (str "<g class='moment" (when (= n now) " now") "' data-state='" (esc n) "' transform='translate(" x " 0)' role='button' tabindex='0' aria-label='" (esc (or (.-title st) n)) "'>"
                   "<rect width='" w "' height='250'/>" (when (pos? i) "<path class='sep' d='M0 8V242'/>")
                   "<text class='title' x='12' y='20'>" (esc (or (.-title st) n)) "</text>"
                   (str/join (map-indexed (fn [j s] (let [z (if (> k 2) 11 13) step (/ (- w 16) (max 1 k))]
                                                     (str "<g transform='translate(" (+ 8 (* step (+ j 0.5))) " 66) scale(" (min z (/ step 7.6)) ")'>" (strokes s) "</g>"))) ask))
                   (str/join (map-indexed (fn [j l] (str "<text x='12' y='" (+ 118 (* 16 j)) "'>" (esc l) "</text>")) (take 4 (wrap (some-> (.-show st) .-player) 27))))
                   "<svg x='12' y='178' width='100' height='50' viewBox='0 0 100 50'>" (role-shape (some-> e .-role) (some-> e .-plays)) "</svg>"
                   "<text class='small' x='116' y='208'>" (esc (if (.-choose st) "it chooses" (some-> e .-role))) "</text>"
                   "<text class='small' x='12' y='243'>" (esc (let [o (aget (or (.-on st) #js []) 0) s (or (some-> o .-why) "")] (if (> (count s) 32) (str (subs s 0 31) "…") s))) "</text>"
                   "<title>" (esc (or (some-> (.-on st) (aget 0) .-why) "")) "</title></g>")))
          ms)))))

(defn roles! []
  (let [p (:perf @S) cur (some-> p .current) hand (some-> p .-byHand)]
    (html! "roles"
      (str (str/join (map-indexed (fn [i r] (str "<button class='role" (when (= r cur) " on") "' data-role='" (esc r) "' aria-pressed='" (= r cur) "'><svg viewBox='0 0 100 50' aria-hidden='true'>" (role-shape r nil) "</svg><span><b>" (esc r)
                                                 "</b> <kbd>" (inc i) "</kbd><br><span class='key'>" (esc (.-say (aget (data "roles") r))) "</span></span></button>"))
                                  (ks (data "roles"))))
           "<button data-role='' " (when-not hand "disabled") ">Back to the piece <kbd>0</kbd></button>"))))

;; with ?nothing-kept in its address (the tests) the page neither reads nor writes the takes this browser keeps
(def KEEPS (not (str/includes? (.-search js/location) "nothing-kept")))

;; ── the signs and their takes ──
(defn check! []
  (let [r (.check G (data "signs") (:takes @S))]
    (swap! S assoc :check (into {} (map (fn [x] [(.-i x) x]) (array-seq (.-rows r)))))
    (text! "counted" (if (pos? (.-of r)) (str (.-right r) " of " (.-of r) " takes are named right by the others") "No takes yet"))))
(defn signs! []
  (let [now (get-in @S [:teach :sign]) near (:near @S) rows (:check @S) takes (:takes @S)]
    (html! "signs"
      (str/join
        (for [id (ks (data "signs")) :let [s (aget (data "signs") id)]]
          (str "<div class='sign" (when (= id now) " now") "' data-sign='" (esc id) "'><h3>" (esc (.-name s)) (sign-svg id) "</h3><p>" (esc (.-say s)) "</p><p class='margin'>Free: " (esc (.-margin s)) "</p>"
               (when (not= 0 (.-takes s))
                 (str "<div class='takes'>"
                      (str/join (keep-indexed (fn [i t] (when (= id (.-sign t))
                                                          (let [r (get rows i) bad (and r (not= (.-as r) id))]
                                                            (str "<button class='take" (when bad " wrong") "' data-take='" i "' title='" (esc (if r (str (when (.-standin t) "The stand-in's. ") (when bad (str "taken for " (.-as r) ". ")) (.-why r)) "a take")) "'><svg viewBox='0 0 46 28'><path d='" (.thumb D (.-gesture t) 46 28) "'/></svg></button>"))))
                                              (array-seq takes)))
                      "</div><div class='bar' style='margin:0'><button data-teach='" (esc id) "' " (when-not (.-mic SOUND) "disabled") ">Record</button><button data-hear='" (esc id) "'>Stand-in plays it</button></div>"
                      "<div class='near-box'><div class='near' style='width:" (if-let [d (get near id)] (* 100 (js/Math.exp (- (/ d 2)))) 0) "%'></div></div>"))
               "</div>"))))
    (let [n (.-length takes)] (set! (.-disabled ($ "save")) (and (zero? n) (zero? (.-length (:performances @S))))) (set! (.-disabled ($ "undo")) (zero? n)))
    (set! (.-disabled ($ "teach")) (not (.-mic SOUND)))
    (set! (.-disabled ($ "play")) (or (= :perform (:mode @S)) (zero? (.-length takes))))))
(defn persist! [] (when KEEPS (-> (.save T (:takes @S) (:performances @S)) (.catch (fn [e] (status! (str "The takes could not be kept in this browser (" (.-message e) "). Download them before you leave.")))))))
(defn takes! [xs] (swap! S assoc :takes (clj->js xs)) (check!) (signs!) (persist!))

(def ways ["as you like" "soft" "loud" "low" "high" "as different as you can"])
(defn prompt! []
  (let [{:keys [sign left]} (:teach @S) p ($ "prompt")]
    (set! (.-hidden p) (nil? sign))
    (when sign
      (let [s (aget (data "signs") sign) n (count (own-takes sign)) of (.-takes s)]
        (html! "prompt" (str (sign-svg sign) "<div><b>" (esc (.-name s)) ": " (esc (nth ways (mod n (count ways)))) "</b><span>" (esc (.-say s)) ". Take " (inc n) (when (< n of) (str " of " of))
                             (when (seq left) (str "; then, " (esc (.-name (aget (data "signs") (first left)))))) "</span></div><button id='enough'>Enough</button>"))
        (set! (.-onclick ($ "enough")) (fn [] (stop!)))))))
;; ── what is heard ──
(defn row! [e] (swap! S update :rows (fn [r] (vec (take-last 300 (conj r e))))))
(defn log! []
  (set! (.-innerHTML (.querySelector js/document "#log table"))
    (str "<tr><th>s</th><th></th><th></th><th>why</th></tr>"
         (str/join (for [e (reverse (:rows @S))]
                     (str "<tr><td>" (.toFixed (.-t e) 1) "</td><td>" (case (.-kind e) "gesture" "you" "moment" "the piece" "the electronics") "</td><td>"
                          (esc (case (.-kind e) "gesture" (or (.-sign e) "no sign") "moment" (.-to e) "lets-be" "lets it be" "voice-mute" "nothing to play" (.-role e))) "</td><td>" (esc (or (.-why e) "")) "</td></tr>"))))))
(defn says! []
  (let [p (:perf @S) st (when p (state-of (.-moment p)))]
    (html! "says" (if st (str (esc (some-> (.-show st) .-player)) "<span class='why'>" (esc (or (:says @S) "")) "</span>") ""))))
(defn near! [e] (swap! S assoc :near (into {} (map (fn [x] [(.-sign x) (.-d x)]) (array-seq (.-near e))))) (bars!))
(defn bars! [] (doseq [el (array-seq (js/document.querySelectorAll "#signs .sign"))]
                 (when-let [b (.querySelector el ".near")] (set! (.. b -style -width) (str (if-let [d (get (:near @S) (.. el -dataset -sign))] (* 100 (js/Math.exp (- (/ d 2)))) 0) "%")))))
(defn event! [e]
  (case (.-kind e)
    "seems" (do (near! e) (swap! S assoc :says (str "It sounds like " (or (some->> (.-sign e) (aget (data "signs")) .-name) "none of your signs"))) (says!))
    "gesture" (do (near! e) (row! e) (swap! S assoc :says (str (or (some->> (.-sign e) (aget (data "signs")) .-name) "No sign") ". " (.-why e))) (says!) (log!))
    "moment" (do (row! e) (swap! S assoc :says (.-why e)) (score!) (roles!) (says!) (log!))
    "role" (do (row! e) (roles!) (log!))
    ("voice" "lets-be" "voice-mute") (do (row! e) (log!))
    nil))
(defn drawn! []
  (let [fs (:frames @S) n (.-length fs)]
    (when (pos? n)
      (let [t (.-t (aget fs (dec n))) r (.trace D #js {:frames fs :grains (:grains @S) :quiet (:quiet @S) :t t :span 20 :w 1200 :h 150})]
        (html! "trace" (str "<path class='mid' d='M0 150H1200'/><text x='6' y='16'>you</text><text x='6' y='168'>the electronics</text><path class='player' d='" (.-player r) "'/><g class='grains'>" (.-grains r) "</g>"))
        (set! (.-value ($ "level")) (.-db (aget fs (dec n))))))))
(defn add! [xs ys] (.apply (.-push xs) xs ys))
(defn trim! [k] (let [xs (k @S) n (.-length xs)] (when (> n 4000) (.splice xs 0 (- n 2500)))))
(defn heard!
  "Samples that have just sounded, from the microphone, the stand-in or a test."
  [x]
  (case (:mode @S)
    :perform (let [p (:perf @S) r (.push p x)]
               (add! (:frames @S) (.-frames r))
               (doseq [g (array-seq (.-grains r))] (.push (:grains @S) g) (when-not (:silent @S) (.grain SOUND g (.-recording p))))
               (doseq [e (array-seq (.-events r))] (event! e)))
    (let [t (:ears @S) r (.push t x)]
      (add! (:frames @S) (.-frames r))
      (when-let [q (.-room r)] (when-not (:quiet-set @S) (quiet! q)) (when (.-mic SOUND) (status! "Listening. It knows how quiet the room is")))
      (when (= :teach (:mode @S))
        (doseq [g (array-seq (.-gestures r))]
          (let [{:keys [sign left]} (:teach @S) k (.take T sign g (.-recording t) (sr) (:quiet @S))]
            (when k
              (takes! (conj (vec (remove (fn [x] (and (.-standin x) (= sign (.-sign x)))) (array-seq (:takes @S)))) k)) ; the stand-in's give way
              (when (and (seq left) (>= (count (takes-of sign)) (.-takes (aget (data "signs") sign))))
                (swap! S assoc :teach {:sign (first left) :left (rest left)}))
              (prompt!) (signs!)))))))
  (trim! :frames) (trim! :grains)
  (swap! S assoc :dirty true))
(defn frame! [] (when (:dirty @S) (swap! S assoc :dirty false) (drawn!)) (js/requestAnimationFrame frame!))

(defn quiet! [q]
  (swap! S assoc :quiet q)
  (set! (.-value ($ "quiet")) q) (text! "quiet-says" (str q " dB")) (.setAttribute ($ "level") "low" q)
  (when-let [e (:ears @S)] (.quiet e q)))
(defn fresh-ears! []
  (swap! S assoc :ears (.ears T (sr) (:quiet @S)) :frames #js [] :grains #js [])
  (.hear SOUND heard!))

;; ── orders ──
(defn stop! []
  (when (= :perform (:mode @S)) (set! (.-disabled ($ "keep")) false))
  (swap! S assoc :mode :idle :teach nil :says nil) (.hush SOUND) (fresh-ears!)
  (set! (.-disabled ($ "stop")) true) (set! (.-disabled ($ "next")) true)
  (prompt!) (signs!))
(defn teach! [sign left]
  (stop!) (swap! S assoc :mode :teach :teach {:sign sign :left left}) (set! (.-disabled ($ "stop")) false) (prompt!) (signs!))
(defn perform! []
  (stop!)
  (let [p (.performance L #js {:piece (data "piece") :signs (data "signs") :roles (data "roles") :takes (:takes @S) :sr (sr) :quiet (:quiet @S) :seed 1})]
    (swap! S assoc :mode :perform :perf p :rows [] :frames #js [] :grains #js []))
  (.hear SOUND heard!)
  (doseq [id ["stop" "next"]] (set! (.-disabled ($ id)) false)) (set! (.-disabled ($ "keep")) true) (text! "kept" "")
  (score!) (roles!) (signs!) (says!) (log!))
(defn next! [] (when (= :perform (:mode @S)) (.go (:perf @S))))
(defn role! [r] (when-let [p (:perf @S)] (.role p (when (seq r) r)) (roles!)))
(defn mic! []
  (if (.-mic SOUND)
    (do (.deaf SOUND) (text! "mic" "Turn on the microphone") (stop!))
    (-> (.listen SOUND)
        (.then (fn [] (text! "mic" "Turn off the microphone") (swap! S dissoc :quiet-set) (stop!) (status! "Listening. Leave a second of silence so that it knows the room")))
        (.catch (fn [e] (status! (str "No microphone: " (.-message e))))))))
(defn standin! [id]
  (-> (.on SOUND) (.then (fn [] (when-not (:ears @S) (fresh-ears!)) (.play SOUND (.gestureOf H id (sr) js/Math.random))))))
(defn standin-teach! []
  (status! "The stand-in is teaching…")
  (js/setTimeout
    (fn []
      (let [R (.rng K 21) rate (sr)
            made (doall (for [id (sign-ids) i (range (.-takes (aget (data "signs") id)))
                              :let [x (.gestureOf H id rate R #js {:loud (/ (+ i 0.5) 6)}) more (js/Float32Array. (+ (.-length x) (js/Math.round (* 0.3 rate))))]]
                          (do (.set more x (js/Math.round (* 0.28 rate)))
                              (.take T id #js {:t 0.28 :end (/ (.-length x) rate)} more rate -50))))]
        (takes! (concat (remove #(.-standin %) (array-seq (:takes @S))) (map (fn [k] (set! (.-standin k) true) k) (filter some? made))))
        (status! "Taught by the stand-in. When you record a sign, your takes replace its takes of it")))
    20))
(defn download! []
  (let [a (js/document.createElement "a") u (js/URL.createObjectURL (js/Blob. #js [(.write T (:takes @S) (:performances @S))] #js {:type "application/json"}))]
    (set! (.-href a) u) (set! (.-download a) "gesture-takes.json") (.click a) (js/setTimeout #(js/URL.revokeObjectURL u) 10000)))
(defn keep! []
  (let [p (:perf @S)] (.push (:performances @S) (.kept T (.record p) (.-recording p) (sr) (:quiet @S)))
    (persist!) (set! (.-disabled ($ "keep")) true) (signs!) (text! "kept" (str (.-length (:performances @S)) " kept: they go in the same file as the takes"))))

;; ── the data ──
(defn read! []
  (try
    (let [d (into {} (for [[n t] (:texts @S)] [n ((.-readEdn K) t)])) ps (array-seq (.problems L (get d "piece") (get d "signs") (get d "roles")))]
      (text! "problems" (str/join "\n" (map #(str "✗ " %) ps)))
      (when (empty? ps)
        ;; (the performance holds the roles it was given: their values change in place, and are heard at once)
        (let [old (data "roles") new (get d "roles")]
          (if old (do (doseq [k (ks old)] (js-delete old k)) (js/Object.assign old new) (swap! S assoc :data (assoc d "roles" old))) (swap! S assoc :data d)))
        (text! "title" (or (.-title (data "piece")) "The piece"))
        (check!) (score!) (roles!) (signs!)))
    (catch :default e (text! "problems" (str "✗ " (.-message e))))))
(defn tab! [n]
  (swap! S assoc :tab n) (set! (.-value ($ "edit")) (get-in @S [:texts n]))
  (html! "tabs" (str/join (for [t ["piece" "roles" "signs"]] (str "<button data-tab='" t "' class='" (when (= t n) "on") "'>" t "</button>")))))
(defn edited! [] (swap! S assoc-in [:texts (:tab @S)] (.-value ($ "edit"))) (read!))
(defonce DRAG (atom nil))
(defn drag! [n fine] (let [{:keys [src path text]} @DRAG] (set! (.-value ($ "edit")) (.setAt V src path (.nudge V text n #js {:fine fine}))) (edited!)))
(.addEventListener ($ "edit") "pointerdown"
  (fn [e] (when (.-altKey e)
            (let [x (.-clientX e)] (js/requestAnimationFrame (fn [] (let [t ($ "edit") src (.-value t) at (.numberAt V src (.-selectionStart t))]
                                                                      (when at (reset! DRAG {:x x :src src :path (.-path at) :text (.-text at)})))))))))
(.addEventListener js/window "pointermove" (fn [e] (when-let [d @DRAG] (drag! (js/Math.round (/ (- (.-clientX e) (:x d)) 8)) (.-shiftKey e)))))
(.addEventListener js/window "pointerup" (fn [_] (reset! DRAG nil)))

;; ── gestures of the page ──
(defn on! [id f] (.addEventListener ($ id) "click" f))
(defn attr [e sel k] (when-let [b (.closest (.-target e) sel)] (aget (.-dataset b) k)))
(on! "mic" mic!) (on! "play" (fn [] (-> (.on SOUND) (.then perform!)))) (on! "stop" (fn [] (stop!) (score!) (roles!))) (on! "next" next!)
(on! "teach" (fn [] (let [need (filter #(< (count (own-takes %)) (.-takes (aget (data "signs") %))) (sign-ids)) xs (if (seq need) need (sign-ids))] (teach! (first xs) (rest xs)))))
(on! "undo" (fn [] (takes! (butlast (array-seq (:takes @S)))) (prompt!)))
(on! "save" download!) (on! "standin-teach" standin-teach!) (on! "keep" keep!)
(on! "roles" (fn [e] (when-let [r (attr e "[data-role]" "role")] (role! r))))
(on! "tabs" (fn [e] (when-let [t (attr e "[data-tab]" "tab")] (tab! t))))
(on! "score" (fn [e] (when-let [n (attr e ".moment" "state")] (when (= :perform (:mode @S)) (.jump (:perf @S) n)))))
(on! "signs" (fn [e]
               (when-let [id (attr e "[data-teach]" "teach")] (teach! id nil))
               (when-let [id (attr e "[data-hear]" "hear")] (standin! id))
               (when-let [i (attr e "[data-take]" "take")]
                 (let [i (js/parseInt i 10) all (vec (array-seq (:takes @S)))]
                   (if (.-altKey e) (takes! (concat (subvec all 0 i) (subvec all (inc i))))
                     (.play SOUND (.samples T (nth all i)) false))))))
(.addEventListener ($ "quiet") "input" (fn [_] (swap! S assoc :quiet-set true) (quiet! (js/parseInt (.-value ($ "quiet")) 10))))
(.addEventListener ($ "edit") "input" edited!)
(.addEventListener ($ "open") "change"
  (fn [e] (when-let [f (aget (.. e -target -files) 0)]
            (-> (.text f) (.then (fn [t] (let [d (.parse T t)] (swap! S assoc :performances (.-performances d)) (takes! (array-seq (.-takes d))) (status! (str (.-length (.-takes d)) " takes opened")))))
                (.catch (fn [e] (status! (str "That file could not be opened: " (.-message e)))))))))
(.addEventListener js/document "keydown"
  (fn [e] (let [t (.-tagName (.-target e)) k (.-key e)]
            (when-not (or (contains? #{"TEXTAREA" "INPUT"} t) (.-metaKey e) (.-ctrlKey e))
              (cond (and (contains? #{" " "Enter"} k) (.closest (.-target e) ".moment")) (do (.preventDefault e) (.dispatchEvent (.-target e) (js/MouseEvent. "click" #js {:bubbles true})))
                    (and (= " " k) (not= "BUTTON" t)) (do (.preventDefault e) (next!))
                    (= "0" k) (role! nil)
                    (re-matches #"[1-9]" k) (when-let [r (nth (ks (data "roles")) (dec (js/parseInt k 10)) nil)] (role! r)))))))

(tab! "piece") (read!) (fresh-ears!) (js/requestAnimationFrame frame!)
(set! (.-kairoticGesturePage js/window)
      #js {:heard heard! :perform perform! :stop stop! :teach teach! :standinTeach standin-teach! :next next! :role role! :draw drawn!
           :state (fn [] (clj->js {:mode (name (:mode @S)) :takes (:takes @S) :grains (:grains @S) :perf (:perf @S) :teach (:teach @S) :performances (:performances @S)}))
           :test (fn [rate] (swap! S assoc :silent true :sr rate) (fresh-ears!)) :takes takes!
           :nudge (fn [tab path n] (tab! tab) (let [src (.-value ($ "edit")) sp (.spanAt V src path)] (reset! DRAG {:src src :path path :text (.-text sp)}) (drag! n false) (reset! DRAG nil)))})
(-> (if KEEPS (.load T) (js/Promise.resolve #js {:takes #js [] :performances #js []}))
    (.then (fn [d] (swap! S assoc :performances (.-performances d)) (when (pos? (.-length (.-takes d))) (takes! (array-seq (.-takes d))))))
    (.catch (fn [_] nil))
    (.then (fn [] (when (= "Loading…" (.-textContent ($ "status"))) (status! (if (zero? (.-length (:takes @S))) "Teach it your signs first, or let the stand-in do it" ""))) (set! (.-kairoticReady js/window) true))))
