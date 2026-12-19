;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · a backend outside claude.ai (Study 17)
;;
;; Inside claude.ai a Kairotic page gets its database, rooms, user and Claude from the viewer
;; (`window.claude.use("db" | "room" | "user" | "sample")`). Anywhere else (GitHub Pages, a local
;; server) this file gives the page the same four things, with the same shape, so the page does not
;; change:
;;
;;   db      collection(path) / doc(path) → set · update · delete · get · onSnapshot     (GUN)
;;   room    presence(obj) · onPeers(fn) · join(name) → room · leave()                  (GUN)
;;   user    id() · can(what) · profiles(ids)                                          (a local key pair)
;;   sample  sample(input, {tools, onText, signal, modelTier}) · limits()              (Claude API, your own key)
;;
;; They are JavaScript objects (#js), as claude.ai's are: the page reads both the same way, and so can a test
;; written in JavaScript. The page sees the paths of version 2 through versioned-db (page/00-work.cljs); this
;; file stores any path it is given, and keeps under data/users/ encrypted.
;;
;; Data lives in GUN, a graph that syncs between browsers through relay peers. Everything under
;; data/users/<you>/ (your solo works) is encrypted with a key pair that never leaves this browser;
;; rooms are readable by whoever has their link, as in claude.ai. Each document is stored as JSON in
;; one field (GUN has no arrays). Deleting leaves a tombstone. Claude is called with the Anthropic API
;; key you paste into the page, kept only in this browser's storage and sent only to api.anthropic.com.
;;
;; The Pages edition evaluates this file before the page's own (window.kairoticPreload, site/build.mjs); at its
;; end it chooses the relays and installs the backend as window.kairoticBackend (what site/boot.js did).

(ns kairotic.gun
  (:require [clojure.string :as str]))

;; ───────── this browser's storage ─────────

(defn- stored [k] (try (.getItem js/localStorage k) (catch :default _ nil)))
(defn- store! [k v] (try (.setItem js/localStorage k v) (catch :default _ nil)))   ; private mode: nothing kept
(defn- unstore! [k] (try (.removeItem js/localStorage k) (catch :default _ nil)))

(def ^:private letters "abcdefghijklmnopqrstuvwxyz0123456789")

(defn- rid
  "A random id of n letters and digits (12 by default)."
  ([] (rid 12))
  ([n] (let [a (js/Uint8Array. n)]
         (.getRandomValues js/crypto a)
         (apply str (map #(nth letters (mod % 36)) (js/Array.from a))))))

(defn- ours? [app soul] (or (= soul app) (str/starts-with? soul (str app "/"))))

;; ───────── from GUN's localStorage to IndexedDB ─────────
;; The localStorage adapter kept the graph under "gun/" as {soul: node}, nodes with their states: the
;; shape GUN takes in an incoming put, so giving it back as one ('in') merges it by those states (what
;; a relay has that is newer stays) and stores it in IndexedDB. Only the souls of this app are taken
;; (other GUN apps of the same origin share that key). When the page opens again a minute later or more,
;; those souls leave "gun/" (the key goes if nothing else is left), which frees the space.

(defn- free-local-storage!
  "Brought over in an earlier visit (at least a minute ago, and IndexedDB said it had it): frees the space."
  [graph souls app]
  (let [rest-souls (remove #(ours? app %) (js-keys graph))]
    (try
      (cond
        (empty? rest-souls) (.removeItem js/localStorage "gun/")
        (seq souls) (let [kept #js {}]
                      (doseq [s rest-souls] (aset kept s (aget graph s)))
                      (.setItem js/localStorage "gun/" (js/JSON.stringify kept))))
      (catch :default _ nil))))   ; it stays: it is only read

(defn- migrate-local-storage! [gun app]
  (let [done-key "kairotic.gun-migrated"
        raw (try (.getItem js/localStorage "gun/") (catch :default _ nil))
        graph (when raw (try (js/JSON.parse raw) (catch :default _ nil)))]
    (when (instance? js/Object graph)
      (let [souls (filter #(ours? app %) (js-keys graph))
            done (let [d (js/Number (stored done-key))] (if (js/isNaN d) 0 d))]
        (cond
          ;; before freeing the space, what is there is given to GUN once more (it merges by state, so nothing newer
          ;; is undone): in memory at once, in IndexedDB a moment later, whatever happened to the earlier write
          (pos? done) (when (>= (- (js/Date.now) done) 60000)
                        (when (seq souls)
                          (let [put #js {}]
                            (doseq [s souls] (aset put s (aget graph s)))
                            (try (.on (aget gun "_") "in" (js-obj "#" (rid 9) "put" put)) (catch :default _ nil))))
                        (free-local-storage! graph souls app))
          (empty? souls) (store! done-key (str (js/Date.now)))
          ;; done only once IndexedDB has it: RAD answers the put ('@' its id) after writing it. A page closed
          ;; before (busy right after this, as while it evaluates its own files) brings it over again next time
          :else (let [put #js {} id (rid 9)
                      warn #(js/console.warn "Kairotic: the data in localStorage could not be moved to IndexedDB" %)]
                  (doseq [s souls] (aset put s (aget graph s)))
                  (try
                    ;; a listener of GUN's 'in' passes each message on (its .to), and is taken off once answered
                    (let [ev (atom nil)]
                      (reset! ev (.on (aget gun "_") "in"
                                      (fn [msg]
                                        (let [listener @ev]
                                          (when (= id (aget msg "@"))
                                            (.off listener)
                                            (if (aget msg "err")
                                              (warn (aget msg "err"))
                                              (do (store! done-key (str (js/Date.now)))
                                                  (js/console.info (str "Kairotic: " (count souls) " nodes moved from localStorage to IndexedDB")))))
                                          (.next (.-to listener) msg))))))
                    (.on (aget gun "_") "in" (js-obj "#" id "put" put))
                    (catch :default e (warn e)))))))))

;; ───────── writing and reading a node ─────────

(defn- put!
  "Promise: resolves when a peer (or local storage) acknowledges the put, or after a moment anyway."
  [node value]
  (js/Promise.
   (fn [resolve reject]
     (let [done (atom false)
           t (js/setTimeout #(when (compare-and-set! done false true) (resolve)) 1500)]
       (.put node value
             (fn [ack]
               (when (compare-and-set! done false true)
                 (js/clearTimeout t)
                 (if (and ack (.-err ack)) (reject (js/Error. (str (.-err ack)))) (resolve)))))))))

(defn- whole?
  "A document as written (json and del): read from IndexedDB (RAD), a large one can arrive in parts, and its
   first part may not have json yet."
  [data]
  (and (js/Reflect.has data "json") (js/Reflect.has data "del")))

(defn- after-a-moment
  "Calls f after ms of time in which the page could listen: counted in steps of 100 ms, a step that came much later
   (the page busy, as while it evaluates its own files) not counted, so what GUN read meanwhile arrives first. A
   function that cancels it."
  [ms f]
  (let [left (atom ms) timer (atom nil)
        step (fn step [t0]
               (reset! timer (js/setTimeout
                              (fn [] (let [late (- (js/Date.now) t0)]
                                       (when (< late 250) (swap! left - 100))
                                       (if (pos? @left) (step (js/Date.now)) (f))))
                              100)))]
    (step (js/Date.now))
    (fn [] (js/clearTimeout @timer))))

(defn- off! [chain] (try (.off chain) (catch :default _ nil)))   ; already off

(declare make-sample-fn)   ; Claude with your own key, below

(defn create
  "The backend: {:peers [urls], :app root (\"kairotic-v1\"), :file (IndexedDB's), :local-storage true|false}.
   A JavaScript object with kind, gun, db, room, user, relays and sample."
  ([] (create {}))
  ([{:keys [peers app file local-storage] :as opts}]
   (let [Gun (.-Gun js/window) SEA (some-> Gun .-SEA)]
     (when-not (and Gun SEA) (throw (js/Error. "Kairotic: gun.js and sea.js must be loaded before kairotic/backends/gun.cljs")))
     (let [app (or app "kairotic-v1")
           ;; Where this browser keeps its copy of the graph. GUN's own localStorage adapter keeps everything it
           ;; has seen (the works, and the rooms that come from a relay) as one JSON of at most 5 MB: once full,
           ;; every save fails with "localStorage max!". With GUN's RAD on IndexedDB (site/vendor/gun/lib/) there
           ;; is room for much more; what an earlier version left in localStorage is brought over once.
           rad (and (boolean (.-RindexedDB js/window)) (not (true? local-storage)))
           gun (Gun #js {:peers (clj->js (or peers [])) :localStorage (and (not rad) (not (false? local-storage)))
                         :file (or file "kairotic-radata")})
           _ (when rad (migrate-local-storage! gun app))
           root (.get gun app)
           node-at (fn [path] (reduce (fn [n s] (.get n s)) root (remove str/blank? (str/split (str path) #"/"))))

           ;; ───────── identity: a key pair kept in this browser ─────────
           pair-p (atom nil)
           pair (fn []
                  (or @pair-p
                      (reset! pair-p
                              (let [saved (stored "kairotic.pair")
                                    p (when saved (try (js/JSON.parse saved) (catch :default _ nil)))]   ; else a new one
                                (if p
                                  (js/Promise.resolve p)
                                  (.then (.pair SEA) (fn [p] (store! "kairotic.pair" (js/JSON.stringify p)) p)))))))
           ;; ids with no "/" or "." so they can be path segments
           uid-of (fn [p] (let [s (str/replace (.-pub p) #"[^A-Za-z0-9_-]" "")] (subs s 0 (min 32 (count s)))))

           ;; ───────── encoding: JSON, encrypted under data/users/ ─────────
           private? (fn [path] (str/starts-with? (str path) "data/users/"))
           encode (fn [path obj]
                    (let [json (js/JSON.stringify obj)]
                      (if (private? path) (.then (pair) #(.encrypt SEA json %)) (js/Promise.resolve json))))
           decode (fn [path raw]
                    (if (nil? raw)
                      (js/Promise.resolve nil)
                      (-> (if (private? path)
                            (-> (pair) (.then #(.decrypt SEA raw %))
                                (.then (fn [json] (cond (nil? json) nil (string? json) (js/JSON.parse json) :else json))))
                            (js/Promise.resolve (js/JSON.parse raw)))
                          (.catch (fn [_] nil)))))
           doc-snap (fn [id path data]
                      (.then (decode path (when (and data (not (.-del data))) (.-json data)))
                             (fn [obj] #js {:id id :exists (some? obj) :data (fn [] obj)})))

           doc-ref
           (fn doc-ref [path]
             (let [path (str path) id (last (remove str/blank? (str/split path #"/")))
                   self #js {:path path :id id}]
               (doto self
                 (aset "set" (fn [obj] (.then (encode path obj)
                                              (fn [json] (put! (node-at path) #js {:json json :del false :t (js/Date.now)})))))
                 (aset "update" (fn [obj] (.then ((.-get self))
                                                 (fn [cur] ((.-set self) (js/Object.assign #js {} (when (.-exists cur) ((.-data cur))) obj))))))
                 (aset "delete" (fn [] (put! (node-at path) #js {:json nil :del true :t (js/Date.now)})))
                 ;; one read: the first whole value that arrives (GUN's once is unreliable without local storage),
                 ;; or what has arrived after a moment
                 (aset "get" (fn []
                               (js/Promise.
                                (fn [resolve]
                                  (let [done (atom false) last-data (atom nil) chain (node-at path)
                                        finish (fn [data] (when (compare-and-set! done false true)
                                                            (off! chain)
                                                            (resolve (doc-snap id path data))))]
                                    (.on chain (fn [data] (reset! last-data data) (when (and data (whole? data)) (finish data))))
                                    (after-a-moment 1200 #(finish @last-data)))))))
                 (aset "onSnapshot" (fn [cb err]
                                      (let [chain (node-at path) alive (atom true)]
                                        (.on chain (fn [data]
                                                     (when-not (and data (not (whole? data)))   ; a part of it (see get): the rest is coming
                                                       (-> (doc-snap id path data)
                                                           (.then #(when @alive (cb %)))
                                                           (.catch #(when err (err %)))))))
                                        (fn [] (reset! alive false) (.off chain))))))))

           snaps (fn [path seen] (js/Promise.all (clj->js (for [[k v] seen] (doc-snap k (str path "/" k) v)))))

           coll-ref
           (fn [path]
             (let [path (str path)]
               #js {:path path
                    :doc (fn [id] (doc-ref (str path "/" (or id (rid 16)))))
                    ;; every document of the collection, read as they arrive (GUN has no "end"): settles after a
                    ;; quiet moment
                    :get (fn []
                           (js/Promise.
                            (fn [resolve]
                              (let [seen (atom {}) cancel (atom nil)
                                    settle #(.then (snaps path @seen) (fn [docs] (resolve #js {:docs (.filter docs (fn [d] (.-exists d)))})))
                                    poke (fn [] (when @cancel (@cancel)) (reset! cancel (after-a-moment 700 settle)))
                                    chain (.map (node-at path))]
                                (.on chain (fn [data k] (swap! seen assoc k data) (poke)))
                                (poke)
                                (js/setTimeout #(off! chain) 5000)))))
                    :onSnapshot (fn [cb err]
                                  (let [docs (atom {}) alive (atom true) timer (atom nil)
                                        emit (fn []
                                               (js/clearTimeout @timer)
                                               (reset! timer (js/setTimeout
                                                              #(-> (snaps path @docs)
                                                                   (.then (fn [s] (when @alive (cb #js {:docs s}))))
                                                                   (.catch (fn [e] (when err (err e)))))
                                                              40)))
                                        chain (.map (node-at path))]
                                    (.on chain (fn [data k] (when-not (and data (not (whole? data))) (swap! docs assoc k data) (emit))))
                                    (emit)
                                    (fn [] (reset! alive false) (.off chain))))}))

           db #js {:collection coll-ref :doc doc-ref}

           ;; ───────── rooms: presence in GUN, renewed while the page is open ─────────
           tab (rid 10)
           live-ms 15000 beat-ms 5000
           make-room
           (fn make-room [nm]
             (let [where (.. root (get "presence") (get nm))
                   beat (atom nil) watching (atom nil) peers-timer (atom nil) entries (atom {})]
               #js {:name nm
                    :presence (fn [obj]
                                (let [mine (js/JSON.stringify (or obj #js {}))
                                      send #(.then (pair) (fn [p] (put! (.get where tab) #js {:json mine :by (uid-of p) :t (js/Date.now)})))]
                                  (js/clearInterval @beat)
                                  (reset! beat (js/setInterval send beat-ms))
                                  (send)))
                    :onPeers (fn [cb]
                               (let [last-sig (atom "")
                                     report (fn []
                                              (let [now (js/Date.now)
                                                    peers (clj->js
                                                           (for [[k e] @entries :when (and e (> (.-t e) (- now live-ms)))]
                                                             {:peer k :by (.-by e) :isMe (= k tab) :sameTab (= k tab) :kind "human"
                                                              :presence (try (js/JSON.parse (or (.-json e) "{}")) (catch :default _ #js {}))}))
                                                    sig (js/JSON.stringify peers)]
                                                (when (not= sig @last-sig) (reset! last-sig sig) (cb #js {:peers peers}))))]
                                 (reset! watching (.map where))
                                 (.on @watching (fn [data k] (swap! entries assoc k data) (report)))
                                 (reset! peers-timer (js/setInterval report 2000))
                                 (report)))
                    :join (fn [sub] (js/Promise.resolve (make-room sub)))
                    :leave (fn []
                             (js/clearInterval @beat) (js/clearInterval @peers-timer)
                             (when @watching (.off @watching))
                             (put! (.get where tab) #js {:json "{}" :t 0}))}))
           room (make-room "lobby")

           ;; ───────── user ─────────
           user #js {:id (fn [] (.then (pair) uid-of))
                     :can (fn [_] (js/Promise.resolve true))
                     :profiles (fn [_] (js/Promise.resolve #js {}))}

           ;; the relays this page syncs through, and how each one is now: open, connecting or waiting (GUN
           ;; tries again on its own while one does not answer)
           relays (fn []
                    (let [ps (or (.. (aget gun "_") -opt -peers) #js {})]
                      (clj->js (for [url (js-keys ps)
                                     :let [w (some-> (aget ps url) .-wire)]]
                                 {:url url :state (cond (not w) "waiting" (= 1 (.-readyState w)) "open"
                                                        (= 0 (.-readyState w)) "connecting" :else "waiting")}))))]
       (.addEventListener js/window "beforeunload" (fn [_] ((.-leave room))))
       #js {:kind "gun" :gun gun :db db :room room :user user :relays relays :sample (make-sample-fn opts)}))))

;; ───────── Claude with your own API key ─────────
;; Same call as claude.ai's sample capability: sample(input, {tools, onText, signal, modelTier}).
;; The tool loop runs here: Claude asks for a tool, the page's execute runs, the result goes back.

(def ^:private key-name "kairotic.anthropicKey")
(def ^:private models {"quick" "claude-haiku-5-5" "default" "claude-sonnet-5-5" "complex" "claude-opus-5-5"})

(defn- fail [code message text]
  (let [e #js {:code code :message message}] (when text (aset e "text" text)) e))

(defn- refusal
  "What a refused request (res not ok, its body read) is thrown as."
  [status body model text]
  (let [cut (fn [n] (subs body 0 (min n (count body)))) t (when (seq text) text)]
    (cond
      (#{401 403} status) (fail "not_granted" (str "The API key was refused: " (cut 200)) nil)
      (= 429 status) (fail "rate_limited" (str "Too many requests or out of credit: " (cut 200)) t)
      (and (= 400 status) (re-find #"(?i)prompt is too long" body)) (fail "prompt_too_large" (cut 200) nil)
      (re-find #"(?i)credit balance|billing" body) (fail "no_credit" (cut 300) nil)
      (or (#{529 503} status) (re-find #"(?i)overloaded" body)) (fail "overloaded" (str status " " (cut 200)) t)
      (and (= 404 status) (re-find #"(?i)model" body)) (fail "no_model" (str model ": " (cut 200)) nil)
      :else (fail "upstream_error" (str status " " (cut 300)) t))))

(defn- run-tool
  "Promise of the tool_result for call c, with the page's tools."
  [tools c signal]
  (let [tool (some #(when (= (.-name %) (.-name c)) %) tools)]
    (-> (js/Promise.resolve nil)
        (.then (fn [_] (if tool (.execute tool (or (.-input c) #js {}) #js {:signal signal}) (throw (js/Error. (str "no tool " (.-name c)))))))
        (.then (fn [out] (let [s (if (string? out) out (js/JSON.stringify out))]
                           #js {:type "tool_result" :tool_use_id (.-id c) :content (subs s 0 (min 32768 (count s)))})))
        (.catch (fn [e] #js {:type "tool_result" :tool_use_id (.-id c) :content (str "Error: " (or (some-> e .-message) e)) :is_error true})))))

(defn make-sample-fn
  "sample(input, options): Claude with the key kept in this browser, as claude.ai's sample capability."
  [opts]
  (let [api (or (:api opts) "https://api.anthropic.com/v1/messages")
        sample
        (fn [input o]
          (let [o (or o #js {})
                k (stored key-name)
                signal (.-signal o)
                aborted? #(and signal (.-aborted signal))
                tier (if (contains? models (.-modelTier o)) (.-modelTier o) "default")
                model (or (stored "kairotic.model") (models tier))
                messages (if (string? input)
                           #js [#js {:role "user" :content input}]
                           (.map input (fn [m] #js {:role (.-role m) :content (.-content m)})))
                page-tools (vec (or (some-> (.-tools o) array-seq) []))
                tools (clj->js (for [t page-tools]
                                 {:name (.-name t) :description (.-description t)
                                  :input_schema (or (.-inputSchema t) #js {:type "object" :properties #js {}})}))
                text (atom "")
                body (fn [] (js/JSON.stringify (js/Object.assign #js {:model model :max_tokens 16000 :messages messages}
                                                                  (when (pos? (.-length tools)) #js {:tools tools}))))
                round (fn round [n]
                        (if (>= n 10)
                          (js/Promise.resolve false)
                          (-> (js/fetch api #js {:method "POST" :signal signal :body (body)
                                                 :headers #js {"content-type" "application/json" "x-api-key" k
                                                               "anthropic-version" "2023-06-01"
                                                               "anthropic-dangerous-direct-browser-access" "true"}})
                              (.then (fn [res] res)
                                     (fn [e] (throw (if (aborted?)
                                                      (fail "cancelled" "stopped" (not-empty @text))
                                                      (fail "upstream_error" (str (or (some-> e .-message) e)) (not-empty @text))))))
                              (.then (fn [res]
                                       (if (.-ok res)
                                         (.json res)
                                         (.then (.catch (.text res) (fn [_] ""))
                                                (fn [b] (throw (refusal (.-status res) b model @text)))))))
                              (.then (fn [msg]
                                       (let [content (or (.-content msg) #js [])
                                             said (apply str (for [b (array-seq content) :when (= "text" (.-type b))] (.-text b)))]
                                         (when (seq said)
                                           (let [delta (str (when (seq @text) "\n\n") said)]
                                             (swap! text str delta)
                                             (when-let [on-text (.-onText o)]
                                               (try (on-text #js {:text @text :delta delta}) (catch :default _ nil)))))   ; the page's problem
                                         (let [calls (filter #(= "tool_use" (.-type %)) (array-seq content))]
                                           (if (or (not= "tool_use" (.-stop_reason msg)) (empty? calls))
                                             (= "max_tokens" (.-stop_reason msg))
                                             (do (.push messages #js {:role "assistant" :content content})
                                                 (-> (js/Promise.all (clj->js (map #(run-tool page-tools % signal) calls)))
                                                     (.then (fn [results]
                                                              (.push messages #js {:role "user" :content results})
                                                              (when (aborted?) (throw (fail "cancelled" "stopped" (not-empty @text))))
                                                              (round (inc n))))))))))))))]
            (if-not k
              (js/Promise.reject (fail "not_granted" "No Anthropic API key: paste yours in the Claude tab (it stays in this browser)." nil))
              (.then (round 0)
                     (fn [truncated]
                       (when (str/blank? @text) (throw (fail "empty_completion" "Claude wrote nothing" nil)))
                       #js {:text @text :truncated (boolean truncated) :modelTierApplied tier})))))]
    (doto sample
      (aset "limits" (fn [] (js/Promise.resolve #js {:maxPromptBytes 262144 :tools #js {:maxCount 16}})))
      (aset "byok" true)
      (aset "hasKey" (fn [] (boolean (stored key-name))))
      (aset "setKey" (fn [k] (if k (store! key-name (str/trim (str k))) (unstore! key-name)))))))

;; ───────── boot: the relays, and the backend installed ─────────
;; It chooses the relays and installs the GUN backend as window.kairoticBackend, which the page uses wherever
;; claude.ai is not there (db, room, user and sample with the visitor's own Anthropic key).

(defn- params
  "The address's parameters, the hash's too (#embed, #present: issue #55)."
  []
  (let [p (js/URLSearchParams. (.. js/window -location -search))]
    (.forEach (js/URLSearchParams. (subs (.. js/window -location -hash) (min 1 (count (.. js/window -location -hash)))))
              (fn [v k] (.set p k v)))
    p))

(defn boot! []
  (let [peers-key "kairotic.peers"
        q (.get (js/URLSearchParams. (.. js/window -location -search)) "peer")
        _ (when (some? q) (if (contains? #{"none" ""} q) (unstore! peers-key) (store! peers-key q)))
        chosen (vec (remove str/blank? (map str/trim (str/split (or (stored peers-key) "") #","))))
        ;; ?peer=off: no relay at all, remembered like any other choice (as the tests run)
        peers (cond (= ["off"] chosen) [] (seq chosen) chosen :else (vec (or (some-> (.-KAIROTIC_PEERS js/window) array-seq) [])))
        p (params)]
    (if (or (.has p "embed") (.has p "present"))
      ;; an embed (?embed, ?present) works on its own: no relay, nothing saved (Study 22); Claude only, with the
      ;; viewer's key
      (do (set! (.-kairoticPeers js/window) #js [])
          (set! (.-kairoticBackend js/window) #js {:kind "embed" :sample (make-sample-fn {})}))
      (do (set! (.-kairoticPeers js/window) (clj->js peers))
          (set! (.-kairoticBackend js/window) (create {:peers peers}))))))

(boot!)
