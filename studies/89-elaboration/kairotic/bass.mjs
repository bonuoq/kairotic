// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/bass.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import * as core from './core.mjs';
import * as t from './tonal.mjs';
import * as cad from './cadences.mjs';
import * as under from '../../76-continuo/kairotic/under.mjs';
import * as continuo from '../../76-continuo/kairotic/continuo.mjs';
var names = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];
var key_text = function (k) {
return `${squint_core.nth(names, t.tonic_pc(k))??''}${" "}${squint_core.get(k, "mode")??''}`;

};
var bridge_key = function (k) {
return ({"tonic": squint_core.nth(names, t.tonic_pc(k)), "mode": squint_core.get(k, "mode")});

};
var root_pc = function (k, ch) {
const temp__23171__auto___1 = squint_core.get(t.roots, ch);
if (squint_core.truth_(temp__23171__auto___1)) {
const r_2 = temp__23171__auto___1;
return t.pc((t.semis(r_2) + t.tonic_pc(k)));
};

};
var quarters = function (n, hold) {
return squint_core.vec(squint_core.range((n - 3 - hold), n));

};
var members = function (ctx, place, c) {
const home_1 = squint_core.get(squint_core.get(ctx, "given"), "key");
const all_2 = cad.per_place(ctx, place, "candidates", home_1, (function () {
return cad.candidates(home_1, squint_core.get(place, "soprano"));

}));
const same_QMARK__3 = (function (x) {
if ((squint_core.get(squint_core.get(x, "key"), "name") === squint_core.get(squint_core.get(c, "key"), "name"))) {
if ((squint_core.get(x, "type") === squint_core.get(c, "type"))) {
if ((squint_core.get(x, "formula") === squint_core.get(c, "formula"))) {
if ((squint_core.get(x, "figure") === squint_core.get(c, "figure"))) {
if ((squint_core.get(x, "hold") === squint_core.get(c, "hold"))) {
if ((squint_core.nth(squint_core.get(x, "bass"), 1) === squint_core.nth(squint_core.get(c, "bass"), 1))) {
return (squint_core.nth(squint_core.get(x, "bass"), 2) === squint_core.nth(squint_core.get(c, "bass"), 2))} else {
return false}} else {
return false}} else {
return false}} else {
return false}} else {
return false}} else {
return false};

});
return squint_core.filterv(same_QMARK__3, all_2);

};
var step1_ctx = function (ctx, place, style) {
const i_1 = squint_core.get(ctx, "index");
return squint_core.assoc(ctx, "chosen", squint_core.subvec(squint_core.vec(squint_core.get(squint_core.get(ctx, "fixed"), "cadences")), 0, i_1), "pinned", ({}), "place", place, "style", style);

};
var member_costs = function (cstep, ctx, place, c, style) {
return cad.per_place(ctx, place, `${"members "}${squint_core.get(c, "id")??''}${" "}${JSON.stringify(squint_core.clj__GT_js(style))??''}`, squint_core.get(c, "key"), (function () {
const cx_1 = step1_ctx(ctx, place, style);
const st_2 = core.effective(style, squint_core.get(cstep, "rules"));
return squint_core.reduce((function (m, x) {
const j_3 = core.judge(squint_core.get(cstep, "rules"), st_2, cx_1, x);
const pc_4 = squint_core.first(squint_core.get(x, "abs"));
if (squint_core.truth_((() => {
const or_5_6 = squint_core.get(j_3, "refused");
if (squint_core.truth_(or_5_6)) {
return or_5_6} else {
if (squint_core.contains_QMARK_(m, pc_4)) {
return (squint_core.get(m, pc_4) <= squint_core.get(j_3, "cost"))} else {
return false}};

})())) {
return m} else {
return squint_core.assoc(m, pc_4, squint_core.get(j_3, "cost"))};

}), ({}), members(ctx, place, c));

}));

};
var family = function (cstep, ctx, place, c) {
return squint_core.vec(squint_core.distinct(squint_core.conj(squint_core.map(Number, squint_core.keys(member_costs(cstep, ctx, place, c, ({"weights": ({}), "off": [], "on": []})))), squint_core.first(squint_core.get(c, "abs")))));

};
var constraints = function (cstep, ctx, place, c, loose) {
const n_7 = squint_core.count(squint_core.get(place, "soprano"));
const h_8 = (() => {
const or_9_10 = squint_core.get(c, "hold");
if (squint_core.truth_(or_9_10)) {
return or_9_10} else {
return 0};

})();
const vec___1_11 = quarters(n_7, h_8);
const seq___2_12 = squint_core.seq(vec___1_11);
const first___3_13 = squint_core.first(seq___2_12);
const seq___2_14 = squint_core.next(seq___2_12);
const q0_15 = first___3_13;
const first___3_16 = squint_core.first(seq___2_14);
const seq___2_17 = squint_core.next(seq___2_14);
const q1_18 = first___3_16;
const first___3_19 = squint_core.first(seq___2_17);
const seq___2_20 = squint_core.next(seq___2_17);
const q2_21 = first___3_19;
const held_22 = seq___2_20;
const k_23 = squint_core.get(c, "key");
const vec___4_24 = squint_core.get(c, "abs");
const __25 = squint_core.nth(vec___4_24, 0, null);
const p_26 = squint_core.nth(vec___4_24, 1, null);
const f_27 = squint_core.nth(vec___4_24, 2, null);
const pen_roots_28 = squint_core.set(squint_core.keep((function (_PERCENT_1) {
return root_pc(k_23, _PERCENT_1);

}), squint_core.nth(squint_core.get(c, "chords"), 1)));
const fin_root_29 = root_pc(k_23, squint_core.first(squint_core.nth(squint_core.get(c, "chords"), 2)));
const fam_30 = squint_core.set(family(cstep, ctx, place, c));
const pc_of_31 = (function (st) {
return t.pc(squint_core.get(st, "b"));

});
const allow_32 = squint_core.into((() => {
const G__1_33 = ({});
(G__1_33[q0_15] = (function (st) {
return squint_core.contains_QMARK_(fam_30, pc_of_31(st));

}));
(G__1_33[q1_18] = (function (st) {
if ((pc_of_31(st) === p_26)) {
if (squint_core.truth_(loose)) {
return loose} else {
if (squint_core.empty_QMARK_(pen_roots_28)) {
return true} else {
return squint_core.contains_QMARK_(pen_roots_28, squint_core.get(st, "root"))}}} else {
return false};

}));
(G__1_33[q2_21] = (function (st) {
if ((pc_of_31(st) === f_27)) {
if (squint_core.truth_(loose)) {
return loose} else {
if ((fin_root_29 == null)) {
return true} else {
return (squint_core.get(st, "root") === fin_root_29)}}} else {
return false};

}));
return G__1_33;

})(), squint_core.map((function (q) {
return [q, (function (st) {
return (pc_of_31(st) === f_27);

})];

}), held_22));
const kt_34 = key_text(k_23);
return ({"allowAt": allow_32, "keysAt": squint_core.into(({}), squint_core.map((function (q) {
return [q, kt_34];

}), quarters(n_7, h_8))), "family": fam_30});

};
var draws = 32;
var line_cost = function (w, parts) {
return squint_core.reduce((function (acc, p__2) {
const vec___1_4 = p__2;
const k_5 = squint_core.nth(vec___1_4, 0, null);
const v_6 = squint_core.nth(vec___1_4, 1, null);
return (acc + ((() => {
const or_7_8 = w[k_5];
if (squint_core.truth_(or_7_8)) {
return or_7_8} else {
return 0};

})() * v_6));

}), 0, Object.entries(parts));

};
var lines = function (cstep, ctx, place, c) {
const home_1 = squint_core.get(squint_core.get(ctx, "given"), "key");
const build_2 = (function (loose) {
const map___3_5 = constraints(cstep, ctx, place, c, loose);
const map___3_6 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___3_5))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___3_5))) ? (map___3_5) : (squint_core.seq_to_map_for_destructuring(map___3_5)))) : (map___3_5));
const allowAt_7 = squint_core.get(map___3_6, "allowAt");
const keysAt_8 = squint_core.get(map___3_6, "keysAt");
return under.underBridge(({"soprano": squint_core.get(place, "soprano"), "key": bridge_key(home_1), "strong": (() => {
const or_9_10 = squint_core.get(place, "strong");
if (squint_core.truth_(or_9_10)) {
return or_9_10} else {
return []};

})(), "continuo": continuo, "allowAt": allowAt_7, "keysAt": keysAt_8, "learn": true}));

});
const u0_11 = build_2(false);
const loose_12 = squint_core.not(u0_11.possible);
const u_13 = ((loose_12) ? (build_2(true)) : (u0_11));
if (squint_core.not(u_13.possible)) {
return []} else {
const r_14 = core.rng(89);
const w_15 = u_13.weights;
const best_16 = (new Map());
const n3_17 = draws;
let __18 = 0;
for (;__18<n3_17;__18++) {
(() => {
const temp__23171__auto___19 = u_13.draw(r_14);
if (squint_core.truth_(temp__23171__auto___19)) {
const d_20 = temp__23171__auto___19;
const id_21 = d_20.bass.join(" ");
const cost_22 = line_cost(w_15, d_20.parts);
if (((squint_core.not(best_16.has(id_21))) || ((cost_22 < squint_core.get(best_16.get(id_21), "cost"))))) {
return best_16.set(id_21, ({"bass": squint_core.vec(d_20.bass), "parts": d_20.parts, "weights": w_15, "loose": loose_12, "keys": squint_core.vec(d_20.keys), "id": id_21, "cost": cost_22, "chords": squint_core.vec(d_20.chords), "figures": squint_core.vec(d_20.figures)}));
};
};

})()
};
return squint_core.vec(squint_core.sort_by("cost", squint_core.vec(best_16.values())));
};

};
var groups = [({"id": "bass/chord", "doc": "The chord over each bass note: how often Bach puts it over that degree, there in the phrase.", "features": ["chord", "kind", "position", "applied", "appliedRoot", "sameChord"]}), ({"id": "bass/against-soprano", "doc": "The bass against the soprano: the intervals between them and how they move together.", "features": ["vertical", "pair", "follow", "par36", "beat"]}), ({"id": "bass/motion", "doc": "How the bass moves: steps, 3rds and leaps as Bach's basses take them.", "features": ["move", "motion", "held", "leap", "mstep", "third", "wide"]}), ({"id": "bass/register", "doc": "Where the bass lies: its height over the phrase and its tilt.", "features": ["height0", "height1", "height2", "height3", "height4", "height5", "height6", "tilt"]}), ({"id": "bass/keys", "doc": "The keys under the phrase and the functions of its chords: how they change and resolve.", "features": ["keys", "functions", "resolve", "leading"]}), ({"id": "bass/dissonance", "doc": "The dissonances: sevenths and suspensions, and how they are prepared and resolved.", "features": ["dissonance", "sevHeld", "sevStepW", "sevStepS", "sevFree", "sevSopRes", "sevSopFree"]}), ({"id": "bass/ends", "doc": "How the phrase begins and comes to its fermata (the cadence's notes are step 1's).", "features": ["start", "end", "endChord", "endCue", "finish", "cadence", "cadenceSteps", "cadenceTable", "cad3"]})];
var group_rule = function (g) {
return ({"id": squint_core.get(g, "id"), "kind": "soft", "doc": squint_core.get(g, "doc"), "fn": (function (_ctx, cand) {
const w_1 = squint_core.get(cand, "weights");
const ps_2 = squint_core.get(cand, "parts");
const xs_3 = squint_core.keep((function (f) {
const v_4 = ps_2[f];
if (((!(v_4 == null)) && (!(v_4 === 0)))) {
return [f, ((() => {
const or_5_6 = w_1[f];
if (squint_core.truth_(or_5_6)) {
return or_5_6} else {
return 0};

})() * v_4)];
};

}), squint_core.get(g, "features"));
const c_7 = squint_core.reduce(squint_core._PLUS_, 0, squint_core.map(squint_core.second, xs_3));
if (squint_core.truth_(squint_core.seq(xs_3))) {
return ({"cost": c_7, "why": (function () {
return `${"the bridge's "}${squint_core.vec(squint_core.map((function (p__4) {
const vec___8_11 = p__4;
const f_12 = squint_core.nth(vec___8_11, 0, null);
const v_13 = squint_core.nth(vec___8_11, 1, null);
return `${f_12??''}${" "}${v_13.toFixed(2)??''}`;

}), squint_core.take(3, squint_core.sort_by((function (_PERCENT_1) {
return (-(Math.abs(squint_core.second(_PERCENT_1))));

}), xs_3)))).join(", ")??''}`;

})});
};

})});

};
var kept_cadence = function (cstep) {
return ({"id": "bass/cadence-kept", "kind": "hard", "doc": "The line keeps step 1's cadence: the bass of its last two quarters, and one of its family before them.", "fn": (function (ctx, cand) {
const c_7 = squint_core.nth(squint_core.get(squint_core.get(ctx, "fixed"), "cadences"), squint_core.get(ctx, "index"));
const place_8 = squint_core.get(ctx, "place");
const n_9 = squint_core.count(squint_core.get(place_8, "soprano"));
const vec___1_10 = quarters(n_9, (() => {
const or_11_12 = squint_core.get(c_7, "hold");
if (squint_core.truth_(or_11_12)) {
return or_11_12} else {
return 0};

})());
const q0_13 = squint_core.nth(vec___1_10, 0, null);
const q1_14 = squint_core.nth(vec___1_10, 1, null);
const q2_15 = squint_core.nth(vec___1_10, 2, null);
const b_16 = squint_core.get(cand, "bass");
const vec___4_17 = squint_core.get(c_7, "abs");
const __18 = squint_core.nth(vec___4_17, 0, null);
const p_19 = squint_core.nth(vec___4_17, 1, null);
const f_20 = squint_core.nth(vec___4_17, 2, null);
if (!squint_core._EQ_(t.pc(squint_core.nth(b_16, q1_14)), p_19)) {
return ({"why": "its penultimate bass is not the cadence's"})} else {
if (!squint_core._EQ_(t.pc(squint_core.nth(b_16, q2_15)), f_20)) {
return ({"why": "its last bass is not the cadence's"})} else {
if (squint_core.not(squint_core.some((function (_PERCENT_1) {
return (_PERCENT_1 === t.pc(squint_core.nth(b_16, q0_13)));

}), family(cstep, ctx, place_8, c_7)))) {
return ({"why": "its bass before the cadence is not of the cadence's family"})} else {
return null}}};

})});

};
var cadence_weight = function (cstep) {
return ({"id": "bass/cadence-member", "kind": "soft", "doc": "The member of the cadence's family the line takes, as step 1 weighs it: what step 1 charges the cadence with that bass before it, beyond what it charges the cadence it chose.", "fn": (function (ctx, cand) {
const c_1 = squint_core.nth(squint_core.get(squint_core.get(ctx, "fixed"), "cadences"), squint_core.get(ctx, "index"));
const place_2 = squint_core.get(ctx, "place");
const q0_3 = squint_core.first(quarters(squint_core.count(squint_core.get(place_2, "soprano")), (() => {
const or_4_5 = squint_core.get(c_1, "hold");
if (squint_core.truth_(or_4_5)) {
return or_4_5} else {
return 0};

})()));
const pc_6 = t.pc(squint_core.nth(squint_core.get(cand, "bass"), q0_3));
const cs_7 = member_costs(cstep, ctx, place_2, c_1, squint_core.get(ctx, "style"));
const own_8 = squint_core.get(cs_7, squint_core.first(squint_core.get(c_1, "abs")));
const x_9 = squint_core.get(cs_7, pc_6);
if (((!(x_9 == null)) && (((!(own_8 == null)) && (!(pc_6 === squint_core.first(squint_core.get(c_1, "abs")))))))) {
return ({"cost": (x_9 - own_8), "why": (function () {
return `${"before the cadence "}${t.fifths_name((squint_core.get(squint_core.get(c_1, "key"), "tonic") + squint_core.get(t.syllables, t.deg(squint_core.get(c_1, "key"), (60 + pc_6)))))??''}${" where step 1 chose "}${t.fifths_name((squint_core.get(squint_core.get(c_1, "key"), "tonic") + squint_core.get(t.syllables, squint_core.nth(squint_core.get(c_1, "bass"), 0))))??''}${": step 1 charges it "}${(x_9 - own_8).toFixed(2)??''}${" more"}`;

})});
};

})});

};
var rules = function (cstep) {
return squint_core.into([kept_cadence(cstep), cadence_weight(cstep)], squint_core.map(group_rule, groups));

};
var step = function (cstep) {
return ({"id": "bass", "doc": "Under each phrase, the whole bass to its fermata, inside its cadence: the quarter before it and every register.", "places": (function (ctx) {
return squint_core.get(squint_core.get(ctx, "given"), "phrases");

}), "candidates": (function (ctx, place) {
const temp__23135__auto___1 = squint_core.nth(squint_core.get(squint_core.get(ctx, "fixed"), "cadences"), squint_core.get(ctx, "index"));
if (squint_core.truth_(temp__23135__auto___1)) {
const c_2 = temp__23135__auto___1;
return cad.per_place(ctx, place, `${"bass "}${squint_core.get(c_2, "id")??''}`, squint_core.get(c_2, "key"), (function () {
return lines(cstep, ctx, place, c_2);

}));
} else {
return []};

}), "rules": rules(cstep)});

};
var problem = function (p) {
const cstep_1 = squint_core.first(squint_core.filter((function (_PERCENT_1) {
return (squint_core.get(_PERCENT_1, "id") === "cadences");

}), squint_core.get(p, "steps")));
return squint_core.update(p, "steps", (function (_PERCENT_1) {
return squint_core.conj(squint_core.vec(_PERCENT_1), step(cstep_1));

}));

};

export { kept_cadence, member_costs, bridge_key, group_rule, lines, members, constraints, key_text, quarters, rules, root_pc, names, step1_ctx, family, line_cost, problem, cadence_weight, draws, groups, step }
