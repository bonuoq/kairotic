;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 98 · notebook: the window on a patch. The page (patch.html) holds the app in a frame, embedded, and
;; evaluates this file inside it, in its `user` namespace, where the REPL is. Everything is done with what the REPL has
;; (new-line, go-line, presentation, preview!, keep!, play, send!): the app is not changed, and what a page does to the
;; patch is a point of its history as any gesture is. The page calls window.kairoticWindow; it reads no more than this.

(defonce nb-author (atom {}))   ; line → its patch as the author left it
(defonce nb-mine (atom {}))     ; line → the reader's, kept while the author's is heard
(defonce nb-seen (atom {}))     ; line → its patch when the page last asked

(defn nb-id [nm] (or (line-by-ref (subs nm 1)) (fail (str "no line " nm))))
(defn nb-name [lid] (str "@" (line-name lid)))
(defn nb-patch
  "The patch of a line as it stands, on screen or not (with what is being dragged, on screen), without the components
   it carries."
  [lid]
  (update (if (= lid (active-line)) (work-patch) (line-front-patch lid)) :boxes without-definitions))
(defn nb-kept [lid] (update (line-front-patch lid) :boxes without-definitions))
(defn nb-on
  "Does f with line lid on screen, and puts back the one that was: nothing is painted in between."
  [lid f]
  (let [was (active-line)]
    (when-not (= was lid) (need-switch lid))
    (try (f) (finally (when-not (= was (active-line)) (need-switch was))))))

(defn nb-open!
  "The work: [[\"@name\" code] …], each line made by its code as one event, the lines used by others first. Promise: an
   official package comes into the line that asked for it while that line is on screen, so the next one waits for it."
  [lines]
  (js/Promise.
   (fn [done no]
     (letfn [(made [ls t0]
               (if (and (some coming? (vals (:boxes (current)))) (< (- (js/Date.now) t0) 20000))
                 (js/setTimeout (fn [] (made ls t0)) 40)
                 (go (rest ls))))
             (go [ls]
               (try
                 (if-let [[nm code] (first ls)]
                   (do (if (= nm "@main") (need-switch main-line) (new-line (subs nm 1)))
                       (as-one-event! (fn [] (eval-str (str "(do " code ")"))))
                       (made ls (js/Date.now)))
                   (do (doseq [[nm] lines :let [p (nb-kept (nb-id nm))]]
                         (swap! nb-author assoc nm p) (swap! nb-seen assoc nm p))
                       ;; (the trees of the line on screen, sent now that every box is there to take them)
                       (refill-data!)
                       (done true)))
                 (catch :default e (no e))))]
       (go lines)))))

(defn nb-texts "{\"@name\" {box text}}: what a page's holes read. A box with a name (box :melody …) goes by it." []
  (into {} (for [nm (keys @nb-author)] [nm (into {} (for [[id b] (:boxes (nb-patch (nb-id nm)))] [(name (or (:name b) id)) (:text b)]))])))

(defn nb-box "The id of a box of the line on screen, from its id or its name; nil if there is none." [x]
  (let [id (rid (keyword x))] (when (get-in (current) [:boxes id]) id)))

(defonce nb-shows (atom nil))   ; the boxes the page shows of the line on screen, when it names them

(defn nb-places "Where they go: one under another, each at the size it is drawn at now." []
  (let [bs (:boxes (current))]
    (loop [ids (keep nb-box @nb-shows) y 0 out {}]
      (if-let [id (first ids)] (recur (rest ids) (+ y (second (box-dims id (get bs id))) 20) (assoc out id [0 y])) (not-empty out)))))

(defn nb-place! "A box drawn bigger since (a score whose voices have come): the ones under it go down." []
  (when (map? @pres-mode) (let [at (nb-places)] (when (and at (not= at @pres-mode)) (presentation at)))))

(defn nb-show!
  "Puts a line on screen: the boxes the page names, one under another, or else its presented ones if it has any, or
   all of it (whole?)."
  [nm whole? ids]
  (need-switch (nb-id nm))
  (reset! nb-shows (vec ids))
  (presentation (cond whole? false (nb-places) (nb-places) :else (boolean (some :present (vals (:boxes (current)))))))
  (boolean @pres-mode))

(defn nb-write!
  "The text of a box of a line. Not kept, it is seen and heard while it is dragged (a ghost, on the line on screen);
   kept, it is one point of the line's history."
  [nm id text keep?]
  (let [lid (nb-id nm)]
    (if keep?
      (nb-on lid (fn [] (let [id (nb-box id)] (discard! id) (when-not (= text (:text (get-in (current) [:boxes id]))) (text! id text)))))
      (when (= lid (active-line)) (preview! {:texts {(nb-box id) text}})))))

(defn nb-turn!
  "Writes patch p on a line, as one event (the components it carries stay): everything that uses the line follows it."
  [nm p]
  (nb-on (nb-id nm) (fn [] (let [p (update p :boxes (fn [bs] (into bs (filter (fn [[_ b]] (definition? b)) (:boxes (current))))))
                                 evs (code-events (current) p)]
                             (cond (nil? evs) (dispatch! [:load p]) (seq evs) (dispatch-all! evs)))))
  (swap! nb-seen assoc nm (nb-kept (nb-id nm))))
(defn nb-author! [nm] (swap! nb-mine assoc nm (nb-kept (nb-id nm))) (nb-turn! nm (get @nb-author nm)))
(defn nb-mine! [nm] (when-let [p (get @nb-mine nm)] (nb-turn! nm p) (swap! nb-mine dissoc nm)))

(defn nb-changed!
  "The lines whose patch has changed since this was last asked (what the page itself put back does not count). A line
   changed by hand is the reader's again."
  []
  (vec (for [nm (keys @nb-author) :let [p (nb-kept (nb-id nm))] :when (not= p (get @nb-seen nm))]
         (do (swap! nb-seen assoc nm p) (swap! nb-mine dissoc nm) nm))))

(defonce nb-struck (atom nil))   ; the box of @main that was struck and sounds: {:id :speed}

(defn nb-fed "The boxes of the line on screen that a box is wired to." [id] (let [id (nb-box id)] (for [[from _ to] (:lines (current)) :when (= from id)] to)))

(defn nb-hush!
  "Silence: what the struck box started is told to stop. The patch goes on running, for stopping it would undo what the
   reader has chosen in its boxes (a row pressed is the box's state, and ■ starts them anew)."
  []
  (when-let [{:keys [id speed]} @nb-struck]
    (reset! nb-struck nil)
    (when (eng/running?)
      (nb-on main-line (fn [] (doseq [to (nb-fed id)] (send! to :stop) (when speed (send! to [:speed 1])))))))
  :ok)

(defn nb-hear!
  "Strikes a box of @main, from the start, and what sounded before is silent. The first time the patch is started, and the
   box struck once its trees have arrived (they are asked for: started from another line than main, the app does not send
   them by itself). speed: that of the mt play it strikes (1, as written)."
  [id speed]
  (nb-hush!)
  (let [was (eng/running?) mine {:id id :speed speed}]
    (when-not was (play) (when-not (= main-line (active-line)) (refill-data!)))
    (reset! nb-struck mine)
    (js/setTimeout (fn [] (when (and (eng/running?) (identical? mine @nb-struck))
                            (nb-on main-line (fn []
                                               (when speed (doseq [to (nb-fed id)] (send! to [:speed speed])))
                                               (send! (nb-box id) :bang)))))
                   (if was 0 250))))

(defn nb-voices
  "The notes of each voice of the tree a line shows: {\"dux\" [{:onset :dur (in beats) :midi} …] …}, or nil while no box
   of it has shown one. The line must be on screen."
  []
  (when-let [tree (some (fn [id] (let [x (last-shown id)] (when (and (vector? x) (map? (second x))) (:tree (second x))))) (keys (:boxes (current))))]
    (let [k (/ (mt/tempo-of tree) 60)]
      (into {} (for [v (if (= :voice (mt/tag tree)) [tree] (filter #(= :voice (mt/tag %)) (mt/kids tree)))]
                 [(or (:name (mt/attrs v)) "voice")
                  (vec (for [e (mt/events v) :when (and (= :note (:kind e)) (:pitch e))]
                         {:onset (* k (:t e)) :dur (* k (:dur e)) :midi (:pitch e)}))])))))

(set! (.-kairoticWindow js/window)
      #js {:open (fn [json] (nb-open! (js->clj (js/JSON.parse json))))   ; (as text: an array of the other frame is not one here)
           :texts (fn [] (clj->js (nb-texts)))
           :show nb-show! :place nb-place!
           :write nb-write!
           :author nb-author! :mine nb-mine!
           :changed (fn [] (clj->js (nb-changed!)))
           :voices (fn [] (clj->js (nb-voices)))
           :hear nb-hear! :stop nb-hush!
           ;; where it is now: the line on screen (the reader follows names in the patch too), whether it sounds, and
           ;; how each line stands: "author" (as it came), "reader", or "held" (the author's, the reader's kept)
           :state (fn [] (clj->js {:on (nb-name (active-line)) :playing (boolean (and @nb-struck (eng/running?))) :presented (boolean @pres-mode)
                                   :lines (into {} (for [nm (keys @nb-author)]
                                                     [nm (cond (get @nb-mine nm) "held" (= (nb-kept (nb-id nm)) (get @nb-author nm)) "author" :else "reader")]))}))})
