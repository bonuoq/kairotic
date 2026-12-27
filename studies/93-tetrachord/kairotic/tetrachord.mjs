// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/tetrachord.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import { readEdn, readText } from '../../75-voice/kairotic/edn.mjs';
import { solve, rng } from '../../89-elaboration/kairotic/core.mjs';
import { matching, whyNot } from '../../91-topoi/kairotic/contract.mjs';
import { load } from '../../_shared/packages.mjs';
import * as S from './skeleton.mjs';
import * as G from './figures.mjs';
var soft = (await load("rules", "soft.mjs"));
var line_weights = soft.defaultWeights();
var units = S.N;
var halves = (units - 1);
var PLACES = ({"mould": 0, "skeleton": 1, "rhythm": (1 + units), "figures": (1 + units + halves), "end": (1 + units + halves + halves)});
var cell_names = Object.keys(G.CELLS);
var beam = 300;
var loadMoulds = async function () {
const M_1 = readEdn((await readText((new URL("../moulds.edn", import.meta.url)))));
return squint_core.assoc(M_1, "style", squint_core.nth(squint_core.get(M_1, "styles"), 0));

};
var words = squint_core.merge(Object.fromEntries(squint_core.mapv((function (w) {
return [squint_core.get(w, "id"), squint_core.get(w, "doc")];

}), soft.SOFT)), ({"inside-the-bar": "The skeleton moves inside a bar, where the figures would.", "imperfect-after-discord": "A suspension that goes to a perfect consonance: an imperfect one bears it better (Morley).", "minor-third-at-the-end": "It ends on a minor 3rd."}));
var FIGURE_WORDS = squint_core.merge(words, ({"figure": "what the style makes this figure cost", "goes-on": "it goes on the way the one before went", "in-sequence": "the figure of two half bars before, again"}));
var costs = function (parts, at, in_words) {
return squint_core.vec(squint_core.lazy((function* () {
for (let G__1 of squint_core.iterable(Object.entries(parts))) {
const vec___2_5 = G__1;
const rule_6 = squint_core.nth(vec___2_5, 0, null);
const cost_7 = squint_core.nth(vec___2_5, 1, null);
if ((Math.abs(cost_7) > 1e-9)) {
yield ({"claim": "tetrachord/costs", "rule": rule_6, "by": "engine", "at": at, "cost": cost_7, "why": (yield* (function* () {
const or_8_9 = squint_core.get(in_words, rule_6);
if (squint_core.truth_(or_8_9)) {
return or_8_9} else {
return rule_6};

})())});}
}
return null;

})));

};
var refusal = function (p__16, at) {
const map___1_3 = p__16;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const rule_5 = squint_core.get(map___1_4, "rule");
const why_6 = squint_core.get(map___1_4, "why");
return ({"claim": "tetrachord/refused", "rule": rule_5, "by": "engine", "at": at, "refused": true, "why": why_6});

};
var cheapest = function (xs) {
return xs.reduce((function (a, b) {
if ((b.cost < a.cost)) {
return b} else {
return a};

}));

};
var by_cost = function (xs) {
return xs.slice().sort((function (a, b) {
return (a.cost - b.cost);

}));

};
var choose = function (xs, cost, r, temp) {
if ((squint_core.count(xs) === 0)) {
return null} else {
if ((r == null)) {
return xs.reduce((function (a, b) {
if ((cost(b) < (cost(a) - 1e-9))) {
return b} else {
return a};

}))} else {
const least_1 = xs.reduce((function (m, x) {
return Math.min(m, cost(x));

}), Infinity);
const ws_2 = squint_core.mapv((function (_PERCENT_1) {
return Math.exp(((least_1 - cost(_PERCENT_1)) / temp));

}), xs);
const n_3 = squint_core.count(xs);
let i_4 = 0;
let y_5 = (r() * S.sum(ws_2));
while(true){
if ((i_4 === n_3)) {
return squint_core.nth(xs, (n_3 - 1))} else {
const y_6 = (y_5 - squint_core.nth(ws_2, i_4));
if ((y_6 < 0)) {
return squint_core.nth(xs, i_4)} else {
let G__7 = (i_4 + 1);
let G__8 = y_6;
i_4 = G__7;
y_5 = G__8;
continue;
};
};
;break;
}
;
}};

};
var entry = function (step, place, chosen, alternatives, refused, p__17) {
const map___1_3 = p__17;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const pinned_5 = squint_core.get(map___1_4, "pinned");
const r_6 = squint_core.get(map___1_4, "r");
const warning_7 = squint_core.get(map___1_4, "warning");
const why_8 = squint_core.get(map___1_4, "why");
const how_9 = squint_core.get(map___1_4, "how");
const there_QMARK__10 = (function (x) {
return (squint_core.get(x, "id") === pinned_5);

});
const broken_11 = ((!(pinned_5 == null)) && (squint_core.not(alternatives.some(there_QMARK__10))));
const was_12 = ((broken_11) ? ((() => {
const or_13_14 = refused.find(there_QMARK__10);
if (squint_core.truth_(or_13_14)) {
return or_13_14} else {
return ({"id": pinned_5, "label": pinned_5, "topos": null, "claims": []})};

})()) : (null));
const alternatives_15 = ((broken_11) ? (squint_core.conj(alternatives, squint_core.assoc(was_12, "cost", 0, "futures", undefined))) : (alternatives));
const G__18_16 = ({"step": step, "place": place, "chosen": chosen, "by": ((!(pinned_5 == null)) ? ("musician") : ("engine")), "remain": squint_core.count(alternatives_15), "why": ((!(pinned_5 == null)) ? ("fixed by the musician") : ((((chosen == null)) ? (why_8) : (((squint_core.truth_(how_9)) ? (how_9) : (((squint_core.truth_(r_6)) ? ("drawn, the cheaper the likelier") : ("the least cost")))))))), "alternatives": alternatives_15, "refused": ((broken_11) ? (squint_core.filterv((function (_PERCENT_1) {
return squint_core.not(there_QMARK__10(_PERCENT_1));

}), refused)) : (refused))});
if (squint_core.truth_(warning_7)) {
return ({...G__18_16,["warning"]:warning_7})} else {
return G__18_16};

};
var bar_of = function (t) {
return `${((t >> 1) + 1)}${(((1 === (t & 1))) ? ("½") : (""))??''}`;

};
var short_name = function (id) {
return id.replace(/^(skeleton|figure)\//, "").replace(/\/\w+$/, "");

};
var pin_at = function (pins, i) {
return squint_core.get(pins, i);

};
var kept = (new WeakMap());
var written = function (M, g, J) {
const style_1 = squint_core.get(M, "style");
const moulds_2 = squint_core.get(M, "skeletons");
const k_3 = JSON.stringify([squint_core.get(g, "mode"), squint_core.get(g, "line"), squint_core.get(g, "place"), squint_core.get(style_1, "weights"), squint_core.get(style_1, "ends")]);
if (squint_core.truth_(kept.has(moulds_2))) {
} else {
kept.set(moulds_2, (new Map()))};
const there_4 = kept.get(moulds_2);
if (squint_core.truth_(there_4.has(k_3))) {
} else {
there_4.set(k_3, squint_core.mapv((function (l) {
const facts_5 = S.factsOf(g, squint_core.get(l, "U"));
return squint_core.assoc(l, "facts", facts_5, "moulds", squint_core.mapv("id", matching(moulds_2, facts_5)));

}), S.lines(g, J, ({"style": style_1}))))};
return there_4.get(k_3);

};
var liked_QMARK_ = function (s, id) {
return squint_core.get(s, "liked").includes(id);

};
var dear = function (s, m) {
if (squint_core.truth_(liked_QMARK_(s, squint_core.get(m, "id")))) {
return squint_core.get(s, "liked").indexOf(squint_core.get(m, "id"))} else {
return (squint_core.count(squint_core.get(s, "liked")) + squint_core.get(s, "skeletons").indexOf(m))};

};
var why_no_mould = function (s, m) {
const map___1_3 = s;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const g_5 = squint_core.get(map___1_4, "g");
const all_6 = squint_core.get(map___1_4, "all");
const asks_7 = squint_core.get(m, "when");
const about_given_8 = Object.fromEntries(squint_core.filterv((function (p__19) {
const vec___9_12 = p__19;
const k_13 = squint_core.nth(vec___9_12, 0, null);
const __14 = squint_core.nth(vec___9_12, 1, null);
return ["mode", "place", "line"].includes(k_13);

}), Object.entries(asks_7)));
const given_15 = whyNot(about_given_8, ({"mode": squint_core.get(g_5, "mode"), "place": squint_core.get(g_5, "place"), "line": squint_core.get(g_5, "degrees")}));
if (squint_core.truth_(squint_core.seq(given_15))) {
return given_15.join("; ")} else {
if (squint_core.truth_((() => {
const and_16_17 = squint_core.seq(all_6);
if (squint_core.truth_(and_16_17)) {
return squint_core.every_QMARK_((function (_PERCENT_1) {
return squint_core.seq(whyNot(asks_7, squint_core.get(_PERCENT_1, "facts")));

}), all_6.slice(0, 400))} else {
return and_16_17};

})())) {
return `${"no line here has it ("}${squint_core.mapv((function (p__20) {
const vec___18_21 = p__20;
const k_22 = squint_core.nth(vec___18_21, 0, null);
const v_23 = squint_core.nth(vec___18_21, 1, null);
return `${k_22??''}${" "}${((squint_core.truth_(Array.isArray(v_23))) ? (v_23.slice(1).join(" or ")) : (v_23))??''}`;

}), Object.entries(asks_7)).join(", ")??''}${")"}`} else {
return "another mould, before it, has its lines"}};

};
var mould_step = function (s, p__21) {
const map___1_3 = p__21;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const off_5 = squint_core.get(map___1_4, "off");
const pins_6 = squint_core.get(map___1_4, "pins");
const r_7 = squint_core.get(map___1_4, "r");
const on_8 = squint_core.filterv((function (_PERCENT_1) {
return squint_core.not(off_5.includes(squint_core.get(_PERCENT_1, "id")));

}), squint_core.get(s, "skeletons"));
const lines_of_9 = (new Map(squint_core.mapv((function (m) {
return [squint_core.get(m, "id"), []];

}), on_8)));
const __10 = (() => {
for (let G__11 of squint_core.iterable(squint_core.get(s, "all"))) {
const l_12 = G__11;
const temp__23171__auto___13 = squint_core.get(l_12, "moulds").find((function (id) {
return lines_of_9.has(id);

}));
if (squint_core.truth_(temp__23171__auto___13)) {
const id_14 = temp__23171__auto___13;
lines_of_9.get(id_14).push(l_12)}
}
})();
const moulds_15 = squint_core.vec(squint_core.sort_by((function (_PERCENT_1) {
return dear(s, squint_core.get(_PERCENT_1, "m"));

}), squint_core.mapv((function (m) {
const ls_16 = lines_of_9.get(squint_core.get(m, "id"));
return ({"id": squint_core.get(m, "id"), "m": m, "ls": ls_16, "best": cheapest(ls_16)});

}), squint_core.filterv((function (_PERCENT_1) {
return (squint_core.count(lines_of_9.get(squint_core.get(_PERCENT_1, "id"))) > 0);

}), on_8))));
const none_17 = squint_core.filterv((function (_PERCENT_1) {
return (squint_core.count(lines_of_9.get(squint_core.get(_PERCENT_1, "id"))) === 0);

}), on_8);
const at_18 = [["mould", 0]];
const asked_19 = pin_at(pins_6, 0);
const mine_20 = moulds_15.find((function (x) {
return (squint_core.get(x, "id") === asked_19);

}));
const mould_21 = ((squint_core.truth_(mine_20)) ? (mine_20) : (((squint_core.truth_(asked_19)) ? (null) : (choose(moulds_15, (function (_PERCENT_1) {
return dear(s, squint_core.get(_PERCENT_1, "m"));

}), r_7, (2 * squint_core.get(s, "temp")))))));
return ({"moulds": moulds_15, "mould": mould_21, "entry": entry("mould", ({"id": "0", "label": "the mould"}), ((squint_core.truth_(mould_21)) ? (squint_core.get(mould_21, "id")) : (((squint_core.truth_(asked_19)) ? (asked_19) : (null)))), squint_core.mapv((function (p__22) {
const map___22_24 = p__22;
const map___22_25 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___22_24))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___22_24))) ? (map___22_24) : (squint_core.seq_to_map_for_destructuring(map___22_24)))) : (map___22_24));
const id_26 = squint_core.get(map___22_25, "id");
const m_27 = squint_core.get(map___22_25, "m");
const ls_28 = squint_core.get(map___22_25, "ls");
const best_29 = squint_core.get(map___22_25, "best");
const c_30 = dear(s, m_27);
return ({"id": id_26, "label": short_name(id_26), "topos": id_26, "cost": c_30, "futures": `${squint_core.count(ls_28)??''}`, "claims": [({"claim": "tetrachord/costs", "rule": ((squint_core.truth_(liked_QMARK_(s, id_26))) ? ("style/recommends") : ("style/order")), "by": "engine", "at": at_18, "cost": c_30, "why": `${squint_core.get(m_27, "why")??''}${" "}${squint_core.count(ls_28)??''}${" lines; the least dear: "}${squint_core.mapv(squint_core.get(s, "nm"), squint_core.get(best_29, "U")).join(" ")??''}`})]});

}), moulds_15), squint_core.mapv((function (m) {
return ({"id": squint_core.get(m, "id"), "label": short_name(squint_core.get(m, "id")), "topos": squint_core.get(m, "id"), "claims": [refusal(({"rule": "mould/when", "why": why_no_mould(s, m)}), at_18)]});

}), none_17), ({"pinned": asked_19, "r": r_7, "why": "no mould and no line: the rules leave nothing", "warning": ((squint_core.truth_(((squint_core.truth_(asked_19)) ? (squint_core.not(mine_20)) : (asked_19)))) ? (`${"no line here is an instance of "}${asked_19??''}`) : (null))}))});

};
var against = function (s, before, t, c) {
const whys_1 = squint_core.mapv((function (_PERCENT_1) {
return squint_core.get(squint_core.get(s, "J"), _PERCENT_1)(before, t, c);

}), squint_core.get(s, "sets"));
if ((squint_core.get(s, "rules") === "both")) {
const or_2_3 = whys_1.find((function (w) {
return !(w == null);

}));
if (squint_core.truth_(or_2_3)) {
return or_2_3} else {
return null};
} else {
if (squint_core.every_QMARK_(squint_core.some_QMARK_, whys_1)) {
return squint_core.nth(whys_1, 0)} else {
return null}};

};
var group = function (lines, t) {
const out_1 = (new Map());
for (let G__2 of squint_core.iterable(lines)) {
const l_3 = G__2;
const c_4 = l_3.U[t];
const had_5 = out_1.get(c_4);
if (squint_core.truth_(had_5)) {
had_5.push(l_3)} else {
out_1.set(c_4, [l_3])}
};
return out_1;

};
var sets_of = function (lines) {
const out_1 = (new Set());
for (let G__2 of squint_core.iterable(lines)) {
const l_3 = G__2;
for (let G__4 of squint_core.iterable(l_3.sets)) {
const x_5 = G__4;
out_1.add(x_5)
}
};
return Array.from(out_1);

};
var find_pool = function (s, mould, fixed) {
const ts_1 = Object.keys(fixed);
const pins_2 = (squint_core.count(ts_1) > 0);
const keeps_3 = (function (l) {
return ts_1.every((function (t) {
return (l.U[t] === fixed[t]);

}));

});
const mine_4 = ((squint_core.truth_(mould)) ? (squint_core.get(mould, "ls").filter(keeps_3)) : ([]));
if (squint_core.truth_((() => {
const or_5_6 = squint_core.seq(mine_4);
if (squint_core.truth_(or_5_6)) {
return or_5_6} else {
return !pins_2};

})())) {
return ({"pool": mine_4, "from": "mould"})} else {
const any_7 = squint_core.get(s, "all").filter(keeps_3);
if (squint_core.truth_(squint_core.seq(any_7))) {
return ({"pool": any_7, "from": "rules"})} else {
return ({"pool": S.lines(squint_core.get(s, "g"), squint_core.get(s, "J"), ({"rules": squint_core.get(s, "rules"), "fixed": fixed, "free": true, "style": squint_core.get(s, "style")})), "from": "free"})};
};

};
var skeleton_step = function (s, p__23, mould) {
const map___1_3 = p__23;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const pins_5 = squint_core.get(map___1_4, "pins");
const r_6 = squint_core.get(map___1_4, "r");
const map___7_11 = s;
const map___7_12 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___7_11))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___7_11))) ? (map___7_11) : (squint_core.seq_to_map_for_destructuring(map___7_11)))) : (map___7_11));
const g_13 = squint_core.get(map___7_12, "g");
const nm_14 = squint_core.get(map___7_12, "nm");
const codes_15 = squint_core.get(map___7_12, "codes");
const style_16 = squint_core.get(map___7_12, "style");
const asked_17 = squint_core.mapv((function (_PERCENT_1) {
return pin_at(pins_5, (squint_core.get(PLACES, "skeleton") + _PERCENT_1));

}), squint_core.range(units));
const fixed_18 = Object.fromEntries(squint_core.keep_indexed((function (t, id) {
if (!(id == null)) {
const c_19 = squint_core.get(s, "code-at").get(id);
if (!(c_19 == null)) {
return [t, c_19];
};
};

}), asked_17));
const map___9_20 = find_pool(s, mould, fixed_18);
const map___9_21 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___9_20))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___9_20))) ? (map___9_20) : (squint_core.seq_to_map_for_destructuring(map___9_20)))) : (map___9_20));
const pool_22 = squint_core.get(map___9_21, "pool");
const from_23 = squint_core.get(map___9_21, "from");
const line_24 = choose(pool_22, (function (_PERCENT_1) {
return _PERCENT_1.cost;

}), r_6, squint_core.get(s, "temp"));
const U_25 = ((squint_core.truth_(line_24)) ? (squint_core.get(line_24, "U")) : (null));
let t_26 = 0;
let here_27 = ((squint_core.truth_(U_25)) ? (pool_22) : ([]));
let legal_28 = ((squint_core.truth_(U_25)) ? (squint_core.get(s, "all")) : ([]));
let entries_29 = [];
while(true){
if ((t_26 === units)) {
return ({"line": line_24, "U": U_25, "from": from_23, "entries": entries_29})} else {
const at_30 = [["unit", t_26]];
const before_31 = ((squint_core.truth_(U_25)) ? (U_25.slice(0, t_26)) : ([]));
const pinned_32 = fixed_18[t_26];
const ways_33 = group(here_27, t_26);
const allowed_34 = group(legal_28, t_26);
const alternatives_35 = by_cost(squint_core.mapv((function (p__24) {
const vec___36_39 = p__24;
const c_40 = squint_core.nth(vec___36_39, 0, null);
const ls_41 = squint_core.nth(vec___36_39, 1, null);
const parts_42 = S.costParts(g_13, before_31, t_26, c_40, style_16);
return ({"id": nm_14(c_40), "label": nm_14(c_40), "topos": ((squint_core.truth_(((squint_core.truth_(mould)) ? ((from_23 === "mould")) : (mould)))) ? (squint_core.get(mould, "id")) : (null)), "cost": S.sum(parts_42), "futures": `${squint_core.count(ls_41)??''}`, "sets": sets_of(ls_41), "claims": costs(parts_42, at_30, words)});

}), Array.from(ways_33)));
const refused_43 = squint_core.mapv((function (c) {
return ({"id": nm_14(c), "label": nm_14(c), "topos": null, "claims": [refusal((() => {
const or_44_45 = ((squint_core.truth_(U_25)) ? (against(s, before_31, t_26, c)) : (null));
if (squint_core.truth_(or_44_45)) {
return or_44_45} else {
return ({"rule": "skeleton/way-on", "why": ((!(pinned_32 == null)) ? ("the musician fixed another note here") : (((squint_core.truth_(((squint_core.truth_(mould)) ? (allowed_34.has(c)) : (mould)))) ? (`${"the rules allow it, but it leaves "}${squint_core.get(mould, "id")??''}`) : ("nothing follows it to the end"))))})};

})(), at_30)]});

}), squint_core.filterv((function (_PERCENT_1) {
return squint_core.not(ways_33.has(_PERCENT_1));

}), codes_15));
const broken_46 = ((squint_core.truth_(((squint_core.truth_(U_25)) ? (!(pinned_32 == null)) : (U_25)))) ? (against(s, before_31, t_26, pinned_32)) : (null));
const warning_47 = ((((!(squint_core.nth(asked_17, t_26) == null)) && ((pinned_32 == null)))) ? (`${squint_core.nth(asked_17, t_26)??''}${" is not a note of this mode, or is out of range"}`) : ((((pinned_32 == null)) ? (null) : ((((U_25 == null)) ? ("nothing goes with it") : (((squint_core.truth_(broken_46)) ? (`${squint_core.get(broken_46, "rule")??''}${": "}${squint_core.get(broken_46, "why")??''}`) : (((squint_core.truth_(((squint_core.truth_(mould)) ? (!(from_23 === "mould")) : (mould)))) ? (`${"it leaves the mould "}${squint_core.get(mould, "id")??''}`) : (null))))))))));
const c_48 = ((squint_core.truth_(U_25)) ? (squint_core.nth(U_25, t_26)) : (null));
let G__49 = (t_26 + 1);
let G__50 = ((squint_core.truth_(U_25)) ? (ways_33.get(c_48)) : ([]));
let G__51 = (() => {
const or_52_53 = allowed_34.get(c_48);
if (squint_core.truth_(or_52_53)) {
return or_52_53} else {
return []};

})();
let G__54 = squint_core.conj(entries_29, entry("skeleton", ({"id": `${(squint_core.get(PLACES, "skeleton") + t_26)}`, "label": `${bar_of(t_26)??''}${" · "}${nm_14(squint_core.nth(squint_core.get(g_13, "units"), t_26))??''}`}), ((squint_core.truth_(U_25)) ? (nm_14(c_48)) : (((!(pinned_32 == null)) ? (nm_14(pinned_32)) : (null)))), alternatives_35, refused_43, ({"pinned": ((!(pinned_32 == null)) ? (nm_14(pinned_32)) : (null)), "r": r_6, "warning": warning_47, "why": "nothing goes with what is fixed"})));
t_26 = G__49;
here_27 = G__50;
legal_28 = G__51;
entries_29 = G__54;
continue;
};
;break;
}
;

};
var fits_QMARK_ = function (options, cell) {
return options.some((function (o) {
if ((o.cell === cell)) {
return (o.refused == null)} else {
return false};

}));

};
var rhythms_of = function (s, options, cell_pins) {
const out_1 = [];
const go_2 = (function go (cells, before) {
const t_3 = squint_core.count(cells);
if ((t_3 === halves)) {
if (squint_core.truth_(before.some((function (p) {
return G.follows(p, "H");

})))) {
return out_1.push(({"cells": cells, "cost": S.sum(G.rhythmParts(cells, squint_core.get(s, "density"), squint_core.get(squint_core.get(s, "style"), "cells")))}));
}} else {
for (let G__4 of squint_core.iterable((() => {
const p_5 = squint_core.nth(cell_pins, t_3, null);
if (!(p_5 == null)) {
return squint_core.filterv((function (_PERCENT_1) {
return (_PERCENT_1 === p_5);

}), cell_names)} else {
return cell_names};

})())) {
const cell_6 = G__4;
const alive_7 = ((squint_core.truth_((((before == null)) || (before.some((function (p) {
return G.follows(p, cell_6);

})))))) ? (squint_core.nth(options, t_3).filter((function (o) {
if ((o.cell === cell_6)) {
return (o.refused == null)} else {
return false};

}))) : ([]));
if (squint_core.truth_(squint_core.seq(alive_7))) {
go(squint_core.conj(cells, cell_6), alive_7)} else {
if (!(squint_core.nth(cell_pins, t_3, null) == null)) {
go(squint_core.conj(cells, cell_6), [({"ties": false, "last": 4, "codes": []})])} else {
}}
}
return null};

});
go_2([], null);
return out_1;

};
var rhythm_step = function (s, p__25, U) {
const map___1_3 = p__25;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const off_5 = squint_core.get(map___1_4, "off");
const pins_6 = squint_core.get(map___1_4, "pins");
const r_7 = squint_core.get(map___1_4, "r");
const map___8_10 = s;
const map___8_11 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___8_10))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___8_10))) ? (map___8_10) : (squint_core.seq_to_map_for_destructuring(map___8_10)))) : (map___8_10));
const g_12 = squint_core.get(map___8_11, "g");
const style_13 = squint_core.get(map___8_11, "style");
const density_14 = squint_core.get(map___8_11, "density");
const figures_15 = squint_core.filterv((function (_PERCENT_1) {
return squint_core.not(off_5.includes(squint_core.get(_PERCENT_1, "id")));

}), squint_core.get(s, "figures"));
const options_16 = ((squint_core.truth_(U)) ? (squint_core.vec(squint_core.map_indexed((function (t, ctx) {
return G.optionsAt(g_12, U, t, ctx, figures_15, style_13);

}), G.contextOf(g_12, U)))) : ([]));
const cell_pins_17 = squint_core.mapv((function (_PERCENT_1) {
return pin_at(pins_6, (squint_core.get(PLACES, "rhythm") + _PERCENT_1));

}), squint_core.range(halves));
const rhythms_18 = ((squint_core.truth_(U)) ? (rhythms_of(s, options_16, cell_pins_17)) : ([]));
const rhythm_19 = choose(rhythms_18, (function (_PERCENT_1) {
return _PERCENT_1.cost;

}), r_7, (squint_core.get(s, "temp") / 2));
let t_20 = 0;
let here_21 = ((squint_core.truth_(rhythm_19)) ? (rhythms_18) : ([]));
let entries_22 = [];
while(true){
if ((t_20 === halves)) {
return ({"options": options_16, "rhythm": rhythm_19, "entries": entries_22})} else {
const at_23 = [["half-bar", t_20]];
const p_24 = squint_core.nth(cell_pins_17, t_20);
const with$_25 = (function (cell) {
return here_21.filter((function (x) {
return (x.cells[t_20] === cell);

}));

});
const alternatives_26 = by_cost(squint_core.vec(squint_core.lazy((function* () {
for (let G__27 of squint_core.iterable(cell_names)) {
const cell_28 = G__27;
const xs_29 = with$_25(cell_28);
if (squint_core.truth_(squint_core.seq(xs_29))) {
yield (yield* (function* () {
const best_30 = cheapest(xs_29);
return ({"id": cell_28, "label": cell_28, "topos": null, "cost": squint_core.get(best_30, "cost"), "futures": `${squint_core.count(xs_29)??''}`, "claims": costs(G.rhythmParts(squint_core.get(best_30, "cells"), density_14, squint_core.get(style_13, "cells")), at_23, G.RHYTHM_WORDS)});

})());}
}
return null;

}))));
const refused_31 = ((squint_core.truth_(rhythm_19)) ? (squint_core.mapv((function (cell) {
return ({"id": cell, "label": cell, "topos": null, "claims": [refusal(({"rule": "rhythm/figure", "why": ((!(p_24 == null)) ? ("the musician fixed another rhythm here") : (((squint_core.truth_(fits_QMARK_(squint_core.nth(options_16, t_20), cell))) ? ("no figure ties it to what is beside it") : ("no figure of this rhythm fits here"))))}), at_23)]});

}), squint_core.filterv((function (cell) {
return squint_core.not(alternatives_26.some((function (a) {
return (squint_core.get(a, "id") === cell);

})));

}), cell_names))) : ([]));
const warning_32 = (((p_24 == null)) ? (null) : ((((rhythm_19 == null)) ? ("nothing goes with it") : (((squint_core.not(fits_QMARK_(squint_core.nth(options_16, t_20), p_24))) ? ("rhythm/figure: no figure of this rhythm fits here") : (null))))));
const chosen_33 = ((squint_core.truth_(rhythm_19)) ? (squint_core.nth(squint_core.get(rhythm_19, "cells"), t_20)) : (((!(p_24 == null)) ? (p_24) : (null))));
let G__34 = (t_20 + 1);
let G__35 = ((squint_core.truth_(rhythm_19)) ? (with$_25(chosen_33)) : ([]));
let G__36 = squint_core.conj(entries_22, entry("rhythm", ({"id": `${(squint_core.get(PLACES, "rhythm") + t_20)}`, "label": bar_of(t_20)}), chosen_33, alternatives_26, refused_31, ({"pinned": p_24, "r": r_7, "warning": warning_32, "why": "there is no skeleton to move, or nothing goes with what is fixed"})));
t_20 = G__34;
here_21 = G__35;
entries_22 = G__36;
continue;
};
;break;
}
;

};
var struck_by = function (struck, codes) {
const out_1 = struck.slice();
for (let G__2 of squint_core.iterable(codes)) {
const c_3 = G__2;
if ((out_1[(out_1.length - 1)] === S.D(c_3))) {
} else {
out_1.push(S.D(c_3))}
};
return out_1;

};
var direction = function (o) {
const shape_1 = o.shape;
return Math.sign((shape_1[(shape_1.length - 1)] - shape_1[0]));

};
var figure_parts = function (s, o, t, spans, struck) {
const map___1_3 = squint_core.get(s, "style");
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const figures_5 = squint_core.get(map___1_4, "figures");
const figure_cost_6 = squint_core.get(map___1_4, "figure-cost");
const parts_7 = ({"figure": squint_core.get(figures_5, o.mould, figure_cost_6)});
const line_8 = struck.slice();
const before_9 = (((t > 0)) ? (squint_core.nth(spans, (t - 1))) : (null));
const before_that_10 = (((t > 1)) ? (squint_core.nth(spans, (t - 2))) : (null));
for (let G__11 of squint_core.iterable(o.codes)) {
const c_12 = G__11;
const d_13 = S.D(c_12);
if ((line_8[(line_8.length - 1)] === d_13)) {
} else {
for (let G__14 of squint_core.iterable(Object.entries(soft.melodicParts(line_8, d_13, line_weights)))) {
const vec___15_18 = G__14;
const k_19 = squint_core.nth(vec___15_18, 0, null);
const x_20 = squint_core.nth(vec___15_18, 1, null);
(parts_7[k_19] = ((k_19 in parts_7 ? parts_7[k_19] : 0) + (0.3 * x_20)))
};
line_8.push(d_13)}
};
if (squint_core.truth_(((squint_core.truth_(before_9)) ? (((!(0 === direction(before_9))) && ((direction(before_9) === direction(o))))) : (before_9)))) {
(parts_7["goes-on"] = -0.2)};
if (squint_core.truth_(((squint_core.truth_(before_that_10)) ? ((before_that_10.id === o.id)) : (before_that_10)))) {
(parts_7["in-sequence"] = -0.4)};
return parts_7;

};
var chains_of = function (s, U, by_half) {
let t_1 = 0;
let best_2 = [({"spans": [], "struck": [], "cost": 0})];
while(true){
if ((t_1 === halves)) {
return best_2} else {
const out_3 = [];
const here_4 = squint_core.nth(by_half, t_1);
for (let G__5 of squint_core.iterable(best_2)) {
const b_6 = G__5;
if (squint_core.truth_(squint_core.seq(here_4))) {
for (let G__7 of squint_core.iterable(here_4)) {
const o_8 = G__7;
out_3.push(({"spans": squint_core.conj(b_6.spans, o_8), "struck": struck_by(b_6.struck, o_8.codes), "cost": (b_6.cost + S.sum(figure_parts(s, o_8, t_1, b_6.spans, b_6.struck)))}))
}} else {
out_3.push(({"spans": squint_core.conj(b_6.spans, null), "struck": struck_by(b_6.struck, [squint_core.nth(U, t_1)]), "cost": b_6.cost}))}
};
let G__9 = (t_1 + 1);
let G__10 = by_cost(out_3).slice(0, beam);
t_1 = G__9;
best_2 = G__10;
continue;
};
;break;
}
;

};
var next_cell = function (rhythm, t) {
if (((t + 1) < halves)) {
return squint_core.nth(squint_core.get(rhythm, "cells"), (t + 1))} else {
return "H"};

};
var ways_on = function (options, rhythm, figure_pins) {
let t_1 = (halves - 1);
let after_2 = 1;
let out_3 = [];
while(true){
if ((t_1 < 0)) {
return out_3} else {
const here_4 = squint_core.nth(options, t_1).filter((function (o) {
return (squint_core.get(o, "cell") === squint_core.nth(squint_core.get(rhythm, "cells"), t_1));

}));
const p_5 = squint_core.nth(figure_pins, t_1);
const next_6 = next_cell(rhythm, t_1);
const ok_7 = (function (o) {
if (!(p_5 == null)) {
return (squint_core.get(o, "id") === p_5)} else {
if ((squint_core.get(o, "refused") == null)) {
return G.follows(o, next_6)} else {
return false}};

});
const n_8 = squint_core.count(here_4.filter(ok_7));
let G__9 = (t_1 - 1);
let G__10 = (((n_8 > 0)) ? ((n_8 * after_2)) : (after_2));
let G__11 = squint_core.into([({"here": here_4, "ok": ok_7, "after": after_2})], out_3);
t_1 = G__9;
after_2 = G__10;
out_3 = G__11;
continue;
};
;break;
}
;

};
var untied = ({"rule": "surface/tie", "why": "a note is not tied to a longer one, nor an eighth tied"});
var figure_step = function (s, p__26, U, options, rhythm) {
const map___1_3 = p__26;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const pins_5 = squint_core.get(map___1_4, "pins");
const r_6 = squint_core.get(map___1_4, "r");
const figure_pins_7 = squint_core.mapv((function (_PERCENT_1) {
return pin_at(pins_5, (squint_core.get(PLACES, "figures") + _PERCENT_1));

}), squint_core.range(halves));
const ways_8 = ((squint_core.truth_(rhythm)) ? (ways_on(options, rhythm, figure_pins_7)) : (squint_core.mapv((function (_) {
return ({"here": [], "ok": (function () {
return false;

}), "after": 0});

}), squint_core.range(halves))));
const whole_9 = ((squint_core.truth_(((squint_core.truth_(U)) ? ((r_6 == null)) : (U)))) ? (squint_core.nth(chains_of(s, U, squint_core.mapv((function (p__27) {
const map___10_12 = p__27;
const map___10_13 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___10_12))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___10_12))) ? (map___10_12) : (squint_core.seq_to_map_for_destructuring(map___10_12)))) : (map___10_12));
const here_14 = squint_core.get(map___10_13, "here");
const ok_15 = squint_core.get(map___10_13, "ok");
return here_14.filter(ok_15);

}), ways_8)), 0)) : (null));
let t_16 = 0;
let spans_17 = [];
let struck_18 = [];
let entries_19 = [];
while(true){
if ((t_16 === halves)) {
return ({"spans": spans_17, "entries": entries_19})} else {
const at_22 = [["half-bar", t_16]];
const p_23 = squint_core.nth(figure_pins_7, t_16);
const map___20_24 = squint_core.nth(ways_8, t_16);
const map___20_25 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___20_24))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___20_24))) ? (map___20_24) : (squint_core.seq_to_map_for_destructuring(map___20_24)))) : (map___20_24));
const here_26 = squint_core.get(map___20_25, "here");
const ok_27 = squint_core.get(map___20_25, "ok");
const after_28 = squint_core.get(map___20_25, "after");
const judged_29 = squint_core.mapv((function (o) {
const parts_30 = figure_parts(s, o, t_16, spans_17, struck_18);
const one_31 = ({"id": squint_core.get(o, "id"), "label": `${short_name(squint_core.get(o, "id"))??''}${" · "}${squint_core.get(o, "names").join(" ")??''}`, "topos": squint_core.get(o, "mould")});
if (squint_core.truth_(ok_27(o))) {
return ({"o": o, "cost": S.sum(parts_30), "alternative": ({...one_31,["cost"]:S.sum(parts_30),["futures"]:`${after_28??''}`,["claims"]:costs(parts_30, at_22, FIGURE_WORDS)})})} else {
return ({"o": o, "refused": ({...one_31,["claims"]:[refusal(((squint_core.truth_(squint_core.get(o, "refused"))) ? (squint_core.get(o, "refused")) : (((!(p_23 == null)) ? (({"rule": "figures/fixed", "why": "the musician fixed another figure here"})) : (untied)))), at_22)]})})};

}), here_26);
const left_32 = by_cost(squint_core.filterv("alternative", judged_29));
const pick_33 = ((squint_core.truth_(whole_9)) ? (left_32.find((function (x) {
return (squint_core.get(x, "o") === squint_core.nth(squint_core.get(whole_9, "spans"), t_16));

}))) : (choose(left_32, (function (_PERCENT_1) {
return _PERCENT_1.cost;

}), r_6, squint_core.get(s, "temp"))));
const o_34 = ((squint_core.truth_(pick_33)) ? (squint_core.get(pick_33, "o")) : (null));
const warning_35 = (((p_23 == null)) ? (null) : (((squint_core.not(here_26.some((function (x) {
return (squint_core.get(x, "id") === p_23);

})))) ? ("it does not serve this half bar, or its rhythm") : ((((o_34 == null)) ? (null) : (((squint_core.truth_(squint_core.get(o_34, "refused"))) ? (`${squint_core.get(squint_core.get(o_34, "refused"), "rule")??''}${": "}${squint_core.get(squint_core.get(o_34, "refused"), "why")??''}`) : (((squint_core.not(G.follows(o_34, next_cell(rhythm, t_16)))) ? (`${squint_core.get(untied, "rule")??''}${": "}${squint_core.get(untied, "why")??''}`) : (null))))))))));
let G__36 = (t_16 + 1);
let G__37 = squint_core.conj(spans_17, o_34);
let G__38 = ((squint_core.truth_(U)) ? (struck_by(struck_18, ((squint_core.truth_(o_34)) ? (squint_core.get(o_34, "codes")) : ([squint_core.nth(U, t_16)])))) : (struck_18));
let G__39 = squint_core.conj(entries_19, entry("figures", ({"id": `${(squint_core.get(PLACES, "figures") + t_16)}`, "label": bar_of(t_16)}), ((squint_core.truth_(o_34)) ? (squint_core.get(o_34, "id")) : (((!(p_23 == null)) ? (p_23) : (null)))), squint_core.mapv("alternative", left_32), squint_core.vec(squint_core.keep("refused", judged_29)), ({"pinned": p_23, "r": r_6, "warning": warning_35, "how": ((squint_core.truth_(whole_9)) ? ("in the least dear way through the whole") : (null)), "why": "no figure fits: the note stays as the skeleton has it"})));
t_16 = G__36;
spans_17 = G__37;
struck_18 = G__38;
entries_19 = G__39;
continue;
};
;break;
}
;

};
var surface = function (s, U, rhythm, spans) {
const out_1 = [];
const add_2 = (function (c, on, len, half) {
return S.tie(out_1, ({"code": c, "name": squint_core.get(s, "nm")(c), "midi": S.midi(squint_core.get(s, "K"), c), "on": on, "len": len, "half": half}));

});
const n28_3 = halves;
let t_4 = 0;
for (;t_4<n28_3;t_4++) {
(() => {
const temp__23135__auto___5 = squint_core.nth(spans, t_4);
if (squint_core.truth_(temp__23135__auto___5)) {
const o_6 = temp__23135__auto___5;
return squint_core.reduce((function (on, j) {
const len_7 = squint_core.nth(squint_core.get(G.CELLS, squint_core.get(o_6, "cell")), j);
add_2(squint_core.nth(squint_core.get(o_6, "codes"), j), on, len_7, t_4);
return (on + len_7);

}), (4 * t_4), squint_core.range(squint_core.count(squint_core.get(G.CELLS, squint_core.get(o_6, "cell")))));
} else {
return add_2(squint_core.nth(U, t_4), (4 * t_4), 4, t_4)};

})()
};
add_2(squint_core.nth(U, halves), (4 * halves), 8, halves);
return out_1;

};
var held = function (s, U) {
return surface(s, U, null, squint_core.vec(squint_core.repeat(halves, null)));

};
var step_of = function (id, doc, search) {
return ({"id": id, "doc": doc, "search": (function (p__29, p__30) {
const map___1_5 = p__29;
const map___1_6 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_5))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_5))) ? (map___1_5) : (squint_core.seq_to_map_for_destructuring(map___1_5)))) : (map___1_5));
const style_7 = squint_core.get(map___1_6, "style");
const fixed_8 = squint_core.get(map___1_6, "fixed");
const map___3_9 = p__30;
const map___3_10 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___3_9))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___3_9))) ? (map___3_9) : (squint_core.seq_to_map_for_destructuring(map___3_9)))) : (map___3_9));
const pins_11 = squint_core.get(map___3_10, "pins");
const r_12 = squint_core.get(map___3_10, "r");
const above_15 = (function (step) {
return squint_core.nth(squint_core.get(fixed_8, step), 0);

});
const map___13_16 = search(above_15, ({"off": squint_core.get(style_7, "off"), "pins": ((squint_core.truth_(pins_11)) ? (pins_11) : (({}))), "r": ((squint_core.truth_(r_12)) ? (r_12) : (null))}));
const map___13_17 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___13_16))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___13_16))) ? (map___13_16) : (squint_core.seq_to_map_for_destructuring(map___13_16)))) : (map___13_16));
const choice_18 = squint_core.get(map___13_17, "choice");
const entries_19 = squint_core.get(map___13_17, "entries");
return ({"chosen": [choice_18], "trace": entries_19});

})});

};
var ladder = function (s) {
return [step_of("mould", "What the two voices do over the four notes.", (function (_, with$) {
const map___1_3 = mould_step(s, with$);
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const moulds_5 = squint_core.get(map___1_4, "moulds");
const mould_6 = squint_core.get(map___1_4, "mould");
const entry_7 = squint_core.get(map___1_4, "entry");
return ({"choice": ({"moulds": moulds_5, "mould": mould_6}), "entries": [entry_7]});

})), step_of("skeleton", "The other voice, a note a half bar.", (function (above, with$) {
const map___8_10 = skeleton_step(s, with$, squint_core.get(above("mould"), "mould"));
const map___8_11 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___8_10))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___8_10))) ? (map___8_10) : (squint_core.seq_to_map_for_destructuring(map___8_10)))) : (map___8_10));
const line_12 = squint_core.get(map___8_11, "line");
const U_13 = squint_core.get(map___8_11, "U");
const from_14 = squint_core.get(map___8_11, "from");
const entries_15 = squint_core.get(map___8_11, "entries");
return ({"choice": ({"line": line_12, "U": U_13, "from": from_14}), "entries": entries_15});

})), step_of("rhythm", "A cell a half bar.", (function (above, with$) {
const map___16_18 = rhythm_step(s, with$, squint_core.get(above("skeleton"), "U"));
const map___16_19 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___16_18))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___16_18))) ? (map___16_18) : (squint_core.seq_to_map_for_destructuring(map___16_18)))) : (map___16_18));
const options_20 = squint_core.get(map___16_19, "options");
const rhythm_21 = squint_core.get(map___16_19, "rhythm");
const entries_22 = squint_core.get(map___16_19, "entries");
return ({"choice": ({"options": options_20, "rhythm": rhythm_21}), "entries": entries_22});

})), step_of("figures", "A figure a half bar, for its cell.", (function (above, with$) {
const map___23_27 = above("rhythm");
const map___23_28 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___23_27))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___23_27))) ? (map___23_27) : (squint_core.seq_to_map_for_destructuring(map___23_27)))) : (map___23_27));
const options_29 = squint_core.get(map___23_28, "options");
const rhythm_30 = squint_core.get(map___23_28, "rhythm");
const map___25_31 = figure_step(s, with$, squint_core.get(above("skeleton"), "U"), options_29, rhythm_30);
const map___25_32 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___25_31))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___25_31))) ? (map___25_31) : (squint_core.seq_to_map_for_destructuring(map___25_31)))) : (map___25_31));
const spans_33 = squint_core.get(map___25_32, "spans");
const entries_34 = squint_core.get(map___25_32, "entries");
return ({"choice": ({"spans": spans_33}), "entries": entries_34});

}))];

};
var run = function (s, opts) {
const map___1_25 = opts;
const map___1_26 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_25))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_25))) ? (map___1_25) : (squint_core.seq_to_map_for_destructuring(map___1_25)))) : (map___1_25));
const off_27 = squint_core.get(map___1_26, "off");
const pins_28 = squint_core.get(map___1_26, "pins");
const seed_29 = squint_core.get(map___1_26, "seed");
const with$_30 = ({"pins": ((squint_core.truth_(pins_28)) ? (pins_28) : (({}))), "r": (((seed_29 == null)) ? (null) : (rng(seed_29)))});
const steps_31 = ladder(s);
const map___3_32 = solve(({"given": s, "steps": steps_31}), ({"off": ((squint_core.truth_(off_27)) ? (off_27) : ([]))}), Object.fromEntries(squint_core.mapv((function (step) {
return [squint_core.get(step, "id"), with$_30];

}), steps_31)));
const map___3_33 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___3_32))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___3_32))) ? (map___3_32) : (squint_core.seq_to_map_for_destructuring(map___3_32)))) : (map___3_32));
const chosen_34 = squint_core.get(map___3_33, "chosen");
const trace_35 = squint_core.get(map___3_33, "trace");
const vec___5_36 = squint_core.get(chosen_34, "mould");
const map___8_37 = squint_core.nth(vec___5_36, 0, null);
const map___8_38 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___8_37))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___8_37))) ? (map___8_37) : (squint_core.seq_to_map_for_destructuring(map___8_37)))) : (map___8_37));
const moulds_39 = squint_core.get(map___8_38, "moulds");
const mould_40 = squint_core.get(map___8_38, "mould");
const vec___10_41 = squint_core.get(chosen_34, "skeleton");
const map___13_42 = squint_core.nth(vec___10_41, 0, null);
const map___13_43 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___13_42))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___13_42))) ? (map___13_42) : (squint_core.seq_to_map_for_destructuring(map___13_42)))) : (map___13_42));
const line_44 = squint_core.get(map___13_43, "line");
const U_45 = squint_core.get(map___13_43, "U");
const from_46 = squint_core.get(map___13_43, "from");
const vec___15_47 = squint_core.get(chosen_34, "rhythm");
const map___18_48 = squint_core.nth(vec___15_47, 0, null);
const map___18_49 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___18_48))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___18_48))) ? (map___18_48) : (squint_core.seq_to_map_for_destructuring(map___18_48)))) : (map___18_48));
const options_50 = squint_core.get(map___18_49, "options");
const rhythm_51 = squint_core.get(map___18_49, "rhythm");
const vec___20_52 = squint_core.get(chosen_34, "figures");
const map___23_53 = squint_core.nth(vec___20_52, 0, null);
const map___23_54 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___23_53))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___23_53))) ? (map___23_53) : (squint_core.seq_to_map_for_destructuring(map___23_53)))) : (map___23_53));
const spans_55 = squint_core.get(map___23_54, "spans");
return Object.assign(trace_35, ({"voice": ((squint_core.truth_(U_45)) ? (surface(s, U_45, rhythm_51, spans_55)) : (null)), "at": ({"moulds": moulds_39, "mould": mould_40, "line": line_44, "opts": options_50, "rhythm": rhythm_51, "spans": spans_55, "from": from_46}), "skeleton": ((squint_core.truth_(U_45)) ? (({"U": U_45, "sets": squint_core.get(line_44, "sets"), "cost": squint_core.get(line_44, "cost"), "facts": S.factsOf(squint_core.get(s, "g"), U_45), "names": squint_core.mapv(squint_core.get(s, "nm"), U_45)})) : (null))}));

};
var varied = function (xs, kind) {
const seen_1 = (new Set());
const firsts_2 = [];
const others_3 = [];
for (let G__4 of squint_core.iterable(xs)) {
const x_5 = G__4;
const k_6 = kind(x_5);
((squint_core.truth_(seen_1.has(k_6))) ? (others_3) : (firsts_2)).push(x_5);
seen_1.add(k_6)
};
return firsts_2.concat(others_3);

};
var cut = function (xs, n, chosen_QMARK_) {
const top_1 = xs.slice(0, n);
const c_2 = xs.find(chosen_QMARK_);
if (squint_core.truth_(((squint_core.truth_(c_2)) ? (squint_core.not(top_1.includes(c_2))) : (c_2)))) {
return squint_core.conj(top_1.slice(0, (n - 1)), c_2)} else {
return top_1};

};
var dearest = function (parts, in_words) {
return squint_core.mapv((function (_PERCENT_1) {
return (() => {
const or_1_2 = squint_core.get(in_words, squint_core.get(_PERCENT_1, "rule"));
if (squint_core.truth_(or_1_2)) {
return or_1_2} else {
return squint_core.get(_PERCENT_1, "rule")};

})().replace(/\.$/, "");

}), squint_core.vec(squint_core.sort_by((function (_PERCENT_1) {
return (-(squint_core.get(_PERCENT_1, "cost")));

}), costs(parts, [], in_words))).slice(0, 3)).join("; ");

};
var pins_of = function (from, ids) {
return Object.fromEntries(squint_core.map_indexed((function (t, id) {
return [(from + t), id];

}), ids));

};
var mould_level = function (s, p__31) {
const map___1_3 = p__31;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const moulds_5 = squint_core.get(map___1_4, "moulds");
const mould_6 = squint_core.get(map___1_4, "mould");
return ({"step": "mould", "total": squint_core.count(moulds_5), "nodes": squint_core.mapv((function (x) {
return ({"id": squint_core.get(x, "id"), "label": short_name(squint_core.get(x, "id")), "pins": (() => {
const G__32_7 = ({});
(G__32_7[0] = squint_core.get(x, "id"));
return G__32_7;

})(), "chosen": (x === mould_6), "recommended": liked_QMARK_(s, squint_core.get(x, "id")), "why": squint_core.get(squint_core.get(x, "m"), "why"), "ways": squint_core.count(squint_core.get(x, "ls")), "notes": held(s, squint_core.get(squint_core.get(x, "best"), "U"))});

}), moulds_5)});

};
var skeleton_level = function (s, p__33, show) {
const map___1_3 = p__33;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const mould_5 = squint_core.get(map___1_4, "mould");
const line_6 = squint_core.get(map___1_4, "line");
const map___7_9 = s;
const map___7_10 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___7_9))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___7_9))) ? (map___7_9) : (squint_core.seq_to_map_for_destructuring(map___7_9)))) : (map___7_9));
const g_11 = squint_core.get(map___7_10, "g");
const nm_12 = squint_core.get(map___7_10, "nm");
const style_13 = squint_core.get(map___7_10, "style");
const same_14 = (function (l) {
return squint_core.get(l, "U").every((function (c, t) {
return (c === squint_core.nth(squint_core.get(line_6, "U"), t));

}));

});
const ls_15 = by_cost(((squint_core.truth_(mould_5)) ? (squint_core.get(mould_5, "ls")) : ([])));
const ls_16 = ((squint_core.truth_(ls_15.some(same_14))) ? (ls_15) : (squint_core.conj(ls_15, line_6)));
const least_17 = squint_core.nth(ls_16, 0);
const moves_18 = (function (U, t) {
if (((t + 1) < units)) {
return !(squint_core.nth(U, (t + 1)) === squint_core.nth(U, t))} else {
return false};

});
return ({"step": "skeleton", "total": squint_core.count(ls_16), "nodes": squint_core.mapv((function (l) {
const U_19 = squint_core.get(l, "U");
const parts_20 = ({});
const n34_21 = units;
let t_22 = 0;
for (;t_22<n34_21;t_22++) {
(() => {
for (let G__23 of squint_core.iterable(Object.entries(S.costParts(g_11, U_19.slice(0, t_22), t_22, squint_core.nth(U_19, t_22), style_13)))) {
const vec___24_27 = G__23;
const k_28 = squint_core.nth(vec___24_27, 0, null);
const x_29 = squint_core.nth(vec___24_27, 1, null);
(parts_20[k_28] = ((k_28 in parts_20 ? parts_20[k_28] : 0) + x_29))
}
})()
};
return ({"id": squint_core.mapv(nm_12, U_19).join(" "), "label": squint_core.mapv((function (t) {
if (squint_core.truth_(moves_18(U_19, t))) {
return `${nm_12(squint_core.nth(U_19, t))??''}${"·"}${nm_12(squint_core.nth(U_19, (t + 1)))??''}`} else {
return nm_12(squint_core.nth(U_19, t))};

}), S.STRONG).join(" "), "pins": pins_of(squint_core.get(PLACES, "skeleton"), squint_core.mapv(nm_12, U_19)), "chosen": same_14(l), "recommended": (l === least_17), "sets": squint_core.get(l, "sets"), "why": dearest(parts_20, words), "notes": held(s, U_19)});

}), cut(varied(ls_16, (function (l) {
return squint_core.mapv((function (_PERCENT_1) {
return squint_core.nth(squint_core.get(l, "U"), _PERCENT_1);

}), S.STRONG).join();

})), show, same_14))});

};
var rhythm_level = function (s, p__35, show) {
const map___1_3 = p__35;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const opts_5 = squint_core.get(map___1_4, "opts");
const rhythm_6 = squint_core.get(map___1_4, "rhythm");
const map___7_9 = s;
const map___7_10 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___7_9))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___7_9))) ? (map___7_9) : (squint_core.seq_to_map_for_destructuring(map___7_9)))) : (map___7_9));
const density_11 = squint_core.get(map___7_10, "density");
const style_12 = squint_core.get(map___7_10, "style");
const said_13 = squint_core.get(rhythm_6, "cells").join();
const alike_14 = (function (x) {
return (squint_core.get(x, "cells").join() === said_13);

});
const rs_15 = by_cost(rhythms_of(s, opts_5, []));
const calm_16 = squint_core.nth(rs_15, 0, null);
const rs_17 = ((squint_core.truth_(rs_15.some(alike_14))) ? (rs_15) : (squint_core.conj(rs_15, rhythm_6)));
const notes_18 = (function (x) {
return squint_core.get(x, "cells").reduce((function (a, cell) {
return (a + squint_core.count(squint_core.get(G.CELLS, cell)));

}), 0);

});
return ({"step": "rhythm", "total": squint_core.count(rs_17), "nodes": squint_core.mapv((function (x) {
const cells_19 = squint_core.get(x, "cells");
const id_20 = cells_19.join(" ");
return ({"id": id_20, "label": id_20, "pins": pins_of(squint_core.get(PLACES, "rhythm"), cells_19), "chosen": alike_14(x), "recommended": (x === calm_16), "why": dearest(G.rhythmParts(cells_19, density_11, squint_core.get(style_12, "cells")), G.RHYTHM_WORDS), "cells": squint_core.mapv((function (_PERCENT_1) {
return squint_core.get(G.CELLS, _PERCENT_1);

}), cells_19)});

}), cut(varied(rs_17, notes_18), show, alike_14))});

};
var figures_level = function (s, p__36, show) {
const map___1_3 = p__36;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const line_5 = squint_core.get(map___1_4, "line");
const opts_6 = squint_core.get(map___1_4, "opts");
const rhythm_7 = squint_core.get(map___1_4, "rhythm");
const spans_8 = squint_core.get(map___1_4, "spans");
const U_9 = squint_core.get(line_5, "U");
const by_half_10 = squint_core.vec(squint_core.map_indexed((function (t, os) {
return os.filter((function (o) {
if ((squint_core.get(o, "cell") === squint_core.nth(squint_core.get(rhythm_7, "cells"), t))) {
if ((squint_core.get(o, "refused") == null)) {
return G.follows(o, next_cell(rhythm_7, t))} else {
return false}} else {
return false};

}));

}), opts_6));
const id_of_11 = (function (spans) {
return squint_core.mapv((function (_PERCENT_1) {
if (squint_core.truth_(_PERCENT_1)) {
return squint_core.get(_PERCENT_1, "id")} else {
return ""};

}), spans).join(" ");

});
const mine_12 = id_of_11(spans_8);
const mine_QMARK__13 = (function (x) {
return (id_of_11(squint_core.get(x, "spans")) === mine_12);

});
const cs_14 = chains_of(s, U_9, by_half_10);
const cheap_15 = squint_core.nth(cs_14, 0);
const cs_16 = ((squint_core.truth_(cs_14.some(mine_QMARK__13))) ? (cs_14) : (squint_core.conj(cs_14, ({"spans": spans_8, "cost": 0}))));
const figures_17 = (function (x) {
return squint_core.mapv((function (_PERCENT_1) {
if (squint_core.truth_(_PERCENT_1)) {
return squint_core.get(_PERCENT_1, "mould")} else {
return ""};

}), squint_core.get(x, "spans")).sort().join();

});
const label_18 = (function (x) {
return squint_core.vec(squint_core.distinct(squint_core.mapv((function (_PERCENT_1) {
return short_name(squint_core.get(_PERCENT_1, "id")).replace("+", " ");

}), squint_core.filterv((function (_PERCENT_1) {
if (squint_core.truth_(_PERCENT_1)) {
return !(squint_core.get(_PERCENT_1, "mould") === "figure/held")} else {
return _PERCENT_1};

}), squint_core.get(x, "spans"))))).join(", ");

});
return ({"step": "figures", "total": Math.max(squint_core.count(cs_16), squint_core.reduce((function (a, os) {
return (a * Math.max(1, squint_core.count(os)));

}), 1, by_half_10)), "nodes": squint_core.mapv((function (x) {
const said_19 = label_18(x);
return ({"id": id_of_11(squint_core.get(x, "spans")), "label": (((said_19 === "")) ? ("held") : (said_19)), "pins": Object.fromEntries(squint_core.vec(squint_core.keep_indexed((function (t, o) {
if (squint_core.truth_(o)) {
return [(squint_core.get(PLACES, "figures") + t), squint_core.get(o, "id")];
};

}), squint_core.get(x, "spans")))), "chosen": mine_QMARK__13(x), "recommended": (x === cheap_15), "why": squint_core.vec(squint_core.keep_indexed((function (t, o) {
if (squint_core.truth_(o)) {
return `${bar_of(t)??''}${" "}${squint_core.get(o, "names").join(" ")??''}`;
};

}), squint_core.get(x, "spans"))).join(", "), "notes": surface(s, U_9, rhythm_7, squint_core.get(x, "spans"))});

}), cut(varied(cs_16, figures_17), show, mine_QMARK__13))});

};
var tree = function (s, trace, opts) {
const at_1 = squint_core.get(trace, "at");
const show_2 = (function (step) {
return squint_core.get(squint_core.get(opts, "more"), step, 6);

});
const G__37_3 = [mould_level(s, at_1)];
const G__37_4 = ((squint_core.truth_(squint_core.get(at_1, "line"))) ? (squint_core.conj(G__37_3, skeleton_level(s, at_1, show_2("skeleton")))) : (G__37_3));
if (squint_core.truth_(squint_core.get(at_1, "rhythm"))) {
return squint_core.conj(G__37_4, rhythm_level(s, at_1, show_2("rhythm")), figures_level(s, at_1, show_2("figures")))} else {
return G__37_4};

};
var tetrachord = function (M, spec) {
const style_3 = squint_core.get(M, "style");
const map___1_4 = squint_core.merge(({"temp": 0.8, "rules": squint_core.get(style_3, "skeleton"), "density": squint_core.get(style_3, "density")}), spec);
const map___1_5 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_4))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_4))) ? (map___1_4) : (squint_core.seq_to_map_for_destructuring(map___1_4)))) : (map___1_4));
const rules_6 = squint_core.get(map___1_5, "rules");
const density_7 = squint_core.get(map___1_5, "density");
const temp_8 = squint_core.get(map___1_5, "temp");
const g_9 = S.givenOf(spec);
const K_10 = squint_core.get(g_9, "K");
const J_11 = S.judges(g_9, style_3);
const nm_12 = (function (c) {
return S.name(K_10, c);

});
const codes_13 = S.candidates(g_9);
const sets_14 = (((((rules_6 === "either")) || ((rules_6 === "both")))) ? (S.RULE_SETS) : ([rules_6]));
const all_15 = squint_core.filterv((function (l) {
if ((rules_6 === "both")) {
return (squint_core.count(squint_core.get(l, "sets")) === 2)} else {
return sets_14.some((function (x) {
return squint_core.get(l, "sets").includes(x);

}))};

}), written(M, g_9, J_11));
const s_16 = ({"temp": temp_8, "code-at": (new Map(squint_core.mapv((function (c) {
return [nm_12(c), c];

}), codes_13))), "skeletons": squint_core.get(M, "skeletons"), "nm": nm_12, "J": J_11, "all": all_15, "rules": rules_6, "style": style_3, "g": g_9, "liked": (() => {
const or_17_18 = squint_core.get(style_3, "recommends");
if (squint_core.truth_(or_17_18)) {
return or_17_18} else {
return []};

})(), "codes": codes_13, "density": density_7, "K": K_10, "sets": sets_14, "figures": squint_core.get(M, "figures")});
const by_set_19 = (function (k) {
return squint_core.count(squint_core.filterv((function (_PERCENT_1) {
return (squint_core.get(_PERCENT_1, "sets").join("+") === k);

}), all_15));

});
return ({"given": `${squint_core.get(g_9, "names").join(" ")??''}${", "}${squint_core.get(g_9, "degrees")??''}${" in "}${K_10.tonic??''}${" "}${squint_core.get(g_9, "mode")??''}${", in the "}${(((squint_core.get(g_9, "place") === "above")) ? ("upper") : ("lower"))??''}${" voice"}`, "run": (function (opts) {
return run(s_16, opts);

}), "tree": (function (trace, opts) {
return tree(s_16, trace, opts);

}), "pins": true, "bySet": ({"counterpoint": by_set_19("counterpoint"), "partimento": by_set_19("partimento"), "counterpoint+partimento": by_set_19("counterpoint+partimento")}), "lines": squint_core.count(all_15), "title": "Four notes going down", "style": style_3, "g": g_9, "id": "tetrachord", "notes": squint_core.vec(squint_core.map_indexed((function (i, c) {
return ({"code": c, "name": nm_12(c), "midi": S.midi(K_10, c), "on": (8 * i), "len": 8});

}), squint_core.get(g_9, "codes"))), "topoi": squint_core.get(M, "skeletons").concat(squint_core.get(M, "figures")), "moment": null});

};
var skeleton = S;
var diminution = G;

export { PLACES, loadMoulds, FIGURE_WORDS, tetrachord, skeleton, diminution }
