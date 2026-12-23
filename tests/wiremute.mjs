// SPDX-License-Identifier: MPL-2.0
// M on a wire into a dac~ (#545): one rule for M, it silences what reaches dac~, a channel (lab~ @) or a wire. The
// wire goes through a gain of its own, ramped to 0 (no graph made again); muted is kept in the work, on the dac~;
// S does not lift it; taking the wire away forgets it. In the audio app of tests/browser.mjs with a local work open.
import { cljs } from "./gestures.mjs";

const until = async (page, src, ok, ms = 8000) => {
  const t0 = Date.now(); let got;
  while (Date.now() - t0 < ms) { got = await cljs(page, src); if (ok(got)) return got; await page.waitForTimeout(150); }
  return got;
};

export async function wiremute(page, check) {
  if ((await cljs(page, "(:mode @hist)")) !== ":local") { check("a local work is open for the wire mute tests", false); return; }
  const osc = (await cljs(page, '(box "osc~ 330" 7000 100)')).trim();
  const g = (await cljs(page, '(box "gain~ 0.01" 7000 160)')).trim();
  const dac = (await cljs(page, '(box "dac~" 7000 220)')).trim();
  await cljs(page, `(connect ${osc} 0 ${g} 0) (connect ${g} 0 ${dac} 0) (connect ${g} 0 ${dac} 1)`);
  await cljs(page, "(play)");
  const w = `[${g} 0 ${dac} 0]`, w1 = `[${g} 0 ${dac} 1]`;
  const level = (l) => `(get-in @eng/rt [:wire-gains ${l} :level])`;
  check("a wire into a dac~ goes through a gain of its own", (await until(page, level(w), (x) => x === "1", 8000)) === "1");
  const node = `(get-in @eng/rt [:nodes ${g}])`;
  const before = await cljs(page, `(hash ${node})`);

  check("(mute [a o b i]) mutes that wire", (await cljs(page, `(mute ${w})`)) === w);
  check("... kept in the work, on the dac~", (await cljs(page, `(get-in (current) [:boxes ${dac} :mute])`)) === `#{[${g} 0 0]}`);
  check("... its gain goes to 0, the other wire sounds on", (await until(page, `[${level(w)} ${level(w1)}]`, (x) => x === "[0 1]", 5000)) === "[0 1]");
  check("... no node made again", (await cljs(page, `(hash ${node})`)) === before);
  check("... the wire is at half light and shows its M on",
    (await until(page, '[(.-length (.querySelectorAll js/document "#scene .wire.muted")) (.-length (.querySelectorAll js/document "#scene .wire-mute.on"))]', (x) => x === "[1 1]", 3000)) === "[1 1]");
  check("... and the code of the work says so", (await cljs(page, "(shown-code (current))")).includes(`(mute ${w})`));
  check("M on a wire is only for the wires into a dac~: on another one it fails, with why",
    (await cljs(page, `(try (mute [${osc} 0 ${g} 0]) nil (catch :default e (ex-message e)))`)).includes("dac~"));
  await cljs(page, `(unmute ${w})`);
  check("(unmute [a o b i]) lets it sound again", (await until(page, level(w), (x) => x === "1", 5000)) === "1" &&
        (await cljs(page, `(get-in (current) [:boxes ${dac} :mute])`)) === "nil");

  // the M by the dac~'s inlet: a click mutes, another lets it sound
  const sel = `#scene .wire-mute[data-line="${await cljs(page, `(.indexOf (vec (:lines (current))) ${w})`)}"]`;
  await page.click(sel, { force: true });
  check("a click on the M of a wire mutes it", (await until(page, `(wire-muted? (current) ${w})`, (x) => x === "true", 3000)) === "true");
  await page.click(sel, { force: true });
  check("... and another lets it sound", (await until(page, `(wire-muted? (current) ${w})`, (x) => x === "false", 3000)) === "false");

  // taking the wire away forgets its M: wired again, it sounds
  await cljs(page, `(mute ${w}) (disconnect ${g} 0 ${dac} 0)`);
  check("a wire taken away takes its M with it", (await cljs(page, `(get-in (current) [:boxes ${dac} :mute])`)) === "nil");
  await cljs(page, `(connect ${g} 0 ${dac} 0)`);
  check("... wired again, it is not muted", (await cljs(page, `(wire-muted? (current) ${w})`)) === "false");
  await cljs(page, "(stop)");
  await cljs(page, `(delete ${osc} ${g} ${dac})`);
}
