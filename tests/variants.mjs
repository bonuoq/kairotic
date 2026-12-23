// SPDX-License-Identifier: MPL-2.0
// The variants of a faust~'s slider (#650, Study 87): ⌥+click a slider (a click, not a drag) shows its sound at seven
// values across its range, each rendered offline from the code already compiled; ⇧⌥ on a second one, a 4 × 4 grid.
// Hearing a cell moves the slider there (only sounding); Enter keeps it, writing it as the initial value in the code
// (one event); Esc closes. A faust~ selected is played by the keys a…k (z x the octave). Inside a lab~, the variants
// of a box wired to others are heard as the lab's program sounds, and ⇧⌥ crosses a control of each box.
// A lab~ selected is played by the keys too, by its inlet for messages.
// In the app already loaded by tests/browser.mjs with a local work open. check(label, ok, detail).
import { cljs } from "./gestures.mjs";

const until = async (page, src, ok, ms = 8000) => {
  const t0 = Date.now(); let got;
  while (Date.now() - t0 < ms) { got = await cljs(page, src); if (ok(got)) return got; await page.waitForTimeout(100); }
  return got;
};
const events = (page) => cljs(page, "(reduce + (map second (segments (:pos @world))))").then(Number);
const synth = `import("stdfaust.lib");
freq = hslider("freq", 220, 40, 4000, 0.01);
gate = button("gate");
cutoff = hslider("cutoff[unit:Hz]", 800, 50, 5000, 1);
res = hslider("res", 1, 0.5, 8, 0.5);
process = os.sawtooth(freq) * en.ar(0.01, 0.3, gate) * 0.2 : fi.resonlp(cutoff, res, 1);`;

export async function variants(page, check) {
  if ((await cljs(page, "(:mode @hist)")) !== ":local") { check("a local work is open for the variants tests", false); return; }
  check("seven values across a slider's range, on its step", (await cljs(page, '(variant-values {:min 50 :max 5000 :step 1} 7)')) === "[50 875 1700 2525 3350 4175 5000]");
  check("set-init writes a slider's initial value, its label read without metadata; nil for a label not declared",
    (await cljs(page, `[(set-init "c = hslider(\\"cutoff[unit:Hz]\\", 800, 50, 5000, 1);" "cutoff" 1700) (set-init "a = hslider(\\"pole\\", .99, 0, 1, 0.01);" "zero" 1)]`))
      === '["c = hslider(\\"cutoff[unit:Hz]\\", 1700, 50, 5000, 1);" nil]');

  const f = (await cljs(page, '(box "faust~" 9400 100)')).trim();
  await cljs(page, `(code ${f} ${JSON.stringify(synth)})`);
  const st = await until(page, `(:status (cbox/compiled "faust" (source ${f})))`, (x) => x === ":ok" || x === ":error", 60000);
  check("the synth compiles", st === ":ok", st);
  if (st !== ":ok") { await cljs(page, `(delete ${f})`); return; }
  await cljs(page, "(play)");
  const ev0 = await events(page);

  await cljs(page, `(variants ${f} "cutoff")`);
  const drawn = await until(page, "(count (filter :y (mapcat identity (:rows @variants-state))))", (x) => x === "7", 20000);
  check("(variants box slider): seven cells, each rendered offline and drawn as its wave and spectrum",
    drawn === "7" && await page.evaluate(() => document.querySelectorAll("#variants .v-cell").length === 7 && document.querySelectorAll("#variants .v-cell path.s").length === 7), drawn);
  check("... their values across the range", await page.evaluate(() => [...document.querySelectorAll("#variants .v-val")].map((x) => x.textContent).join(" ")) === "50 875 1700 2525 3350 4175 5000");
  await cljs(page, "(hear-variant! 0 2)");
  check("a cell heard moves the slider there (1700), only sounding: nothing in the history",
    (await cljs(page, `(let [b (get-in (current) [:boxes ${f}])] (param-value ${f} b (param-of b "cutoff")))`)) === "1700" && (await events(page)) === ev0);
  await page.evaluate(() => document.getElementById("variants").dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true })));
  check("→ hears the next one (2525)", (await cljs(page, `(let [b (get-in (current) [:boxes ${f}])] (param-value ${f} b (param-of b "cutoff")))`)) === "2525");
  await cljs(page, `(open-variants! ${f} "res" true)`);
  const grid = await until(page, "(count (filter :y (mapcat identity (:rows @variants-state))))", (x) => x === "16", 30000);
  check("⇧ on a second slider: a 4 × 4 grid, cutoff by row and res by column", grid === "16" && (await cljs(page, "(:labels @variants-state)")) === '["cutoff" "res"]', grid);
  await cljs(page, "(hear-variant! 3 0)");
  await page.evaluate(() => document.getElementById("variants").dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })));
  const src = await until(page, `(source ${f})`, (x) => x.includes("5000, 50, 5000"));
  check("Enter keeps it: both written as the sliders' initial values in the code, one event, the panel closed",
    src.includes('cutoff[unit:Hz]\\", 5000, 50') && src.includes('res\\", 0.5, 0.5') && (await events(page)) === ev0 + 1 &&
    await page.evaluate(() => !document.getElementById("variants")), src);
  await until(page, `(:status (cbox/compiled "faust" (source ${f})))`, (x) => x === ":ok", 30000);

  // the gesture: ⌥+click on a slider opens them; ⌥ and a drag moves the slider instead
  const at = await page.evaluate((id) => {
    const el = document.querySelector(`rect.param[data-box="${id}"][data-param="res"]`);
    if (!el) return null;
    el.scrollIntoView({ block: "center", inline: "center" });
    const r = el.getBoundingClientRect(); return [r.x + r.width * 0.3, r.y + r.height / 2];
  }, f.slice(1));
  if (at) {
    await page.keyboard.down("Alt"); await page.mouse.click(at[0], at[1]); await page.keyboard.up("Alt");
    check("⌥+click on the res slider opens its variants", (await until(page, "(:labels @variants-state)", (x) => x === '["res"]')) === '["res"]');
    await page.keyboard.press("Escape");
    check("Esc closes them", (await cljs(page, "(nil? @variants-state)")) === "true" && await page.evaluate(() => !document.getElementById("variants")));
    await page.keyboard.down("Alt");
    await page.mouse.move(at[0], at[1]); await page.mouse.down();
    for (let i = 1; i <= 6; i++) await page.mouse.move(at[0] + i * 8, at[1]);
    await page.mouse.up(); await page.keyboard.up("Alt");
    check("⌥ and a drag: the slider moves, no variants", (await cljs(page, "(nil? @variants-state)")) === "true" &&
      (await cljs(page, `(let [b (get-in (current) [:boxes ${f}])] (> (param-value ${f} b (param-of b "res")) 0.5))`)) === "true");
  } else check("the res slider is drawn in the box", false);

  // the keys play the faust~ selected
  await cljs(page, `(swap! ui assoc :sel [:box ${f}] :tsel nil :ccur nil)`);
  await page.evaluate(() => { document.activeElement && document.activeElement.blur && document.activeElement.blur(); document.dispatchEvent(new KeyboardEvent("keydown", { key: "s", bubbles: true })); });
  const freq = `(let [b (get-in (current) [:boxes ${f}])] [(param-value ${f} b (param-of b "freq")) (param-value ${f} b (kairotic.faust/find-param (eng/node (fid ${f})) "gate"))])`;
  const on = await until(page, freq, (x) => x.startsWith("[293.66"));
  check("with the faust~ selected, the key s plays D4: freq 293.66 Hz and the gate pressed", /^\[293\.66\d* 1\]$/.test(on), on);
  await page.evaluate(() => document.dispatchEvent(new KeyboardEvent("keyup", { key: "s", bubbles: true })));
  const off = await until(page, freq, (x) => / 0\]$/.test(x));
  check("... let go: the gate lifted", / 0\]$/.test(off), off);
  check("... nothing in the history", (await events(page)) === ev0 + 1);
  await cljs(page, "(stop)");
  await cljs(page, `(delete ${f})`);

  // inside a lab~, the boxes wired to one another are one program: their variants are heard as the lab sounds, and
  // ⇧⌥ on a control of another box of it crosses them
  const voice = 'import("stdfaust.lib");\nprocess = _ + os.sawtooth(hslider("freq", 220, 40, 2000, 0.01)) * 0.2;';
  const filter = 'import("stdfaust.lib");\nprocess = fi.lowpass(2, hslider("cutoff", 1200, 50, 8000, 1));';
  const lab = (await cljs(page, '(box "lab~ @crossvar" 9400 400)')).trim();
  await cljs(page, `(enter-line ${lab})`);
  await until(page, "(go-line)", (x) => x === '"crossvar"', 5000);
  await cljs(page, '(box :b5 "faust~" 40 120) (box :b6 "faust~" 40 220)');
  await cljs(page, `(code :b5 ${JSON.stringify(voice)}) (code :b6 ${JSON.stringify(filter)})`);
  await cljs(page, "(disconnect :b2 0 :b4 0) (connect :b2 0 :b5 0) (connect :b5 0 :b6 0) (connect :b6 0 :b4 0)");
  const both = await until(page, `[(:status (cbox/compiled "faust" (source :b5))) (:status (cbox/compiled "faust" (source :b6)))]`, (x) => x === "[:ok :ok]", 60000);
  check("a lab~ of two faust~ boxes, voice → filter, compiles", both === "[:ok :ok]", both);
  const peakOf = "(apply max 0 (for [c (mapcat identity (:rows @variants-state)) :when (:y c)] (apply max (map js/Math.abs (array-seq (:y c))))))";
  await cljs(page, '(variants :b6 "cutoff")');
  const one = await until(page, "(count (filter :y (mapcat identity (:rows @variants-state))))", (x) => x === "7", 60000);
  check("in a lab~, a box's variants are the lab's program: the filter alone would be silent, the lab is not",
    one === "7" && (await cljs(page, "(sort (:members (:group @variants-state)))")) === "(:b5 :b6)" && Number(await cljs(page, peakOf)) > 0.01,
    [one, await cljs(page, peakOf)]);
  // ⇧⌥ on the other box selects it first: a box of the same program does not close the variants
  await cljs(page, "(swap! ui assoc :sel [:box :b5])");
  check("selecting another box of the same lab program keeps the variants open", (await cljs(page, "(some? @variants-state)")) === "true");
  await cljs(page, '(open-variants! :b5 "freq" true)');
  const cross = await until(page, "(count (filter :y (mapcat identity (:rows @variants-state))))", (x) => x === "16", 60000);
  check("⇧ on a control of another box of the lab: a 4 × 4 grid of both, each named by its box",
    cross === "16" && (await cljs(page, "(:labels @variants-state)")) === '["b6/cutoff" "b5/freq"]', [cross, await cljs(page, "(:labels @variants-state)")]);
  check("... rendered as the lab sounds", Number(await cljs(page, peakOf)) > 0.01, await cljs(page, peakOf));
  const ev1 = await events(page);
  await cljs(page, "(play)");
  await until(page, '(some? (get-in @eng/rt [:nodes (eng/flat-id (cmd-path) :b6)]))', (x) => x === "true", 20000);
  await cljs(page, "(hear-variant! 0 3)");
  check("a cell heard moves each box's slider, only sounding",
    (await cljs(page, '[(let [b (get-in (current) [:boxes :b6])] (param-value :b6 b (param-of b "cutoff"))) (let [b (get-in (current) [:boxes :b5])] (param-value :b5 b (param-of b "freq")))]')) === "[50 2000]" &&
    (await events(page)) === ev1);
  await page.evaluate(() => document.getElementById("variants").dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })));
  const kept = await until(page, "[(source :b6) (source :b5)]", (x) => x.includes('cutoff\\", 50,') && x.includes('freq\\", 2000,'));
  check("Enter keeps it: each value written in its own box's code, one event", kept.includes('cutoff\\", 50,') && kept.includes('freq\\", 2000,') && (await events(page)) === ev1 + 1, kept);
  // the keys play a lab~ selected, as an instrument: the notes enter by its inlet for messages and go where it is wired
  await cljs(page, "(connect :b3 0 :b5 0)");
  await cljs(page, "(back-line)");
  await until(page, "(go-line)", (x) => x !== '"crossvar"', 5000);
  await cljs(page, `(swap! ui assoc :sel [:box ${lab}] :tsel nil :ccur nil)`);
  check("with a lab~ selected, the keys play it, by its inlet for messages", (await cljs(page, "(some? (playable-faust))")) === "true", await cljs(page, "(playable-faust)"));
  const ev2 = await events(page);
  await page.evaluate(() => { document.activeElement && document.activeElement.blur && document.activeElement.blur(); document.dispatchEvent(new KeyboardEvent("keydown", { key: "s", bubbles: true })); });
  const vfreq = `(get @(:values (get-in @eng/rt [:nodes ${lab}.b5])) "freq")`;
  const got = await until(page, vfreq, (x) => x.startsWith("293.66"));
  check("... the key s reaches the voice inside it as D4 (293.66 Hz), nothing written", got.startsWith("293.66") && (await events(page)) === ev2, got);
  await page.evaluate(() => document.dispatchEvent(new KeyboardEvent("keyup", { key: "s", bubbles: true })));
  // a box wired to that inlet from outside (a midiin) plays it by the same way
  const tbox = (await cljs(page, '(box "t" 9400 300)')).trim();
  await cljs(page, `(connect ${tbox} 0 ${lab} 1)`);
  await cljs(page, `(eng/emit! engine-patch (fid ${tbox}) 0 [440])`);
  const got2 = await until(page, vfreq, (x) => x === "440");
  check("... a box wired to that inlet from outside, as a midiin is, plays it too", got2 === "440", got2);
  await cljs(page, "(stop)");
  await cljs(page, `(delete ${tbox})`);
  await cljs(page, `(delete ${lab})`);
}
