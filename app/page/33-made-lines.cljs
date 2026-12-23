;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · the page: patches as code whose boxes with @ bring what is inside them (discussion #117, #382)
;; The page's ClojureScript, in the order it is evaluated (app/index.html lists the files).

(in-ns 'user)
(require '[clojure.edn :as edn])

;; A box `grove @name` (or patch @, lab~ @) uses a line, and its line is not in the code of the patch. In the code Claude
;; reads and writes it is: (box :b2 "grove @canon" 40 40) (inside :b2 (box …) …). To check that code, what is inside is
;; built as an embedded patch (made-patch); when it comes into the work, it goes into its line (lines-made!).

(defn- box-ref
  "The name a box form (box :b2 \"grove @canon\" x y) uses, or nil."
  [f]
  (when (and (= 'box (first f)) (keyword? (second f)) (string? (nth f 2 nil))) (comp/at-ref (nth f 2))))

(defn- embed-forms
  "The forms of a patch with each box with @ that has an (inside …) made an embedded patch: [forms {path {:text :mute}}],
   path the ids down to the box and :text what it said. A name used again without its (inside …) gets the same one."
  [forms path known]
  (let [insides (group-by second (filter #(= 'inside (first %)) forms))
        body (fn [id] (mapcat #(drop 2 %) (get insides id)))
        ;; embedded, a lab~ @ is not one until its line is made: its (mute …) waits for it
        muted (set (keep (fn [f] (when (= 'mute (first f)) (second f))) forms))
        known (into known (for [f forms :let [r (box-ref f)] :when (and r (get insides (second f)))] [r (body (second f))]))
        given (into {} (for [f forms :let [r (box-ref f)] :when (and r (contains? known r))]
                         [(second f) [(nth f 2) (or (seq (body (second f))) (known r)) r]]))]
    (reduce (fn [[out refs] f]
              (let [id (second f) [t in r] (get given id)]
                (cond
                  (and t (= 'box (first f)))
                  (let [p (conj path id)
                        [in2 refs2] (embed-forms in p (dissoc known r))]
                    [(conj out (list* 'box id (str "patch " r) (drop 3 f)) (list* 'inside id in2))
                     (merge refs refs2 {p (cond-> {:text t} (muted id) (assoc :mute true))})])
                  (and t (#{'inside 'mute} (first f))) [out refs]
                  (= 'inside (first f)) (let [[in2 refs2] (embed-forms (drop 2 f) (conj path id) known)]
                                          [(conj out (list* 'inside id in2)) (merge refs refs2)])
                  :else [(conj out f) refs])))
            [[] {}] forms)))

(defn made-patch
  "Patch code (as link-code leaves it) as a patch: {:p :refs}. What its boxes with @ have inside is embedded in them, and
   :refs says what each one is, {path {:text :mute}}. Nothing goes into the work."
  [code]
  (let [[forms refs] (embed-forms (edn/read-string (str "[" code "\n]")) [] {})]
    {:p (build (str/join "\n" (map pr-str forms))) :refs refs}))

(defn patch-levels
  "Patch p and every patch embedded in it: [[path patch] …]."
  ([p] (patch-levels p []))
  ([p path] (cons [path p] (mapcat (fn [[id b]] (when (and (embedded? b) (:data b)) (patch-levels (:data b) (conj path id)))) (:boxes p)))))

(defn made-domain-errors
  "Why the boxes with @ of a made patch cannot be one inside another: domains that mix (a lab~ @ in a grove @), or a line
   that would hold itself."
  [refs]
  (vec (for [[path {t :text}] refs
             :let [above (keep (fn [n] (:text (get refs (vec (take n path))))) (range 1 (count path)))
                   d (domain-of (klass t))
                   clash (first (filter (fn [a] (let [e (domain-of (klass a))] (and d e (not= d e)))) above))
                   self? (some #(= (comp/at-ref %) (comp/at-ref t)) above)]
             :when (or clash self?)]
         (if self? (str t " is inside itself") (str t " cannot go inside " clash ": sound goes in lab~ @, music in grove @")))))

;; An official package is a component box with its whole source (tens of thousands of characters): Claude need not read
;; it, only that its classes exist. It is left out of what Claude reads and stays in the work when the patch comes back.

(defn official-package
  "The official package component box b holds, or nil."
  [b]
  (when (definition? b)
    (let [pkg (second (re-find #":package \"([^\"]+)\"" (str (get-in b [:data :source]))))]
      (when (get lib/packages pkg) pkg))))

(defn without-packages [p] (update p :boxes (fn [bx] (into (empty bx) (remove (fn [[_ b]] (official-package b)) bx)))))

(defn carry-packages
  "Patch p with the official packages of patch was whose classes it uses and does not bring: their boxes as they were,
   with another id if p took theirs."
  [p was]
  (let [used (set (for [[_ q] (patch-levels p) b (vals (:boxes q)) :let [[pkg _] (lib/package-of (klass (:text b)))] :when pkg] pkg))
        has (set (keep official-package (vals (:boxes p))))]
    (reduce (fn [p [id b]]
              (let [pkg (official-package b)]
                (if (and pkg (used pkg) (not (has pkg)))
                  (let [id (if (get-in p [:boxes id])
                             (keyword (str "b" (inc (reduce max 0 (filter #(< % 1e9) (map box-num (keys (:boxes p))))))))
                             id)]
                    (assoc-in p [:boxes id] b))
                  p)))
            p (:boxes was))))

(defn lines-made!
  "Patch p of made-patch with what is inside each box with @ put in its line, and the box using it: a line that does not
   exist is made; one that does gets a new point of its history, if what it holds changed. Where lines cannot be made
   (Perform), the boxes keep what they hold."
  ([p refs] (if (lines-change?) (lines-made! p refs []) p))
  ([p refs path]
   (update p :boxes
           (fn [bx]
             (into (empty bx)
                   (for [[id b] bx]
                     (let [here (conj path id) {t :text mute :mute} (get refs here)
                           made (fn [b] (cond-> (-> b (dissoc :data) (assoc :text t)) mute (assoc :mute true)))]
                       [id (if-not (and (embedded? b) (:data b))
                             b
                             (let [in (lines-made! (:data b) refs here) r (when t (comp/at-ref t)) lid (when r (line-by-ref r))]
                               (cond
                                 (nil? r) (assoc b :data in)
                                 (nil? lid) (let [nm (check-line-name r nil) lid (new-line-id)]
                                              (save-line! lid {:name nm :created (js/Date.now) :archived false})
                                              (write-line-node! lid [[:load in]])
                                              (made b))
                                 (= lid (active-line)) (fail (str t " would be inside itself"))
                                 :else (let [was (line-front-patch lid) in (carry-packages in was)]
                                         (when-not (= (patch->code in) (patch->code was)) (append-line-node! lid [[:load in]]))
                                         (made b)))))])))))))

(defn code-with-insides
  "The code of patch p as Claude reads it: without its official packages, with what is inside the line of each box with @ (once a line; not of a pinned
   box, which stays at its point)."
  ([p] (code-with-insides p (atom #{(active-line)})))
  ([p seen]
   (str/join "\n"
             (cons (patch->code (without-packages p))
                   (for [[id b] (sort-by (comp box-num key) (:boxes p))
                         :let [lid (when (and (line-ref? b) (not (:pin b))) (line-by-ref (eng/line-ref b)))]
                         :when (and lid (not (@seen lid)))]
                     (do (swap! seen conj lid)
                         (str "\n;; inside " (:text b) "\n(inside " id "\n" (code-with-insides (line-front-patch lid) seen) "\n)")))))))
