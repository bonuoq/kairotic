;; SPDX-License-Identifier: MPL-2.0
;; knob · a rotary control with its own view in the patch
;; Part of @kairotic/controls. Written against the Kairotic API (api/…).
{;; ── about ──────────────────────────────────────────────
 :class "knob"
 :license "MPL-2.0"
 :doc "Rotary knob: drag it up or down (⇧ for fine control). Sends its value between min and max; with log the travel is logarithmic (frequencies), and with a name it sends [:name value] (e.g. a faust~ parameter). A number sets it and sends it on; a bang sends it again."
 :usage "knob [min max initial] [log] [name]"
 :io [1 1]
 :size [72 78]

 ;; ── arguments ──────────────────────────────────────────
 ;; numbers fill min, max and initial in order; "log" is a flag; any other word is the name
 :args [[:min 0] [:max 1] [:initial :min] [:log false] [:name nil]]
 :help {:inlets ["a number: sets it (clipped to min…max) and sends it on; a bang: sends it again"]
        :outlets ["its value, or [:name value] when it has a name (a faust~ parameter)"]
        :messages [["drag up / down" "changes it (⇧ for fine control); on release the value stays in the box's text as its initial value"]
                   ["knob 50 2000 220 log freq" "50 to 2000, from 220, in equal ratios, sending [:freq v]"]]
        :example "(box :b1 \"knob 50 2000 220 log\" 40 30)\n(box :b2 \"osc~\" 40 120)\n(box :b3 \"gain~ 0.1\" 40 160)\n(box :b4 \"dac~\" 40 200)\n(connect :b1 0 :b2 0)\n(connect :b2 0 :b3 0)\n(connect :b3 0 :b4 0)\n(connect :b3 0 :b4 1)"
        :try "Press ▶ and drag the knob: the pitch moves in equal steps, from 50 to 2000 Hz. Give it a name (knob 50 2000 220 log freq) to move a faust~ parameter."
        :see ["scale" "number" "faust~"]}

 ;; ── logic ──────────────────────────────────────────────
 :receive (fn [{:keys [state args value]}]
            (let [current (if (number? state) state (:initial args))
                  outgoing (fn [v] (if (:name args) [(:name args) v] v))]
              (cond
                (number? value) (let [v (api/clamp value (:min args) (:max args))]
                                  {:state v :out [[0 (outgoing v)]] :show v})
                (= value :bang) {:state current :out [[0 (outgoing current)]] :show current}
                :else {:state current})))

 ;; on release the value stays in the box text as its initial value (Kairotic Study 13 and later)
 :persist (fn [v] {:initial (api/nice v)})

 :gesture (fn [{:keys [start args dy fine]}]
            (let [{lo :min hi :max log? :log} args
                  u (api/to-unit (if (number? start) start (:initial args)) lo hi log?)]
              (api/from-unit (- u (/ dy (if fine 800 160))) lo hi log?)))

 ;; values for the holes of the view
 :derive (fn [{:keys [shown args]}]
           (let [{lo :min hi :max log? :log} args
                 v (if (number? shown) shown (:initial args))]
             {:angle (+ -135 (* 270 (api/to-unit v lo hi log?)))
              :label (str (when (:name args) (str (name (:name args)) " ")) (api/nice v))}))

 ;; ── view ───────────────────────────────────────────────
 :view [[:arc    {:cx 36 :cy 33 :r 23 :from -135 :to 135 :stroke :grid :weight 5}]
        [:arc    {:cx 36 :cy 33 :r 23 :from -135 :to :$angle :stroke :accent :weight 5}]
        [:circle {:cx 36 :cy 33 :r 16 :stroke :soft :fill :bg}]
        [:needle {:cx 36 :cy 33 :r0 5 :r 17 :angle :$angle :stroke :ink :weight 2.5}]
        [:text   {:x 36 :y 72 :anchor :middle :size 11} :$label]]}
