// SPDX-License-Identifier: MPL-2.0
// @kairotic/analysis: writing one of its classes brings the package; an osc~ is heard as a pitch, a chroma,
// descriptors and a spectrum; a sound that starts and stops makes onsets. Meyda is loaded from jsDelivr.
// In the app already loaded by tests/browser.mjs with a local work open. check(label, ok, detail).
import { cljs } from "./gestures.mjs";

const until = async (page, src, ok, ms = 12000) => {
  const t0 = Date.now(); let got;
  while (Date.now() - t0 < ms) { got = await cljs(page, src); if (ok(got)) return got; await page.waitForTimeout(100); }
  return got;
};

export async function analysis(page, check) {
  if ((await cljs(page, "(:mode @hist)")) !== ":local") { check("a local work is open for the analysis tests", false); return; }
  const logs = [];
  // a 404 is the package looked for on npm first, before the page's own copy (until it is published)
  const onLog = (m) => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) logs.push(m.text()); };
  page.on("console", onLog);
  const osc = (await cljs(page, '(box "osc~ 220" 4200 100)')).trim();
  const pitch = (await cljs(page, '(box "pitch~" 4200 160)')).trim();
  const loaded = await until(page, '(boolean (comp/lookup "pitch~"))', (g) => g === "true", 20000);
  check("pitch~ brings the analysis package", loaded === "true", loaded);
  const says = await until(page, `(.-textContent (js/document.querySelector (str "#scene .box[data-box='" (name ${pitch}) "'] [data-live]")))`, (t) => /pitch~/.test(t));
  check("pitch~ shows its name", /pitch~/.test(says), says);
  const feats = (await cljs(page, '(box "features~ 20 rms centroid" 4200 220)')).trim();
  const chroma = (await cljs(page, '(box "chroma~" 4400 160)')).trim();
  const spec = (await cljs(page, '(box "spectrum~" 4600 160)')).trim();
  const sgram = (await cljs(page, '(box "spectrogram~ 40 2000 8 lin" 5200 160)')).trim();
  const g = (await cljs(page, '(box "gain~ 0" 4900 100)')).trim();
  const onset = (await cljs(page, '(box "onset~" 4900 160)')).trim();
  const count = (await cljs(page, '(box "counter 1 1000" 4900 220)')).trim();
  // its third outlet: the flux of every frame (the onset strength envelope, issue #106)
  const env = (await cljs(page, '(box "number" 5000 220)')).trim();
  await cljs(page, `(connect ${onset} 2 ${env} 0)`);
  check("features~ has an outlet per descriptor", (await cljs(page, `(io (get-in (current) [:boxes ${feats}]))`)) === "[1 2]");
  await cljs(page, `(connect ${osc} 0 ${pitch} 0) (connect ${osc} 0 ${feats} 0) (connect ${osc} 0 ${chroma} 0)
                    (connect ${osc} 0 ${spec} 0) (connect ${osc} 0 ${sgram} 0) (connect ${osc} 0 ${g} 0) (connect ${g} 0 ${onset} 0) (connect ${onset} 0 ${count} 0)`);
  // monitor: the rms of features~ as a line, the chroma as a strip, the onsets (below) as marks; connected
  // before ▶ so that their first values reach it (they send only what changes, and the osc~ does not change)
  const mon = (await cljs(page, '(box "monitor 6 rms chroma onset" 4600 300)')).trim();
  check("monitor has an inlet per name", (await cljs(page, `(io (get-in (current) [:boxes ${mon}]))`)) === "[3 0]");
  await cljs(page, `(connect ${feats} 0 ${mon} 0) (connect ${chroma} 0 ${mon} 1) (connect ${onset} 0 ${mon} 2)`);
  const lane = (i) => `(get-in (second (last-shown ${mon})) [:lanes ${i}])`;
  await cljs(page, "(play)");

  const hz = await until(page, `(:hz (get-in @eng/rt [:states ${pitch}]))`, (x) => Math.abs(Number(x) - 220) < 1);
  check("pitch~ hears an osc~ 220 as 220 Hz", Math.abs(Number(hz) - 220) < 1, hz);
  const rms = await until(page, `(:rms (get-in @eng/rt [:states ${feats}]))`, (x) => Number(x) > 0);
  check("features~ sends the rms", Number(rms) > 0, rms + " " + logs.join(" | "));
  const cen = await until(page, `(:spectralCentroid (get-in @eng/rt [:states ${feats}]))`, (x) => Number(x) > 150 && Number(x) < 320);
  check("... and the centroid, in Hz", Number(cen) > 150 && Number(cen) < 320, cen);
  const top = await until(page, `(:top (get-in @eng/rt [:states ${chroma}]))`, (x) => x === ":a");
  check("chroma~: the strongest class of an A is :a", top === ":a", top);
  const cols = await until(page, `(count (second (last-shown ${spec})))`, (x) => x === "116");
  check("spectrum~ draws 116 columns", cols === "116", cols);
  // spectrogram~: the sound over time, a picture painted in the theme's ink; a bang on the right is a pulse
  check("spectrogram~ has a signal inlet and a pulse inlet", (await cljs(page, `(io (get-in (current) [:boxes ${sgram}]))`)) === "[2 0]");
  const src = await until(page, `(subs (str (:src (second (last-shown ${sgram})))) 0 22)`, (x) => x.includes("data:image/png;base64"));
  check("spectrogram~ paints what it hears", src.includes("data:image/png;base64"), src);
  const drawn = await until(page, `(let [el (js/document.querySelector (str "#scene .box[data-box='" (name ${sgram}) "']"))] (boolean (and el (.querySelector el "mask image"))))`, (x) => x === "true");
  check("... drawn as an image used as a mask, in the ink of the theme", drawn === "true", drawn);
  // where 220 Hz is on a linear axis from 40 to 2000 Hz: that row of the column just painted is dark
  const dark = await cljs(page, `(let [rcv (:receive (comp/lookup "spectrogram~")) col (vec (for [r (range 160)] (if (= r (js/Math.floor (* 160 (/ (- 220 40) 1960)))) 255 0)))]
      (some? (:src (:show (rcv {:id :sgtest :inlet :audio :value col :at 1 :state nil :args {:lo 40 :hi 2000 :beats 8 :lin true}})))))`);
  check("... a column of levels makes a picture", dark === "true", dark);
  const beat = await cljs(page, `(let [rcv (:receive (comp/lookup "spectrogram~")) args {:lo 40 :hi 2000 :beats 8 :lin true}
      st (reduce (fn [st t] (:state (rcv {:id :sgtest :inlet 1 :value :bang :at t :state st :args args}))) nil [0 0.5 1 1.5])
      r (rcv {:id :sgtest :inlet :audio :value (vec (repeat 160 0)) :at 1.75 :state st :args args})]
      [(:beat st) (:period st) (:x (:state r))])`);
  check("... each bang a pulse, at the pace of the last two: 3.5 pulses of 8 are at column 140", beat === "[3 0.5 140]", beat);
  const reset = await cljs(page, `(let [rcv (:receive (comp/lookup "spectrogram~"))] (:beat (:state (rcv {:id :sgtest :inlet 1 :value :reset :at 9 :state {:beat 5 :t 8} :args {}}))))`);
  check("... :reset starts at the first pulse", reset === "0", reset);
  const nr = await until(page, `(count (filter (fn [[_ v]] (number? v)) ${lane(0)}))`, (x) => Number(x) > 0);
  check("monitor draws what features~ sends in its first lane", Number(nr) > 0, nr);
  // and some values sent to it directly, for a line and a strip that are fresh in the window
  for (let i = 0; i < 6; i++) {
    await cljs(page, `(send! ${mon} 0 ${(0.1 + 0.05 * i).toFixed(2)}) (send! ${mon} 1 [${Array.from({ length: 12 }, (_, j) => ((i + j) % 12) / 11).map((x) => x.toFixed(2)).join(" ")}])`);
    await page.waitForTimeout(120);
  }
  const nl = await cljs(page, `(count (filter (fn [[_ v]] (number? v)) ${lane(0)}))`);
  check("... a line of the numbers it gets", Number(nl) >= 5, nl);
  const nc = await cljs(page, `(count (filter (fn [[_ v]] (= 12 (count v))) ${lane(1)}))`);
  check("... and of the lists of 12 in the second lane", Number(nc) >= 2, nc);
  const cells = await cljs(page, `(let [b (get-in (current) [:boxes ${mon}])]
                                    (count (filter (fn [f] (and (= :rect (first f)) (number? (:opacity (second f)))))
                                                   (ctl-shapes* (ctl-m ${mon} b) b))))`);
  check("... drawn as cells with an opacity", Number(cells) > 0, cells);

  // form~ (issue #120): its logic fed by hand, at times of its own — two sections of a chroma, then a pattern
  // that repeats every 3 frames
  const form = (await cljs(page, '(box "form~ 12 0.25 1" 4600 420)')).trim();
  check("form~ has four outlets", (await cljs(page, `(io (get-in (current) [:boxes ${form}]))`)) === "[1 4]");
  const feed = (vs) => `(let [rcv (:receive (comp/lookup "form~")) args {:seconds 12 :step 0.25 :kernel 1}]
      (loop [i 0 vs (seq ${vs}) st nil outs []]
        (if-let [v (first vs)]
          (let [r (rcv {:inlet 0 :value v :state st :args args :at (* i 0.125)})]
            (recur (inc i) (rest vs) (if (contains? r :state) (:state r) st) (into outs (map (fn [[o x]] [o x (* i 0.125)]) (:out r)))))
          {:st st :outs outs})))`;
  const sections = `(concat (repeat 48 [1 0.1 0 0.2]) (repeat 48 [0 0.1 1 0.2]))`;
  const segs = await cljs(page, `(let [{:keys [outs]} ${feed(sections)}]
      [(mapv (fn [[_ x]] (:at (second x))) (filter (fn [[o]] (= o 3)) outs))
       (count (filter (fn [[o x]] (and (= o 1) (= x :bang))) outs))
       (every? (fn [[_ x]] (<= 0 x 1)) (filter (fn [[o]] (= o 0)) outs))])`);
  const [ats, bangs, inRange] = JSON.parse(segs.replace(/ /g, ",").replace(/\[,/g, "["));
  check("form~: a segment begins where the chroma changes (6 s)", ats.length === 1 && Math.abs(ats[0] - 6) <= 0.5 && bangs === 1, segs);
  check("... its novelty, 0 to 1", inRange === true, segs);
  const per = await cljs(page, `(let [{:keys [outs]} ${feed("(mapcat (fn [v] [v v]) (take 60 (cycle [[1 0 0] [0 1 0] [0 0.3 1]])))")}]
      (last (map second (filter (fn [[o]] (= o 2)) outs))))`);
  check("... the period that repeats, in seconds (3 frames of 0.25)", Number(per) === 0.75, per);
  const fshapes = await cljs(page, `(let [b (get-in (current) [:boxes ${form}]) st (:st ${feed(sections)})
                                         sh (ctl-shapes* (assoc (ctl-m ${form} b) :shown (select-keys st [:cells :nov :marks :period :frames]) :state st) b)]
                                     [(count (filter (fn [f] (and (= :rect (first f)) (number? (:opacity (second f))))) sh)) (count sh)])`);
  const [fc, fall] = JSON.parse(fshapes.replace(/ /g, ","));
  check("... the matrix drawn as cells, fewer than 600 shapes", fc > 50 && fall < 600, fshapes);
  // onset~ adaptive: [:threshold x] changes it while it listens
  await cljs(page, `(send! ${onset} [:threshold 5])`);
  const thr = await until(page, `(get-in @eng/rt [:states ${onset} :set :threshold])`, (x) => x === "5", 3000);
  check("onset~ takes [:threshold x] while it listens", thr === "5", thr);

  // transcribe's notes, fed by hand as pitch~ sends them (every 21 ms, only what changes): a note sung with a wide
  // vibrato is one note; a slide from it to a fifth above is two, not a note for each step of the slide
  const sing = (hzs) => `(let [rcv (:receive (comp/lookup "transcribe")) args {:bpm 60 :mode nil :min-ms 80}
      step (fn [[st outs] m] (let [r (rcv (assoc m :state st :args args))] [(if (contains? r :state) (:state r) st) (into outs (map second (:out r)))]))
      hz ${hzs}
      [st outs] (reduce (fn [acc [i h]] (step acc {:inlet 0 :value h :at (* i 0.021)})) (step [nil []] {:inlet 0 :value :rec :at 0}) (map-indexed vector hz))
      [_ outs] (step [st outs] {:inlet 0 :value :stop :at (* (count hz) 0.021)})]
  (vec (keep (fn [[k pts]] (when (= k :stroke) (js/Math.round (+ 69 (* 12 (/ (js/Math.log (/ (second (first pts)) 440)) js/Math.LN2))))))
             (mapcat (fn [[k es]] (when (= k :batch) es)) outs))))`;
  const vib = "(mapv (fn [i] (* 220 (js/Math.pow 2 (/ (* 0.6 (js/Math.sin (* i 0.021 2 js/Math.PI 5.5))) 12)))) (range 48))";
  const vibNotes = await cljs(page, sing(vib));
  check("transcribe: a note with a wide vibrato (±60 cents) is one note (A3)", vibNotes === "[57]", vibNotes);
  const slide = "(concat (repeat 20 220) (map (fn [i] (* 220 (js/Math.pow 2 (/ (* 7 (/ i 10)) 12)))) (range 1 11)) (repeat 20 329.63) [0])";
  const slideNotes = await cljs(page, sing(slide));
  check("... and a slide to a fifth above, two notes (A3 E4)", slideNotes === "[57 64]", slideNotes);
  await cljs(page, `(send! ${onset} [:threshold 3]) (delete ${form})`);


  for (let i = 0; i < 3; i++) {
    await cljs(page, `(send! ${g} 1 1)`); await page.waitForTimeout(350);
    await cljs(page, `(send! ${g} 1 0)`); await page.waitForTimeout(350);
  }
  const n = await until(page, `(get-in @eng/rt [:states ${count}])`, (x) => Number(x) >= 2, 3000);
  check("onset~: a sound that starts three times makes onsets", Number(n) >= 2 && Number(n) <= 6, n);
  const marks = await cljs(page, `(count ${lane(2)})`);
  check("monitor marks the onsets in its third lane", Number(marks) >= 2, marks);
  check("onset~ has a third outlet", (await cljs(page, `(io (get-in (current) [:boxes ${onset}]))`)) === "[1 3]");
  const fl = await until(page, `(second (last-shown ${env}))`, (x) => x !== "nil" && !isNaN(Number(x)), 3000);
  check("... the flux of every frame, a number from 0 to 1", Number(fl) >= 0 && Number(fl) <= 1, fl);

  // transcribe: a sound that starts three times, then moves to another pitch, written into a canvas hz
  // (the pitch~ above hears the osc~ itself: this one hears it through the gain~ that starts and stops it)
  const p2 = (await cljs(page, '(box "pitch~" 5200 100)')).trim();
  const tr = (await cljs(page, '(box "transcribe 60" 5200 160)')).trim();
  const fq = (await cljs(page, '(box "canvas hz" 5200 220)')).trim();
  // the strength of each onset (onset~'s second outlet) on transcribe's right inlet: the weight of its note
  await cljs(page, `(connect ${g} 0 ${p2} 0) (connect ${p2} 0 ${tr} 0) (connect ${tr} 0 ${fq} 0) (connect ${onset} 1 ${tr} 1)`);
  // a note before the take, so that what hears it (the pitch~, the analysers' worklets) is running when the take
  // starts: the first note of the take was the one that came late, under load, its start found a few frames after
  await cljs(page, `(send! ${g} 1 1)`); await page.waitForTimeout(300);
  await cljs(page, `(send! ${g} 1 0)`); await page.waitForTimeout(400);
  // the take is played on the audio clock (issue #125): the gates are delivered now, each with its time, and
  // gain~ schedules them (setTargetAtTime), so its notes last what they say whatever the load of the machine
  // running the tests. Through the engine's queue they were sent only 0.12 s ahead, from the page: a page busy
  // for longer let a gate open late, and the note came 0.2–0.3 s late and as short (the second, mostly). The
  // osc~'s change of pitch (a ramp from its last change) and the stop still go through the queue, in the silence
  // before the fourth note and after the last
  await cljs(page, `(send! ${tr} :rec)
    (let [t0 (+ (eng/now) 0.05) p (eng/patch)
          now! (fn [s id inlet v] (eng/fresh-instant!) (eng/deliver! p (fid id) inlet v (+ t0 s)))
          at (fn [s id inlet v] (eng/enqueue! (+ t0 s) (fid id) inlet v))]
      (doseq [i (range 3)]
        (now! (* i 0.7) ${g} 1 1)
        (now! (+ (* i 0.7) 0.4) ${g} 1 0))
      (at 1.95 ${osc} 0 330) (now! 2.1 ${g} 1 1)
      (now! 2.6 ${g} 1 0)
      (at 3.4 ${tr} 0 :stop))`);
  await page.waitForTimeout(3600);
  const strokes = `(mapv (fn [[_ s]] (:pts s)) (sort-by (fn [[_ s]] (ffirst (:pts s))) (:strokes (box-data ${fq}))))`;
  const n4 = await until(page, `(count ${strokes})`, (x) => x === "4", 8000);
  const pts = await cljs(page, strokes);
  const evs = await cljs(page, `(pr-str (take-last 6 (filter (fn [e] (= ${fq} (second e))) (:events (node (first (:pos @world)))))))`);
  check("transcribe writes each note as a stroke of the canvas hz", n4 === "4", pts.slice(0, 300) + " · events: " + evs.slice(0, 900));
  // within 10 cents (the attack of a note moves its median a little)
  const hzs = await cljs(page, `(mapv (fn [p hz] (< (js/Math.abs (* 1200 (/ (js/Math.log (/ (second (first p)) hz)) js/Math.LN2))) 10))
                                       ${strokes} [220 220 220 330])`);
  check("... at the pitch heard (220 three times, then 330)", hzs === "[true true true true]",
        hzs + " " + await cljs(page, `(mapv (fn [p] (second (first p))) ${strokes})`));
  const durs = await cljs(page, `(mapv (fn [p] (/ (js/Math.round (* 10 (- (first (last p)) (first (first p))))) 10)) ${strokes})`);
  // (each note is found a few analysis frames after it starts, and the first of a take may lose a frame or two
  // more on a loaded machine: what is checked is that every note is there with about its length; the end of the
  // last, after the change of pitch, has been found up to 0.3 later under load: the take now stops 0.8 after it, so
  // a note that is not closed at all (cut by the stop, 1.3) still fails)
  const nums = (x) => { try { return JSON.parse(String(x).replace(/ /g, ",")); } catch (_) { return []; } };
  const ds = nums(durs);
  check("... with their length in beats (about 0.4, and 0.5)",
        ds.length === 4 && ds[0] > 0 && ds[0] <= 0.5 && ds.slice(1, 3).every((d) => d >= 0.3 && d <= 0.5) && ds[3] >= 0.4 && ds[3] <= 0.8, durs);
  const starts = await cljs(page, `(mapv (fn [p] (first (first p))) ${strokes})`);
  const st = nums(starts);
  check("... from the beginning of the take, 0.7 beats apart", st[0] < 0.45 && Math.abs(st[2] - st[1] - 0.7) < 0.15 && Math.abs(st[3] - st[2] - 0.7) < 0.15, starts);
  const ws = await cljs(page, `(count (filter (fn [[_ s]] (number? (get-in s [:look :w]))) (:strokes (box-data ${fq}))))`);
  check("... and, with onset~'s strength on its right inlet, the weight of each note on its stroke", Number(ws) >= 3, ws);
  const vels = await cljs(page, `(mapv (fn [n] (number? (:vel (:attrs n)))) (qz/strokes->notes (box-data ${fq})))`);
  check("... which the quantizer reads as the note's :vel", /true/.test(vels), vels);

  // punch-in: rec 1 keeps what is before beat 1 (the second note cut there) and writes from it
  await cljs(page, `(send! ${osc} 440) (send! ${tr} [:rec 1])`);
  await cljs(page, `(send! ${g} 1 1)`); await page.waitForTimeout(500);
  await cljs(page, `(send! ${g} 1 0)`); await page.waitForTimeout(300);
  await cljs(page, `(send! ${tr} :stop)`);
  const after = await until(page, `(mapv (fn [p] [(js/Math.round (second (first p))) (first (first p)) (first (last p))]) ${strokes})`,
                            (x) => (x.match(/\[/g) || []).length === 4, 8000);
  const ok = await cljs(page, `(let [s (mapv (fn [p] [(second (first p)) (first (first p)) (first (last p))]) ${strokes})
                                     near (fn [a b] (< (js/Math.abs (* 1200 (/ (js/Math.log (/ a b)) js/Math.LN2))) 15))]
                                 [(count s) (near (first (nth s 0)) 220) (near (first (nth s 1)) 220) (<= (nth (nth s 1) 2) 1)
                                  (near (first (nth s 2)) 440) (>= (second (nth s 2)) 1)])`);
  check("transcribe rec t keeps what is before t and writes from it", ok === "[3 true true true true true]", ok + " " + after);

  // overwrite: ovr 0.6 writes a 330 over what was there from beat 0.6, and keeps the 440 after the take
  await cljs(page, `(send! ${osc} 330) (send! ${tr} [:ovr 0.6])`);
  await cljs(page, `(send! ${g} 1 1)`); await page.waitForTimeout(300);
  await cljs(page, `(send! ${g} 1 0)`); await page.waitForTimeout(100);
  await cljs(page, `(send! ${tr} :stop)`);
  const ovr = await until(page, `(let [s (mapv (fn [p] [(second (first p)) (first (first p)) (first (last p))]) ${strokes})
                                       near (fn [a b] (< (js/Math.abs (* 1200 (/ (js/Math.log (/ a b)) js/Math.LN2))) 15))
                                       of (fn [hz] (filter (fn [x] (near (first x) hz)) s))]
                                   [(count (of 330)) (boolean (some (fn [x] (>= (second x) 0.6)) (of 330)))
                                    ;; what was before beat 0.6 is kept: the first note of the take, which begins before it
                                    (count (of 440)) (boolean (some (fn [x] (< (second x) 0.6)) (of 220)))])`,
                          (x) => x === "[1 true 1 true]", 8000);
  check("transcribe ovr t writes over the take and keeps what came after", ovr === "[1 true 1 true]",
        ovr + " " + await cljs(page, `(mapv (fn [p] [(js/Math.round (second (first p))) (first (first p)) (first (last p))]) ${strokes})`));

  // follow (discussion #204), fed by hand as pitch~ sends: C4 (silence) E4, then G4 legato (held 60 ms: a new note)
  // with a passing F#4 that does not hold, then (after a breath) C5 heard an octave low; the wire on G4, the take at stop
  const followed = await cljs(page, `(let [rcv (:receive (comp/lookup "follow")) args {:ahead 4 :band 0.6}
      step (fn [[st outs] m] (let [r (rcv (assoc m :state st :args args))] [(if (contains? r :state) (:state r) st) (into outs (:out r))]))
      tr [:voice {:tempo 60} [:measure {:meter [4 4]} "c4/1 e4" [:note {:pitch "g4" :dur 1 :wire {:send :swell}}] "c5/1"]]
      msgs [[2 tr 0] [0 :start 0] [0 261.63 0.1] [0 0 0.9] [0 329.63 1.1] [0 369.99 1.95] [0 329.63 1.97] [0 392 2.1] [0 [:settle] 2.17] [0 0 2.9]
            [0 261.63 3.1] [0 0 3.8] [0 :stop 4]]
      [_ outs] (reduce (fn [acc [i v at]] (step acc {:inlet i :value v :at at})) [nil []] msgs)]
  [(mapv second (filter (fn [[o]] (= o 0)) outs)) (mapv second (filter (fn [[o]] (= o 2)) outs))
   (let [[_ [_ tk]] (first (filter (fn [[o]] (= o 3)) outs))] (into (sorted-map) (map (fn [[k v]] [k (first v)])) (:when tk)))])`);
  check("follow: the beats where the performer is, the wire reached, and the take (onsets from the start)",
        followed === '[[0 1 2 3] [:swell] {"n0" 0, "n1" 1, "n2" 2, "n3" 3}]', followed);
  // what each note sounded like (discussion #308): follow rms chroma has an inlet for each; their means while a note
  // of the tree sounded go into the take, as its :profile
  const prof = await cljs(page, `(let [rcv (:receive (comp/lookup "follow")) args [:rms :chroma]
      step (fn [[st outs] m] (let [r (rcv (assoc m :state st :args args))] [(if (contains? r :state) (:state r) st) (into outs (:out r))]))
      tr [:voice {:tempo 60} [:measure {:meter [4 4]} "c4/1 e4 g4 c5"]]
      msgs [[2 tr 0] [0 :start 0] [0 261.63 0.1] [3 0.2 0.2] [3 0.4 0.3] [4 [1 0 0] 0.25] [4 [0 1 0] 0.35] [0 0 0.9]
            [3 0.9 1.0] [0 329.63 1.1] [3 0.6 1.2] [0 0 1.9] [0 :stop 2]]
      [_ outs] (reduce (fn [acc [i v at]] (step acc {:inlet i :value v :at at})) [nil []] msgs)
      [_ [_ tk]] (first (filter (fn [[o]] (= o 3)) outs))]
  (into (sorted-map) (:profile tk)))`);
  check("follow rms chroma: the take keeps what each note sounded like (means while it sounded; nothing in silence)",
        prof === '{"n0" {:rms 0.3, :chroma [0.5 0.5 0]}, "n1" {:rms 0.6}}', prof);
  // an onset and no pitch after it (a multiphonic, a noise): found by its chroma (discussion #308)
  const pitchless = await cljs(page, `(let [rcv (:receive (comp/lookup "follow")) args [:chroma]
      step (fn [[st outs lat] m] (let [r (rcv (assoc m :state st :args args))] [(if (contains? r :state) (:state r) st) (into outs (:out r)) (into lat (:later r))]))
      tr [:voice {:tempo 60} [:measure {:meter [4 4]} "c4/1 e4"]]
      E [0 0 0 0 1 0 0 0 0 0 0 0]
      msgs [[2 tr 0] [0 :start 0] [0 261.63 0.1] [0 0 0.9] [3 E 1.0] [1 0.8 1.05]]
      [st outs lat] (reduce (fn [acc [i v at]] (step acc {:inlet i :value v :at at})) [nil [] []] msgs)
      [at _ v] (last lat)
      [_ outs2 _] (step [st [] []] {:inlet 0 :value v :at at})]
  [v (mapv second (filter (fn [[o]] (= o 0)) outs2))])`);
  check("follow: an onset with no pitch after it is a sound found by its chroma", pitchless === "[[:pitchless 1.05] [1]]", pitchless);
  check("follow rms chroma has an inlet for each", (await cljs(page, `(comp/io {:text "follow 4 rms chroma"})`)) === "[5 4]");
  // an elastic wire (discussion #217) whose note does not come: the box asks to look again when it is due, and then
  // sends it; one led by the electronics, at its own time even if the performer is early
  const elastic = await cljs(page, `(let [rcv (:receive (comp/lookup "follow")) args {:ahead 4 :band 0.6}
      step (fn [[st outs lat] m] (let [r (rcv (assoc m :state st :args args))]
                                   [(if (contains? r :state) (:state r) st) (into outs (:out r)) (into lat (:later r))]))
      tr [:voice {:tempo 60} [:measure {:meter [4 4]} "c4/1 e4" [:note {:pitch "g4" :dur 1 :wire {:send :x :kind :elastic :tol 0.5}}] "c5/1"]]
      msgs [[2 tr 0] [0 :start 0] [0 261.63 0.1] [0 0 0.9] [0 329.63 1.1] [0 0 1.9]]
      [st outs lat] (reduce (fn [acc [i v at]] (step acc {:inlet i :value v :at at})) [nil [] []] msgs)
      wake (last (filter (fn [[_ _ v]] (= v [:tick])) lat))
      [_ outs2 _] (step [st [] []] {:inlet 0 :value [:tick] :at (first wake)})]
  [(js/Math.round (* 1000 (first wake))) (mapv second (filter (fn [[o]] (= o 2)) outs2))])`);
  check("follow: an elastic wire goes on by itself when its note does not come (its time plus its tolerance)",
        elastic === "[2601 [:x]]", elastic);
  const ftb = (await cljs(page, '(box "tree" 5600 100)')).trim();
  await cljs(page, `(tree! ${ftb} [:voice {:tempo 60} [:measure {:meter [4 4]} "c4/1 e4 g4 c5"]])`);
  const fol = (await cljs(page, '(box "follow" 5600 220)')).trim();
  await cljs(page, `(connect ${ftb} 0 ${fol} 2) (connect ${fol} 3 ${ftb} 0) (send! ${ftb} :bang)`);
  await until(page, `(:notes (second (last-shown ${fol})))`, (x) => x === "4", 3000);
  await cljs(page, `(send! ${fol} :start)
    (let [t0 (+ (eng/now) 0.05) at (fn [s v] (eng/enqueue! (+ t0 s) (fid ${fol}) 0 v))]
      (doseq [[s hz] [[0 261.63] [0.4 0] [0.5 329.63] [0.9 0] [1 392] [1.4 0] [1.5 523.25] [1.9 0]]] (at s hz))
      (at 2 :stop))`);
  const kept = await until(page, `(mapv :scope (takes ${ftb}))`, (x) => x === "[:me]", 6000);
  check("... its take into the tree box: kept only for me, the tree unchanged", kept === "[:me]" &&
        (await cljs(page, `(empty? (mei/takes (tree-data ${ftb})))`)) === "true", kept);
  // the follow box shown on the continuum of its tree, and "I am here" (discussion #308)
  // (once it shows that it stopped: what it showed before would pass for the new start)
  await until(page, `(followers-of ${ftb})`, (x) => x === "[]", 3000);
  await cljs(page, `(view ${ftb} :continuum) (send! ${fol} :start)`);
  const following = await until(page, `(followers-of ${ftb})`, (x) => x === `[${fol}]`, 3000);
  check("the follow box, started, follows its tree box", following === `[${fol}]`, following + " · " + await cljs(page, `(pr-str (second (last-shown ${fol})))`));
  await cljs(page, `(here! ${ftb} 2)`);
  const now = await until(page, `(:now (second (last-shown ${fol})))`, (x) => x === '"n2"', 3000);
  check("(here! :bN 2) tells the follow box where the performer is", now === '"n2"', now);
  const nowMarks = await until(page, `(count (array-seq (.querySelectorAll ($ "scene") ".ct-head.ct-now")))`, (x) => x === "1", 3000);
  check("... and its tree's continuum shows it: the note now, the ones skipped",
        nowMarks === "1" && (await cljs(page, `(count (array-seq (.querySelectorAll ($ "scene") ".ct-head.ct-skipped")))`)) === "2", nowMarks);
  await cljs(page, `(send! ${fol} :stop)`);
  await cljs(page, `(doseq [t (takes ${ftb})] (forget-take! ${ftb} (:id t)))`);

  await cljs(page, "(stop)");
  await cljs(page, `(delete ${osc} ${pitch} ${feats} ${chroma} ${spec} ${sgram} ${g} ${onset} ${count} ${p2} ${tr} ${fq} ${ftb} ${fol})`);
  page.off("console", onLog);
  check("no errors in the console during the analysis tests", logs.length === 0, logs.join(" | ").slice(0, 800));
}
