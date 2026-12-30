// SPDX-License-Identifier: MPL-2.0
// Zoom of the patch (#650): the wheel around the pointer, its stop at 100 %, the ladder it makes with the time of a
// tree, the whole patch and back, edits from far away, a zoom for each line, nothing written.
// In the app already loaded by tests/browser.mjs with a local work open. check(label, ok, detail).
import { cljs } from "./gestures.mjs";

export async function zoom(page, check) {
  if ((await cljs(page, "(:mode @hist)")) !== ":local") { check("a local work is open for the zoom tests", false); return; }
  const from = await cljs(page, "(active-line)");
  const z = async () => +(await cljs(page, "(zoom-now)"));
  const rect = (id) => page.evaluate((id) => { const r = document.querySelector(`#scene .box[data-box="${id}"]`).getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }, id);
  // one gesture of n steps, at a point (its steps sent together: a slow machine cannot break it in two), after a pause
  const wheel = async (x, y, dy, n) => {
    await page.waitForTimeout(320);
    await page.evaluate(([x, y, dy, n]) => {
      const el = document.elementFromPoint(x, y);
      for (let i = 0; i < n; i++) el.dispatchEvent(new WheelEvent("wheel", { bubbles: true, cancelable: true, ctrlKey: true, deltaY: dy, clientX: x, clientY: y }));
      return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    }, [x, y, dy, n]);
  };

  await cljs(page, '(new-line "zoomtest")');
  await cljs(page, '(box :b9801 "tree" 200 200)');
  await cljs(page, '(tree! :b9801 [:voice [:measure {:meter [4 4]} "c4/1 d4 e4 f4"] [:measure "g4/1 a4 b4 c5"]])');
  await cljs(page, '(box :b9802 "osc~ 220" 200 900)');
  await cljs(page, '(box :b9803 "gain~ 0.2" 2600 1500)');
  await page.evaluate(() => document.activeElement && document.activeElement.blur());
  const n0 = await cljs(page, "(history-size)");
  check("a new line is seen at 100 %", (await z()) === 1 && (await page.textContent("#zoom-pct")) === "100 %");

  // whole, and back
  await page.evaluate(() => { const w = document.getElementById("canvas-wrap"); w.scrollLeft = 120; w.scrollTop = 90; });
  await page.keyboard.press("Control+Shift+0");
  const far = await z();
  const pane = await page.evaluate(() => { const r = document.getElementById("canvas-wrap").getBoundingClientRect(); return { x: r.x, y: r.y, r: r.right, b: r.bottom }; });
  let a = await rect("b9801"), c = await rect("b9803");
  check("⇧⌘0 shows the whole patch", far < 0.5 && a.x >= pane.x && a.y >= pane.y && c.x + c.w <= pane.r && c.y + c.h <= pane.b, `${far}`);
  await page.keyboard.press("Control+Shift+0");
  check("... again, back to where it was", (await z()) === 1 && (await page.evaluate(() => { const w = document.getElementById("canvas-wrap"); return [w.scrollLeft, w.scrollTop].join(); })) === "120,90");
  await page.click("#zoom-all");
  check("... and so does its button", Math.abs((await z()) - far) < 1e-6);

  // from far away: its text, a press that shakes, a drag, a new box where it is asked for
  let q = await rect("b9802"), x = q.x + q.w / 2, y = q.y + q.h / 2;
  await page.mouse.move(x, y);
  check("far away, the text of the box under the pointer is shown", (await page.textContent("#zoom-tip")) === "osc~ 220" && await page.isVisible("#zoom-tip"));
  const at = () => cljs(page, "((juxt :x :y) (get-in (current) [:boxes :b9802]))");
  await page.mouse.down(); await page.mouse.move(x + 1, y); await page.mouse.up();
  check("... a press that shakes a pixel does not move it", (await at()) === "[200 900]", await at());
  await page.waitForTimeout(700);
  await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + 40, y, { steps: 4 }); await page.mouse.up();
  const moved = JSON.parse((await at()).replace(" ", ","));
  check("... and a drag takes it as far as the pointer goes", Math.abs(moved[0] - 200 - 40 / far) < 12 && moved[1] === 900, `${moved} at ${far}`);
  check("... one event of the history, and the zoom none", +(await cljs(page, "(history-size)")) === +n0 + 1);

  // the ladder: over a tree, far away, the patch comes closer, and stops at 100 %; then the tree's time
  a = await rect("b9801"); x = a.x + a.w * 0.6; y = a.y + a.h * 0.6;
  await wheel(x, y, -100, 20);
  a = await rect("b9801");
  check("⌘/Ctrl+wheel over a far tree brings the patch closer, and stops at 100 %", (await z()) === 1 && (await cljs(page, "(get (:ctview @ui) :b9801)")) === "nil", `${await z()}`);
  check("... around the pointer", Math.abs((x - a.x) / a.w - 0.6) < 0.02 && Math.abs((y - a.y) / a.h - 0.6) < 0.05, JSON.stringify([x, y, a]));
  await wheel(x, y, -100, 3);
  check("... and going on, it opens the time of the tree", (await z()) === 1 && (await cljs(page, "(get (:ctview @ui) :b9801)")).startsWith("["));
  await wheel(x, y, 100, 12);
  check("away: the tree whole first", (await z()) === 1 && (await cljs(page, "(get (:ctview @ui) :b9801)")) === "nil");
  await wheel(x, y, 100, 4);
  check("... then the patch goes away", (await z()) < 0.6);
  await page.mouse.move(x, y);
  await page.keyboard.press("Control+0");
  check("⌘0: 100 %", (await z()) === 1);

  // the buttons in the corner let through what is dragged over them
  const top = () => page.evaluate(() => { const r = document.getElementById("zoom-pct").getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.id || "patch"; });
  await page.mouse.move(pane.x + 8, pane.y + 8); await page.mouse.down();
  const during = await top(); await page.mouse.move(pane.x + 9, pane.y + 8); await page.mouse.up();
  check("the zoom buttons do not catch what is dragged over them", during !== "zoom-pct" && (await top()) === "zoom-pct", during);

  // closer never enters a box; each line keeps its zoom; what is written nowhere
  await page.click("#zoom-in");
  check("+ goes on over 100 %", (await z()) === 1.5 && (await cljs(page, '(line-name (active-line))')) === '"zoomtest"');
  await cljs(page, `(go-line ${from})`);
  check("another line has its own zoom", (await z()) === 1 && (await page.textContent("#zoom-pct")) === "100 %", `${await z()}`);
  await cljs(page, '(go-line "zoomtest")');
  check("... and this one its own when it is back", (await z()) === 1.5 && (await page.textContent("#zoom-pct")) === "150 %");
  await page.click("#zoom-pct");
  await cljs(page, `(go-line ${from})`);
  const gone = await cljs(page, '(archive-line "zoomtest")');
  check("the line of these tests is archived", !gone.startsWith("ERR"), gone);
}
