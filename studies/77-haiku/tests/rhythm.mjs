// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 77 · the rhythm tree's tests (discussion #536, step 4): the haiku in Bekku's slots and as its morae,
// Odyssey 1.1's feet, Seikilos's song in its two bars of 6/8 and the stele's distich, written as the tree's :voice of
// :measure s with :rtm shares and the notes they take, each with its syllable; every line's shares filling its meter,
// every unit sung once.
// In Node: node -e 'import("./studies/77-haiku/tests/rhythm.mjs").then(async m => process.exit(m.report(await m.run())))'
import { loadLanguage, languageUrl } from "../kairotic/language.mjs";
import { prosodyOf } from "../kairotic/prosody.mjs";
import { rhythmOf } from "../kairotic/rhythm.mjs";
import { TEXTS } from "../../74-aoidos/kairotic/aoidos.mjs";

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const HAIKU = "furu ike ya / kawazu tobikomu / mizu no oto";
// (a share's eighths, a rest's negative; a group's weight)
const flat = (sh) => sh.flatMap((x) => (Array.isArray(x) ? flat(x[1]) : [x]));
const weight = (sh) => sh.reduce((a, x) => a + (Array.isArray(x) ? x[0] : Math.abs(x)), 0);

export async function run() {
  const results = [], notes = [];
  const t = (what, ok) => results.push([what, !!ok]);
  const J = prosodyOf(await loadLanguage(languageUrl("ja"))), G = prosodyOf(await loadLanguage(languageUrl("grc")));

  // the haiku
  const h = rhythmOf(J, HAIKU, { metre: "bekku" });
  t("the haiku in Bekku's slots: three measures of 8/8 in four beats of two", h.lines.map((l) => l.meter).join() === "8/8[2+2+2+2],8/8[2+2+2+2],8/8[2+2+2+2]");
  t("its shares: the morae and the rests, a beat of rests one rest", same(h.lines.map((l) => l.shares), [
    [[2, [1, 1]], [2, [1, 1]], [2, [1, -1]], -2],
    [[2, [1, 1]], [2, [1, 1]], [2, [1, 1]], [2, [1, -1]]],
    [[2, [1, 1]], [2, [1, 1]], [2, [1, -1]], -2]]));
  t("as the tree writes it: the notes the :rtm takes in turn, each with its syllable", h.edn.startsWith('[:voice {:lang "ja"} [:measure {:meter "8/8[2+2+2+2]"} [:rtm {:shares [[2 [1 1]] [2 [1 1]] [2 [1 -1]] -2] :pitches [[:note {:pitch "b4" :syl "fu" :wordpos :i :accent :L}] [:note {:pitch "b4" :syl "ru" :wordpos :m :accent :H}] [:note {:pitch "b4" :syl "i" :wordpos :m :accent :H}] [:note {:pitch "b4" :syl "ke" :wordpos :t :accent :H}] [:note {:pitch "b4" :syl "ya" :accent :H :lend true}]]}]]'));
  // what prosody knows of each syllable (#536): its accent, its quantity, the line's end; the voice's language
  const syls = (r) => r.tree.slice(2).flatMap((m) => m[2][1].pitches.map((n) => n[1]).filter((a) => a.syl));
  const hs = syls(h);
  t("the haiku's accents, Tokyo's pitch a mora (L/H, the kernel's mora :kernel): to-bi-ko-mu L H kernel L; o-to L kernel",
    hs.slice(8, 12).map((a) => a.accent).join(" ") === ":L :H :kernel :L" && hs.slice(15).map((a) => a.accent).join(" ") === ":L :kernel");
  t("... each line's last mora ends it (:lend), and only those", hs.filter((a) => a.lend).map((a) => a.syl).join() === "ya,mu,to" && hs.every((a) => !a.qty));
  const os = syls(rhythmOf(G, TEXTS.odyssey.text, { metre: "hexameter" }));
  t("Odyssey 1.1: ἄν acute and long, δρα short and unaccented; the voice in Greek (grc)",
    os[0].accent === ":acute" && os[0].qty === ":long" && !os[1].accent && os[1].qty === ":short" && rhythmOf(G, "μῆνιν", {}).tree[1].lang === "grc");
  const long = rhythmOf(J, "tōkyō", { metre: "morae" }).tree[2][2][1].pitches;
  t("a long vowel's second mora sings on (no syllable of its own)", long.length === 4 && long[1][1].syl === undefined && long[0][1].syl === "tō");
  const m = rhythmOf(J, HAIKU, { metre: "morae" });
  t("as its morae: 5/8, 7/8, 5/8, one share each", m.lines.map((l) => l.meter).join() === "5/8,7/8,5/8" && m.lines.every((l) => l.shares.every((s) => s === 1)));

  // Greek
  const o = rhythmOf(G, TEXTS.odyssey.text, { metre: "hexameter" });
  t("Odyssey 1.1: 24/8 in six feet, five dactyls and a spondee", o.lines[0].meter === "24/8[4+4+4+4+4+4]" &&
    same(o.lines[0].shares, [[4, [2, 1, 1]], [4, [2, 1, 1]], [4, [2, 1, 1]], [4, [2, 1, 1]], [4, [2, 1, 1]], [4, [2, 2]]]));
  const s = rhythmOf(G, TEXTS.seikilos.text, { metre: "seikilos" });
  t("Seikilos's song: four lines of 12/8 in two bars of six", s.lines.every((l) => l.meter === "12/8[6+6]"));
  t("its rhythm as the stele has it", same(s.lines.map((l) => flat(l.shares)), [[1, 2, 3, 3, 3], [2, 1, 1, 2, 1, 2, 3], [1, 1, 1, 1, 2, 1, 2, 3], [1, 1, 1, 1, 1, 1, 1, 2, 3]]));
  const d = rhythmOf(G, TEXTS.stele.text, { metre: ["hexameter", "pentameter"] });
  t("the stele's distich: a hexameter and a pentameter (its half-feet single shares)", d.lines[0].meter === "24/8[4+4+4+4+4+4]" && d.lines[1].meter === "20/8[4+4+2+4+4+2]");

  // every line: the shares fill the meter, the groups weigh what the meter says, each unit once
  let lines = 0, bad = 0;
  const all = [[J, HAIKU, "bekku"], [J, HAIKU, "morae"], ...Object.values(TEXTS).map((x) => [G, x.text, x.metre])];
  for (const [E, text, metre] of all) {
    const r = rhythmOf(E, text, { metre });
    for (const l of r.lines) {
      lines++;
      const total = Number(l.meter.split("/")[0]);
      const sung = flat(l.shares).filter((x) => x > 0).length;
      if (l.error || weight(l.shares) !== total || flat(l.shares).reduce((a, x) => a + Math.abs(x), 0) !== total || sung !== l.units.length) bad++;
    }
  }
  t(`every line's shares fill its meter and sing each unit once (${lines} lines)`, bad === 0);
  t("a line that does not fit its metre is said so, and left out of the tree", rhythmOf(J, "kawazu tobikomu mizu", { metre: "bekku" }).lines[0].error && rhythmOf(J, "kawazu tobikomu mizu", { metre: "bekku" }).tree.length === 2);
  const pm = rhythmOf(J, "furu ike ya / mizu no oto", { pitches: "e4 g4 a4" });
  t("a melody given: its pitches in turn, on from line to line", pm.tree[2][2][1].pitches.map((n) => n[1].pitch).join(" ") === "e4 g4 a4 e4 g4" &&
    pm.tree[3][2][1].pitches[0][1].pitch === "a4");
  notes.push("haiku: " + h.edn);
  notes.push("Seikilos: " + s.lines.map((l) => JSON.stringify(l.shares)).join(" / "));
  return { results, notes };
}

export function report({ results, notes }) {
  const bad = results.filter((r) => !r[1]);
  for (const [w, ok] of results) console.log((ok ? "  ok   " : "  FAIL ") + w);
  for (const n of notes) console.log("  · " + n);
  console.log(`${results.length - bad.length} / ${results.length} passed`);
  return bad.length ? 1 : 0;
}
