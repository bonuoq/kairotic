;; SPDX-License-Identifier: MPL-2.0
;; spectrogram~ · a sound over time, drawn in the patch: time to the right, pitch up, darker when louder
;; Part of @kairotic/analysis. Written against the Kairotic API (api/…). spectrum~ shows one instant; this
;; keeps them side by side, so what was written (a canvas hz, a tree in a camera) can be laid over what sounds.
;; The spectrum is Meyda's (MIT, meyda.js.org), as in spectrum~; the picture is painted into a canvas of the
;; page and shown as an :image shape (thousands of cells as shapes would be slow).
(let [meyda-url "npm:meyda@5.6.3/dist/web/meyda.min.js"
      size 2048                 ; the frames every analysis box of the package uses
      W 320 H 160               ; the picture, one pixel per cell
      floor -80                 ; dB that is white
      ;; the picture of each box, by id: the page's canvas and its pixels (only the picture: the rest is state)
      pics (atom {})
      pic (fn [id]
            (or (get @pics id)
                (let [c (.createElement js/document "canvas")
                      _ (do (set! (.-width c) W) (set! (.-height c) H))
                      ctx (.getContext c "2d")
                      p {:canvas c :ctx ctx :img (.createImageData ctx W H)}]
                  (swap! pics assoc id p)
                  p)))
      ;; its text, lo hi beats and the word lin (a linear axis of Hz): the declared map that :receive and :draw get,
      ;; or the words of the text that the audio's :create gets
      opts (fn [args]
             (let [[lo hi beats] (if (map? args)
                                   [(:lo args 40) (:hi args 16000) (:beats args 16)]
                                   (api/padded (vec (filter number? args)) [40 16000 16]))
                   lin (if (map? args) (true? (:lin args)) (boolean (some #{:lin} args)))]
               {:lo (api/clamp (min lo hi) 1 20000) :hi (api/clamp (max lo hi) 2 22050)
                :beats (max 1 (js/Math.round beats)) :lin lin}))
      ;; for each bin of the spectrum, its row from the bottom (0 … H-1), linear or log in Hz from lo to hi; nil outside
      row-map (fn [sr {:keys [lo hi lin]}]
                (let [l0 (js/Math.log lo) span (- (js/Math.log hi) l0)]
                  (vec (for [k (range (/ size 2))]
                         (let [f (* k (/ sr size))]
                           (when (and (>= f lo) (< f hi))
                             (js/Math.floor (* H (if lin (/ (- f lo) (- hi lo)) (/ (- (js/Math.log f) l0) span))))))))))
      ;; the loudest bin of each row, 0 … 255 (floor dB … a full-scale sine, whose bin is size/4 with Hann)
      rows (fn [spec rmap]
             (let [out (js/Array. H)]
               (.fill out 0)
               (loop [k 1]
                 (when (< k (count rmap))
                   (when-let [r (nth rmap k)]
                     (let [a (aget spec k)
                           d (if (> a 1e-9) (* 20 (/ (js/Math.log (/ a (/ size 4))) js/Math.LN10)) floor)
                           v (js/Math.round (* 255 (/ (- (api/clamp d floor 0) floor) (- floor))))]
                       (when (> v (aget out r)) (aset out r v))))
                   (recur (inc k))))
               ;; rows with no bin of their own (low on a log axis) take the one below
               (loop [r 1]
                 (when (< r H)
                   (when (zero? (aget out r)) (aset out r (aget out (dec r))))
                   (recur (inc r))))
               (vec out)))
      ;; where in the cycle of beats the instant `at` falls, 0 … beats: by the pulses that came on the right
      ;; (one beat each, at the pace of the last two), or one beat a second before any came
      place (fn [{:keys [beat t period t0]} beats at]
              (if (some? t)
                (+ (mod beat beats) (api/clamp (/ (- at t) (or period 1)) 0 0.999))
                (mod (- at (or t0 at)) beats)))
      ;; columns a to b (b included; past the right edge they start again at the left) painted with the levels
      paint! (fn [{:keys [ctx img]} a b levels]
               (let [d (.-data img)
                     cs (if (<= a b) (range a (inc b)) (concat (range a W) (range 0 (inc b))))]
                 (doseq [c (take W cs)]
                   (dotimes [r H]
                     (aset d (+ 3 (* 4 (+ c (* W (- H 1 r))))) (nth levels r))))
                 (.putImageData ctx img 0 0)))
      clear! (fn [{:keys [ctx img]}] (.fill (.-data img) 0) (.putImageData ctx img 0 0))]
  {;; ── about ──
   :class "spectrogram~"
   :license "MPL-2.0"
   :doc "A sound over time, drawn in the patch: time to the right over `beats` pulses, pitch up from lo to hi Hz (40 and 16000 by default, a log axis; with the word lin, linear in Hz, where harmonics are evenly spaced), darker when louder (-80 dB is white). Each bang on its right inlet is a pulse (a metro, a player's beats, the room's pulse); after `beats` of them it starts again at the left; :reset starts at the first pulse, :clear wipes it. Before any pulse comes it goes one pulse a second. Computed with Meyda."
   :usage "spectrogram~ [lo hi] [beats] [lin]"
   :io [2 0]
   :size [328 184]
   :args [[:lo 40] [:hi 16000] [:beats 16] [:lin false]]

   ;; ── logic ──
   :receive (fn [{:keys [id inlet value state args at]}]
              (let [st (or state {}) {:keys [beats] :as o} (opts args)]
                (cond
                  (and (= inlet :audio) (:error value)) {:effects [[:print (:error value)]]}
                  ;; a column of levels from the sound: painted from where the last one was to where `at` falls
                  (and (= inlet :audio) (vector? value) (number? at))
                  (let [st (if (or (:t st) (:t0 st)) st (assoc st :t0 at))
                        x (js/Math.floor (* W (/ (place st beats at) beats)))
                        from (if-let [l (:x st)] (if (= l x) x (mod (inc l) W)) x)
                        p (pic id)]
                    (paint! p from x value)
                    {:state (assoc st :x x) :show {:src (.toDataURL (:canvas p) "image/png") :x x :o o}})
                  ;; the clock: a pulse
                  (= inlet 1)
                  (cond
                    (= value :reset) {:state (assoc (dissoc st :period :x) :beat 0 :t at)}
                    (= value :clear) (do (clear! (pic id)) {:state (dissoc st :x) :show {:src nil :x nil :o o}})
                    (or (= value :bang) (number? value))
                    {:state (cond-> (assoc st :beat (if (:t st) (inc (:beat st 0)) 0) :t at)
                              (and (:t st) (> at (:t st))) (assoc :period (- at (:t st))))}
                    :else {:state st})
                  :else {:state st})))

   ;; ── view ──
   :draw (fn [{:keys [shown args]}]
           (let [{:keys [lo hi beats lin]} (or (:o shown) (opts args))
                 src (:src shown) x (:x shown)]
             [[:rect {:x 2 :y 2 :w 324 :h 180 :r 4 :stroke :grid :fill :bg}]
              (when src [:image {:x 4 :y 4 :w W :h H :src src :fill :ink}])
              ;; where the sound is now
              (when x [:line {:x1 (+ 4.5 x) :y1 4 :x2 (+ 4.5 x) :y2 (+ 4 H) :stroke :soft :opacity 0.6}])
              [:text {:x 6 :y 178 :size 9 :fill :soft} "spectrogram~"]
              [:text {:x 322 :y 178 :anchor :end :size 8 :fill :soft}
               (str (api/nice lo) " – " (api/nice hi) " Hz" (when lin " · lin") " · " beats " beats")]]))

   ;; ── audio ──
   :audio {:create (fn [ac b _]
                     (let [in (.createGain ac)
                           sr (.-sampleRate ac)
                           rmap (row-map sr (update (opts (:args b)) :hi min (/ sr 2)))
                           node {:in in :M (atom nil) :tap (atom nil) :alive (atom true) :inlets [[in 0]] :outlets []}
                           on-block (fn [data at & _]
                                      (when-let [M (and @(:alive node) @(:M node))]
                                        (set! (.-bufferSize M) size)
                                        (set! (.-sampleRate M) sr)
                                        (api/report! (:id b) (rows (.extract M "amplitudeSpectrum" (first data)) rmap) at)))]
                       (-> (api/load-script meyda-url)
                           (.then (fn [_] (reset! (:M node) (.-Meyda js/window))))
                           (.catch (fn [e] (api/report! (:id b) {:error (str "spectrogram~: " (.-message e))} nil))))
                       (-> (api/tap ac {:mode :frames :size size :hop (js/Math.round (/ sr 30))} on-block)
                           (.then (fn [w] (if @(:alive node) (do (.connect in w) (reset! (:tap node) w)) (api/untap w))))
                           (.catch (fn [e] (js/console.error "spectrogram~" e))))
                       node))
           :dispose (fn [node]
                      (reset! (:alive node) false)
                      (api/untap @(:tap node))
                      (try (.disconnect (:in node)) (catch :default _ nil)))}})
