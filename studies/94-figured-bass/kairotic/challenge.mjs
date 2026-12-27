// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/challenge.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import { load } from '../../_shared/packages.mjs';
import * as under from '../../76-continuo/kairotic/under.mjs';
import * as continuo from '../../76-continuo/kairotic/continuo.mjs';
import * as v76 from '../../76-continuo/kairotic/rules.mjs';
import * as real from '../../76-continuo/kairotic/realize.mjs';
import * as skel from '../../93-tetrachord/kairotic/skeleton.mjs';
import * as core from '../../89-elaboration/kairotic/core.mjs';
import * as plan from '../../89-elaboration/kairotic/plan.mjs';
import * as bass from '../../89-elaboration/kairotic/bass.mjs';
import * as voices from '../../89-elaboration/kairotic/voices.mjs';
import * as sch from '../../89-elaboration/kairotic/schemata.mjs';
import { tables } from '../../89-elaboration/kairotic/cadence_tables.mjs';
import { readEdn, readText } from '../../75-voice/kairotic/edn.mjs';
var packages = (await Promise.all([load("rules", "rules.mjs"), load("cac", "partimento.mjs")]));
var rules_js = squint_core.nth(packages, 0);
var partimento_js = squint_core.nth(packages, 1);
var skeletons = sch.skeletons(partimento_js);
var continuo_styles = readEdn((await readText((new URL("../continuo.edn", import.meta.url)))));
for (let G__1 of squint_core.iterable(continuo_styles)) {
let st1 = G__1;
if (squint_core.truth_(rules_js.STYLES[squint_core.get(st1, "style")])) {
} else {
rules_js.defineStyle(st1)}
};
var ENGINES = [({"id": "bridge", "name": "The bridge", "from": "Studies 63 and 76 (under.mjs)", "figures": "its own", "why": "the commonest ways under each quarter, counted from Bach's chorales: bass and chords drawn together"}), ({"id": "partimento", "name": "Partimento", "from": "Study 93's skeleton, partimento-1 (Studies 51–59)", "figures": "its own: the Rule of the Octave", "why": "a bass a partimento player's rules allow under the melody, note against note; each note its Rule of the Octave chord"}), ({"id": "counterpoint", "name": "Counterpoint", "from": "Study 93's skeleton, canon-2 (Studies 38–46)", "figures": "the bridge's", "why": "a bass the rules of two-voice counterpoint allow under the melody, note against note; it has no figures, so the bridge chooses its chords"}), ({"id": "elaboration", "name": "Elaboration", "from": "Study 89, steps 1 and 2", "figures": "its sources': the bridge's, or the schemata's through it", "why": "the cadence chosen first, then the bass inside it, from all of Study 89's sources: a combination of the others"})];
var how_many = 6;
var key_text = function (k) {
return `${squint_core.get(k, "tonic")??''}${" "}${squint_core.get(k, "mode")??''}`;

};
var distinct_by_bass = function (ls) {
const seen_1 = (new Set());
return squint_core.filterv((function (l) {
const k_2 = squint_core.get(l, "bass").join(" ");
if (squint_core.truth_(seen_1.has(k_2))) {
return null} else {
seen_1.add(k_2);
return true;
};

}), ls);

};
var bridge_of = function (phrase, k, allow) {
return under.underBridge((() => {
const G__2_1 = ({"soprano": squint_core.get(phrase, "soprano"), "key": k, "strong": squint_core.get(phrase, "strong"), "continuo": continuo, "learn": true});
if (squint_core.truth_(allow)) {
return ({...G__2_1,["allowAt"]:allow})} else {
return G__2_1};

})());

};
var line_cost = function (w, parts) {
return squint_core.reduce((function (acc, p__3) {
const vec___1_4 = p__3;
const f_5 = squint_core.nth(vec___1_4, 0, null);
const v_6 = squint_core.nth(vec___1_4, 1, null);
return (acc + ((() => {
const or_7_8 = w[f_5];
if (squint_core.truth_(or_7_8)) {
return or_7_8} else {
return 0};

})() * v_6));

}), 0, Object.entries(parts));

};
var draws = function (u, n, seed) {
if (squint_core.not(u.possible)) {
return []} else {
const r_1 = core.rng(seed);
const w_2 = u.weights;
return distinct_by_bass(squint_core.sort_by("cost", squint_core.keep((function (_) {
const temp__23171__auto___3 = u.draw(r_1);
if (squint_core.truth_(temp__23171__auto___3)) {
const d_4 = temp__23171__auto___3;
return ({"bass": squint_core.vec(d_4.bass), "figures": squint_core.vec(d_4.figures), "chords": squint_core.vec(d_4.chords), "keys": squint_core.vec(d_4.keys), "cost": line_cost(w_2, d_4.parts)});
};

}), squint_core.range(n))));
};

};
var bridge_lines = function (phrase, k) {
return squint_core.mapv((function (_PERCENT_1) {
return squint_core.assoc(_PERCENT_1, "why", "the bridge's commonest ways under each quarter (Study 63, tuned in Study 76)");

}), squint_core.take(how_many, draws(bridge_of(phrase, k, null), 32, 94)));

};
var skeleton_width = 150;
var distinct_by_bass_midis = function (ls) {
const seen_1 = (new Set());
return squint_core.filterv((function (l) {
const k_2 = squint_core.mapv((function (_PERCENT_1) {
return squint_core.mod(_PERCENT_1, 12);

}), squint_core.get(l, "midis")).join(" ");
if (squint_core.truth_(seen_1.has(k_2))) {
return null} else {
seen_1.add(k_2);
return true;
};

}), ls);

};
var skeleton_of = function (phrase, k, set_name) {
const g_1 = skel.givenOfLine(({"key": k, "midis": squint_core.get(phrase, "soprano"), "strong": squint_core.get(phrase, "strong")}));
const J_2 = skel.judges(g_1, ({"ends": [8, 3, 5]}));
const K_3 = squint_core.get(g_1, "K");
const ls_4 = skel.bestLines(g_1, J_2, ({"width": skeleton_width, "rules": set_name}));
return squint_core.vec(squint_core.take(how_many, distinct_by_bass_midis(squint_core.mapv((function (l) {
return squint_core.assoc(l, "midis", squint_core.mapv((function (_PERCENT_1) {
return skel.midi(K_3, _PERCENT_1);

}), squint_core.get(l, "U")), "g", g_1);

}), ls_4))));

};
var octave_figures = function (g, codes) {
const K_1 = squint_core.get(g, "K");
const k_2 = squint_core.get(g, "key");
const notes_3 = squint_core.mapv((function (_) {
return ({"key": k_2});

}), codes);
const drs_4 = squint_core.mapv((function (c) {
return ({"d": skel.D(c), "r": skel.A(c)});

}), codes);
return squint_core.mapv((function (i) {
return rules_js.octaveDefault(K_1, notes_3, drs_4, i, 4);

}), squint_core.range(squint_core.count(codes)));

};
var partimento_lines = function (phrase, k) {
return squint_core.mapv((function (l) {
return ({"bass": squint_core.get(l, "midis"), "figures": octave_figures(squint_core.get(l, "g"), squint_core.get(l, "U")), "keys": squint_core.mapv((function (_) {
return key_text(k);

}), squint_core.get(l, "midis")), "cost": squint_core.get(l, "cost"), "sets": squint_core.get(l, "sets"), "why": "partimento-1's rules allow it under the melody, note against note (Study 93's skeleton); its chords the Rule of the Octave's"});

}), skeleton_of(phrase, k, "partimento"));

};
var counterpoint_lines = function (phrase, k) {
return squint_core.vec(squint_core.keep_indexed((function (j, l) {
const pcs_1 = squint_core.mapv((function (_PERCENT_1) {
return squint_core.mod(_PERCENT_1, 12);

}), squint_core.get(l, "midis"));
const allow_2 = squint_core.into(({}), squint_core.map_indexed((function (t, pc) {
return [t, (function (st) {
return (squint_core.mod(squint_core.mod(squint_core.get(st, "b"), 12), 12) === pc);

})];

}), pcs_1));
const d_3 = squint_core.first(draws(bridge_of(phrase, k, allow_2), 8, (940 + j)));
if (squint_core.truth_(d_3)) {
return squint_core.assoc(d_3, "skeleton", squint_core.get(l, "midis"), "sets", squint_core.get(l, "sets"), "why", "canon-2's rules of counterpoint allow it under the melody, note against note (Study 93's skeleton); the bridge chose its chords and registers");
};

}), skeleton_of(phrase, k, "counterpoint")));

};
var passage = true;
var elaboration_lines = function (phrase, k) {
const pr_1 = bass.problem(plan.problem(k, [phrase], tables));
const __2 = (squint_core.get(pr_1, "given")["partimento"] = partimento_js);
const __3 = (squint_core.get(pr_1, "given")["skeletons"] = skeletons);
const __4 = (squint_core.get(pr_1, "given")["passage"] = passage);
const out_5 = core.solve(pr_1, ({"weights": ({}), "off": []}), ({}));
const e_6 = squint_core.first(squint_core.filter((function (_PERCENT_1) {
return (squint_core.get(_PERCENT_1, "step") === "bass");

}), squint_core.get(out_5, "trace")));
const cad_7 = squint_core.first(squint_core.get(squint_core.get(out_5, "chosen"), "cadences"));
if (squint_core.not(e_6)) {
return []} else {
return squint_core.mapv((function (a) {
const c_8 = squint_core.get(a, "cand");
return ({"bass": squint_core.get(c_8, "bass"), "figures": squint_core.get(c_8, "figures"), "chords": squint_core.get(c_8, "chords"), "keys": squint_core.get(c_8, "keys"), "cost": squint_core.get(a, "cost"), "source": squint_core.get(c_8, "source"), "why": `${"Study 89: the cadence "}${squint_core.get(cad_7, "id")??''}${" chosen first (the phrase a passage, not a whole piece: it may end open); the bass from its source "}${squint_core.get(c_8, "source-name")??''}`});

}), squint_core.take(how_many, squint_core.get(e_6, "alternatives")))};

};
var bach4_figure = squint_core.assoc(voices.engine_figure, "6/4/3", "6/4/3", "6/5/3", "6/5", "6", "6/3", "", "5/3", "5", "5/3");
var figure_of = function (l, t) {
const ch_1 = squint_core.nth((() => {
const or_2_3 = squint_core.get(l, "chords");
if (squint_core.truth_(or_2_3)) {
return or_2_3} else {
return []};

})(), t, null);
const or_4_5 = ((squint_core.truth_(ch_1)) ? (squint_core.get(ch_1, "figure")) : (null));
if (squint_core.truth_(or_4_5)) {
return or_4_5} else {
return squint_core.nth(squint_core.get(l, "figures"), t, null)};

};
var outer_of = function (phrase, l) {
const units_1 = squint_core.vec(squint_core.map_indexed((function (t, m) {
const f_2 = squint_core.get(bach4_figure, figure_of(l, t));
const pcs_3 = (() => {
const temp__23171__auto___4 = squint_core.nth((() => {
const or_5_6 = squint_core.get(l, "chords");
if (squint_core.truth_(or_5_6)) {
return or_5_6} else {
return []};

})(), t, null);
if (squint_core.truth_(temp__23171__auto___4)) {
const ch_7 = temp__23171__auto___4;
return real.pcsOf(ch_7);
};

})();
const G__4_8 = ({"midi": m, "units": 1, "strong": [squint_core.boolean$(squint_core.nth(squint_core.get(phrase, "strong"), t, false))], "key": squint_core.nth(squint_core.get(l, "keys"), t)});
const G__4_9 = ((squint_core.truth_(f_2)) ? (({...G__4_8,["fig"]:f_2})) : (G__4_8));
if (squint_core.truth_(pcs_3)) {
return squint_core.assoc(G__4_9, "pcs", pcs_3)} else {
return G__4_9};

}), squint_core.get(l, "bass")));
const sop_10 = squint_core.mapv((function (m, s) {
return ({"midi": m, "units": 1, "strong": [squint_core.boolean$(s)]});

}), squint_core.get(phrase, "soprano"), squint_core.get(phrase, "strong"));
try{
return v76.fromOuter(({"bass": units_1, "soprano": sop_10, "key": squint_core.last(squint_core.get(l, "keys")), "figuresWeight": 0, "style": voices.style}));
}
catch(__11){
return null;
}
;

};
var voices_fit = function (phrase, l) {
const ob_1 = outer_of(phrase, l);
const n_2 = ((squint_core.truth_(ob_1)) ? (ob_1.countWithin(3000)) : (null));
if ((ob_1 == null)) {
return ({"fits": false, "why": "bach-4 cannot read this bass"})} else {
if ((((n_2 == null)) || ((n_2 > 0)))) {
return ({"fits": true, "count": n_2})} else {
return ({"fits": false, "why": "no alto and tenor obey its figures"})}};

};
var letter_pc = ({"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11});
var tonic_pc = function (k) {
const t_1 = squint_core.get(k, "tonic");
return squint_core.mod(squint_core.reduce((function (pc, ch) {
const G__5_2 = ch;
switch (G__5_2) {case "#":
return (pc + 1);

break;
case "♯":
return (pc + 1);

break;
case "b":
return (pc - 1);

break;
case "♭":
return (pc - 1);

break;
default:
return pc};

}), squint_core.get(letter_pc, squint_core.subs(t_1, 0, 1)), squint_core.rest(t_1)), 12);

};
var ends = function (l, k) {
const t_1 = (squint_core.count(squint_core.get(l, "bass")) - 1);
const tonic_2 = tonic_pc(k);
if ((((squint_core.mod(squint_core.nth(squint_core.get(l, "bass"), t_1), 12) === tonic_2)) && (squint_core.contains_QMARK_((new Set (["5/3", "", "5", null])), figure_of(l, t_1))))) {
return "root"} else {
if ((squint_core.mod(squint_core.nth(squint_core.get(l, "bass"), t_1), 12) === tonic_2)) {
return "inverted"} else {
return "elsewhere"}};

};
var moves = function (l) {
const b_1 = squint_core.get(l, "bass");
const ds_2 = squint_core.mapv((function (x, y) {
return Math.abs((y - x));

}), b_1, squint_core.rest(b_1));
return ({"steps": squint_core.count(squint_core.filter((function (_PERCENT_1) {
return ((1 <= _PERCENT_1) && (_PERCENT_1 <= 2));

}), ds_2)), "leaps": squint_core.count(squint_core.filter((function (_PERCENT_1) {
return (_PERCENT_1 > 2);

}), ds_2)), "held": squint_core.count(squint_core.filter(squint_core.zero_QMARK_, ds_2)), "range": (squint_core.apply(squint_core.max, b_1) - squint_core.apply(squint_core.min, b_1))});

};
var apart = function (a, b) {
const n_1 = squint_core.min(squint_core.count(squint_core.get(a, "bass")), squint_core.count(squint_core.get(b, "bass")));
if ((n_1 === 0)) {
return 1} else {
return (squint_core.count(squint_core.filter((function (t) {
return !(squint_core.mod(squint_core.nth(squint_core.get(a, "bass"), t), 12) === squint_core.mod(squint_core.nth(squint_core.get(b, "bass"), t), 12));

}), squint_core.range(n_1))) / n_1)};

};
var inner = function (phrase, l) {
const temp__23171__auto___1 = outer_of(phrase, l);
if (squint_core.truth_(temp__23171__auto___1)) {
const ob_2 = temp__23171__auto___1;
try{
const R_3 = ob_2.engine(({"temp": 0.05, "r": real.rng((94 + squint_core.reduce(squint_core._PLUS_, 0, squint_core.get(l, "bass"))))}));
if (squint_core.truth_(R_3)) {
return ({"alto": squint_core.mapv((function (_PERCENT_1) {
return ob_2.midi(_PERCENT_1);

}), squint_core.get(R_3, "alto")), "tenor": squint_core.mapv((function (_PERCENT_1) {
return ob_2.midi(_PERCENT_1);

}), squint_core.get(R_3, "tenor"))});
};
}
catch(__4){
return null;
}
;
};

};
var stop_at = function (phrase, l) {
const temp__23171__auto___1 = outer_of(phrase, l);
if (squint_core.truth_(temp__23171__auto___1)) {
const ob_2 = temp__23171__auto___1;
const temp__23171__auto___3 = (() => {
try{
return ob_2.deadEnd();
}
catch(__4){
return null;
}

})();
if (squint_core.truth_(temp__23171__auto___3)) {
const d_5 = temp__23171__auto___3;
return d_5.unit;
};
};

};
var padded = function (v, n) {
return squint_core.mapv((function (t) {
return squint_core.nth(((squint_core.truth_(v)) ? (v) : ([])), t, null);

}), squint_core.range(n));

};
var spliced = function (l, g, from) {
const n_1 = squint_core.count(squint_core.get(l, "bass"));
const part_2 = (function (f) {
return squint_core.vec(squint_core.concat(squint_core.take(from, padded(squint_core.get(l, f), n_1)), squint_core.drop(from, padded(squint_core.get(g, f), n_1))));

});
return ({"bass": part_2("bass"), "figures": part_2("figures"), "chords": part_2("chords"), "keys": part_2("keys")});

};
var redo_tries = 12;
var engine_name = function (id) {
return squint_core.get(squint_core.first(squint_core.filter((function (_PERCENT_1) {
return (squint_core.get(_PERCENT_1, "id") === id);

}), ENGINES)), "name");

};
var redone = function (phrase, k, l, j, u, from, by) {
const n_1 = squint_core.count(squint_core.get(l, "bass"));
return squint_core.assoc(by, "redone", ({"of": j, "stop": u, "from": from, "n": n_1, "engine": squint_core.get(by, "engine"), "line": squint_core.get(by, "line")}), "cost", null, "why", `${"alto and tenor stopped at quarter "}${(u + 1)}${"; the first "}${from??''}${" of its "}${n_1??''}${" kept, the rest "}${((squint_core.truth_(squint_core.get(by, "engine"))) ? (`${"from "}${engine_name(squint_core.get(by, "engine"))??''}${"'s bass "}${(squint_core.get(by, "line") + 1)}${", under which they fit"}`) : ("drawn anew by the bridge, the kept quarters held to their bass and its chord's root"))??''}`, "fit", voices_fit(phrase, by), "ends", ends(by, k), "moves", moves(by));

};
var by_splice = function (phrase, l, from, donors) {
const b_1 = squint_core.get(l, "bass");
const near_2 = squint_core.take(redo_tries, squint_core.sort_by((function (p__6) {
const vec___3_6 = p__6;
const __7 = squint_core.nth(vec___3_6, 0, null);
const __8 = squint_core.nth(vec___3_6, 1, null);
const g_9 = squint_core.nth(vec___3_6, 2, null);
return Math.abs((squint_core.nth(squint_core.get(g_9, "bass"), from) - squint_core.nth(b_1, (from - 1))));

}), squint_core.filter((function (p__7) {
const vec___10_13 = p__7;
const __14 = squint_core.nth(vec___10_13, 0, null);
const __15 = squint_core.nth(vec___10_13, 1, null);
const g_16 = squint_core.nth(vec___10_13, 2, null);
if ((squint_core.count(squint_core.get(g_16, "bass")) === squint_core.count(b_1))) {
if ((Math.abs((squint_core.nth(squint_core.get(g_16, "bass"), from) - squint_core.nth(b_1, (from - 1)))) <= 12)) {
return !squint_core._EQ_(squint_core.vec(squint_core.drop(from, squint_core.get(g_16, "bass"))).join(" "), squint_core.vec(squint_core.drop(from, b_1)).join(" "))} else {
return false}} else {
return false};

}), donors)));
return squint_core.some((function (p__8) {
const vec___17_20 = p__8;
const id_21 = squint_core.nth(vec___17_20, 0, null);
const i_22 = squint_core.nth(vec___17_20, 1, null);
const g_23 = squint_core.nth(vec___17_20, 2, null);
const x_24 = spliced(l, g_23, from);
if (squint_core.truth_(squint_core.get(voices_fit(phrase, x_24), "fits"))) {
return squint_core.assoc(x_24, "engine", id_21, "line", i_22);
};

}), near_2);

};
var by_bridge = function (phrase, k, l, from) {
const allow_1 = squint_core.into(({}), squint_core.lazy((function* () {
for (let G__2 of squint_core.iterable(squint_core.range(from))) {
const t_3 = G__2;
yield (yield* (function* () {
const b_4 = squint_core.mod(squint_core.nth(squint_core.get(l, "bass"), t_3), 12);
const root_5 = squint_core.get(squint_core.nth((yield* (function* () {
const or_6_7 = squint_core.get(l, "chords");
if (squint_core.truth_(or_6_7)) {
return or_6_7} else {
return []};

})()), t_3, null), "root");
return [t_3, (function (s) {
if ((squint_core.mod(s.b, 12) === b_4)) {
if ((root_5 == null)) {
return true} else {
return squint_core._EQ_(root_5, s.root)}} else {
return false};

})];

})());
}
return null;

})));
const ds_8 = draws(bridge_of(phrase, k, allow_1), 16, (94 + from));
return squint_core.some((function (d) {
const x_9 = spliced(l, d, from);
if (squint_core.truth_(((!squint_core._EQ_(squint_core.get(x_9, "bass").join(" "), squint_core.get(l, "bass").join(" "))) && (squint_core.get(voices_fit(phrase, x_9), "fits"))))) {
return x_9;
};

}), ds_8);

};
var redo = function (phrase, k, id, all) {
const donors_1 = squint_core.vec(squint_core.lazy((function* () {
for (let G__2 of squint_core.iterable(Object.entries(all))) {
const vec___3_6 = G__2;
const e_7 = squint_core.nth(vec___3_6, 0, null);
const ls_8 = squint_core.nth(vec___3_6, 1, null);
for (let G__9 of squint_core.iterable(squint_core.map_indexed(squint_core.vector, ls_8))) {
const vec___10_13 = G__9;
const i_14 = squint_core.nth(vec___10_13, 0, null);
const g_15 = squint_core.nth(vec___10_13, 1, null);
if (squint_core.truth_((yield* (function* () {
const and_16_17 = squint_core.get(squint_core.get(g_15, "fit"), "fits");
if (squint_core.truth_(and_16_17)) {
return squint_core.not(squint_core.get(g_15, "redone"))} else {
return and_16_17};

})()))) {
yield [e_7, i_14, g_15];}
}
}
return null;

})));
return squint_core.vec(squint_core.keep((function (p__9) {
const vec___18_21 = p__9;
const j_22 = squint_core.nth(vec___18_21, 0, null);
const l_23 = squint_core.nth(vec___18_21, 1, null);
if (((squint_core.not(squint_core.get(l_23, "redone"))) && (squint_core.not(squint_core.get(squint_core.get(l_23, "fit"), "fits"))))) {
const temp__23171__auto___24 = stop_at(phrase, l_23);
if (squint_core.truth_(temp__23171__auto___24)) {
const u_25 = temp__23171__auto___24;
return squint_core.some((function (from) {
if ((from > 0)) {
const temp__23171__auto___26 = (() => {
const or_27_28 = by_splice(phrase, l_23, from, donors_1);
if (squint_core.truth_(or_27_28)) {
return or_27_28} else {
return by_bridge(phrase, k, l_23, from)};

})();
if (squint_core.truth_(temp__23171__auto___26)) {
const x_29 = temp__23171__auto___26;
return redone(phrase, k, l_23, j_22, u_25, from, x_29);
};
};

}), squint_core.distinct([u_25, (u_25 - 1)]));
};
};

}), squint_core.map_indexed(squint_core.vector, squint_core.get(all, id))));

};
var plain_figure = function (f) {
const f_1 = `${((squint_core.truth_(f)) ? (f) : ("5/3"))??''}`.replace((new RegExp("[♯♭♮#]", "g")), "");
if (squint_core._EQ_(f_1, "")) {
return "5/3"} else {
return f_1};

};
var continuo_notes = function (phrase, l) {
return squint_core.vec(squint_core.map_indexed((function (t, m) {
const ch_1 = squint_core.nth((() => {
const or_2_3 = squint_core.get(l, "chords");
if (squint_core.truth_(or_2_3)) {
return or_2_3} else {
return []};

})(), t, null);
const G__10_4 = ({"midi": m, "units": 1, "fig": plain_figure(squint_core.nth(squint_core.get(l, "figures"), t, null)), "strong": [squint_core.boolean$(squint_core.nth(squint_core.get(phrase, "strong"), t, false))]});
const G__10_5 = ((squint_core.truth_(squint_core.nth((() => {
const or_6_7 = squint_core.get(l, "keys");
if (squint_core.truth_(or_6_7)) {
return or_6_7} else {
return []};

})(), t, null))) ? (({...G__10_4,["key"]:squint_core.nth(squint_core.get(l, "keys"), t)})) : (G__10_4));
if (squint_core.truth_(ch_1)) {
return squint_core.assoc(G__10_5, "pcs", real.pcsOf(ch_1))} else {
return G__10_5};

}), squint_core.get(l, "bass")));

};
var pc_names = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];
var local_key = function (l, k, t) {
const temp__23135__auto___1 = squint_core.nth((() => {
const or_2_3 = squint_core.get(l, "keys");
if (squint_core.truth_(or_2_3)) {
return or_2_3} else {
return []};

})(), t, null);
if (squint_core.truth_(temp__23135__auto___1)) {
const s_4 = temp__23135__auto___1;
const vec___5_8 = s_4.split(" ");
const tonic_9 = squint_core.nth(vec___5_8, 0, null);
const mode_10 = squint_core.nth(vec___5_8, 1, null);
return ({"tonic": tonic_9, "mode": ((squint_core.truth_(mode_10)) ? (mode_10) : ("major"))});
} else {
return k};

};
var melody_warnings = function (phrase, l, k, under) {
const sop_1 = squint_core.get(phrase, "soprano");
const n_2 = squint_core.count(sop_1);
const vs_3 = squint_core.conj(squint_core.vec(under), squint_core.get(l, "bass"));
const pc_4 = (function (_PERCENT_1) {
return squint_core.mod(_PERCENT_1, 12);

});
const motion_5 = (function (a, b, t) {
if ((t > 0)) {
if (!(squint_core.nth(a, (t - 1)) === squint_core.nth(a, t))) {
return !(squint_core.nth(b, (t - 1)) === squint_core.nth(b, t))} else {
return false}} else {
return false};

});
const interval_6 = (function (a, b, t) {
return squint_core.mod((squint_core.nth(a, t) - squint_core.nth(b, t)), 12);

});
return squint_core.vec(squint_core.lazy((function* () {
for (let G__7 of squint_core.iterable(squint_core.range(n_2))) {
const t_8 = G__7;
const m_9 = squint_core.nth(sop_1, t_8);
const lt_10 = squint_core.mod((tonic_pc(local_key(l, k, t_8)) + 11), 12);
const chord_11 = squint_core.set(squint_core.map((function (_PERCENT_1) {
return pc_4(squint_core.nth(_PERCENT_1, t_8));

}), vs_3));
for (let G__12 of squint_core.iterable(squint_core.concat(((squint_core.truth_((((pc_4(m_9) === lt_10)) && (squint_core.some((function (_PERCENT_1) {
return (pc_4(squint_core.nth(_PERCENT_1, t_8)) === lt_10);

}), vs_3))))) ? ([({"rule": "leading-tone-doubled", "why": `${"the melody's leading tone ("}${squint_core.nth(pc_names, lt_10)??''}${") doubled below it"}`})]) : (null)), squint_core.lazy((function* () {
for (let G__13 of squint_core.iterable(squint_core.map_indexed(squint_core.vector, vs_3))) {
const vec___14_17 = G__13;
const j_18 = squint_core.nth(vec___14_17, 0, null);
const v_19 = squint_core.nth(vec___14_17, 1, null);
if (squint_core.truth_((yield* (function* () {
const and_20_21 = motion_5(sop_1, v_19, t_8);
if (squint_core.truth_(and_20_21)) {
if (squint_core.contains_QMARK_((new Set ([0, 7])), interval_6(sop_1, v_19, t_8))) {
return (interval_6(sop_1, v_19, t_8) === interval_6(sop_1, v_19, (t_8 - 1)))} else {
return false}} else {
return and_20_21};

})()))) {
yield ({"rule": "parallels", "why": `${(((interval_6(sop_1, v_19, t_8) === 0)) ? ("octaves") : ("fifths"))??''}${" in a row between the melody and the "}${(((j_18 === (squint_core.count(vs_3) - 1))) ? ("bass") : (squint_core.nth(["right hand's upper voice", "right hand's lower voice", "third voice"], j_18)))??''}`});}
}
return null;

})), ((squint_core.contains_QMARK_(chord_11, pc_4(m_9))) ? (null) : ([({"rule": "outside-chord", "why": `${"the melody's "}${squint_core.nth(pc_names, pc_4(m_9))??''}${" is not in the chord"}${((squint_core.truth_(squint_core.nth(squint_core.get(phrase, "strong"), t_8, false))) ? (", on a strong beat") : (": a passing or neighbour note"))??''}`})])), ((squint_core.truth_(squint_core.some((function (_PERCENT_1) {
return (squint_core.nth(_PERCENT_1, t_8) > m_9);

}), under))) ? ([({"rule": "above-melody", "why": "the right hand goes above the melody"})]) : (null))))) {
const w_22 = G__12;
yield squint_core.assoc(w_22, "t", t_8);
}
}
return null;

})));

};
var continuo_of = function (phrase, l, k) {
try{
const notes_4 = continuo_notes(phrase, l);
const key_5 = (() => {
const or_6_7 = squint_core.last(squint_core.get(l, "keys"));
if (squint_core.truth_(or_6_7)) {
return or_6_7} else {
return key_text(k)};

})();
const ob0_8 = rules_js.fromNotes(({"notes": notes_4, "key": key_5, "voices": 3, "style": "continuo-3"}));
const low_9 = Math.floor((ob0_8.code(squint_core.apply(squint_core.min, squint_core.get(phrase, "soprano"))) / 3));
const r_10 = real.rng((94 + squint_core.reduce(squint_core._PLUS_, 0, squint_core.get(l, "bass"))));
const vec___1_11 = (() => {
const or_16_17 = squint_core.some((function (hi) {
const style_12 = `${"continuo-3/under-"}${hi??''}`;
const __13 = ((squint_core.truth_(rules_js.STYLES[style_12])) ? (null) : (rules_js.defineStyle(({"style": style_12, "version": "0.1.0", "extends": "continuo-3", "voice": ({"extends": "partimento-1", "rules": squint_core.conj(squint_core.vec(squint_core.get(squint_core.get(squint_core.second(continuo_styles), "voice"), "rules")), ["range", ({"lo": 4, "hi": hi})])})}))));
const o_14 = rules_js.fromNotes(({"notes": notes_4, "key": key_5, "voices": 3, "style": style_12}));
const x_15 = o_14.engine(({"temp": 0.05, "r": r_10}));
if (squint_core.truth_(x_15)) {
return [o_14, x_15];
};

}), [(low_9 - 1), (low_9 + 1), (low_9 + 3)]);
if (squint_core.truth_(or_16_17)) {
return or_16_17} else {
return [ob0_8, ob0_8.engine(({"temp": 0.05, "r": r_10}))]};

})();
const ob_18 = squint_core.nth(vec___1_11, 0, null);
const R_19 = squint_core.nth(vec___1_11, 1, null);
if (squint_core.not(R_19)) {
return ({"why": "no continuo over this bass"})} else {
const upper_20 = [squint_core.mapv((function (_PERCENT_1) {
return ob_18.midi(_PERCENT_1);

}), R_19.top), squint_core.mapv((function (_PERCENT_1) {
return ob_18.midi(_PERCENT_1);

}), R_19.middle)];
const strict_21 = (() => {
try{
return rules_js.fromNotes(({"notes": notes_4, "key": key_5, "voices": 3, "style": "continuo-strict"})).judge(R_19);
}
catch(__22){
return null;
}

})();
const unit_23 = ((squint_core.truth_(strict_21)) ? ((() => {
const G__11_24 = (new RegExp("^unit (\\d+)")).exec(strict_21);
const G__11_25 = (((G__11_24 == null)) ? (null) : (G__11_24[1]));
if ((G__11_25 == null)) {
return null} else {
return Number(G__11_25)};

})()) : (null));
return ({"upper": upper_20, "warnings": squint_core.vec(squint_core.concat(((squint_core.truth_(strict_21)) ? ([({"t": ((squint_core.truth_(unit_23)) ? ((unit_23 - 1)) : (0)), "rule": "continuo-strict", "why": `${"by the rules of dissonance: "}${strict_21.replace((new RegExp("^unit \\d+: ")), "")??''}`})]) : (null)), melody_warnings(phrase, l, k, upper_20)))});
};
}
catch(e_26){
return ({"why": `${"no continuo: "}${e_26.message??''}`});
}
;

};
var writers = ({"bridge": bridge_lines, "partimento": partimento_lines, "counterpoint": counterpoint_lines, "elaboration": elaboration_lines});
var write = function (phrase, k, opts) {
const only_1 = (() => {
const or_2_3 = squint_core.get(opts, "engines");
if (squint_core.truth_(or_2_3)) {
return or_2_3} else {
return squint_core.mapv("id", ENGINES)};

})();
return squint_core.into(({}), squint_core.lazy((function* () {
for (let G__4 of squint_core.iterable(only_1)) {
const id_5 = G__4;
yield (yield* (function* () {
const t0_6 = performance.now();
const ls_7 = (yield* (function* () {
try{
return squint_core.get(writers, id_5)(phrase, k);
}
catch(e_8){
console.warn(id_5, e_8.message);
return [];
}

})());
const ls_9 = squint_core.mapv((function (l) {
return squint_core.assoc(l, "fit", voices_fit(phrase, l), "ends", ends(l, k), "moves", moves(l));

}), ls_7);
return [id_5, ({"lines": ls_9, "ms": (performance.now() - t0_6)})];

})());
}
return null;

})));

};
var entry = function (id, i, phrase, k, lines) {
return ({"step": "figured-bass", "place": ({"id": `${"phrase "}${(i + 1)}`, "label": `${"phrase "}${(i + 1)}`}), "chosen": ((squint_core.truth_(squint_core.seq(lines))) ? ("0") : (null)), "by": "engine", "remain": squint_core.count(lines), "why": squint_core.get(squint_core.first(squint_core.filter((function (_PERCENT_1) {
return (squint_core.get(_PERCENT_1, "id") === id);

}), ENGINES)), "why"), "alternatives": squint_core.vec(squint_core.map_indexed((function (j, l) {
return ({"id": `${j??''}`, "label": squint_core.get(l, "figures").join(" "), "claims": [({"claim": `${"a bass of "}${id??''}`, "rule": `${"engine/"}${id??''}`, "by": id, "at": `${"phrase "}${(i + 1)}`, "why": squint_core.get(l, "why"), "cost": squint_core.get(l, "cost")})], "cost": squint_core.get(l, "cost")});

}), lines)), "refused": []});

};
var system = function (id, melody) {
return ({"id": `${"figured-bass/"}${id??''}`, "title": squint_core.get(squint_core.first(squint_core.filter((function (_PERCENT_1) {
return (squint_core.get(_PERCENT_1, "id") === id);

}), ENGINES)), "name"), "given": `${squint_core.count(squint_core.get(melody, "phrases"))??''}${" phrases in "}${key_text(squint_core.get(melody, "key"))??''}`, "moment": "written", "topoi": [], "run": (function (_) {
return squint_core.vec(squint_core.map_indexed((function (i, p) {
return entry(id, i, p, squint_core.get(melody, "key"), squint_core.get(squint_core.get(write(p, squint_core.get(melody, "key"), ({"engines": [id]})), id), "lines"));

}), squint_core.get(melody, "phrases")));

})});

};

export { entry, ENGINES, melody_warnings, voices_fit, redo, counterpoint_lines, partimento_lines, moves, key_text, passage, how_many, octave_figures, stop_at, elaboration_lines, redo_tries, continuo_styles, skeleton_width, continuo_of, inner, tonic_pc, system, bridge_lines, ends, write, apart }
