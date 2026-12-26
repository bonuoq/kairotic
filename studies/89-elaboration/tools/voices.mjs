// SPDX-License-Identifier: MPL-2.0
// GENERATED from tools/voices.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from '../kairotic/squint-core.mjs';
import { chorales, heldOut } from './corpus.mjs';
import * as plan from '../kairotic/plan.mjs';
import * as b from '../kairotic/bass.mjs';
import * as v from '../kairotic/voices.mjs';
import * as core from '../kairotic/core.mjs';
import { tables } from '../kairotic/cadence_tables.mjs';
import * as s from '../kairotic/schemata.mjs';
import * as pm from '../../../packages/cac/assets/partimento.mjs';
var argv = process.argv;
var arg_after = function (flag) {
const i_1 = argv.indexOf(flag);
if ((i_1 > 0)) {
return squint_core.nth(argv, (i_1 + 1));
};

};
var pc = function (x) {
return squint_core.mod(x, 12);

};
var f1 = function (x) {
return x.toFixed(1);

};
var letter_pc = ({"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11});
var tonic = function (k) {
const vec___1_4 = /^([A-G])([#b]?)/.exec(k);
const __5 = squint_core.nth(vec___1_4, 0, null);
const l_6 = squint_core.nth(vec___1_4, 1, null);
const alter_7 = squint_core.nth(vec___1_4, 2, null);
return pc((squint_core.get(letter_pc, l_6) + (() => {
const G__151_8 = alter_7;
switch (G__151_8) {case "#":
return 1;

break;
case "b":
return -1;

break;
default:
return 0};

})() + 12));

};
var seventh = function (sq) {
return squint_core.first(squint_core.lazy((function* () {
for (let G__1 of squint_core.iterable(squint_core.distinct(squint_core.map(pc, sq)))) {
const r_2 = G__1;
const iv_3 = squint_core.mapv((function (_PERCENT_1) {
return pc((_PERCENT_1 - r_2));

}), squint_core.distinct(squint_core.map(pc, sq)));
const th_4 = squint_core.first(squint_core.filter((function (_PERCENT_1) {
if ((_PERCENT_1 === 3)) {
return true} else {
return (_PERCENT_1 === 4)};

}), iv_3));
const fi_5 = squint_core.first(squint_core.filter((function (_PERCENT_1) {
if ((_PERCENT_1 === 6)) {
return true} else {
if ((_PERCENT_1 === 7)) {
return true} else {
return (_PERCENT_1 === 8)}};

}), iv_3));
const sv_6 = squint_core.first(squint_core.filter((function (_PERCENT_1) {
if ((_PERCENT_1 === 10)) {
return true} else {
if ((_PERCENT_1 === 11)) {
return true} else {
if ((_PERCENT_1 === 9)) {
const and_7_8 = iv_3.includes(3);
if (squint_core.truth_(and_7_8)) {
return iv_3.includes(6)} else {
return and_7_8};
} else {
return false}}};

}), iv_3));
if (((!(sv_6 == null)) && (((((!(th_4 == null)) || (!(fi_5 == null)))) && (squint_core.every_QMARK_((function (_PERCENT_1) {
return [0, th_4, fi_5, sv_6].includes(_PERCENT_1);

}), iv_3)))))) {
yield (yield* (function* () {
const bass_9 = pc((squint_core.nth(sq, 3) - r_2));
return `${(((bass_9 === sv_6)) ? ("4/2") : (((((!(fi_5 == null)) && ((bass_9 === fi_5)))) ? ("6/4/3") : (((((!(th_4 == null)) && ((bass_9 === th_4)))) ? ("6/5") : ("7"))))))??''}${" "}${(((th_4 == null)) ? ("without its 3rd") : ((((fi_5 == null)) ? ("without its 5th") : ("complete"))))??''}`;

})());}
}
return null;

})));

};
var quarter_traits = function (p__152, k) {
const vec___1_4 = p__152;
const so_5 = squint_core.nth(vec___1_4, 0, null);
const a_6 = squint_core.nth(vec___1_4, 1, null);
const t_7 = squint_core.nth(vec___1_4, 2, null);
const bs_8 = squint_core.nth(vec___1_4, 3, null);
const sq_9 = vec___1_4;
const lt_10 = pc((tonic(k) + 11));
const G__153_11 = [];
const G__153_12 = (((t_7 > a_6)) ? (squint_core.conj(G__153_11, "tenor-above-alto")) : (G__153_11));
const G__153_13 = (((a_6 > so_5)) ? (squint_core.conj(G__153_12, "alto-above-soprano")) : (G__153_12));
const G__153_14 = ((((so_5 - a_6) > 12)) ? (squint_core.conj(G__153_13, "soprano-alto-apart")) : (G__153_13));
const G__153_15 = ((((a_6 - t_7) > 12)) ? (squint_core.conj(G__153_14, "alto-tenor-apart")) : (G__153_14));
if ((squint_core.count(squint_core.filter((function (_PERCENT_1) {
return (pc(_PERCENT_1) === lt_10);

}), [so_5, a_6, t_7, bs_8])) >= 2)) {
return squint_core.conj(G__153_15, "leading-tone-doubled")} else {
return G__153_15};

};
var traits_BANG_ = function () {
const ps_1 = squint_core.vec(squint_core.mapcat("phrases", squint_core.remove((function (_PERCENT_1) {
return heldOut(squint_core.get(_PERCENT_1, "chorale"));

}), chorales())));
const quarters_2 = squint_core.vec(squint_core.lazy((function* () {
for (let G__3 of squint_core.iterable(ps_1)) {
const p_4 = G__3;
for (let G__5 of squint_core.iterable(squint_core.map_indexed(squint_core.vector, squint_core.get(p_4, "satb")))) {
const vec___6_9 = G__5;
const i_10 = squint_core.nth(vec___6_9, 0, null);
const sq_11 = squint_core.nth(vec___6_9, 1, null);
yield [sq_11, squint_core.nth(squint_core.get(p_4, "keys"), i_10)];
}
}
return null;

})));
const q_12 = squint_core.count(quarters_2);
const named_13 = squint_core.frequencies(squint_core.mapcat((function (p__154) {
const vec___14_17 = p__154;
const sq_18 = squint_core.nth(vec___14_17, 0, null);
const k_19 = squint_core.nth(vec___14_17, 1, null);
return quarter_traits(sq_18, k_19);

}), quarters_2));
const sevenths_20 = squint_core.frequencies(squint_core.keep((function (p__155) {
const vec___21_24 = p__155;
const sq_25 = squint_core.nth(vec___21_24, 0, null);
return seventh(sq_25);

}), quarters_2));
squint_core.println(`${squint_core.count(ps_1)??''}${" phrases, "}${q_12??''}${" quarters (calibration)"}`);
for (let G__26 of squint_core.iterable(squint_core.concat(squint_core.map((function (k) {
return [k, (k in named_13 ? named_13[k] : 0)];

}), ["tenor-above-alto", "alto-above-soprano", "soprano-alto-apart", "alto-tenor-apart", "leading-tone-doubled"]), sevenths_20))) {
const vec___27_30 = G__26;
const k_31 = squint_core.nth(vec___27_30, 0, null);
const n_32 = squint_core.nth(vec___27_30, 1, null);
squint_core.println(`${"  "}${k_31.padEnd(22)??''}${" "}${n_32??''}${" ("}${(n_32 / q_12).toFixed(5)??''}${")"}`)
};
return process.exit(0);

};
if (squint_core.truth_(argv.includes("--traits"))) {
traits_BANG_()};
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
return heldOut(squint_core.get(_PERCENT_1, "chorale"))};

}), chorales()).slice(0, limit));
var skeletons = s.skeletons(pm);
var move_class = function (d) {
if ((d === 0)) {
return "held"} else {
if ((d <= 2)) {
return "step"} else {
if ((d <= 4)) {
return "third"} else {
return "wider"}}};

};
var moves = function (satb) {
return squint_core.lazy((function* () {
for (let G__1 of squint_core.iterable([1, 2])) {
const vc_2 = G__1;
for (let G__3 of squint_core.iterable(squint_core.range(1, squint_core.count(satb)))) {
const t_4 = G__3;
yield move_class(Math.abs((squint_core.nth(squint_core.nth(satb, t_4), vc_2) - squint_core.nth(squint_core.nth(satb, (t_4 - 1)), vc_2))));
}
}
return null;

}));

};
var apart = function (satb) {
return squint_core.map((function (p__156) {
const vec___1_4 = p__156;
const so_5 = squint_core.nth(vec___1_4, 0, null);
const a_6 = squint_core.nth(vec___1_4, 1, null);
const t_7 = squint_core.nth(vec___1_4, 2, null);
const bs_8 = squint_core.nth(vec___1_4, 3, null);
return [(so_5 - a_6), (a_6 - t_7), (t_7 - bs_8)];

}), satb);

};
var chorale_run = function (ch) {
const t0_1 = performance.now();
const pr_2 = v.problem(b.problem(plan.problem(squint_core.get(ch, "key"), squint_core.get(ch, "phrases"), tables)));
const __3 = (squint_core.get(pr_2, "given")["partimento"] = pm);
const __4 = (squint_core.get(pr_2, "given")["skeletons"] = skeletons);
const out_5 = core.solve(pr_2, ({"weights": ({}), "off": []}), ({}));
const ms_6 = (performance.now() - t0_1);
const bass_steps_7 = squint_core.filterv((function (_PERCENT_1) {
return ("bass" === squint_core.get(_PERCENT_1, "step"));

}), squint_core.get(out_5, "trace"));
const refused_by_8 = (function (rules, e) {
return squint_core.count(squint_core.filter((function (_PERCENT_1) {
return rules.includes(squint_core.get(squint_core.get(_PERCENT_1, "refused"), "rule"));

}), squint_core.get(e, "refused")));

});
const rows_9 = squint_core.vec(squint_core.map_indexed((function (i, e) {
const line_10 = squint_core.nth(squint_core.get(squint_core.get(out_5, "chosen"), "bass"), i, null);
if (squint_core.not(line_10)) {
return ({"no-line": true})} else {
if ((squint_core.get(e, "chosen") == null)) {
const f_11 = v.inner_fit(({"given": squint_core.get(out_5, "given"), "fixed": squint_core.get(out_5, "chosen"), "index": i}), squint_core.nth(squint_core.get(ch, "phrases"), i), line_10);
return ({"why": (() => {
const or_12_13 = squint_core.get(f_11, "why");
if (squint_core.truth_(or_12_13)) {
return or_12_13} else {
return "?"};

})().replace(/^.*: quarter \d+, /, "")});
} else {
const c_14 = squint_core.get(squint_core.get(squint_core.get(e, "alternatives"), squint_core.get(e, "chosen")), "cand");
return ({"satb": squint_core.get(c_14, "satb"), "bach": squint_core.get(squint_core.nth(squint_core.get(ch, "phrases"), i), "satb"), "alts": squint_core.get(e, "remain"), "count": ((!(squint_core.get(c_14, "count") == null)) ? (Number(squint_core.get(c_14, "count"))) : (null))});
}};

}), squint_core.filterv((function (_PERCENT_1) {
return ("voices" === squint_core.get(_PERCENT_1, "step"));

}), squint_core.get(out_5, "trace"))));
process.stderr.write(".");
return ({"ms": ms_6, "rows": rows_9, "refused": squint_core.reduce(squint_core._PLUS_, 0, squint_core.map((function (_PERCENT_1) {
return refused_by_8(["bass/inner-voices", "bass/seventh-prepared"], _PERCENT_1);

}), bass_steps_7)), "seventh": squint_core.reduce(squint_core._PLUS_, 0, squint_core.map((function (_PERCENT_1) {
return refused_by_8(["bass/seventh-prepared"], _PERCENT_1);

}), bass_steps_7)), "lines": squint_core.reduce(squint_core._PLUS_, 0, squint_core.map("remain", bass_steps_7))});

};
var runs = squint_core.mapv(chorale_run, chosen);
var rows = squint_core.vec(squint_core.mapcat("rows", runs));
var voiced = squint_core.filterv("satb", rows);
var total = function (f, xs) {
return squint_core.reduce(squint_core._PLUS_, 0, squint_core.map(f, xs));

};
var pct_of = function (o) {
const n_1 = squint_core.reduce(squint_core._PLUS_, 0, squint_core.vals(o));
return function (k) {
return f1(((100 * squint_core.get(o, k, 0)) / n_1));

};

};
var median = function (xs) {
const s_1 = squint_core.vec(squint_core.sort(xs));
if (squint_core.truth_(squint_core.seq(s_1))) {
return squint_core.nth(s_1, Math.floor((squint_core.count(s_1) / 2)))} else {
return 0};

};
let n157 = squint_core.count(rows);
let no_voices158 = squint_core.filterv("why", rows);
let counts159 = squint_core.keep("count", voiced);
let me160 = pct_of(squint_core.frequencies(squint_core.mapcat((function (_PERCENT_1) {
return moves(squint_core.get(_PERCENT_1, "satb"));

}), voiced)));
let mb161 = pct_of(squint_core.frequencies(squint_core.mapcat((function (_PERCENT_1) {
return moves(squint_core.get(_PERCENT_1, "bach"));

}), voiced)));
let lie162 = (function (k) {
const xs_1 = squint_core.mapcat(k, voiced);
return function (j) {
return f1((total((function (_PERCENT_1) {
return squint_core.nth(_PERCENT_1, j);

}), xs_1) / squint_core.count(xs_1)));

};

});
let le163 = lie162((function (_PERCENT_1) {
return apart(squint_core.get(_PERCENT_1, "satb"));

}));
let lb164 = lie162((function (_PERCENT_1) {
return apart(squint_core.get(_PERCENT_1, "bach"));

}));
squint_core.println(`${"\n"}${squint_core.count(chosen)??''}${" chorales (held out), "}${n157??''}${" phrases, the cheapest of everything (no draw); "}${(total("ms", runs) / squint_core.count(chosen) / 1000).toFixed(1)??''}${" s a chorale"}`);
squint_core.println(`${"alto and tenor written: "}${squint_core.count(voiced)??''}${"; no line: "}${squint_core.count(squint_core.filter("no-line", rows))??''}${"; no voices under the line (none fitted any line): "}${squint_core.count(no_voices158)??''}`);
if (squint_core.truth_(squint_core.seq(no_voices158))) {
squint_core.println(`${"  where they stop: "}${squint_core.mapv((function (p__165) {
const vec___2_5 = p__165;
const k_6 = squint_core.nth(vec___2_5, 0, null);
const v_7 = squint_core.nth(vec___2_5, 1, null);
return `${k_6??''}${" "}${v_7??''}`;

}), squint_core.sort_by((function (_PERCENT_1) {
return (-(squint_core.second(_PERCENT_1)));

}), squint_core.frequencies(squint_core.map("why", no_voices158)))).join("; ")??''}`)};
squint_core.println(`${"lines refused for want of voices: "}${f1((total("refused", runs) / n157))??''}${" a phrase, "}${f1((total("seventh", runs) / n157))??''}${" of them a 7th no voice can prepare (bass/seventh-prepared) ("}${f1((total("lines", runs) / n157))??''}${" left); realizations drawn "}${f1((total("alts", voiced) / squint_core.max(1, squint_core.count(voiced))))??''}${", counted in all: median "}${median(counts159)??''}${" ("}${squint_core.count(counts159)??''}${" counted in time)"}`);
squint_core.println("inner voices' moves   engine  Bach");
for (let G__8 of squint_core.iterable(["held", "step", "third", "wider"])) {
const k_9 = G__8;
squint_core.println(`${"  "}${k_9.padEnd(8)??''}${"          "}${me160(k_9).padStart(6)??''}${" "}${mb161(k_9).padStart(6)??''}${" %"}`)
};
squint_core.println(`${"apart (semitones), engine / Bach: soprano–alto "}${le163(0)??''}${" / "}${lb164(0)??''}${", alto–tenor "}${le163(1)??''}${" / "}${lb164(1)??''}${", tenor–bass "}${le163(2)??''}${" / "}${lb164(2)??''}`);

export { total, tonic, quarter_traits, move_class, pct_of, voiced, letter_pc, moves, arg_after, seventh, limit, traits_BANG_, runs, skeletons, chosen, f1, argv, rows, only, pc, apart, chorale_run, median }
