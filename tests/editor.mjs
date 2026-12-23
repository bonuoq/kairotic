// SPDX-License-Identifier: MPL-2.0
// Issue #8: code boxes are compact in the patch, and their code opens in a movable editor window
// (CodeMirror 6), in the app already loaded by tests/browser.mjs with a local work open.
// check(label, ok, detail) records one result.
import { cljs } from "./gestures.mjs";

const chipCentre = async (page, id) => {
  // { } in its header opens its code (#650)
  await page.waitForFunction((id) => document.querySelector('#scene .hchip[data-chip="code"][data-box="' + id + '"]'), id, { timeout: 10000 });
  return page.evaluate((id) => {
    const el = document.querySelector('#scene .hchip[data-chip="code"][data-box="' + id + '"]');
    el.scrollIntoView({ block: "center", inline: "center" });
    const r = el.getBoundingClientRect();
    return [r.x + r.width / 2, r.y + r.height / 2];
  }, id);
};

export async function editor(page, check) {
  if ((await cljs(page, "(:mode @hist)")) !== ":local") { check("a local work is open for the editor tests", false); return; }
  const s = (await cljs(page, '(box "script" 1400 760)')).trim();
  const sid = s.slice(1);
  await cljs(page, `(code ${s} "(fn [{:keys [value]}]\\n  {:out [[0 value]]})")`);

  // compact in the patch: one code row, not the whole code
  const h = await cljs(page, `(second (box-dims ${s} (get-in (current) [:boxes ${s}])))`);
  check("a code box is compact in the patch", Number(h) < 90, h);
  const rowOf = (id) => page.evaluate((id) => document.querySelector('#scene .box[data-box="' + id + '"] text.code')?.textContent ?? null, id);
  check("its code does not show in the patch: a script that starts with code shows no row of it (#650)", (await rowOf(sid)) === null, await rowOf(sid));
  await cljs(page, `(code ${s} ";; echoes what comes in\n(fn [{:keys [value]}]\n  {:out [[0 value]]})")`);
  await page.waitForFunction((id) => document.querySelector('#scene .box[data-box="' + id + '"] text.code.note'), sid, { timeout: 5000 }).catch(() => {});
  check("... one that starts with a comment shows that comment, as what it says it does", (await rowOf(sid)) === "echoes what comes in", await rowOf(sid));
  // a fn writes its expression in its text (#650): it is seen as the box, and it has no { } nor code row
  const fnb = (await cljs(page, '(box "fn #(* 2 %)" 1400 900)')).trim();
  await page.waitForTimeout(200);
  const fnText = await page.evaluate((id) => document.querySelector('#scene .box[data-box="' + id + '"]')?.textContent ?? "", fnb.slice(1));
  check("... and fn shows its expression as its text, with no { }",
        fnText.includes("#(* 2 %)") && (await rowOf(fnb.slice(1))) === null &&
        (await page.$('#scene .hchip[data-chip="code"][data-box="' + fnb.slice(1) + '"]')) === null, fnText);
  await cljs(page, `(delete ${fnb})`);
  await cljs(page, `(code ${s} "(fn [{:keys [value]}]\n  {:out [[0 value]]})")`);

  // a double-click on the row opens the editor window, with CodeMirror
  const [x, y] = await chipCentre(page, sid);
  await page.mouse.click(x, y);
  const open = await page.waitForSelector("#code-win", { timeout: 5000 }).then(() => true).catch(() => false);
  check("{ } in its header opens the editor window", open);
  if (!open) return;
  const cm = await page.waitForSelector("#code-win .cm-editor", { timeout: 15000 }).then(() => true).catch(() => false);
  check("the editor is CodeMirror (the bundle loads)", cm);
  if (cm) {
    check("it has line numbers", await page.evaluate(() => document.querySelectorAll("#code-win .cm-lineNumbers .cm-gutterElement").length >= 2));
    // typing: a bracket closes itself, keys stay in the editor (space does not start the engine)
    await page.click("#code-win .cm-content");
    await page.keyboard.press("Control+End");
    await page.keyboard.press("Enter");
    await page.keyboard.type("(");
    await page.keyboard.type("inc");
    const text = await cljs(page, "(cw-text)");
    check("an open bracket closes itself", /\(inc\)"$/.test(text), text);
    check("keys typed in the editor do not reach the patch", (await cljs(page, "(eng/running?)")) === "false");
    check("the window knows its code is edited", (await cljs(page, "(:dirty @code-win)")) === "true");
    // Ctrl+Enter applies: one event, and the window stays open
    await page.keyboard.press("Control+Enter");
    const applied = await cljs(page, `(str/includes? (source ${s}) "(inc)")`);
    check("Ctrl+Enter applies the code to the box", applied === "true", await cljs(page, `(source ${s})`));
    check("... and the window stays open", await page.evaluate(() => !!document.getElementById("code-win")));
    check("... with nothing left to apply", (await cljs(page, "(:dirty @code-win)")) === "false");
    // an edit not applied asks before closing
    await page.keyboard.type("1");
    await page.keyboard.press("Escape");
    await page.keyboard.press("Escape");
    check("Esc asks before losing an edit", await page.evaluate(() => !document.querySelector("#code-win .cw-confirm").hidden));
    await page.click('#code-win [data-cw="discard"]');
    check("Discard closes the window", !(await page.evaluate(() => !!document.getElementById("code-win"))));
    check("... without applying the edit", (await cljs(page, `(str/includes? (source ${s}) "inc1")`)) === "false");
  }
  // ⌘/Ctrl+↓ with the box selected opens it as { } does; ⌘/Ctrl+↑ closes it
  await cljs(page, `(swap! ui assoc :sel [:box ${s}])`);
  await page.evaluate(() => document.activeElement && document.activeElement.blur && document.activeElement.blur());
  await page.keyboard.press("Control+ArrowDown");
  check("⌘/Ctrl+↓ with the box selected opens its code", await page.waitForSelector("#code-win", { timeout: 5000 }).then(() => true).catch(() => false));
  await page.evaluate(() => document.activeElement && document.activeElement.blur && document.activeElement.blur());
  await page.keyboard.press("Control+ArrowUp");
  check("... and ⌘/Ctrl+↑ closes it", await page.waitForFunction(() => !document.getElementById("code-win"), null, { timeout: 5000 }).then(() => true).catch(() => false));
  // a box whose package is still coming: ⌘/Ctrl+↓ opens its code when it is here (its class alone is taken away and
  // put back, if it was here: the rest of what the package defines stays for the suites after this one)
  const soon = await cljs(page, '(let [d (comp/lookup "pattern") _ (swap! comp/registry dissoc "pattern") id (box "pattern" 40 900)] (swap! ui assoc :sel [:box id]) (when d (js/setTimeout (fn [] (swap! comp/registry assoc "pattern" d)) 400)) [id (coming? (get-in (current) [:boxes id]))])');
  await page.keyboard.press("Control+ArrowDown");
  check("⌘/Ctrl+↓ on a box whose package is still coming opens its code when it comes", soon.endsWith("true]") &&
    await page.waitForSelector("#code-win", { timeout: 10000 }).then(() => true).catch(() => false), soon);
  await cljs(page, `(close-code-win!) (delete ${soon.slice(1).split(" ")[0]})`);
  // a double-click on the box no longer opens its code: it changes its class, as on any box
  await cljs(page, `(code ${s} ";; echoes what comes in\n(fn [{:keys [value]}]\n  {:out [[0 value]]})")`);
  await page.waitForFunction((id) => document.querySelector('#scene .box[data-box="' + id + '"] text.code.note'), sid, { timeout: 5000 }).catch(() => {});
  const note = await page.evaluate((id) => { const el = document.querySelector('#scene .code-area[data-box="' + id + '"]'); el.scrollIntoView({ block: "center" }); const r = el.getBoundingClientRect(); return [r.x + 30, r.y + r.height / 2]; }, sid);
  await page.mouse.click(note[0], note[1]); await page.mouse.click(note[0], note[1]);
  await page.waitForTimeout(400);
  check("a double-click on its comment opens the field to change its class, not its code",
    await page.evaluate(() => !document.getElementById("code-win") && !!document.getElementById("box-edit")));
  await page.keyboard.press("Escape");
  // the window moves with its bar
  await page.mouse.click(...(await chipCentre(page, sid)));
  await page.waitForSelector("#code-win", { timeout: 5000 });
  const before = await page.evaluate(() => { const r = document.getElementById("code-win").getBoundingClientRect(); return [r.x, r.y]; });
  const bar = await page.evaluate(() => { const r = document.querySelector("#code-win .cw-title").getBoundingClientRect(); return [r.x + 20, r.y + r.height / 2]; });
  await page.mouse.move(bar[0], bar[1]);
  await page.mouse.down();
  await page.mouse.move(bar[0] - 60, bar[1] + 40, { steps: 5 });
  await page.mouse.up();
  const after = await page.evaluate(() => { const r = document.getElementById("code-win").getBoundingClientRect(); return [r.x, r.y]; });
  check("the window moves with its bar", Math.round(after[0] - before[0]) === -60 && Math.round(after[1] - before[1]) === 40, JSON.stringify([before, after]));
  await cljs(page, "(close-code-win!)");
  await cljs(page, `(delete ${s})`);

  // the same editor in the REPL line: Enter evaluates when the brackets are closed, ↑ brings it back
  await cljs(page, "(dock :repl)");
  const repl = await page.waitForSelector(".repl-host .cm-editor", { timeout: 15000 }).then(() => true).catch(() => false);
  check("the REPL line is the code editor", repl);
  if (repl) {
    await page.click(".repl-host .cm-content");
    await page.keyboard.type("(+ 40 2");
    check("in the REPL, a bracket closes itself", (await cljs(page, "(repl-text)")) === '"(+ 40 2)"', await cljs(page, "(repl-text)"));
    check("spaces typed in the REPL do not reach the patch", (await cljs(page, "(eng/running?)")) === "false");
    await page.keyboard.press("Enter");
    const out = await page.evaluate(() => { const o = document.querySelectorAll("#repl-out .out"); return o.length ? o[o.length - 1].textContent : ""; });
    check("Enter evaluates it", out === "42", out);
    check("... and empties the line", (await cljs(page, "(repl-text)")) === '""');
    await page.keyboard.press("ArrowUp");
    check("↑ brings back what was written", (await cljs(page, "(repl-text)")) === '"(+ 40 2)"', await cljs(page, "(repl-text)"));
    await cljs(page, '(set-repl-text! "(let [a 1]")');
    await page.keyboard.press("Enter");
    check("with a bracket open, Enter starts a new line", (await cljs(page, "(.lineCount @repl-ed)")) === "2", await cljs(page, "(repl-text)"));
    await cljs(page, '(set-repl-text! "")');
  }

  // and in the Code tab: an edit marks it, Discard brings the patch's code back
  const tab = await page.waitForSelector("#panel-code .code-host .cm-editor", { timeout: 15000 }).then(() => true).catch(() => false);
  check("the Code tab is the code editor", tab);
  if (tab) {
    const before = await cljs(page, "(code-text)");
    check("it shows the code of the patch", before === (await cljs(page, "(shown-code (current))")));
    await page.click("#panel-code .cm-content");
    await page.keyboard.press("Control+End");
    await page.keyboard.type("\n;; a note");
    check("an edit in the Code tab marks it as edited", (await page.textContent("#code-state")).startsWith("edited"));
    await page.click("#code-revert");
    check("Discard brings back the code of the patch", (await cljs(page, "(code-text)")) === before);
  }

  // Calls / Data (discussion #15): the same tab shows the work as data, read-only, in the editor
  check("the work as data is pretty-printed in a natural order",
        (await cljs(page, "(pp-edn {:b10 {:y 2 :data {:a 1} :x 1 :text \"t\"} :b2 {}})")) === '"{:b2 {} :b10 {:text \\"t\\" :x 1 :y 2 :data {:a 1}}}"',
        await cljs(page, "(pp-edn {:b10 {:y 2 :data {:a 1} :x 1 :text \"t\"} :b2 {}})"));
  check("... and long values are broken over lines",
        (await cljs(page, "(every? (fn [l] (<= (count l) 72)) (str/split-lines (pp-edn {:boxes (into {} (for [i (range 12)] [(keyword (str \"b\" i)) {:text \"osc~ 440\" :x (* i 10) :y 20}]))})))")) === "true");
  await page.click("#view-data");
  const data = await page.waitForSelector("#panel-code .data-host .cm-editor", { state: "visible", timeout: 15000 }).then(() => true).catch(() => false);
  check("Data shows the work as data in the editor", data);
  if (data) {
    check("... the state of the patch, as EDN", (await cljs(page, "(= (.getValue @data-ed) (patch->edn (current)))")) === "true");
    check("... instead of the calls", await page.evaluate(() => document.querySelector("#panel-code .code-host").hidden));
    check("... with nothing to run", await page.evaluate(() => document.getElementById("code-run").hidden));
    const v0 = await cljs(page, "(.getValue @data-ed)");
    await page.click("#panel-code .data-host .cm-content");
    await page.keyboard.type("x");
    check("... read-only", (await cljs(page, "(.getValue @data-ed)")) === v0);
    const b = (await cljs(page, '(box "osc~ 330" 1400 900)')).trim();
    check("... and follows the patch", (await cljs(page, `(str/includes? (.getValue @data-ed) "${b.slice(1)}")`)) === "true");
    await cljs(page, `(delete ${b})`);
  }
  await page.click("#view-calls");
  check("Calls brings the code back", await page.evaluate(() => !document.querySelector("#panel-code .code-host").hidden && document.querySelector("#panel-code .data-host").hidden));
}
