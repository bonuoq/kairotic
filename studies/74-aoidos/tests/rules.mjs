// SPDX-License-Identifier: MPL-2.0
// Study 74 · aoidos: a style's own hard rules (discussion #536) — RULES's parameters, a rule off, a rule made soft (a
// cost, "rule-<id>", weighing RULE_WEIGHT), tried on Seikilos's song in the Iastian tonos. In the browser
// (tests/rules.html) and in Node:
//   node -e 'import("./studies/74-aoidos/tests/rules.mjs").then(async m => process.exit(m.report(await m.run())))'
import { aoidos, TEXTS, RULE_WEIGHT, RULES } from "../kairotic/aoidos.mjs";
import { fit } from "../kairotic/style.mjs";

const rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

export async function run() {
  const results = [], notes = [];
  const t = (what, ok) => results.push([what, !!ok]);
  const T = TEXTS.seikilos;
  const mk = (rules, more = {}) => aoidos({ text: T.text, metre: T.metre, system: T.system, final: T.final, rules, ...more });
  const base = mk(), n0 = base.count();
  t("no rules given, or {}: the engine's rules, the same melodies (the Greek style unchanged)", mk({}).count() === n0 && n0 === 45786887676467977169702651733325568672n);
  t("RULES names the rules a style may change; RULE_WEIGHT, a rule made soft, weighs 8", RULES.includes("melisma") && RULES.includes("final") && RULE_WEIGHT === 8);
  // parameters
  const one = mk({ melisma: { notes: 1 } }), U1 = one.engine({ temp: 0 });
  t("melisma {notes: 1}: fewer melodies, a note a syllable (two on a circumflex, which falls within it)",
    one.count() < n0 && one.pitchesOf(U1).every((ps, s) => ps.length === 1 || (ps.length === 2 && ps[1] < ps[0])));
  const wide = mk({ melisma: { within: 520 } });
  t("melisma {within: 520}: a melisma may move by a 4th too — more melodies", wide.count() > n0);
  t("final {approach: \"any\"}: the final reached by any interval — more melodies", mk({ final: { approach: "any" } }).count() > n0);
  t("final {degrees: [0]}: only the final itself, not its octave — no more melodies than the engine's", mk({ final: { degrees: [0] } }).count() <= n0);
  // off and soft
  const off = mk({ melisma: { off: true } }), soft = mk({ melisma: { soft: true } });
  t("melisma {off: true}: gone — more melodies", off.count() > n0);
  t("melisma {soft: true}: no longer a rule (the same melodies as off) but a cost, rule-melisma, weighing RULE_WEIGHT",
    soft.count() === off.count() && soft.weights["rule-melisma"] === RULE_WEIGHT && mk({ melisma: { soft: 3 } }).weights["rule-melisma"] === 3);
  t("... dear enough that the engine, at temperature 0, keeps it as the rule would", base.judge(soft.engine({ temp: 0 })) === null);
  const r = rng(3); let V = null;
  for (let i = 0; i < 50 && !V; i++) { const W = soft.engine({ temp: 3, r }); if (base.judge(W)) V = W; }
  const at = V && (() => { for (let k = 0; k < V.length; k++) { const w = base.why(V.slice(0, k), k, V[k]); if (w) return [k, w]; } })();
  t("... and hot, a melody breaking it pays rule-melisma (8) where the rule would refuse it",
    at && at[1].id === "melisma" && soft.costParts(V.slice(0, at[0]), V[at[0]])["rule-melisma"] === RULE_WEIGHT);
  if (at) notes.push(`a melisma broken at beat ${at[0]}: ${at[1].reason}`);
  // the fit: a rule made soft starts from RULE_WEIGHT, and stays there with nothing to say against it
  const F = fit([{ cands: [{ c: 0, f: { "rule-melisma": 0 } }, { c: 1, f: { "rule-melisma": 1 } }], obs: 0 }], { iters: 1 });
  t("fit: a rule made soft starts at RULE_WEIGHT", Math.abs(F.w["rule-melisma"] - RULE_WEIGHT) < 0.1);
  t("the style's rules and the spec's merged, the spec's last: a style {melisma: {notes: 1}}, the spec {melisma: {notes: 2}}",
    aoidos({ text: T.text, metre: T.metre, system: T.system, final: T.final, style: { rules: { melisma: { notes: 1 } } }, rules: { melisma: { notes: 2 } } }).count() > one.count());
  return { results, notes };
}

export function report({ results, notes }) {
  const bad = results.filter((r) => !r[1]);
  for (const [w, ok] of results) console.log((ok ? "  ok   " : "  FAIL ") + w);
  for (const n of notes) console.log("  · " + n);
  console.log(`${results.length - bad.length} / ${results.length} passed`);
  return bad.length ? 1 : 0;
}
