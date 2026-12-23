// SPDX-License-Identifier: MPL-2.0
// Issue #40: the panel on the right can be hidden, shown again (by its handle, or when a tab is asked for) and
// dragged to another width; canvas, canvas hz and score boxes can be resized by their corner, as one event.
// In the app already loaded by tests/browser.mjs with a local work open. check(label, ok, detail).
import { cljs } from "./gestures.mjs";

const until = async (page, src, expected, ms = 8000) => {
  const t0 = Date.now(); let got;
  while (Date.now() - t0 < ms) { got = await cljs(page, src); if (got === expected) return got; await page.waitForTimeout(60); }
  return got;
};
const settled = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const width = (page, sel) => page.evaluate((s) => document.querySelector(s).getBoundingClientRect().width, sel);
const hiddenEl = (page, sel) => page.evaluate((s) => getComputedStyle(document.querySelector(s)).display === "none", sel);

export async function layout(page, check) {
  if ((await cljs(page, "(:mode @hist)")) !== ":local") { check("a local work is open for the layout tests", false); return; }

  // ── the panel on the right ──
  await cljs(page, "(side-panel :auto)");
  await settled(page);
  const patch0 = await width(page, "#canvas-wrap");
  await page.click("#side-hide");
  await settled(page);
  check("» hides the panel on the right", await hiddenEl(page, "#side-pane"));
  check("... and the patch takes the room", (await width(page, "#canvas-wrap")) > patch0 + 200, `${patch0} → ${await width(page, "#canvas-wrap")}`);
  check("... the handle offers it back", (await page.textContent("#side-toggle")) === "‹");
  check("... and it is remembered in this browser", (await page.evaluate(() => localStorage.getItem("kairotic.side"))).includes(":open false"));
  await page.click("#side-toggle");
  await settled(page);
  check("the handle shows it again", !(await hiddenEl(page, "#side-pane")) && (await page.textContent("#side-toggle")) === "›");
  await cljs(page, "(side-panel false)");
  await cljs(page, '(docs "guide")');
  await settled(page);
  check("asking for help shows the panel again", !(await hiddenEl(page, "#side-pane")) && (await cljs(page, "(:open (side-panel))")) === "true");
  await cljs(page, "(side-panel false)");
  await cljs(page, '(select-tab! "code")');
  check("... and so does asking for the Code tab", (await cljs(page, "(:open (side-panel))")) === "true");

  // dragging the splitter
  await settled(page);
  const sp = await page.evaluate(() => { const r = document.getElementById("side-split").getBoundingClientRect(); return [r.x + r.width / 2, r.y + Math.min(120, r.height - 10)]; });
  const before = await width(page, "#side-pane");
  await page.mouse.move(sp[0], sp[1]);
  await page.mouse.down();
  await page.mouse.move(sp[0] - 120, sp[1], { steps: 6 });
  await page.mouse.up();
  await settled(page);
  const after = await width(page, "#side-pane");
  check("dragging the splitter widens the panel", after > before + 80, `${before} → ${after}`);
  check("... and its width is kept", Number(await cljs(page, "(:w (side-panel))")) > 0);
  await cljs(page, "(side-panel 100)");
  await settled(page);
  check("the panel is never narrower than its minimum", (await width(page, "#side-pane")) >= 258, String(await width(page, "#side-pane")));
  await cljs(page, "(side-panel :auto)");
  check("(side-panel :auto) gives it back its proportion", (await cljs(page, "(side-panel)")) === "{:open true, :w nil}");

  // ── resizing a canvas, a score ──
  const events = "(depth-of (norm (:pos @world)))";
  const fq = (await cljs(page, '(box "canvas hz" 2800 900)')).trim();
  const dims = `(box-dims ${fq} (get-in (current) [:boxes ${fq}]))`;
  check("a canvas hz starts at its default size", (await cljs(page, dims)) === "[420 200]");
  let n0 = Number(await cljs(page, events));
  await cljs(page, `(resize ${fq} 640 300)`);
  check("(resize …) gives it a size of its own", (await cljs(page, dims)) === "[640 300]");
  check("... as one event", Number(await cljs(page, events)) === n0 + 1);
  check("... its data is drawn in the whole box", (await cljs(page, `(let [b (get-in (current) [:boxes ${fq}]) g (canvas-geom nil ${fq} b)] (= [(:w g) (:h g)] [(- 640 40 6) (- 300 hdr 3 6)]))`)) === "true");
  check("... the work's code keeps it", (await cljs(page, `(str/includes? (patch->code (current)) "(resize ${fq} 640 300)")`)) === "true");
  check("a size too small is kept at the minimum", (await cljs(page, `(resize ${fq} 10 10)`)) === "[220 110]");
  const tb = (await cljs(page, '(box "metro 100" 2800 1300)')).trim();
  check("a box that is not drawn with a size refuses one", (await cljs(page, `(resize ${tb} 300 300)`)).startsWith("ERR"));
  check("a size is a change of layout (Perform counts it so)", (await cljs(page, `(layout-ev? (current) [:size ${fq} 300 200])`)) === "true");
  check("... and a merge sees it", (await cljs(page, `(contains? (:mod (summarize [[:size ${fq} 300 200]])) ${fq})`)) === "true");

  // dragging its corner
  await cljs(page, `(resize ${fq} 420 200)`);
  const corner = async () => {
    await page.waitForFunction((n) => document.querySelector('#scene .box[data-box="' + n + '"] .resize-corner'), fq.slice(1), { timeout: 8000 });
    await page.evaluate((n) => document.querySelector('#scene .box[data-box="' + n + '"] .resize-corner').scrollIntoView({ block: "center", inline: "center" }), fq.slice(1));
    await settled(page);
    return page.evaluate((n) => { const r = document.querySelector('#scene .box[data-box="' + n + '"] .resize-corner').getBoundingClientRect(); return [r.x + r.width * 0.75, r.y + r.height * 0.75]; }, fq.slice(1));
  };
  let [cx, cy] = await corner();
  n0 = Number(await cljs(page, events));
  await page.mouse.move(cx, cy);
  await page.mouse.down();
  await page.mouse.move(cx + 100, cy + 50, { steps: 8 });
  await page.mouse.up();
  const got = await until(page, `(:size (get-in (current) [:boxes ${fq}]))`, "[520 250]");
  check("dragging the corner resizes the box", got === "[520 250]", got);
  check("... as one event on release", Number(await cljs(page, events)) === n0 + 1, await cljs(page, events));
  [cx, cy] = await corner();
  await page.mouse.dblclick(cx, cy);
  check("a double-click on the corner brings back the default size", (await until(page, dims, "[420 200]")) === "[420 200]", await cljs(page, dims));

  // a score: its width reflows the notation, its height follows it
  const st = (await cljs(page, `(box "tree" 2800 1400)`)).trim();
  const sq = (await cljs(page, `(box "score" 2800 1560)`)).trim();
  await cljs(page, `(code ${st} "[:voice [:measure {:meter [4 4]} \\"c4/1 d4 e4 f4\\"]]") (connect ${st} 0 ${sq} 0) (resize ${sq} 700 120)`);
  await until(page, `(some? (get-in @score-cache [${sq} :h]))`, "true");
  const sdims = `(box-dims ${sq} (get-in (current) [:boxes ${sq}]))`;
  check("a score takes the width it is given", (await cljs(page, `(first ${sdims})`)) === "700");
  check("... and keeps the height of its notation", (await cljs(page, `(= (second ${sdims}) (max 90 (+ hdr 8 (or (get-in @score-cache [${sq} :h]) 70))))`)) === "true");
  await cljs(page, `(delete ${fq} ${tb} ${st} ${sq})`);

  // ── the patch and the panel on the right do not grow with each other (issue #166) ──
  // a step of a lesson with a long explanation: the strip scrolls, the panes keep their height
  await cljs(page, "(side-panel true)");
  await settled(page);
  const box = (sel) => page.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [Math.round(r.top), Math.round(r.height)]; }, sel);
  const patchSel = 'section.pane[aria-label="Patch"]';
  const [, ph0] = await box(patchSel);
  const [, sh0] = await box("#side-pane");
  const was = await page.evaluate(() => { const l = document.getElementById("lesson"); const n = document.getElementById("lesson-note");
    const w = { hidden: l.hidden, html: n.innerHTML }; l.hidden = false;
    n.innerHTML = Array.from({ length: 16 }, (_, i) => `<p>Paragraph ${i}: a long explanation of the step, with enough words to wrap over several lines in the strip above the patch.</p>`).join("");
    return w; });
  await settled(page);
  const [, ph1] = await box(patchSel);
  const [, sh1] = await box("#side-pane");
  check("a long step of a lesson does not make the patch taller", ph1 === ph0, `${ph0} → ${ph1}`);
  check("... nor the panel on the right", sh1 === sh0, `${sh0} → ${sh1}`);
  check("... its explanation scrolls inside the strip", await page.evaluate(() => {
    const n = document.getElementById("lesson-note"); return n.scrollHeight > n.clientHeight + 10; }));
  check("... and the patch keeps room to work in", (await box("#canvas-wrap"))[1] >= 150, String((await box("#canvas-wrap"))[1]));
  await page.evaluate((w) => { document.getElementById("lesson").hidden = w.hidden; document.getElementById("lesson-note").innerHTML = w.html; }, was);
  // a long tab on the right scrolls inside the panel
  await cljs(page, '(docs "guide")');
  await settled(page);
  const [, sh2] = await box("#side-pane");
  check("a long tab on the right scrolls inside it, the panel keeps its height", sh2 === sh0, `${sh0} → ${sh2}`);
  await cljs(page, '(select-tab! "code")');

  // ── the app as one screen: no scroll of the page, History and REPL in the dock under the work ──
  await cljs(page, "(dock :history)");
  await cljs(page, "(dock :auto)");
  await settled(page);
  const fits = () => page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1);
  check("the page does not scroll: the app is one screen", await fits(),
        String(await page.evaluate(() => [document.documentElement.scrollHeight, innerHeight])));
  check("... the dock opens on the History", !(await hiddenEl(page, "#hist-pane")) && (await hiddenEl(page, "#repl-pane")));
  const patchH0 = (await box("#canvas-wrap"))[1];
  await page.click("#dock-repl");
  await settled(page);
  check("its REPL tab shows the REPL instead", !(await hiddenEl(page, "#repl-pane")) && (await hiddenEl(page, "#hist-pane")));
  await page.click("#dock-repl");
  await settled(page);
  check("a click on the open tab folds the dock", await page.evaluate(() => document.getElementById("dock").classList.contains("folded")));
  check("... the patch takes the room", (await box("#canvas-wrap"))[1] > patchH0 + 100, `${patchH0} → ${(await box("#canvas-wrap"))[1]}`);
  check("... and it is remembered in this browser", (await page.evaluate(() => localStorage.getItem("kairotic.dock"))).includes(":open false"));
  await cljs(page, '(eval-str "(+ 40 2)")').catch(() => {});
  await cljs(page, '(repl-print! "out" "42")');
  check("folded, its bar sums up the history and the REPL's last answer",
        /Moment|events/.test(await page.textContent("#dock-sum")) && (await page.textContent("#dock-sum")).includes("λ 42"),
        await page.textContent("#dock-sum"));
  check("... and marks the REPL tab when something new is written there", await page.evaluate(() => document.getElementById("dock-repl").classList.contains("news")));
  await page.keyboard.press("Escape");
  await page.mouse.click(5, 5);
  await page.keyboard.press("Control+j");
  await settled(page);
  check("Ctrl/⌘+J unfolds it", !(await page.evaluate(() => document.getElementById("dock").classList.contains("folded"))));
  await cljs(page, "(dock 300)");
  await settled(page);
  check("(dock 300) opens it 300 px high", Math.abs((await box("#dock"))[1] - 300) < 2, String((await box("#dock"))[1]));
  check("... and the page still does not scroll", await fits());
  await cljs(page, '(to-repl! "(+ 1 2)")');
  await settled(page);
  check("writing in λ from elsewhere (a command of the Help) opens the REPL", !(await hiddenEl(page, "#repl-pane")));
  await cljs(page, "(dock :history)");
  await page.click("#hist-more-btn");
  check("⋯ shows what the History uses less", !(await hiddenEl(page, "#hist-more")) && !(await hiddenEl(page, "#merge-btn")));
  await page.mouse.click(5, 5);
  check("... and a click elsewhere hides it", await hiddenEl(page, "#hist-more"));
  await cljs(page, "(show-help! nil)");
  check("the REPL's cheat sheet is a topic of the Help, its commands written in λ with a click",
        await page.evaluate(() => document.querySelectorAll("#help-view .repl-topic code.run").length > 20));
  await cljs(page, '(select-tab! "code")');
  await cljs(page, "(dock :auto)");
  await cljs(page, "(dock :history)");

  // ── a phone (≤ 860 px): the patch takes the screen, one bottom sheet gathers the tabs ──
  const wide = page.viewportSize();
  await page.setViewportSize({ width: 390, height: 780 });
  await settled(page);
  check("on a phone the page does not scroll either", await fits(),
        String(await page.evaluate(() => [document.documentElement.scrollHeight, innerHeight])));
  check("... the panel on the right is in the bottom sheet", await page.evaluate(() => document.getElementById("side-pane").parentNode.id === "dock"));
  await page.click("#dock-code");
  await settled(page);
  check("... its Code tab shows the code there", !(await hiddenEl(page, "#side-pane")) && !(await hiddenEl(page, "#panel-code"))
        && (await hiddenEl(page, "#hist-pane")));
  await cljs(page, "(dock :history)");
  await cljs(page, '(select-tab! "help")');
  await settled(page);
  check("... a tab asked for (Help) opens the sheet on it", (await page.getAttribute("#dock-help", "aria-selected")) === "true"
        && !(await hiddenEl(page, "#panel-help")));
  const drag = async (toY) => {
    const r = await page.evaluate(() => { const b = document.getElementById("dock-bar").getBoundingClientRect(); return [b.x + b.width / 2, b.y + 6]; });
    await page.mouse.move(r[0], r[1]); await page.mouse.down();
    await page.mouse.move(r[0], (r[1] + toY) / 2, { steps: 4 }); await page.mouse.move(r[0], toY, { steps: 4 }); await page.mouse.up();
    await settled(page);
  };
  await drag(90);
  check("... dragged up, it takes almost the whole screen", await page.evaluate(() => document.getElementById("dock").classList.contains("full")));
  await drag(760);
  check("... dragged down, it folds, and the patch has the screen", await page.evaluate(() => document.getElementById("dock").classList.contains("folded")));
  await page.click("#transport-more");
  check("... what the patch's header uses less is under its ⋯", !(await hiddenEl(page, "#pres-toggle")));
  await page.click("#transport-more");
  await page.setViewportSize(wide);
  await settled(page);
  check("back to a wide screen, the panel is beside the patch again", await page.evaluate(() => document.getElementById("side-pane").parentNode.classList.contains("work"))
        && !(await hiddenEl(page, "#side-pane")));
  await cljs(page, '(select-tab! "code")');
  await cljs(page, "(dock :auto)");
  await cljs(page, "(dock :history)");

  // ── the page never grows with the work: the patch is a window over it, scrolled in 2D ──
  const bounds = () => page.evaluate(() => {
    const w = innerWidth, r = (s) => document.querySelector(s).getBoundingClientRect(), cw = document.getElementById("canvas-wrap");
    return { page: document.documentElement.scrollWidth <= w, work: r(".work").right <= w + 1, patch: r("#canvas-wrap").right <= w + 1,
             scrolls: cw.scrollWidth > cw.clientWidth, got: `${document.documentElement.scrollWidth} ${Math.round(r(".work").width)} ${Math.round(r("#canvas-wrap").width)} / ${w}` };
  });
  const wideBox = await cljs(page, `(box "msg ${"a very long message ".repeat(14)}" 60 60)`);
  await settled(page);
  let bd = await bounds();
  check("a box wider than the screen does not widen the page: the patch scrolls", bd.page && bd.work && bd.patch && bd.scrolls, bd.got);
  // a long history drew a timeline wider than the screen, and the whole page took its width (the patch with it)
  await cljs(page, `(dotimes [i 90] (move ${wideBox} (+ 60 i) 60))`);
  await settled(page);
  bd = await bounds();
  check("... nor does a long history", bd.page && bd.work && bd.patch, bd.got);
  for (let i = 0; i < 12; i++) await cljs(page, `(do (new-line "a-rather-long-line-name-${i}") (switch-line! "main"))`);
  await settled(page);
  bd = await bounds();
  check("... nor do many line tabs: they scroll on their own row", bd.page && bd.work && bd.patch
        && (await page.evaluate(() => { const t = document.querySelector(".line-tabs"); return t.scrollWidth > t.clientWidth && t.getBoundingClientRect().right <= innerWidth + 1; })), bd.got);
  await cljs(page, `(do (present ${wideBox} 40 40) (presentation true))`);
  await settled(page);
  bd = await bounds();
  check("... nor presenting it", bd.page && bd.work && bd.patch, bd.got);
  await cljs(page, "(presentation false)");
  await page.setViewportSize({ width: 390, height: 780 });
  await settled(page);
  bd = await bounds();
  check("... nor on a phone", bd.page && bd.patch, bd.got);
  await page.setViewportSize(wide);
  // a box that did not change keeps its element when the patch is drawn again (selecting a box redrew every tree
  // and score of the patch)
  const keepA = await cljs(page, '(box "tree" 60 400)'), keepB = await cljs(page, '(box "+ 1" 400 400)');
  await settled(page);
  await page.evaluate((id) => { window.__kept = document.querySelector(`#scene .box[data-box="${id}"]`); }, keepA.slice(1));
  await cljs(page, `(do (swap! ui assoc :sel [:box ${keepB}]) (render-scene (current)) :ok)`);
  await settled(page);
  check("a box that did not change keeps its drawing when another is selected",
        await page.evaluate((id) => window.__kept && window.__kept === document.querySelector(`#scene .box[data-box="${id}"]`), keepA.slice(1)));
  await cljs(page, `(delete ${keepA} ${keepB})`);
  // a section in a grove @ costs one box: the patch draws only the line on screen, not what a line box holds
  const drawn = () => page.evaluate(() => [document.querySelectorAll("#scene > g.box").length, document.querySelectorAll("#scene .prelude-slot").length]);
  const g0 = await drawn();
  const grove = await cljs(page, '(let [g (box "grove @layout-sec" 60 400)] (enter-line g) (dotimes [i 6] (box "tree" 40 (+ 40 (* 160 i)))) (back-line) g)');
  await settled(page);
  const g1 = await drawn();
  check("... and a grove @ draws one box, not the trees inside it", g1[0] === g0[0] + 1 && g1[1] === g0[1], `${g0} → ${g1}`);
  await cljs(page, `(delete ${grove})`);
  for (let i = 0; i < 12; i++) await cljs(page, `(archive-line "a-rather-long-line-name-${i}")`);
  await cljs(page, `(delete ${wideBox})`);
  await settled(page);
}
