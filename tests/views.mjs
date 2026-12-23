// SPDX-License-Identifier: MPL-2.0
// Discussion #30: a box can switch between the views of its data (a tree as a score or a roll, a canvas hz
// as a canvas or a score), and the data of any buffer opens as text in the code window.
// In the app already loaded by tests/browser.mjs with a local work open. check(label, ok, detail).
import { cljs } from "./gestures.mjs";

const until = async (page, src, ok, ms = 8000) => {
  const t0 = Date.now(); let got;
  while (Date.now() - t0 < ms) { got = await cljs(page, src); if (ok(got)) return got; await page.waitForTimeout(80); }
  return got;
};

const chipCentre = async (page, id, kind) => {
  const sel = `#scene .box[data-box="${id}"] .hchip[data-chip="${kind}"] rect`;
  const found = await page.waitForSelector(sel, { timeout: 5000 }).then(() => true).catch(() => false);
  if (!found) return null;
  return page.evaluate((sel) => {
    const el = document.querySelector(sel);
    el.scrollIntoView({ block: "center", inline: "center" });
    const r = el.getBoundingClientRect();
    return [r.x + r.width / 2, r.y + r.height / 2];
  }, sel);
};

export async function views(page, check) {
  if ((await cljs(page, "(:mode @hist)")) !== ":local") { check("a local work is open for the view tests", false); return; }
  const events = "(depth-of (norm (:pos @world)))";

  // ── a tree box shows its continuum, its only view, and is edited there (#650) ──
  const tb = (await cljs(page, '(box "tree" 1700 760)')).trim();
  const tid = tb.slice(1);
  await cljs(page, `(code ${tb} "[:voice [:measure {:meter [4 4]} \\"c4/1 d4 e4 f4\\"]]")`);
  check("a tree box is a continuum", (await cljs(page, `(display-of (get-in (current) [:boxes ${tb}]))`)) === ":continuum");
  check("... its only view", (await cljs(page, `(comp/views-of (get-in (current) [:boxes ${tb}]))`)) === "[:continuum]");
  const before = Number(await cljs(page, events));
  check("an older view of a tree (:roll, :score) leaves it a continuum", (await cljs(page, `(view ${tb} :roll)`)) === ":continuum");
  check("... with no event of the history", Number(await cljs(page, events)) === before, await cljs(page, events));
  check("... and the work's code says no view", (await cljs(page, `(str/includes? (patch->code (current)) "(view ${tb}")`)) === "false");
  check("an unknown view is refused", /ERR/.test(await cljs(page, `(view ${tb} :piano-roll)`)));
  check("a tree has no code view: its code opens from { }", /\{ \}/.test(await cljs(page, `(view ${tb} :code)`)));
  check("... a box of an older work shown as a score, a roll or code is shown as a continuum",
    (await cljs(page, `(mapv (fn [v] (view-of {:text "tree" :view v})) [:score :roll :canvas :code])`)) === "[:continuum :continuum :continuum :continuum]");

  // its notes edit its own tree, without a wire back
  const pieces = await until(page, `(count (filter :src (get @ct-pieces ${tb})))`, (g) => Number(g) > 0, 30000);
  if (Number(pieces) > 0) {
    await cljs(page, `(select-tree-note! ${tb} (first (filter :src (get @ct-pieces ${tb}))) ${tb})`);
    await cljs(page, '(tree-key! "ArrowUp" false)');
    const p = await until(page, `(first (mt/pitches (tree-data ${tb})))`, (g) => g !== '"c4"');
    check("↑ on a note of a tree's continuum edits the tree itself", p === '"c#4"' || p === '"db4"', p);
    check("... with no edits wire", (await cljs(page, `(count (filter (fn [[a]] (= a ${tb})) (:lines (current))))`)) === "0");
    // a rest becomes a note again: Delete on the second note, then Enter (the pitch of the note before it)
    await until(page, `(count (filter :src (get @ct-pieces ${tb})))`, (g) => Number(g) >= 4, 15000);
    await cljs(page, `(select-tree-note! ${tb} (second (filter :src (get @ct-pieces ${tb}))) ${tb})`);
    await cljs(page, '(tree-key! "Delete" false)');
    const n3 = await until(page, `(count (mt/pitches (tree-data ${tb})))`, (g) => g === "3");
    check("Delete turns a note of the continuum into a rest", n3 === "3", n3);
    const sel = await cljs(page, `(pr-str (:tsel @ui))`);
    await cljs(page, '(tree-key! "Enter" false)');
    const back = await until(page, `(vec (mt/pitches (tree-data ${tb})))`, (g) => /^\[(\S+ ){3}\S+\]$/.test(g));
    check("Enter on the rest just made makes it a note again, at the pitch of the note before it",
      /^\["(c#4|db4)" "(c#4|db4)"/.test(back), back + " " + sel);
    await cljs(page, '(tree-key! "d" false)');
    const d = await until(page, `(second (mt/pitches (tree-data ${tb})))`, (g) => g === '"d4"');
    check("a letter gives the selected note the nearest pitch of that name", d === '"d4"', d);
    // a rest turned into a note is named as the key asks (#88): in F, a semitone over a4 is b♭4
    await cljs(page, `(code ${tb} "[:piece {:key \\"F\\"} [:voice [:measure {:meter [4 4]} \\"f4/1 a4 g4 c5\\"]]]")`);
    await until(page, `(count (filter :src (get @ct-pieces ${tb})))`, (g) => Number(g) === 4, 15000);
    await cljs(page, `(select-tree-note! ${tb} (nth (filter :src (get @ct-pieces ${tb})) 2) ${tb})`);
    await cljs(page, '(tree-key! "Delete" false)');
    await until(page, `(count (mt/pitches (tree-data ${tb})))`, (g) => g === "3");
    await cljs(page, '(tree-key! "ArrowUp" false)');
    const fl = await until(page, `(vec (mt/pitches (tree-data ${tb})))`, (g) => /bb4|a#4/.test(g));
    check("a rest made a note is named as the key asks: in F, b♭", fl === '["f4" "a4" "bb4" "c5"]', fl);
    // ⌥ on a note: its other names as ghosts beside it, chosen with the keys or a click (#88)
    await until(page, `(count (filter :src (get @ct-pieces ${tb})))`, (g) => Number(g) === 4, 15000);
    await cljs(page, `(select-tree-note! ${tb} (nth (filter :src (get @ct-pieces ${tb})) 2) ${tb})`);
    await cljs(page, "(open-note-names!)");
    check("⌥ on b♭4 offers its other names, fewest accidentals first", (await cljs(page, "(:names (:calts @ui))")) === '["a#4" "cbb5"]', await cljs(page, "(pr-str (:calts @ui))"));
    const ghosts = await until(page, `(.-length (.querySelectorAll js/document "#canvas .ct-alt"))`, (g) => g === "2", 10000);
    check("... drawn as ghosts beside the note, the first in focus", ghosts === "2" && (await cljs(page, `(.-length (.querySelectorAll js/document "#canvas .ct-alt.ct-alt-focus[data-alt='0']"))`)) === "1", ghosts);
    await cljs(page, '(note-names-key! "ArrowRight")');
    check("→ moves the focus to the next name", (await cljs(page, "(:focus (:calts @ui))")) === "1");
    const before2 = Number(await cljs(page, events));
    await cljs(page, '(note-names-key! "Enter")');
    const cb = await until(page, `(vec (mt/pitches (tree-data ${tb})))`, (g) => /cbb5/.test(g));
    check("Enter writes the name in focus, as one event", cb === '["f4" "a4" "cbb5" "c5"]' && Number(await cljs(page, events)) === before2 + 1, cb);
    check("... and the ghosts go", (await cljs(page, "(:calts @ui)")) === "nil");
    await cljs(page, "(open-note-names!)");
    const g0 = await until(page, `(some? (.querySelector js/document "#canvas .ct-alt[data-alt='0']"))`, (g) => g === "true", 10000);
    if (g0 === "true") {
      const [gx, gy] = await page.evaluate(() => { const el = document.querySelector("#canvas .ct-alt[data-alt='0'] ellipse"); el.scrollIntoView({ block: "center", inline: "center" }); const r = el.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
      const hit = await page.evaluate(([x, y]) => { const el = document.elementFromPoint(x, y); return el ? el.tagName + "." + el.getAttribute("class") + " in " + (el.closest("g") || {}).className?.baseVal : "none"; }, [gx, gy]);
      await page.mouse.click(gx, gy);
      const ck = await until(page, `(nth (vec (mt/pitches (tree-data ${tb}))) 2)`, (g) => g !== '"cbb5"');
      check("a click on a ghost writes that name", ck === '"a#4"', ck + " " + hit);
    } else check("the ghosts are drawn again", false);
    // ⇧⌥: the stretch in one key named again by it (#88)
    await cljs(page, `(select-tree-note! ${tb} (nth (filter :src (get @ct-pieces ${tb})) 2) ${tb})`);
    await cljs(page, "(respell-stretch!)");
    const rs = await until(page, `(vec (mt/pitches (tree-data ${tb})))`, (g) => !/a#4/.test(g));
    check("⇧⌥ names the stretch again by its key: in F, b♭", rs === '["f4" "a4" "bb4" "c5"]', rs);
    // ↑ on a note: named as the key asks
    await until(page, `(count (filter :src (get @ct-pieces ${tb})))`, (g) => Number(g) === 4, 15000);
    await cljs(page, `(select-tree-note! ${tb} (nth (filter :src (get @ct-pieces ${tb})) 1) ${tb})`);
    await cljs(page, '(tree-key! "ArrowUp" false)');
    const up = await until(page, `(second (mt/pitches (tree-data ${tb})))`, (g) => g !== '"a4"');
    check("↑ on a4 in F is b♭4, not a♯4", up === '"bb4"', up);
    // a click on the key signature: a field for the key
    const kh = await page.evaluate((id) => { const el = document.querySelector(`#scene .ct-root[data-box="${id}"] .ct-keyhit`); if (!el) return null; el.scrollIntoView({ block: "center", inline: "center" }); const r = el.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, tid);
    check("a continuum has a place for its key", !!kh);
    if (kh) {
      await page.mouse.click(...kh);
      const fld = await page.waitForSelector("#meter-edit", { timeout: 5000 }).then(() => true).catch(() => false);
      check("a click on the key signature opens a field with the key, a major one in capitals", fld && (await page.evaluate(() => document.getElementById("meter-edit").value)) === "F");
      if (fld) {
        // a small letter alone is a note, not a key: the field says how to write it
        await page.fill("#meter-edit", "f");
        await page.press("#meter-edit", "Enter");
        const bad = await page.evaluate(() => { const f = document.getElementById("meter-edit"); return f && f.classList.contains("bad") && f.title; });
        check("... f alone is refused: it says to write F or fm", typeof bad === "string" && bad.includes("write F (F major) or fm (F minor)"), bad);
        await page.fill("#meter-edit", "D");
        await page.press("#meter-edit", "Enter");
        const k = await until(page, `(ct/key-at (tree-data ${tb}))`, (g) => g === '"D"');
        check("... Enter writes it, and the notes keep their names", k === '"D"' && (await cljs(page, `(second (mt/pitches (tree-data ${tb})))`)) === '"bb4"', k);
      }
    }
  } else check("the continuum of the tree box is drawn", false, pieces);

  // the header: { } opens its code in the code window; no ⇄, it has one view
  const brace = await chipCentre(page, tid, "code");
  check("a tree has a { } chip", !!brace);
  if (brace) {
    await page.mouse.click(...brace);
    const open = await page.waitForSelector("#code-win", { timeout: 5000 }).then(() => true).catch(() => false);
    check("{ } opens its code in the code window", open);
    if (open) check("... the code of the tree", (await cljs(page, "(str/includes? (cw-text) \":voice\")")) === "true", await cljs(page, "(cw-text)"));
    await cljs(page, "(close-code-win!)");
  }
  check("... and no ⇄ chip: a tree has one view", !(await chipCentre(page, tid, "view")));

  // ── a roll: a camera on a tree, as a piano roll (#650) ──
  const rb = (await cljs(page, '(box "roll" 1700 1100)')).trim();
  check("a roll has one inlet and no outlet", (await cljs(page, `(io (get-in (current) [:boxes ${rb}]))`)) === "[1 0]");
  await cljs(page, `(connect ${tb} 0 ${rb} 0)`);
  const rs = await until(page, `(count (:strokes (shown-data ${rb} (get-in (current) [:boxes ${rb}]))))`, (g) => g === "4", 15000);
  check("... shows the notes of the tree that comes on its inlet", rs === "4", rs);
  const rdrawn = await until(page, `(count (array-seq (.querySelectorAll js/document (str ".stroke-hit[data-box='" (name ${rb}) "']"))))`, (g) => Number(g) >= 4, 15000);
  check("... drawn as strokes", Number(rdrawn) >= 4, rdrawn);
  check("... and holds no music of its own", (await cljs(page, `(get-in (current) [:boxes ${rb} :data])`)) === "nil");
  {
    const h0 = Number(await cljs(page, events));
    const hit = await page.$(`.stroke-hit[data-box="${rb.slice(1)}"]`);
    if (hit) { const r = await hit.boundingBox(); if (r) { await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await page.mouse.down(); await page.mouse.move(r.x + r.width / 2 + 40, r.y + r.height / 2 - 30, { steps: 4 }); await page.mouse.up(); } }
    check("dragging a note of a roll changes nothing", Number(await cljs(page, events)) === h0 && (await cljs(page, `(first (mt/pitches (tree-data ${tb})))`)).length > 0, await cljs(page, events));
  }
  await cljs(page, `(delete ${rb})`);

  // ── a tree written from strokes (discussion #92): its notes in free time ──
  const ct = (await cljs(page, '(box "tree" 1700 1500)')).trim();
  await cljs(page, `(tree! ${ct} [:voice [:par]])`);
  await cljs(page, `(stroke ${ct} [[0 261.63] [1 261.63]]) (stroke ${ct} [[1 329.63] [3 329.63]])`);
  check("(stroke :bN …) writes notes into a tree", (await cljs(page, `(mt/pitches (tree-data ${ct}))`)) === '["c4" "e4"]');
  check("... placed in free time", (await cljs(page, `(mapv (juxt :t :dur) (mt/notes (tree-data ${ct})))`)) === "[[0 1] [1 2]]");
  await cljs(page, `(move-stroke ${ct} :n2 1 100)`);
  check("dragging a note moves it in the tree", (await cljs(page, `(mapv (juxt :t :dur) (mt/notes (tree-data ${ct})))`)) === "[[0 1] [2 2]]");
  await cljs(page, `(grid-x ${ct} 0.5 [4])`);
  check("its grid is the tree's", (await cljs(page, `(:grid (mt/attrs (tree-data ${ct})))`)) === "{:step 0.5, :cycles [4]}");
  const rdr = (await cljs(page, '(box "reader" 1900 1650)')).trim();
  await cljs(page, `(connect ${ct} 0 ${rdr} 1)`);
  check("wired to a reader, its notes are its buffer (from its one outlet)", (await cljs(page, `(count (:strokes (second (eng/buffer-of (current) ${rdr}))))`)) === "2");
  await cljs(page, `(quantize! ${ct})`);
  check("(quantize! :bN) writes its free time in measures", (await cljs(page, `(mt/measured? (tree-data ${ct}))`)) === "true");
  check("... and keeps its grid", (await cljs(page, `(some? (:grid (mt/attrs (tree-data ${ct}))))`)) === "true");
  check("(mei :bN) is its MEI, with where its notes really sounded", /tstamp\.real=/.test(await cljs(page, `(mei ${ct})`)));
  check("... MEI → tree → MEI gives the MEI", (await cljs(page, `(let [m (mei ${ct})] (= m (mei/->mei (mei/<-mei m))))`)) === "true");
  const mt2 = (await cljs(page, `(place-tree! (mei/<-mei (mei ${ct})) nil 2100 1500)`)).trim();
  const p1 = await cljs(page, `(mt/pitches (tree-data ${ct}))`), p2 = await cljs(page, `(mt/pitches (tree-data ${mt2}))`);
  check("a tree read from MEI goes into a new tree box (as a dropped .mei file does), with the same notes", p2 === p1, p1 + " / " + mt2 + " → " + p2);
  // a study's export (Studies 58 and 60: the piece up to a point, its phrases in the extMeta) opens as a tree box
  {
    const I = await import("../studies/58-incipit/kairotic/incipit.mjs");
    const x = I.INCIPITS["short-c"];
    let T = I.treeOf(x.phrase, { key: x.key }), n;
    [T, n] = I.addPhrase(T, "p0", { bass: "C3 D3 E3 F#3 G3 C3 D3 G2", keys: "C C C G G G G G", melody: "E4 E4 F4 A4 G4 G4 D4 D4 E4 F#4 G4 A4 F#4 F#4 G4", cadence: "perfect", plan: "to G" });
    const e = I.exportOf(T, n.id, { title: "From a study" });
    await page.evaluate((t) => { window.kairoticStudyMei = t; }, e.mei);
    const sb = (await cljs(page, `(place-tree! (mei/<-mei (.-kairoticStudyMei js/window)) nil 2300 1500)`)).trim();
    check("a study's MEI (Study 58's export) opens as a tree box: two voices, the melody and the bass",
      (await cljs(page, `(mapv (comp :name mt/attrs) (mt/voices-of (tree-data ${sb})))`)) === '["melody" "bass"]');
    { const mp = await cljs(page, `(mt/pitches (first (mt/voices-of (tree-data ${sb}))))`);
      check("... its notes as written: the melody from G4, with F♯ in G", /^\["g4"/i.test(mp) && /"f(s|#|♯)4"/i.test(mp), mp); }
    check("... its phrases kept on the root, from the extMeta", (await cljs(page, `(mapv (juxt :unit :plan :keys) (:phrases (mt/attrs (tree-data ${sb}))))`)) === '[[1 "a cadential phrase" ["C major"]] [11 "to G" ["C major" "G major"]]]',
      await cljs(page, `(pr-str (dissoc (mt/attrs (tree-data ${sb})) :phrases))`));
    check("... a .mei.txt (saved on claude.ai) is a music file", (await cljs(page, `(music-file? #js {:name "from-a-study.mei.txt"})`)) === "true");
    // the studies' export with tuplets (a sesquialtera's comes) and a microtone (31-TET), read by the app
    const X = await import("../studies/_shared/export.mjs");
    const tu = X.exportMei({ title: "tuplets", voices: [
      { label: "dux", notes: [{ name: "D4", units: 3 }, { name: "E4", units: 3 }] },
      { label: "comes", notes: [{ name: "A3", units: 2 }, { midi: 58.42, units: 2 }, { name: "C4", units: 2 }] }], unitDen: 6, unitsPerBar: 6, meter: [2, 2] });
    await page.evaluate((t) => { window.kairoticStudyMei = t; }, tu.mei);
    const tb2 = (await cljs(page, `(place-tree! (mei/<-mei (.-kairoticStudyMei js/window)) nil 2500 1500)`)).trim();
    const cv = await cljs(page, `(let [ns (mt/notes (second (mt/voices-of (tree-data ${tb2}))))] [(mapv (fn [e] (/ (js/Math.round (* 100 (:pitch e))) 100)) ns) (apply = (map :dur ns)) (count (mt/notes (first (mt/voices-of (tree-data ${tb2})))))])`);
    check("... a study's tuplets (3 in the time of 2, equal) and a 31-TET step (at its exact pitch) read into the tree", cv.trim() === "[[57 58.42 60] true 2]", cv);
  }
  await cljs(page, `(continuum! ${ct} :dissolve)`);
  check("(continuum! :bN :dissolve) shows the tree box as a continuum, kept in the tree",
    (await cljs(page, `[(view-of (need-box ${ct})) (some? (:res (:continuum (mt/attrs (tree-data ${ct})))))]`)) === "[:continuum true]");
  const heads = await page.evaluate(() => document.querySelectorAll(".ct-head").length);
  check("... drawn: its heads", heads > 0, String(heads));
  await cljs(page, `(keep-take! ${ct} {:id "mine" :when {}})`);
  check("(keep-take! :bN take) keeps it only for me: not in the tree", (await cljs(page, `[(mapv :scope (takes ${ct})) (mei/takes (tree-data ${ct}))]`)) === "[[:me] []]");
  await cljs(page, `(forget-take! ${ct} "mine")`);
  await cljs(page, `(wire! ${ct} 1 :swell {:kind :elastic :tol 0.5})`);
  check("(wire! :bN 1 :swell {…}) writes a wire on the second note",
    (await cljs(page, `(mapv (juxt :note :send :kind :tol) (wires ${ct}))`)) === '[["n1" :swell :elastic 0.5]]',
    await cljs(page, `(pr-str (tree-data ${ct}))`));
  const wn = await page.evaluate(() => document.querySelectorAll(".ct-wire.ct-elastic").length);
  check("... drawn on the continuum", wn === 1, String(wn));
  check("its code window shows the tree as written: no wire (discussion #308)",
    (await cljs(page, `(boolean (re-find #":wire" (editor-source (need-box ${ct}))))`)) === "false");
  await cljs(page, `(code ${ct} (editor-source (need-box ${ct})))`);
  check("... and applying it keeps the wire", (await cljs(page, `(count (wires ${ct}))`)) === "1");
  await cljs(page, `(unwire! ${ct} 1)`);
  check("(unwire! :bN note) takes it away", (await cljs(page, `(wires ${ct})`)) === "[]");
  await cljs(page, `(move-stroke ${ct} :n2 0 -100)`);
  check("in measures, a change of pitch is written in the note", (await cljs(page, `(mt/pitches (tree-data ${ct}))`)) === '["c4" "e4"]');
  await cljs(page, `(unquantize! ${ct})`);
  check("(unquantize! :bN) writes it in free time again", (await cljs(page, `(mt/measured? (tree-data ${ct}))`)) === "false");
  const fq = (await cljs(page, '(box "canvas hz" 1700 1800)')).trim();
  await cljs(page, `(send! ${fq} [:batch [[:note 0 "c4" 1] [:note 1 "d4" 1]]])`);
  const nt = (await cljs(page, `(to-tree! ${fq})`)).trim();
  check("(to-tree! :bN) makes a tree box of a canvas hz's strokes", (await cljs(page, `(mt/pitches (tree-data ${nt}))`)) === '["c4" "d4"]');
  check("... shown as its continuum", (await cljs(page, `(view-of (get-in (current) [:boxes ${nt}]))`)) === ":continuum");

  // ── quantize: free time written in measures, when a bang comes ──
  const qf = (await cljs(page, '(box "canvas hz" 1700 2100)')).trim();
  await cljs(page, `(melody ${qf} "c4/1.06 e4/.47 d4/.55 g4/.94 e4/1.03 c4/1.95" 0)`);
  const qz = (await cljs(page, '(box "quantize" 2300 2100)')).trim();
  const qt = (await cljs(page, '(box "tree" 2300 2200)')).trim();
  await cljs(page, `(connect ${qf} 1 ${qz} 1) (connect ${qz} 0 ${qt} 0)`);
  const hist0 = Number(await cljs(page, events));
  await cljs(page, `(send! ${qz} [:meter "3/4"])`);
  await until(page, "true", () => true, 300);
  check("quantize: an option sends nothing (manual): no event of the history", Number(await cljs(page, events)) === hist0, await cljs(page, events));
  await cljs(page, `(send! ${qz} :bang)`);
  const q1 = await until(page, `(let [t (tree-data ${qt})] [(mt/measured? t) (some (fn [m] (:meter (mt/attrs m))) (filter (fn [x] (and (mt/node? x) (= :measure (mt/tag x)))) (tree-seq mt/node? mt/kids (mt/expand t)))) (count (mt/notes t))])`,
                         (x) => x === "[true [3 4] 6]");
  check("... a bang brings the canvas hz's free time in measures of 3/4 to the tree box, as a ghost of it (#650)", q1 === "[true [3 4] 6]", q1);
  check("... not yet written", Number(await cljs(page, events)) === hist0 && (await cljs(page, `(some? (get-in (preview) [:boxes ${qt} :data]))`)) === "true");
  await cljs(page, `(keep! ${qt})`);
  const kept = await cljs(page, `[(count (mt/notes (mtb/tree-of (get-in (patch-at (:pos @world)) [:boxes ${qt} :data])))) (get-in (preview) [:boxes ${qt}])]`);
  check("... kept, it is written, one event", kept === "[6 nil]" && Number(await cljs(page, events)) === hist0 + 1, kept);
  const rep = await cljs(page, `(let [d (comp/lookup "quantize") st (get-in @eng/rt [:states ${qz}])
                                      r ((:receive d) {:inlet 0 :value :bang :state st :args [] :buffer (box-data ${qf}) :buffer-id ${qf}})]
                                  [(:meter (some (fn [[o v]] (when (= o 1) v)) (:out r))) (:notes (some (fn [[o v]] (when (= o 1) v)) (:out r)))])`);
  check("... and says what it found (outlet 1)", rep === '["3/4" 6]', rep);
  const fromTree = await cljs(page, `(let [d (comp/lookup "quantize")
                                           s1 (:state ((:receive d) {:inlet 0 :value [:voice [:par [:note {:pitch 60 :at 0 :dur 0.98}] [:note {:pitch 64 :at 1.02 :dur 1.01}]]] :state nil :args []}))
                                           r ((:receive d) {:inlet 0 :value :bang :state s1 :args []})]
                                       [(mt/measured? (some (fn [[o v]] (when (= o 0) v)) (:out r))) (count (mt/notes (some (fn [[o v]] (when (= o 0) v)) (:out r))))])`);
  check("... a tree in free time on the left is the material too", fromTree === "[true 2]", fromTree);

  // ── a canvas hz: its buffer as text ──
  const f = (await cljs(page, '(box "canvas hz" 1700 1000)')).trim();
  const fid = f.slice(1);
  const src0 = await cljs(page, `(source ${f})`);
  check("(source :bN) gives a canvas hz's buffer as EDN", /:strokes \{\}/.test(src0), src0);
  const e0 = Number(await cljs(page, events));
  const r1 = await cljs(page, `(code ${f} "{:gx {:step 0.25 :cycles [4]} :gy nil :strokes {:t1 [[0 440] [1 440]] :t2 [[1 330] [2 330]]}}")`);
  check("writing the text draws the strokes", (await cljs(page, `(count (:strokes (box-data ${f})))`)) === "2", r1);
  check("... as one event of the history", Number(await cljs(page, events)) === e0 + 1, await cljs(page, events));
  const r2 = await cljs(page, `(code ${f} (source ${f}))`);
  check("the same text again changes nothing", r2 === ":unchanged" && Number(await cljs(page, events)) === e0 + 1, r2);
  const bad = await cljs(page, `(code ${f} "{:strokes {:t1 [[0 440] [1 99999]]}}")`);
  check("a text that cannot be read is refused, saying why", /ERR/.test(bad) && /t1/.test(bad), bad);
  check("... and the buffer is untouched", (await cljs(page, `(count (:strokes (box-data ${f})))`)) === "2");

  // a canvas hz is only a canvas of strokes (#650): no score view, two outlets
  check("a canvas hz is only a canvas: (view :bN :score) is refused", /ERR/.test(await cljs(page, `(view ${f} :score)`)) && (await cljs(page, `(display-of (get-in (current) [:boxes ${f}]))`)) === ":canvas");
  check("... and it has no edits outlet", (await cljs(page, `(io (get-in (current) [:boxes ${f}]))`)) === "[1 2]");
  // ── its quantization (issue #86): options kept in the buffer, another division for a beat ──
  check("(quantize :bN) gives its strokes as a measured tree", (await cljs(page, `(mt/measured? (quantize ${f}))`)) === "true");
  await cljs(page, `(quant ${f} {:meter "3/4"})`);
  check("(quant :bN opts) keeps the options in the buffer", (await cljs(page, `(:quant (box-data ${f}))`)) === '{:meter "3/4"}');
  check("... the score follows them", (await cljs(page, `(:meter (mt/attrs (first (filter (fn [x] (and (vector? x) (= :measure (first x)))) (tree-seq vector? seq (quantize ${f}))))))`)) === "[3 4]");
  check("... and they are in the buffer's text", (await cljs(page, `(str/includes? (source ${f}) ":quant")`)) === "true");
  const ch = await cljs(page, `(division! ${f} 0)`);
  check("(division! :bN t) divides the beat at t another way", ch !== "nil" && !/^ERR/.test(ch), ch);
  check("... and keeps the choice in :fix", (await cljs(page, `(some? (get-in (box-data ${f}) [:quant :fix 0]))`)) === "true");
  await cljs(page, `(quant ${f} nil)`);
  check("(quant :bN nil) goes back to the defaults", (await cljs(page, `(:quant (box-data ${f}))`)) === "nil");
  // ── played time (issue #106): a melody played at 90 bpm, its beats found and kept ──
  await cljs(page, `(send! ${f} [:clear])`);
  await cljs(page, `(let [s (fn [b] (+ 0.3 (* b (/ 60 90))))] (send! ${f} [:batch (vec (for [[b d m] [[0 1 60] [1 1 62] [2 1 64] [3 1.5 65] [4.5 0.5 64] [5 1 62] [6 3 60]]] [:note (s b) (cv/midi->hz m) (* 0.9 (- (s (+ b d)) (s b)))]))]))`);
  const tr = await cljs(page, `(track! ${f} {:meter "3/4"})`);
  check("(track! :bN) finds the tempo of what was played", /:tempo (8[7-9]|9[0-3])/.test(tr), tr);
  check("... and keeps the time map in its :quant", (await cljs(page, `(vector? (:time (:quant (box-data ${f}))))`)) === "true");
  // (onsets, and durations but the last: played shorter with nothing after it, it comes back a little short)
  const played = await cljs(page, `(let [ns (mt/notes (quantize ${f}))] [(mapv :t ns) (butlast (mapv :dur ns))])`);
  check("... so its score is written on those beats", played === "[[0 1 2 3 4.5 5 6] (1 1 1 1.5 0.5 1)]", played);
  check("(track! :bN nil) forgets them", (await cljs(page, `(do (track! ${f} nil) (:time (:quant (box-data ${f}))))`)) === "nil");
  // ── where the bar starts (issue #106): the note at beat 1 said to start a bar ──
  await cljs(page, `(quant ${f} {:meter "3/4"})`);
  const db = await cljs(page, `(downbeat! ${f} 1)`);
  check("(downbeat! :bN t): the note at t starts a bar, its time as played kept", /:downbeat 0\.9/.test(db) && (await cljs(page, `(some? (:downbeat (:quant (box-data ${f}))))`)) === "true", db);
  const bars = await cljs(page, `(let [q (quantize ${f}) ms (filter (fn [x] (and (vector? x) (= :measure (first x)))) (tree-seq vector? seq q))] (mapv :t (filter (fn [e] (= 0 (mod (:t e) 3))) (mt/notes q))))`);
  check("... the bars start on it: the note before is a pickup", (await cljs(page, `(:pitch (first (filter (fn [e] (= 3 (:t e))) (mt/notes (quantize ${f})))))`)) === "62", bars);
  await cljs(page, `(quant ${f} {:describe true})`);
  check("(quant :bN {:describe true}) is kept in the buffer", (await cljs(page, `(:describe (:quant (box-data ${f})))`)) === "true");
  await cljs(page, `(quant ${f} {:meter "3/4"}) (downbeat! ${f} 1)`);
  check("(downbeat! :bN nil) forgets it", (await cljs(page, `(do (downbeat! ${f} nil) (:downbeat (:quant (box-data ${f}))))`)) === "nil");
  await cljs(page, `(quant ${f} nil)`);
  // ── another name for a note (issue #88) ──
  await cljs(page, `(send! ${f} [:clear]) (send! ${f} [:batch [[:note 0 "c#4" 1] [:note 1 "d4" 1]]])`);
  const nm = await cljs(page, `(enharmonic! ${f} 0 61)`);
  check("(enharmonic! :bN t midi) writes a note of the score another way", nm === '"db4"', nm);
  check("... and the score's tree has that name", (await cljs(page, `(first (mt/pitches (quantize ${f})))`)) === '"db4"');
  await cljs(page, `(quant ${f} nil)`);

  // { } on a canvas hz opens its buffer; an edit that cannot be read stays in the window, not applied
  const fb = await chipCentre(page, fid, "code");
  check("a canvas hz has a { } chip", !!fb);
  if (fb) {
    await page.mouse.click(...fb);
    const cm = await page.waitForSelector("#code-win .cm-editor", { timeout: 15000 }).then(() => true).catch(() => false);
    check("{ } opens the buffer in the code window", cm);
    if (cm) {
      check("... as EDN", (await cljs(page, "(:lang @code-win)")) === '"edn"');
      await page.click("#code-win .cm-content");
      await page.keyboard.press("Control+End");
      await page.keyboard.type(" oops");
      await page.keyboard.press("Control+Enter");
      const err = await until(page, "(:error @code-win)", (g) => g !== "nil", 3000);
      check("a text that cannot be read is not applied, and the window says why", err !== "nil", err);
      check("... the window stays edited", (await cljs(page, "(:dirty @code-win)")) === "true");
      check("... the buffer is untouched", (await cljs(page, `(count (:strokes (box-data ${f})))`)) === "2");
    }
    await cljs(page, "(close-code-win!)");
  }
  // ── a score box is a camera on a tree (#650): it holds no music, shows the tree it gets, and its edits go back ──
  const sb = (await cljs(page, '(box "score" 1700 1300)')).trim();
  check("(box \"score\" …) makes a score, shown as a score",
        (await cljs(page, `[(:text (get-in (current) [:boxes ${sb}])) (display-of (get-in (current) [:boxes ${sb}]))]`)) === '["score" :score]');
  check("... that holds no music", (await cljs(page, `(get-in (current) [:boxes ${sb} :data])`)) === "nil");
  await cljs(page, `(code ${tb} "[:voice [:measure {:meter [4 4]} \\"c4 e4 g4/2\\"]]") (connect ${tb} 0 ${sb} 0)`);
  const shown = await until(page, `(some-> (live-tree ${sb}) mt/summary)`, (s) => (s || "").includes("3 notes"));
  check("... shows the tree that comes on its inlet", (shown || "").includes("3 notes"), shown);
  const drawn = await until(page, `(count (:pieces (get @score-cache ${sb})))`, (n) => n === "3");
  check("... engraved", drawn === "3", drawn);
  check("it has no outlet: its notes are changed in the tree, not in it",
        (await cljs(page, `(io (get-in (current) [:boxes ${sb}]))`)) === "[1 0]");
  check("a score has its own lens", (await cljs(page, `(lens ${sb} :closed)`)).includes(":closed"));
  await cljs(page, `(delete ${tb} ${f} ${sb})`);

  // ── linked views (#650): a note selected in a camera after mt par is marked in its own tree, and back ──
  {
    const t1 = (await cljs(page, '(box "tree" 1700 1100)')).trim(), t2 = (await cljs(page, '(box "tree" 2000 1100)')).trim();
    await cljs(page, `(tree! ${t1} [:piece [:voice [:measure {:meter [4 4]} "c4/1 d4 e4 f4"]]])`);
    await cljs(page, `(tree! ${t2} [:piece [:voice [:measure {:meter [4 4]} "g4/2 a4"]]])`);
    const mp = (await cljs(page, '(box "mt par" 1700 1300)')).trim(), sc = (await cljs(page, '(box "score" 1700 1450)')).trim();
    // the right inlet first, and then the left (it is cold: mt par sends when its left inlet gets a tree)
    await cljs(page, `(connect ${t2} 0 ${mp} 1)`);
    await page.waitForTimeout(500);
    await cljs(page, `(connect ${t1} 0 ${mp} 0)`);
    await page.waitForTimeout(500);
    await cljs(page, `(connect ${mp} 0 ${sc} 0)`);
    const n = await until(page, `(count (:pieces (get @score-cache ${sc})))`, (x) => x === "6");
    check("a score after mt par shows the notes of both trees", n === "6", n);
    const boxes = await cljs(page, `(vec (sort (set (keep (comp :box :src) (:pieces (get @score-cache ${sc}))))))`);
    check("... each note knows the tree box it is written in", boxes === `[${t1} ${t2}]`, boxes);
    // the second tree's a4, selected in the score
    await cljs(page, `(let [pc (first (filter (fn [p] (= {:src [0 0 0] :sub [1] :box ${t2}} (select-keys (:src p) [:src :sub :box]))) (:pieces (get @score-cache ${sc}))))] (select-tree-note! ${sc} pc (:box (:src pc))))`);
    check("... selected there, it is that tree's note", (await cljs(page, "(:from (:tsel @ui))")) === t2);
    const lk = await until(page, `(count (linked-ids ${t2} (get @ct-pieces ${t2})))`, (x) => x === "1");
    const drawnLk = await page.waitForFunction((id) => document.querySelectorAll(`.ct-root[data-box="${id}"] .ct-head.ct-link`).length, t2.slice(1), { timeout: 5000 }).then((h) => h.jsonValue(), () => 0);
    check("... and its own tree's continuum marks it", lk === "1" && drawnLk === 1, lk + " " + drawnLk);
    check("... only there", (await page.evaluate((id) => document.querySelectorAll(`#scene .ct-root[data-box="${id}"] .ct-link`).length, t1.slice(1))) === 0);
    await cljs(page, '(tree-key! "ArrowUp" false)');
    check("... a camera only shows it: ↑ there changes neither tree", (await cljs(page, `[(vec (mt/pitches (tree-data ${t1}))) (vec (mt/pitches (tree-data ${t2})))]`)) === '[["c4" "d4" "e4" "f4"] ["g4" "a4"]]');
    // back: a note selected in the first tree is marked in the score
    await cljs(page, `(let [pc (first (filter (fn [p] (= [0 0 0] (:src (:src p)))) (sort-by :t (get @ct-pieces ${t1}))))] (select-tree-note! ${t1} pc ${t1}))`);
    const back = await until(page, `(count (linked-ids ${sc} (:pieces (get @score-cache ${sc}))))`, (x) => x === "1");
    const drawnBack = await page.waitForFunction((id) => document.querySelectorAll(`.score-slot[data-box="${id}"] .tlink`).length, sc.slice(1), { timeout: 5000 }).then((h) => h.jsonValue(), () => 0);
    check("a note selected in its tree is marked in the camera after mt par", back === "1" && drawnBack >= 1, back + " " + drawnBack);
    // voices barred apart (the first tree in 3/4: its left inlet sends): said on mt par, ⚠ and why, and the tree goes out all the same
    check("mt par of trees barred alike says nothing", (await cljs(page, `(get-in @eng/rt [:states (fid ${mp}) :warning])`)) === "nil");
    await cljs(page, `(tree! ${t1} [:piece [:voice [:measure {:meter [3 4]} "c4/1 d4 e4"]]])`);
    const apart = await until(page, `(get-in @eng/rt [:states (fid ${mp}) :warning])`, (g) => g !== "nil");
    check("... barred apart, it says where, with ⚠ on the box", /bar 1 lasts 3 beats in voice 0, 4 beats in voice 1/.test(apart) &&
          (await page.waitForFunction((id) => !!document.querySelector(`#scene .box.warns[data-box="${id}"]`), mp.slice(1), { timeout: 5000 }).then(() => true, () => false)), apart);
    await cljs(page, `(tree! ${t1} [:piece [:voice [:measure {:meter [4 4]} "c4/1 d4 e4 f4"]]])`);
    await until(page, `(count (:pieces (get @score-cache ${sc})))`, (x) => x === "6");
    // the right inlet is hot too: changing the second tree changes what comes out at once
    await cljs(page, `(tree! ${t2} [:piece [:voice [:measure {:meter [4 4]} "g4/2 a4/1 b4"]]])`);
    const seven = await until(page, `(count (:pieces (get @score-cache ${sc})))`, (x) => x === "7");
    check("mt par makes it again when the tree on its right inlet changes", seven === "7", seven);
    await cljs(page, `(tree! ${t2} [:piece [:voice [:measure {:meter [4 4]} "g4/2 a4"]]])`);
    await until(page, `(count (:pieces (get @score-cache ${sc})))`, (x) => x === "6");
    // what the camera shows, fixed as a tree of its own (#650: ✓ tree, (bake! :bN))
    await cljs(page, "(swap! ui assoc :tsel nil)");
    check("a camera showing a tree offers ✓ tree", !!(await chipCentre(page, sc.slice(1), "bake")));
    const ev0 = Number(await cljs(page, events));
    const bk = (await cljs(page, `(bake! ${sc})`)).trim();
    check("(bake! :bN) makes a tree box with what it shows, in one event",
          (await cljs(page, `[(box-class (get-in (current) [:boxes ${bk} :text])) (mt/summary (tree-data ${bk}))]`)) === '["tree" "6 notes · 2 voices · 4 beats"]' &&
          Number(await cljs(page, events)) === ev0 + 1, bk);
    await cljs(page, `(tree! ${t1} [:piece [:voice [:measure {:meter [4 4]} "c5/4"]]])`);
    check("... its own: changing a tree upstream does not change it", (await cljs(page, `(count (mt/notes (tree-data ${bk})))`)) === "6");
    check("... and a box with no tree coming out (a tree box keeps its own already) has nothing to keep", (await cljs(page, `(try (bake! ${t1}) (catch :default e (.-message e)))`)).includes("no tree coming out"));
    await cljs(page, `(delete ${t1} ${t2} ${mp} ${sc} ${bk})`);
  }

  // ── a tree's continuum (#650): every voice on the staves of its lens, and its notes edited with a score's keys ──
  const cb = (await cljs(page, '(box "tree" 2900 1800)')).trim();
  await cljs(page, `(code ${cb} "[:par [:voice {:name \\"s\\"} [:measure {:meter [4 4]} \\"g4/1 a4 b4 c5\\"]] [:voice {:name \\"b\\"} [:measure \\"c3/2 g2\\"]]]") (view ${cb} :continuum)`);
  const lanes = await until(page, `(count (array-seq (.querySelectorAll ($ "scene") (str "g.ct-root[data-box='" (name ${cb}) "'] g.ct-lane"))))`, (g) => g === "2");
  check("a continuum draws each voice on its own staff", lanes === "2", lanes);
  check("... and its box is as tall as its staves", Number(await cljs(page, `(second (box-dims ${cb} (get-in (current) [:boxes ${cb}])))`)) >= 160, await cljs(page, `(box-dims ${cb} (get-in (current) [:boxes ${cb}]))`));
  const head = await page.$(`#scene .ct-root[data-box="${cb.slice(1)}"] .ct-head[data-id="n1"]`);
  await cljs(page, "(swap! ui assoc :tsel nil)");
  if (head) await head.click({ force: true }).catch(() => {});
  const ts = await until(page, "(pr-str (:id (:tsel @ui)))", (g) => g.includes("n1"));
  check("a click on a note of the continuum selects it", ts.includes("n1") && (await cljs(page, "(:score (:tsel @ui))")) === cb, ts);
  await page.keyboard.press("ArrowUp");
  // (named as the key and the notes around it ask, #88: a♯4 or b♭4)
  const up = await until(page, `(pr-str (mt/pitches (tree-data ${cb})))`, (g) => /a#4|bb4/.test(g));
  check("... ↑ raises it, in the tree", /(a#4|bb4)/.test(up), up);
  // (the continuum drawn again, its notes where they are written now)
  await until(page, `(boolean (some (fn [pc] (= (:src pc) {:src [0 0 1]})) (get @ct-pieces ${cb})))`, (g) => g === "true");
  await page.keyboard.press("ArrowRight"); await page.keyboard.press("d");
  const d5 = await until(page, `(pr-str (mt/pitches (tree-data ${cb})))`, (g) => g.includes("d5"));
  check("... → the next one in time, a letter the nearest note of that name", d5.includes("d5") && !d5.includes("\"b4\""), d5);
  await page.keyboard.press("Escape");
  // writing new notes (#650): a click on the paper puts a cursor there, a letter writes a note, the others come later
  const cbox = await cljs(page, `(let [b (get-in (current) [:boxes ${cb}]) [x y] (box-pos ${cb} b) [w h] (box-dims ${cb} b)] [x y w h])`);
  const [bx, by, bw, bh] = JSON.parse(cbox.replace(/ /g, ","));
  const screenCTM = () => page.evaluate(() => { const s = document.getElementById("scene"); const m = s.getScreenCTM(); return [m.a, m.e, m.f]; });
  let sc = await screenCTM();
  // the first staff, a little after the start of its second beat, beside its note (x0 92, x1 w - 14; the first lane is the top half)
  const wx = bx + 92 + (bw - 14 - 92) * 0.25 + 20, wy = by + 20 + (bh - 20) * 0.25;
  // (on a grid of beats, as the key 1 sets it: the grid the zoom shows is checked further down)
  await cljs(page, "(swap! ui assoc :cgrid 1)");
  await page.mouse.click(sc[1] + wx * sc[0], sc[2] + wy * sc[0]);
  const cur = await until(page, "(pr-str (select-keys (:ccur @ui) [:box :staff]))", (g) => g.includes(cb));
  check("a click on the paper of a continuum puts a cursor there, on that staff", cur.includes(cb) && cur.includes(":staff 0"), cur);
  check("... drawn as a line", (await cljs(page, `(boolean (.querySelector ($ "scene") (str "g.ct-root[data-box='" (name ${cb}) "'] .ct-cursor")))`)) === "true");
  await page.keyboard.press("f");
  const wr = await until(page, `(mt/pitches (get-in (tree-data ${cb}) [1]))`, (g) => g.split(" ").length > 4);
  check("... a letter writes a note there, the ones after it later", /^\["g4" "f\d" "(a#4|bb4)" "d5" "c5"\]$/.test(wr), wr);
  // every voice barred alike, each measure whole: a score draws it as written
  const ctBars = `(mapv (fn [v] (mapv (fn [m] (mapv mt/tag (mt/kids m))) (filter #(= :measure (mt/tag %)) (mt/kids v)))) (filter #(= :voice (mt/tag %)) (mt/kids (tree-data ${cb}))))`;
  const ms = await cljs(page, ctBars);
  check("... its voice barred again, the last measure filled with a rest, and the other voice as long",
        ms === "[[[:note :note :note :note] [:note :rest]] [[:note :note] [:rest]]]", ms);
  await page.keyboard.press("-");
  const ms2 = await cljs(page, `(mapv mt/duration (filter #(= :measure (mt/tag %)) (mt/kids (get-in (tree-data ${cb}) [1]))))`);
  check("... − makes it shorter, as one event, the measures still whole", ms2 === "[4 4]", ms2);
  // with no grid chosen, the cursor moves on the finest level of the measure's grid the zoom shows (#650)
  await cljs(page, "(swap! ui assoc :cgrid nil)");
  await page.mouse.click(sc[1] + wx * sc[0], sc[2] + wy * sc[0]);
  const seen = await cljs(page, `(let [b (get-in (current) [:boxes ${cb}]) [w h] (box-dims ${cb} b) t (continuum-tree ${cb} b) bt (:beat (:ccur @ui))]
                                    [(:grid (:ccur @ui)) (ct/seen-step (ct/grid-levels t) bt (ct/beat-px t w (- h hdr) {:lens (:lens b) :view (get (:ctview @ui) ${cb})}))])`);
  const [sg, se] = seen.replace(/[\[\]]/g, "").split(" ").map(Number);
  check("with no grid chosen, the cursor moves on the finest level of the grid seen", sg > 0 && sg === se, seen);
  await cljs(page, "(swap! ui assoc :cgrid 1)");
  await page.mouse.click(sc[1] + wx * sc[0], sc[2] + wy * sc[0]);
  // the grid the cursor moves on: 2 its halves
  await page.keyboard.press("2");
  check("2: the cursor moves on half beats, its grid drawn", (await cljs(page, "(:grid (:ccur @ui))")) === "0.5" &&
        (await cljs(page, `(boolean (.querySelector ($ "scene") (str "g.ct-root[data-box='" (name ${cb}) "'] .ct-grid")))`)) === "true");
  await page.keyboard.press("1");
  await page.keyboard.press("Escape");
  // a cell of the grid divided (#650): 3 at the cursor, then letters fill a triplet in the tree
  {
    const tq = (await cljs(page, '(box "tree" 2900 2300)')).trim();
    await cljs(page, `(code ${tq} "[:voice [:measure {:meter [4 4]} \\"c4/1 r/3\\"]]")`);
    await until(page, `(count (get @ct-pieces ${tq}))`, (g) => Number(g) === 1, 15000);
    await cljs(page, `(swap! ui assoc :ccur {:box ${tq} :voice 0 :staff 0 :beat 1 :grid 1 :midi 64})`);
    const k3 = await cljs(page, '(cursor-key! "3" false)');
    check("3 divides the cell at the cursor in three: its grid a third, the cell drawn with its number",
      (await cljs(page, "(:grid (:ccur @ui))")) === String(1 / 3) &&
      (await until(page, `(boolean (.querySelector ($ "scene") (str "g.ct-root[data-box='" (name ${tq}) "'] .ct-cell")))`, (g) => g === "true")) === "true",
      k3 + " " + await cljs(page, "(pr-str (:ccur @ui))"));
    for (const l of ["e", "f", "g"]) await cljs(page, `(cursor-key! "${l}" false)`);
    const tpl = await until(page, `(pr-str (first (filter #(= :tuplet (mt/tag %)) (tree-seq mt/node? mt/kids (tree-data ${tq})))))`, (g) => (g.match(/:note/g) || []).length === 3);
    check("... the letters write a triplet into the tree, three notes in the time of two", /:ratio \[3 2\]/.test(tpl) && (tpl.match(/:note/g) || []).length === 3, tpl);
    check("... a valid tree, and past the cell the grid it was divided from again",
      (await cljs(page, `(empty? (mt/errors (tree-data ${tq})))`)) === "true" && (await cljs(page, "(:grid (:ccur @ui))")) === "1" && (await cljs(page, "(:cell (:ccur @ui))")) === "nil",
      await cljs(page, "(pr-str (:ccur @ui))"));
    // in the triplet written, a number divides the slot at the cursor: a tuplet in it, written when a note goes in
    await cljs(page, `(swap! ui assoc :ccur {:box ${tq} :voice 0 :staff 0 :beat 1 :grid (/ 1 3) :cell {:start 1 :len 1 :n 3 :g0 1} :midi 64})`);
    await cljs(page, '(cursor-key! "3" false)');
    const cell9 = await cljs(page, "(let [c (:cell (:ccur @ui))] [(:start c) (js/Math.round (* 9 (:len c))) (:n c)])");
    await cljs(page, '(cursor-key! "a" false)');
    const nest = await until(page, `(count (ct/written-tuplets (tree-data ${tq}) 0))`, (g) => Number(g) === 2);
    const valid = await cljs(page, `(empty? (mt/errors (tree-data ${tq})))`);
    const drawn = await until(page, `(.-length (.querySelectorAll ($ "scene") (str "g.ct-root[data-box='" (name ${tq}) "'] .ct-tuplet")))`, (g) => Number(g) === 2);
    check("... 3 in a slot of it: that slot the cell, a triplet in the triplet once a note goes in, a valid tree, both drawn",
      cell9 === "[1 3 3]" && nest === "2" && valid === "true" && drawn === "2",
      [cell9, nest, valid, drawn].join(" ") + " " + await cljs(page, `(pr-str (tree-data ${tq}))`));
    await cljs(page, `(swap! ui assoc :ccur nil) (delete ${tq})`);
  }
  // a proportional rhythm (:rtm), edited where it is written (#650): a letter on its rest, a number dividing a share
  {
    const tr = (await cljs(page, '(box "tree" 2900 2300)')).trim();
    await cljs(page, `(code ${tr} "[:voice [:measure {:meter [4 4]} [:rtm {:shares [1 1 -1 1] :pitches \\"c4\\"}]]]")`);
    await until(page, `(count (get @ct-pieces ${tr}))`, (g) => Number(g) === 3, 15000);
    await cljs(page, `(swap! ui assoc :ccur {:box ${tr} :voice 0 :staff 0 :beat 2 :grid 1 :midi 64})`);
    await cljs(page, '(cursor-key! "e" false)');
    const r1 = await until(page, `(pr-str (mt/attrs (mt/node-at (tree-data ${tr}) [0 0])))`, (g) => g.includes("e4"));
    check("a letter on a rest of an :rtm makes it a note, the :rtm written as it was", /:shares \[1 1 1 1\]/.test(r1) && /c4 c4 e4 c4/.test(r1), r1);
    await cljs(page, '(cursor-key! "ArrowUp" false)');
    const r1b = await until(page, `(pr-str (mt/attrs (mt/node-at (tree-data ${tr}) [0 0])))`, (g) => g.includes("f4"));
    check("... ↑ moves that note a semitone, the others as they were", /c4 c4 f4 c4/.test(r1b), r1b);
    await cljs(page, '(cursor-key! "+" false)');
    const r1c = await until(page, `(pr-str (mt/attrs (mt/node-at (tree-data ${tr}) [0 0])))`, (g) => g.includes("[1 1 2 1]"));
    check("... + makes its share twice as heavy, the measure as long", r1c.includes(":shares [1 1 2 1]") && (await cljs(page, `(mt/duration (tree-data ${tr}))`)) === "4", r1c);
    await cljs(page, '(cursor-key! "-" false)');
    await until(page, `(pr-str (mt/attrs (mt/node-at (tree-data ${tr}) [0 0])))`, (g) => g.includes("[1 1 1 1]"));
    await cljs(page, `(swap! ui assoc :ccur {:box ${tr} :voice 0 :staff 0 :beat 1 :grid 1 :midi 67})`);
    await cljs(page, '(cursor-key! "3" false)');
    await cljs(page, '(cursor-key! "g" false)');
    const r2 = await until(page, `(pr-str (mt/attrs (mt/node-at (tree-data ${tr}) [0 0])))`, (g) => g.includes("[1 [1 "));
    check("... 3 and a letter divide its share: [1 [1 -1 -1]], the new note in its first slot, a valid tree",
      /:shares \[1 \[1 \[1 -1 -1\]\] 1 1\]/.test(r2) && /c4 g4 f4 c4/.test(r2) && (await cljs(page, `(empty? (mt/errors (tree-data ${tr})))`)) === "true", r2);
    await cljs(page, `(swap! ui assoc :ccur nil) (delete ${tr})`);
  }
  // the meter from a bar on: a click on its number, a field, 3/4, Enter
  const bar2 = await page.$(`#scene g.ct-root[data-box="${cb.slice(1)}"] .ct-barno[data-bar="2"]`);
  if (bar2) await bar2.click({ force: true }).catch(() => {});
  const field = await until(page, `(boolean ($ "meter-edit"))`, (g) => g === "true");
  check("a click on a bar number of a continuum opens a field for its meter", field === "true");
  if (field === "true") { await page.keyboard.type("3/4"); await page.keyboard.press("Enter"); }
  const mt34 = await until(page, `(mapv (fn [v] (mapv (comp :meter mt/attrs) (filter #(= :measure (mt/tag %)) (mt/kids v)))) (filter #(= :voice (mt/tag %)) (mt/kids (tree-data ${cb}))))`, (g) => g.includes("[3 4]"));
  check("... 3/4 from the second bar on, in every voice, barred again, as many measures in each", mt34 === "[[[4 4] [3 4]] [nil [3 4]]]", mt34);
  check("Esc takes the cursor away", (await cljs(page, "(:ccur @ui)")) === "nil");
  // zoom and pan (#650): ⌘/Ctrl+wheel zooms the time around the pointer, a drag of the paper moves it, ⌘0 whole again;
  // yours alone, outside the work
  // (writing in the tree further down may have scrolled the canvas)
  sc = await screenCTM();
  const unzoomed = await cljs(page, `(get-in (current) [:boxes ${cb} :data])`);
  console.log("DBG", await cljs(page, `(pr-str [(get (:ctview @ui) ${cb}) (:ccur @ui) (keys (:boxes (current))) (get-in (current) [:boxes ${cb}])])`), JSON.stringify(sc), wx, wy);
  await page.mouse.move(sc[1] + wx * sc[0], sc[2] + wy * sc[0]);
  await page.keyboard.down("Control"); await page.mouse.wheel(0, -300); await page.keyboard.up("Control");
  const zv = await until(page, `(get (:ctview @ui) ${cb})`, (g) => g.startsWith("["));
  const [za, zb] = JSON.parse(zv.replace(/ /g, ",") || "[0,1]");
  check("⌘/Ctrl+wheel over a continuum zooms its time", zb - za < 0.9, zv);
  check("... drawn through its window", (await cljs(page, `(boolean (.querySelector ($ "scene") (str "g.ct-root[data-box='" (name ${cb}) "'] .ct-window")))`)) === "true");
  check("... and not written in the work", (await cljs(page, `(get-in (current) [:boxes ${cb} :data])`)) === unzoomed);
  await page.mouse.move(sc[1] + wx * sc[0], sc[2] + wy * sc[0]);
  await page.mouse.down(); await page.mouse.move(sc[1] + (wx - 60) * sc[0], sc[2] + wy * sc[0], { steps: 4 }); await page.mouse.up();
  const pv = await cljs(page, `(get (:ctview @ui) ${cb})`);
  const [pa] = JSON.parse(pv.replace(/ /g, ","));
  check("a drag of its paper moves it later in time, with no cursor", pa > za && (await cljs(page, "(:ccur @ui)")) === "nil", pv + " " + zv);
  await page.mouse.move(sc[1] + wx * sc[0], sc[2] + wy * sc[0]);
  await page.keyboard.down("Shift"); await page.mouse.wheel(0, 120); await page.keyboard.up("Shift");
  const sv = await until(page, `(get (:ctview @ui) ${cb})`, (g) => g !== pv);
  check("⇧+wheel moves it in time too", JSON.parse(sv.replace(/ /g, ","))[0] > pa, sv + " " + pv);
  await page.keyboard.press("Control+0");
  check("⌘0 / Ctrl+0 shows it whole again", (await cljs(page, `(get (:ctview @ui) ${cb})`)) === "nil");
  await cljs(page, `(delete ${cb})`);

  // a large tree zooms and pans as fast as the part of it in view: the tree is the same between drawings (what is
  // kept beside it is used again), and only the notes near the window are drawn
  const big = (await cljs(page, '(box "tree" 2900 1800)')).trim();
  await cljs(page, `(let [ns ["c4" "d4" "e4" "f4" "g4" "a4" "b4" "c5"]] (tree! ${big} (into [:voice {:tempo 90}] (for [m (range 40)] [:measure {:meter [4 4]} (str/join " " (for [i (range 4)] (str (nth ns (mod (+ i m) 8)) (when (zero? i) "/1"))))]))) (render-scene (current)) :ok)`);
  const bigHeads = () => page.evaluate((id) => document.querySelectorAll(`#scene g.ct-root[data-box="${id}"] ellipse.ct-head`).length, big.slice(1));
  const whole = await bigHeads();
  check("a tree in a continuum is the same tree from one drawing to the next",
        (await cljs(page, `(let [b (get-in (current) [:boxes ${big}])] (identical? (continuum-tree ${big} b) (continuum-tree ${big} b)))`)) === "true");
  await cljs(page, `(do (swap! ui assoc-in [:ctview ${big}] [0.45 0.55]) (render-scene (current)))`);
  const near = await bigHeads();
  check("... zoomed in, only the notes near the window are drawn", whole === 160 && near > 0 && near < 40, `${whole} → ${near}`);
  await cljs(page, `(do (swap! ui assoc-in [:ctview ${big}] (ct/pan-view [0.45 0.55] 2)) (render-scene (current)))`);
  check("... and panned, the ones it reaches", (await bigHeads()) > 0 && (await bigHeads()) < 40, String(await bigHeads()));
  await cljs(page, `(swap! ui update :ctview dissoc ${big}) (delete ${big})`);
}
