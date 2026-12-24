;; SPDX-License-Identifier: MPL-2.0
;; Kairotic · Study 89 · the topoi: the moulds a phrase is said in, as data (discussion #731, the rhetorical engine,
;; step 1: the moulds as data).
;;
;; A topos is a mould with holes, learnt before it is used: the orator's commonplace, the musician's formula. The
;; engine chooses a topos and the steps below fill its holes (the bass between moulds, the figures, the voices, the
;; diminutions); the topos itself stays as said. Each says where it comes from and what it asks of the steps below.
;;
;;   a topos   {:id kw :family kw :holes [kw …] :when {…} :asks [{:step kw :why s} …] :source {…} :why s}
;;   :holes    named, as pbind's holes are (#pat/in)
;;   :when     what a cadence must be to be an instance of it, in the syntax of Study 80's choose.mjs (a value, [:in a b],
;;             [:< x], :any), read by that same holds: its :type (cadences.cljc's types), its V's :figure, the bass's
;;             :ante-bass and :penult-bass, the :ante-chord before the V and its :ante-seventh. A cadence is an instance
;;             of the first topos of its family whose :when holds; of none, when none does.
;;   :asks     what the topos asks of a later step, which that step must honour
;;   :source   {:book :ref} or {:corpus :phrases :tool}
;;
;; The cadence is the study's first family. The partimento package already holds others as data (packages/cac,
;; partimento.mjs: SCHEMATA, CADENCES, GALANT, from IJzerman): the openings and the middle of a phrase come from there,
;; once counted in Bach's chorales.
;;
;; The same topos-of names a candidate of the engine (cadences.cljc) and a cadence of Bach's read from his four voices
;; (reading.cljc), so his cadence and ours are named alike.

(ns topoi
  (:require ["../../80-answer/kairotic/choose.mjs" :as choose]))

(def cadence-holes [:antepenult :penult :last])

(def topoi
  "Every topos, in the order they are tried: within a family, the more particular before the more general."
  [{:id :compound-64 :family :cadence :holes cadence-holes
    :when {:type :authentic :figure :sixfour}
    :why "Compound: the V's two quarters as 6/4–5/3." :source {:book "IJzerman, Harmony, Counterpoint, Partimento" :ref "3.1"}}
   {:id :compound-43 :family :cadence :holes cadence-holes
    :when {:type :authentic :figure :sus43}
    :why "Compound: the tonic held over the V's bass as a 4th that falls to the 3rd, 5/4–5/3." :source {:book "IJzerman, Harmony, Counterpoint, Partimento" :ref "3.1"}}
   {:id :with-65 :family :cadence :holes cadence-holes
    :when {:type :authentic :ante-bass :fa :ante-chord :ii :ante-seventh true}
    :why "With 6/5 on fa (ii6/5–V–I): Bach's commonest approach to the V (31 % of his authentic cadences)."
    :source {:book "IJzerman, Harmony, Counterpoint, Partimento" :ref "6.1"}
    :asks [{:step :inner-voices :why "the 7th of ii6/5 (do) held in its voice from the chord before, falling to ti"}]}
   {:id :dominant-7 :family :cadence :holes cadence-holes
    :when {:type :authentic :figure :seven}
    :why "The V with its 7th, fa, falling to mi." :source {:book "IJzerman, Harmony, Counterpoint, Partimento" :ref "6.4"}}
   {:id :simple :family :cadence :holes cadence-holes
    :when {:type :authentic}
    :why "Simple: only consonances, the V plain." :source {:book "IJzerman, Harmony, Counterpoint, Partimento" :ref "3.1"}}
   {:id :tenor :family :cadence :holes cadence-holes
    :when {:type :authentic-6 :penult-bass :re}
    :why "Tenor cadence: the bass re–do, the V as 4/3." :source {:book "IJzerman, Harmony, Counterpoint, Partimento" :ref "6.1"}}
   {:id :leading-tone :family :cadence :holes cadence-holes
    :when {:type :authentic-6}
    :why "The bass ti–do, the V as 6/5 or vii°6." :source {:book "IJzerman, Harmony, Counterpoint, Partimento" :ref "6.5"}}
   {:id :plagal :family :cadence :holes cadence-holes
    :when {:type :plagal}
    :why "Plagal: IV (or IV6) to I." :source {:book "IJzerman, Harmony, Counterpoint, Partimento" :ref "3.1"}}
   {:id :half :family :cadence :holes cadence-holes
    :when {:type :half}
    :why "Half cadence: the phrase left open on the V." :source {:book "IJzerman, Harmony, Counterpoint, Partimento" :ref "3.1"}}
   {:id :phrygian :family :cadence :holes cadence-holes
    :when {:type :phrygian}
    :why "Phrygian: iv6–V in minor, the bass falling le–sol." :source {:book "IJzerman, Harmony, Counterpoint, Partimento" :ref "3.1"}}
   {:id :deceptive :family :cadence :holes cadence-holes
    :when {:type :deceptive}
    :why "Deceptive: sol–la (in minor sol–le) in the bass." :source {:book "IJzerman, Harmony, Counterpoint, Partimento" :ref "3.1"}
    :asks [{:step :inner-voices :why "over V–vi the leading tone rises, the other voices fall (no 5ths), and vi doubles its 3rd"}]}])

(def by-id "Each topos by its id." (into {} (map (fn [tp] [(:id tp) tp]) topoi)))

(defn cadence-facts
  "What a cadence's :when is read against: its type, its V's figure, the bass's first two degrees, the chord before the V."
  [ty fig bass ach sev]
  {:type ty :figure fig :ante-bass (nth bass 0) :penult-bass (nth bass 1) :ante-chord ach :ante-seventh (boolean sev)})

(defn topos-of
  "The id of the first topos of family whose :when holds of facts, or nil."
  [family facts]
  (some (fn [tp] (when (and (== (:family tp) family) (choose/holds (:when tp) facts)) (:id tp))) topoi))
