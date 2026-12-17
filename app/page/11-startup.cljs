;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · the page, part 12 of 12: startup
;; The page's ClojureScript, in the order it is evaluated (app/index.html lists the files).

(in-ns 'user)

;; ───────────────────────── startup ─────────────────────────

(render-all!)
(render-comp!)
(render-controls!)
(render-manager!)
(repl-print! "out" (str "; Kairotic " version " — " (cond (.-claude js/window) "inside claude.ai: works, rooms and Claude come from claude.ai." (backend) "on its own: works and rooms in GUN (your solo works are encrypted in this browser), Claude with your own API key (Claude tab)." :else "without a database: local works only.")))
(when-let [f (froze-last-time)]
  (safe-mode! f)
  (repl-print! "err" (esc (str "; Safe mode: the page froze last time" (when (seq (str (:work f))) (str " in «" (:work f) "»"))
                               ", while: " (:what f) ". Nothing plays and no code of the work runs here; reload to leave it."))))
(repl-print! "out" "; New here? The Help tab has the tutorials and a page for every class (select a box and press ?). The Claude tab makes patches and components from a description. The menu ☰ has Sessions, Share/Export (a link to a patch, or it in another page), the work as a file, and the keys and gestures (also the ? beside Annotate).")

;; on Pages, the address carries ?peer= while this page's relays are not the site's
(address-carries-relay!)

(let [h (.-hash js/location) m (re-matches #"#room-(.+)" (str h))]
  (when m (swap! mgr assoc :invite (second m))))

(defn start-backend! []
 (-> (js/Promise.all #js [(cuse "db") (cuse "user") (cuse "room")])
    (.then (fn [arr]
             ;; the page works in the database of version 2; the one before the reset is kept to be read (#382)
             (let [raw (aget arr 0) user (aget arr 1) room (aget arr 2)
                   db (when raw (versioned-db raw))]
               (reset! userref user)
               (reset! roomref room)
               (when room
                 (.onPeers room
                           (fn [ch]
                             (reset! lobby-peers
                                     (vec (for [p (array-seq (.-peers ch))]
                                            {:me (.-isMe p) :room (let [s (.. p -presence -room)] (when (string? s) s))}))))
                           (fn [_] nil))
                 (lobby-presence!))
               (if (nil? db)
                 (do (swap! hist assoc :mode :none :writable false) (render-manager!))
                 (-> (js/Promise.all #js [(if user (.id user) (js/Promise.resolve nil))
                                          (if user (.can user "data.write") (js/Promise.resolve nil))])
                     (.then (fn [r]
                              (let [id (aget r 0) can (aget r 1)
                                    writable (boolean (and id (not (false? can))))]
                                (swap! me assoc :id id)
                                (reset! dbref db)
                                (listen-library! db)
                                (swap! hist assoc :mode :none :writable writable)
                                (.onSnapshot (.collection db "rooms")
                                             (fn [snap] (reset! rooms (into {} (for [d (array-seq (.-docs snap)) :when (.-exists d)] (let [s (meta-of d)] [(:id s) s])))))
                                             db-failed!)
                                (when id
                                  (.onSnapshot (.collection db (str "data/users/" id))
                                               (fn [snap] (reset! solo-works (into {} (for [d (array-seq (.-docs snap)) :when (.-exists d)] (let [s (meta-of d)] [(:id s) s])))))
                                               (fn [_] nil)))
                                ;; the archive: the works from before the reset, where they were
                                (reset! archive-db raw)
                                (let [arch (fn [akind coll]
                                             (.onSnapshot (.collection raw coll)
                                                          (fn [snap]
                                                            (swap! archived
                                                                   (fn [a]
                                                                     (into (into {} (remove (fn [[_ m]] (= akind (:akind m)))) a)
                                                                           (for [d (array-seq (.-docs snap)) :when (and (.-exists d) (not= "v2" (.-id d)))
                                                                                 :let [m (meta-of d) path (str coll "/" (:id m))]]
                                                                             [path (assoc m :id path :akind akind)])))))
                                                          (fn [_] nil)))]
                                  (arch :room "rooms")
                                  (when id (arch :solo (str "data/users/" id))))
                                (render-manager!)))))))))
    (.catch (fn [_] (swap! hist assoc :mode :none) (render-manager!)))))

;; an embed works on its own (no database, no relay); the whole editor connects first, then opens
;; what the address asks for
(if embed-mode
  (start-from-url!)
  (.then (start-backend!) (fn [_] (start-from-url!))))
