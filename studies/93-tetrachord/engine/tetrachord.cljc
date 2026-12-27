;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 93 · tetrachord: the ladder, as a system of docs/engines.md (Study 91's contract). Four steps, each
;; one a view that can be touched:
;;
;;   0       :mould     what the two voices do over the four notes (moulds.edn, :skeletons)
;;   1–7     :skeleton  the other voice, a note a half bar: suspensions are decided here, prepared and resolved
;;   8–13    :rhythm    a cell a half bar
;;   14–19   :figures   a figure a half bar, for its cell
;;
;; A step chooses among everything the rules allow, which is counted, not estimated. Fixing a place redoes the rest of
;; its step and what lies below it, never what lies above; what is fixed against a rule stays, with a warning.
;;
;; The ladder is Study 89's (core.cljc): it goes down the steps, gives each what the ones above chose and lets none
;; change it. Each step brings its own search (core's :search), because a note, a rhythm or a figure is offered only if
;; it can go on to the end, and says in how many ways.
;;
;; Compiled by Squint to kairotic/tetrachord.mjs (tools/compile.mjs). Pure: no page, no sound. In what follows, s is the
;; system for what is given (tetrachord), r a random source or nil (no seed: the least dear), and an entry one decision
;; of the trace.

(ns tetrachord
  (:require ["../../75-voice/kairotic/edn.mjs" :refer [readEdn readText]]
            ["../../89-elaboration/kairotic/core.mjs" :refer [solve rng]]
            ["../../91-topoi/kairotic/contract.mjs" :refer [matching whyNot]]
            ["../../_shared/packages.mjs" :refer [load]]
            ["./skeleton.mjs" :as S]
            ["./figures.mjs" :as G]))

(def ^:private soft (js-await (load "rules" "soft.mjs")))
(def ^:private line-weights (.defaultWeights soft))

(def ^:private units S/N)
(def ^:private halves "Half bars that move: from a note of the skeleton to the next." (dec units))
(def PLACES {:mould 0 :skeleton 1 :rhythm (+ 1 units) :figures (+ 1 units halves) :end (+ 1 units halves halves)})
(def ^:private cell-names (js/Object.keys G/CELLS))
(def ^:private beam 300)

(defn ^:async loadMoulds
  "The moulds, the figures and the styles; :style, the one in use: the first until another is asked for."
  []
  (let [M (readEdn (js-await (readText (js/URL. "../moulds.edn" js/import.meta.url))))]
    (assoc M :style (nth (:styles M) 0))))

(def ^:private words
  (merge (js/Object.fromEntries (mapv (fn [w] [(:id w) (:doc w)]) (.-SOFT soft)))
         {"inside-the-bar" "The skeleton moves inside a bar, where the figures would."
          "imperfect-after-discord" "A suspension that goes to a perfect consonance: an imperfect one bears it better (Morley)."
          "minor-third-at-the-end" "It ends on a minor 3rd."}))
(def FIGURE_WORDS
  (merge words {"figure" "what the style makes this figure cost"
                "goes-on" "it goes on the way the one before went"
                "in-sequence" "the figure of two half bars before, again"}))

;; ───────── judgements and choices ─────────

(defn- costs "Some costs {rule cost} as claims at a place, each with its rule in words." [parts at in-words]
  (vec (for [[rule cost] (js/Object.entries parts) :when (> (js/Math.abs cost) 1e-9)]
         {:claim "tetrachord/costs" :rule rule :by "engine" :at at :cost cost :why (or (get in-words rule) rule)})))

(defn- refusal [{:keys [rule why]} at]
  {:claim "tetrachord/refused" :rule rule :by "engine" :at at :refused true :why why})

(defn- cheapest "The first of the least dear." [xs]
  (.reduce xs (fn [a b] (if (< (.-cost b) (.-cost a)) b a))))

(defn- by-cost [xs] (.sort (.slice xs) (fn [a b] (- (.-cost a) (.-cost b)))))

(defn- choose "The least dear of some by cost, or one drawn (the cheaper the likelier) when there is a random source." [xs cost r temp]
  (cond (zero? (count xs)) nil
        (nil? r) (.reduce xs (fn [a b] (if (< (cost b) (- (cost a) 1e-9)) b a)))
        :else (let [least (.reduce xs (fn [m x] (js/Math.min m (cost x))) js/Infinity)
                    ws (mapv #(js/Math.exp (/ (- least (cost %)) temp)) xs)
                    n (count xs)]
                (loop [i 0 y (* (r) (S/sum ws))]
                  (if (== i n)
                    (nth xs (dec n))
                    (let [y (- y (nth ws i))]
                      (if (< y 0) (nth xs i) (recur (inc i) y))))))))

(defn- entry
  "An entry of the trace: what was chosen among what; and what was fixed against a rule kept, with its warning. opts:
   :pinned (the id the musician fixed), :r, :warning, :why (said when nothing was chosen), :how (said when something was)."
  [step place chosen alternatives refused {:keys [pinned r warning why how]}]
  (let [there? (fn [x] (== (:id x) pinned))
        broken (and (some? pinned) (not (.some alternatives there?)))
        was (when broken (or (.find refused there?) {:id pinned :label pinned :topos nil :claims []}))
        alternatives (if broken (conj alternatives (assoc was :cost 0 :futures js/undefined)) alternatives)]
    (cond-> {:step step :place place :chosen chosen :by (if (some? pinned) "musician" "engine") :remain (count alternatives)
             :why (cond (some? pinned) "fixed by the musician"
                        (nil? chosen) why
                        how how
                        r "drawn, the cheaper the likelier"
                        :else "the least cost")
             :alternatives alternatives
             :refused (if broken (filterv #(not (there? %)) refused) refused)}
      warning (assoc :warning warning))))

(defn- bar-of "A half bar as the page says it: 1, 1½, 2 …" [t] (str (inc (bit-shift-right t 1)) (if (== 1 (bit-and t 1)) "½" "")))
(defn- short-name "An id without its family, nor its cell." [id] (.replace (.replace id #"^(skeleton|figure)/" "") #"/\w+$" ""))
(defn- pin-at [pins i] (get pins i))

;; ───────── what is given: every line the rules allow ─────────

(def ^:private kept (js/WeakMap.))

(defn- written
  "Every line either set of rules allows for what is given, its facts and the moulds it is an instance of: written once
   for each set of moulds and weights, and kept."
  [M g J]
  (let [style (:style M) moulds (:skeletons M)
        k (js/JSON.stringify [(:mode g) (:line g) (:place g) (:weights style) (:ends style)])]
    (when-not (.has kept moulds) (.set kept moulds (js/Map.)))
    (let [there (.get kept moulds)]
      (when-not (.has there k)
        (.set there k (mapv (fn [l]
                              (let [facts (S/factsOf g (:U l))]
                                (assoc l :facts facts :moulds (mapv :id (matching moulds facts)))))
                            (S/lines g J {:style style}))))
      (.get there k))))

;; ───────── 0: the mould ─────────

(defn- liked? [s id] (.includes (:liked s) id))
(defn- dear "A mould's place: the style's recommendations in their order, then the rest in the file's." [s m]
  (if (liked? s (:id m)) (.indexOf (:liked s) (:id m)) (+ (count (:liked s)) (.indexOf (:skeletons s) m))))

(defn- why-no-mould "Why no line is an instance of a mould: what is given, or the line that comes nearest." [s m]
  (let [{:keys [g all]} s
        asks (:when m)
        about-given (js/Object.fromEntries (filterv (fn [[k _]] (.includes ["mode" "place" "line"] k)) (js/Object.entries asks)))
        given (whyNot about-given {:mode (:mode g) :place (:place g) :line (:degrees g)})]
    (cond (seq given) (.join given "; ")
          (and (seq all) (every? #(seq (whyNot asks (:facts %))) (.slice all 0 400)))
          (str "no line here has it ("
               (.join (mapv (fn [[k v]] (str k " " (if (js/Array.isArray v) (.join (.slice v 1) " or ") v))) (js/Object.entries asks)) ", ") ")")
          :else "another mould, before it, has its lines")))

(defn- mould-step [s {:keys [off pins r]}]
  (let [on (filterv #(not (.includes off (:id %))) (:skeletons s))
        lines-of (js/Map. (mapv (fn [m] [(:id m) #js []]) on))
        ;; a line's mould: the first that serves it and is on ("no mould" serves what no other does)
        _ (doseq [l (:all s)]
            (when-let [id (.find (:moulds l) (fn [id] (.has lines-of id)))]
              (.push (.get lines-of id) l)))
        ;; (in the style's order; a seed draws, the first ones the likelier)
        moulds (vec (sort-by #(dear s (:m %))
                             (mapv (fn [m] (let [ls (.get lines-of (:id m))] {:id (:id m) :m m :ls ls :best (cheapest ls)}))
                                   (filterv #(pos? (count (.get lines-of (:id %)))) on))))
        none (filterv #(zero? (count (.get lines-of (:id %)))) on)
        at [["mould" 0]]
        asked (pin-at pins 0)
        mine (.find moulds (fn [x] (== (:id x) asked)))
        mould (cond mine mine asked nil :else (choose moulds #(dear s (:m %)) r (* 2 (:temp s))))]
    {:moulds moulds :mould mould
     :entry (entry "mould" {:id "0" :label "the mould"} (cond mould (:id mould) asked asked :else nil)
                   (mapv (fn [{:keys [id m ls best]}]
                           (let [c (dear s m)]
                             {:id id :label (short-name id) :topos id :cost c :futures (str (count ls))
                              :claims [{:claim "tetrachord/costs" :rule (if (liked? s id) "style/recommends" "style/order") :by "engine" :at at :cost c
                                        :why (str (:why m) " " (count ls) " lines; the least dear: " (.join (mapv (:nm s) (:U best)) " "))}]}))
                         moulds)
                   (mapv (fn [m] {:id (:id m) :label (short-name (:id m)) :topos (:id m)
                                  :claims [(refusal {:rule "mould/when" :why (why-no-mould s m)} at)]})
                         none)
                   {:pinned asked :r r :why "no mould and no line: the rules leave nothing"
                    :warning (when (and asked (not mine)) (str "no line here is an instance of " asked))})}))

;; ───────── 1–7: the skeleton ─────────

(defn- against
  "What the rules say against a note: of the sets asked, the first that has something to say, if both must accept it; else
   the first one's, when none accepts it."
  [s before t c]
  (let [whys (mapv #((get (:J s) %) before t c) (:sets s))]
    (cond (== (:rules s) "both") (or (.find whys (fn [w] (some? w))) nil)
          (every? some? whys) (nth whys 0)
          :else nil)))

(defn- group "Some lines by their note at t: a js/Map, the notes in the order they come." [lines t]
  (let [out (js/Map.)]
    (doseq [l lines]
      (let [c (aget (.-U l) t) had (.get out c)]
        (if had (.push had l) (.set out c #js [l]))))
    out))

(defn- sets-of [lines]
  (let [out (js/Set.)] (doseq [l lines] (doseq [x (.-sets l)] (.add out x))) (js/Array.from out)))

(defn- find-pool
  "The lines that keep what is fixed: the mould's; if it has none, any the rules allow; if they allow none, any at all."
  [s mould fixed]
  (let [ts (js/Object.keys fixed) pins (pos? (count ts))
        keeps (fn [l] (.every ts (fn [t] (== (aget (.-U l) t) (aget fixed t)))))
        mine (if mould (.filter (:ls mould) keeps) [])]
    (if (or (seq mine) (not pins))
      {:pool mine :from "mould"}
      (let [any (.filter (:all s) keeps)]
        (if (seq any)
          {:pool any :from "rules"}
          {:pool (S/lines (:g s) (:J s) {:rules (:rules s) :fixed fixed :free true :style (:style s)}) :from "free"})))))

(defn- skeleton-step [s {:keys [pins r]} mould]
  (let [{:keys [g nm codes style]} s
        asked (mapv #(pin-at pins (+ (:skeleton PLACES) %)) (range units))
        fixed (js/Object.fromEntries (keep-indexed (fn [t id] (when (some? id) (let [c (.get (:code-at s) id)] (when (some? c) [t c])))) asked))
        {:keys [pool from]} (find-pool s mould fixed)
        line (choose pool #(.-cost %) r (:temp s))
        U (when line (:U line))]
    (loop [t 0 here (if U pool []) legal (if U (:all s) []) entries []]
      (if (== t units)
        {:line line :U U :from from :entries entries}
        (let [at [["unit" t]] before (if U (.slice U 0 t) []) pinned (aget fixed t)
              ways (group here t) allowed (group legal t)
              alternatives (by-cost (mapv (fn [[c ls]]
                                            (let [parts (S/costParts g before t c style)]
                                              {:id (nm c) :label (nm c) :topos (if (and mould (== from "mould")) (:id mould) nil)
                                               :cost (S/sum parts) :futures (str (count ls)) :sets (sets-of ls) :claims (costs parts at words)}))
                                          (js/Array.from ways)))
              ;; (what the mould or the way on refuses, not only the rules: in a pool with a note fixed, what it leaves out)
              refused (mapv (fn [c]
                              {:id (nm c) :label (nm c) :topos nil
                               :claims [(refusal (or (when U (against s before t c))
                                                     {:rule "skeleton/way-on"
                                                      :why (cond (some? pinned) "the musician fixed another note here"
                                                                 (and mould (.has allowed c)) (str "the rules allow it, but it leaves " (:id mould))
                                                                 :else "nothing follows it to the end")})
                                                 at)]})
                            (filterv #(not (.has ways %)) codes))
              broken (when (and U (some? pinned)) (against s before t pinned))
              warning (cond (and (some? (nth asked t)) (nil? pinned)) (str (nth asked t) " is not a note of this mode, or is out of range")
                            (nil? pinned) nil
                            (nil? U) "nothing goes with it"
                            broken (str (:rule broken) ": " (:why broken))
                            (and mould (not (== from "mould"))) (str "it leaves the mould " (:id mould))
                            :else nil)
              c (when U (nth U t))]
          (recur (inc t)
                 (if U (.get ways c) [])
                 (or (.get allowed c) [])
                 (conj entries (entry "skeleton" {:id (str (+ (:skeleton PLACES) t)) :label (str (bar-of t) " · " (nm (nth (:units g) t)))}
                                      (cond U (nm c) (some? pinned) (nm pinned) :else nil)
                                      alternatives refused
                                      {:pinned (when (some? pinned) (nm pinned)) :r r :warning warning :why "nothing goes with what is fixed"}))))))))

;; ───────── 8–13: the rhythm ─────────

(defn- fits? "Is there a figure of this rhythm that no rule refuses?" [options cell]
  (.some options (fn [o] (and (== (.-cell o) cell) (nil? (.-refused o))))))

(defn- rhythms-of
  "Every rhythm a chain of figures can carry (the figures alive at each half bar, carried on), with what it costs.
   cell-pins: the cells the musician fixed, kept even where no figure has them."
  [s options cell-pins]
  (let [out #js []
        go (fn go [cells before]
             (let [t (count cells)]
               (if (== t halves)
                 (when (.some before (fn [p] (G/follows p "H")))
                   (.push out {:cells cells :cost (S/sum (G/rhythmParts cells (:density s) (:cells (:style s))))}))
                 (doseq [cell (let [p (nth cell-pins t nil)] (if (some? p) (filterv #(== % p) cell-names) cell-names))]
                   ;; (the figures of t − 1 that can go on into this cell are the only ones that count from here)
                   (let [alive (if (or (nil? before) (.some before (fn [p] (G/follows p cell))))
                                 (.filter (nth options t) (fn [o] (and (== (.-cell o) cell) (nil? (.-refused o)))))
                                 [])]
                     (cond (seq alive) (go (conj cells cell) alive)
                           (some? (nth cell-pins t nil)) (go (conj cells cell) [{:ties false :last 4 :codes []}])))))))]
    (go [] nil)
    out))

(defn- rhythm-step [s {:keys [off pins r]} U]
  (let [{:keys [g style density]} s
        figures (filterv #(not (.includes off (:id %))) (:figures s))
        options (if U (vec (map-indexed (fn [t ctx] (G/optionsAt g U t ctx figures style)) (G/contextOf g U))) [])
        cell-pins (mapv #(pin-at pins (+ (:rhythm PLACES) %)) (range halves))
        rhythms (if U (rhythms-of s options cell-pins) [])
        rhythm (choose rhythms #(.-cost %) r (/ (:temp s) 2))]
    (loop [t 0 here (if rhythm rhythms []) entries []]
      (if (== t halves)
        {:options options :rhythm rhythm :entries entries}
        (let [at [["half-bar" t]] p (nth cell-pins t)
              with (fn [cell] (.filter here (fn [x] (== (aget (.-cells x) t) cell))))
              alternatives (by-cost (vec (for [cell cell-names :let [xs (with cell)] :when (seq xs)]
                                           (let [best (cheapest xs)]
                                             {:id cell :label cell :topos nil :cost (:cost best) :futures (str (count xs))
                                              :claims (costs (G/rhythmParts (:cells best) density (:cells style)) at G/RHYTHM_WORDS)}))))
              refused (if rhythm
                        (mapv (fn [cell]
                                {:id cell :label cell :topos nil
                                 :claims [(refusal {:rule "rhythm/figure"
                                                    :why (cond (some? p) "the musician fixed another rhythm here"
                                                               (fits? (nth options t) cell) "no figure ties it to what is beside it"
                                                               :else "no figure of this rhythm fits here")}
                                                   at)]})
                              (filterv (fn [cell] (not (.some alternatives (fn [a] (== (:id a) cell))))) cell-names))
                        [])
              warning (cond (nil? p) nil
                            (nil? rhythm) "nothing goes with it"
                            (not (fits? (nth options t) p)) "rhythm/figure: no figure of this rhythm fits here"
                            :else nil)
              chosen (cond rhythm (nth (:cells rhythm) t) (some? p) p :else nil)]
          (recur (inc t) (if rhythm (with chosen) [])
                 (conj entries (entry "rhythm" {:id (str (+ (:rhythm PLACES) t)) :label (bar-of t)} chosen alternatives refused
                                      {:pinned p :r r :warning warning :why "there is no skeleton to move, or nothing goes with what is fixed"}))))))))

;; ───────── 14–19: the figures ─────────

(defn- struck-by "A line's notes as steps, each once until it moves, with some more after them." [struck codes]
  (let [out (.slice struck)]
    (doseq [c codes] (when-not (== (aget out (dec (.-length out))) (S/D c)) (.push out (S/D c))))
    out))

(defn- direction [o] (let [shape (.-shape o)] (js/Math.sign (- (aget shape (dec (.-length shape))) (aget shape 0)))))

(defn- figure-parts "What a figure costs at t after those before it (spans), over the line they make (struck), by rule." [s o t spans struck]
  (let [{:keys [figures figure-cost]} (:style s)
        parts {"figure" (get figures (.-mould o) figure-cost)}
        line (.slice struck)
        before (when (> t 0) (nth spans (dec t))) before-that (when (> t 1) (nth spans (- t 2)))]
    (doseq [c (.-codes o)]
      (let [d (S/D c)]
        (when-not (== (aget line (dec (.-length line))) d)
          (doseq [[k x] (js/Object.entries (.melodicParts soft line d line-weights))]
            (aset parts k (+ (get parts k 0) (* 0.3 x))))
          (.push line d))))
    (when (and before (not (== 0 (direction before))) (== (direction before) (direction o))) (aset parts "goes-on" -0.2))
    (when (and before-that (== (.-id before-that) (.-id o))) (aset parts "in-sequence" -0.4))
    parts))

(defn- chains-of
  "Whole diminutions, a figure a half bar (nil where none fits), the least dear first: at each half bar the best so far
   go on (beam of them), so with fewer ways than that these are all of them."
  [s U by-half]
  (loop [t 0 best [{:spans [] :struck [] :cost 0}]]
    (if (== t halves)
      best
      (let [out #js [] here (nth by-half t)]
        (doseq [b best]
          (if (seq here)
            (doseq [o here]
              (.push out {:spans (conj (.-spans b) o) :struck (struck-by (.-struck b) (.-codes o))
                          :cost (+ (.-cost b) (S/sum (figure-parts s o t (.-spans b) (.-struck b))))}))
            (.push out {:spans (conj (.-spans b) nil) :struck (struck-by (.-struck b) [(nth U t)]) :cost (.-cost b)})))
        (recur (inc t) (.slice (by-cost out) 0 beam))))))

(defn- next-cell "The cell a half bar goes on into: the next one's, or the last note." [rhythm t]
  (if (< (inc t) halves) (nth (:cells rhythm) (inc t)) "H"))

(defn- ways-on
  "At each half bar, its figures of the rhythm's cell and in how many ways each can go on to the end: from the last one
   back. A tie only asks something of the next half bar's cell, so the ways on are those of the next half bar, all of
   them; where nothing fits, the note stays as the skeleton has it, and what follows goes on."
  [options rhythm figure-pins]
  (loop [t (dec halves) after 1 out []]
    (if (< t 0)
      out
      (let [here (.filter (nth options t) (fn [o] (== (:cell o) (nth (:cells rhythm) t))))
            p (nth figure-pins t)
            ;; (read now, not when ok is called: a loop's own names go on changing under a function kept for later)
            next (next-cell rhythm t)
            ok (fn [o] (if (some? p) (== (:id o) p) (and (nil? (:refused o)) (G/follows o next))))
            n (count (.filter here ok))]
        (recur (dec t) (if (pos? n) (* n after) after) (into [{:here here :ok ok :after after}] out))))))

(def ^:private untied {:rule "surface/tie" :why "a note is not tied to a longer one, nor an eighth tied"})

(defn- figure-step [s {:keys [pins r]} U options rhythm]
  (let [figure-pins (mapv #(pin-at pins (+ (:figures PLACES) %)) (range halves))
        ways (if rhythm
               (ways-on options rhythm figure-pins)
               (mapv (fn [_] {:here [] :ok (fn [] false) :after 0}) (range halves)))
        ;; (with no seed, the figures of the least dear whole diminution; with one, each is drawn after those before it)
        whole (when (and U (nil? r)) (nth (chains-of s U (mapv (fn [{:keys [here ok]}] (.filter here ok)) ways)) 0))]
    (loop [t 0 spans [] struck [] entries []]
      (if (== t halves)
        {:spans spans :entries entries}
        (let [at [["half-bar" t]] p (nth figure-pins t)
              {:keys [here ok after]} (nth ways t)
              judged (mapv (fn [o]
                             (let [parts (figure-parts s o t spans struck)
                                   one {:id (:id o) :label (str (short-name (:id o)) " · " (.join (:names o) " ")) :topos (:mould o)}]
                               (if (ok o)
                                 {:o o :cost (S/sum parts) :alternative (assoc one :cost (S/sum parts) :futures (str after) :claims (costs parts at FIGURE_WORDS))}
                                 {:o o :refused (assoc one :claims [(refusal (cond (:refused o) (:refused o)
                                                                                   (some? p) {:rule "figures/fixed" :why "the musician fixed another figure here"}
                                                                                   :else untied)
                                                                             at)])})))
                           here)
              left (by-cost (filterv :alternative judged))
              pick (if whole
                     (.find left (fn [x] (== (:o x) (nth (:spans whole) t))))
                     (choose left #(.-cost %) r (:temp s)))
              o (if pick (:o pick) nil)
              warning (cond (nil? p) nil
                            (not (.some here (fn [x] (== (:id x) p)))) "it does not serve this half bar, or its rhythm"
                            (nil? o) nil
                            (:refused o) (str (:rule (:refused o)) ": " (:why (:refused o)))
                            (not (G/follows o (next-cell rhythm t))) (str (:rule untied) ": " (:why untied))
                            :else nil)]
          (recur (inc t) (conj spans o)
                 (if U (struck-by struck (if o (:codes o) [(nth U t)])) struck)
                 (conj entries (entry "figures" {:id (str (+ (:figures PLACES) t)) :label (bar-of t)} (cond o (:id o) (some? p) p :else nil)
                                      (mapv :alternative left) (vec (keep :refused judged))
                                      {:pinned p :r r :warning warning :how (when whole "in the least dear way through the whole")
                                       :why "no figure fits: the note stays as the skeleton has it"}))))))))

;; ───────── the voice, and the whole ladder ─────────

(defn- surface
  "The other voice as it sounds, in eighths: [{:code :name :midi :on :len :half}], a note held across half bars one note.
   spans: the figure of each half bar, or nil, where the note stays."
  [s U rhythm spans]
  (let [out #js []
        add (fn [c on len half] (S/tie out {:code c :name ((:nm s) c) :midi (S/midi (:K s) c) :on on :len len :half half}))]
    (dotimes [t halves]
      (if-let [o (nth spans t)]
        (reduce (fn [on j]
                  (let [len (nth (get G/CELLS (:cell o)) j)] (add (nth (:codes o) j) on len t) (+ on len)))
                (* 4 t) (range (count (get G/CELLS (:cell o)))))
        (add (nth U t) (* 4 t) 4 t)))
    (add (nth U halves) (* 4 halves) 8 halves)
    out))

(defn- held "A skeleton as notes, one held across half bars one note." [s U]
  (surface s U nil (vec (repeat halves nil))))

(defn- step-of
  "A step of the ladder: its id, what it decides, and its search, given what the steps above chose (above, a step's id →
   its choice) and {:off :pins :r}. → {:choice (what the steps below and the tree read) :entries}."
  [id doc search]
  {:id id :doc doc
   :search (fn [{:keys [style fixed]} {:keys [pins r]}]
             (let [above (fn [step] (nth (get fixed step) 0))
                   {:keys [choice entries]} (search above {:off (:off style) :pins (or pins {}) :r (or r nil)})]
               {:chosen [choice] :trace entries}))})

(defn- ladder "The four steps over what is given, s." [s]
  [(step-of "mould" "What the two voices do over the four notes."
            (fn [_ with] (let [{:keys [moulds mould entry]} (mould-step s with)] {:choice {:moulds moulds :mould mould} :entries [entry]})))
   (step-of "skeleton" "The other voice, a note a half bar."
            (fn [above with] (let [{:keys [line U from entries]} (skeleton-step s with (:mould (above "mould")))]
                               {:choice {:line line :U U :from from} :entries entries})))
   (step-of "rhythm" "A cell a half bar."
            (fn [above with] (let [{:keys [options rhythm entries]} (rhythm-step s with (:U (above "skeleton")))]
                               {:choice {:options options :rhythm rhythm} :entries entries})))
   (step-of "figures" "A figure a half bar, for its cell."
            (fn [above with] (let [{:keys [options rhythm]} (above "rhythm")
                                   {:keys [spans entries]} (figure-step s with (:U (above "skeleton")) options rhythm)]
                               {:choice {:spans spans} :entries entries})))])

(defn- run
  "The ladder gone down (Study 89's solve). opts: :off (moulds and figures switched off), :pins {place id}, :seed. → the
   trace, an entry a place; and beside its entries :voice (what sounds), :skeleton, :at (what the tree reads)."
  [s opts]
  (let [{:keys [off pins seed]} opts
        with {:pins (or pins {}) :r (if (nil? seed) nil (rng seed))}
        steps (ladder s)
        {:keys [chosen trace]} (solve {:given s :steps steps} {:off (or off [])}
                                      ;; (one random source for all: each step draws after the one above)
                                      (js/Object.fromEntries (mapv (fn [step] [(:id step) with]) steps)))
        [{:keys [moulds mould]}] (:mould chosen)
        [{:keys [line U from]}] (:skeleton chosen)
        [{:keys [options rhythm]}] (:rhythm chosen)
        [{:keys [spans]}] (:figures chosen)]
    (js/Object.assign trace
                      {:voice (if U (surface s U rhythm spans) nil)
                       :at {:moulds moulds :mould mould :line line :opts options :rhythm rhythm :spans spans :from from}
                       :skeleton (if U {:U U :sets (:sets line) :cost (:cost line) :facts (S/factsOf (:g s) U) :names (mapv (:nm s) U)} nil)})))

;; ───────── the tree of options ─────────

(defn- varied
  "One of each kind first, then the rest: branches side by side should differ in what matters."
  [xs kind]
  (let [seen (js/Set.) firsts #js [] others #js []]
    (doseq [x xs] (let [k (kind x)] (.push (if (.has seen k) others firsts) x) (.add seen k)))
    (.concat firsts others)))

(defn- cut "The first n, the chosen one always among them." [xs n chosen?]
  (let [top (.slice xs 0 n) c (.find xs chosen?)]
    (if (and c (not (.includes top c))) (conj (.slice top 0 (dec n)) c) top)))

(defn- dearest "The three rules that cost most, in words." [parts in-words]
  (.join (mapv #(.replace (or (get in-words (:rule %)) (:rule %)) #"\.$" "")
               (.slice (vec (sort-by #(- (:cost %)) (costs parts [] in-words))) 0 3))
         "; "))

(defn- pins-of [from ids] (js/Object.fromEntries (map-indexed (fn [t id] [(+ from t) id]) ids)))

(defn- mould-level [s {:keys [moulds mould]}]
  {:step "mould" :total (count moulds)
   :nodes (mapv (fn [x] {:id (:id x) :label (short-name (:id x)) :pins {0 (:id x)} :chosen (== x mould) :recommended (liked? s (:id x))
                         :why (:why (:m x)) :ways (count (:ls x)) :notes (held s (:U (:best x)))})
                moulds)})

(defn- skeleton-level [s {:keys [mould line]} show]
  (let [{:keys [g nm style]} s
        same (fn [l] (.every (:U l) (fn [c t] (== c (nth (:U line) t)))))
        ls (by-cost (if mould (:ls mould) []))
        ls (if (.some ls same) ls (conj ls line))
        least (nth ls 0)
        moves (fn [U t] (and (< (inc t) units) (not (== (nth U (inc t)) (nth U t)))))]
    {:step "skeleton" :total (count ls)
     :nodes (mapv (fn [l]
                    (let [U (:U l) parts {}]
                      (dotimes [t units]
                        (doseq [[k x] (js/Object.entries (S/costParts g (.slice U 0 t) t (nth U t) style))]
                          (aset parts k (+ (get parts k 0) x))))
                      {:id (.join (mapv nm U) " ")
                       :label (.join (mapv (fn [t] (if (moves U t) (str (nm (nth U t)) "·" (nm (nth U (inc t)))) (nm (nth U t)))) S/STRONG) " ")
                       :pins (pins-of (:skeleton PLACES) (mapv nm U)) :chosen (same l) :recommended (== l least) :sets (:sets l)
                       :why (dearest parts words) :notes (held s U)}))
                  (cut (varied ls (fn [l] (.join (mapv #(nth (:U l) %) S/STRONG)))) show same))}))

(defn- rhythm-level [s {:keys [opts rhythm]} show]
  (let [{:keys [density style]} s
        said (.join (:cells rhythm))
        alike (fn [x] (== (.join (:cells x)) said))
        rs (by-cost (rhythms-of s opts []))
        calm (nth rs 0 nil)
        rs (if (.some rs alike) rs (conj rs rhythm))
        notes (fn [x] (.reduce (:cells x) (fn [a cell] (+ a (count (get G/CELLS cell)))) 0))]
    {:step "rhythm" :total (count rs)
     :nodes (mapv (fn [x]
                    (let [cells (:cells x) id (.join cells " ")]
                      {:id id :label id :pins (pins-of (:rhythm PLACES) cells) :chosen (alike x) :recommended (== x calm)
                       :why (dearest (G/rhythmParts cells density (:cells style)) G/RHYTHM_WORDS) :cells (mapv #(get G/CELLS %) cells)}))
                  (cut (varied rs notes) show alike))}))

(defn- figures-level [s {:keys [line opts rhythm spans]} show]
  (let [U (:U line)
        by-half (vec (map-indexed (fn [t os] (.filter os (fn [o] (and (== (:cell o) (nth (:cells rhythm) t)) (nil? (:refused o)) (G/follows o (next-cell rhythm t)))))) opts))
        id-of (fn [spans] (.join (mapv #(if % (:id %) "") spans) " "))
        mine (id-of spans)
        mine? (fn [x] (== (id-of (:spans x)) mine))
        cs (chains-of s U by-half)
        cheap (nth cs 0)
        cs (if (.some cs mine?) cs (conj cs {:spans spans :cost 0}))
        figures (fn [x] (.join (.sort (mapv #(if % (:mould %) "") (:spans x)))))
        label (fn [x] (.join (vec (distinct (mapv #(.replace (short-name (:id %)) "+" " ") (filterv #(and % (not (== (:mould %) "figure/held"))) (:spans x))))) ", "))]
    {:step "figures" :total (js/Math.max (count cs) (reduce (fn [a os] (* a (js/Math.max 1 (count os)))) 1 by-half))
     :nodes (mapv (fn [x]
                    (let [said (label x)]
                      {:id (id-of (:spans x)) :label (if (== said "") "held" said)
                       :pins (js/Object.fromEntries (vec (keep-indexed (fn [t o] (when o [(+ (:figures PLACES) t) (:id o)])) (:spans x))))
                       :chosen (mine? x) :recommended (== x cheap)
                       :why (.join (vec (keep-indexed (fn [t o] (when o (str (bar-of t) " " (.join (:names o) " ")))) (:spans x))) ", ")
                       :notes (surface s U rhythm (:spans x))}))
                  (cut (varied cs figures) show mine?))}))

(defn- tree
  "The tree of what can be chosen, as far as a trace has gone: a level a step, each with its branches — the moulds, the
   mould's skeletons, the skeleton's rhythms, the rhythm's diminutions — [{:step :total :nodes [{:id :label :pins (what
   choosing it fixes, over the branches it hangs from) :chosen :recommended :why :ways :notes | :cells}]}]. :more, how many
   branches to show at each level. What the style recommends comes first; the branch the trace took is always there."
  [s trace opts]
  (let [at (:at trace) show (fn [step] (get (:more opts) step 6))]
    (cond-> [(mould-level s at)]
      (:line at) (conj (skeleton-level s at (show "skeleton")))
      (:rhythm at) (conj (rhythm-level s at (show "rhythm")) (figures-level s at (show "figures"))))))

;; ───────── the system ─────────

(defn tetrachord
  "The system for what is given (skeleton.cljc, givenOf: {:mode :line :place}): :rules, which set writes the skeleton
   (\"counterpoint\", \"partimento\", \"either\", or \"both\": the lines that both accept); :density, how busy the surface is.
   What is not said is the style's. A style refuses little: it recommends, and what it does not recommend is still there."
  [M spec]
  (let [style (:style M)
        {:keys [rules density temp]} (merge {:temp 0.8 :rules (:skeleton style) :density (:density style)} spec)
        g (S/givenOf spec) K (:K g) J (S/judges g style)
        nm (fn [c] (S/name K c))
        codes (S/candidates g)
        sets (if (or (== rules "either") (== rules "both")) S/RULE_SETS [rules])
        all (filterv (fn [l] (if (== rules "both") (== (count (:sets l)) 2) (.some sets (fn [x] (.includes (:sets l) x))))) (written M g J))
        s {:style style :rules rules :density density :temp temp :g g :K K :J J :nm nm :codes codes :sets sets :all all
           :code-at (js/Map. (mapv (fn [c] [(nm c) c]) codes))
           :skeletons (:skeletons M) :figures (:figures M) :liked (or (:recommends style) [])}
        by-set (fn [k] (count (filterv #(== (.join (:sets %) "+") k) all)))]
    {:id "tetrachord" :title "Four notes going down"
     :given (str (.join (:names g) " ") ", " (:degrees g) " in " (.-tonic K) " " (:mode g) ", in the " (if (== (:place g) "above") "upper" "lower") " voice")
     :moment nil :pins true :topoi (.concat (:skeletons M) (:figures M))
     :run (fn [opts] (run s opts)) :tree (fn [trace opts] (tree s trace opts))
     :g g :lines (count all) :style style
     :notes (vec (map-indexed (fn [i c] {:code c :name (nm c) :midi (S/midi K c) :on (* 8 i) :len 8}) (:codes g)))
     :bySet {"counterpoint" (by-set "counterpoint") "partimento" (by-set "partimento") "counterpoint+partimento" (by-set "counterpoint+partimento")}}))

(def skeleton "The skeleton's functions (skeleton.cljc), for whoever imports this file." S)
(def diminution "The figures' (figures.cljc)." G)
