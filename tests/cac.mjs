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
  // ... a voice that rests where the bass sounds: the others are judged, and it says who is silent; the parallels stay found
  {
    const voice = (s) => `[:voice ${s.split(" ").map((p) => (p === "-" ? "[:rest {:dur 1}]" : `[:note {:pitch "${p}" :dur 1}]`)).join(" ")}]`;
    const said = async (vs, re) => { await cljs(page, `(send! ${jb} [:piece {:key "C major"} ${vs.map(voice).join(" ")}])`);
      return until(page, `(:sub (second (last-shown ${jb})))`, (x) => re.test(x), 6000); };
    const a = await said(["e4 f4 d4 e4", "c4 - b3 c4", "g3 a3 g3 g3", "c3 f2 g2 c3"], /alto silent in 1/);
    check("cac judge: where a voice rests, the others are judged, and it says so", /alto silent in 1/.test(a) && !/out of the key/.test(a), a);
    const b = await said(["g4 f4 g4 g4", "e4 - e4 e4", "c4 d4 c4 c4", "c3 d3 e3 c3"], /parallel octaves/);
    check("... and finds the tenor's octaves with the bass while the alto rests", /unit 2: .*parallel octaves.*alto silent in 1/.test(b), b);
  }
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
  const kp = await until(page, `(let [s (second (last-shown ${kb}))] [(:main s) (:sub s)])`, (x) => /^\["cac judge · partimento-1" "[✓✗]/.test(x), 20000);
  check("... with partimento-1 the same two voices are judged over their bass", /^\["cac judge · partimento-1" "[✓✗]/.test(kp), kp);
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
  // the style it was written in, at the tree's root: cac judge, given none, reads it by that one
  const byStyle = async (ask, want) => {
    await cljs(page, `(send! ${rc} [:style ${ask}])`);
    return until(page, `[(:style (second (or (get-in (preview) [:boxes ${ro} :data :tree]) (tree-data ${ro})))) (:main (second (last-shown ${rj}))) (:sub (second (last-shown ${rj})))]`, (x) => want.test(x), 20000);
  };
  const usual = await cljs(page, `(:main (second (last-shown ${rj})))`);
  check("... the usual style said too, and judged by it", usual === '"cac judge · chorale-4"', usual);
  const s4b = await byStyle(":bach-4", /^\["bach-4" "cac judge · bach-4" "[✓✗]/);
  check("cac partimento [:style :bach-4]: the tree says so, and cac judge judges it by bach-4", /^\["bach-4" "cac judge · bach-4" "✓/.test(s4b), s4b);
  const s3b = await byStyle(":partimento-2", /^\["partimento-2" "cac judge · partimento-2" "[✓✗]/);
  check("... in three parts, by partimento-2", /^\["partimento-2" "cac judge · partimento-2" "✓/.test(s3b), s3b);
  const sOwn = await byStyle('{:style :mine-p :extends [:chorale-4 "1.0.0"] :between [[:seventh {:free true}]]}', /mine-p.*"cac judge · mine-p" "[✓✗]/);
  check("... a style written in EDN goes whole, and judges it", /^\[\{:style :mine-p.*:free true.*"cac judge · mine-p" "✓/.test(sOwn), sOwn);
  await cljs(page, `(delete ${rt}) (delete ${rc}) (delete ${ro}) (delete ${rj})`);

  // a continuo: offered by cac inner where no alto and tenor fit, written by cac partimento, read by cac judge
  {
  const cv = (name, ps, figs) => `[:voice {:name "${name}"} ${ps.split(" ").map((p, i) => `[:note {:pitch "${p}" :dur 1${figs ? ` :fig "${figs.split(" ")[i]}"` : ""}}]`).join(" ")}]`;
  const FIGS = "5/3 6/3 6/3 6/3 5/3 6/5 5/3 5/3", ah = (a, b) => `[:piece {:key "C major"} ${cv(a, "c5 c5 g5 g5 a5 a5 g5 g5")} ${cv(b, "a3 a3 g3 e3 d3 f3 g3 g3", FIGS)}]`;
  const mk = async (t, y) => (await cljs(page, `(box "${t}" 9400 ${y})`)).trim();
  const ca = await mk("tree", 1700), ci = await mk("cac inner", 1900), ct = await mk("tree", 2200), cj = await mk("cac judge", 2600);
  await until(page, `(io (get-in (current) [:boxes ${cj}]))`, (x) => x === "[1 2]");
  await cljs(page, `(tree! ${ca} ${ah("tune", "low")}) (connect ${ca} 0 ${ci} 0) (connect ${ci} 0 ${ct} 0) (connect ${ci} 0 ${cj} 0) (send! ${ca} :bang)`);
  const offered = await until(page, `(let [s (second (last-shown ${ci}))] [(count (:rows s)) (:label (first (:rows s))) (:chosen s) (some? (re-find #"note 6 .f3, 6/5" (str (:sub s))))])`, (x) => /^\[1/.test(x), 20000);
  check("cac inner, no alto and tenor: where and why, and a continuo in a row", offered === '[1 "continuo · right hand, 2 voices" nil true]', offered);
  const treeOf = (id) => `(or (get-in (preview) [:boxes ${id} :data :tree]) (tree-data ${id}))`;
  await cljs(page, `(send! ${ci} :bang)`); await page.waitForTimeout(300);
  const quiet = await cljs(page, `[(some? ${treeOf(ct)}) (:chosen (second (last-shown ${ci})))]`);
  check("... nothing sent until it is chosen, not even by a bang", quiet === "[false nil]", quiet);
  await cljs(page, `(send! ${ci} [:choose 0])`);
  const names = `(let [t ${treeOf(ct)}] [(:style (second t)) (mapv (comp :name second) (drop 2 t)) (= "${FIGS}" (str/join " " (keep #(:fig (second %)) (drop 2 (last t)))))])`;
  const sent = await until(page, names, (x) => /melody/.test(x), 10000);
  check("... chosen: the melody, the right hand's two voices and the bass with the figures asked, its style at the root", sent === '["continuo-2" ["melody" "right hand 1" "right hand 2" "low"] true]', sent);
  const says = (id) => cljs(page, `(let [s (second (last-shown ${id}))] [(:main s) (:sub s)])`);
  await until(page, `(:main (second (last-shown ${cj})))`, (x) => /continuo-2/.test(x), 10000);
  const read = await says(cj);
  check("... cac judge reads it as a continuo: by the rules, its warnings apart", /^\["cac judge · continuo-2" "✓ by the rules · (no|\d+) warnings?"/.test(read), read);
  const rh = `(pr-str (drop 2 (nth ${treeOf(ct)} 3)) (drop 2 (nth ${treeOf(ct)} 4)))`, one = await cljs(page, rh);
  await cljs(page, `(send! ${ci} :bang)`);
  const two = await until(page, rh, (x) => x !== one, 5000);
  check("... then a bang writes another", two !== one);
  // cac partimento in that style: a low melody, the right hand above it; judged, the melody is still the voice named so
  const cp = await mk("cac partimento", 2700), cq = await mk("tree", 2800);
  await until(page, `(io (get-in (current) [:boxes ${cp}]))`, (x) => x === "[1 2]");
  await cljs(page, `(delete ${cj}) (connect ${cp} 0 ${cq} 0) (send! ${cp} [:style :continuo-2])`);
  const ck = await mk("cac judge", 2900); await cljs(page, `(connect ${cp} 0 ${ck} 0)`);
  await cljs(page, `(send! ${cp} [:piece {:key "C major"} ${cv("melody", "c4 d4 e4 d4 c4")} ${cv("bass", "c4 b3 c4 g3 c4", "5/3 6/3 5/3 5/3 5/3")}])`);
  const lowSaid = await until(page, `(let [t ${treeOf(cq)} ps (fn [i] (mapv (comp :pitch second) (drop 2 (nth t i))))] [(ps 2) (count t) (:main (second (last-shown ${cp})))])`, (x) => /continuo-2/.test(x), 20000);
  check("cac partimento [:style :continuo-2]: the melody heard and given back, the right hand under it or above", lowSaid === '[["c4" "d4" "e4" "d4" "c4"] 6 "cac partimento · continuo-2"]', lowSaid);
  await until(page, `(:main (second (last-shown ${ck})))`, (x) => /continuo-2/.test(x), 10000);
  const lowRead = await says(ck);
  check("... a right hand above the melody is not taken for it", /✓ by the rules/.test(lowRead), lowRead);
  // the right hand alone, without a melody; and one voice too few to be one
  await cljs(page, `(send! ${cp} [:piece {:key "C major"} ${cv("bass", "c3 b2 c3 g2 c3", "5/3 6/3 5/3 5/3 5/3")}])`);
  const alone = await until(page, `(count ${treeOf(cq)})`, (x) => x === "5", 10000);
  check("... without a melody, the right hand alone over the bass", alone === "5", alone);
  await cljs(page, `(send! ${ck} [:style :continuo-2]) (send! ${ck} ${ah("tune", "low")})`);
  const few = await until(page, `(:sub (second (last-shown ${ck})))`, (x) => /two voices/.test(x), 10000);
  check("... a melody and a bass alone are no continuo to judge: it says so", /the right hand's two voices/.test(few), few);
  await cljs(page, `(delete ${ca}) (delete ${ci}) (delete ${ct}) (delete ${cp}) (delete ${cq}) (delete ${ck})`);
  }

  // cac inner: a melody and a bass in, the alto and the tenor between them out: alternatives in rows, chosen by a press
  {
  const MEL = "c5 d5 e5 f5 e5 d5 c5", BAS = "c3 b2 c3 a2 g2 g2 c3";
  const two = (mel, bas) => `[:piece {:key "C major"} ${mel} ${bas}]`;
  const nt = (cells) => cells.map((x) => { const [p, d, f] = x.split(" "); return p === "-" ? `[:rest {:dur ${d}}]` : `[:note {:pitch "${p}" :dur ${d}${f ? ` :fig "${f}"` : ""}}]`; }).join(" ");
  const v1 = (ps) => `[:voice ${nt(ps.split(" ").map((p) => p + " 1"))}]`;
  const na = (await cljs(page, '(box "tree" 9400 900)')).trim();
  await cljs(page, `(tree! ${na} ${two(v1(MEL), v1(BAS))})`);
  const nb = (await cljs(page, '(box "cac inner" 9400 1000)')).trim();
  const nc = (await cljs(page, '(box "tree" 9400 1250)')).trim();
  const nj = (await cljs(page, '(box "cac judge" 9800 1250)')).trim();
  await until(page, `(io (get-in (current) [:boxes ${nb}]))`, (x) => x === "[1 2]");
  await cljs(page, `(connect ${na} 0 ${nb} 0) (connect ${nb} 0 ${nc} 0) (connect ${nb} 0 ${nj} 0) (send! ${na} :bang)`);
  const shownTree = (id) => `(or (get-in (preview) [:boxes ${id} :data :tree]) (tree-data ${id}))`;
  const pitchesOf = (id, i) => `(vec (map (fn [n] (:pitch (second n))) (filter #(= :note (first %)) (drop 2 (nth ${shownTree(id)} ${i})))))`;
  const st = `(get-in @eng/rt [:states ${nb}])`;
  const alts = await until(page, `[(:count ${st}) (count (:alts ${st})) (:chosen ${st})]`, (x) => /^\["\d+" \d 0\]$/.test(x), 20000);
  check("cac inner: a melody and a bass in — the ways counted exactly (875,000), six alternatives, the one the style recommends sent", alts === '["875000" 6 0]', alts);
  const outer = await until(page, `[${pitchesOf(nc, 2)} (count (filter #(= :voice (first %)) (rest ${shownTree(nc)})))]`, (x) => / 4\]$/.test(x), 10000);
  check("... four voices out, the melody as it was given", outer === `[[${MEL.split(" ").map((p) => `"${p}"`).join(" ")}] 4]`, outer);
  const why = await cljs(page, `(:why (get-in (preview) [:boxes ${nc}]))`);
  check("... the tree box shows it as a ghost, with its why", /^"cac inner: .*the style recommends it/.test(why), why);
  const fine = await until(page, `(:sub (second (last-shown ${nj})))`, (x) => /✓|✗/.test(x), 20000);
  check("... and cac judge finds it by the rules, given no style: it reads the one the tree says", /✓/.test(fine), fine);
  const judgedBy = (id) => cljs(page, `(:main (second (last-shown ${id})))`);
  check("... and shows which", (await judgedBy(nj)) === '"cac judge · bach-4"', await judgedBy(nj));
  // kept in the tree box, its style is written; its code edited, it is still there; judged by another when asked
  await cljs(page, `(keep! ${nc})`);
  const kept1 = await until(page, `(:style (second (tree-data ${nc})))`, (x) => x === '"bach-4"', 10000);
  await cljs(page, `(code ${nc} (str/replace-first (editor-source (get-in (current) [:boxes ${nc}])) "f5" "g5"))`);
  const kept2 = await cljs(page, `[(:style (second (tree-data ${nc}))) (boolean (some #{"g5"} (map (comp :pitch second) (drop 2 (nth (tree-data ${nc}) 2))))) (some? (re-find #":style .{0,2}bach-4" (patch->code (current))))]`);
  check("... the style is kept with the tree (✓ keep), through an edit of its text and in the work's code", kept1 === '"bach-4"' && kept2 === '["bach-4" true true]', `${kept1} ${kept2}`);
  const nk = (await cljs(page, '(box "cac judge" 9800 1400)')).trim();
  await cljs(page, `(connect ${nc} 0 ${nk} 0) (send! ${nc} :bang)`);
  await until(page, `(:main (second (last-shown ${nk})))`, (x) => /bach-4/.test(x), 10000);
  const after = await judgedBy(nk);
  await cljs(page, `(send! ${nk} [:style :chorale-4])`);
  const asked = await until(page, `(:main (second (last-shown ${nk})))`, (x) => /chorale-4/.test(x), 10000);
  check("... the tree box's tree judged by its style, and by the one asked for when there is one", after === '"cac judge · bach-4"' && asked === '"cac judge · chorale-4"', `${after} ${asked}`);
  // a voice taken out: bach-4 writes four, so the usual style for three
  // (a cac judge of its own: the tree box, connected to the other, may still be sending it the four voices)
  const nm = (await cljs(page, '(box "cac judge" 9800 1500)')).trim();
  await until(page, `(io (get-in (current) [:boxes ${nm}]))`, (x) => x === "[1 2]");
  await cljs(page, `(send! ${nm} (let [t (tree-data ${nc})] (into (subvec t 0 3) (subvec t 4))))`);
  const three = await until(page, `(let [s (second (last-shown ${nm}))] [(:main s) (:sub s)])`, (x) => /✓|✗/.test(x) && !/chorale-4|bach-4/.test(x), 10000);
  check("... with a voice taken out, by the usual style for three", /✓|✗/.test(three) && !/bach-4|parts/.test(three), three);
  // a style of one's own travels whole with the tree
  const own = await cljs(page, `(let [r ((:receive (get @comp/registry "cac")) {:inlet 0 :value [:choose 0] :state (assoc ${st} :written-in {:style :mine :extends [:bach-4 "1.20.0"]}) :args {:op :inner}})] (:style (second (second (second (:out r))))))`);
  check("... a style written in EDN goes whole at the tree's root", own === '{:style :mine, :extends [:bach-4 "1.20.0"]}', own);
  await cljs(page, `(delete ${nk}) (delete ${nm})`);
  // a press on the third row
  const rowsAt = () => page.evaluate((id) => {
    const b = document.querySelector('#scene .box[data-box="' + id + '"]'); if (!b) return [];
    b.scrollIntoView({ block: "center", inline: "center" });
    return [...b.querySelectorAll("text")].filter((e) => /held|any other/.test(e.textContent)).map((e) => { const r = e.getBoundingClientRect(); return [r.x + 5, r.y + r.height / 2]; });
  }, nb.slice(1));
  await rowsAt(); await page.waitForTimeout(200);
  const rowAt = await rowsAt();
  check("... a row an alternative, and one for any other valid one", rowAt.length === 7, JSON.stringify(rowAt));
  const was = await cljs(page, pitchesOf(nc, 3));
  if (rowAt[2]) await page.mouse.click(...rowAt[2]);
  const chose = await until(page, `[(:chosen ${st}) (= ${pitchesOf(nc, 3)} (vec (map #(.spell (:ob ${st}) %) (.-alto (:R (nth (:alts ${st}) 2))))))]`, (x) => /^\[2 /.test(x), 10000);
  check("... a press on a row chooses it: another alto or tenor, in the tree box", /^\[2 /.test(chose), `${chose} ${was}`);
  // the decision, as docs/engines.md writes it
  const dec = await cljs(page, `(let [d (get-in (get @comp/registry "cac") [:receive]) r (d {:inlet 0 :value [:choose 1] :state ${st} :args {:op :inner}}) t (second (first (:out r)))]
    [(:by t) (= (:chosen t) (:id (nth (:alternatives t) 1))) (:remain t) (count (filter :recommended (:alternatives t))) (every? (comp seq :claims) (:alternatives t))])`);
  check("... outlet 1: the decision, by the musician, its alternatives with their claims", dec === "[:musician true 6 1 true]", dec);
  await cljs(page, `(send! ${nb} :any)`);
  const anyone = await until(page, `[(count (:alts ${st})) (:chosen ${st})]`, (x) => x === "[7 6]", 10000);
  check("... :any: any other valid one, a row more", anyone === "[7 6]", anyone);
  // the bass resting, the melody going on: the alto and the tenor rest with the bass, the melody stays
  const MR = nt(["c5 1", "d5 1", "e5 1", "f5 0.5", "e5 0.5", "d5 1", "c5 1"]), BR = nt(["c3 1", "b2 1", "- 1", "a2 1", "g2 1", "c3 1"]);
  await cljs(page, `(tree! ${na} ${two(`[:voice ${MR}]`, `[:voice ${BR}]`)})`);
  await cljs(page, `(send! ${na} :bang)`);
  const restsAt = (i) => `(let [ns (drop 2 (nth ${shownTree(nc)} ${i})) ts (reductions + 0 (map (comp :dur second) ns))] (vec (keep (fn [[t n]] (when (= :rest (first n)) [t (:dur (second n))])) (map vector ts ns))))`;
  const rests = await until(page, `[${[2, 3, 4, 5].map(restsAt).join(" ")}]`, (x) => x === "[[] [[2 1]] [[2 1]] [[2 1]]]", 20000);
  check("... where the bass rests the alto and the tenor rest, and the melody stays as it is", rests === "[[] [[2 1]] [[2 1]] [[2 1]]]", rests);
  // (the g5 written by hand above is still there, over another melody, and asked about: kairotic.retouch; let go, the melody's own)
  const hand = await cljs(page, `[${pitchesOf(nc, 2)} (mapv (juxt :mine :now :state) (retouches ${nc}))]`);
  check("... a note changed by hand stays over what is written again, and is asked about", hand === '[["c5" "d5" "e5" "g5" "d5" "c5"] [["g5" "f5 e5" :asked]]]', hand);
  await cljs(page, `(settle! ${nc} :layer)`);
  const heard = await cljs(page, pitchesOf(nc, 2));
  check("... its notes between the bass's units too", heard === '["c5" "d5" "e5" "f5" "e5" "d5" "c5"]', heard);
  // figures that leave no way: where, and why
  const F7 = nt(["c3 1 5/3", "f3 1 6/5", "g3 1 6/4", "g3 1 7", "c3 1 5/3"]);
  await cljs(page, `(tree! ${na} ${two(v1("e5 d5 c5 b4 c5"), `[:voice ${F7}]`)})`);
  await cljs(page, `(send! ${na} :bang)`);
  const no = await until(page, `(:sub (second (last-shown ${nb})))`, (x) => /✗/.test(x), 20000);
  check("... figures that leave no way: at which note, why, and that there is one without them", /note 3 \(g3, 6\/4\): the 7th of the chord goes down by step/.test(no) && /without the bass's figures there is a way/.test(no), no);
  await cljs(page, `(send! ${nb} [:voice "c4/1 d4"])`);
  const alone = await until(page, `(:sub (second (last-shown ${nb})))`, (x) => /two voices/.test(x), 10000);
  check("... one voice alone: it asks for a melody and a bass", /a melody and a bass/.test(alone), alone);
  await cljs(page, `(delete ${na}) (delete ${nb}) (delete ${nc}) (delete ${nj})`);
  }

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

  // cac cadence and cac bass: from a melody, how its phrase may end and the basses that lead there (in a Worker)
  {
  const PH = "f5 f5 e5 e5 d5 d5 c5 c5", mel = `[:piece {:key "C major"} [:voice ${PH.split(" ").map((p) => `[:note {:pitch "${p}" :dur 1}]`).join(" ")}]]`;
  const mk = async (t, y) => (await cljs(page, `(box "${t}" 10400 ${y})`)).trim();
  const ma = await mk("tree", 100), mc = await mk("cac cadence", 300), mt = await mk("tree", 600), mb = await mk("cac bass", 800), mo = await mk("tree", 1100);
  await until(page, `(io (get-in (current) [:boxes ${mb}]))`, (x) => x === "[1 2]");
  const treeOf = (id) => `(or (get-in (preview) [:boxes ${id} :data :tree]) (tree-data ${id}))`, shown = (id) => `(second (last-shown ${id}))`;
  const bassOf = (id, k) => `(mapv #(${k} (second %)) (filter #(= :note (first %)) (drop 2 (last ${treeOf(id)}))))`;
  await cljs(page, `(tree! ${ma} ${mel}) (connect ${ma} 0 ${mc} 0) (connect ${mc} 0 ${mt} 0) (connect ${mb} 0 ${mo} 0) (send! ${ma} :bang)`);
  const types = await until(page, `[(:main ${shown(mc)}) (mapv #(re-find #"[^·]+" (:label %)) (:rows ${shown(mc)})) (:chosen ${shown(mc)})]`, (x) => /★/.test(x), 40000);
  check("cac cadence: a melody in, a row a type of cadence, the one recommended sent", types === '["cac cadence · authentic in C major" ["★ authentic " "plagal " "deceptive " "authentic, by step "] 0]', types);
  const end = await until(page, `[${bassOf(mt, ":fig")} (select-keys (:cadence (second ${treeOf(mt)})) [:type :key]) (:passage (second ${treeOf(mt)})) (some #(when (= :rest (first %)) (:dur (second %))) (drop 2 (last ${treeOf(mt)})))]`, (x) => /authentic/.test(x), 10000);
  check("... as the bass's last notes, figured, silent before; the cadence and that it is a fragment at the root", end === '[["6/5" "5/3" "5/3"] {:type :authentic, :key "C major"} true 4]', end);
  check("... shown as a ghost with its why", /^"cac cadence: authentic, ii6\/5 – V – I \(the least cost/.test(await cljs(page, `(:why (get-in (preview) [:boxes ${mt}]))`)));
  await cljs(page, `(send! ${mc} [:choose "plagal"])`);
  check("... another chosen by its type (or its row)", (await cljs(page, `(:main ${shown(mc)})`)) === '"cac cadence · plagal in C major"', await cljs(page, `(:main ${shown(mc)})`));
  await cljs(page, `(send! ${mc} [:cadence :half])`);
  const no = await until(page, `(:sub ${shown(mc)})`, (x) => /✗/.test(x), 20000);
  check("... one that does not fit: the note that prevents it, and none in its place", /last note, C, is not in V/.test(no) && (await cljs(page, `(:rows ${shown(mc)})`)) === "nil", no);
  await cljs(page, `(send! ${mc} [:cadence nil])`);
  await until(page, `(:chosen ${shown(mc)})`, (x) => x === "0", 20000);

  // the shortcut: a melody straight into cac bass; the first bass goes out while the page goes on, the others are added
  await cljs(page, `(connect ${ma} 0 ${mb} 0) (send! ${ma} :bang)`);
  const first = await until(page, `[(:main ${shown(mb)}) (count (:rows ${shown(mb)})) (:chosen ${shown(mb)})]`, (x) => /[1-9] 0\]$/.test(x), 40000);
  check("cac bass from the melody alone: the cadence recommended, said in its title", /^\["cac bass · authentic in C major ★" \d 0\]$/.test(first), first);
  const whole = await until(page, `[(reduce + ${bassOf(mo, ":dur")}) (every? some? ${bassOf(mo, ":fig")}) (= "${PH}" (str/join " " (keep #(:pitch (second %)) (drop 2 (nth ${treeOf(mo)} 2))))) (get-in ${treeOf(mo)} [1 :cadence :type])]`, (x) => /^\[8/.test(x), 10000);
  check("... the melody as it was given and a whole figured bass, the cadence with it", whole === "[8 true true :authentic]", whole);
  const all = await until(page, `(let [s ${shown(mb)}] [(count (:rows s)) (count (filter #(str/includes? (str (:side2 %)) "chorale") (:rows s))) (boolean (re-find #"more coming" (:sub s)))])`, (x) => /false\]$/.test(x), 90000);
  check("... more origins added as they come, each with what it admits", /^\[[4-6] [1-6] false\]$/.test(all), all);
  await cljs(page, `(send! ${mb} [:choose 1])`);
  check("... a press on a row sends that one", (await cljs(page, `(:chosen ${shown(mb)})`)) === "1");
  // the cadence chosen in cac cadence, or asked for in the box's words
  await cljs(page, `(disconnect ${ma} 0 ${mb} 0) (connect ${mc} 0 ${mb} 0) (send! ${mc} [:choose "plagal"])`);
  const by = await until(page, `[(:main ${shown(mb)}) (get-in ${treeOf(mo)} [1 :cadence :type])]`, (x) => /plagal.*plagal/.test(x), 40000);
  check("cac bass after cac cadence: basses inside the one chosen", by === '["cac bass · plagal in C major" :plagal]', by);
  const mw = await mk("cac bass deceptive", 1300);
  await until(page, `(io (get-in (current) [:boxes ${mw}]))`, (x) => x === "[1 2]");
  await cljs(page, `(connect ${ma} 0 ${mw} 0) (send! ${ma} :bang)`);
  const word = await until(page, `(:main ${shown(mw)})`, (x) => /in C major|✗/.test(x), 40000);
  check("... or asked for in its words: cac bass deceptive", word === '"cac bass · deceptive in C major"', word);
  await cljs(page, `(do ${[ma, mc, mt, mb, mo, mw].map((b) => `(delete ${b})`).join(" ")})`);
  }

  // a figure with an accidental: the box plays it, and its bass keeps the figure and the key it was given (f a♮ c in C minor)
  {
  const v = (name, ps) => `[:voice {:name "${name}"} ${ps.split(" ").map((x) => { const [p, fig] = x.split(":"); return `[:note {:pitch "${p}" :dur 1${fig ? ` :fig "${fig}"` : ""}}]`; }).join(" ")}]`;
  const SOP = v("soprano", "g4 g4 c5 c5 b4 c5 b4 c5"), BASS = v("bass", "c3:5/3 g3:5/3 ab3:5/3 f3:5/♮3 g3:5/3 c3:5/3 g3:5/3 c3:5/3");
  const mk = async (t, x, y) => (await cljs(page, `(box "${t}" ${x} ${y})`)).trim();
  // (in minor, the figures' ⑥ and ⑦, and the ⑥ raised where its voice goes up through it to the ⑦: of the 97 ways the rules know over this
  // bass, 41; 23 of them with no a♮ at all)
  {
    const a = await mk("tree", 12600, 1300), b = await mk("cac partimento 3", 12600, 1450);
    await until(page, `(io (get-in (current) [:boxes ${b}]))`, (x) => /^\[\d \d\]$/.test(x));
    await cljs(page, `(tree! ${a} [:piece {:key "C minor"} ${v("bass", "c3:5/3 g3:6/3 c3:5/3 f3:5/3 g3:5/3 c3:5/3")}]) (connect ${a} 0 ${b} 0) (send! ${a} :bang)`);
    const ways = await until(page, `(:sub (second (last-shown ${b})))`, (x) => /\d|✗/.test(x));
    check("cac partimento, in minor: the ⑥ and the ⑦ its figures say, and the melodic minor's going up", /^"41 /.test(ways), ways);
    // drawn until one has it: its figure says so
    const o = await mk("tree", 12600, 1600), t = `(or (get-in (preview) [:boxes ${o} :data :tree]) (tree-data ${o}))`;
    await cljs(page, `(connect ${b} 0 ${o} 0)`);
    let got = "";
    for (let j = 0; j < 12 && !/♮/.test(got); j++) {
      const was = await cljs(page, `(pr-str ${t})`);
      await cljs(page, `(send! ${b} :any)`);
      await until(page, `(not= (pr-str ${t}) (quote ${was}))`, (x) => x === "true", 3000);
      // (the bass's figure at quarter 3, and what each voice goes on to from an a there)
      got = await cljs(page, `(let [es (filter #(= :note (:kind %)) (api/tree-events ${t})) at (fn [x] (into {} (for [e es :when (and (<= (:t e) x) (< x (+ (:t e) (:dur e))))] [(:voice e) (:pitch e)]))) a (at 3) b (at 4)] [(:fig (second (nth (filterv #(= :note (first %)) (drop 2 (last ${t}))) 3))) (vec (for [[v p] a :when (= 9 (mod p 12))] (- (b v) p)))])`);
    }
    check("... and where a voice does, a♮ to b♮ over f, the figure says it", got === '["5/♮3" [2]]', got);
    await cljs(page, `(delete ${o})`);
    await cljs(page, `(do (delete ${a}) (delete ${b}))`);
  }
  for (const [op, tree] of [["cac inner", `[:piece {:key "C minor"} ${SOP} ${BASS}]`], ["cac partimento", `[:piece {:key "C minor"} ${BASS}]`]]) {
    const y = op === "cac inner" ? 100 : 700, a = await mk("tree", 12600, y), b = await mk(op, 12600, y + 150), o = await mk("tree", 12600, y + 300), j = await mk("cac judge", 12600, y + 450);
    await until(page, `(io (get-in (current) [:boxes ${b}]))`, (x) => /^\[\d \d\]$/.test(x));
    await cljs(page, `(tree! ${a} ${tree}) (connect ${a} 0 ${b} 0) (connect ${b} 0 ${o} 0) (connect ${b} 0 ${j} 0) (send! ${a} :bang)`);
    if (op === "cac partimento") await cljs(page, `(send! ${b} :bang)`);
    const t = `(or (get-in (preview) [:boxes ${o} :data :tree]) (tree-data ${o}))`;
    const got = await until(page, `(let [ns (mapv second (filter #(= :note (first %)) (drop 2 (last ${t}))))] [(:fig (get ns 3)) (:deg (get ns 3)) (count (filter :local ns)) (vec (sort (distinct (map #(mod (:pitch (some (fn [e] (when (and (<= (:t e) 3) (< 3 (+ (:t e) (:dur e)))) e)) %)) 12) (vals (group-by :voice (filter #(= :note (:kind %)) (api/tree-events ${t}))))))))])`, (x) => /♮/.test(x));
    check(`${op}: a figure's accidental is played, and stays in the bass with its key`, /^\["5\/♮3" 4 0 \[(0 )?5 9\]\]$/.test(got), got);
    const said = await until(page, `(:sub (second (last-shown ${j})))`, (x) => /by the rules|✗/.test(x));
    check("... and cac judge reads it so", /✓ by the rules/.test(said), said);
    await cljs(page, `(do ${[a, b, o, j].map((x) => `(delete ${x})`).join(" ")})`);
  }
  }
  // cac figuration: the notes between the principal ones, over a continuo as cac partimento writes it (in a Worker)
  {
  const v = (name, ps) => `[:voice {:name "${name}"} ${ps.split(" ").map((x) => { const [p, d = 1, fig] = x.split("/"); return `[:note {:pitch "${p}" :dur ${d}${fig ? ` :fig "${fig.replace(".", "/")}"` : ""}}]`; }).join(" ")}]`;
  const CONT = `[:piece {:key "C major" :style "continuo-2"} ${v("melody", "c5 c5 g5 g5 a5 a5 g5/2")} ${v("right hand 1", "g4 g4 b4 g4 f4/2 g4/2")} ${v("right hand 2", "e4 c4 d4 c4 a3 c4 b3/2")} ${v("bass", "c4/1/5.3 a3/1/7 g3/1/5.3 e3/1/6.3 f3/1/5.3 d3/1/7 g2/2/5.3")}]`;
  const mk = async (t, x, y) => (await cljs(page, `(box "${t}" ${x} ${y})`)).trim();
  const fa = await mk("tree", 11400, 100), fb = await mk("cac figuration", 11400, 300), fo = await mk("tree", 11400, 700), fj = await mk("cac judge", 11400, 1100);
  await until(page, `(io (get-in (current) [:boxes ${fb}]))`, (x) => x === "[1 2]");
  const treeOf = `(or (get-in (preview) [:boxes ${fo} :data :tree]) (tree-data ${fo}))`, shown = `(second (last-shown ${fb}))`;
  const ns = (k, f) => `(filterv some? (map (fn [n] (${f} (second n))) (filter #(= :note (first %)) (drop 2 (nth ${treeOf} ${k + 2})))))`;
  // what is asked, then what is shown once it is answered
  const ask = async (msg, src, ok) => { await cljs(page, `(send! ${fb} ${msg})`); return until(page, src, ok, 20000); };
  await cljs(page, `(tree! ${fa} ${CONT}) (connect ${fa} 0 ${fb} 0) (connect ${fb} 0 ${fo} 0) (connect ${fb} 0 ${fj} 0) (send! ${fa} :bang)`);
  const start = await until(page, `[(:main ${shown}) (:hold ${shown}) (count (:levels ${shown})) (count (:who ${shown}))]`, (x) => / 6 4\]$/.test(x), 40000);
  check("cac figuration: a continuo in, figured as in the chorales, the melody held; the six levels and who moves shown", start === '["cac figuration · 2 as in the chorales" ["melody"] 6 4]', start);
  const kept = await cljs(page, `[${ns(3, "#(when-not (:figure %) (:pitch %))")} ${ns(3, "#(when-not (:figure %) (:fig %))")} (pos? (count ${ns(3, ":figure")})) ${ns(0, ":figure")} (reduce + ${ns(3, ":dur")}) (:style (second ${treeOf}))]`);
  check("... the principal notes and their chords as they were, each note added saying its figure, the melody without any", kept === '[["c4" "a3" "g3" "e3" "f3" "d3" "g2"] ["5/3" "7" "5/3" "6/3" "5/3" "7" "5/3"] true [] 8 "continuo-2"]', kept);
  const judged = await until(page, `(first (last-shown ${fj}))`, (x) => /by the rules|✗/.test(x) || /cac judge/.test(x)).then(() => until(page, `(:sub (second (last-shown ${fj})))`, (x) => /by the rules|✗/.test(x)));
  await cljs(page, `(disconnect ${fb} 0 ${fj} 0) (connect ${fa} 0 ${fj} 0) (send! ${fj} [:unit 1]) (send! ${fa} :bang)`);
  await page.waitForTimeout(400);
  const plain = await until(page, `(:sub (second (last-shown ${fj})))`, (x) => /by the rules|✗/.test(x));
  check("... cac judge reads the principal notes under the figures: it says the same of both", /✓ by the rules/.test(judged) && judged === plain, `${judged} · ${plain}`);
  // a press on its parts, as the page's gestures send it: a level's row, a cell, a voice's name, a measure's number
  const press = (hit, alt = false) => cljs(page, `((:gesture (box-def (get-in (current) [:boxes ${fb}]))) {:hit ${hit} :alt ${alt} :shown ${shown} :args {:op 'figuration}})`);
  const asks = [await press("[:level 4]"), await press("[:voice 0]"), await press("[:cell 3 1]"), await press("[:cell 3 1]", true), await press("[:bar 1]")].join(" ");
  check("... a press asks for a level, lets a voice go, fixes a cell to move; with ⌥, its figures; on a measure, to keep it", asks === '[:level 4] [:hold []] [:fix "bass" 1 :moves] [:figures "bass" 1] [:bar 1 :frozen]', asks);
  const still = await ask("[:level 0]", `[(:main ${shown}) (count ${ns(3, ":figure")})]`, (x) => / 0\]$/.test(x));
  check("... level 0: the principal notes alone", still === '["cac figuration · 0 the principal notes" 0]', still);
  const one = await ask('[:fix "bass" 0 :moves]', `[(:fixed ${shown}) (count (distinct ${ns(3, ":figure")}))]`, (x) => / [1-9]\]$/.test(x));
  check("... one cell fixed to move, over it", one === "[{[3 0] :moves} 1]", one);
  const figs = await ask('[:figures "bass" 1]', `(let [p (:panel ${shown})] [(:voice p) (:unit p) (boolean (seq (remove :no (:rows p)))) (every? #(seq (:no %)) (filter :no (:rows p))) (boolean (some :no (:rows p)))])`, (x) => /true true true\]$/.test(x));
  check("... the figures a cell can carry, and those refused, with why", figs === '["bass" 1 true true true]', figs);
  await ask("[:bar 1 :frozen]", `(:frozen ${shown})`, (x) => x === "#{1}");
  const froz = await ask("[:level 4]", `[(:main ${shown}) (mapv #(vec (take 4 %)) (:who ${shown})) (boolean (some true? (mapcat #(drop 4 %) (:who ${shown}))))]`, (x) => /two voices or more/.test(x));
  const F = "[false false false false]";
  check("... a measure kept as it is while the level changes the rest", froz === `["cac figuration · 4 two voices or more" [${F} ${F} ${F} [true false false false]] true]`, froz);
  // the level and the sharing in the box's words
  const fw = await mk("cac figuration 4 in-turn", 11900, 300);
  await until(page, `(io (get-in (current) [:boxes ${fw}]))`, (x) => x === "[1 2]");
  await cljs(page, `(connect ${fa} 0 ${fw} 0) (send! ${fa} :bang)`);
  const said = await until(page, `[(:level (second (last-shown ${fw}))) (:sharing (second (last-shown ${fw})))]`, (x) => /\d/.test(x), 20000);
  check("... or in its words: cac figuration 4 in-turn", said === "[4 :in-turn]", said);
  await cljs(page, `(delete ${fw})`);
  // the other manner: the melody's own motives
  const byMotive = await ask("[:manner :motive]", `[(:main ${shown}) (count (:motives ${shown})) (count (filter :used (:motives ${shown}))) (every? false? (first (:who ${shown}))) (boolean (some true? (last (:who ${shown}))))]`, (x) => /motives" [1-9]/.test(x));
  check("... by motives: the melody's, at work, under the melody as it was", /^\["cac figuration · the melody's motives" [1-9]\d* [1-4] true true\]$/.test(byMotive), byMotive);
  const stands = await cljs(page, `[${ns(3, "#(when-not (:figure %) (:pitch %))")} (every? #(re-find #"^motive \\d|^the countermotive|^a free link" %) (remove #{"principal"} ${ns(3, ":figure")})) (reduce + ${ns(3, ":dur")})]`);
  check("... the principal notes stand here too, and each note added says of which motive it is", stands === '[["c4" "a3" "g3" "e3" "f3" "d3" "g2"] true 8]', stands);
  const mp = [await press("[:motive 0]"), await press("[:kind]"), await press("[:another]"), await press("[:manner]")].join(" ");
  check("... a press leaves a motive out, asks for more or less, for another drawing, or for the levels again", /^\[:motives \[[^0]*\]\] \[:kind :airy\] :bang \[:manner :levels\]$/.test(mp), mp);
  const tree0 = await cljs(page, treeOf), again = await ask(":bang", `(not= ${treeOf} (quote ${tree0}))`, (x) => x === "true");
  check("... a bang draws another", again === "true", again);
  const low = await ask('[:fix "bass" 1 :holds]', `[(get (:fixed ${shown}) [3 1]) (nth (nth (:who ${shown}) 3) 1)]`, (x) => x === "[:holds false]");
  check("... a cell holds where it is asked to", low === "[:holds false]", low);
  const mfigs = await ask('[:figures "bass" 0]', `(let [p (:panel ${shown})] [(:voice p) (:unit p) (pos? (count (:rows p))) (every? #(re-find #"%$" (:cost %)) (:rows p))])`, (x) => /0 true true\]$/.test(x));
  check("... and the figures a cell could have, each with its share", mfigs === '["bass" 0 true true]', mfigs);
  const back = await ask("[:manner :levels]", `(:main ${shown})`, (x) => /two voices or more/.test(x));
  check("... and the levels are as they were left", back === '"cac figuration · 4 two voices or more"', back);
  await cljs(page, `(tree! ${fa} [:piece {:key "C major"} ${v("melody", "c5 d5 e5")} ${v("bass", "c3 g3 c3")}]) (send! ${fa} :bang)`);
  const none = await until(page, `(:sub ${shown})`, (x) => /✗/.test(x), 20000);
  check("... a bass without figures: said, and no chord made up", /the bass has no figures/.test(none), none);
  await cljs(page, `(do ${[fa, fb, fo, fj].map((b) => `(delete ${b})`).join(" ")})`);
  }

  // cac prelude: a melody in, a chorale prelude out (Study 97's engine, in a Worker); its parts pressed
  {
  const mk = async (t, x, y) => (await cljs(page, `(box "${t}" ${x} ${y})`)).trim();
  const TUNE = "g4 g4 eb4 f4 g4/0.5 f4/0.5 eb4 d4 c4 g4 g4 f4 bb4 g4/0.5 f4/0.5 eb4 f4 g4";
  const mel = `[:piece {:key "C minor"} [:voice {:name "melody"} ${TUNE.split(" ").map((x) => { const [p, d = 1] = x.split("/"); return `[:note {:pitch "${p}" :dur ${d}}]`; }).join(" ")}]]`;
  const a = await mk("tree", 15200, 100), b = await mk("cac prelude", 15200, 300), o = await mk("tree", 15200, 700);
  await until(page, `(io (get-in (current) [:boxes ${b}]))`, (x) => x === "[1 2]");
  const treeOf = `(or (get-in (preview) [:boxes ${o} :data :tree]) (tree-data ${o}))`, shown = `(second (last-shown ${b}))`;
  const ns = (k, f) => `(filterv some? (map (fn [n] (${f} (second n))) (filter #(= :note (first %)) (drop 2 (nth ${treeOf} ${k + 2})))))`;
  const ask = async (msg, src, ok) => { await cljs(page, `(send! ${b} ${msg})`); return until(page, src, ok, 30000); };
  await cljs(page, `(tree! ${a} ${mel}) (connect ${a} 0 ${b} 0) (connect ${b} 0 ${o} 0) (send! ${a} :bang)`);
  const one = await until(page, `[(count (:phrases ${shown})) (:key ${shown}) (count (:figures ${shown})) (:n ${shown})]`, (x) => /"C minor" 4 16\]$/.test(x), 60000);
  check("cac prelude: a melody in, read as one phrase; its key and four figures shown", one === '[1 "C minor" 4 16]', one);
  const two = await ask("[:end 8]", `[(count (:phrases ${shown})) (:ends ${shown})]`, (x) => /^\[2 /.test(x));
  check("... told where the first phrase ends, two, each with its close", two === "[2 [8 16]]", two);
  const out = await cljs(page, `[(= "${TUNE.replace(/\/0\.5/g, "")}" (str/join " " ${ns(0, ":pitch")})) (mapv (comp :name second) (drop 2 ${treeOf})) (mapv (fn [v] (reduce + (map (comp :dur second) (drop 2 v)))) (drop 2 ${treeOf})) (pos? (count ${ns(1, ":figure")})) (pos? (count ${ns(3, ":fig")}))]`);
  check("... the melody as it was given over an alto, a tenor and a figured bass, that move", out === '[true ["soprano" "alto" "tenor" "bass"] [16 16 16 16] true true]', out);
  const press = (hit, alt = false) => cljs(page, `((:gesture (box-def (get-in (current) [:boxes ${b}]))) {:hit ${hit} :alt ${alt} :shown ${shown} :args {:op 'prelude}})`);
  const asks = [await press("[:end 4]"), await press("[:close 1]"), await press("[:close 1]", true), await press("[:figure 0]"), await press("[:lead]"), await press("[:kind]"), await press("[:per]"), await press("[:another]")].join(" ");
  check("... a press on its parts asks for another end, close, figure, or amount; with ⌥, the engine's", /^\[:end 4\] \[:close 1 "[^"]+"\] \[:close 1 nil\] \[:figures \["[^"]+" "[^"]+" "[^"]+" "[^"]+"\]\] \[:lead :\w+\] \[:kind :airy\] \[:per 3\] :bang$/.test(asks), asks);
  const bass = ns(3, "#(when (:fig %) [(:pitch %) (:fig %)])"), chords = await cljs(page, bass), before = await cljs(page, treeOf);
  const again = await ask(":bang", `(not= ${treeOf} (quote ${before}))`, (x) => x === "true");
  check("... a bang draws others over the same chords", again === "true" && (await cljs(page, bass)) === chords, `${again} ${chords}`);
  const order = [await press("[:order]", true), await ask("[:order [0 1 0 2]]", `(:order ${shown})`, (x) => x === "[0 1 0 2]"), await ask("[:order :none]", `[(:order ${shown}) (count (:phrased ${shown}))]`, (x) => x === "[nil 0]"), await ask("[:order [9]]", `(:sub ${shown})`, (x) => /✗/.test(x))].join(" ");
  check("... the phrase of its figures: another, none, or what is wrong with it", /^\[:order nil\] \[0 1 0 2\] \[nil 0\] .*✗ a phrase is two to six/.test(order), order);
  await ask("[:order nil]", `(count (:order ${shown}))`, (x) => x === "4");
  const free = await ask("[:lead :none]", `[(count (:figures ${shown})) (boolean (some #(str/starts-with? % "figure") ${ns(1, ":figure")}))]`, (x) => /^\[0 false/.test(x));
  check("... free figuration: no figure leads", free === "[0 false]", free);
  const saved = await cljs(page, `(let [d (get-in (current) [:boxes ${b} :data])] (str (:prelude d)))`);
  check("... what is asked of it is kept in its data", saved === '"{:ends [8], :draw 2, :lead :none}"', saved);
  await cljs(page, `(tree! ${a} [:piece {:key "C major"} [:voice [:note {:pitch "c5" :dur 0.25}] [:note {:pitch "d5" :dur 0.75}] [:note {:pitch "e5" :dur 1}] [:note {:pitch "c5" :dur 1}]]]) (send! ${a} :bang)`);
  const none = await until(page, `(:sub ${shown})`, (x) => /✗/.test(x), 20000);
  check("... what it cannot do is said", /shorter than an eighth/.test(none), none);
  await cljs(page, `(do ${[a, b, o].map((x) => `(delete ${x})`).join(" ")})`);
  }

  // what is pressed in a box is written in its data: ■, ⌘Z, the Code tab and another text keep it
  {
  const mk = async (t, x, y) => (await cljs(page, `(box "${t}" ${x} ${y})`)).trim();
  const v = (name, ps) => `[:voice {:name "${name}"} ${ps.split(" ").map((x) => { const [p, d = 1, fig] = x.split("/"); return `[:note {:pitch "${p}" :dur ${d}${fig ? ` :fig "${fig.replace(".", "/")}"` : ""}}]`; }).join(" ")}]`;
  const PHRASE = `[:piece {:key "C major"} ${v("melody", "f5 f5 e5 e5 d5 d5 c5 c5")}]`, FRERE = "[:piece {:key \"C major\"} [:voice {:name \"melody\"} " + "c5 d5 e5 c5 c5 d5 e5 c5".split(" ").map((p) => `[:note {:pitch "${p}" :dur 1}]`).join(" ") + "]]";
  const CONT = `[:piece {:key "C major" :style "continuo-2"} ${v("melody", "c5 c5 g5 g5 a5 a5 g5/2")} ${v("right hand 1", "g4 g4 b4 g4 f4/2 g4/2")} ${v("right hand 2", "e4 c4 d4 c4 a3 c4 b3/2")} ${v("bass", "c4/1/5.3 a3/1/7 g3/1/5.3 e3/1/6.3 f3/1/5.3 d3/1/7 g2/2/5.3")}]`;
  const from = await mk("tree", 12600, 100), dux = await mk("tree", 14600, 100), ro = await mk("tree", 13100, 100), two = await mk("tree", 13600, 100), con = await mk("tree", 14100, 100);
  await cljs(page, `(tree! ${from} ${PHRASE}) (tree! ${dux} ${FRERE}) (tree! ${ro} ${RO}) (tree! ${con} ${CONT}) (tree! ${two} [:piece {:key "C major"} ${v("soprano", "e5 f5 d5 e5")} ${v("bass", "c3 f3 g3 c3")}])`);
  const st = (b) => `(get-in @eng/rt [:states ${b}])`, data = (b) => cljs(page, `(get-in (current) [:boxes ${b} :data])`);
  // what each box has chosen, and the press that chooses something else
  const row = (b, k) => `(let [s ${st(b)} r (get (${k} s) (or (:chosen s) -1))] (when-not (:waiting s) (:id r)))`;
  const made = (b) => `(let [s ${st(b)}] (when (or (:ob s) (:continuo s)) (:made s)))`;
  const fig = (b) => `(let [s ${st(b)}] (when (:got s) [(:level s) (:sharing s) (:hold s) (:fixed s) (sort (keys (:frozen s))) (get-in s [:got :moving])]))`;
  const cases = [
    ["cadence", "cac cadence", from, (b) => row(b, ":rows"), ["[:choose 1]"]],
    ["bass", "cac bass", from, (b) => row(b, ":rows"), ["[:choose 2]"]],
    ["inner", "cac inner", two, (b) => row(b, ":alts"), ["[:choose 2]"]],
    ["inner, any other", "cac inner", two, (b) => `(let [s ${st(b)} a (get (:alts s) (or (:chosen s) -1))] (when a [(:any a) (:seed a) (js->clj (.-alto (:R a))) (js->clj (.-tenor (:R a)))]))`, [":any"]],
    ["partimento", "cac partimento", ro, made, [":bang", ":any"]],
    ["partimento, a continuo", "cac partimento 3 C 0.5 1 0 0 continuo-2", ro, made, [":bang"]],
    ["imitation", "cac imitation 4 C 0.5 1 0 0 0 -7 2 0", dux, made, [":bang"]],
    ["figuration", "cac figuration", con, fig, ["[:level 4]", '[:fix "bass" 0 :moves]', "[:bar 1 :frozen]", "[:hold []]"]],
    ["prelude", "cac prelude", from, (b) => `(let [g (:got ${st(b)})] (when (:voices g) [(mapv :close (:phrases g)) (mapv :id (:figures g)) (:moving g)]))`, [":bang", "[:lead :none]"]],
  ];
  const B = {}, first = {}, last = {}, kept = {};
  let x = 12600, n = 0;
  for (const [name, text, src] of cases) {
    B[name] = await mk(text, x, 400); x += 450;
    await until(page, `(io (get-in (current) [:boxes ${B[name]}]))`, (y) => y === "[1 2]");
    await cljs(page, `(connect ${src} 0 ${B[name]} 0)`);
  }
  await cljs(page, `(do ${[from, dux, ro, two, con].map((b) => `(send! ${b} :bang)`).join(" ")})`);
  for (const [name, , , chosen] of cases) first[name] = await until(page, chosen(B[name]), (y) => y !== "nil", 40000);
  await page.waitForTimeout(500);   // (a tree that came twice is answered twice)
  const plain = (await Promise.all(cases.map(([name]) => data(B[name])))).every((d) => d === "nil");
  for (const [name, , , chosen, presses] of cases) {
    for (const p of presses) { await cljs(page, `(send! ${B[name]} ${p})`); n++; await page.waitForTimeout(60); }
    last[name] = await until(page, chosen(B[name]), (y) => y !== "nil" && y !== first[name], 20000);
    if (name === "figuration") { await page.waitForTimeout(800); last[name] = await cljs(page, chosen(B[name])); }
    kept[name] = await data(B[name]);
    check(`cac ${name}: what is pressed is written in the box's data; before, nothing was`, plain && kept[name] !== "nil" && last[name] !== first[name], `${plain} · ${kept[name]} · ${first[name]} → ${last[name]}`);
  }
  const all = async (want) => {
    const bad = [];
    for (const [name, , , chosen] of cases) { const got = await until(page, chosen(B[name]), (y) => y === want[name], 40000); if (got !== want[name]) bad.push(`${name}: ${got} / ${want[name]}`); }
    return bad.join(" · ");
  };
  // ■ takes what the boxes hold: the trees come again, and what was chosen with them
  await cljs(page, "(play)"); await page.waitForTimeout(150); await cljs(page, "(stop)");
  const stopped = await all(last);
  check("... after ■ every box has what was chosen in it", stopped === "", stopped);
  await cljs(page, `(dotimes [_ ${n}] (undo))`);
  const undone = await all(first);
  check("... each press is a step of the history: ⌘Z as many times, and there is what there was", undone === "", undone);
  await cljs(page, `(dotimes [_ ${n}] (forward))`);
  const redone = await all(last);
  check("... and forward again, what was pressed", redone === "" && (await data(B.bass)) === kept.bass, redone);
  // the work's code writes it
  const code = await cljs(page, `(let [q (build (patch->code (current)))] (= (get-in q [:boxes ${B.figuration} :data]) (get-in (current) [:boxes ${B.figuration} :data])))`);
  check("the Code tab writes what was chosen, and reads it back the same", code === "true", code);
  // for another melody nothing is applied, and the melody that comes back finds its own
  const was = await cljs(page, row(B.cadence, ":rows"));
  await cljs(page, `(tree! ${from} [:piece {:key "C major"} ${v("melody", "g5 g5 f5 f5 e5 d5 d5 c5")}])`);
  // (until the tree is sent, 30 ms later, the box still says the row it had)
  const other = await until(page, row(B.cadence, ":rows"), (y) => y !== "nil" && y !== was, 40000);
  const star = await cljs(page, `(:chosen ${st(B.cadence)})`);
  await cljs(page, "(undo)");
  const again = await until(page, row(B.cadence, ":rows"), (y) => y === was, 40000);
  check("another melody starts from its own ★; the one before, back, has what was chosen for it", star === "0" && other !== was && again === was && (await data(B.cadence)) === kept.cadence, `${other} ${star} · ${again}`);
  // what comes by a line is played, not written
  const line = await mk("msg [:choose 0]", 12600, 900);
  await cljs(page, `(connect ${line} 0 ${B.cadence} 0) (send! ${line} :bang)`);
  const played = await until(page, `(:chosen ${st(B.cadence)})`, (y) => y === "0");
  await page.waitForTimeout(100);
  check("a choice that comes by a line is not written: the data stay as they were", played === "0" && (await data(B.cadence)) === kept.cadence, played);
  // the text says something else: what it does not touch stays
  await cljs(page, `(text! ${B.figuration} "cac figuration 1")`);
  const lv = await until(page, `(let [s ${st(B.figuration)}] (when (:got s) [(:level (second (last-shown ${B.figuration}))) (:hold s) (count (:fixed s))]))`, (y) => y !== "nil", 20000);
  check("a level written in the box after one was pressed: the text's; what was fixed by hand stays", lv === "[1 [] 1]", lv);
  await cljs(page, `(do ${[line, from, dux, ro, two, con, ...Object.values(B)].map((b) => `(delete ${b})`).join(" ")})`);
  }
  // a melody in measures, with its name and its text: what cac writes over the chain keeps them (#323)
  {
    const mk = async (t, y) => (await cljs(page, `(box "${t}" 13400 ${y})`)).trim();
    const from = await mk("tree", 100), ops = [], bars = `[:measure {:meter [2 4]} [:rest {:dur 1}] [:note {:pitch "e4" :dur 1 :syl "Lo"}]] [:measure [:note {:pitch "g4" :dur 1}] [:note {:pitch "b4" :dur 1 :syl "xot"}]] [:measure [:note {:pitch "a4" :dur 1}] [:note {:pitch "g4" :dur 1}]] [:measure [:note {:pitch "f#4" :dur 1}] [:note {:pitch "e4" :dur 1}]]`;
    for (const [i, t] of ["cac cadence", "cac bass", "cac inner", "cac figuration 2"].entries()) ops.push([await mk(t, 250 + i * 400), await mk("tree", 400 + i * 400)]);
    await cljs(page, `(tree! ${from} [:voice {:name "veu" :lang "ca" :key "E minor" :tempo 56} ${bars}])`);
    for (const [i, [b, t]] of ops.entries()) await cljs(page, `(do (connect ${i ? ops[i - 1][0] : from} 0 ${b} 0) (connect ${b} 0 ${t} 0))`);
    await cljs(page, `(send! ${from} :bang)`);
    for (const [i, [, t]] of ops.entries()) {
      const want = `[${i < 2 ? '["veu" "bass"]' : '["veu" "alto" "tenor" "bass"]'} #{4} ["Lo" "xot"] 56 [] 8]`;
      const got = await until(page, `(let [t (or (get-in (preview) [:boxes ${t} :data :tree]) (tree-data ${t})) vs (mt/voices-of t)] [(mapv #(:name (second %)) vs) (set (map #(count (mt/measures-of %)) vs)) (vec (keep :syl (mt/events t))) (:tempo (second t)) (mt/problems t) (mt/duration t)])`, (x) => x === want, 25000);
      check(`${["cac cadence", "cac bass", "cac inner", "cac figuration"][i]}: a melody in measures: they, its name, its text and its tempo stay`, got === want, got);
    }
    await cljs(page, `(send! ${ops[3][0]} [:hold ["soprano" "bass"]])`);
    const held = await until(page, `(:hold (second (last-shown ${ops[3][0]})))`, (x) => x === '["veu" "bass"]');
    check("... and the melody still answers to its part, soprano", held === '["veu" "bass"]', held);
    await cljs(page, `(do ${[from, ...ops.flat()].map((b) => `(delete ${b})`).join(" ")})`);
  }
  // the parallels between the melody and the bass, in four voices: a melody given is not asked how it goes, but these are said
  {
    const j = (await cljs(page, '(box "cac judge" 13800 100)')).trim(), v = (name, ps) => `[:voice {:name "${name}"} ${ps.split(" ").map((p) => `[:note {:pitch "${p}" :dur 1}]`).join(" ")}]`;
    await cljs(page, `(send! ${j} [:piece {:key "C"} ${v("soprano", "c5 d5 e5 e5")} ${v("alto", "g4 f4 g4 g4")} ${v("tenor", "e4 a3 c4 c4")} ${v("bass", "c3 d3 e3 c3")}])`);
    const said = await until(page, `(str (:sub (second (last-shown ${j}))))`, (x) => /unit 2/.test(x), 20000);
    check("cac judge: parallel octaves between the melody and the bass are said", /✗ unit 2: parallel octaves \(the soprano and the bass\)/.test(said), said);
    await cljs(page, `(delete ${j})`);
  }
}
