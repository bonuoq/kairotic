// SPDX-License-Identifier: MPL-2.0
// The symbols of common orders in msg boxes, and the buttons box: several messages in one box, a button each (#650).
// In the app loaded by tests/browser.mjs with a local work open. check(label, ok, detail).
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

export async function buttons(page, check) {
  if ((await cljs(page, "(:mode @hist)")) !== ":local") { check("a local work is open for the buttons tests", false); return; }
  await cljs(page, "(stop)");

  // the symbol beside the word: only for the orders that have one, and the box has room for both
  const texts = ["msg :start", "msg :rec 4", "msg", "msg 60", "msg stop"];
  const ms = [];
  for (const [i, t] of texts.entries()) ms.push(await make(page, t, 2600, 1300 + 40 * i));
  await page.waitForSelector(`#scene .box[data-box="${ms[4].slice(1)}"]`, { state: "attached", timeout: 8000 });
  const seen = await page.evaluate((ids) => ids.map((id) => {
    const b = document.querySelector(`#scene .box[data-box="${id}"]`), t = b.querySelector("text:not(.idtag)");
    const w = Number(b.querySelector("rect.body").getAttribute("width"));
    return [b.querySelectorAll(".shapes .shape").length > 0, Number(t.getAttribute("x")) + t.getComputedTextLength() <= w];
  }), ms.map((m) => m.slice(1)));
  check("msg :start, :rec 4 and an empty msg (a bang) carry their symbol; 60 and the name stop do not",
        JSON.stringify(seen.map((s) => s[0])) === "[true,true,true,false,false]", JSON.stringify(seen));
  check("... and the word stays inside its box", seen.every((s) => s[1]), JSON.stringify(seen));

  // what a buttons box says
  check("each word is a message, one of several words in brackets; icons first shows only symbols; none: :start :stop",
        (await cljs(page, `(map (fn [t] ((juxt :icons :msgs) (comp/buttons-args t))) ["buttons :start [:bpm 90] 60 inc" "buttons icons :stop" "buttons"])`))
          === "([false [:start [:bpm 90] 60 inc]] [true [:stop]] [false [:start :stop]])");
  check("with icons, an order has no word; what has no symbol, or more words, keeps them",
        (await cljs(page, `(map :label (comp/buttons-layout (comp/buttons-args "buttons icons :start :next [:rec 4]")))`)) === '(nil ":next" ":rec 4")');
  check("many buttons go on in another row, inside the box",
        (await cljs(page, `(let [t (apply str "buttons" (repeat 20 " :start")) [w h] (comp/size-of {:text t}) bs (comp/buttons-layout (comp/buttons-args t))]
                             [(< 1 (count (distinct (map :y bs)))) (every? (fn [b] (and (<= (+ (:x b) (:w b)) w) (<= (+ (:y b) 22) h))) bs)])`)) === "[true true]");

  // a press sends its message once, there and then, written in the REPL as a msg's is
  await cljs(page, `(comp/define! "bsink" {:io [1 0] :receive (fn [{:keys [value state]}] {:state (conj (or state []) value)})})`);
  const b = await make(page, "buttons :start [:bpm 90] :stop", 2900, 1300), k = await make(page, "bsink", 2900, 1360);
  await cljs(page, `(connect ${b} 0 ${k} 0)`);
  await cljs(page, "(play)");
  await until(page, "(eng/running?)", (g) => g === "true");
  const mid = JSON.parse(await cljs(page, `(let [m (nth (comp/buttons-layout (comp/buttons-args "buttons :start [:bpm 90] :stop")) 1)] [(+ grip (:x m) (/ (:w m) 2)) (+ (:y m) 11)])`).then((s) => s.replace(" ", ",")));
  const [px, py] = await at(page, b, ...mid);
  await page.mouse.move(px, py); await page.mouse.down();
  const got = await until(page, `(get-in @eng/rt [:states (fid ${k})])`, (g) => g !== "nil");
  const lit = await until(page, `(second (last-shown ${b}))`, (g) => g === "1");
  await page.mouse.up(); await page.waitForTimeout(150);
  check("pressing a button sends its message on the press", got === "[[:bpm 90]]", got);
  check("... and marks it as the one pressed", lit === "1", lit);
  check("... once, letting go sends nothing more", (await cljs(page, `(get-in @eng/rt [:states (fid ${k})])`)) === "[[:bpm 90]]");
  const said = await page.evaluate((c) => document.body.textContent.split(c).length - 1, `(send! ${b} [:bpm 90])`);
  check("... written once in the REPL, as a gesture", said === 1, String(said));
  await cljs(page, `(send! ${b} 440)`);
  const thru = await until(page, `(get-in @eng/rt [:states (fid ${k})])`, (g) => g.includes("440"));
  check("what comes in goes out as it is", thru === "[[:bpm 90] 440]", thru);

  // presented by a sub-patch, its buttons work from outside
  await cljs(page, `(do (box :b9801 "patch" 2900 1450) (enter :b9801) (box :b1 "buttons :start :stop" 40 40) (present :b1 0 0) (up))`);
  await page.waitForSelector('#scene .pres-area[data-box="b9801"]', { state: "attached", timeout: 8000 }).catch(() => {});
  const area = await page.evaluate(() => { const e = document.querySelector('#scene .pres-area[data-box="b9801"]'); if (!e) return null;
    e.scrollIntoView({ block: "center", inline: "center" }); const r = e.getBoundingClientRect(); return [r.x + 20, r.y + 14]; });
  check("a sub-patch shows its presented buttons", Boolean(area));
  if (area) {
    await page.mouse.click(...area);
    const kid = await until(page, '(second (shown-flat (eng/flat-id [:b9801] :b1)))', (g) => g === "0");
    check("... and pressing one there sends its message", kid === "0", kid);
  }
  await cljs(page, "(stop)");

  // one word sets a box going, :start (docs/conventions.md); :play is only what the engine does
  const go = (k, text, state, v) => `((:receive (comp/lookup "${k}")) {:state ${state} :args (comp/args-for (comp/lookup "${k}") "${text}") :inlet 0 :value ${v} :at 0})`;
  check("ramp goes with :start as with a bang",
        (await cljs(page, `(= ${go("ramp", "ramp 0 6 3", "nil", ":start")} ${go("ramp", "ramp 0 6 3", "nil", ":bang")})`)) === "true"
        && (await cljs(page, `(:on (:state ${go("ramp", "ramp 0 6 3", "nil", ":start")}))`)) === "true");
  await make(page, "paths auto", 3300, 1300);
  await until(page, '(boolean (comp/lookup "paths"))', (g) => g === "true", 20000);
  const work = '{:work (paths/work [:open {:start :any :end {:after 3} :tempo 60} [:frag {:id :A} "c4 e4"] [:frag {:id :B} "d4 f4"]]) :path []}';
  await cljs(page, "(require '[kairotic.paths :as paths])");
  const kinds = await cljs(page, `(mapv (fn [r] [(boolean (:auto (:state r))) (boolean (:on (:state r))) (count (:path (:state r)))]) [${go("paths", "paths auto", work, ":start")} ${go("paths", "paths", work, ":start")}])`);
  check("paths auto plays the form itself on :start; paths follows", kinds === "[[true false 1] [false true 0]]", kinds);
  const old = await cljs(page, `(pr-str [(:effects ${go("paths", "paths", work, ":play")}) (:effects ${go("timeline", "timeline", "nil", ":play")})])`);
  check(":play is said not to be understood", /now :start/.test(old) && /not understood: :start/.test(old), old);
}
