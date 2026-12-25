;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 93 · tetrachord: the two voices as notes to play and as MEI, for the page's score and for the app
;; (discussion #319). A unit is an eighth, a bar eight.
;;
;; Compiled by Squint to kairotic/mei.mjs (tools/compile.mjs).

(ns mei
  (:refer-clojure :exclude [name])
  (:require ["../../_shared/export.mjs" :as export]
            ["./skeleton.mjs" :refer [N midi name tie]]))

(def offer export/offer)

(defn given "The four given notes: [{:name :midi :on :len}]." [sys] (:notes sys))

(defn skeleton "The skeleton as it sounds, a note held across half bars one note." [sys trace]
  (let [K (:K (:g sys)) voice #js []]
    (doseq [[t c] (map-indexed vector (:U (:skeleton trace)))]
      (tie voice {:code c :name (name K c) :midi (midi K c) :on (* 4 t) :len (if (== t (dec N)) 8 4)}))
    voice))

(defn- staff "A voice as a staff, its clef by where its notes lie." [label notes]
  {:label label
   :clef (if (< (/ (reduce + 0 (mapv :midi notes)) (count notes)) 57) "F" "G")
   :notes (mapv (fn [n] {:name (:name n) :units (:len n)}) notes)})

(defn score "The MEI of both voices: {:mei :name}; with-skeleton, the skeleton on a staff of its own under them." [sys trace with-skeleton]
  (let [g (:g sys)
        theirs (staff "given" (given sys)) ours (staff "made" (:voice trace))]
    (export/exportMei
     {:title (str "Tetrachord, " (:degrees g) " in " (:tonic (:key g)) " " (:mode g)) :source "Kairotic Study 93 · tetrachord"
      :key (:key g) :unitDen 8 :unitsPerBar 8 :meter [4 4]
      :voices (into (if (== (:place g) "above") [theirs ours] [ours theirs])
                    (if (js/Boolean with-skeleton) [(staff "skeleton" (skeleton sys trace))] []))
      :root {:study "93 · tetrachord" :mould (:chosen (nth trace 0)) :skeleton (:names (:skeleton trace))
             :figures (mapv #(or (:chosen %) "none") (filterv #(== (:step %) "figures") trace))}})))
