// SPDX-License-Identifier: MPL-2.0
// The grey grip on the left of a box means that its body does something when pressed; any other box is dragged from
// anywhere (#650). In the app loaded by tests/browser.mjs with a local work open. check(label, ok, detail).
import { cljs } from "./gestures.mjs";

const until = async (page, src, ok, ms = 6000) => {
  const t0 = Date.now(); let got;
  while (Date.now() - t0 < ms) { got = await cljs(page, src); if (ok(got)) return got; await page.waitForTimeout(100); }
  return got;
};
const make = async (page, text, x, y) => (await cljs(page, `(box ${JSON.stringify(text)} ${x} ${y})`)).trim();
// a point of a box (its own coordinates) on screen, scrolled into view
const at = async (page, id, dx, dy) => {
  const sel = `#scene .box[data-box="${id.slice(1)}"] rect.body`;
  await page.waitForSelector(sel, { state: "attached", timeout: 8000 });
  await page.evaluate((s) => document.querySelector(s).scrollIntoView({ block: "center", inline: "center" }), sel);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const r = await page.evaluate((s) => { const b = document.querySelector(s).getBoundingClientRect(); return [b.x, b.y]; }, sel);
  return [r[0] + dx, r[1] + dy];
};
const drag = async (page, [x, y], dx, dy) => {
  await page.mouse.move(x, y); await page.mouse.down();
  await page.mouse.move(x + dx / 2, y + dy / 2); await page.mouse.move(x + dx, y + dy); await page.mouse.up();
  await page.waitForTimeout(150);
};
const place = (page, id) => cljs(page, `((juxt :x :y) (get-in (current) [:boxes ${id}]))`);

export async function grip(page, check) {
  if ((await cljs(page, "(:mode @hist)")) !== ":local") { check("a local work is open for the grip tests", false); return; }
  await cljs(page, "(stop)");
  await cljs(page, `(do (comp/define! "looked" {:io [1 0] :size [120 40] :view [:rect {:x 10 :y 10 :w 20 :h 20}]})
                        (comp/define! "pressed" {:io [1 0] :size [120 40] :on-press true :view [:rect {:x 10 :y 10 :w 20 :h 20}]
                                                 :receive (fn [{:keys [value state]}] {:state (conj (or state []) value)})}))`);

  // which boxes have it, their packages brought by writing them
  for (const [i, k] of ["knob", "scale", "midiin"].entries()) {
    const id = await make(page, k, 3600 + 200 * i, 1700);
    await until(page, `(boolean (comp/lookup "${k}"))`, (g) => g === "true", 20000);
    await cljs(page, `(delete ${id})`);
  }
  const has = await cljs(page, `(mapv (fn [t] (touched? {:text t})) ["msg 60" "bang" "number" "knob" "buttons" "quantize" "sample" "pressed"])`);
  check("a box whose body does something when pressed has a grip", has === "[true true true true true true true true]", has);
  const not = await cljs(page, `(mapv (fn [t] (touched? {:text t})) ["scale 0 1 0 10" "midiin" "looked" "+ 1" "metro 500"])`);
  check("... and no other box has one", not === "[false false false false false]", not);

  // only looked at: no grip, no room kept for one, dragged by its body, and its class changed with a double click
  const a = await make(page, "looked", 2600, 1700), b = await make(page, "pressed", 2600, 1800);
  const pa = await at(page, a, 60, 20);
  const drawn = await page.evaluate((ids) => ids.map((id) => {
    const e = document.querySelector(`#scene .box[data-box="${id}"]`);
    return [e.querySelectorAll(".grip").length, Number(e.querySelector("rect.body").getAttribute("width"))];
  }), [a.slice(1), b.slice(1)]);
  check("a box that is only looked at has neither the grip nor its width", JSON.stringify(drawn) === "[[0,120],[1,128]]", JSON.stringify(drawn));
  await drag(page, pa, 40, 30);
  const moved = await place(page, a);
  check("... it is dragged by its body", moved !== "[2600 1700]", moved);
  const [dx, dy] = await at(page, a, 60, 20);
  await page.mouse.dblclick(dx, dy);
  const ed = await until(page, "(boolean (or (:editor @ui) (:edit @ui) (:box-opened @ui)))", (g) => g === "true");
  check("... and a double click on it opens its field", ed === "true", ed);
  await page.keyboard.press("Escape"); await page.waitForTimeout(150);

  // pressed: its body sends a bang and does not move it, its grip does
  await cljs(page, "(play)");
  await until(page, "(eng/running?)", (g) => g === "true");
  await drag(page, await at(page, b, 60, 20), 40, 30);
  const got = await until(page, `(get-in @eng/rt [:states (fid ${b})])`, (g) => g !== "nil");
  check("a press on a box with :on-press and no gesture sends it one bang", got === "[:bang]", got);
  check("... and does not move it", (await place(page, b)) === "[2600 1800]", await place(page, b));
  await drag(page, await at(page, b, 4, 20), 40, 30);
  const by = await place(page, b);
  check("... its grip does", by !== "[2600 1800]", by);
  await cljs(page, `(do (stop) (delete ${a}) (delete ${b}) (swap! comp/registry dissoc "looked" "pressed"))`);
}
