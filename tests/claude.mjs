// SPDX-License-Identifier: MPL-2.0
// The Claude tab's button (Make it / Write it) asks Claude: with nothing written it says so, and with a
// request the call reaches the API (here answered by the test with a refusal, so nothing is spent and
// no key is needed). In the app already loaded by tests/browser.mjs (Pages, Claude with your own key).
// check(label, ok, detail).
import { cljs } from "./gestures.mjs";

const logText = (page) => page.evaluate(() => [...document.querySelectorAll("#ask-log li")].map((l) => l.textContent).join(" | "));
const popShown = (page) => page.evaluate(() => [...document.querySelectorAll(".perform-pop")].some((el) => !el.hidden));
const until = async (page, ok, ms = 10000) => {
  const t0 = Date.now(); let got;
  while (Date.now() - t0 < ms) { got = await logText(page); if (ok(got)) return got; await page.waitForTimeout(100); }
  return got;
};

// A patch as code whose boxes with @ bring what is inside them (app/page/33-made-lines.cljs), in a page of its own, opened
// from a link: a grove @ made with its line, read again with its inside, and changed as a new point of that line.
async function groves(page, check) {
  const p = await page.context().browser().newPage();
  try {
    const code = await cljs(page, "(:code (nth ai/patch-shapes 0))");
    await p.goto(`${new URL(page.url()).origin}${new URL(page.url()).pathname}?peer=off#src=${encodeURIComponent(JSON.parse(code))}`);
    await p.waitForFunction(() => { try { return scittle.core.eval_string("(in-ns 'user) (boolean (line-by-ref \"canon\"))"); } catch { return false; } }, null, { timeout: 60000 });
    const at = (f) => cljs(p, f);
    check("a grove @ made with its inside is a box that uses its line", (await at('(let [b (get-in (work-patch) [:boxes :b1])] [(:text b) (:data b)])')) === '["grove @canon" nil]', await at("(get-in (work-patch) [:boxes :b1])"));
    const inside = '(mapv :text (vals (:boxes (line-front-patch (line-by-ref "canon")))))';
    check("... which holds what was inside", (await at(inside)) === '["tree" "mt canon 4 -12" "outlet"]', await at(inside));
    await p.waitForFunction(() => scittle.core.eval_string("(in-ns 'user) (boolean (grove-out :b1))"), null, { timeout: 20000 }).catch(() => {});
    check("... and its tree comes out of it", ((await at("(grove-out :b1)")).match(/:voice/g) || []).length === 2, await at("(grove-out :b1)"));
    check("Claude reads it with its inside", (await at('(let [c (code-with-insides (work-patch))] (and (str/includes? c "(inside :b1") (str/includes? c "mt canon 4 -12")))')) === "true");
    const points = '(count (line-nodes (line-by-ref "canon")))';
    await at("(do (apply-patch-code! (code-with-insides (work-patch))) nil)");
    check("... given back the same, its line does not change", (await at(points)) === "1", await at(points));
    await at('(do (apply-patch-code! (str/replace (code-with-insides (work-patch)) "canon 4 -12" "canon 2 7")) nil)');
    check("... changed, it is a new point of the same line", (await at(`[${points} (count (known-lines))]`)) === "[2 2]" && /canon 2 7/.test(await at(inside)), await at(inside));
    await at('(do (rename-line "canon" "round") nil)');
    check("... and its line renamed, it is still a grove @", (await at("(:text (get-in (work-patch) [:boxes :b1]))")) === '"grove @round"', await at("(:text (get-in (work-patch) [:boxes :b1]))"));
    // its official packages (synth~'s source, tens of thousands of characters) are not read, and stay in the work
    await p.waitForFunction(() => scittle.core.eval_string("(in-ns 'user) (boolean (some official-package (vals (:boxes (work-patch)))))"), null, { timeout: 30000 }).catch(() => {});
    const packs = '(vec (for [[id b] (:boxes (work-patch)) :when (official-package b)] [id (count (get-in b [:data :source]))]))';
    const had = await at(packs), read = Number(await at("(count (code-with-insides (work-patch)))"));
    check("Claude does not read the source of the official packages", had !== "[]" && read < 3000, `${had} · ${read} characters`);
    await at("(do (apply-patch-code! (code-with-insides (work-patch))) nil)");
    check("... and they are still in the work when its patch comes back", (await at(packs)) === had, `${had} → ${await at(packs)}`);
    await at(`(do (apply-patch-code! (str (code-with-insides (work-patch)) "\\n(box " (first (some (fn [[id b]] (when (official-package b) [id])) (:boxes (work-patch)))) " \\"print\\" 700 40)")) nil)`);
    check("... even when a new box took their id", (await at("(count (filter official-package (vals (:boxes (work-patch)))))")) === "1" && (await at('(count (filter #(= "print" (:text %)) (vals (:boxes (work-patch)))))')) === "1", await at("(mapv (juxt key (comp :text val)) (:boxes (work-patch)))"));
    // everything the code of a work says can be read back: names, recipes, pins, mutes
    await at('(do (apply-patch-code! "(box :b1 \\"lab~ @pad\\" 40 40) (inside :b1 (box :b1 \\"osc~ 220\\" 0 0) (box :b2 \\"outlet~\\" 0 60) (connect :b1 0 :b2 0)) (box :b2 \\"dac~\\" 40 90) (connect :b1 0 :b2 0) (name-box :b1 :pad) (mute :b1)") nil)');
    const kept = "(select-keys (get-in (work-patch) [:boxes :b1]) [:text :name :mute])";
    check("a box's name and its mute come in with a patch", /:name :pad/.test(await at(kept)) && /:mute true/.test(await at(kept)) && /lab~ @pad/.test(await at(kept)), await at(kept));
    await at("(do (apply-patch-code! (code-with-insides (work-patch))) nil)");
    check("... and come back from Claude", /:name :pad/.test(await at(kept)) && /:mute true/.test(await at(kept)), await at(kept));
    await at("(do (pin-ref :b1) nil)");
    const pinned = await at("(let [b (:pin (get-in (work-patch) [:boxes :b1]))] (apply-patch-code! (code-with-insides (work-patch))) (and (some? b) (= b (:pin (get-in (work-patch) [:boxes :b1])))))");
    check("... and so does a pin", pinned === "true", pinned);
    const errs = async (c) => p.evaluate((c) => scittle.core.eval_string(`(in-ns 'user) (.then (check-patch-code ${JSON.stringify(c)}) (fn [r] (str/join "; " (:errors r))))`), c);
    const mixed = await errs('(box :b1 "grove @g" 0 0) (inside :b1 (box :b1 "lab~ @s" 0 0) (inside :b1 (box :b1 "osc~" 0 0)))');
    check("a lab~ @ inside a grove @ is refused, with its why", /cannot go inside grove @g/.test(mixed), mixed);
    const deep = await errs('(box :b1 "grove @g" 0 0) (inside :b1 (box :b1 "tree" 0 0) (box :b2 "nosuchbox" 0 60))');
    check("what is inside is checked too", /b1 › b2: no class «nosuchbox»/.test(deep), deep);
  } finally { await p.close(); }
}

export async function claude(page, check) {
  if ((await cljs(page, "(boolean @sample-fn)")) !== "true") { check("Claude is offered in this view", false); return; }
  // what Claude is shown when it makes a patch: every short patch works as it is, and orders are written as keywords
  const n = Number(await cljs(page, "(count ai/patch-shapes)"));
  for (let i = 0; i < n; i++) {
    const got = await page.evaluate(async (i) => {
      const r = scittle.core.eval_string(`(in-ns 'user) (.then (check-patch-code (:code (nth ai/patch-shapes ${i}))) (fn [r] (str (:ok r) " " (pr-str (:errors r)))))`);
      return r;
    }, i);
    check(`a patch shown to Claude works: ${await cljs(page, `(:about (nth ai/patch-shapes ${i}))`)}`, got === "true []", got);
  }
  // a pbind's package comes after the patch that uses it: the code it was given waits for it
  const kept = await cljs(page, `(get-in (build "(box :b1 \\"pbind\\" 40 40)\\n(code :b1 \\"{:degree [0 2]}\\")") [:boxes :b1 :data :source])`);
  check("the code of a class whose package has not come yet is kept", kept === '"{:degree [0 2]}"' || kept === "{:degree [0 2]}", kept);
  const prompt = await page.evaluate(() => scittle.core.eval_string(`(in-ns 'user) (ai/patch-prompt {:request "x" :current "" :classes []})`));
  check("... they are in what it reads", n > 0 && prompt.includes("Short patches that work") && prompt.includes("fn mt/retrograde"));
  await groves(page, check);
  const names = prompt.match(/`(start|stop|rec|bang|bpm|seek)( [^`]*)?`/g);
  check("... and its rules write every order as a keyword", !names, names);
  let requests = 0;
  const api = "https://api.anthropic.com/**";
  await page.route(api, (route) => { requests += 1; route.fulfill({ status: 401, contentType: "application/json", body: '{"error":{"message":"test"}}' }); });
  const s = "window.kairoticBackend.sample";
  const hadKey = await page.evaluate(`${s}.hasKey()`);
  await page.evaluate(`${s}.hasKey() || ${s}.setKey("sk-ant-test")`);
  await page.evaluate(() => document.getElementById("tab-claude").click());
  try {
    for (const [what, button] of [["component", "Write it"], ["patch", "Make it"]]) {
      await page.click(`input[name=ask-what][value=${what}]`);
      check(`${what}: the button says ${button}`, (await page.textContent("#ask-go")) === button, await page.textContent("#ask-go"));
      await page.fill("#ask-text", "");
      await page.click("#ask-go");
      const empty = await until(page, (t) => /Describe the/.test(t));
      check(`... with nothing written, it asks for a description`, /Describe the (component|patch) first/.test(empty), empty);
      check("... and shows no popup", !(await popShown(page)));
      const before = requests;
      await page.fill("#ask-text", "a slow LFO with its waveform drawn");
      await page.click("#ask-go");
      const sent = await until(page, (t) => /refused|API key/.test(t), 30000);
      check("... with a request, it is sent to Claude", requests > before, `requests: ${requests - before} · log: ${sent}`);
      check("... and a refused key is said in the log", /API key/.test(sent), sent);
    }
  } finally {
    await page.unroute(api);
    if (!hadKey) await page.evaluate(`${s}.setKey(null)`);
    await page.fill("#ask-text", "");
  }
}
