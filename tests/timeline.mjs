// SPDX-License-Identifier: MPL-2.0
// Discussion #172 (Study 86 in the app): a timeline box sequences the lines its patch uses. Its keys are its
// data (written by (key! …), carried by the code of the patch); playing moves the lines outside the history
// and ■ gives them back; :keep writes where they stand as the pins of their boxes, one event.
// In the app already loaded by tests/browser.mjs with a local work open. check(label, ok, detail).
import { cljs } from "./gestures.mjs";

const until = async (page, src, expected, ms = 8000) => {
  const t0 = Date.now(); let got;
  while (Date.now() - t0 < ms) { got = await cljs(page, src); if (got === expected) return got; await page.waitForTimeout(60); }
  return got;
};

export async function timeline(page, check) {
  if ((await cljs(page, "(:mode @hist)")) !== ":local") { check("a local work is open for the timeline tests", false); return; }
  const settle = () => page.waitForTimeout(150);
  // a line that multiplies by 2, then by 10; another that sounds 220 Hz, then 330
  await cljs(page, '(new-line "tl gain")');
  for (const c of ['(box :b1 "inlet" 40 30)', '(box :b2 "* 2" 40 90)', '(box :b3 "outlet" 40 150)', "(connect :b1 0 :b2 0)", "(connect :b2 0 :b3 0)"]) await cljs(page, c);
  const gain = await cljs(page, "(active-line)");
  const A = await cljs(page, "(norm (:pos @world))");
  await cljs(page, '(text! :b2 "* 10")');
  const B = await cljs(page, "(norm (:pos @world))");
  await cljs(page, '(new-line "tl osc")');
  for (const c of ['(box :b1 "osc~ 220" 40 30)', '(box :b2 "outlet~" 40 90)', "(connect :b1 0 :b2 0)"]) await cljs(page, c);
  const SA = await cljs(page, "(norm (:pos @world))");
  await cljs(page, '(text! :b1 "osc~ 330")');
  const SB = await cljs(page, "(norm (:pos @world))");

  // the host: two tracks and a timeline
  await cljs(page, '(new-line "tl host")');
  for (const c of ['(box :b1 "msg 5" 40 30)', '(box :b2 "patch @tl-gain" 40 90)', '(box :b3 "number" 40 150)', "(connect :b1 0 :b2 0)", "(connect :b2 0 :b3 0)",
    '(box :b4 "timeline 240" 240 30)', '(box :b5 "patch @tl-osc" 240 150)', '(box :b6 "gain~ 0" 240 200)', '(box :b7 "dac~" 240 250)',
    "(connect :b5 0 :b6 0)", "(connect :b6 0 :b7 0)"]) await cljs(page, c);
  check("a timeline box has two inlets and two outlets", (await cljs(page, "(io (get-in (current) [:boxes :b4]))")) === "[2 2]");

  // keys: its data, one event each
  const before = Number(await cljs(page, "(depth-of (norm (:pos @world)))"));
  await cljs(page, `(key! :b4 :b2 0 ${A})`); await cljs(page, `(key! :b4 :b2 2 ${B})`);
  await cljs(page, `(key! :b4 :b5 0 ${SA})`); await cljs(page, `(key! :b4 :b5 1 ${SB})`);
  check("(key! …) writes a key, one event each", Number(await cljs(page, "(depth-of (norm (:pos @world)))")) === before + 4);
  check("... kept in the box's data, by track",
    (await cljs(page, "(mapv first (get-in (current) [:boxes :b4 :data :tracks \"@tl-gain\"]))")) === "[0 2]", await cljs(page, "(:data (get-in (current) [:boxes :b4]))"));
  check("a point the line does not have is refused", (await cljs(page, '(key! :b4 :b2 4 ["nowhere" 1])')).startsWith("ERR "));
  check("... and a track that is not a patch @name", (await cljs(page, `(key! :b4 :b3 4 ${A})`)).startsWith("ERR "));
  check("the code of the patch carries the keys",
    (await cljs(page, "(= (get-in (build (patch->code (current))) [:boxes :b4 :data]) (get-in (current) [:boxes :b4 :data]))")) === "true");
  await cljs(page, "(unkey! :b4 :b5 1)");
  check("(unkey! …) removes one", (await cljs(page, "(count (get-in (current) [:boxes :b4 :data :tracks \"@tl-osc\"]))")) === "1");
  await cljs(page, `(key! :b4 :b5 1 ${SB})`);

  // a position: the lines go there, outside the history
  const depth = await cljs(page, "(depth-of (norm (:pos @world)))");
  await cljs(page, "(play-line)");   // the host is a line main does not use: the ▶ on its tab (#650)
  await cljs(page, "(send! :b4 0.5)"); await settle();
  check("a position takes each line to its key", (await cljs(page, `(:pos (get @timeline-pins ${gain}))`)) === A);
  check("... and the box shows it ▸ with the moment", (await cljs(page, "(ref-badge (get-in (current) [:boxes :b2]))")) === '"▸5"');
  await cljs(page, "(send! :b1 :bang)"); await settle();
  check("... so what goes through the line is the line of then (× 2), its box forgetting the × 10",
    (await until(page, "(second (last-shown :b3))", "10")) === "10", await cljs(page, "(second (last-shown :b3))"));
  const node = await cljs(page, "(some? (eng/node :b5.b1))");
  await cljs(page, "(send! :b4 2.5)"); await settle();
  await cljs(page, "(send! :b1 :bang)"); await settle();
  check("another position, another point (× 10)", (await until(page, "(second (last-shown :b3))", "50")) === "50");
  check("... a sounding line too (osc~ 330)", (await cljs(page, "(get-in (eng/flat (engine-patch)) [:boxes :b5.b1 :text])")) === '"osc~ 330"');
  check("... its sound made again", node === "true" && (await cljs(page, "(some? (eng/node :b5.b1))")) === "true");
  check("nothing of it is in the history", (await cljs(page, "(depth-of (norm (:pos @world)))")) === depth);

  // playing: the lines move with time
  await cljs(page, "(send! :b4 :reset)"); await settle();
  check(":reset goes back to the start", (await cljs(page, `(:pos (get @timeline-pins ${gain}))`)) === A);
  await cljs(page, "(send! :b4 :start)");
  check(":start moves them as it goes (240 bpm: step 2 in half a second)", (await until(page, `(:pos (get @timeline-pins ${gain}))`, B, 5000)) === B);
  await cljs(page, "(send! :b4 :stop)");
  check(":stop holds where they are", (await cljs(page, `(:pos (get @timeline-pins ${gain}))`)) === B);

  // :keep writes them as pins, one event
  await cljs(page, "(send! :b4 0)"); await settle();
  const d0 = Number(await cljs(page, "(depth-of (norm (:pos @world)))"));
  await cljs(page, "(send! :b4 :keep)");
  check(":keep writes where the lines stand as the pins of their boxes",
    (await until(page, "[(:pin (get-in (current) [:boxes :b2])) (:pin (get-in (current) [:boxes :b5]))]", `[${A} ${SA}]`)) === `[${A} ${SA}]`);
  check("... as one event", Number(await cljs(page, "(depth-of (norm (:pos @world)))")) === d0 + 1);

  // :release and ■ give the lines back
  await cljs(page, "(send! :b4 2.5)"); await settle();
  await cljs(page, "(send! :b4 :release)"); await settle();
  check(":release gives the lines back to their pins", (await cljs(page, "(:pos (resolve-ref (get-in (current) [:boxes :b2])))")) === A);
  await cljs(page, "(send! :b4 2.5)"); await settle();
  await cljs(page, "(stop)");
  check("■ gives them back too", (await cljs(page, `[(timeline-pos ${gain}) (ref-badge (get-in (current) [:boxes :b2]))]`)) === '[nil "⌖5"]');

  check("the keys are kept by the name of the line, not by the box", (await cljs(page, "(set (keys (get-in (current) [:boxes :b4 :data :tracks])))")) === '#{"@tl-gain" "@tl-osc"}');

  // the time threads: which lines a timeline governs, drawn; a drag from its ◷ handle to a line box makes a track
  const threads = () => page.evaluate(() => [...document.querySelectorAll("#canvas .timethread-hit")].map((t) => t.dataset.timeline + ">" + t.dataset.box).sort().join(" "));
  check("a timeline draws a thread to each line box it governs", (await threads()) === "b4>b2 b4>b5", await threads());
  await cljs(page, '(box :b10 "patch @tl-gain" 120 150)'); await settle();
  check("... to every box that uses one of its lines", (await threads()) === "b4>b10 b4>b2 b4>b5", await threads());
  await cljs(page, "(delete :b10)");
  // any box with @ is a line box: lab~ @name as well as patch @name
  await cljs(page, '(box :b8 "lab~ @tl-lab" 440 150)'); await settle();
  const d1 = Number(await cljs(page, "(depth-of (norm (:pos @world)))"));
  // (from the corner of the patch, where the handle and the box are both in sight: with room on every side, centring the
  // handle leaves the box out of the pane)
  await cljs(page, "(zoom-set! 1 [0 0] [0 0])");
  const h = await page.evaluate(() => { const r = document.querySelector('#canvas .time-handle[data-timeline="b4"]').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
  const tgt = await page.evaluate(() => { const r = document.querySelector('#canvas .box[data-box="b8"] rect.body').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
  await page.mouse.move(h[0], h[1]); await page.mouse.down(); await page.mouse.move(tgt[0], tgt[1], { steps: 6 }); await page.mouse.up(); await settle();
  check("dragging from the ◷ handle of a timeline to a line box (a lab~ @) makes its line a track, one event, its newest point from 0",
    (await cljs(page, '(get-in (current) [:boxes :b4 :data :tracks "@tl-lab"])')) === "[[0 nil]]" &&
    Number(await cljs(page, "(depth-of (norm (:pos @world)))")) === d1 + 1 && (await threads()) === "b4>b2 b4>b5 b4>b8",
    (await cljs(page, "(get-in (current) [:boxes :b4 :data :tracks])")) + " " + (await threads()));
  check("... not a box that is not a line", (await cljs(page, "(add-track! :b4 :b3)")).startsWith("ERR "));
  await cljs(page, '(box :b9 "timeline" 440 30)'); await cljs(page, '(add-track! :b9 "@tl-lab")'); await settle();
  check("a line governed by two timelines is marked ⚠ on its threads",
    await page.evaluate(() => document.querySelectorAll("#canvas .timethread.warn").length === 2 && !!document.querySelector("#canvas .timethread-warn")));
  const mid = await page.evaluate(() => { const p = document.querySelector('#canvas .timethread-hit[data-timeline="b9"]');
    const L = p.getTotalLength(), q = p.getPointAtLength(L / 2), m = p.getScreenCTM(); return [q.x * m.a + m.e, q.y * m.d + m.f]; });
  await page.mouse.click(mid[0], mid[1]); await settle();
  check("a click on a thread selects it", (await cljs(page, "(:sel @ui)")) === '[:thread :b9 "@tl-lab"]', await cljs(page, "(:sel @ui)"));
  await page.keyboard.press("Delete"); await settle();
  check("... and Delete takes the track away", (await cljs(page, '(get-in (current) [:boxes :b9 :data :tracks "@tl-lab"])')) === "nil" &&
    !(await page.evaluate(() => document.querySelector("#canvas .timethread.warn"))));
  await cljs(page, "(remove-track! :b4 :b8)");
  check("(remove-track! …) does it too", (await threads()) === "b4>b2 b4>b5", await threads());
  // a timeline kept before tracks were named by their line: renamed by them with the next key, in the same event
  await cljs(page, "(keep! :b9 {:length 16 :tracks {:b5 [[0 nil]]}})");
  const d2 = Number(await cljs(page, "(depth-of (norm (:pos @world)))"));
  await cljs(page, "(key! :b9 :b2 0 nil)");
  check("an older timeline (tracks by box id) is renamed by the lines with its next key, one event",
    (await cljs(page, "(set (keys (get-in (current) [:boxes :b9 :data :tracks])))")) === '#{"@tl-gain" "@tl-osc"}' &&
    Number(await cljs(page, "(depth-of (norm (:pos @world)))")) === d2 + 1, await cljs(page, "(get-in (current) [:boxes :b9 :data])"));
  await cljs(page, "(delete :b8 :b9)");

  await cljs(page, '(go-line "main")');
  for (const l of ["tl host", "tl osc", "tl gain", "tl-lab"]) await cljs(page, `(archive-line "${l}")`);
}
