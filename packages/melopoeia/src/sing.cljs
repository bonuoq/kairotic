;; SPDX-License-Identifier: MPL-2.0
;; sing~ · a tree with lyrics, sung: Study 75's voice (discussions #467, #536)
;; Part of @kairotic/melopoeia. Written against the Kairotic API (api/…).
;; Nothing is learnt: each syllable (or mora) of the tree becomes its phonemes, in a pronunciation the language's file
;; gives (Greek: attic, koine; Japanese: tokyo sung, tokyo-spoken; German: sung, the stage's, or spoken); each phoneme the targets a formant voice aims at
;; (lang/ipa.edn); the way from one to the next is drawn as curves (tract.mjs), and two Faust programs follow them — a
;; glottal source through four formants (dsp/voice.dsp) and the consonants' breath (dsp/noise.dsp). The whole line is
;; rendered at once (a task, outside its pure logic) and kept as the box's sound (its audio node makes a buffer of it,
;; when it has one or when it is made): :start or bang sings it, :stop stops it. A new tree, pronunciation or tempo renders it again. While it sings, the box shows the syllable
;; sounding and its phonemes: why it sounds as it does.
(let [origins ["npm:@kairotic/melopoeia@0.8.0/dist/melopoeia.mjs" "kairotic/packages/melopoeia/melopoeia.mjs"]
      word (fn [x] (cond (keyword? x) (name x) (symbol? x) (name x) (nil? x) nil :else (str x)))
      sizes {"bass" 0.85 "tenor" 0.95 "alto" 1.05 "soprano" 1.15}
      ;; the language: the box's word, else the tree's voice's (:lang, as text and aoidos write it), else Greek
      lang-of (fn [args st] (or (word (:lang args)) (:tree-lang st) "grc"))
      ;; the notes a tree sings, in seconds: each with the syllable it begins and what follows it in the text
      notes-of (fn [tree bpm]
                 (let [k (/ 60 bpm)
                       ss (into {} (map (juxt :path identity)) (filter #(zero? (or (:verse %) 0)) (api/sung-syllables tree)))
                       evs (filter #(and (= :note (:kind %)) (number? (:pitch %))) (api/tree-events tree))]
                   (mapv (fn [e]
                           (let [s (ss (:path e))]
                             (cond-> {:t (* k (:t e)) :dur (* k (:dur e)) :midi (:pitch e)}
                               s (assoc :syl (str (:syl s)) :accent (some-> (:accent s) name)
                                        :end (cond (:lend s) " / " (contains? #{:t :s nil} (:wordpos s)) " " :else "")))))
                         evs)))
      tree-lang (fn [tree] (let [walk (fn walk [x] (when (vector? x)
                                                     (or (when (and (= :voice (first x)) (map? (second x))) (word (:lang (second x))))
                                                         (some walk (rest x)))))]
                             (walk tree)))
      shown-of (fn [args st]
                 (let [secs (fn [x] (str (/ (js/Math.round (* 10 x)) 10) " s"))]
                   {:error (:error st) :busy (boolean (:waiting st)) :ready (boolean (:syllables st)) :singing (boolean (:now st))
                    :main (str "sing~ " (lang-of args st) " · " (or (:pron st) (word (:pron args)) "") (when-let [v (:voice st)] (str " · " v)))
                    :sub (cond (:error st) (:error st)
                               (:waiting st) "rendering…"
                               (:now st) (let [{:keys [text phonemes]} (:now st)] (str text "  /" (clojure.string/join " " phonemes) "/"))
                               (:syllables st) (str (count (:syllables st)) " syllables · " (secs (:duration st 0)) " · :start sings")
                               :else "a tree with lyrics in")}))
      ;; the audio node: a buffer, played from the start; while it sounds, each syllable reported as it begins
      stop! (fn [node]
              (doseq [t @(:timers node)] (js/clearTimeout t))
              (reset! (:timers node) [])
              (when-let [s @(:src node)] (try (.stop s) (catch :default _ nil)) (reset! (:src node) nil)))
      load! (fn [node snd]
              (stop! node)
              (reset! (:sound node)
                      (when-let [{:keys [samples sr syllables]} snd]
                        (let [sound (samples)
                              buf (.createBuffer (.-context (:out node)) 1 (max 1 (.-length sound)) sr)]
                          (.copyToChannel buf sound 0)
                          {:buf buf :syllables syllables}))))
      play! (fn [node _ at]
              (stop! node)
              (when-let [{:keys [buf syllables]} @(:sound node)]
                (let [ac (.-context (:out node)) s (.createBufferSource ac) at (max (or at 0) (.-currentTime ac))
                      ahead (* 1000 (- at (.-currentTime ac)))]
                  (set! (.-buffer s) buf)
                  (.connect s (:out node))
                  (.start s at)
                  (reset! (:src node) s)
                  (reset! (:timers node)
                          (conj (vec (map-indexed (fn [i y] (js/setTimeout #(api/report! (:id node) [:at i] nil) (+ ahead (* 1000 (:start y)))))
                                                  syllables))
                                (js/setTimeout #(api/report! (:id node) [:at nil] nil) (+ ahead (* 1000 (.-duration buf)))))))))]
  {;; ── about ──
   :class "sing~"
   :license "MPL-2.0"
   :doc "A tree with lyrics, sung (Study 75's voice): the tree of aoidos, of a text box, or any score whose notes carry syllables in; the voice out. Each syllable (or Japanese mora) becomes its phonemes in a pronunciation the language's file gives — Greek: attic (the default) or koine; Japanese: tokyo (sung, the default) or tokyo-spoken; German: sung (the stage pronunciation, Bühnenaussprache: the r rolled, the default) or spoken (the r after a vowel vocalized) —, each phoneme the targets of a formant voice (lang/ipa.edn), and two Faust programs follow the curves drawn between them: a glottal source through four formants and the consonants' breath. Nothing is learnt: every value is data that can be read. The language is the tree's (its voice's :lang), or the box's first word (grc, ja, de). The whole line is rendered when the tree comes, at the tree's tempo (60 if it has none): :start (or bang, or a press) sings it, :stop stops it. While it sings the box shows the syllable sounding and its phonemes. [:pron :koine] another pronunciation; [:voice :alto] a voice of another size (bass, tenor, alto, soprano; or [:size 1.1], 0.8 large … 1.25 small); [:bpm 72] another tempo; [:vibrato 25] (cents), [:ring 0.3] (the singer's formant, 0 … 1), [:noise 1] (the breath's level)."
   :usage "sing~ [grc|ja|de] [pron]"
   :io [1 1]
   :size [220 42]
   :on-press true   ; a press: sing

   ;; ── arguments ──
   :args [[:lang nil] [:pron nil]]

   ;; ── tasks: outside its pure logic ──
   :tasks {:render (fn [req _]
                     (.then (api/import-module origins)
                            (fn [m]
                              (let [{:keys [lang notes pron size fixed noise]} req]
                                (.then (.voice m lang (clj->js notes) (clj->js (into {} (remove (comp nil? val) {:pron pron :size size :fixed fixed :noise noise}))))
                                       (fn [r]
                                         {:sound (.-sound r) :sr (.-sr r) :duration (.-duration r)
                                          :syllables (js->clj (.-syllables r) :keywordize-keys true)}))))))}

   ;; ── logic ──
   :receive (fn [{:keys [inlet value state args]}]
              (let [st (or state {})
                    ;; a message [:k x], x a word or a number (a tree's second is its attributes or a child)
                    kw? (fn [k] (and (sequential? value) (= k (first value))
                                     (let [x (second value)] (or (keyword? x) (symbol? x) (number? x) (and (string? x) (not= k :voice))))))
                    render (fn [st]
                             (if-let [tree (:tree st)]
                               (let [lang (lang-of args st)
                                     bpm (or (:bpm st) (:tempo (api/tree-attrs tree)) 60)
                                     notes (notes-of tree bpm)
                                     fixed (not-empty (select-keys st [:vibrato :ring :jitter]))
                                     req {:lang lang :notes notes :n (inc (:n st 0))
                                          :pron (or (:pron st) (word (:pron args)))
                                          :size (or (:size st) 1.1) :fixed fixed :noise (:noise st)}]
                                 (if (empty? (filter :syl notes))
                                   (let [st (-> st (dissoc :waiting :syllables) (assoc :error "no syllables in this tree"))]
                                     {:state st :show (shown-of args st)})
                                   (let [st (-> st (assoc :waiting req :n (:n req)) (dissoc :error :now))]
                                     {:state st :show (shown-of args st) :effects [[:render req]]})))
                               {:state st :show (shown-of args st)}))]
                (cond
                  (= inlet :task)
                  (cond
                    (not= (:arg value) (:waiting st)) {}          ; the answer to an older request: dropped
                    (:error value) (let [st (-> st (dissoc :waiting) (assoc :error (:error value)))]
                                     {:state st :show (shown-of args st)})
                    :else (let [{:keys [sound sr duration syllables]} (:value value)
                                play? (:play-when-ready st)
                                ;; (the samples behind a function: kept, never printed where the state is shown)
                                snd {:samples (fn [] sound) :sr sr :syllables syllables}
                                st (-> st (dissoc :waiting :play-when-ready) (assoc :syllables syllables :duration duration :sound snd))]
                            {:state st :show (shown-of args st)
                             :effects (cond-> [[:load snd]] play? (conj [:play true]))}))

                  (= inlet :audio)
                  (let [[_ i] value
                        st (if (number? i) (assoc st :now (get (:syllables st) i)) (dissoc st :now))]
                    {:state st :show (shown-of args st)})

                  (#{:start :bang} value) (cond (:syllables st) {:effects [[:play true]]}
                                                (:waiting st) {:state (assoc st :play-when-ready true)}
                                                :else {})
                  (= value :stop) (let [st (dissoc st :now :play-when-ready)] {:state st :show (shown-of args st) :effects [[:stop true]]})
                  (= value :clear) {:state {} :show (shown-of args {}) :effects [[:stop true] [:load nil]]}
                  (kw? :pron) (render (assoc st :pron (word (second value))))
                  (kw? :voice) (let [v (word (second value))]
                                 (if-let [z (sizes v)] (render (assoc st :voice v :size z))
                                         (let [st (assoc st :error (str "voices: " (clojure.string/join ", " (keys sizes))))] {:state st :show (shown-of args st)})))
                  ;; ([:voice x] with x a word is the message above; a tree's voice has attributes or children)
                  (and (kw? :size) (number? (second value))) (render (-> st (dissoc :voice) (assoc :size (api/clamp (second value) 0.8 1.25))))
                  (and (kw? :bpm) (number? (second value))) (render (assoc st :bpm (api/clamp (second value) 10 400)))
                  (and (kw? :vibrato) (number? (second value))) (render (assoc st :vibrato (api/clamp (second value) 0 100)))
                  (and (kw? :ring) (number? (second value))) (render (assoc st :ring (api/clamp (second value) 0 1)))
                  (and (kw? :noise) (number? (second value))) (render (assoc st :noise (api/clamp (second value) 0 2)))
                  ;; a tree in another language forgets the pronunciation asked for the last one
                  (api/tree? value) (let [l (tree-lang value)]
                                      (render (cond-> (assoc st :tree value :tree-lang l) (not= l (:tree-lang st)) (dissoc :pron))))
                  :else {})))
   :derive (fn [{:keys [shown]}]
             (let [short (fn [s n] (if (> (count s) n) (str (subs s 0 (dec n)) "…") s))]
               {:color (cond (:error shown) :kairos (:singing shown) :accent (:busy shown) :soft (:ready shown) :ink :else :grid)
                :main (short (str (:main shown "sing~")) 34)
                :sub (short (str (:sub shown "a tree with lyrics in")) 42)}))

   ;; ── view ──
   :view [[:rect {:x 1 :y 1 :w 218 :h 40 :r 4 :stroke :grid :fill :bg}]
          [:circle {:cx 12 :cy 14 :r 4 :fill :$color}]
          [:text {:x 22 :y 17 :size 10 :fill :ink} :$main]
          [:text {:x 8 :y 33 :size 8 :fill :soft} :$sub]]

   ;; ── audio ──
   :audio {:create (fn [ac b _]
                     (let [out (.createGain ac)
                           node {:outlets [[out 0]] :out out :id (:id b)
                                 :sound (atom nil) :src (atom nil) :timers (atom [])}]
                       (set! (.. out -gain -value) 0.8)
                       (when-let [snd (get-in b [:state :sound])] (load! node snd))   ; rendered before the node was made
                       node))
           :effects {:load (fn [node snd _] (load! node snd))
                     :play play!
                     :stop (fn [node _ _] (stop! node))}
           :dispose (fn [node] (stop! node))}

   ;; ── help ──
   :help {:inlets ["a tree with lyrics (aoidos's, a text box's, a score's); :start or bang; :stop; [:pron :koine]; [:voice :alto]; [:size 1.1]; [:bpm 72]; [:vibrato 25]; [:ring 0.3]; [:noise 1]; :clear"]
          :outlets ["the voice (audio)"]
          :messages [["a tree" "rendered at its tempo, ready to sing"]
                     [":start · bang" "sings it from the start"]
                     [":stop" "stops it"]
                     ["[:pron :koine] · [:pron :tokyo-spoken]" "another pronunciation (grc: attic, koine; ja: tokyo, tokyo-spoken; de: sung, spoken)"]
                     ["[:voice :alto] · [:size 1.1]" "a voice of another size: bass, tenor, alto, soprano; 0.8 large … 1.25 small"]
                     ["[:bpm 72]" "another tempo"]
                     ["[:vibrato 25] · [:ring 0.3] · [:noise 1]" "the vibrato in cents, the singer's formant, the breath's level"]]
          :try "Click the message: aoidos sings the first line of the Odyssey into sing~, which renders it; click sing~ (or send :start) to hear it, with a dac~ after it. Send [:pron :koine] to hear it as in Seikilos's time, [:voice :bass] for a lower voice."}})
