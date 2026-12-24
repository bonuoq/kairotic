// SPDX-License-Identifier: MPL-2.0
// @kairotic/melopoeia's text box in the app (discussion #536): a text in, a tree out whose notes carry their
// syllables, the right outlet its lines; another meter reads it again; German, a quarter a syllable.
// In the app loaded by tests/browser.mjs with a local work open. check(label, ok, detail).
// (Its engine, against Study 77's, is tested in Node: tests/melopoeia.mjs.)
import { cljs } from "./gestures.mjs";

const until = async (page, src, ok, ms = 8000) => {
  const t0 = Date.now(); let got;
  while (Date.now() - t0 < ms) { got = await cljs(page, src); if (ok(got)) return got; await page.waitForTimeout(100); }
  return got;
};

export async function words(page, check) {
  if ((await cljs(page, "(:mode @hist)")) !== ":local") { check("a local work is open for the text box tests", false); return; }
  await cljs(page, "(stop)");
  await cljs(page, `(comp/define! "wsink" {:io [1 0] :receive (fn [{:keys [value state]}] {:state (conj (or state []) value)})})`);
  const tx = (await cljs(page, '(box "text ja" 9900 100)')).trim();
  const loaded = await until(page, '(boolean (comp/lookup "text"))', (g) => g === "true", 20000);
  check("text brings @kairotic/melopoeia", loaded === "true", loaded);
  const tree = (await cljs(page, '(box "wsink" 9900 160)')).trim();
  const lines = (await cljs(page, '(box "wsink" 10100 160)')).trim();
  await cljs(page, `(connect ${tx} 0 ${tree} 0) (connect ${tx} 1 ${lines} 0)`);
  const state = (id) => `(get-in @eng/rt [:states ${id}])`;

  await cljs(page, `(send! ${tx} "furu ike ya / kawazu tobikomu / mizu no oto")`);
  const t = await until(page, `(last ${state(tree)})`, (x) => x.includes(":voice"), 15000);
  check("text ja: the haiku out as a tree", t.startsWith("[:voice"), t.slice(0, 200));
  check("... its notes carry their morae and pitch accent (the lyrics layer)", t.includes(':syl "fu"') && t.includes(":accent :H") && t.includes(":lend true"), t.slice(0, 300));
  check("... a tree the core reads: 17 sung morae", (await cljs(page, `(count (mt/sung-syllables (last ${state(tree)})))`)) === "17",
        await cljs(page, `(count (mt/sung-syllables (last ${state(tree)})))`));
  const ls = await cljs(page, `(mapv :text (last ${state(lines)}))`);
  check("... its three lines on the right", ls === '["furu ike ya" "kawazu tobikomu" "mizu no oto"]', ls);

  await cljs(page, `(send! ${tx} [:meter :morae])`);
  const m = await until(page, `(count ${state(tree)})`, (x) => x === "2", 8000);
  check("[:meter :morae]: the same text read again, mora by mora", m === "2" && (await cljs(page, `(not= (first ${state(tree)}) (last ${state(tree)}))`)) === "true", m);

  await cljs(page, `(send! ${tx} :languages)`);
  const langs = await until(page, `(mapv :id (last ${state(lines)}))`, (x) => x.includes("grc"), 8000);
  check(":languages: the languages there are, on the right", langs === '["de" "grc" "ja"]', langs);

  const de = (await cljs(page, '(box "text de" 10300 100)')).trim();
  const deTree = (await cljs(page, '(box "wsink" 10300 160)')).trim();
  await cljs(page, `(connect ${de} 0 ${deTree} 0) (connect ${de} 1 ${lines} 0)`);
  await cljs(page, `(send! ${de} "Ein feste Burg ist unser Gott")`);
  const burg = await until(page, `(last ${state(deTree)})`, (x) => x.includes(":voice"), 8000);
  check("text de: German, a quarter a syllable after an upbeat, each syllable with its class", burg.includes("[:rest {:dur 3}]") && burg.includes(':syl "fe"') && burg.includes(":accent :S") && burg.includes(":accent :F"), burg.slice(0, 300));
  await cljs(page, `(send! ${de} [:meter :iambic])`);
  const err = await until(page, `(last ${state(lines)})`, (x) => x.includes(":error"), 8000);
  check("... German has no meters, and says so", err.includes("no meters"), err);
  await cljs(page, `(delete ${tx} ${tree} ${lines} ${de} ${deTree})`);
}
