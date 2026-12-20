// SPDX-License-Identifier: MPL-2.0
// Discussion #172: futuribles from an outlet. (futures box outlet) lists what may follow, each with its why;
// (offer-futures! …) shows them as ghosts — new boxes wired from that outlet, outside the history —; keeping one
// writes it and its wire as one event and takes the others away; (discard!) forgets them.
// In the app already loaded by tests/browser.mjs with a local work open. check(label, ok, detail).
import { cljs } from "./gestures.mjs";

export async function futures(page, check) {
  if ((await cljs(page, "(:mode @hist)")) !== ":local") { check("a local work is open for the futures tests", false); return; }
  const osc = (await cljs(page, '(box "osc~ 220" 3200 100)')).trim();
  const first = await cljs(page, `(first (futures ${osc} 0))`);
  check("(futures box outlet): what followed that outlet in the corpus comes first", /:class "gain~"/.test(first), first);
  check("... with its why: what it does, how many times, what it implies",
    (await cljs(page, `(let [w (:why (first (futures ${osc} 0)))] [(boolean (re-find #"after osc~'s outlet 0" (:seen w))) (string? (:line w))])`)) === "[true true]");
  check("... five of them", (await cljs(page, `(count (futures ${osc} 0))`)) === "5");
  check("an outlet the box does not have is refused", (await cljs(page, `(futures ${osc} 3)`)).startsWith("ERR "));

  const depth = await cljs(page, "(depth-of (norm (:pos @world)))");
  const ids = await cljs(page, `(offer-futures! ${osc} 0)`);
  const n = await cljs(page, `(count ${ids})`);
  check("(offer-futures! …) shows them as ghosts", n === "5" && (await cljs(page, `(every? (fn [id] (some? (ghost-of id))) ${ids})`)) === "true", ids);
  check("... boxes on the patch, each wired from the outlet",
    (await cljs(page, `(every? (fn [id] (some (fn [[a o b _]] (and (= a ${osc}) (= o 0) (= b id))) (:lines (current)))) ${ids})`)) === "true");
  check("... drawn as ghosts", await page.evaluate((id) => !!document.querySelector(`#scene .box.ghost[data-box="${id}"]`),
    (await cljs(page, `(name (first ${ids}))`)).replace(/"/g, "")));
  check("... seen, not played: the engine has none of them",
    (await cljs(page, `(some (fn [id] (get-in (engine-patch) [:boxes id])) ${ids})`)) === "nil");
  check("... and nothing in the history", (await cljs(page, "(depth-of (norm (:pos @world)))")) === depth);

  const tails = await cljs(page, `(vec (keep (fn [[id g]] (when (:tail-of g) id)) (:boxes (preview))))`);
  check("... each with its tail, fainter, wired from it",
    (await cljs(page, `(every? (fn [t] (let [h (get-in (preview) [:boxes t :tail-of])] (some (fn [[a _ b _]] (and (= a h) (= b t))) (:lines (current))))) ${tails})`)) === "true" &&
    (await cljs(page, `(count ${tails})`)) !== "0" &&
    await page.evaluate((id) => !!document.querySelector(`#scene .box.ghost.faint[data-box="${id}"]`), (await cljs(page, `(name (first ${tails}))`)).replace(/"/g, "")));
  const kept = await cljs(page, `(first ${ids})`);
  await cljs(page, `(keep! ${kept})`);
  check("keeping one writes it and its wire", (await cljs(page, `[(:text (get-in (current) [:boxes ${kept}])) (some (fn [l] (= l [${osc} 0 ${kept} 0])) (:lines (current)))]`)) === '["gain~ 0.2" true]',
    await cljs(page, `(get-in (current) [:boxes ${kept}])`));
  check("... as one event", Number(await cljs(page, "(depth-of (norm (:pos @world)))")) === Number(depth) + 1);
  const left = await cljs(page, "(vec (keys (:boxes (preview))))");
  check("... the other futuribles go; its tail stays, a ghost still",
    left !== "[]" && (await cljs(page, `(every? (fn [id] (= ${kept} (get-in (preview) [:boxes id :tail-of]))) ${left})`)) === "true", left);
  const tail = await cljs(page, `(first ${left})`);
  await cljs(page, `(keep! ${tail})`);
  check("keeping the tail writes it, wired from the box kept",
    (await cljs(page, `[(some? (get-in (current) [:boxes ${tail}])) (boolean (some (fn [[a _ b _]] (and (= a ${kept}) (= b ${tail}))) (:lines (current)))) (preview)]`)) === "[true true nil]");
  check("... as one event more", Number(await cljs(page, "(depth-of (norm (:pos @world)))")) === Number(depth) + 2);

  const again = await cljs(page, `(offer-futures! ${kept} 0)`);
  await cljs(page, "(discard!)");
  check("(discard!) forgets them, writing nothing",
    (await cljs(page, `[(preview) (some (fn [id] (get-in (current) [:boxes id])) ${again})]`)) === "[nil nil]");

  // a tail kept at once brings its futurible with it
  const third = await cljs(page, `(offer-futures! ${osc} 0)`);
  const t0 = await cljs(page, `(some (fn [[id g]] (when (= (first ${third}) (:tail-of g)) id)) (:boxes (preview)))`);
  await cljs(page, `(keep! ${t0})`);
  check("keeping a tail keeps its futurible too, in one event",
    (await cljs(page, `[(some? (get-in (current) [:boxes (first ${third})])) (some? (get-in (current) [:boxes ${t0}])) (preview)]`)) === "[true true nil]" &&
    Number(await cljs(page, "(depth-of (norm (:pos @world)))")) === Number(depth) + 3);

  await cljs(page, `(delete ${osc} ${kept} ${tail} (first ${third}) ${t0})`);

  // the gesture: ⌥+drag from an outlet asks for its futuribles; let go on one, it is written with its wire
  const src = (await cljs(page, '(box "osc~ 330" 3200 600)')).trim();
  await page.waitForTimeout(200);
  const outAt = () => page.evaluate((id) => {
    const el = document.querySelector(`#canvas .box[data-box="${id.slice(1)}"] .port.out`);
    el.scrollIntoView({ block: "center", inline: "center" });
    const r = el.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, src);
  const press = async () => {
    const o = await outAt();
    await page.keyboard.down("Alt"); await page.mouse.move(o[0], o[1]); await page.mouse.down();
    await page.mouse.move(o[0] + 20, o[1] + 30, { steps: 3 }); await page.waitForTimeout(250);
    return o;
  };
  const d0 = Number(await cljs(page, "(depth-of (norm (:pos @world)))"));
  const o = await press();
  const seen = await page.evaluate(() => [document.querySelectorAll("#canvas .box.ghost").length,
    document.querySelectorAll("#canvas .wire.ghost").length, document.querySelectorAll("#canvas .ghost-why").length,
    document.querySelectorAll("#canvas .ghost-chips .hchip").length]);
  check("⌥+drag from an outlet shows its futuribles as ghosts, with dashed wires, their why and ✓ ✕",
    seen[0] >= 5 && seen[1] >= 5 && seen[2] >= 5 && seen[3] >= 2, JSON.stringify(seen));
  const at = await page.evaluate(() => { const g = document.querySelector("#canvas .box.ghost:not(.faint)");
    const r = g.querySelector("rect.body").getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, g.dataset.box]; });
  await page.mouse.move(at[0], at[1], { steps: 5 }); await page.mouse.up(); await page.keyboard.up("Alt");
  await page.waitForTimeout(250);
  const got = ":" + at[2];
  check("... let go on one, it is written with its wire, as one event",
    (await cljs(page, `[(some? (get-in (current) [:boxes ${got}])) (boolean (some (fn [[a _ b _]] (and (= a ${src}) (= b ${got}))) (:lines (current))))]`)) === "[true true]" &&
    Number(await cljs(page, "(depth-of (norm (:pos @world)))")) === d0 + 1, got + " " + src + " " + (await cljs(page, "(pr-str (:lines (current)))")) + " depth " + d0 + "→" + (await cljs(page, "(depth-of (norm (:pos @world)))")));
  await page.keyboard.press("Escape"); await page.waitForTimeout(100);
  check("... and Esc takes away what is left (its tail)", (await cljs(page, "(preview)")) === "nil");
  await cljs(page, `(delete ${got})`);
  // let go on the paper: they stay until one is kept, or Esc
  await press();
  await page.mouse.move(o[0] + 260, o[1] + 320, { steps: 4 }); await page.mouse.up(); await page.keyboard.up("Alt");
  await page.waitForTimeout(150);
  check("let go on the paper, the futuribles stay", (await cljs(page, "(count (:boxes (preview)))")) !== "0" &&
    (await cljs(page, "(preview)")) !== "nil");
  await page.keyboard.press("Escape"); await page.waitForTimeout(100);
  check("... Esc forgets them, writing nothing", (await cljs(page, "(preview)")) === "nil");
  await cljs(page, `(delete ${src})`);
}
