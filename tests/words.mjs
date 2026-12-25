// SPDX-License-Identifier: MPL-2.0
// @kairotic/melopoeia's text box in the app (discussion #536): a text in, a tree out whose notes carry their
// syllables, the right outlet its lines; another meter reads it again; German, a quarter a syllable.
// In the app loaded by tests/browser.mjs with a local work open. check(label, ok, detail).
// (Its engine, against Study 77's, is tested in Node: tests/melopoeia.mjs.)
import { cljs } from "./gestures.mjs";

const until = async (page, src, ok, ms = 8000) => {
  const t0 = Date.now(); let got;
  while (Date.now() - t0 < ms) { got = await cljs(page, src); if (ok(got)) return got; await page.waitForTimeout(100); }
  return got;
};

export async function words(page, check) {
  if ((await cljs(page, "(:mode @hist)")) !== ":local") { check("a local work is open for the text box tests", false); return; }
  await cljs(page, "(stop)");
  await cljs(page, `(comp/define! "wsink" {:io [1 0] :receive (fn [{:keys [value state]}] {:state (conj (or state []) value)})})`);
  const tx = (await cljs(page, '(box "text ja" 9900 100)')).trim();
  const loaded = await until(page, '(boolean (comp/lookup "text"))', (g) => g === "true", 20000);
  check("text brings @kairotic/melopoeia", loaded === "true", loaded);
  const tree = (await cljs(page, '(box "wsink" 9900 160)')).trim();
  const lines = (await cljs(page, '(box "wsink" 10100 160)')).trim();
  await cljs(page, `(connect ${tx} 0 ${tree} 0) (connect ${tx} 1 ${lines} 0)`);
  const state = (id) => `(get-in @eng/rt [:states ${id}])`;

  await cljs(page, `(send! ${tx} "furu ike ya / kawazu tobikomu / mizu no oto")`);
  const t = await until(page, `(last ${state(tree)})`, (x) => x.includes(":voice"), 15000);
  check("text ja: the haiku out as a tree", t.startsWith("[:voice"), t.slice(0, 200));
  check("... its notes carry their morae and pitch accent (the lyrics layer)", t.includes(':syl "fu"') && t.includes(":accent :H") && t.includes(":lend true"), t.slice(0, 300));
  check("... a tree the core reads: 17 sung morae", (await cljs(page, `(count (mt/sung-syllables (last ${state(tree)})))`)) === "17",
        await cljs(page, `(count (mt/sung-syllables (last ${state(tree)})))`));
  const ls = await cljs(page, `(mapv :text (last ${state(lines)}))`);
  check("... its three lines on the right", ls === '["furu ike ya" "kawazu tobikomu" "mizu no oto"]', ls);

  await cljs(page, `(send! ${tx} [:meter :morae])`);
  const m = await until(page, `(count ${state(tree)})`, (x) => x === "2", 8000);
  check("[:meter :morae]: the same text read again, mora by mora", m === "2" && (await cljs(page, `(not= (first ${state(tree)}) (last ${state(tree)}))`)) === "true", m);

  await cljs(page, `(send! ${tx} :languages)`);
  const langs = await until(page, `(mapv :id (last ${state(lines)}))`, (x) => x.includes("grc"), 8000);
  check(":languages: the languages there are, on the right", langs === '["de" "grc" "ja"]', langs);

  const de = (await cljs(page, '(box "text de" 10300 100)')).trim();
  const deTree = (await cljs(page, '(box "wsink" 10300 160)')).trim();
  await cljs(page, `(connect ${de} 0 ${deTree} 0) (connect ${de} 1 ${lines} 0)`);
  await cljs(page, `(send! ${de} "Ein feste Burg ist unser Gott")`);
  const burg = await until(page, `(last ${state(deTree)})`, (x) => x.includes(":voice"), 8000);
  check("text de: German, a quarter a syllable after an upbeat, each syllable with its class", burg.includes("[:rest {:dur 3}]") && burg.includes(':syl "fe"') && burg.includes(":accent :S") && burg.includes(":accent :F"), burg.slice(0, 300));
  await cljs(page, `(send! ${de} [:meter :iambic])`);
  const err = await until(page, `(last ${state(lines)})`, (x) => x.includes(":error"), 8000);
  check("... German has no meters, and says so", err.includes("no meters"), err);
  await cljs(page, `(send! ${de} "Christ lag in Todesbanden")`);
  const after = await until(page, `(last ${state(deTree)})`, (x) => x.includes(':syl "Christ"'), 8000);
  check("... and keeps none: the next text is read", after.includes(':syl "Christ"'), after.slice(0, 200));

  // prosody: a German line judged with German's weights, each clash's why on its note
  const de2 = (await cljs(page, '(box "text de" 10500 40)')).trim();
  const pr = (await cljs(page, '(box "prosody" 10500 100)')).trim();
  const prTree = (await cljs(page, '(box "wsink" 10500 160)')).trim();
  const prOut = (await cljs(page, '(box "wsink" 10700 160)')).trim();
  await cljs(page, `(connect ${de2} 0 ${pr} 0) (connect ${pr} 0 ${prTree} 0) (connect ${pr} 1 ${prOut} 0)`);
  await until(page, '(boolean (comp/lookup "prosody"))', (g) => g === "true", 20000);
  // (Herzlich tut mich verlangen: two clashes, S/Ue and S/U, where the line is read without its upbeat)
  await cljs(page, `(send! ${de2} "Herzlich tut mich verlangen")`);
  const n0 = await until(page, `(count (last ${state(prOut)}))`, (x) => /^\d+$/.test(x) && x !== "0", 10000);
  const claims = await cljs(page, `(last ${state(prOut)})`);
  check("prosody: the clashes of a German line, each with its rule, cost and why", Number(n0) > 0 && claims.includes(":stress-on-weaker") && claims.includes(":cost") && claims.includes(":why"), claims.slice(0, 300));
  const whys = await cljs(page, `(count (filter (fn [x] (and (vector? x) (= :note (first x)) (:why (second x)))) (tree-seq vector? seq (last ${state(prTree)}))))`);
  check("... the tree out with a why on each clashing note (the analysis layer)", Number(whys) > 0 && Number(whys) <= Number(n0), whys + " of " + n0);
  const kind = await cljs(page, `(:pair-kind (first (last ${state(prOut)})))`);
  const cost0 = await cljs(page, `(reduce + (map :cost (last ${state(prOut)})))`);
  await cljs(page, `(send! ${pr} [:pair ${kind.replace(/^\[|\]$/g, "").split(" ").join(" ")} 0])`);
  const cost1 = await until(page, `(reduce + (map :cost (last ${state(prOut)})))`, (x) => x !== cost0, 6000);
  check("... a kind of clash weighed 0 is no clash: the cost falls", Number(cost1) < Number(cost0), `${kind}: ${cost0} → ${cost1}`);
  const kept = await cljs(page, `(pr-str (some (fn [[k w]] (when (= k ${kind}) w)) (:kinds (second (shown-flat ${pr})))))`);
  check("... and stays in the box at 0, to drag back up", kept === '"0"' || kept === "0", kept);
  // dragging it: the box's gesture, pressed on that weight, 30 px up
  const dragged = await cljs(page, `(let [d (comp/lookup "prosody") sh (second (shown-flat ${pr})) i (first (keep-indexed (fn [i [k _]] (when (= k ${kind}) i)) (:kinds sh)))] ((:gesture d) {:hit i :dy -30 :start sh :shown sh}))`);
  check("... dragged up, it weighs more", dragged.endsWith(" 0.3]"), dragged);
  // a score after it, with its analysis: each clashing note red, its why on hover
  const tb = (await cljs(page, '(box "score" 10500 260)')).trim();
  await cljs(page, `(connect ${pr} 0 ${tb} 0) (show-layers ${tb} :analysis :lyrics) (send! ${pr} :bang)`);
  const marked = await page.waitForFunction((id) => {
    const els = [...document.querySelectorAll(`.score-slot[data-box="${id}"] .judged`)];
    return els.length ? els.map((e) => [e.style.getPropertyValue("--judged"), (e.querySelector("title") || {}).textContent || ""]) : null;
  }, tb.slice(1), { timeout: 15000 }).then((h) => h.jsonValue(), () => []);
  check("... a score marks each clashing note red, the stronger the more it costs, its why on hover",
        marked.length > 0 && marked.length <= Number(n0) && marked.every(([j, w]) => Number(j) >= 0.35 && Number(j) <= 1 && w.includes("more prominent")) && marked.some(([j]) => Number(j) === 1),
        JSON.stringify(marked).slice(0, 300));
  // a why with no cost (cac judge's) is drawn as before
  const jt = (await cljs(page, '(box "tree" 10900 100)')).trim();
  await cljs(page, `(tree! ${jt} [:voice [:measure {:meter [4 4]} [:note {:pitch "c4" :dur 4 :why "parallel fifths"}]]])`);
  await cljs(page, `(disconnect ${pr} 0 ${tb} 0) (connect ${jt} 0 ${tb} 0)`);
  const judged = await page.waitForFunction((id) => {
    const els = [...document.querySelectorAll(`.score-slot[data-box="${id}"] .judged`)];
    return els.length === 1 && (els[0].querySelector("title") || {}).textContent === "parallel fifths" ? els[0].style.getPropertyValue("--judged") : null;
  }, tb.slice(1), { timeout: 8000 }).then((h) => h.jsonValue(), () => "none");
  check("... a why with no cost (a rule cac judge finds broken): red at full strength, its why on hover", judged === "1", judged);
  await cljs(page, `(delete ${tb} ${jt})`);
  await cljs(page, `(send! ${pr} :reset)`);
  const cost2 = await until(page, `(reduce + (map :cost (last ${state(prOut)})))`, (x) => x === cost0, 6000);
  check("... :reset: the language's weights again", cost2 === cost0, cost2);
  await cljs(page, `(delete ${de2} ${pr} ${prTree} ${prOut})`);
  // aoidos: a Greek line sung, the most likely melody first, another drawn on bang
  const ao = (await cljs(page, '(box "aoidos grc hexameter" 10900 300)')).trim();
  const aoTree = (await cljs(page, '(box "wsink" 10900 360)')).trim();
  const aoInfo = (await cljs(page, '(box "wsink" 11100 360)')).trim();
  await cljs(page, `(connect ${ao} 0 ${aoTree} 0) (connect ${ao} 1 ${aoInfo} 0)`);
  await cljs(page, `(send! ${ao} "ἄνδρα μοι ἔννεπε, μοῦσα, πολύτροπον, ὃς μάλα πολλὰ")`);
  const sung = await until(page, `(last ${state(aoTree)})`, (x) => x.includes(":voice"), 30000);
  const info = await cljs(page, `(last ${state(aoInfo)})`);
  check("aoidos: a Greek line sung, each syllable under its note", sung.includes(':syl "ἄν"') && sung.includes(":accent :acute") && /:count "\d{6,}"/.test(info) && info.includes(":system"), info.slice(0, 200));
  const first = sung;
  await cljs(page, `(send! ${ao} :bang)`);
  const drawn = await until(page, `(count ${state(aoTree)})`, (x) => x === "2", 30000);
  const info2 = await cljs(page, `(last ${state(aoInfo)})`);
  check("... bang draws another, with its seed", drawn === "2" && /:seed \d+/.test(info2), info2.slice(0, 200));
  await cljs(page, `(send! ${ao} :best)`);
  await until(page, `(count ${state(aoTree)})`, (x) => x === "3", 30000);
  check("... :best: the most likely again", (await cljs(page, `(last ${state(aoTree)})`)) === first);
  const aoWhys = await cljs(page, `(count (filter (fn [x] (and (vector? x) (= :note (first x)) (:why (second x)))) (tree-seq vector? seq (last ${state(aoTree)}))))`);
  const broken = await cljs(page, `(reduce + (map (fn [a] (- (:applies a) (:kept a))) (:accent (last ${state(aoInfo)}))))`);
  check("... each accent rule not kept is a why on its syllable's note", Number(aoWhys) > 0 && Number(aoWhys) <= Number(broken), aoWhys + " notes, " + broken + " rules not kept");
  await cljs(page, `(send! ${ao} [:mode :dorian :E])`);
  const dor = await until(page, `(:system (last ${state(aoInfo)}))`, (x) => x.includes("dorian"), 30000);
  check("... [:mode :dorian :E]: a church mode", dor === '"E dorian"', dor);
  // from a text box's tree: the same text, sung
  const tg = (await cljs(page, '(box "text grc hexameter" 11300 300)')).trim();
  await cljs(page, `(connect ${tg} 0 ${ao} 0) (send! ${ao} [:tonos :lydian]) (send! ${tg} "ἄνδρα μοι ἔννεπε, μοῦσα, πολύτροπον, ὃς μάλα πολλὰ")`);
  const fromTree = await until(page, `(count ${state(aoTree)})`, (x) => Number(x) >= 5, 30000);
  check("... a text box's tree in: its text sung", (await cljs(page, `(last ${state(aoTree)})`)) === first, fromTree);
  // aoidos de: German in a key, in the chorales' style
  const ad = (await cljs(page, '(box "aoidos de" 11500 300)')).trim();
  const adTree = (await cljs(page, '(box "wsink" 11500 360)')).trim();
  const adInfo = (await cljs(page, '(box "wsink" 11700 360)')).trim();
  await cljs(page, `(connect ${ad} 0 ${adTree} 0) (connect ${ad} 1 ${adInfo} 0)`);
  await cljs(page, `(send! ${ad} [:key :em]) (send! ${ad} "Ein feste Burg ist unser Gott")`);
  const aoDe = await until(page, `(last ${state(adTree)})`, (x) => x.includes(":voice"), 30000);
  const deInfo = await cljs(page, `(last ${state(adInfo)})`);
  check("aoidos de: a German line sung in E minor, each syllable under its note, its stress on the strong beats", aoDe.includes(':syl "fe"') && aoDe.includes(":accent :S") && aoDe.includes("[:rest {:dur 3}]") && deInfo.includes('"E minor"'), deInfo.slice(0, 200));
  // sing~: aoidos's melody sung by Study 75's voice
  const sg = (await cljs(page, '(box "sing~" 10900 420)')).trim();
  const lvl = (await cljs(page, '(box "snapshot~ 100 peak" 10900 480)')).trim();
  await until(page, '(boolean (comp/lookup "sing~"))', (x) => x === "true", 20000);
  await cljs(page, `(connect ${sg} 0 ${lvl} 0)`);
  await cljs(page, "(play)");
  await cljs(page, `(connect ${ao} 0 ${sg} 0) (send! ${ao} :best)`);
  const sgState = (k) => `(${k} ${state(sg)})`;
  const rendered = await until(page, `(count ${sgState(":syllables")})`, (x) => x === "17", 120000);
  check("sing~: aoidos's line rendered by the voice, its 17 syllables with their phonemes",
    rendered === "17" && (await cljs(page, `(:phonemes (second ${sgState(":syllables")}))`)) === '["d" "r" "a"]', rendered + " " + await cljs(page, `(:error ${state(sg)})`));
  check("... as long as the line at its tempo, its first consonants before it",
    Number(await cljs(page, sgState(":duration"))) > 10, await cljs(page, sgState(":duration")));
  const peak = `(or (get-in @eng/rt [:states ${lvl}]) 0)`;
  await cljs(page, `(send! ${sg} :start)`);
  const p1 = await until(page, peak, (x) => Number(x) > 0.01, 8000);
  const now = await until(page, `(:text ${sgState(":now")})`, (x) => x.startsWith('"'), 5000);
  check("... :start sings it: the voice sounds, and the box shows the syllable sounding", Number(p1) > 0.01 && now.startsWith('"'), p1 + " " + now);
  await cljs(page, `(send! ${sg} :stop)`);
  const p0 = await until(page, peak, (x) => Number(x) < 0.001, 5000);
  check("... :stop stops it", Number(p0) < 0.001 && (await cljs(page, sgState(":now"))) === "nil", p0);
  await cljs(page, `(send! ${sg} [:pron :koine])`);
  const koine = await until(page, `(:pron ${state(sg)})`, (x) => x === '"koine"', 5000);
  await until(page, `(boolean (and (:syllables ${state(sg)}) (not (:waiting ${state(sg)}))))`, (x) => x === "true", 30000);
  check("... [:pron :koine]: sung again as in Seikilos's time (μοι with a y)", koine === '"koine"' && (await cljs(page, `(:phonemes (nth ${sgState(":syllables")} 2))`)) === '["m" "y"]',
        await cljs(page, `(:phonemes (nth ${sgState(":syllables")} 2))`));
  await cljs(page, `(send! ${sg} [:voice :bass])`);
  const bass = await until(page, `(:voice ${state(sg)})`, (x) => x === '"bass"', 5000);
  await until(page, `(boolean (and (:syllables ${state(sg)}) (not (:waiting ${state(sg)}))))`, (x) => x === "true", 30000);
  check("... [:voice :bass]: a larger voice, and [:voice :x] says which there are", bass === '"bass"' && (await cljs(page, `(send! ${sg} [:voice :x]) (:error ${state(sg)})`)).includes("soprano"));
  // a Japanese text box's tree: the haiku in morae
  const tj = (await cljs(page, '(box "text ja" 11300 420)')).trim();
  await cljs(page, `(disconnect ${ao} 0 ${sg} 0) (connect ${tj} 0 ${sg} 0) (send! ${tj} "furu ike ya / kawazu tobikomu / mizu no oto")`);
  const ja = await until(page, `(mapv (comp first :phonemes) ${sgState(":syllables")})`, (x) => x.startsWith('["ɸ"'), 60000);
  check("... a text ja tree: the haiku's morae as Tokyo Japanese sings them (fu ɸɯ, r ɾ)", ja.startsWith('["ɸ" "ɾ"'), ja + " " + await cljs(page, `(pr-str (dissoc ${state(sg)} :tree :sound :syllables))`));
  // aoidos in Japanese: the haiku sung in Koizumi's scales, and sung~ by the voice
  const aj = (await cljs(page, '(box "aoidos ja" 11500 300)')).trim();
  const ajTree = (await cljs(page, '(box "wsink" 11500 360)')).trim();
  const ajInfo = (await cljs(page, '(box "wsink" 11700 360)')).trim();
  await cljs(page, `(connect ${aj} 0 ${ajTree} 0) (connect ${aj} 1 ${ajInfo} 0) (send! ${aj} "furu ike ya / kawazu tobikomu / mizu no oto")`);
  const ajSung = await until(page, `(last ${state(ajTree)})`, (x) => x.includes(":voice"), 30000);
  const ajSys = await cljs(page, `(:system (last ${state(ajInfo)}))`);
  check("aoidos ja: the haiku sung in the in scale (miyako-bushi), each mora under its note", ajSung.includes(':syl "fu"') && ajSys.includes("miyako-bushi") && (await cljs(page, `(:count (last ${state(ajInfo)}))`)) === '"4388385324"', ajSys);
  await cljs(page, `(send! ${aj} [:scale :yo :D :equal])`);
  const yo = await until(page, `(:system (last ${state(ajInfo)}))`, (x) => x.includes("ritsu"), 30000);
  check("... [:scale :yo :D :equal]: another scale, tonic and tuning", yo.includes("ritsu (yo) on D") && yo.includes("equal"), yo);
  await cljs(page, `(disconnect ${tj} 0 ${sg} 0) (connect ${aj} 0 ${sg} 0) (send! ${aj} :best)`);
  const sungJa = await until(page, `(set (map :text ${sgState(":syllables")}))`, (x) => x.includes('"fu"'), 60000);
  check("... and sing~ sings its melody, in Japanese", sungJa.includes('"fu"') && (await cljs(page, `(first (:phonemes (first ${sgState(":syllables")})))`)) === '"ɸ"', sungJa.slice(0, 120));
  // German: a text de tree, sung as the stage pronounces it
  const td = (await cljs(page, '(box "text de" 11700 420)')).trim();
  await cljs(page, `(disconnect ${aj} 0 ${sg} 0) (connect ${td} 0 ${sg} 0) (send! ${td} "Ein feste Burg ist unser Gott")`);
  const deSung = await until(page, `(apply str (map (fn [y] (apply str (:phonemes y))) ${sgState(":syllables")}))`, (x) => x.includes("bʊrk"), 60000);
  check("... a text de tree: German as the stage sings it (b voiceless at the end, -er ər, s z before a vowel)", deSung === '"aɪnfɛstəbʊrkɪstʊnzərgɔt"', deSung);
  await cljs(page, "(stop)");
  await cljs(page, `(delete ${ao} ${aoTree} ${aoInfo} ${tg} ${sg} ${lvl} ${tj} ${aj} ${ajTree} ${ajInfo} ${td})`);
  await cljs(page, `(delete ${tx} ${tree} ${lines} ${de} ${deTree})`);
}
