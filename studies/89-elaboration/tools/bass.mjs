// SPDX-License-Identifier: MPL-2.0
// GENERATED from tools/bass.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from '../kairotic/squint-core.mjs';
import { chorales, heldOut } from './corpus.mjs';
import * as plan from '../kairotic/plan.mjs';
import * as b from '../kairotic/bass.mjs';
import * as core from '../kairotic/core.mjs';
import { tables } from '../kairotic/cadence_tables.mjs';
import { bassMovesOf } from '../../76-continuo/kairotic/under.mjs';
import * as s from '../kairotic/schemata.mjs';
import * as pm from '../../../packages/cac/assets/partimento.mjs';
var argv = process.argv;
var arg_after = function (flag) {
const i_1 = argv.indexOf(flag);
if ((i_1 > 0)) {
return squint_core.nth(argv, (i_1 + 1));
};

};
var all_QMARK_ = argv.includes("--all");
var limit = (() => {
const temp__23135__auto___1 = arg_after("--limit");
if (squint_core.truth_(temp__23135__auto___1)) {
const n_2 = temp__23135__auto___1;
return Number(n_2);
} else {
return Infinity};

})();
var only = (() => {
const temp__23171__auto___1 = arg_after("--chorales");
if (squint_core.truth_(temp__23171__auto___1)) {
const cs_2 = temp__23171__auto___1;
return squint_core.mapv(Number, cs_2.split(","));
};

})();
var chosen = squint_core.vec(squint_core.filterv((function (_PERCENT_1) {
if (squint_core.truth_(only)) {
return only.includes(squint_core.get(_PERCENT_1, "chorale"))} else {
const or_1_2 = all_QMARK_;
if (squint_core.truth_(or_1_2)) {
return or_1_2} else {
return heldOut(squint_core.get(_PERCENT_1, "chorale"))};
};

}), chorales()).slice(0, limit));
var skeletons = s.skeletons(pm);
var pc = function (m) {
return squint_core.mod(m, 12);

};
var trait_names = ["chromatic", "applied", "leaps", "octaves", "contrary", "parallel", "range", "pcs"];
var sources = ["bridge", "schema", "applied", "counterpoint", "Bach"];
var figure_QMARK_ = function (src) {
return src.startsWith("counterpoint/");

};
var first_of = function (alts, f) {
const i_1 = alts.findIndex((function (_PERCENT_1) {
return f(squint_core.get(squint_core.get(_PERCENT_1, "cand"), "source"));

}));
if ((i_1 >= 0)) {
return i_1;
};

};
var phrase_row = function (pr, out, e, i, p) {
const alts_1 = squint_core.get(e, "alternatives");
const a_2 = squint_core.get(alts_1, squint_core.get(e, "chosen"));
const cad_3 = squint_core.nth(squint_core.get(squint_core.get(out, "chosen"), "cadences"), i, null);
if (squint_core.not(((squint_core.truth_(a_2)) ? (cad_3) : (a_2)))) {
return ({"none": squint_core.get(p, "id")})} else {
const line_4 = squint_core.get(squint_core.get(a_2, "cand"), "bass");
const bach_5 = squint_core.mapv((function (_PERCENT_1) {
return squint_core.nth(_PERCENT_1, 3);

}), squint_core.get(p, "satb"));
const q_6 = b.quarters(squint_core.count(line_4), (() => {
const or_7_8 = squint_core.get(cad_3, "hold");
if (squint_core.truth_(or_7_8)) {
return or_7_8} else {
return 0};

})());
const bi_9 = first_of(alts_1, (function (_PERCENT_1) {
return (_PERCENT_1 === "bridge");

}));
const si_10 = first_of(alts_1, (function (_PERCENT_1) {
if (!(_PERCENT_1 === "bridge")) {
if (!(_PERCENT_1 === "join")) {
if (squint_core.not(figure_QMARK_(_PERCENT_1))) {
return squint_core.not(_PERCENT_1.endsWith("+applied"))} else {
return false}} else {
return false}} else {
return false};

}));
const ai_11 = first_of(alts_1, (function (_PERCENT_1) {
return _PERCENT_1.endsWith("+applied");

}));
const fi_12 = first_of(alts_1, figure_QMARK_);
const traits_of_13 = (function (_PERCENT_1) {
if (squint_core.truth_(_PERCENT_1)) {
return squint_core.get(squint_core.get(squint_core.nth(alts_1, _PERCENT_1), "cand"), "traits");
};

});
const inside_14 = squint_core.every_QMARK_((function (_PERCENT_1) {
return (pc(squint_core.nth(bach_5, squint_core.nth(q_6, _PERCENT_1))) === squint_core.nth(squint_core.get(cad_3, "abs"), _PERCENT_1));

}), [0, 1, 2]);
const before_15 = squint_core.range(squint_core.nth(q_6, 0));
return ({"inside": inside_14, "kept-ante": (pc(squint_core.nth(line_4, squint_core.nth(q_6, 0))) === squint_core.nth(squint_core.get(cad_3, "abs"), 0)), "family": squint_core.count(b.family(squint_core.nth(squint_core.get(pr, "steps"), 1), ({"given": squint_core.get(pr, "given"), "fixed": squint_core.get(out, "chosen"), "index": i}), p, cad_3)), "figure-rank": ((squint_core.truth_(fi_12)) ? ((fi_12 + 1)) : (null)), "bach-drawn": ((inside_14) ? (squint_core.boolean$(squint_core.some((function (x) {
return squint_core.every_QMARK_((function (p__83) {
const vec___16_19 = p__83;
const t_20 = squint_core.nth(vec___16_19, 0, null);
const m_21 = squint_core.nth(vec___16_19, 1, null);
return (m_21 === squint_core.nth(bach_5, t_20));

}), squint_core.map_indexed(squint_core.vector, squint_core.get(squint_core.get(x, "cand"), "bass")));

}), alts_1))) : (inside_14)), "same-pc": ((inside_14) ? (squint_core.count(squint_core.filter((function (_PERCENT_1) {
return (pc(squint_core.nth(line_4, _PERCENT_1)) === pc(squint_core.nth(bach_5, _PERCENT_1)));

}), before_15))) : (0)), "quarters": ((inside_14) ? (squint_core.count(before_15)) : (0)), "same-note": ((inside_14) ? (squint_core.count(squint_core.filter((function (_PERCENT_1) {
return (squint_core.nth(line_4, _PERCENT_1) === squint_core.nth(bach_5, _PERCENT_1));

}), before_15))) : (0)), "loose": squint_core.boolean$(squint_core.get(squint_core.get(a_2, "cand"), "loose")), "line": line_4, "bach": bach_5, "schema-rank": ((squint_core.truth_(si_10)) ? ((si_10 + 1)) : (null)), "figures": squint_core.vec(squint_core.distinct(squint_core.filter(figure_QMARK_, squint_core.map((function (_PERCENT_1) {
return squint_core.get(squint_core.get(_PERCENT_1, "cand"), "source");

}), alts_1)))), "remain": squint_core.get(e, "remain"), "traits": ({"bridge": traits_of_13(bi_9), "schema": traits_of_13(si_10), "applied": traits_of_13(ai_11), "counterpoint": traits_of_13(fi_12), "Bach": b.bach_traits(squint_core.get(squint_core.get(pr, "given"), "key"), squint_core.get(p, "satb"))})});
};

};
var chorale_rows = function (ch) {
const t0_1 = performance.now();
const pr_2 = b.problem(plan.problem(squint_core.get(ch, "key"), squint_core.get(ch, "phrases"), tables));
const __3 = (squint_core.get(pr_2, "given")["partimento"] = pm);
const __4 = (squint_core.get(pr_2, "given")["skeletons"] = skeletons);
const out_5 = core.solve(pr_2, ({"weights": ({}), "off": []}), ({}));
const ms_6 = (performance.now() - t0_1);
const steps_7 = squint_core.filterv((function (_PERCENT_1) {
return ("bass" === squint_core.get(_PERCENT_1, "step"));

}), squint_core.get(out_5, "trace"));
const chosen_lines_8 = squint_core.mapv((function (_PERCENT_1) {
return squint_core.get(squint_core.get(squint_core.get(squint_core.get(_PERCENT_1, "alternatives"), squint_core.get(_PERCENT_1, "chosen")), "cand"), "bass");

}), steps_7);
const joins_9 = squint_core.vec(squint_core.lazy((function* () {
for (let G__10 of squint_core.iterable(squint_core.range((squint_core.count(chosen_lines_8) - 1)))) {
const i_11 = G__10;
const l_12 = squint_core.nth(chosen_lines_8, i_11);
const r_13 = squint_core.nth(chosen_lines_8, (i_11 + 1));
if (squint_core.truth_(((squint_core.truth_(l_12)) ? (r_13) : (l_12)))) {
yield [b.join_class(squint_core.last(l_12), squint_core.first(r_13)), b.join_class(squint_core.nth(squint_core.last(squint_core.get(squint_core.nth(squint_core.get(ch, "phrases"), i_11), "satb")), 3), squint_core.nth(squint_core.first(squint_core.get(squint_core.nth(squint_core.get(ch, "phrases"), (i_11 + 1)), "satb")), 3))];}
}
return null;

})));
const rows_14 = squint_core.vec(squint_core.map_indexed((function (i, e) {
return phrase_row(pr_2, out_5, e, i, squint_core.nth(squint_core.get(ch, "phrases"), i));

}), steps_7));
process.stderr.write(".");
return ({"ms": ms_6, "joins": joins_9, "rows": rows_14});

};
var runs = squint_core.mapv(chorale_rows, chosen);
var rows = squint_core.vec(squint_core.mapcat("rows", runs));
var lined = squint_core.filterv("line", rows);
var joins = squint_core.vec(squint_core.mapcat("joins", runs));
var total = function (f, xs) {
return squint_core.reduce(squint_core._PLUS_, 0, squint_core.map(f, xs));

};
var f1 = function (x) {
return x.toFixed(1);

};
var per = function (x) {
return f1((x / squint_core.count(lined)));

};
var trait_sums = function (k) {
const ts_1 = squint_core.keep((function (_PERCENT_1) {
return squint_core.get(squint_core.get(_PERCENT_1, "traits"), k);

}), lined);
return ({"n": squint_core.count(ts_1), "sum": squint_core.into(({}), squint_core.map((function (x) {
return [x, total((function (_PERCENT_1) {
const or_2_3 = squint_core.get(_PERCENT_1, x);
if (squint_core.truth_(or_2_3)) {
return or_2_3} else {
return 0};

}), ts_1)];

}), trait_names))});

};
let n_ch84 = squint_core.count(chosen);
let none85 = squint_core.filterv("none", rows);
let n86 = squint_core.count(lined);
let me87 = squint_core.get(squint_core.apply(bassMovesOf, squint_core.mapv("line", lined)), "pct");
let mb88 = squint_core.get(squint_core.apply(bassMovesOf, squint_core.mapv("bach", lined)), "pct");
let rng89 = (function (_PERCENT_1) {
return (squint_core.apply(squint_core.max, _PERCENT_1) - squint_core.apply(squint_core.min, _PERCENT_1));

});
let in90 = squint_core.filterv("inside", lined);
let qs91 = total("quarters", in90);
let schema92 = squint_core.keep("schema-rank", lined);
let figured93 = squint_core.keep("figure-rank", lined);
let je94 = squint_core.frequencies(squint_core.map(squint_core.first, joins));
let jb95 = squint_core.frequencies(squint_core.map(squint_core.second, joins));
let nj96 = squint_core.count(joins);
let figures97 = squint_core.sort_by((function (_PERCENT_1) {
return (-(squint_core.second(_PERCENT_1)));

}), squint_core.frequencies(squint_core.mapcat("figures", lined)));
squint_core.println(`${"\n"}${n_ch84??''}${" chorales"}${((squint_core.truth_(all_QMARK_)) ? ("") : (" (held out)"))??''}${", "}${squint_core.count(rows)??''}${" phrases, the cheapest of everything (no draw); "}${(total("ms", runs) / n_ch84 / 1000).toFixed(1)??''}${" s a chorale"}`);
squint_core.println(`${"no line: "}${squint_core.count(none85)??''}${" ("}${squint_core.mapv("none", none85).join(", ")??''}${"); chords freed (no line under step 1's chords): "}${squint_core.count(squint_core.filter("loose", lined))??''}${"; lines a phrase: "}${per(total("remain", lined))??''}`);
squint_core.println(`${"before the cadence: step 1's bass kept in "}${f1(((100 * squint_core.count(squint_core.filter("kept-ante", lined))) / n86))??''}${" % (family of "}${per(total("family", lined))??''}${" notes on average)"}`);
squint_core.println("moves      engine  Bach");
for (let G__1 of squint_core.iterable(["held", "step", "third", "wider"])) {
const k_2 = G__1;
squint_core.println(`${"  "}${k_2.padEnd(8)??''}${" "}${f1(squint_core.get(me87, k_2)).padStart(6)??''}${" "}${f1(squint_core.get(mb88, k_2)).padStart(6)??''}${" %"}`)
};
squint_core.println(`${"range (semitones) "}${per(total((function (_PERCENT_1) {
return rng89(squint_core.get(_PERCENT_1, "line"));

}), lined))??''}${" / "}${per(total((function (_PERCENT_1) {
return rng89(squint_core.get(_PERCENT_1, "bach"));

}), lined))??''}${"; lowest "}${per(total((function (_PERCENT_1) {
return squint_core.apply(squint_core.min, squint_core.get(_PERCENT_1, "line"));

}), lined))??''}${" / "}${per(total((function (_PERCENT_1) {
return squint_core.apply(squint_core.min, squint_core.get(_PERCENT_1, "bach"));

}), lined))??''}${"; highest "}${per(total((function (_PERCENT_1) {
return squint_core.apply(squint_core.max, squint_core.get(_PERCENT_1, "line"));

}), lined))??''}${" / "}${per(total((function (_PERCENT_1) {
return squint_core.apply(squint_core.max, squint_core.get(_PERCENT_1, "bach"));

}), lined))??''}${" (MIDI)"}`);
squint_core.println(`${"where the cadence is Bach's ("}${squint_core.count(in90)??''}${" phrases), before it: same pitch class "}${f1(((100 * total("same-pc", in90)) / qs91))??''}${" %, same note "}${f1(((100 * total("same-note", in90)) / qs91))??''}${" %; his whole line among the lines drawn: "}${squint_core.count(squint_core.filter("bach-drawn", in90))??''}`);
squint_core.println(`${"lines through a schema in "}${squint_core.count(schema92)??''}${" phrases (the first of them "}${f1((squint_core.apply(squint_core._PLUS_, schema92) / squint_core.max(1, squint_core.count(schema92))))??''}${".º on average)"}`);
squint_core.println(`${"across the fermata ("}${nj96??''}${" joins), engine / Bach %: "}${squint_core.mapv((function (k) {
return `${k??''}${" "}${f1(((100 * (k in je94 ? je94[k] : 0)) / nj96))??''}${" / "}${f1(((100 * (k in jb95 ? jb95[k] : 0)) / nj96))??''}`;

}), ["same", "octave", "step", "third", "fourth-fifth", "sixth-seventh", "wider"]).join(", ")??''}`);
squint_core.println(`${"lines carrying a figure of counterpoint in "}${squint_core.count(figured93)??''}${" phrases (the first of them "}${f1((squint_core.apply(squint_core._PLUS_, figured93) / squint_core.max(1, squint_core.count(figured93))))??''}${".º on average); phrases with each: "}${squint_core.mapv((function (p__98) {
const vec___3_6 = p__98;
const k_7 = squint_core.nth(vec___3_6, 0, null);
const v_8 = squint_core.nth(vec___3_6, 1, null);
return `${k_7.replace("counterpoint/", "")??''}${" "}${v_8??''}`;

}), figures97).join(", ")??''}`);
squint_core.println(`${"traits a phrase    "}${squint_core.mapv((function (_PERCENT_1) {
return _PERCENT_1.padStart(9);

}), trait_names).join("")??''}`);
for (let G__9 of squint_core.iterable(sources)) {
const k_10 = G__9;
const map___11_13 = trait_sums(k_10);
const map___11_14 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___11_13))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___11_13))) ? (map___11_13) : (squint_core.seq_to_map_for_destructuring(map___11_13)))) : (map___11_13));
const tn_15 = squint_core.get(map___11_14, "n");
const ts_16 = squint_core.get(map___11_14, "sum");
squint_core.println(`${"  "}${((G__99, G__100)=>(G__100 in G__99 ? G__99[G__100] : k_10))(({"bridge": "bridge, cheapest", "schema": "schema, cheapest", "applied": "+ applied, cheapest", "counterpoint": "figure, cheapest"}), k_10).padEnd(20)??''}${squint_core.mapv((function (_PERCENT_1) {
return (squint_core.get(ts_16, _PERCENT_1) / squint_core.max(1, tn_15)).toFixed(2).padStart(9);

}), trait_names).join("")??''}${"  ("}${tn_15??''}${" phrases)"}`)
};

export { total, sources, trait_names, lined, trait_sums, first_of, arg_after, limit, runs, skeletons, chorale_rows, chosen, joins, f1, figure_QMARK_, per, argv, rows, phrase_row, only, all_QMARK_, pc }
