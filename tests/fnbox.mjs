// SPDX-License-Identifier: MPL-2.0
// The fn box: one Clojure expression as a step, written in its text (fn #(…), #650), in the app loaded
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
  const ids = await cljs(page, '[(box "tree" 1900 900) (box "fn #(mt/transpose 2 %)" 1900 1000) (box "mt pitches" 1900 1100) (box "fn (fn [a b] (+ a b))" 2200 1000)]');
  const [t, f, p, f2] = ids.match(/:b\d+/g) || [];
  check("fn boxes are created", Boolean(t && f && p && f2), ids);
  if (!(t && f && p && f2)) return;
  check("its inlets are what the expression takes: #(… %) one, (fn [a b] …) two; one outlet",
        (await cljs(page, `[(io (get-in (current) [:boxes ${f}])) (io (get-in (current) [:boxes ${f2}]))]`)) === "[[1 1] [2 1]]");

  // a tree through a function of mt: the tree above is sent to it as soon as its code is ready
  await cljs(page, `(code ${t} "\\"c4 d4 e4/2\\"") (connect ${t} 0 ${f} 0) (connect ${f} 0 ${p} 0)`);
  const up = await until(page, `(pr-str (mt/pitch-name (first (mt/pitches (or (second (last-shown ${f})) [:seq])))))`, (s) => s.includes("d4"));
  check("the tree goes through its function (transposed a tone)", up.includes("d4"), up);
  const shown = await cljs(page, `(value-gist (second (last-shown ${f})))`);
  check("its value is shown under it, a tree by its summary", shown.includes("3 notes"), shown);
  const row = await until(page, `(do (some-> (.querySelector ($ "scene") (str "g.live[data-live=\\"" (name ${f}) "\\"] text.value")) .-textContent))`, (s) => (s || "").includes("→"));
  check("... in the patch, under its expression", (row || "").includes("→ 3 notes"), row);

  // changing its text redoes it at once, with no message sent by hand
  await cljs(page, `(text! ${f} "fn #(mt/transpose 7 %)")`);
  const re = await until(page, `(pr-str (mt/pitch-name (first (mt/pitches (or (second (last-shown ${f})) [:seq])))))`, (s) => s.includes("g4"));
  check("a new expression redoes it with the same tree", re.includes("g4"), re);
  // a ghost of its text (a number of it ⌥-dragged) redoes it; discarded, it is as before
  await cljs(page, `(preview! {:texts {${f} "fn #(mt/transpose 5 %)"} :why "a number of the fn, dragged"})`);
  const gh = await until(page, `(pr-str (mt/pitch-name (first (mt/pitches (or (second (last-shown ${f})) [:seq])))))`, (s) => s.includes("f4"));
  check("a ghost of its text redoes it at once", gh.includes("f4"), gh);
  check("... the number ⌥-drag moves is the one in its expression",
        (await cljs(page, `(mapv :s (number-spans "fn #(mt/transpose 2 %)"))`)) === '["2"]');
  await cljs(page, "(discard!)");
  const back = await until(page, `(pr-str (mt/pitch-name (first (mt/pitches (or (second (last-shown ${f})) [:seq])))))`, (s) => s.includes("g4"));
  check("... and discarded, it gives what its own text gives", back.includes("g4"), back);
  check("only its text is in the history: what it gives is not",
        (await cljs(page, `(some? (get-in (current) [:boxes ${f} :data :out]))`)) === "false");

  // a keyword is a function too; the other inlets are the next arguments, kept until the left one sends
  await cljs(page, `(text! ${f2} "fn (fn [a b] (+ a b))")`);
  await until(page, `(:status (cbox/compiled "fn" "(fn [a b] (+ a b))"))`, (s) => s === ":ok");
  await cljs(page, `(send! ${f2} 1 10) (send! ${f2} 5)`);
  check("the right inlet is the second argument, the left one sends",
        (await cljs(page, `(second (last-shown ${f2}))`)) === "15");
  await cljs(page, `(send! ${f2} 1 20)`);
  check("after a loose number on the left, the right inlet waits", (await cljs(page, `(second (last-shown ${f2}))`)) === "15");
  await cljs(page, `(send! ${f2} :bang)`);
  check("a bang sends again with what it holds", (await cljs(page, `(second (last-shown ${f2}))`)) === "25");
  // material on the left (a collection, a tree): any inlet makes it again (#650); ^:hot, always
  await cljs(page, `(text! ${f2} "fn #(conj %1 %2)")`);
  await until(page, `(:status (cbox/compiled "fn" "#(conj %1 %2)"))`, (s) => s === ":ok");
  await cljs(page, `(send! ${f2} 1 :a) (send! ${f2} [:x]) (send! ${f2} 1 :b)`);
  check("after a collection on the left, the right inlet sends again at once",
        (await cljs(page, `(second (last-shown ${f2}))`)) === "[:x :b]");
  await cljs(page, `(text! ${f2} "^:hot fn (fn [a b] (+ a b))")`);
  await until(page, `(:status (cbox/compiled "fn" "(fn [a b] (+ a b))"))`, (s) => s === ":ok");
  await cljs(page, `(send! ${f2} 1 1) (send! ${f2} 5) (send! ${f2} 1 30)`);
  check("^:hot: after a number on the left too, once", (await cljs(page, `(second (last-shown ${f2}))`)) === "35");
  await cljs(page, `(text! ${f2} "fn :freq")`);
  await until(page, `(:status (cbox/compiled "fn" ":freq"))`, (s) => s === ":ok");
  await cljs(page, `(send! ${f2} {:freq 440})`);
  check("a keyword reads its key", (await cljs(page, `(second (last-shown ${f2}))`)) === "440");

  // what is not a function says so; an error in it is printed, and nothing goes out
  await cljs(page, `(text! ${f2} "fn 42")`);
  const st = await until(page, `(pr-str (cbox/compiled "fn" "42"))`, (s) => s.includes(":error"));
  check("a source that is not a function is an error of its compilation", st.includes("fn holds a function"), st);
  // back to a tree by a visible wire (#650): a ghost on the tree, with the expression as its why, until it is kept
  await cljs(page, `(text! ${f} "fn #(mt/transpose 12 %)") (connect ${f} 0 ${t} 0)`);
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
  // unfolded into boxes (#650): a chain of mt transformations becomes mt boxes, wired as the fn was, in one event
  await cljs(page, `(text! ${f} "fn #(->> % (mt/transpose 2) mt/retrograde)")`);
  await cljs(page, `(do (swap! ui assoc :sel [:box ${f}] :insp ${f}) (render-inspector-now!))`);
  const btn = await cljs(page, `(some-> ($ "inspector") (.querySelector "[data-insp-act=\\"unfold!\\"]") (.getAttribute "title"))`);
  check("its inspector (⌘+click) offers to unfold it, and says into what", (btn || "").includes("mt transpose 2 → mt retrograde"), btn);
  await cljs(page, `(do (swap! ui assoc :sel nil :insp nil) (render-inspector-now!))`);
  const un = await cljs(page, `(unfold! ${f})`);
  const [u1, u2] = un.match(/:b\d+/g) || [];
  const texts = await cljs(page, `(mapv #(get-in (current) [:boxes % :text]) ${un})`);
  check("(unfold!) makes one mt box per step", texts === '["mt transpose 2" "mt retrograde"]', texts);
  const wired = await cljs(page, `(let [ls (set (:lines (current)))] [(contains? ls [${t} 0 ${u1} 0]) (contains? ls [${u1} 0 ${u2} 0]) (contains? ls [${u2} 0 ${p} 0]) (nil? (get-in (current) [:boxes ${f}]))])`);
  check("... wired as the fn was, and the fn is gone", wired === "[true true true true]", wired);
  check("... a fn of its own stays a fn", (await cljs(page, `(try (unfold! ${f2}) (catch :default e (.-message e)))`)).includes("stays a fn"));
  await cljs(page, "(undo)");
  check("... and undone, the fn is back", (await cljs(page, `(get-in (current) [:boxes ${f} :text])`)).includes("->>"));
  await cljs(page, `(delete ${t} ${f} ${p} ${f2})`);
}
