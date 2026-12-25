;; SPDX-License-Identifier: MPL-2.0
;; aoidos · a text sung: its melody written syllable by syllable, as its accent asks (discussions #192, #536)
;; Ancient Greek in its tonoi, Japanese in Koizumi's scales (Study 77), either in a church mode; German in a major or
;; minor key, in the style of the chorales' sopranos (styles/chorale.edn), its stress on the strong beats.
;; (This file is not aoidos.cljs: its build, dist/aoidos.mjs, would meet the engine's assets/aoidos.mjs.)
;; Part of @kairotic/melopoeia. Written against the Kairotic API (api/…).
;; Study 74's engine (aoidos.mjs, on @kairotic/rules): the melody a beat at a time, its hard rules (the ambitus, a
;; start and an end on the final, the system's melodic intervals, a leap turned, a melisma by step) and the costs of
;; the accent (the voice rises to an acute, the accented syllable holds its word's highest note, a circumflex falls,
;; the voice falls after the accent), weighed with the style learned from Mesomedes and the Delphic paeans. Its logic
;; never sings: a text asks for the task :sing, which brings the package's module and @kairotic/rules and answers with
;; the tree as EDN, how many melodies the rules allow, and each syllable's accent rules not kept, written on its note
;; as the analysis layer's :why (a score that shows its analysis marks them red, their why on hover).
(let [origins ["npm:@kairotic/melopoeia@0.8.1/dist/melopoeia.mjs" "kairotic/packages/melopoeia/melopoeia.mjs"]
      rules-origins ["npm:@kairotic/rules@0.45.1/dist/" "kairotic/packages/rules/"]
      word (fn [x] (cond (keyword? x) (name x) (symbol? x) (name x) (nil? x) nil :else (str x)))
      lang-of (fn [args] (or (word (:lang args)) "grc"))
      ;; a tree with lyrics (a text box's): its text again, from its syllables — a space after a word's last, / at a
      ;; line's end
      ;; (a Japanese moraic nasal before a vowel within its word is written n', as Hepburn writes it)
      text-of-tree (fn [tree]
                     (let [ss (vec (filter #(zero? (or (:verse %) 0)) (api/sung-syllables tree)))]
                       (when (seq ss)
                         (apply str (map-indexed
                                     (fn [i s] (let [end (cond (:lend s) " / " (contains? #{:t nil} (:wordpos s)) " " :else "")
                                                     nx (str (:syl (get ss (inc i))))]
                                                 (str (:syl s) (when (and (= "n" (:syl s)) (= "" end) (re-find #"^[aeiouyāīūēō]" nx)) "'") end)))
                                     ss)))))
      ;; a text: a string, the words of a message, or a tree with lyrics
      text-in (fn [value]
                (cond (string? value) value
                      (api/tree? value) (text-of-tree value)
                      (and (sequential? value) (seq value) (not (keyword? (first value))))
                      (clojure.string/join " " (map word value))
                      :else nil))
      big (fn [s] (let [n (count s)] (if (<= n 6) s (str (subs s 0 1) "." (subs s 1 2) "·10^" (dec n)))))
      shown-of (fn [args st]
                 (let [lang (lang-of args) m (or (:meter st) (word (:meter args)))]
                   {:error (:error st) :singing (boolean (:waiting st)) :sung (boolean (:tree st))
                    :main (str "aoidos " lang (when m (str " · " m)) " · "
                               (or (:system st) (cond (= lang "de") (str (:key st "G") " · chorale" (when (:stress st) " · stress"))
                                                      (:mode st) (str (:tonic st "E") " " (:mode st))
                                                      (= lang "ja") (str (:scale st "in") " on " (:tonic st "E"))
                                                      :else (str (:tonos st "lydian") " " (:genus st "diatonic")))))
                    :sub (cond (:error st) (:error st)
                               (:waiting st) "singing…"
                               (:tree st) (str (big (:count st)) " melodies · " (if (:seed st) (str "drawn (" (:seed st) ")") "the most likely")
                                               " · " (:broken st 0) " accents not kept")
                               :else "a text in, its melody out")}))]
  {;; ── about ──
   :class "aoidos"
   :license "MPL-2.0"
   :doc "A text sung (ἀοιδός, the singer): an Ancient Greek, Japanese or German text in (the box's first word: grc, the default, ja or de) — a string, the words of a message, or the tree of a text box —, its melody out as a tree (left), a note or a melisma a syllable, timed by the language's meter, each syllable under its note. The melody is Study 74's: written a beat at a time within hard rules (the ambitus, a start and an end on the final, the system's melodic intervals, a leap turned, a melisma by step) and weighed by the accent — the voice rises to an acute, the accented syllable holds its word's highest note, a circumflex falls, the voice falls after the accent — with the style learned from Mesomedes and the Delphic paeans. A syllable whose accent rules the melody does not keep has their why on its note (the analysis layer: a score after it marks it red). The most likely melody first; bang draws another (with its seed, the same again), :best the most likely again. The words: the meter (Greek: hexameter, pentameter, iambic-trimeter, iambic-dimeter, free, seikilos; Japanese: bekku, morae). Japanese's accent is Tokyo's pitch: the voice rises where the word's pitch rises, the kernel holds its word's highest note, the voice falls after it, and a phrase drifts down; it sings in Koizumi's scales of tetrachords (Study 77). German is read as a text box reads it — a quarter a syllable, the stressed syllables on the strong beats, an upbeat where the line asks — and sung in a major or minor key ([:key :G], the default; [:key :em]) in the style counted from the sopranos of Bach's chorales: their melodic weights, where a line's last syllables go, where a song starts and ends, a note a syllable. Its accent asks nothing of the pitch (in the chorales it is the meter's): [:stress] makes a stressed syllable lower than the notes on either side cost, with the weight the chorales give it ([:stress 0.8] another, [:stress 0] off); the syllables it would weigh have their why on their note. [:tonos :lydian] a Greek system (its genus: [:tonos :lydian :chromatic]), [:scale :in :E] a Japanese scale (in, yo, minyo, ryukyu; tuned by pure fifths, or [:scale :yo :D :equal]), [:mode :dorian :E] a church mode, [:final 0] the degree it ends on, [:melisma 1] the most notes a syllable (1 to 3, 2 by default). On the right {:count :system :accent :seed}: how many melodies the rules allow, how each accent rule is kept."
   :usage "aoidos [grc|ja|de] [meter]"
   :io [1 2]
   :size [230 42]
   :on-press true   ; a press: another melody

   ;; ── arguments ──
   :args [[:lang :grc] [:meter nil]]

   ;; ── tasks: outside its pure logic ──
   :tasks {:sing (fn [req _]
                   (.then (api/import-module origins)
                          (fn [m]
                            (.then (.loadRules m (clj->js rules-origins))
                                   (fn [_]
                                     (let [{:keys [lang text]} req
                                           opts (into {} (remove (comp nil? val) (select-keys req [:meter :tonos :genus :scale :tuning :mode :tonic :key :stress :final :melisma :seed])))
                                           r (.sing m lang text (clj->js opts))]
                                       {:edn (.-edn r) :count (.-count r) :system (.-system r)
                                        :whys (vec (.-whys r))
                                        :accent (js->clj (.-accent r) :keywordize-keys true)}))))))}

   ;; ── logic ──
   :receive (fn [{:keys [inlet value state args]}]
              (let [st (or state {})
                    ask (fn [st]
                          (let [req (merge {:lang (lang-of args) :text (:text st) :meter (or (:meter st) (word (:meter args)))
                                            :n (inc (:n st 0))}
                                           (select-keys st [:tonos :genus :scale :tuning :mode :tonic :key :stress :final :melisma :seed]))
                                st (-> st (assoc :waiting req :n (:n req)) (dissoc :error))]
                            {:state st :show (shown-of args st) :effects [[:sing req]]}))
                    again (fn [st] (if (:text st) (ask st) {:state st :show (shown-of args st)}))
                    kw? (fn [k] (and (sequential? value) (= k (first value))))]
                (cond
                  (= inlet :task)
                  (cond
                    (not= (:arg value) (:waiting st)) {}          ; the answer to an older request: dropped
                    (:error value)
                    (let [st (-> st (dissoc :waiting) (assoc :error (:error value)))]
                      {:state st :show (shown-of args st) :out [[1 [:error (:error value)]]]})
                    :else
                    (let [{:keys [edn whys accent system] cnt :count} (:value value)
                          tree (clojure.edn/read-string edn)
                          ;; each syllable's accent rules not kept: its why on its note (the analysis layer)
                          ss (vec (filter #(zero? (or (:verse %) 0)) (api/sung-syllables tree)))
                          claims (vec (keep-indexed (fn [i w] (when (and (seq w) (< i (count ss))) {:at (:path (ss i)) :why w})) whys))
                          tree (if (seq claims) (api/prosody-annotate tree claims) tree)
                          st (-> st (dissoc :waiting) (assoc :tree tree :count cnt :system system :broken (count claims)))
                          info {:count cnt :system system :seed (:seed st) :accent accent}]
                      {:state st :show (shown-of args st) :out [[1 info] [0 tree]]}))

                  (kw? :meter) (again (assoc st :meter (word (second value))))
                  (kw? :tonos) (again (-> st (dissoc :mode :tonic :scale :tuning) (assoc :tonos (word (second value)) :genus (or (word (get value 2)) "diatonic"))))
                  (kw? :scale) (again (-> st (dissoc :mode :tonos :genus) (assoc :scale (word (second value)) :tonic (or (word (get value 2)) "E"))
                                          (cond-> (get value 3) (assoc :tuning (word (get value 3))))))
                  (kw? :mode) (again (-> st (dissoc :tonos :genus :scale :tuning) (assoc :mode (word (second value)) :tonic (or (word (get value 2)) "E"))))
                  (kw? :key) (again (-> st (dissoc :tonos :genus :scale :tuning :mode :tonic) (assoc :key (word (second value)))))
                  ;; (German: the stress-height rule — [:stress] the chorales' weight, [:stress 0.8] another, [:stress 0] off)
                  (kw? :stress) (again (let [w (second value)] (if (and (number? w) (zero? w)) (dissoc st :stress) (assoc st :stress (if (number? w) w true)))))
                  (kw? :final) (again (assoc st :final (second value)))
                  (kw? :melisma) (again (assoc st :melisma (second value)))
                  (= value :best) (again (dissoc st :seed))
                  (= value :bang) (again (assoc st :seed (inc (rand-int 1000000))))
                  (= value :clear) {:state {} :show (shown-of args {})}
                  (text-in value) (ask (assoc st :text (text-in value)))
                  :else {})))
   :derive (fn [{:keys [shown args]}]
             (let [short (fn [s n] (if (> (count s) n) (str (subs s 0 (dec n)) "…") s))]
               {:color (cond (:error shown) :kairos (:singing shown) :soft (:sung shown) :accent :else :grid)
                :main (short (str (:main shown "aoidos")) 34)
                :sub (short (str (:sub shown "a text in, its melody out")) 44)}))

   ;; ── view ──
   :view [[:rect {:x 1 :y 1 :w 228 :h 40 :r 4 :stroke :grid :fill :bg}]
          [:circle {:cx 12 :cy 14 :r 4 :fill :$color}]
          [:text {:x 22 :y 17 :size 10 :fill :ink} :$main]
          [:text {:x 8 :y 33 :size 8 :fill :soft} :$sub]]

   ;; ── help ──
   :help {:inlets ["a text (a string, the words of a message, or a text box's tree); [:meter hexameter]; [:tonos :lydian]; [:scale :in :E]; [:mode :dorian :E]; [:key :G]; [:stress]; [:final 0]; [:melisma 1]; bang; :best; :clear"]
          :outlets ["the melody as a tree: each syllable under its note, the accent rules it does not keep as its :why" "{:count :system :accent :seed}, or [:error \"…\"]"]
          :messages [["a text" "sung: the most likely melody"]
                     ["bang" "another melody, drawn by the style (its seed on the right: the same seed, the same melody)"]
                     [":best" "the most likely melody again"]
                     ["[:tonos :lydian] · [:tonos :hyperdorian :chromatic]" "a Greek system and its genus"]
                     ["[:scale :in :E] · [:scale :yo :D :equal]" "a Japanese scale (in, yo, minyo, ryukyu), its tonic, its tuning (pure fifths by default)"]
                     ["[:mode :dorian :E]" "a church mode and its tonic"]
                     ["[:key :G] · [:key :em]" "German: a major or minor key (G by default)"]
                     ["[:stress] · [:stress 0.8] · [:stress 0]" "German: a stressed syllable lower than the notes on either side costs — the chorales' weight, another, off (the default)"]
                     ["[:final 0] · [:melisma 1]" "the degree it ends on · the most notes a syllable"]]
          :try "Click the message: the first line of the Odyssey comes out sung in the Lydian tonos. Click the aoidos box (or send bang) for another melody; send [:melisma 1] for a note a syllable. Show the score's analysis: the syllables whose accent the melody does not keep are red."}})
