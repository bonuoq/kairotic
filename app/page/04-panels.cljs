;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · the page, part 5 of 12: panels
;; The page's ClojureScript, in the order it is evaluated (app/index.html lists the files).

(in-ns 'user)

;; ───────────────────────── component library ─────────────────────────
;; Whatever is imported or taken from the library is copied into a component box of the work.

(defonce shared-lib (atom {}))   ; class → {:class :source :doc :version :author :t}

(defn doc-id [cls-name] (str/replace (str cls-name) #"[^A-Za-z0-9_\-]" "_"))

(defn component-slot
  "Where a new component box goes. A definition is not drawn in the patch (it is listed in the Components
   tab, issue #8), so its place on the paper means nothing: the corner."
  [] [0 0])

(defn new-definition!
  "Creates, as gestures written in code, a component box with this source."
  [source]
  (let [id (next-id) [x y] (component-slot)]
    (gesture! (str "(box " id " \"component\" " x " " y ")"))
    (gesture! (str "(code " id " " (pr-str source) ")"))
    id))

(declare select-tab! open-code-editor-at! wrap-path render-comp!)

(defn new-component!
  "A new component of the work, from a template (or the source given), opened in the code window, with
   the Components tab in sight."
  ([] (new-component! lib/template))
  ([source]
   (let [id (new-definition! source)]
     (select-tab! "comp")
     (js/setTimeout (fn [] (open-code-editor-at! (cmd-path) id)) 0)
     id)))

(defn definitions-in
  "The component boxes of patch p and of the patches embedded in it: [[path id box] …], path being the
   way down from the patch the work starts at."
  ([p] (definitions-in p []))
  ([p path]
   (let [bs (sort-by (fn [[k _]] (box-num k)) (:boxes p))]
     (concat (for [[id b] bs :when (definition? b)] [path id b])
             (mapcat (fn [[id b]] (when (embedded? b) (definitions-in (or (:data b) empty-patch) (conj path id))))
                     bs)))))

(defn definitions
  "The components this work defines, as the Components tab lists them: [[path id class status] …]."
  []
  (vec (for [[path id b] (definitions-in (root-patch))
             :let [r (cbox/compiled "component" (str (get-in b [:data :source])))]]
         [path id (get-in r [:info :class]) (:status r)])))

(defn import!
  "Copies a published component into the work: \"npm:package@version/path.mjs\" (jsDelivr) or a file
   of this page (\"kairotic/packages/controls.mjs\"). It stays as an editable component box."
  [origin]
  (-> (lib/import-module origin)
      (.then (fn [m]
               (if (:package m)
                 (let [id (new-definition! (lib/package-source m origin))]
                   (repl-print! "out" (esc (str "; imported " (:package m) " " (:version m) " ("
                                                (str/join ", " (map :class (:components m))) ") into " id))))
                 (let [id (new-definition! (str (lib/header m origin) (:source m)))]
                   (repl-print! "out" (esc (str "; imported «" (:class m) "» into " id)))))))
      (.catch (fn [e] (repl-print! "err" (esc (str "Could not import " origin ": " (or (.-message e) e)))))))
  :importing)

;; ───── official packages: brought into the work when one of their classes is written ─────

(defonce fetching (atom #{}))

(defn work-package?
  "Whether the work (at its top level or the sub-patch on screen) already carries package `pkg`."
  [pkg]
  (let [needle (str ":package " (pr-str pkg))]
    (some (fn [p] (some (fn [[_ b]] (and (= "component" (box-class (:text b)))
                                          (str/includes? (str (get-in b [:data :source])) needle)))
                        (:boxes p)))
          [(current) (root-patch)])))

(defn add-package!
  "Brings an official package into the work, as one component box pinned to its version:
   (add-package! \"@kairotic/synth\"). It is looked for on npm and, if it is not there yet, in this page."
  [pkg]
  (when-not (get lib/packages pkg) (fail (str "Unknown package " pkg ": see (packages)")))
  (when-not (or (@fetching pkg) (work-package? pkg))
    (swap! fetching conj pkg)
    (let [line (active-line)]
      (-> (lib/import-package pkg)
          (.then (fn [[m origin]]
                   ;; into the line it was asked for: if another one is on screen by now, it comes when that
                   ;; one is back (switch-line! brings what its boxes need)
                   (when-not (or (work-package? pkg) (not= line (active-line)))
                     (let [src (lib/package-source m origin)
                           _ (swap! cbox/trusted conj src)   ; official: it runs without asking
                           id (new-definition! src)]
                       (repl-print! "out" (esc (str "; " pkg " " (:version m) " ("
                                                    (str/join ", " (map :class (:components m))) ") is now in the work: " id
                                                    (when-not (str/starts-with? origin "npm:") " · from this page"))))))))
          (.catch (fn [e] (repl-print! "err" (esc (str "Could not bring " pkg ": " (or (.-message e) e))))))
          (.finally (fn [] (swap! fetching disj pkg))))))
  pkg)

(defn packages
  "The official packages and their classes: [[package version [class …]] …]."
  []
  (vec (for [[n p] (sort-by key lib/packages)] [n (:version p) (vec (sort (:classes p)))])))

(defn ensure-class!
  "If box text t uses a class nobody defines yet but an official package does, brings it into the work."
  [t]
  (let [k (klass t)]
    (when-let [[pkg _] (and (not (comp/lookup k)) (lib/package-of k))]
      (add-package! pkg))))

(defn publish
  "Saves the definition of a component box to the shared library of this space (a new version)."
  [id]
  (let [b (need-box id)]
    (when-not (= "component" (box-class (:text b))) (fail (str id " is not a component box")))
    (let [source (str (get-in b [:data :source])) r (cbox/compiled "component" source)]
      (when-not (= :ok (:status r)) (fail "The definition does not compile yet: fix it before publishing it"))
      (when-not (and @dbref (:writable @hist)) (fail "No shared library available (you need to be signed in and able to write)"))
      (let [cls-name (get-in r [:info :class]) prev-entry (get @shared-lib cls-name)
            v (inc (or (:version prev-entry) 0))]
        (-> (.set (.doc @dbref (str "library/" (doc-id cls-name)))
                  (clj->js {:class cls-name :source source :doc (str (:doc (:value r))) :version v
                            :author (my-author) :t (js/Date.now)}))
            (.then (fn [_] (repl-print! "out" (esc (str "; «" cls-name "» version " v " published to the library")))))
            (.catch db-failed!))
        [cls-name v]))))

(defn library
  "The components of the shared library: [[class version doc] …]."
  []
  (vec (for [[c m] (sort-by key @shared-lib)] [c (:version m) (:doc m)])))

(defn use!
  "Copies a component of the shared library into the work."
  [cls-name]
  (let [m (or (get @shared-lib (str cls-name)) (fail (str "The library has no «" cls-name "»: see (library)")))]
    (new-definition! (str ";; " (:class m) " v" (:version m) " · from the library of this space\n" (:source m)))))

(defn listen-library! [db]
  (.onSnapshot (.collection db "library")
               (fn [snap]
                 (reset! shared-lib (into {} (for [d (array-seq (.-docs snap)) :when (.-exists d)
                                               :let [m (js->clj (.data d) :keywordize-keys true)]
                                               :when (and (string? (:class m)) (string? (:source m)))]
                                           [(:class m) m]))))
               (fn [_] nil)))

(defonce chosen-def (atom nil))   ; [path id]: the component chosen in the tab (for Claude's "change the selected component")

(defn def-row
  "A row of the Components tab for the component box id (in the sub-patch at path): what it defines,
   whether it compiles, and what can be done with it."
  [path id b]
  (let [r (cbox/compiled "component" (str (get-in b [:data :source])))
        cls (get-in r [:info :class])
        f (eng/flat-id (into (view-prefix) path) id)
        used (when cls (get @lib/work-classes cls))
        where (str (when (seq path) (str "in " (str/join " › " (map name path)) " · ")) "box " (name id))
        attr (str " data-path=\"" (esc (pr-str path)) "\" data-id=\"" (esc (name id)) "\"")]
    (str "<li class=\"def" (when (= :error (:status r)) " err") (when (= @chosen-def [path id]) " chosen") "\"" attr
         " title=\"Click to choose it (Claude can then change it); Edit opens its code\">"
         "<code>" (esc (or cls "—")) "</code>"
         "<span title=\"" (esc (str where (when (:error r) (str " · " (:error r))))) "\">"
         (esc (case (:status r)
                :ok (str (or (get-in r [:info :summary]) "ready")
                         (when (and used (not= (first used) f)) (str " · not used: " (name (first used)) " defines it first"))
                         (when-let [d (:doc (second used))] (when (= (first used) f) (str " · " d))))
                :compiling "compiling…"
                :empty "empty: write its definition"
                (str "✗ " (first (str/split-lines (str (:error r)))))))
         " <small>" (esc where) "</small></span>"
         "<button class=\"act\" data-def=\"edit\" title=\"Its code, in the code window\">Edit</button>"
         (when (and (= :ok (:status r)) (empty? path) (not (:package (:value r))))
           "<button class=\"act\" data-def=\"publish\" title=\"To the shared library of this space\">Publish</button>")
         "<button class=\"act\" data-def=\"delete\" title=\"Remove it from the work (one event of the history)\" aria-label=\"Delete\">×</button>"
         "</li>")))

(defonce comp-shown (atom nil))   ; what the tab last drew: it is drawn again only when that changes

(defn render-comp!
  ([] (render-comp! false))
  ([only-if-changed?]
   (when-let [el ($ "comp-list")]
     (let [defs (definitions-in (root-patch))
           core-defs (filter (fn [[_ d]] (and (= :core (:origin d)) (not (:internal d)))) (sort-by key @comp/registry))
           sig [@chosen-def (vec (for [[path id b] defs] [path id (cbox/compiled "component" (str (get-in b [:data :source])))]))
                @lib/work-classes @shared-lib]
           row (fn [label detail button]
                 (str "<li><code>" (esc label) "</code><span>" (esc detail) "</span>" button "</li>"))]
       (when-not (and only-if-changed? (= sig @comp-shown))
         (reset! comp-shown sig)
         (set! (.-innerHTML el)
               (str "<h4>In this work</h4>"
                    (if (seq defs)
                      (str "<ul>" (apply str (for [[path id b] defs] (def-row path id b))) "</ul>")
                      "<p class=\"empty\">None yet. The boxes that define components are kept here, not in the patch: they have no inlets nor outlets.</p>")
                    "<p class=\"comp-new\"><button class=\"act primary\" data-def=\"new\">New component</button> "
                    "<small>or import one, or ask Claude for it</small></p>"
                    "<h4>Shared library</h4>"
                    (if (seq @shared-lib)
                      (str "<ul>" (apply str (for [[c m] (sort-by key @shared-lib)]
                                               (row c (str "v" (:version m) (when (seq (:doc m)) (str " · " (:doc m))))
                                                    (str "<button class=\"act\" data-use=\"" (esc c) "\">Use</button>"))))
                           "</ul>")
                      "<p class=\"empty\">Empty: publish a definition of the work here to use it in others.</p>")
                    "<h4>Import</h4>"
                    "<form id=\"comp-import\"><input id=\"comp-origin\" placeholder=\"npm:package@1.0.0/comp.mjs or kairotic/packages/controls.mjs\" value=\"kairotic/packages/controls.mjs\">"
                    "<button class=\"act\">Import</button></form>"
                    "<h4>Core</h4><p class=\"core-defs\">"
                    (str/join " " (for [[c d] core-defs] (str "<code class=\"help-link\" data-help=\"" (esc c) "\" title=\"" (esc (:doc d)) "\">" (esc c) "</code>")))
                    "</p>")))))))

(defn choose-definition!
  "Chooses a component box of the work in the Components tab (nil: none)."
  [path id]
  (reset! chosen-def (when id [(vec path) id]))
  (render-comp!))

(defn edit-definition!
  "Opens the code of a component box of the work (in the sub-patch at path) in the code window."
  [path id]
  (choose-definition! path id)
  ;; from a sub-patch that does not hold it, the work is seen from its top first
  (when-not (= (cmd-path) (vec (take (count (cmd-path)) path))) (gesture! "(top)"))
  (open-code-editor-at! path id))

(add-watch shared-lib ::comp (fn [_ _ _ _] (render-comp!)))

(.addEventListener ($ "panel-comp") "click"
  (fn [e]
    (when-let [b (.closest (.-target e) "[data-help]")]
      (show-help! (.getAttribute b "data-help")))
    (when-let [b (.closest (.-target e) "[data-use]")]
      (gesture! (str "(use! " (pr-str (.getAttribute b "data-use")) ")")))
    (when-let [b (.closest (.-target e) "[data-publish]")]
      (gesture! (str "(publish :" (.getAttribute b "data-publish") ")")))
    (when-let [b (.closest (.-target e) "[data-def]")]
      (let [li (.closest b "li[data-id]")
            path (when li (clojure.edn/read-string (.getAttribute li "data-path")))
            id (when li (keyword (.getAttribute li "data-id")))]
        (case (.getAttribute b "data-def")
          "new" (gesture! "(new-component!)")
          "edit" (edit-definition! path id)
          "publish" (gesture! (str "(publish " id ")"))
          "delete" (do (when-not (= (cmd-path) (vec (take (count (cmd-path)) path))) (gesture! "(top)"))
                       (when (= @chosen-def [path id]) (reset! chosen-def nil))
                       (gesture! (wrap-path path (str "(delete " id ")"))))
          nil)))
    ;; a click on the row itself chooses it
    (when-let [li (and (not (.closest (.-target e) "button")) (.closest (.-target e) "li.def[data-id]"))]
      (let [path (clojure.edn/read-string (.getAttribute li "data-path")) id (keyword (.getAttribute li "data-id"))]
        (choose-definition! (when-not (= @chosen-def [path id]) path) (when-not (= @chosen-def [path id]) id))))))

(.addEventListener ($ "panel-comp") "submit"
  (fn [e]
    (.preventDefault e)
    (let [v (str/trim (.-value ($ "comp-origin")))]
      (when (seq v) (gesture! (str "(import! " (pr-str v) ")"))))))

;; ───────────────────────── code panel ─────────────────────────

(defn run-panel-code! []
  (let [code (code-text)]
    (try
      (let [r (with-tx (or @tx-now {:via :code}) (fn [] (run-code! code)))]
        (swap! ui assoc :dirty false)
        (render-code (current))
        (repl-print! "out" (case r
                             :load "; code applied: the patch has been rebuilt (1 :load event)"
                             0 "; code applied: nothing changed"
                             (str "; code applied: " r (if (= 1 r) " change" " changes") " (1 event)"))))
      (catch :default e
        (repl-print! "err" (esc (str "Error in the code: " (or (.-message e) (str e)))))))))

(.addEventListener ($ "code") "input" (fn [_] (when-not (:dirty @ui) (swap! ui assoc :dirty true) (render-code (current)))))
(.addEventListener ($ "code") "keydown"
  (fn [e] (when (and (= (.-key e) "Enter") (or (.-ctrlKey e) (.-metaKey e)))
            (.preventDefault e) (run-panel-code!))))
(.addEventListener ($ "code-run") "click" (fn [_] (run-panel-code!)))
(.addEventListener ($ "code-revert") "click" (fn [_] (swap! ui assoc :dirty false) (render-code (current))))

;; Calls / Data: the Code tab shows the work as calls (editable, run with Ctrl/⌘+Enter) or as data (the
;; state the history produces, read-only). Edits not run yet stay in the calls while the data is shown.
(defn show-code-view!
  "Shows the work in the Code tab as :calls or :data, or your own code to play it live (:live, discussion #407)."
  [v]
  (let [v (if (#{:data :live} v) v :calls)
        panel ($ "panel-code")
        ;; once the editor is loaded, the hosts it put in place of the text areas and the <pre>
        els {:calls (or (.querySelector panel ".code-host") ($ "code"))
             :data (or (.querySelector panel ".data-host") ($ "edn"))
             :live (or (.querySelector panel ".live-host") ($ "live"))}]
    (swap! ui assoc :code-view v)
    (doseq [[k el] els] (set! (.-hidden el) (not= k v)))
    (doseq [[k id] {:calls "view-calls" :data "view-data" :live "view-live"}]
      (.setAttribute ($ id) "aria-pressed" (str (= k v))))
    (render-code (current))))

(.addEventListener ($ "view-calls") "click" (fn [_] (show-code-view! :calls)))
(.addEventListener ($ "view-data") "click" (fn [_] (show-code-view! :data)))
(.addEventListener ($ "view-live") "click" (fn [_] (show-code-view! :live)))

(defn code-style!
  "How the Code tab writes the work (#407): :chains (->, doto, to), :flat (a connect each) or :data (chains of box
   vectors, (=> {:b1 [:osc- 220]} …), and the places of the boxes)."
  [k]
  (when-not (#{:flat :chains :data} k) (fail "The Code tab writes the work :flat, as :chains or as :data"))
  (reset! code-style k)
  (try (.setItem js/localStorage "kairotic.code-style" (name k)) (catch :default _ nil))
  (render-code (current))
  k)
(defn chains!
  "Writes the lines of the work in the Code tab as chains (true) or a connect each (false), #407."
  [on?]
  (code-style! (if on? :chains :flat)))
(.addEventListener ($ "code-chains") "click" (fn [_] (chains! (not= :chains @code-style))))
(.addEventListener ($ "code-asdata") "click" (fn [_] (code-style! (if (= :data @code-style) :chains :data))))

;; ───── the panel on the right (issue #40): hidden or shown, and as wide as you drag it ─────
;; {:open bool :w px-or-nil}: nil keeps the proportion of the page. It is a preference of this browser, kept in
;; localStorage, not part of the work. Opening a tab (Help with ? or F1, the Code tab…) shows it again.

(defonce side
  (atom (merge {:open true :w nil}
               (try (some-> (.getItem js/localStorage "kairotic.side") (clojure.edn/read-string)
                            (select-keys [:open :w]))
                    (catch :default _ nil)))))

(def side-min 260)   ; the panel is never narrower than this
(def patch-min 320)  ; nor the patch

(defn side-width-ok
  "A width for the panel that leaves room for the patch, in a page area `total` wide."
  [w total] (js/Math.round (max side-min (min w (- total patch-min 12)))))

(defn render-side! []
  (let [{:keys [open w]} @side wk (.querySelector js/document ".work") t ($ "side-toggle")]
    (when wk
      (.toggle (.-classList wk) "side-off" (not open))
      (.toggle (.-classList wk) "sized" (boolean (and open w)))
      (if (and open w)
        (.setProperty (.-style wk) "--side-w" (str (side-width-ok w (.-clientWidth wk)) "px"))
        (.removeProperty (.-style wk) "--side-w")))
    (when t
      (set! (.-textContent t) (if open "›" "‹"))
      (set! (.-title t) (if open "Hide the panel" "Show the panel (Code, Components, Help…)"))
      (.setAttribute t "aria-expanded" (str (boolean open))))))

(defn save-side! []
  (try (.setItem js/localStorage "kairotic.side" (pr-str @side)) (catch :default _ nil)))

(defn set-side! [m]
  (when (not= (merge @side m) @side)
    (swap! side merge m)
    (save-side!)
    (render-side!)
    ;; the patch can use the room it gets (or gives back)
    (js/requestAnimationFrame (fn [_] (render-scene (current))))))

(declare code-only)
(defn side-panel
  "The panel on the right: (side-panel false) hides it, (side-panel true) shows it, (side-panel 480) shows it
   480 px wide, (side-panel :auto) back to its proportion of the page. Without arguments, how it is."
  ([] @side)
  ([x]
   ;; the panel hidden with the patch hidden would leave nothing: the patch comes back
   (when (and (false? x) @code-only?) (code-only false))
   (cond (boolean? x) (set-side! {:open x})
         (number? x) (set-side! {:open true :w x})
         (= x :auto) (set-side! {:open true :w nil})
         :else (fail "Use (side-panel true), (side-panel false), (side-panel 480) or (side-panel :auto)."))
   @side))

(.addEventListener ($ "side-toggle") "click" (fn [e] (.stopPropagation e) (side-panel (not (:open @side)))))

;; ───── the patch hidden: the code takes the whole work (live coding, discussion #407) ─────
;; ‹ under the splitter's › (or Ctrl/⌘+Shift+L) hides the patch and shows the Live view as wide as the work; the
;; patch is not drawn meanwhile — the sound, the history and the REPL go on — and comes back with ›. Beside your code,
;; ⇆ work shows the work as data as it is now: what exists and sounds, the patch without the patch.

(defonce live-mirror? (atom false))

(defn render-mirror! []
  (when (and @code-only? @live-mirror? (= :live (:code-view @ui)))
    (let [m ($ "live-mirror") t (patch->code (current) :data)]
      (when (not= t (.-textContent m)) (set! (.-textContent m) t)))))

(defn render-code-only! []
  (let [on @code-only? wk (.querySelector js/document ".work") t ($ "patch-toggle")
        live? (= :live (:code-view @ui)) mirror (and on @live-mirror? live?)]
    (when wk (.toggle (.-classList wk) "patch-off" on))
    (when t
      (set! (.-textContent t) (if on "›" "‹"))
      (set! (.-title t) (if on "Show the patch again (Ctrl/⌘+Shift+L)" "Hide the patch: the code takes the whole work, in the Live view (Ctrl/⌘+Shift+L)"))
      (.setAttribute t "aria-pressed" (str on)))
    (.toggle (.-classList ($ "panel-code")) "mirror" mirror)
    (set! (.-hidden ($ "live-mirror")) (not mirror))
    (set! (.-hidden ($ "live-mirror-btn")) (not (and on live?)))
    (.setAttribute ($ "live-mirror-btn") "aria-pressed" (str (boolean @live-mirror?)))
    (render-mirror!)))

(defn code-only
  "Hides the patch: the code takes the whole work, in the Live view, to play it live (#407). Meanwhile the patch is not
   drawn; the sound, the history and the REPL go on. (code-only false) shows it again; without arguments, whether it is."
  ([] @code-only?)
  ([on?]
   (let [on (boolean on?)]
     (when (not= on @code-only?)
       (reset! code-only? on)
       (if on
         (do (side-panel true) (.click ($ "tab-code")) (show-code-view! :live))
         (js/requestAnimationFrame (fn [_] (render-scene (current)) (render-overlay!))))
       (render-code-only!))
     on)))

(defn live-mirror
  "Beside the Live code, while the patch is hidden, the work as data as it is now (true), or not (false)."
  [on?]
  (reset! live-mirror? (boolean on?))
  (render-code-only!)
  @live-mirror?)

(.addEventListener ($ "patch-toggle") "click" (fn [e] (.stopPropagation e) (code-only (not @code-only?))))
(.addEventListener ($ "live-mirror-btn") "click" (fn [_] (live-mirror (not @live-mirror?))))
(.addEventListener js/document "keydown"
  (fn [e] (when (and (or (.-ctrlKey e) (.-metaKey e)) (.-shiftKey e) (= "l" (str/lower-case (str (.-key e)))))
            (.preventDefault e) (code-only (not @code-only?)))))
(add-watch ui ::code-only (fn [_ _ o n] (when (not= (:code-view o) (:code-view n)) (render-code-only!))))
(add-watch hist ::mirror (fn [_ _ _ _] (when (and @code-only? @live-mirror?) (js/requestAnimationFrame (fn [_] (render-mirror!))))))
(.addEventListener ($ "side-hide") "click" (fn [_] (side-panel false)))

;; dragging the splitter: the panel takes the width from there to the right edge of the work
(let [split ($ "side-split") drag (atom nil)]
  (.addEventListener split "pointerdown"
    (fn [e]
      (when (and (:open @side) (not (.closest (.-target e) "button"))
                 (not (.-matches (.matchMedia js/window "(max-width: 860px)"))))
        (.preventDefault e)
        (.setPointerCapture split (.-pointerId e))
        (.add (.-classList split) "dragging")
        (reset! drag true))))
  (.addEventListener split "pointermove"
    (fn [e]
      (when @drag
        (let [wk (.querySelector js/document ".work") r (.getBoundingClientRect wk)]
          (swap! side assoc :w (side-width-ok (- (.-right r) (.-clientX e) 6) (.-width r)))
          (render-side!)))))
  (doseq [ev ["pointerup" "pointercancel"]]
    (.addEventListener split ev
      (fn [_]
        (when @drag
          (reset! drag nil)
          (.remove (.-classList split) "dragging")
          (save-side!)
          (render-scene (current))))))
  (.addEventListener split "dblclick"
    (fn [e] (when-not (.closest (.-target e) "button") (side-panel (not (:open @side)))))))

;; ───── the dock under the work: History and REPL (the app as one screen, with no scroll of the page) ─────
;; A bar with two tabs and a line of summary; open, the tab's pane under it. A click on a tab opens it (on the open
;; one, folds the dock), ▾ folds it, its bar is dragged to a height, Ctrl/⌘+J folds or unfolds it. How it is stays in
;; this browser. Present and Perform fold it while they last.

(def dock-min 120)   ; the dock open is never lower than this

(defonce dock-state
  (atom (merge {:open true :tab :history :h nil :sheet :half}
               (try (some-> (.getItem js/localStorage "kairotic.dock") (clojure.edn/read-string)
                            (select-keys [:open :tab :h :sheet]))
                    (catch :default _ nil)))))

(defn save-dock! []
  (try (.setItem js/localStorage "kairotic.dock" (pr-str @dock-state)) (catch :default _ nil)))

(defn dock-height-ok [h]
  (max dock-min (min h (* 0.7 (.-innerHeight js/window)))))

;; a phone, or a tablet held upright: the panel on the right goes into the dock, whose tabs gather both
(def phone-mq (.matchMedia js/window "(max-width: 860px)"))
(defn phone? [] (.-matches phone-mq))

(defn side-tab [] (some-> (.querySelector js/document ".tab[aria-selected=\"true\"]") .-dataset .-tab))

(defn dock-tab
  "The tab the dock shows: :history, :repl, or (on a phone) :side, the panel's tab."
  []
  (let [t (:tab @dock-state)] (if (and (= t :side) (not (phone?))) :history t)))

(defn place-side-pane! []
  (let [sp ($ "side-pane") d ($ "dock") wk (.querySelector js/document ".work") split ($ "side-split")]
    (when (and sp d wk split)
      (if (phone?)
        (when-not (= (.-parentNode sp) d) (.insertBefore d sp ($ "hist-pane")))
        (when-not (= (.-parentNode sp) wk) (.insertBefore wk sp (.-nextSibling split)) (set! (.-hidden sp) false))))))

(defn render-dock! []
  (let [{:keys [open h sheet]} @dock-state tab (dock-tab) el ($ "dock") phone (phone?) st (side-tab)]
    (when el
      (place-side-pane!)
      (.toggle (.-classList el) "folded" (not open))
      (.toggle (.-classList el) "full" (and phone (= sheet :full)))
      (if h (.setProperty (.-style el) "--dock-h" (str (dock-height-ok h) "px")) (.removeProperty (.-style el) "--dock-h"))
      (.removeProperty (.-style el) "height")
      (doseq [[k id pane] [[:history "dock-history" "hist-pane"] [:repl "dock-repl" "repl-pane"]]]
        (.setAttribute ($ id) "aria-selected" (str (= k tab)))
        (set! (.-hidden ($ pane)) (not= k tab)))
      (when phone (set! (.-hidden ($ "side-pane")) (not= tab :side)))
      (.setAttribute ($ "dock-code") "aria-selected" (str (and (= tab :side) (= st "code"))))
      (.setAttribute ($ "dock-help") "aria-selected" (str (and (= tab :side) (= st "help"))))
      (.setAttribute ($ "dock-more") "aria-selected" (str (and (= tab :side) (contains? #{"comp" "talk" "claude"} st))))
      (when (and open (= tab :repl)) (.remove (.-classList ($ "dock-repl")) "news"))
      (let [f ($ "dock-fold")]
        (set! (.-textContent f) (if open "▾" "▴"))
        (.setAttribute f "aria-expanded" (str open))
        (set! (.-title f) (if open "Fold the panel (Ctrl/⌘+J)" "Unfold the panel (Ctrl/⌘+J)"))))))

(declare dock-summary!)

(defn set-dock! [m]
  (when (not= (merge @dock-state m) @dock-state)
    (swap! dock-state merge m)
    (save-dock!)
    (render-dock!)
    (dock-summary!)
    ;; the patch can use the room it gets (or gives back)
    (js/requestAnimationFrame (fn [_] (render-scene (current))))))

(defn dock
  "The panel under the work, with the History and the REPL: (dock :history) or (dock :repl) opens it on that tab,
   (dock false) folds it, (dock true) unfolds it, (dock 320) opens it 320 px high, (dock :auto) back to its height.
   Without arguments, how it is."
  ([] @dock-state)
  ([x]
   (cond (#{:history :repl} x) (set-dock! {:open true :tab x})
         (boolean? x) (set-dock! {:open x})
         (number? x) (set-dock! {:open true :h (dock-height-ok x)})
         (= x :auto) (set-dock! {:open true :h nil})
         :else (fail "Use (dock :history), (dock :repl), (dock true), (dock false), (dock 320) or (dock :auto)."))
   @dock-state))

;; the line of summary, read while the dock is folded: where the history is; the REPL's last answer
(defn dock-summary! []
  (when-let [el ($ "dock-sum")]
    (let [{:keys [open tab]} @dock-state
          text (fn [node] (some-> node .-textContent str/trim))
          h (some-> ($ "hist-foot") (.querySelector "span") text)
          r (some-> ($ "repl-out") .-lastElementChild text)
          ;; what the open tab already shows is not repeated: folded, both; open on the REPL, where the history is
          s (cond (not open) (str/join "  ·  " (remove str/blank? [h (when r (str "λ " r))]))
                  (= tab :repl) (or h "")
                  :else "")]
      (when (not= s (.-textContent el)) (set! (.-textContent el) s)))))

(let [obs (js/MutationObserver.
           (fn [_]
             (when-not (and (:open @dock-state) (= :repl (:tab @dock-state)))
               (.add (.-classList ($ "dock-repl")) "news"))
             (dock-summary!)))]
  (.observe obs ($ "repl-out") #js {:childList true}))
(.observe (js/MutationObserver. (fn [_] (dock-summary!))) ($ "hist-foot") #js {:childList true :subtree true :characterData true})

(doseq [t (array-seq (.querySelectorAll js/document ".dtab[data-dock]"))]
  (.addEventListener t "click"
    (fn [e]
      (.stopPropagation e)
      (let [k (keyword (.getAttribute t "data-dock")) {:keys [open]} @dock-state]
        (if (and open (= k (dock-tab))) (dock false) (dock k))))))

;; on a phone, the panel's tabs are tabs of the dock: Code, Help, and under ⋯ Components, Room, Claude
(defn dock-side! [tab]
  (some-> ($ (str "tab-" tab)) .click)
  (set-dock! {:open true :tab :side}))
(doseq [t (array-seq (.querySelectorAll js/document ".dtab[data-side]"))]
  (.addEventListener t "click"
    (fn [e]
      (.stopPropagation e)
      (let [k (.getAttribute t "data-side")]
        (if (and (:open @dock-state) (= :side (dock-tab)) (= k (side-tab))) (dock false) (dock-side! k))))))
(let [btn ($ "dock-more") pop ($ "dock-more-pop")
      show! (fn [on]
              (when on
                (set! (.-hidden ($ "dock-claude")) (.-hidden ($ "tab-claude")))
                (let [r (.getBoundingClientRect btn)]
                  (set! (.. pop -style -top) (str (max 8 (- (.-top r) 150)) "px"))))
              (set! (.-hidden pop) (not on)) (.setAttribute btn "aria-expanded" (str on)))]
  (.addEventListener btn "click" (fn [e] (.stopPropagation e) (show! (.-hidden pop))))
  (.addEventListener btn "pointerdown" (fn [e] (.stopPropagation e)))
  (doseq [b (array-seq (.querySelectorAll pop "[data-side]"))]
    (.addEventListener b "click" (fn [e] (.stopPropagation e) (show! false) (dock-side! (.getAttribute b "data-side")))))
  (.addEventListener js/document "pointerdown"
    (fn [e] (when-not (or (.-hidden pop) (.contains pop (.-target e))) (show! false)))))
;; a tab of the panel asked for (? or F1, (docs …), a tutorial) opens the sheet on a phone
(doseq [t (array-seq (.querySelectorAll js/document ".tab"))]
  (.addEventListener t "click"
    ;; after the panel's own handler (below) has chosen the tab
    (fn [_] (js/setTimeout (fn [] (when (phone?) (set-dock! {:open true :tab :side})) (render-dock!)) 0))))
;; on a phone, what the patch's header uses less goes under its ⋯
(.addEventListener ($ "transport-more") "click"
  (fn [e] (let [tr (.closest (.-currentTarget e) ".transport") on (not (.contains (.-classList tr) "open"))]
            (.toggle (.-classList tr) "open" on)
            (.setAttribute ($ "transport-more") "aria-expanded" (str on)))))
;; the keyboard of a phone: the app takes the height that is left, so λ and the code stay above it
(defn fit-viewport! []
  (let [vv (.-visualViewport js/window) root (.-documentElement js/document)]
    (if (and vv (phone?))
      (do (.setProperty (.-style root) "--vvh" (str (.-height vv) "px"))
          (when (pos? (.-offsetTop vv)) (.scrollTo js/window 0 0)))
      (.removeProperty (.-style root) "--vvh"))))
(when-let [vv (.-visualViewport js/window)]
  (.addEventListener vv "resize" (fn [_] (fit-viewport!)))
  (.addEventListener vv "scroll" (fn [_] (fit-viewport!))))
(.addEventListener phone-mq "change" (fn [_] (fit-viewport!) (render-dock!) (render-side!)
                                       (js/requestAnimationFrame (fn [_] (render-scene (current))))))
(fit-viewport!)
(.addEventListener ($ "dock-fold") "click" (fn [e] (.stopPropagation e) (dock (not (:open @dock-state)))))
(.addEventListener js/document "keydown"
  (fn [e] (when (and (or (.-ctrlKey e) (.-metaKey e)) (not (.-shiftKey e)) (not (.-altKey e))
                     (= "j" (str/lower-case (str (.-key e)))))
            (.preventDefault e) (dock (not (:open @dock-state))))))
;; Esc in λ gives the keys back to the patch (unless the editor used it, to close its suggestions)
(.addEventListener ($ "repl-pane") "keydown"
  (fn [e] (when (and (= "Escape" (.-key e)) (not (.-defaultPrevented e)))
            (.stopPropagation e)
            (some-> js/document .-activeElement .blur))))

;; the ⋯ of the History: what is used less (follow the front, simultaneity, merge, release, forget)
(let [btn ($ "hist-more-btn") pop ($ "hist-more")
      show! (fn [on] (set! (.-hidden pop) (not on)) (.setAttribute btn "aria-expanded" (str on)))]
  (.addEventListener btn "click" (fn [e] (.stopPropagation e) (show! (.-hidden pop))))
  (.addEventListener js/document "pointerdown"
    (fn [e] (when-not (or (.-hidden pop) (.contains pop (.-target e)) (.contains btn (.-target e))) (show! false))))
  (.addEventListener js/document "keydown" (fn [e] (when (and (= "Escape" (.-key e)) (not (.-hidden pop))) (show! false)))))

;; dragging the dock's bar: its top follows the pointer (from folded, it opens); on a phone, let go, it settles at
;; one of three heights: folded, half, almost the whole screen
(let [bar ($ "dock-bar") el ($ "dock") drag (atom nil)]
  (.addEventListener bar "pointerdown"
    (fn [e]
      (when-not (.closest (.-target e) "button")
        (.preventDefault e)
        (.setPointerCapture bar (.-pointerId e))
        (reset! drag {:y (.-clientY e) :moved false :h (.-height (.getBoundingClientRect el))}))))
  (.addEventListener bar "pointermove"
    (fn [e]
      (when-let [{:keys [y moved]} @drag]
        (when (or moved (> (js/Math.abs (- (.-clientY e) y)) 4))
          (let [bottom (.-bottom (.getBoundingClientRect el)) nh (- bottom (.-clientY e))]
            (swap! drag assoc :moved true :last nh)
            (.add (.-classList el) "dragging")
            (if (phone?)
              (do (.remove (.-classList el) "folded")
                  (set! (.. el -style -height) (str (max 40 nh) "px")))
              (do (swap! dock-state assoc :open true :h (dock-height-ok nh))
                  (render-dock!))))))))
  (doseq [ev ["pointerup" "pointercancel"]]
    (.addEventListener bar ev
      (fn [_]
        (when-let [{:keys [moved last]} @drag]
          (reset! drag nil)
          (.remove (.-classList el) "dragging")
          (when moved
            (if (phone?)
              (let [f (/ last (or (some-> js/window .-visualViewport .-height) (.-innerHeight js/window)))]
                (set-dock! (cond (< f 0.2) {:open false}
                                 (< f 0.62) {:open true :sheet :half}
                                 :else {:open true :sheet :full}))
                (render-dock!))
              (save-dock!))
            (dock-summary!) (render-scene (current)))))))
  (.addEventListener bar "dblclick"
    (fn [e] (when-not (.closest (.-target e) "button") (dock (not (:open @dock-state)))))))

;; Present and Perform fold the dock while they last (it can be opened); leaving them puts it back
(let [body (.-body js/document) was (atom nil)
      check! (fn []
               (let [on (or @pres-mode (.contains (.-classList body) "performing"))]
                 (cond (and on (nil? @was)) (do (reset! was (:open @dock-state))
                                                (swap! dock-state assoc :open false) (render-dock!) (dock-summary!))
                       (and (not on) (some? @was)) (do (swap! dock-state assoc :open @was) (reset! was nil)
                                                       (render-dock!) (dock-summary!)))))]
  (.observe (js/MutationObserver. (fn [_] (check!))) body #js {:attributes true :attributeFilter #js ["class"]})
  (add-watch pres-mode ::dock (fn [_ _ _ _] (check!))))

(render-dock!)
(dock-summary!)

(.addEventListener js/window "resize" (fn [_] (render-side!)))
(render-side!)

(doseq [t (array-seq (.querySelectorAll js/document ".tab"))]
  (.addEventListener t "click"
    (fn [_]
      (let [tab (.. t -dataset -tab)]
        ;; a tab asked for (a click, ? or F1, (docs …)) shows the panel if it was hidden
        (when-not (:open @side) (set-side! {:open true}))
        (doseq [x (array-seq (.querySelectorAll js/document ".tab"))]
          (.setAttribute x "aria-selected" (str (= x t))))
        (doseq [[k pid] [["code" "panel-code"] ["comp" "panel-comp"] ["claude" "panel-claude"] ["help" "panel-help"] ["talk" "panel-talk"]]]
          (set! (.-hidden ($ pid)) (not= k tab)))
        ;; opened by itself, the Help tab shows its index (or the page it was on)
        (when (= tab "help") (refresh-help!))))))

;; ───────────────────────── gestures in the history ─────────────────────────

(.addEventListener ($ "nav-back") "click" (fn [_] (gesture! "(rewind)")))
(.addEventListener ($ "nav-fwd") "click" (fn [_] (gesture! "(forward)")))
(.addEventListener ($ "nav-tip") "click" (fn [_] (gesture! "(tip)")))
(.addEventListener ($ "start-example") "click" (fn [_] (gesture! "(load-example)")))

(declare toggle-pick! toggle-piece!)

(.addEventListener ($ "tree") "click"
  (fn [e]
    (when-let [el (.closest (.-target e) "[data-goto]")]
      (let [[nid k] (str/split (.getAttribute el "data-goto") #"\|")]
        (cond
          ;; ⇧+click on a piece of several changes opens it: its points are chosen one by one
          (and (.getAttribute el "data-piece") (.-shiftKey e) (not (:merge-pick @ui))) (toggle-piece! (.getAttribute el "data-piece"))
          ;; ⇧+click: a point chosen to be forgotten (issue #45)
          (and (.-shiftKey e) (not (:merge-pick @ui))) (toggle-pick! nid (js/parseInt k 10))
          (:merge-pick @ui)
          (do (swap! ui assoc :merge-pick false)
              (.remove (.-classList ($ "hist-wrap")) "picking")
              (gesture! (str "(merge-from " (pr-str nid) " " k ")")))
          :else (do (some-> (.getAttribute el "data-piece") toggle-piece!)
                    (gesture! (str "(goto " (pr-str nid) " " k ")"))))))))

(.addEventListener ($ "merge-btn") "click"
  (fn [_]
    (let [on (not (:merge-pick @ui))]
      (swap! ui assoc :merge-pick on)
      (.toggle (.-classList ($ "hist-wrap")) "picking" on))))

(.addEventListener ($ "auto") "change"
  (fn [e] (gesture! (str "(front " (.. e -target -checked) ")"))))

(.addEventListener ($ "simul") "change"
  (fn [e]
    (let [v (js/parseInt (.. e -target -value) 10)]
      (if (js/isNaN v)
        (render-controls!)
        (gesture! (str "(simultaneity " v ")"))))))

(.addEventListener ($ "peers") "click"
  (fn [e]
    (when-let [el (.closest (.-target e) "[data-peer]")]
      (let [pr (.getAttribute el "data-peer")]
        (swap! ui assoc :follow (if (= pr (:follow @ui)) nil pr))
        (sync-follow!)))))
