;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 93 · tetrachord: the choices made, kept in order as Study 89 keeps them (#731): each a change of the
;; history as the app classes them (Study 92: :i, :type, :event) and, where it chooses, a decision in the trace's form of
;; docs/engines.md. Here each also says from where it was made (:from) and what the page was after it (:state), so that
;; going back and choosing again makes a branch, as in the app's history: nothing is lost.
;;
;; Compiled by Squint to kairotic/choices.mjs (tools/compile.mjs).

(ns choices)

(defn- now [] (.toISOString (js/Date.)))

(defn add "The choices with one more, made from the one at here (nil: from the beginning): {:choices :here}." [choices here {:keys [type event trace state at]}]
  (let [i (count choices)]
    {:choices (conj choices (cond-> {:i i :from here :at (or at (now)) :type type :event event :state state}
                              trace (assoc :trace trace)))
     :here i}))

(defn wayTo "The way to a choice: from the first one to it." [choices i]
  (loop [k i out []]
    (if (nil? k) out (recur (:from (nth choices k)) (into [k] out)))))

(defn decision
  "A level of the tree with its chosen branch, as a decision in the trace's form (its first alternatives, with their why).
   by: \"musician\" (the default) or \"engine\"."
  [level by]
  (let [who (or by "musician") node (some #(when (:chosen %) %) (:nodes level))]
    {:step (:step level) :place {:id (:step level) :label (:step level)} :chosen (if node (:id node) nil) :by who
     :why (if (== who "musician") "fixed by the musician" "the style's first") :remain (:total level)
     :alternatives (mapv (fn [n] {:id (:id n) :label (:label n) :recommended (:recommended n) :claims []}) (:nodes level))
     :refused []}))

(defn exported "What was chosen, to keep or to share: the choices in order, and what is there now." [choices there]
  {:study "93-tetrachord" :exported (now) :now there :choices choices})
