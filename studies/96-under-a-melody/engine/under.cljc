;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 96 · under: a modulation under a given melody (discussions #731, #353).
;;
;; The chords, the keys and what is read again as what are Study 95's: Reger's habits, and IJzerman's enharmonies when
;; they are asked for. What is new is that they have to fit a melody. A melody is cut into slots, a
;; quarter each; at some of them, the marks, the chord may change, so that one long note can have several chords. A chord starts under a note that is its
;; own; a note on a weak quarter, come to and left by step, may pass over a chord that is held.
;;
;;   a slot      {:midi :strong :note (which note of the melody) :weak (the note is a quarter at most, on a weak one)}
;;   a door      where the way comes into its last key for good: a slot, and a chord read again: "C iii = D ii"
;;   an id       what a slot does: "=" holds the chord; "C ii", "C iii = D ii" start one; "D V 6/4" starts a V with
;;               its 6/4, for a note of the tonic over the dominant
;;   a way       {:chords [{:slot :len :place {:in :as} :six-four :door}] :cost :number (how many chords)}
;;
;; Everything is counted exactly, slot by slot, over a graph with a state for each reading reached: whether it was just
;; read again, how many times the way has turned, whether it has come through its door, whether it has its cadence.

(ns under
  (:require ["../../95-modulation/kairotic/ways.mjs" :as w]
            ["../../95-modulation/kairotic/sound.mjs" :as s]
            ["../../89-elaboration/kairotic/tonal.mjs" :as t]))

;; ───────── the melody ─────────

(defn slots "A melody as slots, one a quarter. notes [{:midi :quarters :strong [bool a quarter]}]." [notes]
  (vec (mapcat (fn [[n x]] (mapv (fn [k] {:midi (:midi x) :note n :first (== k 0) :strong (js/Boolean (nth (:strong x) k false))
                                          :weak (and (== (:quarters x) 1) (not (nth (:strong x) 0)))})
                                 (range (:quarters x))))
               (map-indexed vector notes))))

(defn marks
  "Where the chord may change: \"quarter\" at each quarter, \"note\" at each note, \"strong\" at the strong quarters; and
   always at the last note, for the cadence. toggled: slots whose mark the musician has turned over."
  [ss rhythm toggled]
  (let [last-note (:note (.at ss -1))]
    (vec (map-indexed (fn [i x] (let [m (or (and (:first x) (== (:note x) last-note)) (case rhythm "note" (:first x) "strong" (:strong x) true))]
                                  (if (and (> i 0) (.includes (or toggled []) i)) (not m) m)))
                      ss))))

(def ^:private pcs-of (mapv (fn [x] (mapv t/fifths_pc (s/tones (:chord x)))) w/nodes))
(defn- in-chord? [i midi] (.includes (aget pcs-of i) (mod midi 12)))
(def ^:private tonic-chord
  "For each node, the tonic of its key: what a 6/4 over its V sounds." (mapv (fn [x] (w/tonic_of (:key x))) w/nodes))

(defn- step? [a b] (let [d (js/Math.abs (- a b))] (and (> d 0) (< d 3))))
(defn passing "Which slots may be a note foreign to a chord that is held: a weak quarter, come to and left by step." [ss]
  (mapv (fn [x] (let [a (.findLast ss (fn [y] (== (:note y) (dec (:note x))))) b (.find ss (fn [y] (== (:note y) (inc (:note x)))))]
                  (js/Boolean (and a b (:weak x) (step? (:midi a) (:midi x)) (step? (:midi x) (:midi b))))))
        ss))

(defn- signature "The sharps of a key." [k tonic] (if (== (:mode k) "minor") (- tonic 3) tonic))
(defn destinations
  "The keys the last note can close in: the ones whose tonic chord has it, each written as near as can be to the first,
   the ones with most notes in common before."
  [from midi]
  (let [k (w/read_name from) best {}]
    (doseq [x w/nodes :when (and (:tonic x) (not (== (:key x) from)) (in-chord? (w/tonic_of (:key x)) midi))]
      (let [id (str (:mode x) (t/fifths_pc (:tonic-at x))) had (get best id)
            far (fn [y] (+ (* 100 (js/Math.abs (- (:tonic-at y) (:tonic k)))) (js/Math.abs (:tonic-at y))))]
        (when (or (nil? had) (< (far x) (far had))) (aset best id x))))
    (->> (js/Object.values best)
         (filterv (fn [x] (not (and (== (:mode x) (:mode k)) (== (t/fifths_pc (:tonic-at x)) (t/fifths_pc (:tonic k)))))))
         (sort-by (fn [x] (+ (js/Math.abs (- (signature x (:tonic-at x)) (signature k (:tonic k)))) (if (== (:mode x) (:mode k)) 0 0.5))))
         (mapv :key))))

;; ───────── the graph ─────────

(def ^:private six " 6/4")
(defn- reading-text [i] (let [x (aget w/nodes i)] (str (:key x) " " (:degree x))))

(defn id-place "\"C iii = D ii\" → {:in [\"C\" :iii] :as [\"D\" :ii]}; with :six-four." [id]
  (let [f (.endsWith id six) p (w/read_id (if f (.slice id 0 (- (count six))) id))] (if f (assoc p :six-four true) p)))
(defn place-id [p] (str (w/place_id p) (if (:six-four p) six "")))

(defn- solve
  "The graph of every way under a melody. q as world's; loose: the slots whose pin may break a rule."
  [H q loose]
  (let [{:keys [slots marks from to turns enharmonic off pins door number by-number]} q
        T (count slots) R (or turns 1) pins (or pins {}) goal (w/tonic_of to) goal-key to
        E (w/edges H {:off off :enharmonic enharmonic :goal-at (:tonic-at (aget w/nodes goal))}) must? (:must? E)
        pass (passing slots) counting (or by-number (some? number))
        moves-memo (js/Map.)
        ;; out of reading i, as f says (0 just read again, 1 not, 2 the first tonic): [to, read again as or -1, cost, broken]
        moves (fn [i f]
                (let [k (+ (* i 3) f)]
                  (when-not (.has moves-memo k)
                    (let [out []]
                      (doseq [[j c b] ((:steps E) i (== f 2) (> f 0))]
                        (when-not (must? j) (.push out [j -1 c b (reading-text j)]))
                        (doseq [[q2 c2 b2] ((:agains E) j false)] (.push out [j q2 (+ c c2) (or b b2) (str (reading-text j) " = " (reading-text q2))])))
                      (.set moves-memo k {:all out :kept (.filter out (fn [m] (nil? (aget m 3))))})))
                  (.get moves-memo k)))
        ;; a state: its reading, f, turns made, through the door?, its cadence?, a 6/4 to resolve?, how many chords
        key-of (fn [i f r home arr sf n] (+ i (* 4096 (+ f (* 3 (+ r (* 8 (+ home (* 2 (+ arr (* 2 (+ sf (* 2 n)))))))))))))
        layers (mapv (fn [_] {:states (js/Map.) :edges []}) slots)
        into! (fn [t from i f r home arr sf n cost id broken door?]
                (let [st (:states (nth layers t)) k (key-of i f r home arr sf n)]
                  (when-not (.has st k) (.set st k {:i i :f f :r r :home home :arr arr :sf sf :n n :count 0 :c js/Infinity :up nil :b 0 :bc js/Infinity}))
                  (let [x (.get st k) g (if from (+ (:c from) cost) cost)]
                    (aset x "count" (+ (:count x) (if from (:count from) 1)))
                    (when (< g (:c x)) (aset x "c" g) (aset x "up" {:from from :id id :broken broken :door door?}))
                    (.push (:edges (nth layers t)) {:from from :to x :cost cost :id id :broken broken :door door?}))))
        ;; when a chord comes says nothing of how usual it is: of ways as dear as each other, the one shown first is the one
        ;; whose chords come on strong quarters, and with a new note rather than inside one, the last tonic above all
        hair (fn [t arr] (let [x (nth slots t)] (* (if (== arr 1) 1e-5 1e-6) (+ (if (:strong x) 0 1) (if (:first x) 0 0.4)))))
        more (fn [n] (if counting (inc n) 0))
        start (w/tonic_of from)
        ;; a chord that starts at slot t: every state it leads to
        begin (fn [t from-state m r n]
                (let [[j q2 cost broken id0] m x (nth slots t) pin (aget pins t) fits (in-chord? j (:midi x)) prev (when from-state (:i from-state)) free (.includes loose t)
                      put (fn [i f r2 home arr sf id extra door?]
                            (when (or (nil? pin) (== pin id))
                              (let [bad (or broken (when-not extra :note/foreign))]
                                (when (or (nil? bad) free)
                                  (into! t from-state i f r2 home arr sf n (+ cost (hair t arr) (if extra 0 6)) id bad door?)))))
                      home (if from-state (:home from-state) 0)]
                  (when (or fits free)
                    (if (< q2 0)
                      (put j 1 r home (if (and (== j goal) (== home 1) (some? prev) (:dominant (aget w/nodes prev))) 1 0) 0 id0 fits false)
                      (when (and (== home 0) (< r R))
                        (let [k (:key (aget w/nodes q2))]
                          (when (and (== k goal-key) (or (nil? door) (== door t))) (put q2 0 (inc r) 1 0 0 id0 fits true))
                          (when (and (< (inc r) R) (or (nil? door) (< t door))) (put q2 0 (inc r) 0 0 0 id0 fits false))))))
                  ;; a V with its 6/4: on a strong slot, the note one of the tonic's, and the V itself at the next
                  (when (and (< q2 0) (== (:degree (aget w/nodes j)) :V) (:strong x) (< (inc t) (dec T)) (in-chord? (aget tonic-chord j) (:midi x)))
                    ;; (as dear as a plain one: a hair less, so that where both serve the 6/4 is offered first)
                    (let [id (str id0 six)]
                      (when (and (or (nil? pin) (== pin id)) (or (nil? broken) free))
                        (into! t from-state j 1 r home 0 1 n (+ cost (hair t 0) -5e-7) id broken false))))))]
    ;; the first slot: the tonic, or when the note is not its own, any chord that may follow it
    (let [f0 (in-chord? start (:midi (nth slots 0))) pin (aget pins 0)
          own [[start -1 0 nil (reading-text start)]]
          again (mapv (fn [[q2 c b]] [start q2 c b (str (reading-text start) " = " (reading-text q2))]) ((:agains E) start true))]
      (if f0
        (do (when (or (nil? pin) (== pin (reading-text start))) (into! 0 nil start 2 0 0 0 0 (more 0) 0 (reading-text start) nil false))
            (doseq [m again :when (or (nil? (aget m 3)) (.includes loose 0))] (begin 0 nil m 0 (more 0))))
        (doseq [m (if (.includes loose 0) (:all (moves start 2)) (:kept (moves start 2)))] (begin 0 nil m 0 (more 0)))))
    (loop [i 1]
      (when (< i T)
        (let [x (nth slots i) pin (aget pins i)]
          (.forEach (:states (nth layers (dec i)))
                    (fn [v]
                      (when (and (or (nil? pin) (== pin "=")) (or (nil? door) (not (== door i))))
                        (let [ok (if (== (:sf v) 1) (in-chord? (:i v) (:midi x)) (or (in-chord? (:i v) (:midi x)) (nth pass i)))]
                          (when ok (into! i v (:i v) (:f v) (:r v) (:home v) (:arr v) 0 (:n v) 0 "=" nil false))))
                      (when (and (== (:sf v) 0) (if pin (not (== pin "=")) (nth marks i)) (or (nil? number) (< (:n v) number)))
                        (let [ms (moves (:i v) (:f v))]
                          (doseq [m (if (.includes loose i) (:all ms) (:kept ms))] (begin i v m (:r v) (more (:n v)))))))))
        (recur (inc i))))
    ;; from the last slot back: how many ways reach the end, and the cheapest
    (.forEach (:states (.at layers -1))
              (fn [v] (when (and (== (:home v) 1) (== (:arr v) 1) (or (nil? number) (== (:n v) number))) (aset v "b" 1) (aset v "bc" 0))))
    (loop [i (dec T) n 0 c js/Infinity]
      (if (< i 0)
        {:count n :cost c :layers layers :q q}
        (let [r (reduce (fn [acc e]
                          (let [b (:b (:to e))]
                            (when (> b 0)
                              (if (:from e)
                                (do (aset (:from e) "b" (+ (:b (:from e)) b)) (aset (:from e) "bc" (js/Math.min (:bc (:from e)) (+ (:cost e) (:bc (:to e))))))
                                (do (aset acc 0 (+ (aget acc 0) b)) (aset acc 1 (js/Math.min (aget acc 1) (+ (:cost e) (:bc (:to e))))))))
                            acc))
                        [0 js/Infinity] (:edges (nth layers i)))]
          (recur (dec i) (aget r 0) (aget r 1)))))))

(defn world
  "Every way under a melody, counted. q: {:slots :marks :from :to :turns (read again at most) :enharmonic :off [mould
   ids] :pins {slot id} :door (the slot of the door, or nil) :number (how many chords, or nil) :by-number (keep the
   number apart, for the best way of each)}. What is fixed keeps the rules if any way does; if none, one pin may break
   one, the door last of all; if that is not enough, any of them.
   Gives {:count :cost :layers :q}, each layer the states at a slot, with the edges that come into them."
  [H q]
  (let [strict (solve H q []) pins (mapv js/Number (js/Object.keys (or (:pins q) {}))) door (:door q)
        tries (when (== (:count strict) 0) (vec (concat (map (fn [p] [p]) (filterv #(not (== % door)) pins)) (if (.includes pins door) [[door]] []) (if (> (count pins) 1) [pins] []))))]
    (loop [i 0]
      (if (and tries (< i (count tries)))
        (let [W (solve H q (nth tries i))] (if (> (:count W) 0) W (recur (inc i))))
        strict))))

;; ───────── what is read off it ─────────

(defn- through [e] (* (if (:from e) (:count (:from e)) 1) (:b (:to e))))
(defn- whole-cost [e] (+ (if (:from e) (:c (:from e)) 0) (:cost e) (:bc (:to e))))

(defn doors
  "Every door of a world: [{:slot :id :count :cost} …], the ways through each counted, the likeliest first at each slot."
  [W]
  (vec (mapcat (fn [[i l]]
                 (let [m (js/Map.)]
                   (doseq [e (:edges l) :when (and (:door e) (> (:b (:to e)) 0))]
                     (let [had (.get m (:id e)) n (through e) c (whole-cost e)]
                       (.set m (:id e) (if had (assoc had :count (+ (:count had) n) :cost (js/Math.min c (:cost had))) {:slot i :id (:id e) :count n :cost c}))))
                   (sort-by :cost (js/Array.from (.values m)))))
               (map-indexed vector (:layers W)))))

(defn- way-of "The way that ends in a state, back by its cheapest edges." [v T]
  (let [chords []]
    (loop [v v i (dec T) len 1]
      (let [{:keys [from id broken door]} (:up v)]
        (if (== id "=")
          (recur from (dec i) (inc len))
          (do (.unshift chords {:slot i :len len :id id :place (id-place id) :door (js/Boolean door) :broken (or broken nil)})
              (when from (recur from (dec i) 1))))))
    chords))

(defn best
  "The likeliest way for each number of chords (a world made :by-number): [{:number :cost :chords :count} …], from the
   stillest to the busiest. None is better: that is the musician's to say."
  [W]
  (let [T (count (:slots (:q W))) by {}]
    (.forEach (:states (.at (:layers W) -1))
              (fn [v] (when (> (:b v) 0)
                        (let [had (get by (:n v))]
                          (aset by (:n v) {:n (+ (:count v) (if had (:n had) 0)) :v (if (and had (<= (:c (:v had)) (:c v))) (:v had) v)})))))
    (mapv (fn [[n x]] {:number (js/Number n) :cost (:c (:v x)) :count (:n x) :chords (way-of (:v x) T)}) (js/Object.entries by))))

(defn usual-number
  "The number of chords offered first: of those there are ways for, the nearest to a chord a strong quarter."
  [bests ss]
  (let [n (count (filterv :strong ss))]
    (:number (reduce (fn [a b] (if (or (nil? a) (< (js/Math.abs (- (:number b) n)) (js/Math.abs (- (:number a) n)))) b a)) nil bests))))

(defn- before-state "The habits' name for where a way is before slot i, or nil at the start." [chords i]
  (let [c (.findLast chords (fn [c] (< (:slot c) i)))]
    (when c (let [p (:place c) first? (and (== (:slot c) 0) (:tonic (aget w/nodes (w/node_of (:in p)))) (nil? (:as p)))]
              (w/state_of (w/node_of (or (:as p) (:in p))) first?)))))

(defn why
  "Why a chord may start at slot i of a way: its step and its rereading, as Study 95 says them; or the rule it breaks."
  [H chords i id broken]
  (if (== id "=")
    "the chord goes on"
    (let [p (id-place id) o {:node (w/node_of (:in p)) :as-node (if (:as p) (w/node_of (:as p)) nil)}
          said (.join (w/whys H (before-state chords i) o) "; ")
          said (if (== said "") "the way starts on its tonic" said)]
      (str (case broken
             :note/foreign "the melody's note is not one of its own: "
             :mould/off "switched off: "
             "")
           said (if (:six-four p) "; its 6/4 first, for the note of the tonic" "")))))

(defn alternatives
  "What each slot may do in a world, with everything else that is fixed as it is: [[{:id :count :cost :broken :door} …] …]."
  [W]
  (mapv (fn [l]
          (let [m (js/Map.)]
            (doseq [e (:edges l) :when (> (:b (:to e)) 0)]
              (let [had (.get m (:id e)) n (through e) c (whole-cost e)]
                (.set m (:id e) (if had (assoc had :count (+ (:count had) n) :cost (js/Math.min c (:cost had)) :door (or (:door had) (:door e)))
                                    {:id (:id e) :count n :cost c :broken (or (:broken e) nil) :door (js/Boolean (:door e))}))))
            (vec (sort-by :cost (js/Array.from (.values m))))))
        (:layers W)))

(defn refused
  "What slot i could also do, breaking a rule: the chords of the key the way is in there, that the habits or the note
   refuse, and that still arrive if they are fixed. Each is tried."
  [H q chords i offered]
  (let [c (.findLast chords (fn [c] (< (:slot c) i))) k (if c (nth (or (:as (:place c)) (:in (:place c))) 0) (:from q)) mode (:mode (w/read_name k))
        had (set (map :id offered)) pins (or (:pins q) {})]
    (vec (keep (fn [d]
                 (let [id (str k " " d)]
                   (when-not (contains? had id)
                     (let [W (world H (assoc q :pins (assoc pins i id)))]
                       (when (> (:count W) 0)
                         (let [e (some (fn [e] (when (and (== (:id e) id) (> (:b (:to e)) 0) (:broken e)) e)) (:edges (nth (:layers W) i)))]
                           (when e {:id id :count (:count W) :cost (:cost W) :broken (:broken e) :door false})))))))
               (js/Object.keys (get w/readings mode))))))

(defn trace
  "Study 91's trace: an entry a slot. refused-at: the slots whose refusals are looked for (each is a search), or :all."
  [H W chords refused-at]
  (let [q (:q W) alts (alternatives W) pins (or (:pins q) {})
        claim (fn [i a no]
                (let [base {:claim :modulation/under :rule (or (:broken a) (if (== (:id a) "=") :slot/held :habit/share)) :by :engine :at [[:slot i]] :why (why H chords i (:id a) (:broken a))}]
                  (if no (assoc base :refused true) (assoc base :cost (js/Math.max 0 (:cost a))))))
        show (fn [i a no]
               (let [p (when-not (== (:id a) "=") (id-place (:id a)))]
                 {:id (:id a) :label (if p (str (w/chord_name (:chord (aget w/nodes (w/node_of (:in p))))) " · " (:id a)) "held") :place p :door (:door a) :futures (:count a)
                  :topos (if (:as p) (w/mould_id (w/state_of (w/node_of (:in p)) false) (w/state_of (w/node_of (:as p)) false)) nil)
                  :claims [(claim i a no)]}))]
    (vec (map-indexed
          (fn [i as]
            (let [c (.find chords (fn [c] (== (:slot c) i))) id (cond c (:id c) (seq chords) "=" :else (or (aget pins i) nil)) mine (.find as (fn [a] (== (:id a) id)))
                  as (if (or mine (nil? id)) as [{:id id :count 0 :cost 0 :broken nil :door false}])
                  no (if (or (== refused-at :all) (and refused-at (.includes refused-at i))) (if (seq chords) (refused H q chords i as) []) [])]
              (cond-> {:step "way" :place {:id (str i) :label (str "slot " (inc i))} :chosen id :by (if (aget pins i) :musician :engine)
                       :why (if id (why H chords i id (if mine (:broken mine) nil)) "") :remain (count as)
                       :alternatives (mapv #(show i % false) as) :refused (mapv #(show i % true) no)}
                (and c (:broken c)) (assoc :warning (why H chords i id (:broken c)))
                (and (empty? chords) id) (assoc :warning "no way passes through everything that is fixed"))))
          alts))))

(defn system
  "A modulation under a melody as a system of Study 91's contract. q as world's, without its pins; run gives the trace of
   the likeliest way with as many chords as usual-number says."
  [examples q]
  (let [H (w/habits examples nil) topoi (vec (concat (w/moulds H) (if (:enharmonic q) (w/enharmonic_moulds []) [])))]
    {:id "under-a-melody" :title (str (:from q) " to " (:to q)) :given {:from (:from q) :to (:to q) :melody (mapv :midi (:slots q))} :moment nil :pins true :topoi topoi
     :run (fn [o]
            (let [q (merge q {:off (:off o) :pins (:pins o)}) all (best (world H (assoc q :by-number true))) n (usual-number all (:slots q))
                  W (world H (assoc q :number n)) way (.find all (fn [b] (== (:number b) n)))]
              (trace H W (if way (:chords way) []) :all)))}))
