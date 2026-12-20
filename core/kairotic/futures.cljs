;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · futuribles from an outlet (discussion #172, Study 84)
;; What may follow an outlet: the boxes the corpus wired from that outlet of that class (the tutorials and the help
;; patches, counted in kairotic.futurestable), then from any outlet of that class, then anywhere, with the stupid
;; backoff of Study 84 (0.4 a step back). Each futurible says why: what the box does, how many times the corpus did
;; it, and what it implies. And the box that came after it most often, as a tail. Measured in Study 84 (leave one
;; source out, 298 wires): the right box first 45 % of the time, among five 69 % (38 % without the outlet).
;;
;; This file is pure: the page reads the patch, places the ghosts and writes the one kept (app/page/31-futures.cljs).

(ns kairotic.futures
  (:require [clojure.string :as str]
            [kairotic.components :as comp]
            [kairotic.futurestable :as ft]))

(defn- norm [m]
  (let [z (reduce + 0 (vals m))]
    (if (pos? z) (into {} (map (fn [[k v]] [k (/ v z)])) m) {})))

(defn ranked
  "The boxes that may follow outlet o of class cls, likeliest first: [{:class :inlet :p :n :of :level} …]. :n of :of
   are the times the corpus did it at the level it was found (:outlet, :class or :any)."
  ([cls o] (ranked ft/table cls o))
  ([t cls o]
   (let [levels [[:outlet (get-in t [:outlets [cls o]]) 1]
                 [:class (get-in t [:classes cls]) 0.4]
                 [:any (:any t) 0.16]]
         scored (reduce (fn [acc [level m w]]
                          (let [of (reduce + 0 (vals m))]
                            (reduce (fn [acc [[to i] p]]
                                      (if (contains? acc [to i])
                                        (update-in acc [[to i] :p] + (* w p))
                                        (assoc acc [to i] {:class to :inlet i :p (* w p) :n (get m [to i]) :of of :level level})))
                                    acc (norm m))))
                        {} levels)
         z (reduce + 0 (map :p (vals scored)))]
     (->> (vals scored)
          (map (fn [f] (update f :p / (if (pos? z) z 1))))
          (sort-by (juxt (comp - :p) :class))
          vec))))

(defn tail
  "The box that came after a box of class cls most often in the corpus: {:outlet :class :inlet :n :of}, or nil."
  ([cls] (tail ft/table cls))
  ([t cls]
   (let [m (get-in t [:next cls]) of (reduce + 0 (vals m))]
     (when (seq m)
       (let [[[o to i] n] (first (sort-by (fn [[k n]] [(- n) (str k)]) m))]
         {:outlet o :class to :inlet i :n n :of of})))))

(defn text-of
  "The text a new box of class cls is written with: the class and its commonest arguments in the corpus."
  ([cls] (text-of ft/table cls))
  ([t cls] (let [a (get-in t [:args cls])] (if (str/blank? a) cls (str cls " " a)))))

(defn first-sentence
  "The first sentence of a help, at most about 90 characters."
  [s]
  (let [s (str/trim (str s))
        m (re-find #"^.*?[.!?](\s|$)" s)
        f (str/trim (if m (first m) s))
        f (str/replace f #"[.:;,]$" "")]
    (if (> (count f) 90) (str (subs f 0 (or (str/last-index-of (subs f 0 88) " ") 88)) "…") f)))

(defn why
  "Why a futurible is offered, in three parts: what the box does (its help), how many times the corpus did it, and
   what it implies (a signal to be heard, more outlets, a value it waits for)."
  [from o {:keys [class n of level]}]
  (let [d (comp/lookup class)
        does (when d (first-sentence (:doc d)))
        seen (case level
               :outlet (str "after " from "'s outlet " o ": " n " of " of " times in the tutorials and help")
               :class (str "after " from " (another outlet): " n " of " of " times")
               (str "seen " n " times after other boxes"))
        [_ outs] (if d (comp/io {:text class}) [1 1])
        implies (cond (nil? d) "its class is not loaded yet"
                      (and (zero? outs) (= class "dac~")) "the sound goes out here"
                      (zero? outs) "the end of the chain: nothing comes out"
                      (and (:audio d) (str/ends-with? class "~")) "a signal: to hear it, it goes on to dac~"
                      (> outs 1) (str outs " outlets to go on from")
                      :else nil)]
    {:does does :seen seen :implies implies
     :line (str/join " · " (remove str/blank? [(str class (when does (str ": " does))) seen implies]))}))

(defn futures
  "The k likeliest futuribles of outlet o of a box of class from: [{:class :inlet :text :p :why {…} :tail {…}} …]."
  ([from o] (futures ft/table from o 5))
  ([t from o k]
   (vec (for [f (take k (ranked t from o))]
          (assoc f :text (text-of t (:class f)) :why (why from o f) :tail (tail t (:class f)))))))

(defn handle-futures
  "The k likeliest futuribles of a box of class from with outs outlets, from whichever outlet (the single handle, ⇧⌥):
   each outlet's futuribles weighed by how often the corpus wired from it (once more each, so that none is left out),
   one per box and inlet, from its likeliest outlet: [{:outlet :class :inlet :text :p :why {…} :tail {…}} …].
   Measured as Study 84 measures (leave one source out, 303 wires): the right outlet and box among five 65 % of the
   time, against 70 % when the outlet is known; 93 % both ways on boxes with more than one outlet in use."
  ([from outs] (handle-futures ft/table from outs 5))
  ([t from outs k]
   (let [ws (into {} (for [o (range outs)] [o (inc (reduce + 0 (vals (get-in t [:outlets [from o]]))))]))
         w (reduce + 0 (vals ws))
         all (for [o (range outs) f (ranked t from o)] (assoc f :outlet o :p (* (:p f) (/ (get ws o) w))))
         best (vals (reduce (fn [m f] (let [ck [(:class f) (:inlet f)]]
                                        (if (and (contains? m ck) (>= (:p (get m ck)) (:p f))) m (assoc m ck f))))
                            {} all))]
     (vec (for [f (take k (sort-by (juxt (comp - :p) :outlet :class) best))]
            (assoc f :text (text-of t (:class f)) :why (why from (:outlet f) f) :tail (tail t (:class f))))))))

