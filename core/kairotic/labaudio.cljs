;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · the faust~ boxes of a lab~ sound as one Faust program (#650; counted first in Study 87, tools/merge.mjs:
;; with 4 boxes one program costs 36–42 % less CPU than one AudioWorklet per box, and compiling 8 boxes again takes
;; about 80 ms).
;;
;; Inside the line of a lab~ @name, the faust~ boxes wired to one another by signal are joined: each keeps its own
;; code, wrapped as an environment in a group named after the box (two boxes may both have a "cutoff"), and the wires
;; between them become the program's own. What comes in from other boxes (an inlet~, an osc~) enters the program by
;; its inputs; what leaves it goes out by its outputs. Only the audio is joined: the patch, the messages, the
;; controls drawn in each box and the history stay those of each box (the engine's audio-patch, kairotic.engine).
;;
;; Left as they are, each in its own node: a polyphonic faust~ (its voices are its own), a box whose code does not
;; compile yet, and boxes wired in a loop (one program cannot hold a loop between boxes yet; a loop through Web Audio
;; costs a block, 128 samples, as before). While the joined program compiles, the boxes sound one by one.

(ns kairotic.labaudio
  (:require [clojure.string :as str]
            [kairotic.components :as comp]
            [kairotic.code :as code]
            [kairotic.engine :as eng]))

(defn source-of [b] (str (get-in b [:data :source])))

(defn joinable?
  "A box that can join the program of its lab~: a faust~ inside a lab~'s line, mono, compiled."
  [b]
  (and (:lab b) (= "faust~" (comp/klass (:text b)))
       (let [r (code/compiled "faust" (source-of b))]
         (and (= :ok (:status r)) (not (get-in r [:info :poly]))))))

(defn faust-name
  "A Faust name for a box: its flat id with what Faust does not take as _ (:p1.b3 → p1_b3)."
  [id]
  (str/replace (name id) #"[^A-Za-z0-9_]" "_"))

(defn group-name
  "The group a box's controls go under in the program: its own id in the lab (:p1.b3 → b3), unique there."
  [id]
  (last (str/split (name id) #"\.")))

(defn body
  "The program of a box, to go inside an environment: its imports and declarations left to the joined program,
   its layout comment (//@) dropped."
  [src]
  (str/join "\n" (remove (fn [l] (or (re-find #"^\s*import\s*\(" l) (re-find #"^\s*declare\s" l) (re-find #"^\s*//@" l)))
                         (str/split-lines src))))

(defn components
  "The groups of ids joined by the lines among them (as if they were not directed)."
  [ids lines]
  (let [adj (reduce (fn [m [a _ b _]] (-> m (update a (fnil conj #{}) b) (update b (fnil conj #{}) a))) {} lines)]
    (loop [left (set ids) out []]
      (if-let [s (first left)]
        (let [g (loop [seen #{s} todo [s]]
                  (if-let [x (peek todo)]
                    (let [nx (remove seen (get adj x))] (recur (into seen nx) (into (pop todo) nx)))
                    seen))]
          (recur (reduce disj left g) (conj out g)))
        out))))

(defn loop?
  "Whether the lines among the boxes of a group close a loop."
  [g lines]
  (let [nexts (reduce (fn [m [a _ b _]] (update m a (fnil conj #{}) b)) {} lines)]
    (boolean (some (fn [s] (loop [seen #{} todo (vec (get nexts s))]
                             (when-let [x (peek todo)]
                               (or (= x s) (recur (conj seen x) (into (pop todo) (remove seen (get nexts x))))))))
                   g))))

(defn io-of [b] (let [i (:info (code/compiled "faust" (source-of b)))] [(or (:ins i) 0) (max 1 (or (:outs i) 1))]))

(defn program
  "The Faust program of a group: each box an environment in its group, the lines among them its own wires, and
   ins (pairs [box inlet] fed from outside) and outs (pairs [box outlet] that leave it) its inputs and outputs, in
   that order."
  [boxes inner ins outs]
  (let [sig (fn [a o] (str "s_" (faust-name a) "_" o))
        xs (vec (for [k (range (count ins))] (str "x" k)))
        feeds (fn [id i] (concat (for [[a o b j] inner :when (and (= b id) (= j i))] (sig a o))
                                 (for [[k pr] (map-indexed vector ins) :when (= pr [id i])] (nth xs k))))]
    (str "import(\"stdfaust.lib\");\n"
         "process" (when (seq xs) (str "(" (str/join ", " xs) ")")) " = "
         (let [os (map (fn [[a o]] (sig a o)) outs)] (if (= 1 (count os)) (first os) (str "(" (str/join ", " os) ")")))
         " with {\n"
         (str/join
          (for [[id b] (sort-by key boxes) :let [nm (faust-name id) [ni no] (io-of b)]]
            (str "  m_" nm " = hgroup(\"" (group-name id) "\", environment {\n" (body (source-of b)) "\n  }.process);\n"
                 (str/join
                  (for [o (range no)]
                    (let [inp (when (pos? ni)
                                (str "(" (str/join ", " (for [i (range ni)] (let [f (feeds id i)] (if (seq f) (str/join " + " f) "0")))) ") : "))]
                      (str "  " (sig id o) " = " inp "m_" nm (when (> no 1) (str " : ba.selector(" o ", " no ")")) ";\n")))))))
         "};\n")))

(defn join-lab
  "One group of a lab~ joined: the box that stands for it in the audio patch, and how the lines are redrawn."
  [p g]
  (let [boxes (select-keys (:boxes p) g)
        inner (filterv (fn [[a _ b _]] (and (g a) (g b))) (:lines p))
        ins (vec (distinct (for [[a _ b i] (:lines p) :when (and (g b) (not (g a)) (eng/audio? p a))] [b i])))
        outs (vec (distinct (for [[a o b _] (:lines p) :when (and (g a) (not (g b)))] [a o])))
        outs (if (seq outs) outs [[(first (sort g)) 0]])
        gid (keyword (str "lab-" (faust-name (first (sort g)))))]
    {:id gid :members g :ins ins :outs outs
     :box {:text "faust~" :data {:source (program boxes inner ins outs)} :joined (vec (sort g))}}))

(defonce cache (atom [nil nil]))

(defn joined
  "The audio patch of p: the faust~ boxes of each lab~ wired to one another as one box, when that one has compiled
   (it is asked for here, and joined at a later tick once ready)."
  [p]
  (let [cands (into {} (filter (fn [[_ b]] (joinable? b))) (:boxes p))
        k [p (into {} (for [[id b] cands] [id (source-of b)]))]]
    (if (= k (first @cache))
      (second @cache)
      (let [lines (filterv (fn [[a _ b _]] (and (cands a) (cands b) (= (:lab (cands a)) (:lab (cands b))))) (:lines p))
            groups (->> (components (keys cands) lines)
                        (filter (fn [g] (and (> (count g) 1) (not (loop? g (filter (fn [[a _ b _]] (g a)) lines)))))))
            tried (for [g groups :let [j (join-lab p g)]] [j (:status (code/compiled "faust" (get-in j [:box :data :source])))])
            ;; a program still compiling is asked for again at the next tick: not remembered until it is ready
            waiting? (some (fn [[_ st]] (= :compiling st)) tried)
            joins (keep (fn [[j st]] (when (= :ok st) j)) tried)
            member (into {} (for [j joins m (:members j)] [m j]))
            at (fn [v x] (first (keep-indexed (fn [k y] (when (= x y) k)) v)))
            port-in (fn [b i] (if-let [j (member b)] (when-let [k (at (:ins j) [b i])] [(:id j) k]) [b i]))
            port-out (fn [a o] (if-let [j (member a)] (when-let [k (at (:outs j) [a o])] [(:id j) k]) [a o]))
            r (if (empty? joins)
                p
                {:boxes (merge (apply dissoc (:boxes p) (keys member)) (into {} (for [j joins] [(:id j) (:box j)])))
                 :lines (vec (keep (fn [[a o b i]]
                                     (when-not (and (member a) (= (member a) (member b)))
                                       (let [s (port-out a o) t (port-in b i)] (when (and s t) (into s t)))))
                                   (:lines p)))
                 :aliases (into {} (for [[m j] member] [m (:id j)]))})]
        (when-not waiting? (reset! cache [k r]))
        r))))

(defn alias-node
  "The node of a joined box: no audio of its own; its parameters are its group's in the joined program (\"/…/b3/cutoff\"),
   under its own labels, so that its controls and its messages ([:cutoff 900]) reach the program."
  [gn id b]
  (let [nm (str "/" (group-name id) "/")
        own (:info (code/compiled "faust" (source-of b)))
        ps (vec (for [p (get-in gn [:info :params]) :when (str/includes? (str (:address p)) nm)]
                  (assoc p :label (subs (:address p) (+ (.indexOf (:address p) nm) (count nm))))))
        d (comp/lookup "faust~")]
    {:inlets [] :outlets [] :info (assoc own :params ps :joined (:id gn))
     :faust (:faust gn) :pending (:pending gn) :alive (atom true) :voices (atom {}) :want (atom nil) :mirrors (atom {})
     :values (atom (into {} (for [p ps] [(:label p) (:init p)])))
     ;; it holds no audio: what it is given back is its group's to dispose of
     :def (assoc-in d [:audio :dispose] (fn [_] nil))}))

(reset! eng/audio-view {:patch joined :alias alias-node})
