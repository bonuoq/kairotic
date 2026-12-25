// SPDX-License-Identifier: MPL-2.0
// @kairotic/cac · cac: operations on a tree that follow rules (discussion #323) — cac partimento, cac judge — and the
// analysis layer a tree box's code window shows or hides. In the app loaded by tests/browser.mjs with a local work
// open. check(label, ok, detail).
import { cljs } from "./gestures.mjs";

const until = async (page, src, ok, ms = 30000) => {
  const t0 = Date.now(); let got;
  while (Date.now() - t0 < ms) { got = await cljs(page, src); if (ok(got)) return got; await page.waitForTimeout(100); }
  return got;
};

// the Rule of the Octave up in C, in half notes, its chords as figures (Study 62's "RO up")
const RO = `[:voice {:key "C major"} ${["c3 5/3", "d3 6/4/3", "e3 6/3", "f3 6/5", "g3 5/3", "a3 6/3", "b3 6/5", "c4 5/3"]
  .map((x) => { const [p, f] = x.split(" "); return `[:note {:pitch "${p}" :dur 2 :fig "${f}"}]`; }).join(" ")}]`;
// the book's realization (ex. 6.37a), four voices, the lowest the bass
const voice = (name, ps) => `[:voice {:name "${name}"} ${ps.split(" ").map((p) => `[:note {:pitch "${p}" :dur 2}]`).join(" ")}]`;
const BOOK = `[:piece ${voice("s", "g5 g5 g5 a5 g5 f5 f5 e5")} ${voice("a", "e5 f5 e5 d5 d5 c5 d5 c5")} ${voice("t", "c5 b4 c5 c5 b4 a4 g4 g4")} ${voice("b", "c3 d3 e3 f3 g3 a3 b3 c4")}]`;
// the Galant cadence's wrong one (ex. 6.13c): the inner voices inverted, parallel 5ths
const WRONG = `[:piece ${voice("s", "e5 f5 e5 d5 e5")} ${voice("a", "g4 a4 g4 g4 g4")} ${voice("t", "c4 d4 c4 b3 c4")} ${voice("b", "c3 f3 g3 g2 c3")}]`;

export async function cac(page, check) {
  if ((await cljs(page, "(:mode @hist)")) !== ":local") { check("a local work is open for the cac tests", false); return; }
  const tb = (await cljs(page, '(box "tree" 9400 100)')).trim();
  await cljs(page, `(tree! ${tb} ${RO})`);
  const cb = (await cljs(page, '(box "cac partimento" 9400 300)')).trim();
  const out = (await cljs(page, '(box "tree" 9400 400)')).trim();
  const io = await until(page, `(when (comp/lookup "cac") (io (get-in (current) [:boxes ${cb}])))`, (x) => x === "[1 2]");
  check("cac brings @kairotic/cac: a tree in; a tree and what was counted out", io === "[1 2]", io);
  await cljs(page, `(connect ${tb} 0 ${cb} 0) (connect ${cb} 0 ${out} 0) (send! ${tb} :bang)`);
  const n = await until(page, `(count (filter #(= :voice (first %)) (rest (tree-data ${out}))))`, (x) => x === "4");
  check("cac partimento: the RO's bass in, four voices out (soprano, alto, tenor, the bass)", n === "4",
        await cljs(page, `[(second (last-shown ${cb})) (get-in @eng/rt [:states ${cb} :count])]`));
  const cnt = await cljs(page, `(get-in @eng/rt [:states ${cb} :count])`);
  check("... the realizations counted exactly: 3,610, as Study 62 counts them", cnt === '"3610"', cnt);
  const figs = await cljs(page, `(vec (keep #(when (vector? %) (:fig (second %))) (last (tree-data ${out}))))`);
  check("... the bass written again with the chords made over it (the analysis layer)", figs === '["5/3" "6/4/3" "6/3" "6/5/3" "5/3" "6/3" "6/5/3" "5/3"]', figs);
  // the score: the voices in the tree's order, soprano, alto, tenor (treble clef an octave down), bass
  const defs = await cljs(page, `(vec (map (fn [x] [(second (re-find #"label=\\"([^\\"]*)\\"" x)) (str/includes? x "clef.dis")]) (re-seq #"<staffDef[^>]*>" (mei ${out}))))`);
  check("... written in open score, in order: soprano, alto, tenor (its treble clef an octave down), bass",
        defs === '[["soprano" false] ["alto" false] ["tenor" true] ["bass" false]]', defs);
  const fb = await cljs(page, `(let [m (mei ${out})] [(count (re-seq #"<fb>" m)) (boolean (re-find #"<f>6</f><f>4</f><f>3</f>" m))])`);
  check("... the figures under the bass in the score (figured bass, <harm><fb>): one a chord, the 6/4/3 on ②", fb === "[8 true]", fb);
  // the layers are each box's own (show-layers): a score of the tree (a camera, #650) hides them by default and shows
  // them with (show-layers :bN :analysis); the tree box has the analysis chip, for its code window; another tree box
  // keeps its own (the lyrics, shown by default, its only one)
  const os = (await cljs(page, '(box "score" 10300 400)')).trim();
  await cljs(page, `(connect ${out} 0 ${os} 0)`);
  const harms = `(some-> (get @score-cache ${os}) :node (.querySelectorAll "g.harm") .-length)`;
  const off = await until(page, harms, (x) => x === "0", 10000);
  const chip = await cljs(page, `(boolean (some (fn [[k]] (= k :analysis)) (header-chips ${out} (get-in (current) [:boxes ${out}]))))`);
  await cljs(page, `(show-layers ${os} :analysis)`);
  const on = await until(page, harms, (x) => x === "8", 10000);
  const other = await cljs(page, `(shown-layers (get-in (current) [:boxes ${tb}]))`);
  const kept = await cljs(page, `(str/includes? (patch->code (current)) "(show-layers ${os} :analysis)")`);
  await cljs(page, `(show-layers ${os})`);
  const off2 = await until(page, harms, (x) => x === "0", 10000);
  check("the layers are the box's: a score of the tree hides the figures by default, shows them with (show-layers … :analysis), hides them again",
        off === "0" && on === "8" && off2 === "0", `${off} ${on} ${off2}`);
  check("... the tree box with an analysis has an analysis chip in its header; another tree box keeps its own layers; the work's code keeps it",
        chip === "true" && other === "#{:lyrics}" && kept === "true", `${chip} ${other} ${kept}`);
  // and back: a MEI's figured bass read into the tree's analysis layer (:fig) — by @startid (kairotic's) and by @tstamp
  // (the studies' exports, elsewhere's)
  const back = await cljs(page, `(vec (keep (fn [n] (when (and (vector? n) (= :note (first n))) (:fig (second n)))) (tree-seq vector? seq (mei/<-mei (str/replace (mei ${out}) #"<extMeta[\\s\\S]*?</extMeta>" "")))))`);
  check("a MEI imported: its figured bass back on its notes as :fig (by startid)", back === figs, back);
  const ts = await cljs(page, `(vec (keep (fn [n] (when (and (vector? n) (= :note (first n))) [(:pitch (second n)) (:fig (second n))])) (tree-seq vector? seq (mei/<-mei "<mei xmlns='http://www.music-encoding.org/ns/mei' meiversion='5.0'><music><body><mdiv><score><scoreDef meter.count='4' meter.unit='4'><staffGrp><staffDef n='1' lines='5' clef.shape='F' clef.line='4'/></staffGrp></scoreDef><section><measure n='1'><staff n='1'><layer n='1'><note xml:id='a' pname='c' oct='3' dur='2'/><note xml:id='b' pname='f' oct='3' dur='2'/></layer></staff><harm staff='1' tstamp='3'><fb><f>6</f><f>5</f></fb></harm></measure></section></score></mdiv></body></music></mei>"))))`);
  check("... and by tstamp: the 6/5 on the note at beat 3", ts === '[["c3" nil] ["f3" "6/5"]]', ts);
  await cljs(page, `(send! ${cb} [:staves 2])`);
  const two = await until(page, `(vec (map second (re-seq #"<staffDef[^>]*label=\\"([^\\"]*)\\"" (mei ${out}))))`, (x) => x === '["S A" "T B"]', 30000);
  const how = await cljs(page, `[(lens ${out}) (boolean (some (fn [v] (or (:staff (second v)) (:clef (second v)))) (filter (fn [x] (and (vector? x) (= :voice (first x)))) (tree-seq vector? seq (tree-data ${out})))))]`);
  check("[:staves 2]: short score, soprano and alto on one staff, tenor and bass on another — the tree box's lens, the tree only music",
        two === '["S A" "T B"]' && how === "[[:closed {}] false]", two + " " + how);
  await cljs(page, `(send! ${cb} [:staves 4])`);
  await until(page, `(count (re-seq #"<staffDef" (mei ${out})))`, (x) => x === "4", 30000);
  // a lens (#380): the same tree in closed score on this box's continuum, the tree itself unchanged; the work keeps it
  const staves = `(count (array-seq (.querySelectorAll ($ "scene") (str "g.ct-root[data-box='" (name ${out}) "'] g.ct-lane"))))`;
  const four = await until(page, staves, (x) => Number(x) >= 4, 10000);
  await cljs(page, `(def lens-tree0 (tree-data ${out}))`);
  await cljs(page, `(lens ${out} :closed)`);
  const closed = await until(page, staves, (x) => Number(x) > 0 && Number(x) < Number(four), 10000);
  const keptLens = await cljs(page, `[(lens ${out}) (str/includes? (patch->code (current)) "(lens ${out} :closed)") (= lens-tree0 (tree-data ${out}))]`);
  const meiClosed = await cljs(page, `[(vec (map second (re-seq #"<staffDef[^>]*label=\\"([^\\"]*)\\"" (mei ${out})))) (do (def lens-back (mei/<-mei (mei ${out}))) true)]`);
  await cljs(page, `(lens ${out} :grand)`);
  const grand = await cljs(page, `(let [m (mei ${out})] [(boolean (re-find #"symbol=\\"brace\\"" m)) (count (re-seq #"<staffDef " m))])`);
  check("(lens … :grand): a keyboard's grand staff in its MEI, two staves in a brace", grand === "[true 2]", grand);
  await cljs(page, `(lens ${out} nil)`);
  const back4 = await until(page, staves, (x) => x === four, 10000);
  const same = await cljs(page, `(= lens-back (mei/<-mei (mei ${out})))`);
  check("... its MEI written through the lens (two staves, SA and TB), the tree read back from it the same as without a lens",
        meiClosed === '[["S A" "T B"] true]' && same === "true", meiClosed + " " + same);
  // a lens fixed as an edition, on a tree box of its own (its notes get :ids first)
  const fx = (await cljs(page, `(box "tree" 9200 700)`)).trim();
  await cljs(page, `(tree! ${fx} [:par [:voice {:name "right"} [:measure {:meter [2 4]} "e5/0.5 a3 f3 c5"]] [:voice {:name "left"} [:measure {:meter [2 4]} "c3/1 e3"]]])`);
  const fixed = await cljs(page, `(do (lens ${fx} :grand) (fix-lens! ${fx}) [(lens-status ${fx}) (count (get-in (lens ${fx}) [1 :at])) (str/includes? (patch->code (current)) ":fixed {:step")])`);
  check("fix-lens!: the grand staff fixed as an edition (every note's staff by :id, the step), kept in the work",
        /^\["grand · fixed at step \d+" 6 true\]$/.test(fixed), fixed);
  await cljs(page, `(delete ${fx})`);
  check("(lens … :closed): its continuum in closed score (fewer staves), the tree unchanged, the work's code keeps it; nil the open score again",
        Number(closed) < Number(four) && keptLens === "[[:closed {}] true true]" && back4 === four, `${four} ${closed} ${keptLens} ${back4}`);
  const hidden = await cljs(page, `(str/includes? (editor-source (get-in (current) [:boxes ${out}])) ":fig")`);
  check("... its code window hides the analysis (the box does not show it)", hidden === "false", hidden);
  await cljs(page, `(show-layers ${out} :analysis)`);
  const shown = await cljs(page, `(str/includes? (editor-source (get-in (current) [:boxes ${out}])) ":fig")`);
  await cljs(page, `(show-layers ${out})`);
  check("... and shows it when the box shows its analysis", shown === "true", shown);
  // the written tree edited: its analysis kept
  const before = await cljs(page, `(get-in (tree-data ${out}) [1])`);
  await cljs(page, `(code ${out} (editor-source (get-in (current) [:boxes ${out}])))`);
  check("the written tree applied again: the analysis kept on its notes", (await cljs(page, `(vec (keep #(when (vector? %) (:fig (second %))) (last (tree-data ${out}))))`)) === figs);
  // another realization, any valid one, three voices
  const first = await cljs(page, `(pr-str (nth (tree-data ${out}) 2))`);
  await cljs(page, `(send! ${cb} :any)`);
  const second = await until(page, `(pr-str (nth (tree-data ${out}) 2))`, (x) => x !== first, 10000);
  check(":any: another realization, any valid one", second !== first);
  await cljs(page, `(send! ${cb} [:voices 3])`);
  const n3 = await until(page, `(count (filter #(= :voice (first %)) (rest (tree-data ${out}))))`, (x) => x === "3");
  check("[:voices 3]: three parts", n3 === "3");
  // styles: by name (the parts it writes), and one in EDN that extends another
  await cljs(page, `(send! ${cb} [:voices nil])`);
  await cljs(page, `(send! ${cb} [:style :partimento-2])`);
  const s3 = await until(page, `[(count (filter #(= :voice (first %)) (rest (tree-data ${out})))) (:main (second (last-shown ${cb})))]`, (x) => /^\[3 /.test(x) && /partimento-2/.test(x));
  check("[:style :partimento-2]: its rules, and the three parts it writes", /^\[3 /.test(s3) && /partimento-2/.test(s3), s3);
  await cljs(page, `(send! ${cb} [:style {:style :free-sevenths :extends [:chorale-4 "1.0.0"] :between [[:seventh {:free true}]]}])`);
  const s4 = await until(page, `[(count (filter #(= :voice (first %)) (rest (tree-data ${out})))) (get-in @eng/rt [:states ${cb} :count]) (:main (second (last-shown ${cb})))]`, (x) => /^\[4 /.test(x) && /free-sevenths/.test(x));
  check("[:style {…}]: a style in EDN extending chorale-4, the dominant's 7th free — the RO up, 8,557 realizations", /^\[4 "8557"/.test(s4), s4);
  const badStyle = await (async () => { await cljs(page, `(send! ${cb} [:style {:extends :chorale-4 :between [[:sevenths]]}])`);
    return until(page, `(:sub (second (last-shown ${cb})))`, (x) => /no rule sevenths/.test(x), 10000); })();
  check("... a rule the catalogue does not have: the box says which", /no rule sevenths/.test(badStyle), badStyle);
  await cljs(page, `(send! ${cb} [:style nil])`);
  await cljs(page, `(send! ${cb} [:voices 3])`);
  // cac judge
  const jb = (await cljs(page, '(box "cac judge" 9600 300)')).trim();
  await cljs(page, `(send! ${jb} ${BOOK})`);
  const ok = await until(page, `(:sub (second (last-shown ${jb})))`, (x) => /✓|✗/.test(x));
  check("cac judge: the book's RO in four parts is by the rules", /✓/.test(ok), ok);
  await cljs(page, `(send! ${jb} ${WRONG})`);
  const bad = await until(page, `(:sub (second (last-shown ${jb})))`, (x) => /parallel/.test(x));
  check("... the book's wrong Galant cadence: its parallel 5ths between the alto and the tenor", /parallel 5ths between the alto and the tenor/.test(bad), bad);
  // cac judge with canon-2: two voices judged by the canon's rules, the notes that break one marked (:why); entering
  // together, free counterpoint
  const FIRST = `[:piece ${voice("up", "c4 d4 e4 f4 e4 d4 c4")} ${voice("lo", "c3 g3 a3 d3 c3 b2 c3")}]`;
  const kb = (await cljs(page, '(box "cac judge" 9600 500)')).trim();
  const ko = (await cljs(page, '(box "tree" 9600 600)')).trim();
  await until(page, `(io (get-in (current) [:boxes ${kb}]))`, (x) => x === "[1 2]");
  await cljs(page, `(connect ${kb} 0 ${ko} 0) (send! ${kb} [:style :canon-2]) (send! ${kb} ${FIRST})`);
  const kj = await until(page, `(:sub (second (last-shown ${kb})))`, (x) => /✓|✗/.test(x), 20000);
  const marked = await until(page, `(vec (keep (fn [n] (:why (second n))) (drop 2 (nth (tree-data ${ko}) 3))))`, (x) => /parallel 5ths/.test(x), 20000);
  check("cac judge [:style :canon-2]: a first species written badly — its parallel 5ths and the lower voice's leaps, :why on the notes", /✗/.test(kj) && /parallel 5ths/.test(marked) && /leap/.test(marked), `${kj} ${marked}`);
  // ... another style's two voices: judged over their bass, as before
  await cljs(page, `(send! ${kb} [:style :partimento-1])`);
  const kp = await until(page, `(let [s (second (last-shown ${kb}))] [(:main s) (:sub s)])`, (x) => /^\["cac judge" "[✓✗]/.test(x), 20000);
  check("... with partimento-1 the same two voices are judged over their bass", /^\["cac judge" "[✓✗]/.test(kp), kp);
  await cljs(page, `(delete ${tb}) (delete ${cb}) (delete ${out}) (delete ${os}) (delete ${jb}) (delete ${kb}) (delete ${ko})`);

  // the lyrics layer (#192): a tree that sings a text — its syllables drawn under its notes by Verovio, shown by default,
  // hidden and shown again by each box (the lyrics chip, show-layers): in a score of it, and in its code window
  const LY = `[:voice {:name "s"} [:measure {:meter [3 4]} [:note {:pitch "e4" :dur 1 :syl "Ἄν" :wordpos :i}] [:note {:pitch "f4" :dur 1}] [:note {:pitch "g4" :dur 1 :syl "δρα" :wordpos :t}]] [:measure {:meter [3 4]} [:note {:pitch "a4" :dur 3 :syl "μοι"}]]]`;
  const lb = (await cljs(page, '(box "tree" 9400 700)')).trim();
  await cljs(page, `(tree! ${lb} ${LY})`);
  const ls = (await cljs(page, '(box "score" 10300 700)')).trim();
  await cljs(page, `(connect ${lb} 0 ${ls} 0)`);
  const syls = `(some-> (get @score-cache ${ls}) :node (.querySelectorAll "g.syl") .-length)`;
  const lyOn = await until(page, syls, (x) => x === "3", 10000);
  const lyMei = await cljs(page, `(let [m (mei ${lb})] [(boolean (re-find #"<verse n=\\"1\\"><syl wordpos=\\"i\\" con=\\"d\\">Ἄν</syl></verse>" m)) (count (re-seq #"<verse " m))])`);
  const lyChip = await cljs(page, `(boolean (some (fn [[k _ _ on]] (and (= k :lyrics) on)) (header-chips ${ls} (get-in (current) [:boxes ${ls}]))))`);
  await cljs(page, `(show-layers ${ls}) (show-layers ${lb})`);
  const lyOff = await until(page, syls, (x) => x === "0", 10000);
  const lyCode = await cljs(page, `(str/includes? (editor-source (get-in (current) [:boxes ${lb}])) ":syl")`);
  await cljs(page, `(show-layers ${ls} :lyrics)`);
  const lyBack = await until(page, syls, (x) => x === "3", 10000);
  check("the lyrics layer: a tree's syllables under its notes (Verovio's <syl>), written as <verse><syl> with the hyphen derived; shown by default, with a chip",
        lyOn === "3" && lyMei === "[true 3]" && lyChip === "true",
        `${lyOn} ${lyMei} ${lyChip}` + (lyOn === "3" ? "" : " · " + await cljs(page, `(pr-str [${ls} (display-of (get-in (current) [:boxes ${ls}])) (some-> (get @score-cache ${ls}) (dissoc :node :pieces :anchors :key)) @vrv-status (some-> (tree-data ${lb}) mt/summary) (some? (get-in (preview) [:boxes ${lb}]))])`)));
  check("... hidden by each box (show-layers, its own): in the score and in the tree's code window; shown again",
        lyOff === "0" && lyCode === "false" && lyBack === "3", `${lyOff} ${lyCode} ${lyBack}`);
  await cljs(page, `(delete ${lb} ${ls})`);

  // cac imitation: a melody in, the comes found against it (canon.mjs, imitation-2): Frère Jacques, a canon at the
  // octave below two bars later — exactly one, the round itself; two units later, none
  const JQ = `[:voice {:key "C major"} ${"c4 d4 e4 c4 c4 d4 e4 c4 e4 f4 g4 g4 e4 f4 g4 g4".split(" ").map((p) => `[:note {:pitch "${p}" :dur 1}]`).join(" ")}]`;
  const it = (await cljs(page, '(box "tree" 9800 100)')).trim();
  await cljs(page, `(tree! ${it} ${JQ})`);
  const ib = (await cljs(page, '(box "cac imitation" 9800 300)')).trim();
  const io2 = (await cljs(page, '(box "tree" 9800 400)')).trim();
  await until(page, `(io (get-in (current) [:boxes ${ib}]))`, (x) => x === "[1 2]");
  await cljs(page, `(connect ${it} 0 ${ib} 0) (connect ${ib} 0 ${io2} 0) (send! ${it} :bang)`);
  const none = await until(page, `(:sub (second (last-shown ${ib})))`, (x) => /✗|comes/.test(x), 20000);
  check("cac imitation: Frère Jacques, a canon two units later — none (the box says so)", /✗ no comes/.test(none), none);
  await cljs(page, `(send! ${ib} [:d 8])`);
  const one = await until(page, `[(get-in @eng/rt [:states ${ib} :count]) (count (filter #(= :voice (first %)) (rest (tree-data ${io2}))))]`, (x) => x === '["1" 2]', 20000);
  const comes = await cljs(page, `(vec (map (fn [n] (if (= :rest (first n)) [:rest (:dur (second n))] (:pitch (second n)))) (drop 2 (nth (tree-data ${io2}) 3))))`);
  check("... two bars later, at the octave below: exactly one comes, the round itself, struck as the dux strikes it", one === '["1" 2]' && comes === '[[:rest 8] "c3" "d3" "e3" "c3" "c3" "d3" "e3" "c3"]', `${one} ${comes}`);
  // a dux with rests (C D E – … E F G –): read from the gaps between its notes; the canon's comes rests where it rested
  const JQR = `[:voice {:key "C major"} ${"c4 d4 e4 - c4 d4 e4 c4 e4 f4 g4 - e4 f4 g4 g4".split(" ").map((p) => (p === "-" ? "[:rest {:dur 1}]" : `[:note {:pitch "${p}" :dur 1}]`)).join(" ")}]`;
  await cljs(page, `(tree! ${it} ${JQR}) (send! ${it} :bang)`);
  const rested = await until(page, `(vec (map (fn [n] (if (= :rest (first n)) [:rest (:dur (second n))] (:pitch (second n)))) (drop 2 (nth (tree-data ${io2}) 3))))`,
    (x) => x === '[[:rest 8] "c3" "d3" "e3" [:rest 1] "c3" "d3" "e3" "c3"]', 20000);
  const duxRests = await cljs(page, `(count (filter #(= :rest (first %)) (drop 2 (nth (tree-data ${io2}) 2))))`);
  check("... a dux with rests: the comes rests where the dux rested, and the dux keeps its rests", rested === '[[:rest 8] "c3" "d3" "e3" [:rest 1] "c3" "d3" "e3" "c3"]' && duxRests === "2", `${rested} ${duxRests}`);
  await cljs(page, `(delete ${it}) (delete ${ib}) (delete ${io2})`);

  // a bass with rests (discussion #323): where it rests — an upbeat's silence, a rest in the middle, one at the end —
  // every voice rests, for as long; and the realization, sent to cac judge, is by the rules
  const RESTS = `[:voice {:key "C major"} [:rest {:dur 1}] ${["c3 1", "d3 1 6/4/3", "e3 1 6/3", "- 2", "e3 1 6/3", "f3 1.5 6/5", "- 0.5", "g3 1", "c3 1", "- 1"]
    .map((x) => { const [p, d, f] = x.split(" "); return p === "-" ? `[:rest {:dur ${d}}]` : `[:note {:pitch "${p}" :dur ${d}${f ? ` :fig "${f}"` : ""}}]`; }).join(" ")}]`;
  const rt = (await cljs(page, '(box "tree" 9400 600)')).trim();
  await cljs(page, `(tree! ${rt} ${RESTS})`);
  const rc = (await cljs(page, '(box "cac partimento" 9400 700)')).trim();
  const ro = (await cljs(page, '(box "tree" 9400 800)')).trim();
  const rj = (await cljs(page, '(box "cac judge" 9600 800)')).trim();
  await until(page, `(io (get-in (current) [:boxes ${rc}]))`, (x) => x === "[1 2]");
  await cljs(page, `(connect ${rt} 0 ${rc} 0) (connect ${rc} 0 ${ro} 0) (connect ${rc} 0 ${rj} 0) (send! ${rt} :bang)`);
  // each voice's rests, as [when, how long], and how long the voice lasts
  const restsOf = `(vec (for [v (filter #(= :voice (first %)) (rest (tree-data ${ro})))]
    (let [ns (drop 2 v) ts (reductions + 0 (map (comp :dur second) ns))]
      [(vec (keep (fn [[t n]] (when (= :rest (first n)) [t (:dur (second n))])) (map vector ts ns))) (last ts)])))`;
  const each = "[[[0 1] [4 2] [8.5 0.5] [11 1]] 12]";
  const silent = await until(page, restsOf, (x) => x === `[${Array(4).fill(each).join(" ")}]`, 20000);
  check("cac partimento, a bass with rests: every voice rests where the bass does — at the start, in the middle, at the end", silent === `[${Array(4).fill(each).join(" ")}]`, silent);
  const judged = await until(page, `(:sub (second (last-shown ${rj})))`, (x) => /✓|✗/.test(x), 20000);
  check("... and cac judge finds it by the rules (its 6/5 written in full, 6/5/3), each voice read where the bass sounds", /✓/.test(judged), judged);
  await cljs(page, `(delete ${rt}) (delete ${rc}) (delete ${ro}) (delete ${rj})`);

  // a long bass (16 bars of half notes in A major): the box answers in a few seconds — counted within its limit, or,
  // too long to count, realized by search (tests/rules.mjs times both) — and the page goes on
  const LONG = `[:voice {:key "A major"} ${"a2 b2 c#3 d3 e3 f#3 g#3 a3 a3 e3 f#3 c#3 d3 a2 d3 e3 d3 c#3 b2 a2 f#3 d3 e3 e3 a2 d3 e3 e3 f#3 d3 e3 a2"
    .split(" ").map((p) => `[:note {:pitch "${p}" :dur 2}]`).join(" ")}]`;
  const lt = (await cljs(page, '(box "tree" 9400 600)')).trim();
  await cljs(page, `(tree! ${lt} ${LONG})`);
  const lc = (await cljs(page, '(box "cac partimento" 9400 700)')).trim();
  await until(page, `(io (get-in (current) [:boxes ${lc}]))`, (x) => x === "[1 2]");
  const t0 = Date.now();
  await cljs(page, `(connect ${lt} 0 ${lc} 0) (send! ${lt} :bang)`);
  const sub = await until(page, `(:sub (second (last-shown ${lc})))`, (x) => /realizations|too many|✗/.test(x), 20000);
  check("a long bass: the box answers in a few seconds, and the page with it", /realizations|too many|✗/.test(sub) && Date.now() - t0 < 15000, `${sub} · ${Date.now() - t0} ms`);
  await cljs(page, `(delete ${lt}) (delete ${lc})`);
}
