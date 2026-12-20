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

  const kept = await cljs(page, `(first ${ids})`);
  await cljs(page, `(keep! ${kept})`);
  check("keeping one writes it and its wire", (await cljs(page, `[(:text (get-in (current) [:boxes ${kept}])) (some (fn [l] (= l [${osc} 0 ${kept} 0])) (:lines (current)))]`)) === '["gain~ 0.2" true]',
    await cljs(page, `(get-in (current) [:boxes ${kept}])`));
  check("... as one event", Number(await cljs(page, "(depth-of (norm (:pos @world)))")) === Number(depth) + 1);
  check("... and the other futuribles go", (await cljs(page, "(preview)")) === "nil");

  const again = await cljs(page, `(offer-futures! ${kept} 0)`);
  await cljs(page, "(discard!)");
  check("(discard!) forgets them, writing nothing",
    (await cljs(page, `[(preview) (some (fn [id] (get-in (current) [:boxes id])) ${again})]`)) === "[nil nil]");

  await cljs(page, `(delete ${osc} ${kept})`);
}
