// SPDX-License-Identifier: MPL-2.0
// Dragging the numbers of a box (#650, Bret Victor's scrubbable numbers): in its inspector (⌘/Ctrl+click), by
// the name of the number, and with ⌥ on the number written in the box. While it is dragged the box has the new
// value (a ghost the history does not keep: preview!, keep!, discard!); releasing keeps it, one event. ⌥ held marks
// what can be dragged. ⌥+drag on a number of the Live view and of the code window of a script (its function written
// as code): heard while it moves, one event when let go.
// In the app already loaded by tests/browser.mjs with a local work open. check(label, ok, detail).
import { cljs } from "./gestures.mjs";

const text = (page, id) => cljs(page, `(:text (get-in (current) [:boxes ${id}]))`);
// the events from the start of the work to here (a node holds at most max-events: the next one starts another)
const events = (page) => cljs(page, "(reduce + (map second (segments (:pos @world))))").then(Number);
const centre = (page, sel) => page.evaluate((sel) => {
  const el = document.querySelector(sel);
  if (!el) return null;
  el.scrollIntoView({ block: "center", inline: "center" });
  const r = el.getBoundingClientRect();
  return [r.x + r.width / 2, r.y + r.height / 2];
}, sel);

export async function argdrag(page, check) {
  if ((await cljs(page, "(:mode @hist)")) !== ":local") { check("a local work is open for the drag tests", false); return; }

  check("the numbers written after the class, with where they are",
    (await cljs(page, '(mapv :s (number-spans "line 0 -2.5 x .5"))')) === '["0" "-2.5" ".5"]');
  check("a step of the last decimal every 4 pixels, one more decimal with ⇧",
    (await cljs(page, '[(dragged-number "220" 40 false) (dragged-number "0.5" -8 false) (dragged-number "220" 4 true)]'))
      === '["230" "0.3" "220.1"]');

  await cljs(page, '(box :b950 "osc~ 220" 9000 600) (box :b951 "metro 500" 9000 700)');
  await page.waitForFunction(() => document.querySelector('#scene .box[data-box="b951"] rect.body'), null, { timeout: 5000 }).catch(() => {});

  // the inspector
  const at = await centre(page, '#scene .box[data-box="b950"] rect.body');
  await page.keyboard.down("Control"); await page.mouse.click(at[0], at[1]); await page.keyboard.up("Control");
  await page.waitForSelector("#inspector", { timeout: 2000 }).catch(() => {});
  check("⌘/Ctrl+click: the inspector names each number by the usage of its class",
    await page.evaluate(() => document.querySelector('#inspector label.insp-num[data-tok="0"] .insp-drag')?.textContent === "hz"));
  check("... and keeps the whole text", await page.evaluate(() => document.querySelector("#inspector .insp-text")?.value === "osc~ 220"));
  const h = await centre(page, "#inspector .insp-drag");
  const e0 = await events(page);
  await page.mouse.move(h[0], h[1]); await page.mouse.down();
  for (let i = 1; i <= 10; i++) await page.mouse.move(h[0] + i * 4, h[1]);
  check("dragging the name of a number changes the box while it moves", (await text(page, ":b950")) === '"osc~ 230"', await text(page, ":b950"));
  check("... as a preview, not yet in the history", (await events(page)) === e0);
  check("... its field shows the value", await page.evaluate(() => document.querySelector('#inspector input[data-tok="0"]')?.value === "230"));
  await page.mouse.up();
  check("releasing writes it, one event", (await events(page)) === e0 + 1 && (await text(page, ":b950")) === '"osc~ 230"');
  check("... and the preview is gone", (await cljs(page, "@ghost")) === "nil");
  await page.fill('#inspector input[data-tok="0"]', "440");
  await page.press('#inspector input[data-tok="0"]', "Enter");
  check("a number typed in its field rewrites the box", (await text(page, ":b950")) === '"osc~ 440"', await text(page, ":b950"));
  await page.keyboard.press("Escape");

  // ⌥ on the box
  await page.keyboard.down("Alt");
  check("⌥ held marks the numbers that can be dragged", await page.evaluate(() =>
    document.body.classList.contains("alt-held") && document.querySelector('#scene .box[data-box="b951"] tspan.num')?.textContent === "500"));
  const n = await centre(page, '#scene .box[data-box="b951"] tspan.num');
  const x0 = await cljs(page, "(get-in (current) [:boxes :b951 :x])");
  const e1 = await events(page);
  await page.mouse.move(n[0], n[1]); await page.mouse.down();
  for (let i = 1; i <= 5; i++) await page.mouse.move(n[0] - i * 8, n[1]);
  await page.mouse.up();
  await page.keyboard.up("Alt");
  check("⌥+drag on a number of the box changes it, one event", (await text(page, ":b951")) === '"metro 490"' && (await events(page)) === e1 + 1,
    await text(page, ":b951"));
  check("... without moving the box", (await cljs(page, "(get-in (current) [:boxes :b951 :x])")) === x0);
  check("releasing ⌥ takes the marks away", await page.evaluate(() => !document.body.classList.contains("alt-held")));

  await cljs(page, "(delete :b950 :b951)");

  // ⌥+drag on a number of the Live view: its form heard while it moves, one event when it is let go
  await cljs(page, '(select-tab! "code") (show-code-view! :live)');
  await page.waitForFunction(() => document.querySelector(".live-host .cm-content"), null, { timeout: 10000 }).catch(() => {});
  const keep = await cljs(page, "(live-text)");
  const code = '(=> {:dragosc [:osc- 220]} [:gain- 0.2])\n';
  await cljs(page, `(set-live-text! ${JSON.stringify(code)}) (.dispatch (.-view @live-ed) #js {:selection #js {:anchor 3}}) (eval-live! :form)`);
  const osc = await cljs(page, '(some (fn [[id b]] (when (= "osc~ 220" (:text b)) id)) (:boxes (current)))');
  check("the Live view marks its numbers", (await page.evaluate(() =>
    [...document.querySelectorAll(".live-host .cm-num")].map((e) => e.textContent).join(" "))) === "220 0.2");
  const lat = await page.evaluate(() => {
    const e = [...document.querySelectorAll(".live-host .cm-num")].find((e) => e.textContent === "220");
    if (!e) return null;
    e.scrollIntoView({ block: "center" });
    const r = e.getBoundingClientRect();
    return [r.x + r.width / 2, r.y + r.height / 2];
  });
  const e2 = await events(page);
  if (lat) {
    await page.keyboard.down("Alt");
    await page.mouse.move(lat[0], lat[1]); await page.mouse.down();
    for (let i = 1; i <= 5; i++) await page.mouse.move(lat[0] + i * 8, lat[1]);
  }
  check("⌥+drag on a number of the Live view rewrites it", (await cljs(page, "(live-text)")) === JSON.stringify(code.replace("220", "230")),
    await cljs(page, "(live-text)"));
  check("... and its box sounds with it at once, as a preview", (await text(page, osc)) === '"osc~ 230"' && (await events(page)) === e2,
    `${await text(page, osc)} · ${(await events(page)) - e2}`);
  await page.mouse.up(); await page.keyboard.up("Alt");
  check("... let go, the form is evaluated: one event, no preview left",
    (await until(page, () => events(page), e2 + 1)) && (await text(page, osc)) === '"osc~ 230"' && (await cljs(page, "@ghost")) === "nil",
    `${(await events(page)) - e2} · ${await cljs(page, "@ghost")}`);
  await cljs(page, `(delete ${osc} (some (fn [[id b]] (when (= "gain~ 0.2" (:text b)) id)) (:boxes (current)))) (set-live-text! ${keep})`);

  // ── the ghost: preview!, keep!, discard! ──
  await cljs(page, '(box :b960 "osc~ 220" 9000 600) (box :b961 "metro 500" 9000 700)');
  const e3 = await events(page);
  await cljs(page, '(preview! {:texts {:b960 "osc~ 300"} :why "a test"})');
  check("(preview! …) shows a box as it would be, writing nothing", (await text(page, ":b960")) === '"osc~ 300"' && (await events(page)) === e3);
  check("... and says why", (await cljs(page, "(get-in (preview) [:boxes :b960 :why])")) === '"a test"');
  await cljs(page, "(discard! :b960)");
  check("(discard! :b960) forgets it", (await text(page, ":b960")) === '"osc~ 220"' && (await cljs(page, "@ghost")) === "nil" && (await events(page)) === e3);
  await cljs(page, '(preview! {:texts {:b960 "osc~ 310" :b961 "metro 250"}})');
  await cljs(page, "(keep!)");
  check("(keep!) writes every ghost as one event", (await events(page)) === e3 + 1 && (await text(page, ":b960")) === '"osc~ 310"' &&
    (await text(page, ":b961")) === '"metro 250"' && (await cljs(page, "@ghost")) === "nil", `${(await events(page)) - e3}`);

  // ── a script's function written as code ──
  const sc = (await cljs(page, '(box "script" 9000 800)')).trim();
  const fn = "(fn [m]\n  ;; doubles\n  {:out [[0 (* 2 (:value m))]]})";
  await cljs(page, `(repl-eval! ${JSON.stringify(`(code ${sc} ${fn})`)} :repl)`);
  check("(code :bN (fn …)) keeps the exact text of the function as the source, comments and lines too",
    (await cljs(page, `(get-in (current) [:boxes ${sc} :data :source])`)) === JSON.stringify(fn));
  check("... and the Code tab writes it as code, not as a string",
    (await cljs(page, `(str/includes? (patch->code (current)) ${JSON.stringify(`(code ${sc} (fn [m]`)})`)) === "true");
  check("... a string is still read", (await cljs(page, `(do (repl-eval! "(code ${sc} \\"(fn [m] {:out [[0 1]]})\\")" :repl) (get-in (current) [:boxes ${sc} :data :source]))`)) === '"(fn [m] {:out [[0 1]]})"');
  check("the walk leaves the rest as it was", (await cljs(page, '(quote-sources "(str \\"(fn\\" (code :b1 (str 1)))")')) === '"(str \\"(fn\\" (code :b1 (str 1)))"');
  await cljs(page, '(eval-calls! "(=> {:livescript [:script (fn [m] {:out [[0 (+ 1 (:value m))]]})]})")');
  const ls = await cljs(page, '(some (fn [[id b]] (when (= :livescript (:name b)) id)) (:boxes (current)))');
  check("[:script (fn [m] …)] in live code makes a script with that function", (await cljs(page, `(get-in (current) [:boxes ${ls} :data :source])`)) === '"(fn [m] {:out [[0 (+ 1 (:value m))]]})"');

  // ── ⌥+drag in the code window of a script ──
  await cljs(page, `(code ${sc} "(fn [m] {:out [[0 (* 2 (:value m))]]})") (open-code-editor! ${sc})`);
  const cmOk = await page.waitForSelector("#code-win .cm-editor", { timeout: 15000 }).then(() => true).catch(() => false);
  if (cmOk) {
    await page.keyboard.down("Alt");
    await page.waitForTimeout(100);
    const cat = await page.evaluate(() => {
      const e = [...document.querySelectorAll("#code-win .cm-num")].find((e) => e.textContent === "2");
      if (!e) return null;
      const r = e.getBoundingClientRect();
      return [r.x + r.width / 2, r.y + r.height / 2];
    });
    check("the code window marks the numbers of a script", !!cat);
    const e4 = await events(page);
    if (cat) {
      await page.mouse.move(cat[0], cat[1]); await page.mouse.down();
      for (let i = 1; i <= 3; i++) await page.mouse.move(cat[0] + i * 8, cat[1]);
    }
    check("⌥+drag in the code window: the box has the new code at once, as a ghost",
      (await cljs(page, `(get-in (current) [:boxes ${sc} :data :source])`)) === '"(fn [m] {:out [[0 (* 8 (:value m))]]})"' && (await events(page)) === e4,
      `${await cljs(page, `(get-in (current) [:boxes ${sc} :data :source])`)} · ${(await events(page)) - e4}`);
    await page.mouse.up(); await page.keyboard.up("Alt");
    check("... let go, it is applied: one event, no ghost left",
      (await until(page, () => events(page), e4 + 1)) && (await cljs(page, "@ghost")) === "nil" &&
      (await cljs(page, `(get-in (current) [:boxes ${sc} :data :source])`)) === '"(fn [m] {:out [[0 (* 8 (:value m))]]})"',
      `${(await events(page)) - e4}`);
    await cljs(page, "(close-code-win!)");
  } else check("the code window opens with its editor", false);
  // ── names as links: hover a name for its docstring, ⌘/Ctrl+click it for its help ──
  check("a command shows its docstring", (await cljs(page, '(str/starts-with? (name-doc "box") "box  [text]")')) === "true");
  check("... a box written as a keyword, its class's usage and doc", (await cljs(page, '(str/starts-with? (name-doc ":osc-") "osc~\\nosc~ [hz]")')) === "true");
  check("... and a name that is nothing, nothing", (await cljs(page, '[(name-doc ":b3") (name-doc "nothing-here")]')) === "[nil nil]");
  await cljs(page, `(set-live-text! ${JSON.stringify("(=> [:osc- 220] [:gain- 0.2])\n")})`);
  const word = (w) => page.evaluate((w) => {
    const host = document.querySelector(".live-host .cm-content");
    const walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const i = n.textContent.indexOf(w);
      if (i >= 0) { const r = document.createRange(); r.setStart(n, i + 1); r.setEnd(n, i + 2); const b = r.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; }
    }
    return null;
  }, w);
  const ow = await word(":osc-");
  if (ow) {
    await page.mouse.move(ow[0], ow[1]);
    const tip = await page.waitForSelector(".live-host .cm-doc-tip, .cm-doc-tip", { timeout: 3000 }).then((e) => e.textContent()).catch(() => null);
    check("hovering a name of the Live view shows its doc", /Sine oscillator/.test(tip || ""), String(tip));
    await page.keyboard.down("Control"); await page.mouse.click(ow[0], ow[1]); await page.keyboard.up("Control");
    check("⌘/Ctrl+click on it opens its help", (await until(page, () => cljs(page, "@help-cls"), '"osc~"')), await cljs(page, "@help-cls"));
  } else check("the Live view shows its code", false);
  await cljs(page, `(set-live-text! ${keep})`);

  await cljs(page, `(delete ${sc} ${ls} :b960 :b961)`);
  await cljs(page, '(show-code-view! :calls)');
}

const until = async (page, f, want, ms = 3000) => {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) { if ((await f()) === want) return true; await page.waitForTimeout(50); }
  return false;
};
