// SPDX-License-Identifier: MPL-2.0
// The fn box: one Clojure expression as a step (a code box whose source is a function), in the app loaded
// by tests/browser.mjs with a local work open. check(label, ok, detail).
import { cljs } from "./gestures.mjs";

const until = async (page, src, ok, ms = 6000) => {
  const t0 = Date.now(); let got;
  while (Date.now() - t0 < ms) { got = await cljs(page, src); if (ok(got)) return got; await page.waitForTimeout(100); }
  return got;
};

export async function fnbox(page, check) {
  if ((await cljs(page, "(:mode @hist)")) !== ":local") { check("a local work is open for the fn tests", false); return; }
  await cljs(page, "(stop)");
  const ids = await cljs(page, '[(box "tree" 1900 900) (box "fn" 1900 1000) (box "mt pitches" 1900 1100) (box "fn 2" 2200 1000)]');
  const [t, f, p, f2] = ids.match(/:b\d+/g) || [];
  check("fn boxes are created", Boolean(t && f && p && f2), ids);
  if (!(t && f && p && f2)) return;
  check("fn has one inlet, fn 2 two, and one outlet",
        (await cljs(page, `[(io (get-in (current) [:boxes ${f}])) (io (get-in (current) [:boxes ${f2}]))]`)) === "[[1 1] [2 1]]");

  // a tree through a function of mt: the tree above is sent to it as soon as its code is ready
  await cljs(page, `(code ${t} "\\"c4 d4 e4/2\\"") (code ${f} "#(mt/transpose 2 %)") (connect ${t} 0 ${f} 0) (connect ${f} 0 ${p} 0)`);
  const up = await until(page, `(pr-str (mt/pitch-name (first (mt/pitches (or (second (last-shown ${f})) [:seq])))))`, (s) => s.includes("d4"));
  check("the tree goes through its function (transposed a tone)", up.includes("d4"), up);
  const shown = await cljs(page, `(value-gist (second (last-shown ${f})))`);
  check("its value is shown under it, a tree by its summary", shown.includes("3 notes"), shown);
  const row = await until(page, `(do (some-> (.querySelector ($ "scene") (str "g.live[data-live=\\"" (name ${f}) "\\"] text.value")) .-textContent))`, (s) => (s || "").includes("→"));
  check("... in the patch, under its code", (row || "").includes("→ 3 notes"), row);

  // changing its code redoes it at once, with no message sent by hand
  await cljs(page, `(code ${f} "#(mt/transpose 7 %)")`);
  const re = await until(page, `(pr-str (mt/pitch-name (first (mt/pitches (or (second (last-shown ${f})) [:seq])))))`, (s) => s.includes("g4"));
  check("a new code redoes it with the same tree", re.includes("g4"), re);
  // a ghost of its code (a number dragged in the code window) redoes it; discarded, it is as before
  await cljs(page, `(preview! {:sources {${f} "#(mt/transpose 5 %)"} :why "a number of the code window, dragged"})`);
  const gh = await until(page, `(pr-str (mt/pitch-name (first (mt/pitches (or (second (last-shown ${f})) [:seq])))))`, (s) => s.includes("f4"));
  check("a ghost of its code redoes it at once", gh.includes("f4"), gh);
  await cljs(page, "(discard!)");
  const back = await until(page, `(pr-str (mt/pitch-name (first (mt/pitches (or (second (last-shown ${f})) [:seq])))))`, (s) => s.includes("g4"));
  check("... and discarded, it gives what its own code gives", back.includes("g4"), back);
  check("only its code is in the history: what it gives is not",
        (await cljs(page, `(some? (get-in (current) [:boxes ${f} :data :out]))`)) === "false");

  // a keyword is a function too; the other inlets are the next arguments, kept until the left one sends
  await cljs(page, `(code ${f2} "(fn [a b] (+ a b))")`);
  await until(page, `(:status (cbox/compiled "fn" (get-in (current) [:boxes ${f2} :data :source])))`, (s) => s === ":ok");
  await cljs(page, `(send! ${f2} 1 10) (send! ${f2} 5)`);
  check("the right inlet is the second argument, the left one sends",
        (await cljs(page, `(second (last-shown ${f2}))`)) === "15");
  await cljs(page, `(send! ${f2} 1 20) (send! ${f2} :bang)`);
  check("a bang sends again with what it holds", (await cljs(page, `(second (last-shown ${f2}))`)) === "25");
  await cljs(page, `(code ${f2} ":freq")`);
  await until(page, `(:status (cbox/compiled "fn" ":freq"))`, (s) => s === ":ok");
  await cljs(page, `(send! ${f2} {:freq 440})`);
  check("a keyword reads its key", (await cljs(page, `(second (last-shown ${f2}))`)) === "440");

  // what is not a function says so; an error in it is printed, and nothing goes out
  await cljs(page, `(code ${f2} "42")`);
  const st = await until(page, `(pr-str (cbox/compiled "fn" "42"))`, (s) => s.includes(":error"));
  check("a source that is not a function is an error of its compilation", st.includes("fn holds a function"), st);
  // back to a tree by a visible wire (#650): a ghost on the tree, with the expression as its why, until it is kept
  await cljs(page, `(code ${f} "#(mt/transpose 12 %)") (connect ${f} 0 ${t} 0)`);
  const g = await until(page, `(pr-str (get-in (preview) [:boxes ${t} :why]))`, (s) => s.includes("transpose 12"));
  check("a tree that reaches a tree box is a ghost of it, its why the fn's expression", g.includes("fn") && g.includes("transpose 12"), g);
  const written = `(mt/pitches (mtb/tree-of (get-in (patch-at (:pos @world)) [:boxes ${t} :data])))`;
  check("... the tree itself is unchanged", (await cljs(page, `(first ${written})`)).includes("c4"));
  const chips = await cljs(page, `(mapv first (header-chips ${t} (get-in (current) [:boxes ${t}])))`);
  check("... and its header offers to keep it or discard it", chips.startsWith("[:discard :keep"), chips);
  await page.waitForTimeout(600);
  const echo = await cljs(page, `(first (mt/pitches (get-in (preview) [:boxes ${t} :data :tree])))`);
  check("... and its echo through the fn does not make another ghost", echo.includes("c5"), echo);
  await cljs(page, `(keep! ${t})`);
  const kept = await cljs(page, `(first ${written})`);
  check("kept, it is written: the tree an octave up", kept.includes("c5"), kept);
  await cljs(page, `(disconnect ${f} 0 ${t} 0) (discard!)`);
  await cljs(page, `(delete ${t} ${f} ${p} ${f2})`);
}
