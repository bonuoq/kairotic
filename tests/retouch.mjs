// SPDX-License-Identifier: MPL-2.0
// Kairotic · tests · what was changed by hand in a tree that came made, put back when its layer is made again (#650, #323).
import { cljs } from "./gestures.mjs";

const until = async (page, src, ok, ms = 8000) => {
  const t0 = Date.now(); let got;
  while (Date.now() - t0 < ms) { got = await cljs(page, src); if (ok(got)) return got; await page.waitForTimeout(80); }
  return got;
};

export async function retouch(page, check) {
  const n = (p, d) => `[:note {:pitch "${p}" :dur ${d}}]`;
  const layer = (a, b, c) => `[:piece {:key "E minor"} [:voice {:name "veu"} [:measure {:meter [4 4]} ${n("e5", 4)}] [:measure ${n("d5", 4)}]] [:voice {:name "cello"} [:measure {:meter [4 4]} ${n(a, 2)} ${n("a3", 1)} ${n(b, 1)}] [:measure ${n(c, 1)} ${n("e4", 3)}]]]`;
  const mk = async (t, y) => (await cljs(page, `(box "${t}" 16400 ${y})`)).trim();
  const a = await mk("tree", 100), b = await mk("tree", 400), s = await mk("tree", 700);
  const cello = (id) => `(mapv (fn [e] (mt/pitch-name (:pitch e))) (filter (fn [e] (= "cello" (:voice e))) (mt/notes (or (get-in (preview) [:boxes ${id} :data :tree]) (tree-data ${id})))))`;
  const states = `(mapv :state (retouches ${b}))`;
  await cljs(page, `(do (connect ${a} 0 ${b} 0) (tree! ${a} ${layer("b3", "g3", "d#4")}))`);
  await until(page, `(some? (get-in (preview) [:boxes ${b}]))`, (x) => x === "true");
  await cljs(page, `(keep! ${b})`);
  check("a tree kept from the inlet is a layer, with nothing by hand", (await cljs(page, `[(:layer (:data (get-in (current) [:boxes ${b}]))) (retouches ${b})]`)) === "[:same []]");
  await cljs(page, `(tree-edit! ${b} [:attrs [1 0 2] {:pitch "f#3" :dur 1}] [:attrs [1 1 0] {:pitch "b3" :dur 1}])`);
  check("what is changed in it is known", (await cljs(page, states)) === "[:kept :kept]");
  await cljs(page, `(send! ${a} :bang)`);
  await page.waitForTimeout(400);
  check("the same layer sent again proposes nothing", (await cljs(page, `(some? (get-in (preview) [:boxes ${b}]))`)) === "false");

  // the layer is made again: another first note, and another where the second was changed
  await cljs(page, `(tree! ${a} ${layer("c4", "g3", "c4")})`);
  const ghost = await until(page, cello(b), (x) => x === '["c4" "a3" "f#3" "b3" "e4"]');
  check("made again, the ghost has what is new and what was written by hand", ghost === '["c4" "a3" "f#3" "b3" "e4"]', ghost);
  const why = await cljs(page, `(:why (get-in (preview) [:boxes ${b}]))`);
  check("... and says how many came back, and how many to look at", /2 of yours put back, 1 to look at/.test(why), why);
  await cljs(page, `(keep! ${b})`);
  const kept = await cljs(page, `[${states} ${cello(b)}]`);
  check("kept, the hand's notes stay, the one that met another note asked about", kept === '[[:kept :asked] ["c4" "a3" "f#3" "b3" "e4"]]', kept);
  const said = await cljs(page, `(:why (second (retouches ${b})))`);
  check("... with what the layer said and what it says", /b3.*d#4.*c4/.test(said), said);

  // the signs, and what to do with one
  await cljs(page, `(goto-box ${b})`).catch(() => {});
  const box = b.slice(1), at = (sel) => page.evaluate((q) => {
    const el = document.querySelector(q); if (!el) return null;
    el.scrollIntoView({ block: "center", inline: "center" });
    const r = el.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2];
  }, `#scene .box[data-box="${box}"] ${sel}`);
  const signs = await page.evaluate((q) => [...document.querySelectorAll(q)].map((e) => e.querySelector("text").textContent), `#scene .box[data-box="${box}"] .ct-touch`);
  check("a pencil over each, with ? over the one asked about", signs.join(" ") === "✎ ✎?", signs.join(" "));
  let p = await at(".ct-touch.asked"); if (p) { await at(".ct-touch.asked"); await page.mouse.click(...p); }
  await page.waitForTimeout(150);
  p = await at('.ct-root .hchip[data-chip="mine"]'); if (p) await page.mouse.click(...p);
  const settled = await until(page, states, (x) => x === "[:kept :kept]");
  check("a click on it, ✓ yours: no longer asked about", settled === "[:kept :kept]", settled);
  const back = await cljs(page, `(let [s (patch->code (current))] (= s (patch->code (build s))))`);
  check("the code of the work keeps the layer and what was changed", back === "true", back);
  await cljs(page, `(settle! ${b} 1 :layer)`);
  const one = await cljs(page, `[${states} ${cello(b)}]`);
  check("let go, the layer's note comes back", one === '[[:kept] ["c4" "a3" "f#3" "c4" "e4"]]', one);

  // what it makes, come back to it, is not a layer: nothing is put back twice
  await cljs(page, `(do (tree! ${s} [:voice "c4/1 d4"]) (delete ${a}))`);
  const f = await mk("mt transpose 1", 1000);
  await cljs(page, `(do (connect ${s} 0 ${f} 0) (connect ${f} 0 ${s} 0))`);
  await cljs(page, `(send! ${s} :bang)`);
  await until(page, `(some? (get-in (preview) [:boxes ${s}]))`, (x) => x === "true");
  const own = await cljs(page, `[(:layer (get-in (preview) [:boxes ${s} :data])) (mt/pitches (get-in (preview) [:boxes ${s} :data :tree]))]`);
  check("its own tree come back, changed, is not a layer", own === '[nil ["db4" "eb4"]]', own);
  await cljs(page, `(do (discard!) (delete ${f}) (delete ${s}) (delete ${b}))`);
}
