// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/voices.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import * as cad from './cadences.mjs';
import * as v76 from '../../76-continuo/kairotic/rules.mjs';
import * as real from '../../76-continuo/kairotic/realize.mjs';
import * as tonal76 from '../../76-continuo/kairotic/tonal.mjs';
var engine_figure = ({"5/3": "5/3", "6/3": "6/3", "6/4": "6/4", "7": "7", "6/5": "6/5", "4/3": "6/4/3", "4/2": "4/2"});
var no_key = ({"name": ""});
var units = function (cand, place) {
return squint_core.vec(squint_core.map_indexed((function (t, m) {
const ch_1 = squint_core.nth((() => {
const or_2_3 = squint_core.get(cand, "chords");
if (squint_core.truth_(or_2_3)) {
return or_2_3} else {
return []};

})(), t, null);
const fig_4 = ((squint_core.truth_(ch_1)) ? (squint_core.get(engine_figure, squint_core.get(ch_1, "figure"))) : (null));
const pcs_5 = ((squint_core.truth_(ch_1)) ? (real.pcsOf(ch_1)) : (null));
const G__73_6 = ({"midi": m, "units": 1, "strong": [squint_core.boolean$(squint_core.nth(squint_core.get(place, "strong"), t, null))], "key": squint_core.nth(squint_core.get(cand, "keys"), t)});
const G__73_7 = ((squint_core.truth_(fig_4)) ? (({...G__73_6,["fig"]:fig_4})) : (G__73_6));
if (squint_core.truth_(pcs_5)) {
return squint_core.assoc(G__73_7, "pcs", pcs_5)} else {
return G__73_7};

}), squint_core.get(cand, "bass")));

};
var soprano = function (place) {
return squint_core.vec(squint_core.map_indexed((function (t, m) {
return ({"midi": m, "units": 1, "strong": [squint_core.boolean$(squint_core.nth(squint_core.get(place, "strong"), t, null))]});

}), squint_core.get(place, "soprano")));

};
var ranges = ({"A": [55, 74], "T": [48, 67]});
var tie_inners = function (cand, place) {
const map___1_3 = squint_core.get(cand, "tie");
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const tie_5 = map___1_4;
const from_6 = squint_core.get(map___1_4, "from");
const at_7 = squint_core.get(map___1_4, "at");
const to_8 = squint_core.get(map___1_4, "to");
const pc_9 = squint_core.get(map___1_4, "pc");
const res_10 = squint_core.get(map___1_4, "res");
const voice_11 = squint_core.get(map___1_4, "voice");
const voices_12 = squint_core.get(map___1_4, "voices");
if (squint_core.truth_(((squint_core.truth_(tie_5)) ? ((((voice_11 == null)) && (!(res_10 == null)))) : (tie_5)))) {
const n_13 = squint_core.count(squint_core.get(cand, "bass"));
const sop_14 = squint_core.get(place, "soprano");
const bass_15 = squint_core.get(cand, "bass");
const d_16 = squint_core.mod((pc_9 - res_10), 12);
return squint_core.vec(squint_core.lazy((function* () {
for (let G__17 of squint_core.iterable((yield* (function* () {
const or_18_19 = squint_core.seq(voices_12);
if (squint_core.truth_(or_18_19)) {
return or_18_19} else {
return ["A", "T"]};

})()))) {
const v_20 = G__17;
const vec___21_24 = squint_core.get(ranges, v_20);
const lo_25 = squint_core.nth(vec___21_24, 0, null);
const hi_26 = squint_core.nth(vec___21_24, 1, null);
for (let G__27 of squint_core.iterable(squint_core.range(lo_25, (hi_26 + 1)))) {
const m_28 = G__27;
if (squint_core.truth_((((squint_core.mod(m_28, 12) === pc_9)) && (((squint_core.every_QMARK_((function (q) {
if ((squint_core.nth(bass_15, q) < m_28)) {
return (m_28 < squint_core.nth(sop_14, q))} else {
return false};

}), [from_6, at_7])) && (((squint_core.nth(bass_15, to_8) < (m_28 - d_16)) && ((m_28 - d_16) < squint_core.nth(sop_14, to_8))))))))) {
yield (yield* (function* () {
const G__74_29 = ({});
(G__74_29[(((v_20 === "A")) ? ("alto") : ("tenor"))] = squint_core.vec(squint_core.lazy((function* () {
for (let G__30 of squint_core.iterable(squint_core.range(n_13))) {
const q_31 = G__30;
yield (((((q_31 === from_6)) || ((q_31 === at_7)))) ? (m_28) : ((((q_31 === to_8)) ? ((m_28 - d_16)) : (null))));
}
return null;

}))));
return G__74_29;

})());}
}
}
return null;

})));
};

};
var outer = function (ctx, place, cand) {
return cad.per_place(ctx, place, `${"voices "}${squint_core.get(cand, "id")??''}`, no_key, (function () {
const spec_1 = ({"bass": units(cand, place), "soprano": soprano(place), "key": squint_core.last(squint_core.get(cand, "keys")), "figuresWeight": 0, "style": style});
const ties_2 = tie_inners(cand, place);
if (squint_core.truth_(squint_core.seq(ties_2))) {
const obs_3 = squint_core.keep((function (inner) {
try{
return v76.fromOuter(({...spec_1,["inner"]:inner}));
}
catch(__4){
return null;
}
;

}), ties_2);
const or_6_7 = squint_core.first(squint_core.filter((function (ob) {
const k_5 = ob.countWithin(4000);
if ((k_5 == null)) {
return true} else {
return (k_5 > 0)};

}), obs_3));
if (squint_core.truth_(or_6_7)) {
return or_6_7} else {
return squint_core.first(obs_3)};
} else {
try{
return v76.fromOuter(spec_1);
}
catch(__8){
return null;
}
};

}));

};
var dead_end_why = function (ob) {
const d_1 = (() => {
try{
return ob.deadEnd();
}
catch(__2){
return null;
}

})();
const r_3 = ((squint_core.truth_(d_1)) ? (squint_core.first(squint_core.filter((function (_PERCENT_1) {
return !(squint_core.first(_PERCENT_1) === "the soprano is given");

}), squint_core.get(d_1, "reasons")))) : (null));
if (squint_core.truth_(d_1)) {
return `${"quarter "}${(squint_core.get(d_1, "unit") + 1)}${((squint_core.truth_(r_3)) ? (`${", "}${squint_core.first(r_3)??''}`) : (null))??''}`} else {
return "further on than bach-4 looks"};

};
var inner_fit = function (ctx, place, cand) {
return cad.per_place(ctx, place, `${"voices fit "}${squint_core.get(cand, "id")??''}`, no_key, (function () {
const ob_1 = outer(ctx, place, cand);
const k_2 = ((squint_core.truth_(ob_1)) ? (ob_1.countWithin(4000)) : (null));
if ((ob_1 == null)) {
return ({"fits": false, "why": "bach-4 cannot read this line"})} else {
if ((((k_2 == null)) || ((k_2 > 0)))) {
return ({"fits": true, "count": k_2})} else {
return ({"fits": false, "why": `${"no alto and tenor under it obey its figures: "}${dead_end_why(ob_1)??''}`})}};

}));

};
var pc = function (x) {
return squint_core.mod(squint_core.mod(x, 12), 12);

};
var unprepared = function (cand) {
const chs_1 = (() => {
const or_2_3 = squint_core.get(cand, "chords");
if (squint_core.truth_(or_2_3)) {
return or_2_3} else {
return []};

})();
return squint_core.vec(squint_core.keep((function (t) {
const c_4 = squint_core.nth(chs_1, t, null);
const q_5 = squint_core.nth(chs_1, (t - 1), null);
const p_6 = ((squint_core.truth_(c_4)) ? (real.pcsOf(c_4)) : (null));
const pq_7 = ((squint_core.truth_(q_5)) ? (real.pcsOf(q_5)) : (null));
if (squint_core.truth_(((squint_core.truth_(p_6)) ? (((squint_core.truth_(pq_7)) ? ((squint_core.count(p_6) >= 4)) : (pq_7))) : (p_6)))) {
const r_8 = pc(squint_core.nth(p_6, 0));
const th_9 = pc((squint_core.nth(p_6, 1) - r_8));
const fi_10 = pc((squint_core.nth(p_6, 2) - r_8));
const sv_11 = pc((squint_core.nth(p_6, 3) - r_8));
const free_12 = (((((th_9 === 4)) && ((sv_11 === 10)))) || ((((th_9 === 3)) && ((((fi_10 === 6)) && ((sv_11 === 9)))))));
if (((!free_12) && (squint_core.not(squint_core.some((function (_PERCENT_1) {
return (pc(_PERCENT_1) === pc(squint_core.nth(p_6, 3)));

}), pq_7))))) {
return ({"quarter": t, "figure": squint_core.get(c_4, "figure")});
};
};

}), squint_core.range(1, squint_core.count(chs_1))));

};
var trait_rates = ({"tenor-above-alto": 0.01343, "alto-above-soprano": 0.00172, "soprano-alto-apart": 0.00427, "alto-tenor-apart": 0.01082, "leading-tone-doubled": 0.04051, "six-five-without-fifth": 0.00138, "four-two-without-fifth": 0.00186, "six-four-three-without-third": 0.00117});
var trait_cost = function (k) {
return (-(Math.log(squint_core.get(trait_rates, k))));

};
var crossing_cost = function (N, p__75) {
const map___1_3 = p__75;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const x_5 = squint_core.get(map___1_4, "x");
const c_6 = ((((N.D(squint_core.nth(x_5, 1)) > N.D(squint_core.nth(x_5, 0)))) ? (trait_cost("alto-above-soprano")) : (0)) + (((N.D(squint_core.nth(x_5, 2)) > N.D(squint_core.nth(x_5, 1)))) ? (trait_cost("tenor-above-alto")) : (0)));
if ((c_6 > 0)) {
return ({"bach89-crossing": c_6})} else {
return ({})};

};
var apart_cost = function (N, p__76) {
const map___1_3 = p__76;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const x_5 = squint_core.get(map___1_4, "x");
const c_6 = (((((N.D(squint_core.nth(x_5, 0)) - N.D(squint_core.nth(x_5, 1))) > 7)) ? (trait_cost("soprano-alto-apart")) : (0)) + ((((N.D(squint_core.nth(x_5, 1)) - N.D(squint_core.nth(x_5, 2))) > 7)) ? (trait_cost("alto-tenor-apart")) : (0)));
if ((c_6 > 0)) {
return ({"bach89-apart": c_6})} else {
return ({})};

};
var leading_tone_cost = function (N, p__77) {
const map___1_3 = p__77;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const t_5 = squint_core.get(map___1_4, "t");
const x_6 = squint_core.get(map___1_4, "x");
const u_7 = N.B[t_5];
const ls_8 = squint_core.map((function (_PERCENT_1) {
return N.loc(t_5, _PERCENT_1);

}), squint_core.into([tonal76.codeOf3(u_7.d, (() => {
const or_9_10 = u_7.r;
if (squint_core.truth_(or_9_10)) {
return or_9_10} else {
return 0};

})())], x_6));
if (squint_core.truth_(v76.leadingToneDoubled(squint_core.vec(ls_8), N.keys[t_5].key.mode, ({"sequence": squint_core.boolean$(u_7.sequence), "bassDeg": N.V[0].locB(t_5)})))) {
return ({"bach89-leading-tone": trait_cost("leading-tone-doubled")})} else {
return ({})};

};
var left_out = ({"6/5": [2, "six-five-without-fifth"], "4/2": [5, "four-two-without-fifth"], "6/4/3": [5, "six-four-three-without-third"]});
var classes_of = function (N, t, x) {
return (new Set(squint_core.map_indexed((function (i, c) {
return N.V[i].vertical(t, c).cls;

}), x)));

};
var chord_check = function (N, p__78) {
const map___1_3 = p__78;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const t_5 = squint_core.get(map___1_4, "t");
const x_6 = squint_core.get(map___1_4, "x");
const temp__23171__auto___7 = N.asked(t_5);
if (squint_core.truth_(temp__23171__auto___7)) {
const ch_8 = temp__23171__auto___7;
const have_9 = classes_of(N, t_5, x_6);
const fig_10 = N.B[t_5].chord;
const left_11 = squint_core.first(squint_core.get(left_out, fig_10));
const sounds_12 = (function (c) {
if ((c === 0)) {
return true} else {
return have_9.has(c)};

});
if (((!squint_core.every_QMARK_((function (_PERCENT_1) {
if (squint_core._EQ_(_PERCENT_1, left_11)) {
return true} else {
return sounds_12(_PERCENT_1)};

}), ch_8.need)) || (!squint_core.every_QMARK_((function (_PERCENT_1) {
const or_13_14 = ch_8.ok.includes(_PERCENT_1);
if (squint_core.truth_(or_13_14)) {
return or_13_14} else {
if (squint_core.truth_(left_11)) {
if ((_PERCENT_1 === 0)) {
return squint_core.not(have_9.has(left_11))} else {
return false}} else {
return left_11}};

}), Array.from(have_9))))) {
return `${"the chord asked is "}${fig_10??''}`;
};
};

};
var incomplete_cost = function (N, p__79) {
const map___1_3 = p__79;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const t_5 = squint_core.get(map___1_4, "t");
const x_6 = squint_core.get(map___1_4, "x");
const ch_10 = N.asked(t_5);
const vec___7_11 = ((squint_core.truth_(ch_10)) ? (squint_core.get(left_out, N.B[t_5].chord)) : (null));
const left_12 = squint_core.nth(vec___7_11, 0, null);
const trait_13 = squint_core.nth(vec___7_11, 1, null);
if (squint_core.truth_(((squint_core.truth_(left_12)) ? (squint_core.not(classes_of(N, t_5, x_6).has(left_12))) : (left_12)))) {
return ({"bach89-incomplete": trait_cost(trait_13)})} else {
return ({})};

};
(v76.SOFT_BETWEEN["bach89-crossing"] = (function (N) {
return ({"id": "bach89-crossing", "cost": (function (xx) {
return crossing_cost(N, xx);

})});

}));
(v76.SOFT_BETWEEN["bach89-apart"] = (function (N) {
return ({"id": "bach89-apart", "cost": (function (xx) {
return apart_cost(N, xx);

})});

}));
(v76.SOFT_BETWEEN["bach89-leading-tone"] = (function (N) {
return ({"id": "bach89-leading-tone", "cost": (function (xx) {
return leading_tone_cost(N, xx);

})});

}));
(v76.SOFT_BETWEEN["bach89-incomplete"] = (function (N) {
return ({"id": "bach89-incomplete", "cost": (function (xx) {
return incomplete_cost(N, xx);

})});

}));
(v76.BETWEEN["bach89-chord"] = (function (N) {
return ({"id": "bach89-chord", "check": (function (xx) {
return chord_check(N, xx);

})});

}));
var style = ({"style": "bach-4-traits", "version": "0.2.0", "extends": ["bach-4", "1.20.0"], "between": [["order", ({"within": null, "cross": true, "unison": true})], ["leading-tone-doubled", false], ["chord", false], ["bach89-chord"]], "softBetween": [["bach89-crossing"], ["bach89-apart"], ["bach89-leading-tone"], ["bach89-incomplete"]]});
var draws = 12;
var parts_of = function (ob, R) {
const P_1 = squint_core.get(ob, "P");
const W_2 = [[], [], []];
const tot_3 = ({});
const n_4 = squint_core.count(squint_core.get(R, "alto"));
let t_5 = 0;
while(true){
if ((t_5 < n_4)) {
const x_6 = [squint_core.nth(squint_core.get(R, "soprano"), t_5), squint_core.nth(squint_core.get(R, "alto"), t_5), squint_core.nth(squint_core.get(R, "tenor"), t_5)];
const f_7 = P_1.fan(W_2, false);
const c_8 = f_7.find((function (y) {
if ((squint_core.get(y, "x")[0] === squint_core.nth(x_6, 0))) {
if ((squint_core.get(y, "x")[1] === squint_core.nth(x_6, 1))) {
return (squint_core.get(y, "x")[2] === squint_core.nth(x_6, 2))} else {
return false}} else {
return false};

}));
if (squint_core.truth_(c_8)) {
for (let G__9 of squint_core.iterable(Object.keys(squint_core.get(c_8, "parts")))) {
const k_10 = G__9;
(tot_3[k_10] = ((() => {
const or_11_12 = tot_3[k_10];
if (squint_core.truth_(or_11_12)) {
return or_11_12} else {
return 0};

})() + squint_core.get(c_8, "parts")[k_10]))
}};
W_2[0].push(squint_core.nth(x_6, 0));
W_2[1].push(squint_core.nth(x_6, 1));
W_2[2].push(squint_core.nth(x_6, 2));
let G__13 = (t_5 + 1);
t_5 = G__13;
continue;
};break;
}
;
return tot_3;

};
var realizations = function (ctx, place, cand) {
return cad.per_place(ctx, place, `${"voices draws "}${squint_core.get(cand, "id")??''}`, no_key, (function () {
const ob_1 = outer(ctx, place, cand);
const fit_2 = inner_fit(ctx, place, cand);
if (squint_core.truth_(((squint_core.truth_(ob_1)) ? (squint_core.get(fit_2, "fits")) : (ob_1)))) {
const seed_3 = (89 + (7 * squint_core.count(squint_core.get(place, "soprano"))) + squint_core.reduce(squint_core._PLUS_, 0, squint_core.get(cand, "bass")));
const Rs_4 = squint_core.keep((function (j) {
try{
const r_5 = real.rng((seed_3 + j));
if ((j === 0)) {
return ob_1.engine(({"temp": 0.05, "r": r_5}))} else {
if ((j < 5)) {
return ob_1.engine(({"temp": 1, "r": r_5}))} else {
if ((j < 8)) {
return ob_1.engine(({"temp": 4, "r": r_5}))} else {
return ob_1.sample(r_5)}}};
}
catch(__6){
return null;
}
;

}), squint_core.range(draws));
const one_7 = (function (R) {
const alto_8 = squint_core.vec(squint_core.map((function (_PERCENT_1) {
return ob_1.midi(_PERCENT_1);

}), squint_core.get(R, "alto")));
const tenor_9 = squint_core.vec(squint_core.map((function (_PERCENT_1) {
return ob_1.midi(_PERCENT_1);

}), squint_core.get(R, "tenor")));
const ps_10 = parts_of(ob_1, R);
return ({"id": `${alto_8.join(" ")??''}${" | "}${tenor_9.join(" ")??''}`, "alto": alto_8, "tenor": tenor_9, "satb": squint_core.vec(squint_core.map_indexed((function (t, s) {
return [s, squint_core.nth(alto_8, t), squint_core.nth(tenor_9, t), squint_core.nth(squint_core.get(cand, "bass"), t)];

}), squint_core.get(place, "soprano"))), "chords": ob_1.chords(R), "parts": ps_10, "count": squint_core.get(fit_2, "count")});

});
return squint_core.vec(squint_core.sort_by((function (c) {
return squint_core.reduce(squint_core._PLUS_, 0, Object.values(squint_core.get(c, "parts")));

}), squint_core.vals(squint_core.reduce((function (m, c) {
if (squint_core.contains_QMARK_(m, squint_core.get(c, "id"))) {
return m} else {
return squint_core.assoc(m, squint_core.get(c, "id"), c)};

}), ({}), squint_core.map(one_7, Rs_4)))));
} else {
return []};

}));

};
var groups = [({"id": "voices/spacing", "doc": "How far apart the voices lie: Bach's spacings of soprano, alto and tenor, neighbours meeting on the unison, the open position.", "features": (new Set (["bach-spacing", "unison", "open"]))}), ({"id": "voices/roles", "doc": "Which tone of the chord the alto and the tenor take, as Bach's take them from chord to chord over the bass's move.", "features": (new Set (["bach-roles"]))}), ({"id": "voices/doubling", "doc": "Which tone of the chord is doubled.", "features": (new Set (["doubling"]))}), ({"id": "voices/lines", "doc": "How the alto and the tenor move: their turns, steps and leaps as Bach's inner voices take them, notes held, returns, hovering, a climax.", "features": (new Set (["return", "novelty", "tie", "leap-size", "climax", "bach-turns", "motion", "hover", "bach-motion"]))}), ({"id": "voices/against-outer", "doc": "The inner voices against the soprano and the bass: the intervals they make with them and the perfect ones reached by direct motion.", "features": (new Set (["bach-vertical", "direct-perfect"]))}), ({"id": "voices/dissonance", "doc": "The dissonances the inner voices sound, strong and weak, as often as Bach's.", "features": (new Set (["dissonance-map"]))}), ({"id": "voices/crossing", "doc": "A voice above the one over it (the tenor above the alto, the alto above the soprano): a trait, as seldom as Bach's (the tenor above the alto in 1.3 % of his quarters).", "features": (new Set (["bach89-crossing"]))}), ({"id": "voices/apart", "doc": "Neighbouring upper voices more than an octave apart: a trait, as seldom as Bach's (alto and tenor in 1.1 % of his quarters, soprano and alto 0.4 %).", "features": (new Set (["bach89-apart"]))}), ({"id": "voices/leading-tone", "doc": "The leading tone doubled: a trait, as seldom as Bach's (4.1 % of his quarters).", "features": (new Set (["bach89-leading-tone"]))}), ({"id": "voices/incomplete", "doc": "An inverted 7th chord with a tone left out (a 6/5 or a 4/2 without its 5th, a 6/4/3 without its 3rd): a trait, as seldom as Bach's (0.1 to 0.2 % of his quarters).", "features": (new Set (["bach89-incomplete"]))})];
var feature = function (k) {
const i_1 = k.indexOf("/");
if ((i_1 < 0)) {
return k} else {
return k.slice((i_1 + 1))};

};
var known = squint_core.reduce(squint_core.into, (new Set ([])), squint_core.map("features", groups));
var group_rule = function (g) {
return ({"id": squint_core.get(g, "id"), "kind": "soft", "doc": squint_core.get(g, "doc"), "fn": (function (_ctx, cand) {
const ps_1 = squint_core.get(cand, "parts");
const xs_2 = squint_core.keep((function (k) {
const v_3 = ps_1[k];
if (((squint_core.contains_QMARK_(squint_core.get(g, "features"), feature(k))) && (!(v_3 === 0)))) {
return [k, v_3];
};

}), Object.keys(ps_1));
const c_4 = squint_core.reduce(squint_core._PLUS_, 0, squint_core.map(squint_core.second, xs_2));
if (squint_core.truth_(squint_core.seq(xs_2))) {
return ({"cost": c_4, "why": (function () {
return `${"bach-4's "}${squint_core.vec(squint_core.map((function (p__80) {
const vec___5_8 = p__80;
const f_9 = squint_core.nth(vec___5_8, 0, null);
const v_10 = squint_core.nth(vec___5_8, 1, null);
return `${f_9??''}${" "}${v_10.toFixed(2)??''}`;

}), squint_core.take(3, squint_core.sort_by((function (_PERCENT_1) {
return (-(Math.abs(squint_core.second(_PERCENT_1))));

}), xs_2)))).join(", ")??''}`;

})});
};

})});

};
var other_rule = ({"id": "voices/other", "kind": "soft", "doc": "bach-4's other costs, those no rule above names.", "fn": (function (_ctx, cand) {
const ps_1 = squint_core.get(cand, "parts");
const xs_2 = squint_core.keep((function (k) {
const v_3 = ps_1[k];
if (((!squint_core.contains_QMARK_(known, feature(k))) && (!(v_3 === 0)))) {
return [k, v_3];
};

}), Object.keys(ps_1));
if (squint_core.truth_(squint_core.seq(xs_2))) {
return ({"cost": squint_core.reduce(squint_core._PLUS_, 0, squint_core.map(squint_core.second, xs_2)), "why": (function () {
return `${"bach-4's "}${squint_core.vec(squint_core.map((function (p__81) {
const vec___4_7 = p__81;
const f_8 = squint_core.nth(vec___4_7, 0, null);
const v_9 = squint_core.nth(vec___4_7, 1, null);
return `${f_8??''}${" "}${v_9.toFixed(2)??''}`;

}), squint_core.take(3, xs_2))).join(", ")??''}`;

})});
};

})});
var rules = squint_core.conj(squint_core.vec(squint_core.map(group_rule, groups)), other_rule);
var line_of = function (ctx, i) {
return squint_core.nth((() => {
const or_1_2 = squint_core.get(squint_core.get(ctx, "fixed"), "bass");
if (squint_core.truth_(or_1_2)) {
return or_1_2} else {
return []};

})(), i, null);

};
var step = ({"id": "voices", "doc": "Under each phrase, between its soprano and the bass step 2 chose, the alto and the tenor: the chord each figure asks, voiced.", "places": (function (ctx) {
return squint_core.get(squint_core.get(ctx, "given"), "phrases");

}), "candidates": (function (ctx, place) {
const temp__23135__auto___1 = line_of(ctx, squint_core.get(ctx, "index"));
if (squint_core.truth_(temp__23135__auto___1)) {
const line_2 = temp__23135__auto___1;
return realizations(ctx, place, line_2);
} else {
return []};

}), "rules": rules});
var problem = function (p) {
return squint_core.update(p, "steps", (function (_PERCENT_1) {
return squint_core.conj(squint_core.vec(_PERCENT_1), step);

}));

};
var count_of = function (ctx, i) {
const line_1 = line_of(ctx, i);
const place_2 = squint_core.nth(squint_core.get(squint_core.get(ctx, "given"), "phrases"), i, null);
if (squint_core.truth_(((squint_core.truth_(line_1)) ? (place_2) : (line_1)))) {
return squint_core.get(inner_fit(squint_core.assoc(ctx, "index", i), place_2, line_1), "count");
};

};

export { soprano, apart_cost, inner_fit, tie_inners, group_rule, count_of, incomplete_cost, crossing_cost, classes_of, trait_cost, realizations, chord_check, feature, trait_rates, style, rules, outer, parts_of, units, known, left_out, leading_tone_cost, dead_end_why, line_of, ranges, no_key, problem, unprepared, draws, groups, engine_figure, other_rule, step }
