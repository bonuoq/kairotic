;; SPDX-License-Identifier: MPL-2.0
;; text · a text read in a language, out as a musical tree whose notes carry its syllables (discussion #536)
;; Part of @kairotic/melopoeia. Written against the Kairotic API (api/…).
;; Its logic never reads the text itself: a text asks for the task :read, which brings the package's module
;; (melopoeia.mjs: Study 77's prosody engine over the languages' data) and answers with the tree as EDN. The tree
;; comes back on inlet :task and goes out on the left: one note per syllable (or mora), timed by the language's
;; meter, its lyrics on it (:syl, :accent, :qty, :lend) — the core's lyrics layer, for a tree box to show and
;; play, or for any box that reads trees.
(let [origins ["npm:@kairotic/melopoeia@0.3.1/dist/melopoeia.mjs" "kairotic/packages/melopoeia/melopoeia.mjs"]
      word (fn [x] (cond (keyword? x) (name x) (symbol? x) (name x) (nil? x) nil :else (str x)))
      lang-of (fn [args] (or (word (:lang args)) "grc"))
      ;; a text: a string, or the words of a message (msg furu ike ya)
      text-in (fn [value]
                (cond (string? value) value
                      (and (sequential? value) (seq value) (not (#{:meter :lang :read} (first value))))
                      (clojure.string/join " " (map word value))
                      (and (sequential? value) (= :read (first value))) (clojure.string/join " " (map word (rest value)))
                      :else nil))
      shown-of (fn [args st]
              (let [lang (lang-of args) m (or (:meter st) (word (:meter args)))]
                {:reading (boolean (:waiting st)) :error (:error st) :lines (some-> (:lines st) count)
                 :main (str "text " lang (when m (str " · " m)))
                 :sub (cond (:error st) (:error st)
                            (:waiting st) "reading…"
                            (:lines st) (str (count (:lines st)) (if (= 1 (count (:lines st))) " line" " lines") " · "
                                             (reduce + (map #(count (:units %)) (:lines st))) " syllables")
                            :else "a text in, its tree out")}))]
  {;; ── about ──
   :class "text"
   :license "MPL-2.0"
   :doc "A text read in a language and given out as a musical tree (left): one note per syllable (Greek, German) or mora (Japanese), timed as the language's prosody times it in a meter, each carrying its lyrics — :syl, :accent (its class in the language: :acute, :H, :kernel, :S…), :qty (long or short), :lend at the end of a line — so a tree box shows the words under the notes and plays them. The words: the language (grc, the default, ja or de) and a meter of it — Greek: hexameter, pentameter, iambic-trimeter, iambic-dimeter, free (the default) or seikilos; Japanese: bekku (its 4-beat lines, the default) or morae; German has none: a quarter a syllable in 4/4, as the chorales set their words, each line with an upbeat or without, whichever puts its stressed syllables (:S, :C) on the strong beats. A text comes as a string or the words of a message (msg furu ike ya / kawazu tobikomu / mizu no oto); / ends a line. On the right, each line as the engine reads it ({:text :meter :units …}), or [:error \"…\"]. :languages lists the languages there are, with their meters."
   :usage "text [grc|ja|de] [meter]"
   :io [1 2]
   :size [210 42]
   :on-press true   ; a press: the tree again

   ;; ── arguments ──
   :args [[:lang :grc] [:meter nil]]

   ;; ── tasks: outside its pure logic ──
   :tasks {:read (fn [{:keys [lang text meter]} _]
                   (.then (api/import-module origins)
                          (fn [m]
                            (let [r (.read m lang text (clj->js (cond-> {} meter (assoc :meter meter))))]
                              {:edn (.-edn r) :lines (js->clj (.-lines r) :keywordize-keys true)}))))
           :languages (fn [_ _]
                        (.then (api/import-module origins)
                               (fn [m] (js->clj (.languages m) :keywordize-keys true))))}

   ;; ── logic ──
   :receive (fn [{:keys [inlet value state args]}]
              (let [st (or state {})
                    ask (fn [st text]
                          (let [req {:lang (lang-of args) :text text :meter (or (:meter st) (word (:meter args))) :n (inc (:n st 0))}
                                st (-> st (assoc :waiting req :n (:n req)) (dissoc :error))]
                            {:state st :show (shown-of args st) :effects [[:read req]]}))]
                (cond
                  ;; what a task found
                  (= inlet :task)
                  (cond
                    (= :languages (:arg value)) (if (:error value) {:out [[1 [:error (:error value)]]]} {:out [[1 (:value value)]]})
                    (not= (:arg value) (:waiting st)) {}          ; the answer to an older request: dropped
                    (:error value)
                    ;; a meter refused is not kept: the box goes back to the one it read in before
                    (let [st (cond-> (-> st (dissoc :waiting) (assoc :error (:error value)))
                               (contains? st :meter-before) (-> (assoc :meter (:meter-before st)) (dissoc :meter-before)))]
                      {:state st :show (shown-of args st) :out [[1 [:error (:error value)]]]})
                    :else
                    (let [tree (clojure.edn/read-string (:edn (:value value)))
                          st (-> st (dissoc :waiting) (assoc :tree tree :lines (:lines (:value value)) :text (:text (:arg value))) (dissoc :meter-before))]
                      {:state st :show (shown-of args st) :out [[1 (:lines st)] [0 tree]]}))

                  (= value :languages) {:effects [[:languages :languages]]}
                  ;; another meter: the text read again in it
                  (and (sequential? value) (= :meter (first value)))
                  (let [st (cond-> (assoc st :meter (word (second value))) (:text st) (assoc :meter-before (:meter st)))]
                    (if (:text st) (ask st (:text st)) {:state st :show (shown-of args st)}))
                  (= value :clear) {:state {} :show (shown-of args {})}
                  (= value :bang) (if (:tree st) {:out [[1 (:lines st)] [0 (:tree st)]]} {})
                  (text-in value) (ask st (text-in value))
                  :else {})))
   :derive (fn [{:keys [shown args]}]
             (let [short (fn [s n] (if (> (count s) n) (str (subs s 0 (dec n)) "…") s))
                   sub (str (:sub shown (:sub (shown-of args {}))))]
               {:color (cond (:error shown) :kairos (:reading shown) :soft (:lines shown) :accent :else :grid)
                :main (short (str (:main shown (:main (shown-of args {})))) 30)
                :sub (short sub 40)}))

   ;; ── view ──
   :view [[:rect {:x 1 :y 1 :w 208 :h 40 :r 4 :stroke :grid :fill :bg}]
          [:circle {:cx 12 :cy 14 :r 4 :fill :$color}]
          [:text {:x 22 :y 17 :size 10 :fill :ink} :$main]
          [:text {:x 8 :y 33 :size 8 :fill :soft} :$sub]]

   ;; ── help ──
   :help {:inlets ["a text (a string, or the words of a message: msg furu ike ya / kawazu tobikomu / mizu no oto); [:meter hexameter]; bang; :languages; :clear"]
          :outlets ["the text as a tree: a note per syllable (or mora), with its lyrics" "each line as the engine reads it ({:text :meter :units …}), the languages, or [:error \"…\"]"]
          :messages [["a text" "read in the box's language and meter"]
                     ["[:meter :pentameter]" "reads the same text again in another meter (or reading: [:meter :morae])"]
                     ["bang" "sends the tree again"]
                     [":languages" "lists the languages, with their meters (right)"]
                     [":clear" "forgets the text"]]
          :try "Click the message: the hexameter comes out as a tree, each syllable a note with its accent and quantity under it. Change the meter, or write another line."}})
