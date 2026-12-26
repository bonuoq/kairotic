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
var packages = (await Promise.all([load("rules", "rules.mjs"), load("cac", "partimento.mjs")]));
var rules_js = squint_core.nth(packages, 0);
var partimento_js = squint_core.nth(packages, 1);
var skeletons = sch.skeletons(partimento_js);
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
const G__1_1 = ({"soprano": squint_core.get(phrase, "soprano"), "key": k, "strong": squint_core.get(phrase, "strong"), "continuo": continuo, "learn": true});
if (squint_core.truth_(allow)) {
return ({...G__1_1,["allowAt"]:allow})} else {
return G__1_1};

})());

};
var line_cost = function (w, parts) {
return squint_core.reduce((function (acc, p__2) {
const vec___1_4 = p__2;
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
var elaboration_lines = function (phrase, k) {
const pr_1 = bass.problem(plan.problem(k, [phrase], tables));
const __2 = (squint_core.get(pr_1, "given")["partimento"] = partimento_js);
const __3 = (squint_core.get(pr_1, "given")["skeletons"] = skeletons);
const out_4 = core.solve(pr_1, ({"weights": ({}), "off": []}), ({}));
const e_5 = squint_core.first(squint_core.filter((function (_PERCENT_1) {
return (squint_core.get(_PERCENT_1, "step") === "bass");

}), squint_core.get(out_4, "trace")));
const cad_6 = squint_core.first(squint_core.get(squint_core.get(out_4, "chosen"), "cadences"));
if (squint_core.not(e_5)) {
return []} else {
return squint_core.mapv((function (a) {
const c_7 = squint_core.get(a, "cand");
return ({"bass": squint_core.get(c_7, "bass"), "figures": squint_core.get(c_7, "figures"), "chords": squint_core.get(c_7, "chords"), "keys": squint_core.get(c_7, "keys"), "cost": squint_core.get(a, "cost"), "source": squint_core.get(c_7, "source"), "why": `${"Study 89: the cadence "}${squint_core.get(cad_6, "id")??''}${" chosen first; the bass from its source "}${squint_core.get(c_7, "source-name")??''}`});

}), squint_core.take(how_many, squint_core.get(e_5, "alternatives")))};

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
const G__3_8 = ({"midi": m, "units": 1, "strong": [squint_core.boolean$(squint_core.nth(squint_core.get(phrase, "strong"), t, false))], "key": squint_core.nth(squint_core.get(l, "keys"), t)});
const G__3_9 = ((squint_core.truth_(f_2)) ? (({...G__3_8,["fig"]:f_2})) : (G__3_8));
if (squint_core.truth_(pcs_3)) {
return squint_core.assoc(G__3_9, "pcs", pcs_3)} else {
return G__3_9};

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
const G__4_2 = ch;
switch (G__4_2) {case "#":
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

export { entry, ENGINES, voices_fit, counterpoint_lines, partimento_lines, moves, key_text, how_many, octave_figures, elaboration_lines, skeleton_width, inner, tonic_pc, system, bridge_lines, ends, write, apart }
