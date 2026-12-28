// SPDX-License-Identifier: MPL-2.0
// Issue #42: Present with boxes selected asks whether to present them, and puts them where they are in the
// patch, as one event. Then the presets tutorial (the patch of #42) is built as a lesson.
// In the app already loaded by tests/browser.mjs with a local work open. check(label, ok, detail).
import { cljs } from "./gestures.mjs";

const until = async (page, src, expected, ms = 8000) => {
  const t0 = Date.now(); let got;
  while (Date.now() - t0 < ms) { got = await cljs(page, src); if (got === expected) return got; await page.waitForTimeout(60); }
  return got;
};
const visible = (page, id) => page.evaluate((id) => { const el = document.getElementById(id); return !!el && !el.hidden; }, id);

export async function present(page, check) {
  if ((await cljs(page, "(:mode @hist)")) !== ":local") { check("a local work is open for the present tests", false); return; }
  const events = "(depth-of (norm (:pos @world)))";
  const a = (await cljs(page, '(box "number 1" 2800 500)')).trim();
  const b = (await cljs(page, '(box "bang" 2900 540)')).trim();
  const c = (await cljs(page, '(box "msg 3" 3000 580)')).trim();
  const placed = (id) => `(:present (get-in (current) [:boxes ${id}]))`;

  // the command: one event, each box where it is
  let before = Number(await cljs(page, events));
  await cljs(page, `(present-in-place ${a} ${b})`);
  check("present-in-place presents boxes where they are in the patch",
    (await cljs(page, `[${placed(a)} ${placed(b)}]`)) === "[[2800 500] [2900 540]]", await cljs(page, `[${placed(a)} ${placed(b)}]`));
  check("... as one event", Number(await cljs(page, events)) === before + 1, await cljs(page, events));
  await cljs(page, `(unpresent ${a}) (unpresent ${b})`);

  // a view of it: the boxes and their places given, nothing written in the patch (Study 98's pages)
  before = Number(await cljs(page, events));
  await cljs(page, `(presentation {${a} [0 0] ${c} [10 60]})`);
  const scene = "(mapv (fn [[_ b]] [(:x b) (:y b)]) (:boxes (scene-of (current))))";
  check("presentation with places shows those boxes there", (await cljs(page, scene)) === "[[0 0] [10 60]]", await cljs(page, scene));
  check("... and writes nothing", Number(await cljs(page, events)) === before && (await cljs(page, placed(a))) === "nil");
  await cljs(page, "(presentation)");
  check("... (presentation) goes back to the patch", (await cljs(page, "@pres-mode")) === "false" && (await cljs(page, `(:x (get-in (scene-of (current)) [:boxes ${a}]))`)) === "2800");

  // the button with boxes selected: it asks first
  await cljs(page, `(swap! ui assoc :sel [:boxes #{${a} ${b}}])`);
  await page.click("#pres-toggle");
  check("Present with boxes selected asks whether to present them", await visible(page, "pres-ask"));
  check("... saying how many", /the 2 selected boxes/.test(await page.evaluate(() => document.getElementById("pres-ask").textContent)));
  check("... and does not switch yet", (await cljs(page, "@pres-mode")) === "false");
  before = Number(await cljs(page, events));
  await page.click('#pres-ask button.primary');
  check("presenting the selection switches to presentation", (await until(page, "@pres-mode", "true")) === "true");
  check("... with the selected boxes where they were in the patch",
    (await cljs(page, `[${placed(a)} ${placed(b)} ${placed(c)}]`)) === "[[2800 500] [2900 540] nil]", await cljs(page, `[${placed(a)} ${placed(b)} ${placed(c)}]`));
  check("... as one event", Number(await cljs(page, events)) === before + 1, await cljs(page, events));
  check("... and the question is gone", !(await visible(page, "pres-ask")));
  await page.click("#pres-toggle");
  check("Edit goes back without asking", (await cljs(page, "@pres-mode")) === "false" && !(await visible(page, "pres-ask")));

  // boxes already presented: no question
  await cljs(page, `(swap! ui assoc :sel [:boxes #{${a} ${b}}])`);
  await page.click("#pres-toggle");
  check("selected boxes already presented: it presents at once", (await cljs(page, "@pres-mode")) === "true" && !(await visible(page, "pres-ask")));
  await page.click("#pres-toggle");

  // without them
  await cljs(page, `(swap! ui assoc :sel [:box ${c}])`);
  await page.click("#pres-toggle");
  check("... one box not presented: it asks", await visible(page, "pres-ask"));
  await page.click('#pres-ask button[data-pres="all"]');
  check("Present without it leaves it out", (await cljs(page, "@pres-mode")) === "true" && (await cljs(page, placed(c))) === "nil");
  await page.click("#pres-toggle");
  await cljs(page, `(swap! ui assoc :sel [:box ${c}])`);
  await page.click("#pres-toggle");
  await page.click('#pres-ask button[data-pres="cancel"]');
  check("Cancel stays in the patch", (await cljs(page, "@pres-mode")) === "false" && !(await visible(page, "pres-ask")));
  await cljs(page, `(delete ${a} ${b} ${c})`);

  await locked(page, check);
}

// Issue #57: in presentation the paper is for playing: no new boxes and no selection with the mouse
const settled = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const centre = async (page, id) => {
  await page.waitForFunction((id) => !!document.querySelector('#scene .box[data-box="' + id + '"] rect.body'), id, { timeout: 8000 }).catch(() => {});
  await page.evaluate((id) => { const el = document.querySelector('#scene .box[data-box="' + id + '"] rect.body');
                                if (el) el.scrollIntoView({ block: "center", inline: "center" }); }, id);
  await settled(page);
  return page.evaluate((id) => { const el = document.querySelector('#scene .box[data-box="' + id + '"] rect.body');
                                 if (!el) return null; const r = el.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, id);
};

async function locked(page, check) {
  const p = (await cljs(page, '(box "print" 3300 700)')).trim();
  await cljs(page, `(present ${p} 3300 700)`);
  const n = Number(await cljs(page, "(count (:boxes (current)))"));
  await cljs(page, `(swap! ui assoc :sel [:box ${p}])`);
  await cljs(page, "(presentation true)");
  check("switching to presentation clears the selection", (await cljs(page, "(:sel @ui)")) === "nil");
  const at = await centre(page, p.replace(/^:/, ""));
  if (!at) { check("the presented box is on screen", false, await cljs(page, `[${p} @pres-mode (:present (get-in (current) [:boxes ${p}])) (count (:boxes (scene-of (current))))]`) + " " + await page.evaluate(() => [...document.querySelectorAll("#scene .box")].map((e) => e.getAttribute("data-box")).join(","))); await cljs(page, `(presentation false) (delete ${p})`); return; }
  const empty = [at[0], at[1] + 140];

  await page.mouse.dblclick(empty[0], empty[1]); await settled(page);
  check("in presentation a double-click on the paper opens no box editor",
    !(await page.evaluate(() => !!document.getElementById("box-edit"))));
  await page.mouse.move(empty[0], empty[1]); await page.mouse.down();
  await page.mouse.move(at[0] - 60, at[1] - 30, { steps: 6 }); await page.mouse.up(); await settled(page);
  check("... a frame drawn with the mouse selects nothing", (await cljs(page, "(:sel @ui)")) === "nil" && !(await page.evaluate(() => !!document.getElementById("marquee"))));
  await page.mouse.click(at[0], at[1]); await settled(page);
  check("... a click on a box does not select it", (await cljs(page, "(:sel @ui)")) === "nil");
  await page.keyboard.press("Delete");
  check("... so Delete removes nothing", Number(await cljs(page, "(count (:boxes (current)))")) === n);
  await page.keyboard.down("Shift"); await page.mouse.click(at[0], at[1]); await page.keyboard.up("Shift"); await settled(page);
  check("... nor does ⇧+click", (await cljs(page, "(:sel @ui)")) === "nil");
  await page.keyboard.down("Control"); await page.mouse.click(at[0], at[1]); await page.keyboard.press("a"); await page.keyboard.up("Control"); await settled(page);
  check("... nor ⌘/Ctrl+click and ⌘/Ctrl+A", (await cljs(page, "[(:sel @ui) (:insp @ui)]")) === "[nil nil]");
  await page.mouse.move(at[0], at[1]); await page.mouse.down();
  await page.mouse.move(at[0] + 40, at[1] + 20, { steps: 6 }); await page.mouse.up(); await settled(page);
  check("... a plain drag does not move a presented box",
    (await cljs(page, `(:present (get-in (current) [:boxes ${p}]))`)) === "[3300 700]",
    await cljs(page, `(:present (get-in (current) [:boxes ${p}]))`));
  await page.keyboard.down("Control");
  await page.mouse.move(at[0], at[1]); await page.mouse.down();
  await page.mouse.move(at[0] + 40, at[1] + 20, { steps: 6 }); await page.mouse.up(); await settled(page);
  await page.keyboard.up("Control");
  check("... but in the editor ⌘/Ctrl+drag moves it to a new place",
    (await cljs(page, `(:present (get-in (current) [:boxes ${p}]))`)) !== "[3300 700]" && (await cljs(page, "(:sel @ui)")) === "nil",
    await cljs(page, `(:present (get-in (current) [:boxes ${p}]))`));
  check("... and no box was created", Number(await cljs(page, "(count (:boxes (current)))")) === n);
  await cljs(page, "(presentation false)");
  await cljs(page, `(delete ${p})`);
}

// the tutorial that demonstrates presets: it opens a lesson, so it runs last
export async function presetsTutorial(page, check) {
  const loaded = await until(page, '(do (when-not (sequential? @tutorials) (load-tutorials!)) (boolean (some #(= "presets" (:id %)) (when (sequential? @tutorials) @tutorials))))', "true", 20000);
  check("the presets tutorial is in the catalog", loaded === "true", loaded);
  if (loaded !== "true") return;
  await cljs(page, '(tutorial "presets")');
  const steps = await until(page, "(count (:steps @lesson))", "6", 30000);
  check("the presets tutorial opens as a lesson of six steps", steps === "6", steps);
  if (steps !== "6") return;
  await cljs(page, "(lesson-go! 5)");
  check("... with the three keyframes, numbered in order",
    (await cljs(page, "(mapv (juxt :n :label) (keyframes))")) === '[[1 "calm"] [2 "pulse"] [3 "storm"]]', await cljs(page, "(keyframes)"));
  check("... its controls presented where they are",
    (await cljs(page, "(count (filter :present (vals (:boxes (current)))))")) === "10");
  // recalling from its presets box
  await cljs(page, "(send! :b18 1)");
  check("... and its presets box recalls calm", (await until(page, "(:text (get-in (current) [:boxes :b13]))", '"knob 0.5 50 2 log strobe"')) === '"knob 0.5 50 2 log strobe"',
    await cljs(page, "(:text (get-in (current) [:boxes :b13]))"));
  await cljs(page, "(close-lesson!)");
  check("the lesson closes", (await until(page, "(nil? @lesson)", "true")) === "true");
}

// the patterns tutorial: a pbind played, rendered into a canvas hz and through a canvas time map
export async function patternsTutorial(page, check) {
  const loaded = await until(page, '(do (when-not (sequential? @tutorials) (load-tutorials!)) (boolean (some #(= "patterns" (:id %)) (when (sequential? @tutorials) @tutorials))))', "true", 20000);
  check("the patterns tutorial is in the catalog", loaded === "true", loaded);
  if (loaded !== "true") return;
  await cljs(page, '(tutorial "patterns")');
  const steps = await until(page, "(count (:steps @lesson))", "10", 30000);
  check("the patterns tutorial opens as a lesson of ten steps", steps === "10", steps);
  if (steps !== "10") return;
  await cljs(page, "(lesson-go! 9)");
  const kinds = await until(page, '(boolean (some #{"pattern 3"} (map :text (vals (:boxes (current))))))', "true", 10000) && await cljs(page, '(set (map :text (vals (:boxes (current)))))');
  check("... with every box of it built", ["pbind 1 loop", "player 110", "render 0 8", "canvas hz", "canvas", "score", "pattern 3"].every((t) => kinds.includes(`"${t}"`)), kinds);
  await cljs(page, "(lesson-go! 6)");
  const drawn = await until(page, "(pos? (count (rest (rest (live-tree :b14)))))", "true", 10000);
  check("... the render draws the pbind into the canvas hz", drawn === "true",
    await cljs(page, "[(get-in (current) [:boxes :b1]) (live-tree :b14)]"));
  await cljs(page, "(lesson-go! 7)");
  await cljs(page, "(send! :b13 :bang)");
  const layers = await until(page, "(let [ns (rest (rest (live-tree :b14)))] [(= #{1 2} (set (map (comp :layer second) ns))) (boolean (some (comp :back second) ns))])", "[true true]", 10000);
  check("... and its time map: two layers, one going backwards", layers === "[true true]", await cljs(page, "(live-tree :b14)"));
}

// the tutorial on notation and time: its thirteen steps run, the free tree is written in measures, the
// chromatic canvas hz is spelled up in sharps and down in flats, and the transposed tree carries its key
export async function oneTwoTreeTutorial(page, check) {
  const loaded = await until(page, '(do (when-not (sequential? @tutorials) (load-tutorials!)) (boolean (some #(= "one-two-tree" (:id %)) (when (sequential? @tutorials) @tutorials))))', "true", 20000);
  check("the one-two-tree tutorial is in the catalog", loaded === "true", loaded);
  if (loaded !== "true") return;
  await cljs(page, '(tutorial "one-two-tree")');
  const steps = await until(page, "(count (:steps @lesson))", "13", 30000);
  check("it opens as a lesson of thirteen steps", steps === "13", steps);
  if (steps !== "13") return;
  await cljs(page, "(lesson-go! 12)");
  const boxes = await until(page, "(count (filter #{:b1 :b2 :b3 :b4 :b5 :b6 :b7 :b8 :b9 :b10 :b11 :b12 :b13 :b14 :b15} (keys (:boxes (current)))))", "15", 15000);
  check("... with its fifteen boxes at the last step: its trees, a roll and a score of them", boxes === "15", boxes);
  check("... the roll and the score cameras on the trees, holding no music",
    (await cljs(page, "[(some? (live-tree :b14)) (some? (live-tree :b15)) (get-in (current) [:boxes :b14 :data]) (get-in (current) [:boxes :b15 :data])]")) === "[true true nil nil]");
  check("... the free tree written in measures, its quick notes a triplet",
    (await cljs(page, "(let [t (as-tree :b4)] [(boolean (kairotic.mt/measured? t)) (count (re-seq #\":tuplet\" (pr-str t)))])")) === "[true 1]",
    await cljs(page, "(as-tree :b4)"));
  const names = await cljs(page, "(kairotic.mt/pitches (quantize :b5))");
  check("... the chromatic canvas hz up in sharps and down in flats", names === '["c4" "c#4" "d4" "d#4" "e4" "f4" "e4" "eb4" "d4" "db4" "c4"]', names);
  const key = await until(page, "(:key (kairotic.mt/attrs (as-tree :b8)))", '"G"', 10000);
  check("... and the tree in Eb, transposed a major third, in G", key === '"G"', key);
  await cljs(page, "(close-lesson!)");
  check("the lesson closes", (await until(page, "(nil? @lesson)", "true")) === "true");
}
