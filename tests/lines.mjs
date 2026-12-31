// SPDX-License-Identifier: MPL-2.0
// Discussion #117, phase 1: a work as a project of lines, independent histories shown as tabs above the patch.
// In the app already loaded by tests/browser.mjs with a local work open. It opens a solo work and a room of its
// own (in this browser's GUN, without a relay), deletes them, and opens a local work again. check(label, ok, detail).
import { cljs } from "./gestures.mjs";

const until = async (page, src, expected, ms = 10000) => {
  const t0 = Date.now(); let got;
  while (Date.now() - t0 < ms) { got = await cljs(page, src); if (got === expected) return got; await page.waitForTimeout(80); }
  return got;
};
const fails = async (page, src) => (await cljs(page, src)).startsWith("ERR ");

export async function lines(page, check) {
  await cljs(page, '(open-work! :local "local" "Local")');
  await until(page, "(:loaded @hist)", "true");
  // a local work begins empty: the main line gets the example work, as its button does
  await cljs(page, '(gesture! "(load-example)")');
  // the example's packages come into the work a moment later (a box each): until it is still
  for (let last = "", same = 0, t0 = Date.now(); same < 8 && Date.now() - t0 < 20000; ) {
    const now = await cljs(page, "(count (:boxes (current)))");
    same = now === last ? same + 1 : 0; last = now; await page.waitForTimeout(150);
  }
  const mainBoxes = await cljs(page, "(count (:boxes (current)))");

  // a local work starts with its main line only, and shows the tabs
  check("a work starts with its main line", (await cljs(page, "(work-lines)")) === '{:on "main", :lines ["main"], :archived []}', await cljs(page, "(work-lines)"));
  check("... shown as a tab above the patch", await page.evaluate(() => !document.getElementById("line-tabs").hidden &&
    document.querySelectorAll("#line-tabs .ltab").length === 1));

  // a new line: empty, on screen, its segments marked with it
  await cljs(page, '(new-line "sketch")');
  check("(new-line name) puts a new, empty line on screen", (await cljs(page, "[(go-line) (count (:boxes (current))) (count (:nodes @hist))]")) === '["sketch" 0 0]');
  await cljs(page, '(box "msg 3" 40 40)');
  await cljs(page, '(box "number" 40 120)');
  await cljs(page, "(connect :b1 0 :b2 0)");
  const sketch = await cljs(page, "(active-line)");
  check("its segments carry the line", (await cljs(page, "(set (map :line (vals (:nodes @hist))))")) === `#{${sketch}}`);
  check("... and keep the main line's apart", (await cljs(page, `(contains? (:other @hist) "main")`)) === "true");

  // switching: each line its own patch and history, each tab back where it was
  await cljs(page, '(go-line "main")');
  check("the main line is as it was", (await cljs(page, "(count (:boxes (current)))")) === mainBoxes);
  check("... with none of the sketch's segments", (await cljs(page, `(some (fn [n] (= ${sketch} (:line n))) (vals (:nodes @hist)))`)) === "nil");
  await cljs(page, '(go-line "sketch")');
  check("back on the sketch: its patch", (await cljs(page, "[(count (:boxes (current))) (count (:lines (current)))]")) === "[2 1]");
  await cljs(page, "(swap! world assoc :pos [(first (norm (:pos @world))) 1] :auto false)");
  await cljs(page, '(go-line "main")');
  await cljs(page, '(go-line "sketch")');
  check("a tab comes back at the point it was left", (await cljs(page, "(count (:boxes (current)))")) === "1");
  await cljs(page, "(swap! world assoc :pos (newest-tip) :auto true)");

  // names
  check("two lines cannot have the same name", await fails(page, '(new-line "sketch")'));
  check("the main line cannot be archived", await fails(page, '(archive-line "main")'));
  check("there is no line called so", await fails(page, '(go-line "nowhere")'));
  check("(rename-line new) renames the line on screen", (await cljs(page, '(rename-line "étude")')) === '"étude"' &&
    (await cljs(page, "(go-line)")) === '"étude"');
  check("(archive-line) hides it and goes to the main line", (await cljs(page, "(do (archive-line) (work-lines))")) === '{:on "main", :lines ["main"], :archived ["étude"]}', await cljs(page, "(work-lines)"));
  check("(restore-line name) brings it back, on screen", (await cljs(page, '(do (restore-line "étude") [(go-line) (count (:boxes (current)))])')) === '["étude" 2]');

  // classes: each line brings the official packages its boxes use, even if another line is on screen when
  // the package arrives
  await cljs(page, '(new-line "pkgs")');
  await cljs(page, '(box "knob 0 1 0.5" 40 40)');
  await cljs(page, '(go-line "main")');
  await page.waitForTimeout(1500);
  check("a package asked for by another line does not land on the one on screen", (await cljs(page, "(count (:boxes (current)))")) === mainBoxes);
  await cljs(page, '(go-line "pkgs")');
  check("... it comes into its line when that one is back", (await until(page, '(boolean (work-package? "@kairotic/controls"))', "true", 15000)) === "true");
  check("... and its box works", (await until(page, '(some? (comp/lookup "knob"))', "true")) === "true");
  await cljs(page, '(archive-line "pkgs")');

  // the tabs write the commands
  await page.click('#line-tabs .ltab[data-line="main"]');
  check("clicking a tab puts its line on screen", (await until(page, "(go-line)", '"main"')) === '"main"');
  await page.click("#line-add");
  await page.fill("#line-name-in", "bass");
  await page.press("#line-name-in", "Enter");
  check("+ makes a new line", (await until(page, "(go-line)", '"bass"')) === '"bass"');
  await page.dblclick('#line-tabs .ltab[aria-selected="true"]');
  await page.fill("#line-name-in", "bass line");
  await page.press("#line-name-in", "Enter");
  check("double-clicking the tab on screen renames it", (await until(page, "(go-line)", '"bass line"')) === '"bass line"');
  check("... and the REPL shows what the tabs did", await page.evaluate(() => /\(rename-line "bass" "bass line"\)/.test(document.getElementById("repl-out").textContent)));

  // not while performing
  await cljs(page, '(go-line "étude")');
  await cljs(page, "(perform)");
  check("lines do not change in Perform", await fails(page, '(go-line "main")'));
  check("... and the other tabs wait", await page.evaluate(() => [...document.querySelectorAll("#line-tabs .ltab:not([aria-selected=true])")].every((b) => b.disabled)));
  await cljs(page, "(compose :discard)");

  // decision 6: the engine plays the line where ▶ was pressed, and changing tabs does not stop it
  await cljs(page, '(go-line "étude")');
  await cljs(page, '(box "osc~ 440" 200 40)');
  const osc = await cljs(page, "(last (sort-by box-num (keys (:boxes (current)))))");
  await cljs(page, '(go-line "main")');
  await cljs(page, "(play)");
  check("▶ makes the line on screen the one that plays", (await cljs(page, "(playing-line)")) === '"main"');
  check("... marked ▶ on its tab", await page.evaluate(() => !!document.querySelector('#line-tabs .ltab[data-line="main"] .plays')));
  await cljs(page, '(go-line "étude")');
  check("changing tabs does not stop the engine", (await cljs(page, "[(eng/running?) (playing-line)]")) === '[true "main"]');
  check("... the transport says which line plays", (await page.textContent("#transport-info")) === "playing main");
  const pre = await cljs(page, "(name (first (view-prefix)))");
  check("the boxes on screen are known to the engine under their line's prefix", (await cljs(page, "(fid :b2)")) === `:${pre.slice(1, -1)}.b2`);
  check("... beside the line that plays, whose boxes keep their ids",
    (await cljs(page, `(let [f (eng/flat (engine-patch))] [(contains? (:boxes f) (fid :b2)) (every? (fn [id] (contains? (:boxes f) id)) (keys (:boxes (off-screen-patch "main"))))])`)) === "[true true]");
  check("... without its audio boxes: only the line that plays sounds", (await cljs(page, `(contains? (:boxes (eng/flat (engine-patch))) (fid ${osc}))`)) === "false");
  await cljs(page, "(send! :b1 :bang)");
  check("messages on the tab on screen still travel (without ▶ of their own)", (await until(page, "(second (last-shown :b2))", "3")) === "3", await cljs(page, "(last-shown :b2)"));
  // a message sent at once after changing tabs: what it shows is not taken by the trees sent a moment later
  await cljs(page, '(go-line "main")');
  await page.waitForTimeout(150);
  await cljs(page, '(do (go-line "étude") (send! :b1 :bang))');
  await page.waitForTimeout(200);
  check("... also one sent at once after changing tabs", (await cljs(page, "(second (last-shown :b2))")) === "3", await cljs(page, "(last-shown :b2)"));
  check("... and the engine still plays the other line", (await cljs(page, "(playing-line)")) === '"main"');
  await cljs(page, "(play)");
  check("▶ plays main from any tab (#650)", (await cljs(page, "[(line-name (playing-line)) (playing-elsewhere?)]")) === '["main" true]');
  check("... a line main does not use has a ▶ of its own on its tab", (await cljs(page, '(boolean (.querySelector js/document "#line-tabs [data-line-play]"))')) === "true");
  await page.click("#line-tabs [data-line-play]");
  const now = await until(page, "[(line-name (playing-line)) (playing-elsewhere?) (fid :b2)]", '["étude" false :b2]');
  check("... which plays that line on its own, (play-line)", now === '["étude" false :b2]', now);
  await cljs(page, "(stop)");
  check("■ stops it", (await cljs(page, "[(eng/running?) (playing-line)]")) === "[false nil]");
  await cljs(page, `(delete ${osc})`);

  // phase 2: a line used as a sub-patch, patch @name
  const settle = () => page.waitForTimeout(120);
  const send = async (id, out) => { await cljs(page, `(send! ${id} :bang)`); await page.waitForTimeout(250); return cljs(page, `(second (last-shown ${out}))`); };
  await cljs(page, '(new-line "ref gain")');
  for (const c of ['(box :b1 "inlet" 40 30)', '(box :b2 "* 2" 40 90)', '(box :b3 "outlet" 40 150)', "(connect :b1 0 :b2 0)", "(connect :b2 0 :b3 0)"]) await cljs(page, c);
  const gid = await cljs(page, "(active-line)");
  await cljs(page, '(new-line "ref piece")');
  for (const c of ['(box :b1 "msg 5" 40 30)', '(box :b2 "patch @ref-gain" 40 90)', '(box :b3 "number" 40 150)', "(connect :b1 0 :b2 0)", "(connect :b2 0 :b3 0)"]) await cljs(page, c);
  check("patch @name uses a line (spaces as -), its inlet and outlet boxes as ports", (await cljs(page, "(io (get-in (current) [:boxes :b2]))")) === "[1 1]");
  check("... following it", (await cljs(page, "(ref-badge (get-in (current) [:boxes :b2]))")) === '"↻"');
  await settle();
  check("... and messages go through it", (await send(":b1", ":b3")) === "10");
  check("a line cannot contain itself", await fails(page, '(do (go-line "ref gain") (box "patch @ref-gain" 200 30))'));
  check("... nor a line that uses it (a cycle)", await fails(page, '(box "patch @ref-piece" 200 30)'));
  check("a plain word after patch is still an embedded patch", (await cljs(page, '(let [b {:text "patch label"}] [(line-ref? b) (embedded? b)])')) === "[false true]");
  await cljs(page, '(text! :b2 "* 10")');
  await cljs(page, '(go-line "ref piece")'); await settle();
  check("a line that changes changes the boxes that follow it", (await send(":b1", ":b3")) === "50");
  const pinned = await cljs(page, "(pin-ref :b2)");
  await cljs(page, '(go-line "ref gain")'); await cljs(page, '(text! :b2 "* 100")'); await cljs(page, '(go-line "ref piece")'); await settle();
  check("(pin-ref box) keeps it at the point it read", (await send(":b1", ":b3")) === "50");
  check("... marked ⌖ and the moment", (await cljs(page, "(ref-badge (get-in (current) [:boxes :b2]))")) === '"⌖6"');
  check("... and the code of the patch keeps the pin", (await cljs(page, "(str/includes? (patch->code (current)) (str \"(pin-ref :b2 \" (pr-str " + pinned + ")))")) === "true" &&
    (await cljs(page, "(:pin (get-in (build (patch->code (current))) [:boxes :b2]))")) === pinned);
  await cljs(page, "(follow-ref :b2)"); await settle();
  check("(follow-ref box) follows the line again", (await send(":b1", ":b3")) === "500");

  // decision 7: adc~ and dac~ of a line play only when it plays alone
  // (a line written before #650, with its dac~: written by hand now, a dac~ in a line becomes its outlet~)
  await cljs(page, '(go-line "ref gain")'); await cljs(page, '(dispatch! [:box :b9 "dac~" 200 150])'); await cljs(page, '(go-line "ref piece")');
  check("a line's dac~ stays out when it is used as a sub-patch", (await cljs(page, '(some (fn [[_ b]] (= "dac~" (:text b))) (:boxes (eng/flat (engine-patch))))')) === "nil");
  check("... and the box warns that nothing comes out", (await cljs(page, "(boolean (re-find #\"no outlet~\" (str (ref-warning (get-in (current) [:boxes :b2])))))")) === "true");
  await cljs(page, '(go-line "ref gain")'); await cljs(page, "(delete :b9)"); await cljs(page, '(go-line "ref piece")');

  // the levels (#650): a double-click changes its class, its @name is a link into the line, Esc comes back
  await cljs(page, "(swap! ui assoc :last-box-click nil :sel nil)");
  await page.dblclick('#scene .box[data-box="b2"] rect.body', { position: { x: 14, y: 12 } });   // on its class, not its @name
  await page.waitForSelector("#box-edit", { timeout: 2000 }).catch(() => {});
  check("double-clicking a patch @name opens its text to change its class, not its line",
    (await page.evaluate(() => document.getElementById("box-edit")?.value)) === (await cljs(page, "(:text (get-in (current) [:boxes :b2]))")).slice(1, -1)
      && (await cljs(page, "(go-line)")) === '"ref piece"');
  await page.keyboard.press("Escape");
  check("its @name is drawn as a link", await page.evaluate(() => /^@/.test(document.querySelector('#scene .box[data-box="b2"] tspan.ref')?.textContent || "")));
  // (a cursor left in a tree of the line it is entered from does not go on taking the keys)
  await cljs(page, "(swap! ui assoc :last-box-click nil :ccur {:box :b3 :voice 0 :staff 0 :beat 0 :grid 1 :midi 60})");
  await page.click('#scene .box[data-box="b2"] tspan.ref', { force: true });
  check("a click on its @name enters its line", (await until(page, "(go-line)", '"ref gain"')) === '"ref gain"');
  check("... and the crumbs show the way back", /ref piece/.test(await page.evaluate(() => document.getElementById("crumbs").textContent)),
    await page.evaluate(() => document.getElementById("crumbs").textContent));
  check("... and nothing chosen in the line left goes on taking the keys", (await cljs(page, "(some @ui [:sel :insp :nsel :tsel :ccur :calts])")) === "nil");
  await page.keyboard.press("Escape");
  check("Esc goes back up, the box selected", (await until(page, "(go-line)", '"ref piece"')) === '"ref piece"'
    && (await cljs(page, "(:sel @ui)")) === "[:box :b2]", await cljs(page, "(:sel @ui)"));
  await page.keyboard.press("Control+ArrowDown");
  check("⌘/Ctrl+↓ enters the box selected", (await until(page, "(go-line)", '"ref gain"')) === '"ref gain"');
  await page.keyboard.press("Control+ArrowUp");
  check("⌘/Ctrl+↑ comes back", (await until(page, "(go-line)", '"ref piece"')) === '"ref piece"');
  await cljs(page, '(go-line "ref piece") (swap! ui assoc :sel nil)');

  // decision 4: in Perform, the lines followed stay where they were
  await cljs(page, "(perform)");
  const front = await cljs(page, `(nodes-front (line-nodes ${gid}))`);
  check("Perform keeps where the lines followed are", (await cljs(page, `(get-in @perf [:pins ${gid}])`)) === front);
  await cljs(page, `(let [[nid _] (nodes-front (line-nodes ${gid}))] (swap! hist update-in [:other ${gid} nid :events] conj [:text :b2 "* 3"]))`);
  check("... so a change arriving to one of them meanwhile does not reach the take", (await cljs(page, "(:pos (resolve-ref (get-in (current) [:boxes :b2])))")) === front);
  await cljs(page, "(compose :discard)");
  check("... and back in Compose it follows again", (await cljs(page, "(:pos (resolve-ref (get-in (current) [:boxes :b2])))")) !== front);

  // decision 5: a snapshot keeps where the lines followed are, and its point plays them so
  await cljs(page, '(snapshot "with x3")');
  const snap = await cljs(page, "(norm (:pos @world))");
  check("a snapshot keeps the fronts of the lines followed", (await cljs(page, `(some? (get (:fronts (second (last (:events (node (first (norm (:pos @world)))))))) ${gid}))`)) === "true");
  await cljs(page, '(go-line "ref gain")'); await cljs(page, '(text! :b2 "* 7")'); await cljs(page, '(go-line "ref piece")');
  await cljs(page, "(move :b3 40 170)"); await settle();
  check("at the newest point, it follows the line", (await send(":b1", ":b3")) === "35");
  await cljs(page, `(swap! world assoc :pos ${snap} :auto false)`); await settle();
  check("... at the snapshot's point, the line as it was then", (await send(":b1", ":b3")) === "15");
  await cljs(page, "(swap! world assoc :pos (newest-tip) :auto true)");

  // renaming: the boxes on screen say the new name, the old one still finds it
  check("renaming a line rewrites the boxes on screen that use it", (await cljs(page, '(do (rename-line "ref gain" "ref level") (:text (get-in (current) [:boxes :b2])))')) === '"patch @ref-level"');
  check("... and the old name still finds it", (await cljs(page, '(line-by-ref "ref-gain")')) === gid);
  // the tab of a line the line that plays uses twice: it shows the first instance, what you play goes to both
  await cljs(page, '(box :b4 "msg 7" 200 30)');
  await cljs(page, '(box :b5 "patch @ref-level" 200 90)');
  await cljs(page, '(box :b6 "number" 200 150)');
  await cljs(page, "(connect :b4 0 :b5 0)"); await cljs(page, "(connect :b5 0 :b6 0)");
  await cljs(page, '(go-line "ref level")');
  for (const c of ['(box :b4 "number" 200 30)', "(connect :b1 0 :b4 0)"]) await cljs(page, c);
  await cljs(page, '(go-line "ref piece")'); await cljs(page, "(play-line)"); await cljs(page, '(go-line "ref level")'); await settle();
  check("a line used twice by the line that plays: the tab knows both instances", (await cljs(page, "(view-instances)")) === "[[:b2] [:b5]]");
  check("... shows the first", (await cljs(page, "(fid :b4)")) === ":b2.b4");
  check("... and says so", /×2/.test(await page.textContent("#transport-info")));
  await cljs(page, "(send! :b1 9)"); await settle();
  check("what you play on its tab goes to every instance", (await cljs(page, "[(second (get-in @eng/rt [:shows :b2.b4 0])) (second (get-in @eng/rt [:shows :b5.b4 0]))]")) === "[9 9]",
    await cljs(page, "[(get-in @eng/rt [:shows :b2.b4]) (get-in @eng/rt [:shows :b5.b4])]"));
  await cljs(page, "(stop)");
  await cljs(page, '(go-line "ref level")'); await cljs(page, "(delete :b4)"); await cljs(page, '(go-line "ref piece")');
  await cljs(page, "(delete :b4 :b5 :b6)");

  // links and releases carry one line: every patch @name inside, as it plays (decision 8)
  check("a link carries the line inside the box, not a reference to it",
    (await cljs(page, '(let [c (patch->code (inline-lines (work-patch)))] [(str/includes? c "@") (:text (get-in (build c) [:boxes :b2])) (count (:boxes (:data (get-in (build c) [:boxes :b2]))))])')) === '[false "patch ref-level" 3]');
  check("... the code of a Release/Perform link too", (await cljs(page, '(str/includes? (release-code) "patch @")')) === "false");
  await cljs(page, '(snapshot "for the release")');
  check("a release has no references left, and its marks no fronts",
    (await cljs(page, '(let [evs (release-events) code (pr-str evs)] [(str/includes? code "patch @") (str/includes? code ":fronts")])')) === "[false false]");

  // from a box to a line and back
  await cljs(page, "(inline-ref :b2)");
  check("(inline-ref box) copies its line inside the box, detached", (await cljs(page, "(let [b (get-in (current) [:boxes :b2])] [(embedded? b) (count (:boxes (:data b)))])")) === "[true 3]");
  await settle();
  check("... and it plays the same", (await send(":b1", ":b3")) === (await cljs(page, '(do (go-line "ref level") (let [m (re-find #"\\d+" (:text (get-in (current) [:boxes :b2])))] (go-line "ref piece") (str (* 5 (js/parseInt m)))))')).replace(/"/g, ""));
  await cljs(page, '(inside :b2 (text! :b2 "+ 1"))');
  const extracted = await cljs(page, '(extract-line :b2 "ref extracted")');
  check("(extract-line box name) makes a line of an embedded patch", extracted === '"ref extracted"' && (await cljs(page, "(:text (get-in (current) [:boxes :b2]))")) === '"patch @ref-extracted"');
  check("... with the history it had inside the box", (await cljs(page, '(let [lid (line-by-ref "ref-extracted") ns (line-nodes lid)] [(count (mapcat :events (vals ns))) (map :text (vals (:boxes (line-patch-at lid (nodes-front ns)))))])')) === '[2 ("inlet" "+ 1" "outlet")]',
    await cljs(page, '(let [lid (line-by-ref "ref-extracted")] (mapcat :events (vals (line-nodes lid))))'));
  await settle();
  check("... and the box uses it", (await send(":b1", ":b3")) === "6");
  check("the inspector of a patch box offers what it can do with lines",
    (await cljs(page, '(do (swap! ui assoc :sel [:box :b2] :insp :b2) (render-inspector!) true)')) === "true" &&
    await page.evaluate(() => [...document.querySelectorAll("#inspector [data-insp-act]")].map((b) => b.dataset.inspAct).join(",") === "pin-ref,inline-ref,open-ref"));
  await cljs(page, "(swap! ui assoc :sel nil :insp nil)");

  await cljs(page, '(archive-line "ref piece")'); await cljs(page, '(archive-line "ref level")'); await cljs(page, '(archive-line "ref extracted")');

  // one rule for every box written with @name (patch @, grove @, lab~ @): the line is used, and made when there is none
  await cljs(page, '(new-line "at rule")');
  await cljs(page, '(box :b1 "patch @fresh" 40 30)');
  check("patch @name makes its line when there is none, empty", (await cljs(page, '[(boolean (line-by-name "fresh")) (io (get-in (current) [:boxes :b1]))]')) === "[true [0 0]]");
  await cljs(page, '(box :b2 "tree" 40 100)');
  await cljs(page, '(tree! :b2 [:voice "c4/1 e4"])');
  await cljs(page, '(tree! :b2 [:voice "c4/1 e4 g4"])');
  const tree0 = await cljs(page, "(tree-data :b2)");
  await cljs(page, '(box :b3 "mt duration" 40 200)');
  await cljs(page, "(connect :b2 0 :b3 0)");
  check("a tree takes no @name any more: grove @ is its sub-patch (#650)", (await cljs(page, '[(comp/at-ref "tree @x") (comp/at-ref "grove @x") (str/starts-with? (auto-ref-text "grove") "grove @grove")]')) === '[nil "x" true]');
  await cljs(page, '(text! :b2 "grove @motif")');
  check("a tree rewritten as grove @name goes into a line of its own, between an inlet and its one outlet",
    (await cljs(page, '(let [lid (line-by-name "motif")] (sort (map :text (vals (:boxes (line-patch-at lid (nodes-front (line-nodes lid))))))))')) === '("inlet" "outlet" "tree")');
  check("... with the tree the box had", (await cljs(page, '(let [lid (line-by-name "motif")] (mtb/tree-of (get-in (line-patch-at lid (nodes-front (line-nodes lid))) [:boxes :b2 :data])))')) === tree0);
  check("... and its history", (await cljs(page, '(count (mapcat :events (vals (line-nodes (line-by-name "motif")))))')) === "3",
    await cljs(page, '(mapcat :events (vals (line-nodes (line-by-name "motif"))))'));
  check("... the box keeps its ports and its wires, and no data of its own",
    (await cljs(page, "(let [b (get-in (current) [:boxes :b2])] [(io b) (line-ref? b) (contains? b :data) (some #{[:b2 0 :b3 0]} (:lines (current)))])")) === "[[1 1] true false [:b2 0 :b3 0]]");
  check("... it is no longer a tree box, but a line used as a sub-patch", (await cljs(page, '[(tree-box? (get-in (current) [:boxes :b2])) (tree-box? {:text "tree"})]')) === "[false true]");
  await settle();
  for (const c of ['(box :b5 "bang" 40 60)', '(box :b6 "number" 40 260)', "(connect :b5 0 :b2 0)", "(connect :b3 0 :b6 0)"]) await cljs(page, c);
  await settle();
  check("... and the tree comes out of it", (await send(":b5", ":b6")) === "3", await cljs(page, "(last-shown :b6)"));
  {
    // what comes out of it, fixed as a tree box of its own beside it (#650)
    const bk = (await cljs(page, "(bake! :b2)")).trim();
    check("(bake! :bN) of a grove @ keeps what comes out of it as a tree box of its own, below it",
      (await cljs(page, `[(count (mt/notes (tree-data ${bk}))) (> (get-in (current) [:boxes ${bk} :y]) (get-in (current) [:boxes :b2 :y]))]`)) === "[3 true]", bk);
    await cljs(page, `(delete ${bk})`);
  }
  check("... checked as it goes out: a valid tree, no ⚠", (await cljs(page, "[(ref-warning (get-in (current) [:boxes :b2]) :b2) (ref-badge (get-in (current) [:boxes :b2]) :b2)]")) === '[nil "↻"]');
  // a reader~ wired from a grove @ reads the tree that came out of it (its notes as a buffer)
  await cljs(page, '(box :b9 "reader~" 240 300)'); await cljs(page, "(connect :b2 0 :b9 1)");
  check("a reader~ wired from a grove @ plays the tree that comes out of it",
    (await cljs(page, "(count (:strokes (second (eng/buffer-of (eng/patch) (fid :b9)))))")) === "3");
  await cljs(page, "(delete :b9)");
  check("a tree box has one outlet; a wire from its old second one comes from the first when a work loads",
    (await cljs(page, '[(io {:text "tree"}) (:lines (sane-patch {:boxes {:b1 {:text "tree"} :b2 {:text "reader~"} :b3 {:text "mt play"}} :lines [[:b1 1 :b2 1] [:b3 1 :b2 0]]}))]')) === "[[1 1] [[:b1 0 :b2 1] [:b3 1 :b2 0]]]");
  // a tree that is not valid goes out all the same, with ⚠ and why, on the outlet and on the box outside
  check("an outlet lets a tree that is not valid go out all the same, with ⚠ and why",
    (await cljs(page, '(let [r ((:receive (comp/lookup "outlet")) {:value [:voice [:blah]]})] [(:out r) (boolean (seq (:errors (:state r)))) (str/starts-with? (:show r) "⚠")])')) === "[[[0 [:voice [:blah]]]] true true]");
  check("... and the box outside says so (⚠, and why)",
    (await cljs(page, `(let [fo (keyword (str (name (fid :b2)) ".b3")) old (get-in @eng/rt [:states fo])]
                         (swap! eng/rt assoc-in [:states fo] {:tree [:voice [:blah]] :errors ["unknown tag :blah at [0]"]})
                         (let [r [(ref-badge (get-in (current) [:boxes :b2]) :b2) (boolean (re-find #"not a valid tree" (str (ref-warning (get-in (current) [:boxes :b2]) :b2))))]]
                           (swap! eng/rt assoc-in [:states fo] old)
                           r))`)) === '["⚠" true]');
  await send(":b5", ":b6");
  check("outside, it shows only what is presented inside (nothing yet)", (await cljs(page, "(panel-layout (get-in (current) [:boxes :b2]))")) === "nil");
  const nLines = await cljs(page, "(count (known-lines))");
  await cljs(page, '(box :b4 "grove @motif" 240 100)');
  check("a second grove @name of the same name uses that line", (await cljs(page, "(count (known-lines))")) === nLines &&
    (await cljs(page, "(io (get-in (current) [:boxes :b4]))")) === "[1 1]");
  await cljs(page, "(swap! ui assoc :last-box-click nil)");
  await page.click('#scene .box[data-box="b2"] tspan.ref', { force: true });
  check("a click on the @name of a grove @name enters its line", (await until(page, "(go-line)", '"motif"')) === '"motif"');
  await cljs(page, '(go-line "at rule")');

  // lab~ @name: a signal-processing sub-patch with a line of its own; a faust~ rewritten so goes inside it, between
  // ports made from its code, which are the inlet and outlet boxes of the line, as grove @'s
  const mono = 'import("stdfaust.lib");\nprocess = _ * hslider("g", 0.5, 0, 1, 0.01);';
  const stereo = 'import("stdfaust.lib");\nprocess = _ * hslider("g", 0.5, 0, 1, 0.01) <: _, _;';
  await cljs(page, '(box :b7 "faust~" 40 400)');
  await cljs(page, `(code :b7 ${JSON.stringify(mono)})`);
  await until(page, `(:status (cbox/compiled "faust" ${JSON.stringify(mono)}))`, ":ok", 60000);
  await cljs(page, '(box :b8 "gain~ 0.5" 40 500)');
  await cljs(page, "(connect :b7 0 :b8 0)");
  await cljs(page, '(text! :b7 "lab~ @synth")');
  const synthPatch = '(let [lid (line-by-name "synth")] (line-patch-at lid (nodes-front (line-nodes lid))))';
  check("a faust~ rewritten as lab~ @name goes into a line of its own, with its code, between an inlet~ for its input, an inlet for messages and an outlet~ for its output",
    (await cljs(page, `(let [p ${synthPatch}] [(sort (map :text (vals (:boxes p)))) (= (get-in p [:boxes :b1 :data :source]) ${JSON.stringify(mono)})])`)) === '[("faust~" "inlet" "inlet~" "outlet~") true]');
  check("... wired to it: audio and messages to its inlet, its output to the outlet~",
    (await cljs(page, `(set (:lines ${synthPatch}))`)) === "#{[:b2 0 :b1 0] [:b3 0 :b1 0] [:b1 0 :b4 0]}");
  check("... the box's ports are those boxes (audio first, then messages), and its wire stays",
    (await cljs(page, "(let [b (get-in (current) [:boxes :b7])] [(io b) (line-ref? b) (contains? b :data) (boolean (some #{[:b7 0 :b8 0]} (:lines (current))))])")) === "[[2 1] true false true]");
  await cljs(page, "(enter-line :b7)");
  check("entering it shows its line", (await until(page, "[(go-line) (some? @code-win)]", '["synth" false]')) === '["synth" false]');
  await cljs(page, `(code :b1 ${JSON.stringify(stereo)})`);
  await cljs(page, '(box :b9 "outlet~" 130 300)');
  await cljs(page, "(connect :b1 1 :b9 0)");
  await cljs(page, "(back-line)");
  await until(page, "(go-line)", '"at rule"');
  check("... afterwards its ports are boxes like any others: an outlet~ added inside is a second outlet", (await until(page, "(io (get-in (current) [:boxes :b7]))", "[2 2]")) === "[2 2]");
  await cljs(page, '(box :b10 "lab~ @fresh-lab" 300 400)');
  check("a new lab~ @name begins with an inlet~ wired to an outlet~, and an inlet for messages",
    (await cljs(page, '(let [lid (line-by-name "fresh-lab") p (line-patch-at lid (nodes-front (line-nodes lid)))] [(sort (map :text (vals (:boxes p)))) (:lines p) (io (get-in (current) [:boxes :b10]))])')) === '[("inlet" "inlet~" "outlet~") [[:b2 0 :b4 0]] [2 1]]');
  check("faust~ is a component without a line of its own: faust~ @x is not a line, lab~ @x is",
    (await cljs(page, '[(comp/at-ref "faust~ @x") (comp/at-ref "lab~ @x")]')) === '[nil "x"]');
  check("a bare lab~ written in the field gets a line of its own, @lab1…", /^"lab~ @lab\d+"$/.test(await cljs(page, '(auto-ref-text "lab~")')));

  // lines nest within one domain: lab~ @ in lab~ @, grove @ in grove @; a patch @ belongs to the domain it is in
  await cljs(page, '(go-line "fresh-lab")');
  await cljs(page, '(box :b20 "lab~ @inner-lab" 300 100)');
  check("a lab~ @ goes inside a lab~ @", (await cljs(page, "(get-in (current) [:boxes :b20 :text])")) === '"lab~ @inner-lab"');
  check("... a grove @ does not, and says why", (await cljs(page, '(try (box "grove @tune-in-lab" 300 200) nil (catch :default e (ex-message e)))')).includes("lab~ @ (sound)") &&
    (await cljs(page, '(nil? (line-by-ref "tune-in-lab"))')) === "true");
  await cljs(page, '(box :b21 "patch @sig-part" 300 300)');
  await cljs(page, '(go-line "sig-part")');
  check("... nor inside a patch @ in a lab~ @", await fails(page, '(box "grove @tune-deep" 40 40)'));
  await cljs(page, '(box :b1 "lab~ @deep-lab" 40 40)');
  await cljs(page, '(go-line "at rule")');
  await cljs(page, '(box :b11 "grove @tune" 500 400)');
  await cljs(page, '(go-line "tune")');
  check("a lab~ @ does not go inside a grove @", await fails(page, '(box "lab~ @fresh-lab" 300 300)'));
  check("... nor a patch @ that holds one", await fails(page, '(box "patch @sig-part" 300 300)'));
  await cljs(page, '(box :b30 "patch @tune-part" 300 300)');
  check("... a patch @ of music does", (await cljs(page, "(get-in (current) [:boxes :b30 :text])")) === '"patch @tune-part"');
  await cljs(page, '(go-line "at rule")');
  check("a grove @ cannot be written over a line that holds a lab~ @", await fails(page, '(text! :b11 "grove @sig-part")'));

  // everything that holds a patch is a named line: `patch` written in the field gets one (@p1…), a duplicate a copy
  await cljs(page, "(open-editor! {:x 400 :y 300})");
  await page.waitForSelector("#box-edit");
  await page.fill("#box-edit", "patch");
  await page.press("#box-edit", "Enter");
  if (await page.$("#box-edit")) await page.press("#box-edit", "Enter");
  const auto = await cljs(page, '(some (fn [b] (re-find #"^patch @p\\d+$" (:text b))) (vals (:boxes (current))))');
  check("`patch` written in the field gets a line of its own, @p1…", /^"patch @p\d+"$/.test(auto), auto);
  const pref = auto.replace(/^"patch @|"$/g, "");
  check("... and the line is made", (await cljs(page, `(boolean (line-by-ref "${pref}"))`)) === "true");
  const pbox = await cljs(page, `(some (fn [[k b]] (when (= "patch @${pref}" (:text b)) k)) (:boxes (current)))`);
  await cljs(page, `(enter-line ${pbox})`);
  await until(page, "(go-line)", `"${pref}"`);
  await cljs(page, '(box "msg inside" 40 40)');
  await cljs(page, "(back-line)");
  await until(page, "(go-line)", '"at rule"');
  await cljs(page, `(duplicate ${pbox})`);
  check("a duplicate of a `patch @name` box uses @name-2", (await cljs(page, `(boolean (some #(= "patch @${pref}-2" (:text %)) (vals (:boxes (current)))))`)) === "true");
  check("... a copy of the line, with what it had", (await cljs(page, `(let [lid (line-by-ref "${pref}-2")] (mapv :text (vals (:boxes (line-patch-at lid (nodes-front (line-nodes lid)))))))`)) === '["msg inside"]');
  check("... its own line, not the same one", (await cljs(page, `(not= (line-by-ref "${pref}") (line-by-ref "${pref}-2"))`)) === "true");
  // the same rule for a `patch` written by hand in the REPL; the work's code (a box with its id) keeps it embedded
  const before = await cljs(page, "(set (keys (:boxes (current))))");
  await cljs(page, '(repl-eval! "(box \\"patch\\" 500 360)" :repl)');
  const typed = await cljs(page, `(some (fn [[k b]] (when-not (contains? ${before} k) (:text b))) (:boxes (current)))`);
  check("`(box \"patch\")` written in the REPL gets a line of its own too", /^"patch @p\d+"$/.test(typed), typed);
  const tref = typed.replace(/^"patch @|"$/g, "");
  check("... and the line is made", (await cljs(page, `(boolean (line-by-ref "${tref}"))`)) === "true");
  await cljs(page, '(repl-eval! "(box :b90 \\"patch\\" 500 420)" :repl)');
  check("... but a box written with its id, as the work's code does, stays an embedded patch", (await cljs(page, "(:text (get-in (current) [:boxes :b90]))")) === '"patch"');
  await cljs(page, '(delete :b90)');

  // a work from before, brought into the new base: its embedded patches become named lines, the inner ones too
  await cljs(page, '(box :b91 "patch" 600 300) (inside :b91 (box :b1 "msg outer" 10 10) (box :b2 "patch" 10 60) (inside :b2 (box :b1 "msg inner" 10 10)))');
  const linesBefore = await cljs(page, "(count (known-lines))");
  check("(name-embedded!) names every embedded patch, the ones inside them too", (await cljs(page, "(name-embedded!)")) === "2");
  const outer = await cljs(page, '(:text (get-in (current) [:boxes :b91]))');
  check("... the box now uses a line @pN", /^"patch @p\d+"$/.test(outer), outer);
  const oref = outer.replace(/^"patch @|"$/g, "");
  const olid = await cljs(page, `(line-by-ref "${oref}")`);
  check("... with what it held, and its inner patch named too",
    /^\["msg outer" "patch @p\d+"\]$/.test(await cljs(page, `(mapv :text (vals (:boxes (line-patch-at ${olid} (nodes-front (line-nodes ${olid}))))))`)));
  const iref = (await cljs(page, `(some (fn [b] (second (re-find #"^patch @(p\\d+)$" (:text b)))) (vals (:boxes (line-patch-at ${olid} (nodes-front (line-nodes ${olid}))))))`)).replace(/"/g, "");
  check("... whose line has what it held", (await cljs(page, `(let [lid (line-by-ref "${iref}")] (mapv :text (vals (:boxes (line-patch-at lid (nodes-front (line-nodes lid)))))))`)) === '["msg inner"]');
  check("... two lines more, and the line on screen is the one it was", (await cljs(page, "(count (known-lines))")) === String(+linesBefore + 2) && (await cljs(page, "(go-line)")) === '"at rule"');
  await cljs(page, '(delete :b91)');
  await cljs(page, `(archive-line "${oref}")`); await cljs(page, `(archive-line "${iref}")`);
  await cljs(page, `(archive-line "${pref}")`); await cljs(page, `(archive-line "${pref}-2")`); await cljs(page, `(archive-line "${tref}")`);

  await cljs(page, '(archive-line "at rule")'); await cljs(page, '(archive-line "motif")'); await cljs(page, '(archive-line "fresh")');

  // segments that arrive: each one to its line
  check("segments that arrive go to their lines", (await cljs(page, `(do (go-line "main")
    (on-history #js {:docs #js [#js {:id "t-main" :exists true :data (fn [] #js {:parent nil :at 0 :author "x" :t 1 :events #js []})}
                                #js {:id "t-other" :exists true :data (fn [] #js {:parent nil :at 0 :author "x" :t 1 :line "t-line" :events #js []})}]})
    [(contains? (:nodes @hist) "t-main") (contains? (get-in @hist [:other "t-line"]) "t-other") (contains? (:nodes @hist) "t-other")])`)) === "[true true false]");
  await cljs(page, '(swap! hist (fn [h] (-> h (update :nodes dissoc "t-main") (update :other dissoc "t-line"))))');

  // a solo work keeps its lines: their names and their segments, read again when it opens
  if (await cljs(page, "(some? (uid))") === "true") {
    await cljs(page, '(create-work! :solo "lines test" false)');
    await until(page, '(= "lines test" (:name @work))', "true");
    const id = await cljs(page, "(:id @work)");
    await until(page, "(:loaded @hist)", "true");
    await cljs(page, '(box "msg main" 40 40)');
    await cljs(page, '(new-line "part")');
    await cljs(page, '(box "msg part" 40 40)');
    await cljs(page, '(box "number" 40 120)');
    await page.waitForTimeout(2500);   // GUN writes
    await cljs(page, `(open-work! :solo ${id} "lines test")`);
    check("a solo work opened again has its lines", (await until(page, "(:lines (work-lines))", '["main" "part"]')) === '["main" "part"]', await cljs(page, "(work-lines)"));
    check("... the main line on screen, as it was", (await until(page, "(mapv :text (vals (:boxes (current))))", '["msg main"]')) === '["msg main"]');
    await cljs(page, '(go-line "part")');
    check("... and each line's own history", (await cljs(page, "(mapv :text (vals (:boxes (current))))")) === '["msg part" "number"]');

    // copied to a room, with its lines
    await cljs(page, `(copy-work! :solo ${id} :room "lines room")`);
    await until(page, '(= :room (:kind @work))', "true", 15000);
    const rid = await cljs(page, "(:id @work)");
    check("a work copied to a room keeps its lines", (await until(page, "(:lines (work-lines))", '["main" "part"]', 15000)) === '["main" "part"]', await cljs(page, "(work-lines)"));
    await cljs(page, '(go-line "part")');
    check("... and their histories", (await until(page, "(mapv :text (vals (:boxes (current))))", '["msg part" "number"]')) === '["msg part" "number"]');
    // a whole work as a line of another: the solo one comes into the room, its own line too (its name taken)
    await cljs(page, '(go-line "main")');
    await cljs(page, `(add-work-line! :solo ${id} "lines test")`);
    check("a saved work comes into another as a line, with its own lines", (await until(page, "(:lines (work-lines))", '["main" "part" "lines-test" "lines-test-part"]', 15000)) === '["main" "part" "lines-test" "lines-test-part"]', await cljs(page, "(work-lines)"));
    await cljs(page, '(go-line "lines-test")');
    check("... its main line with its history", (await cljs(page, "(mapv :text (vals (:boxes (current))))")) === '["msg main"]');
    await cljs(page, '(go-line "lines-test-part")');
    check("... and its line's", (await cljs(page, "(mapv :text (vals (:boxes (current))))")) === '["msg part" "number"]');
    check("a work cannot be a line of itself", await fails(page, `(add-work-line! :room ${rid} "x")`));
    await cljs(page, "(show-manager!)");
    check("the Sessions list offers it", (await until(page, '(some? (.querySelector js/document "#mgr-body [data-act=\\"add-line\\"]"))', "true")) === "true");
    await cljs(page, "(hide-manager!)");
    // and back: a line opened as a work of its own
    await cljs(page, '(box "patch @part" 200 200)');
    await cljs(page, '(open-line-as-work "lines-test-part")');
    check("a line opens as a work of its own", (await until(page, '[(:kind @work) (:name @work)]', '[:solo "lines-test-part"]', 20000)) === '[:solo "lines-test-part"]');
    await until(page, "(:loaded @hist)", "true");
    check("... with its history and the line it uses", (await until(page, "[(:lines (work-lines)) (count (:boxes (current)))]", '[["main" "part"] 3]', 10000)) === '[["main" "part"] 3]',
      await cljs(page, "[(work-lines) (mapv :text (vals (:boxes (current))))]"));
    check("the main line is the work itself", await fails(page, '(open-line-as-work "main")'));
    await cljs(page, "(delete-work! :solo (:id @work))");
    await page.waitForTimeout(1000);
    await cljs(page, `(delete-work! :room ${rid})`);
    await cljs(page, `(delete-work! :solo ${id})`);
    await page.waitForTimeout(1500);
  } else {
    check("a user for the solo work", false, "(uid) is nil");
  }

  // a help patch becomes yours (#650): lines made in the lesson, added to the work open before as a line
  await cljs(page, '(open-work! :local "local" "Local")');
  await until(page, "(:loaded @hist)", "true");
  await cljs(page, '(box "msg mine" 40 40)');
  await cljs(page, '(open-help-patch! "metro")');
  await until(page, "(boolean (seq (:steps @lesson)))", "true", 20000);
  check("a lesson shows the line tabs", await page.evaluate(() => !document.getElementById("line-tabs").hidden));
  check("... and both buttons that keep it", await page.evaluate(() => !document.getElementById("lesson-own").hidden && !document.getElementById("lesson-add").hidden));
  const lessonBoxes = await cljs(page, "(count (:boxes (current)))");
  await cljs(page, '(box "patch @inner" 300 300)');
  check("a line is made in a lesson", (await cljs(page, "(:lines (work-lines))")) === '["main" "inner"]', await cljs(page, "(work-lines)"));
  await page.click("#lesson-add");
  check("Add to my work: back to the work, the lesson a line of it", (await until(page, "(:lines (work-lines))", '["main" "metro-help" "inner"]')) === '["main" "metro-help" "inner"]', await cljs(page, "(work-lines)"));
  check("... the work's own patch as it was", (await cljs(page, "[(nil? @lesson) (go-line) (mapv :text (vals (:boxes (current))))]")) === '[true "main" ["msg mine"]]');
  await cljs(page, '(go-line "metro-help")');
  check("... the lesson's patch on its line, with what was made in it", (await cljs(page, "(count (:boxes (current)))")) === String(+lessonBoxes + 1) &&
    (await cljs(page, '(boolean (some #{"patch @inner"} (map :text (vals (:boxes (current))))))')) === "true");
  check("... and its steps as its history", +(await cljs(page, "(count (:nodes @hist))")) >= 1);
  await cljs(page, '(go-line "main")');
  // again: the names the work has already are given the lesson's before them, and its boxes follow
  await cljs(page, '(open-help-patch! "metro")');
  await until(page, "(boolean (seq (:steps @lesson)))", "true", 20000);
  await cljs(page, '(box "patch @inner" 300 300)');
  await cljs(page, "(lesson-add!)");
  check("a name the work has takes the lesson's before it", (await until(page, "(count (:lines (work-lines)))", "5")) === "5" &&
    (await cljs(page, "(:lines (work-lines))")) === '["main" "metro-help" "inner" "metro-help-2" "metro-help-2-inner"]', await cljs(page, "(work-lines)"));
  await cljs(page, '(go-line "metro-help-2")');
  check("... and the box that used it follows", (await cljs(page, '(boolean (some #{"patch @metro-help-2-inner"} (map :text (vals (:boxes (current))))))')) === "true");
  await cljs(page, '(go-line "main")');
  // adc~ and dac~ live only in main (#650): a help with sound, added as a line, has outlet~ in their place, and a box
  // in main uses it, wired to main's dac~
  await cljs(page, '(open-help-patch! "osc~")');
  await until(page, "(boolean (seq (:steps @lesson)))", "true", 20000);
  const helpDacs = await cljs(page, '(count (filter #(= "dac~" (klass (:text %))) (vals (:boxes (current)))))');
  await cljs(page, "(lesson-add!)");
  await until(page, "(nil? @lesson)", "true");
  const oscLine = '(let [lid (line-by-name "osc~-help")] (line-patch-at lid (nodes-front (line-nodes lid))))';
  check("a help with sound added as a line: its dac~ becomes outlet~ boxes, one per channel", Number(helpDacs) > 0 &&
    (await cljs(page, `(let [ks (map (comp klass :text) (vals (:boxes ${oscLine})))] [(some #{"dac~"} ks) (count (filter #{"outlet~"} ks))])`)) === `[nil ${2 * helpDacs}]`,
    await cljs(page, `(sort (map :text (vals (:boxes ${oscLine}))))`));
  check("... wired as the dac~ was", (await cljs(page, `(let [p ${oscLine}] (boolean (some (fn [[a _ b _]] (= "outlet~" (klass (:text (get-in p [:boxes b]))))) (:lines p))))`)) === "true");
  const mainHelpBox = await cljs(page, '(some (fn [[k b]] (when (= "patch @osc~-help" (:text b)) k)) (:boxes (current)))');
  check("... a box in main uses it", (await cljs(page, "(go-line)")) === '"main"' && mainHelpBox !== "nil", mainHelpBox);
  check("... wired to main's dac~ (made when main has none)", (await cljs(page, `(let [p (current) d (some (fn [[k b]] (when (= "dac~" (klass (:text b))) k)) (:boxes p))] (boolean (and d (some (fn [[a _ b _]] (and (= a ${mainHelpBox}) (= b d))) (:lines p)))))`)) === "true");
  // opened as a work of its own, the line has a dac~ again: its outlet~ boxes go back to one dac~, one segment more
  const asWork = `(let [d (line-data (line-by-name "osc~-help")) s (last (:history d)) p (reduce step ${oscLine} (:events s))] [(nil? (:line s)) (some #{"outlet~"} (map (comp klass :text) (vals (:boxes p)))) (count (filter #(= "dac~" (klass (:text %))) (vals (:boxes p))))])`;
  check("opened as a work, the line's outlet~ boxes become a dac~ again", (await cljs(page, asWork)) === "[true nil 1]", await cljs(page, asWork));
  // written by hand in a line, adc~ and dac~ become its ports, with a word why
  await cljs(page, '(go-line "osc~-help")');
  check("dac~ written in a line becomes an outlet~", (await cljs(page, '(let [id (box "dac~" 600 600)] (:text (get-in (current) [:boxes id])))')) === '"outlet~"');
  check("... and adc~ an inlet~", (await cljs(page, '(let [id (box "adc~" 700 600)] (:text (get-in (current) [:boxes id])))')) === '"inlet~"');
  await cljs(page, '(go-line "main")');
  check("... in main they stay what they are", (await cljs(page, '(let [id (box "adc~" 900 900) t (:text (get-in (current) [:boxes id]))] (delete id) t)')) === '"adc~"');

  // Open as a work: a new work of its own
  await cljs(page, '(open-help-patch! "metro")');
  await until(page, "(boolean (seq (:steps @lesson)))", "true", 20000);
  await cljs(page, '(box "patch @inner" 300 300)');
  await page.click("#lesson-own");
  // solo when this browser can save one (its segments are written first), else local
  await until(page, '(not= "lesson" (:id @work))', "true", 30000);
  check("Open as a work: a new work with the lesson's patch and its lines", (await until(page, "[(nil? @lesson) (:name @work) (:lines (work-lines))]", '[true "Help · metro" ["main" "inner"]]', 15000)) === '[true "Help · metro" ["main" "inner"]]',
    await cljs(page, "[(nil? @lesson) (:name @work) (work-lines)]"));
  check("... its boxes there", (await cljs(page, "(count (:boxes (current)))")) === String(+lessonBoxes + 1));
  if ((await cljs(page, "(:kind @work)")) === ":solo") {
    await until(page, "(:loaded @hist)", "true");
    await cljs(page, "(delete-work! :solo (:id @work))");
    await page.waitForTimeout(1500);
  }

  await cljs(page, '(open-work! :local "local" "Local")');
  await until(page, "(:loaded @hist)", "true");
  check("another work opens on its main line, without the lines of the last one", (await cljs(page, "(work-lines)")) === '{:on "main", :lines ["main"], :archived []}');

  // encapsulating: the selected boxes into a line of their own, by domain, wired as they were
  await cljs(page, '(do (box :b901 "msg :bang" 40 3000) (box :b902 "tree" 40 3060) (box :b903 "mt transpose 2" 40 3200) (box :b904 "score" 300 3200) (box :b905 "mt play" 40 3340) (connect :b901 0 :b902 0) (connect :b902 0 :b903 0) (connect :b903 0 :b904 0) (connect :b903 0 :b905 0) :ok)');
  check("(encapsulate) puts trees and what transforms or shows them in a grove @", (await cljs(page, '(encapsulate "enc-melody" [:b902 :b903 :b904])')) === '"grove @enc-melody"');
  const encG = await cljs(page, '(some (fn [[id b]] (when (= "grove @enc-melody" (:text b)) id)) (:boxes (current)))');
  check("... the boxes leave, and the grove takes their wires: in from the msg, out to mt play",
        (await cljs(page, `[(some #{:b902 :b903 :b904} (keys (:boxes (current)))) (vec (filter (fn [[a _ b _]] (or (= a ${encG}) (= b ${encG}))) (:lines (current))))]`))
        === `[nil [[:b901 0 ${encG} 0] [${encG} 0 :b905 0]]]`);
  check("... inside, the boxes with an inlet and an outlet where the wires crossed",
        (await cljs(page, '(let [lid (line-by-ref "enc-melody") p (line-patch-at lid (nodes-front (line-nodes lid)))] [(sort (map :text (vals (:boxes p)))) (count (:lines p))])'))
        === '[("inlet" "mt transpose 2" "outlet" "score" "tree") 4]');
  await cljs(page, '(do (box :b906 "osc~ 220" 400 3000) (box :b907 "gain~ 0.2" 400 3060) (box :b908 "dac~" 400 3140) (connect :b906 0 :b907 0) (connect :b907 0 :b908 0) :ok)');
  const lab = await cljs(page, '(encapsulate nil [:b906 :b907 :b908])');
  check("... sound goes in a lab~ @, and dac~ stays where it is, fed by it", lab.startsWith('"lab~ @')
        && (await cljs(page, '(boolean (some (fn [[a _ b _]] (and (= b :b908) (str/starts-with? (get-in (current) [:boxes a :text]) "lab~ @"))) (:lines (current))))')) === "true", lab);
  await cljs(page, '(swap! ui assoc :sel [:boxes #{:b901 :b905}])');
  await page.evaluate(() => document.activeElement?.blur());
  await page.keyboard.press("Control+g");
  await page.waitForTimeout(300);
  check("⌘/Ctrl+G encapsulates the selection (a msg goes with either: a msg and mt play make a grove @)",
        (await cljs(page, '[(some #{:b901 :b905} (keys (:boxes (current)))) (str/starts-with? (get-in (current) [:boxes (second (:sel @ui)) :text]) "grove @")]')) === "[nil true]");
  await cljs(page, '(apply delete (filter (fn [id] (let [t (get-in (current) [:boxes id :text])] (or (= id :b908) (re-find #"^(grove|lab~|patch) @" t)))) (keys (:boxes (current)))))');
  // each line keeps its own scroll; the first time, it opens on its boxes (a line entered from far down main kept
  // main's scroll and looked empty)
  const far = await cljs(page, '(box "+ 1" 60 2400)');
  const sec = await cljs(page, '(let [g (box "patch @scrolled" 60 2440)] (enter-line g) (box "+ 2" 300 60) (back-line) g)');
  // (the paper begins above and left of the boxes: what counts is the patch point at the corner of the pane)
  const corner = () => cljs(page, "(second (view-corner))").then(Number);
  await cljs(page, "(zoom-set! 1 [0 2200] [0 0])");
  await cljs(page, `(enter-line ${sec})`);
  await page.waitForTimeout(200);
  check("a line entered for the first time opens on its boxes", Math.abs(await corner()) < 100, await corner());
  await cljs(page, "(back-line)");
  await page.waitForTimeout(200);
  check("... and coming back, main is where it was left", Math.abs((await corner()) - 2200) < 2, await corner());
  await cljs(page, `(delete ${far} ${sec})`);

  // with the engine stopped, a line entered from its box is the one that box uses: what its boxes hold stays, and
  // so does what those of main show (they were emptied: a grove @ entered to look at its layers had nothing in it)
  await cljs(page, "(when (eng/running?) (stop))");
  await cljs(page, '(go-line "main")');
  await cljs(page, '(do (box :b951 "msg 5" 40 2600) (box :b952 "patch @held" 40 2660) (box :b953 "number" 40 2720))');
  await cljs(page, "(enter-line :b952)");
  await cljs(page, '(do (box :b1 "inlet" 40 30) (box :b2 "* 2" 40 90) (box :b3 "number" 40 150) (box :b4 "+ 1" 40 210) (box :b9 "outlet" 40 270))');
  await cljs(page, '(do (connect :b1 0 :b2 0) (connect :b2 0 :b3 0) (connect :b3 0 :b4 0) (connect :b4 0 :b9 0))');
  await cljs(page, "(back-line)");
  await cljs(page, "(do (connect :b951 0 :b952 0) (connect :b952 0 :b953 0))"); await settle();
  await cljs(page, "(send! :b951 :bang)");
  check("a patch @name works with the engine stopped", (await until(page, "[(eng/running?) (second (last-shown :b953))]", "[false 11]")) === "[false 11]", await cljs(page, "(last-shown :b953)"));
  await cljs(page, "(enter-line :b952)"); await settle();
  check("... and entered, its boxes show what they hold", (await cljs(page, "(second (last-shown :b3))")) === "10", await cljs(page, "[(fid :b3) (last-shown :b3)]"));
  check("... the transport still says the engine is stopped", (await page.textContent("#transport-info")) === "engine stopped");
  await cljs(page, "(send! :b2 7)");
  await until(page, "(second (last-shown :b3))", "14");
  await cljs(page, "(back-line)"); await settle();
  check("... what is played inside comes out in main, whose boxes keep what they showed", (await cljs(page, "(second (last-shown :b953))")) === "15", await cljs(page, "(last-shown :b953)"));
  await cljs(page, "(delete :b951 :b952 :b953)");

  // the ▶ on the tab of another line: its boxes, whose ids may be those of main, do not show what main's hold, and
  // what they hold goes with them; and the same on the way back (#938)
  await cljs(page, '(do (box :b971 "* 2" 40 2600) (box :b972 "number" 40 2660) (connect :b971 0 :b972 0))');
  await cljs(page, "(send! :b971 4)"); await until(page, "(second (last-shown :b972))", "8");
  await cljs(page, '(new-line "same ids")'); await settle();
  await cljs(page, '(do (box :b970 "number" 40 20) (box :b971 "* 3" 40 80) (box :b972 "number" 40 140) (connect :b971 0 :b972 0))');
  await cljs(page, "(send! :b970 5)"); await until(page, "(second (last-shown :b970))", "5");
  await cljs(page, "(play-line)"); await settle();
  check("another line played on its own with the engine stopped: its boxes do not show main's", (await cljs(page, "[(fid :b972) (last-shown :b972) (second (last-shown :b970))]")) === "[:b972 nil 5]", await cljs(page, "[(fid :b972) (last-shown :b972) (last-shown :b970)]"));
  await cljs(page, "(send! :b971 4)"); await until(page, "(second (last-shown :b972))", "12");
  await cljs(page, "(stop)"); await cljs(page, '(go-line "main")'); await settle();
  await cljs(page, "(play)"); await settle();
  check("... nor main's its, when main plays again", (await cljs(page, "[(fid :b972) (last-shown :b972)]")) === "[:b972 nil]", await cljs(page, "[(fid :b972) (last-shown :b972)]"));
  await cljs(page, "(stop)");
  await cljs(page, "(delete :b971 :b972)");
}
