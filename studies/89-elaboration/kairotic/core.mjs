// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/core.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
var why_of = function (w) {
if (squint_core.fn_QMARK_(w)) {
return w()} else {
return w};

};
var on_QMARK_ = function (s, r) {
if (squint_core.truth_(squint_core.get(r, "optional"))) {
return squint_core.boolean$(squint_core.some((function (_PERCENT_1) {
return (_PERCENT_1 === squint_core.get(r, "id"));

}), squint_core.get(s, "on")))} else {
return squint_core.not(squint_core.some((function (_PERCENT_1) {
return (_PERCENT_1 === squint_core.get(r, "id"));

}), squint_core.get(s, "off")))};

};
var effective = function (s, rules) {
const gone_1 = squint_core.keep((function (_PERCENT_1) {
if (squint_core.truth_((() => {
const and_2_3 = squint_core.get(_PERCENT_1, "replaces");
if (squint_core.truth_(and_2_3)) {
return on_QMARK_(s, _PERCENT_1)} else {
return and_2_3};

})())) {
return squint_core.get(_PERCENT_1, "replaces");
};

}), rules);
if (squint_core.truth_(squint_core.seq(gone_1))) {
return squint_core.assoc(s, "off", squint_core.into(squint_core.vec(squint_core.get(s, "off")), gone_1))} else {
return s};

};
var weight = function (s, r) {
return squint_core.get(squint_core.get(s, "weights"), squint_core.get(r, "id"), (() => {
const or_1_2 = squint_core.get(r, "weight");
if (squint_core.truth_(or_1_2)) {
return or_1_2} else {
return 1};

})());

};
var said = (new WeakMap());
var nothing = ({});
var ask = function (r, ctx, cand) {
if (squint_core.truth_((() => {
const and_1_2 = squint_core.get(r, "pure");
if (squint_core.truth_(and_1_2)) {
if (!(cand == null)) {
return squint_core.object_QMARK_(cand)} else {
return false}} else {
return and_1_2};

})())) {
const m_3 = (() => {
const or_4_5 = said.get(cand);
if (squint_core.truth_(or_4_5)) {
return or_4_5} else {
const m_6 = (new Map());
said.set(cand, m_6);
return m_6;
};

})();
const id_7 = squint_core.get(r, "id");
if (squint_core.truth_(m_3.has(id_7))) {
const j_8 = m_3.get(id_7);
if ((j_8 === nothing)) {
return null} else {
return j_8;
};
} else {
const j_9 = squint_core.get(r, "fn")(ctx, cand);
m_3.set(id_7, (((j_9 == null)) ? (nothing) : (j_9)));
return j_9;
};
} else {
return squint_core.get(r, "fn")(ctx, cand)};

};
var judge = function (rules, style, ctx, cand) {
const n_1 = squint_core.count(rules);
const costs_2 = [];
let i_3 = 0;
let cost_4 = 0;
while(true){
if ((i_3 === n_1)) {
return ({"cand": cand, "cost": cost_4, "costs": costs_2, "refused": null})} else {
const r_5 = squint_core.nth(rules, i_3);
if (squint_core.not(on_QMARK_(style, r_5))) {
let G__6 = (i_3 + 1);
let G__7 = cost_4;
i_3 = G__6;
cost_4 = G__7;
continue;
} else {
const j_8 = ask(r_5, ctx, cand);
if ((j_8 == null)) {
let G__9 = (i_3 + 1);
let G__10 = cost_4;
i_3 = G__9;
cost_4 = G__10;
continue;
} else {
if ((squint_core.get(r_5, "kind") === "hard")) {
return ({"cand": cand, "cost": cost_4, "costs": costs_2, "refused": ({"rule": squint_core.get(r_5, "id"), "why": squint_core.get(j_8, "why")})})} else {
const c_11 = (weight(style, r_5) * squint_core.get(j_8, "cost"));
costs_2.push(({"rule": squint_core.get(r_5, "id"), "cost": c_11, "why": squint_core.get(j_8, "why")}));
let G__12 = (i_3 + 1);
let G__13 = (cost_4 + c_11);
i_3 = G__12;
cost_4 = G__13;
continue;
}};
};
};
;break;
}
;

};
var alternatives = function (step, style, ctx, place) {
const ctx_1 = squint_core.assoc(ctx, "place", place, "style", style);
const style_2 = effective(style, squint_core.get(step, "rules"));
const js_3 = squint_core.mapv((function (_PERCENT_1) {
return judge(squint_core.get(step, "rules"), style_2, ctx_1, _PERCENT_1);

}), squint_core.get(step, "candidates")(ctx_1, place));
const ok_4 = squint_core.vec(squint_core.sort_by("cost", squint_core.filterv((function (_PERCENT_1) {
return (squint_core.get(_PERCENT_1, "refused") == null);

}), js_3)));
return ({"place": place, "alternatives": ok_4, "remain": squint_core.count(ok_4), "refused": squint_core.filterv("refused", js_3)});

};
var rng = function (seed) {
const s_1 = squint_core.atom((seed | 0));
return function () {
squint_core.swap_BANG_(s_1, (function (x) {
return ((x + 1831565813) | 0);

}));
const t_2 = squint_core.deref(s_1);
const t_3 = Math.imul((t_2 ^ (t_2 >>> 15)), (t_2 | 1));
const t_4 = (t_3 ^ (t_3 + Math.imul((t_3 ^ (t_3 >>> 7)), (t_3 | 61))));
return (((t_4 ^ (t_4 >>> 14)) >>> 0) / 4294967296);

};

};
var draw = function (alts, r, temp) {
if ((squint_core.count(alts) === 0)) {
return null} else {
if ((r == null)) {
return 0} else {
const c0_1 = squint_core.get(squint_core.first(alts), "cost");
const ws_2 = squint_core.mapv((function (_PERCENT_1) {
return Math.exp(((c0_1 - squint_core.get(_PERCENT_1, "cost")) / ((squint_core.truth_(temp)) ? (temp) : (1))));

}), alts);
const total_3 = squint_core.reduce(squint_core._PLUS_, 0, ws_2);
const x_4 = (r() * total_3);
let i_5 = 0;
let acc_6 = 0;
while(true){
const acc_7 = (acc_6 + squint_core.nth(ws_2, i_5));
if ((((acc_7 >= x_4)) || ((i_5 === (squint_core.count(ws_2) - 1))))) {
return i_5} else {
let G__8 = (i_5 + 1);
let G__9 = acc_7;
i_5 = G__8;
acc_6 = G__9;
continue;
};
;break;
}
;
}};

};
var by_places = function (step, style, ctx, opts) {
const places_1 = squint_core.get(step, "places")(ctx);
const pins_2 = squint_core.get(opts, "pins");
const pinned_3 = squint_core.into(({}), squint_core.keep((function (p__40) {
const vec___4_7 = p__40;
const i_8 = squint_core.nth(vec___4_7, 0, null);
const id_9 = squint_core.nth(vec___4_7, 1, null);
const i_10 = Number(i_8);
if ((i_10 < squint_core.count(places_1))) {
const temp__23171__auto___11 = squint_core.some((function (_PERCENT_1) {
if ((squint_core.get(_PERCENT_1, "id") === id_9)) {
return _PERCENT_1;
};

}), squint_core.get(step, "candidates")(squint_core.assoc(ctx, "index", i_10), squint_core.nth(places_1, i_10)));
if (squint_core.truth_(temp__23171__auto___11)) {
const c_12 = temp__23171__auto___11;
return [i_10, c_12];
};
};

}), pins_2));
let i_13 = 0;
let chosen_14 = [];
let trace_15 = [];
while(true){
if ((i_13 === squint_core.count(places_1))) {
return ({"chosen": chosen_14, "trace": trace_15})} else {
const a_16 = alternatives(step, style, squint_core.assoc(ctx, "chosen", chosen_14, "index", i_13, "pinned", pinned_3), squint_core.nth(places_1, i_13));
const alts_17 = squint_core.get(a_16, "alternatives");
const pin_18 = squint_core.get(pins_2, i_13);
const at_19 = ((squint_core.truth_(pin_18)) ? (squint_core.first(squint_core.keep_indexed((function (k, j) {
if ((squint_core.get(squint_core.get(j, "cand"), "id") === pin_18)) {
return k;
};

}), alts_17))) : (null));
const broken_20 = ((squint_core.truth_(((squint_core.truth_(pin_18)) ? ((at_19 == null)) : (pin_18)))) ? (squint_core.some((function (_PERCENT_1) {
if ((squint_core.get(squint_core.get(_PERCENT_1, "cand"), "id") === pin_18)) {
return _PERCENT_1;
};

}), squint_core.get(a_16, "refused"))) : (null));
const refused_21 = ((squint_core.truth_(((squint_core.truth_(pin_18)) ? ((at_19 == null)) : (pin_18)))) ? (((squint_core.truth_(broken_20)) ? (squint_core.assoc(squint_core.get(broken_20, "refused"), "id", pin_18)) : (({"id": pin_18, "rule": null, "why": "not a candidate of this phrase"})))) : (null));
const kept_22 = ((squint_core.truth_(broken_20)) ? ((() => {
const hard_23 = squint_core.keep((function (_PERCENT_1) {
if ((squint_core.get(_PERCENT_1, "kind") === "hard")) {
return squint_core.get(_PERCENT_1, "id");
};

}), squint_core.get(step, "rules"));
const j_24 = judge(squint_core.get(step, "rules"), squint_core.assoc(style, "off", squint_core.into(squint_core.vec(squint_core.get(style, "off")), hard_23)), squint_core.assoc(ctx, "chosen", chosen_14, "index", i_13, "pinned", pinned_3, "place", squint_core.nth(places_1, i_13), "style", style), squint_core.get(broken_20, "cand"));
return squint_core.assoc(j_24, "refused", squint_core.get(broken_20, "refused"));

})()) : (null));
const alts_25 = ((squint_core.truth_(kept_22)) ? (squint_core.conj(alts_17, kept_22)) : (alts_17));
const a_26 = ((squint_core.truth_(kept_22)) ? (squint_core.assoc(a_16, "alternatives", alts_25)) : (a_16));
const at_27 = ((squint_core.truth_(kept_22)) ? ((squint_core.count(alts_25) - 1)) : (at_19));
const own_28 = ((squint_core.truth_((((at_27 == null)) && ((() => {
const and_29_30 = squint_core.get(opts, "r");
if (squint_core.truth_(and_29_30)) {
return squint_core.get(step, "draw")} else {
return and_29_30};

})())))) ? ((() => {
const temp__23171__auto___31 = squint_core.get(step, "draw")(squint_core.assoc(ctx, "chosen", chosen_14, "index", i_13, "pinned", pinned_3), squint_core.nth(places_1, i_13), squint_core.get(opts, "r"), squint_core.get(opts, "temp"));
if (squint_core.truth_(temp__23171__auto___31)) {
const cd_32 = temp__23171__auto___31;
const or_33_34 = squint_core.first(squint_core.keep_indexed((function (k, j) {
if ((squint_core.get(squint_core.get(j, "cand"), "id") === squint_core.get(cd_32, "id"))) {
return k;
};

}), alts_25));
if (squint_core.truth_(or_33_34)) {
return or_33_34} else {
return judge(squint_core.get(step, "rules"), style, squint_core.assoc(ctx, "chosen", chosen_14, "index", i_13, "pinned", pinned_3, "place", squint_core.nth(places_1, i_13), "style", style), cd_32)};
};

})()) : (null));
const alts_35 = ((squint_core.map_QMARK_(own_28)) ? (squint_core.conj(alts_25, own_28)) : (alts_25));
const a_36 = ((squint_core.map_QMARK_(own_28)) ? (squint_core.assoc(a_26, "alternatives", alts_35)) : (a_26));
const k_37 = ((!(at_27 == null)) ? (at_27) : (((squint_core.map_QMARK_(own_28)) ? ((squint_core.count(alts_35) - 1)) : (((!(own_28 == null)) ? (own_28) : (draw(alts_35, squint_core.get(opts, "r"), squint_core.get(opts, "temp"))))))));
const c_38 = ((!(k_37 == null)) ? (squint_core.get(squint_core.nth(alts_35, k_37), "cand")) : (null));
let G__39 = (i_13 + 1);
let G__40 = squint_core.conj(chosen_14, c_38);
let G__41 = squint_core.conj(trace_15, (() => {
const G__41_42 = squint_core.assoc(a_36, "step", squint_core.get(step, "id"), "index", i_13, "chosen", k_37, "by", ((!(at_27 == null)) ? ("musician") : ("engine")));
if (squint_core.truth_(refused_21)) {
return squint_core.assoc(G__41_42, "pin-refused", refused_21)} else {
return G__41_42};

})());
i_13 = G__39;
chosen_14 = G__40;
trace_15 = G__41;
continue;
};
;break;
}
;

};
var run_step = function (step, style, ctx, opts) {
const temp__23135__auto___1 = squint_core.get(step, "search");
if (squint_core.truth_(temp__23135__auto___1)) {
const search_2 = temp__23135__auto___1;
return search_2(squint_core.assoc(ctx, "style", style), ((squint_core.truth_(opts)) ? (opts) : (({}))));
} else {
return by_places(step, style, ctx, opts)};

};
var solve = function (problem, style, opts) {
return squint_core.reduce((function (acc, step) {
if (squint_core.contains_QMARK_(squint_core.get(acc, "chosen"), squint_core.get(step, "id"))) {
throw (new Error(`${"step "}${squint_core.get(step, "id")??''}${" would change what an earlier step chose"}`))};
const ctx_3 = ({"given": squint_core.get(problem, "given"), "fixed": squint_core.get(acc, "chosen")});
const map___1_4 = run_step(step, style, ctx_3, squint_core.get(opts, squint_core.get(step, "id")));
const map___1_5 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_4))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_4))) ? (map___1_4) : (squint_core.seq_to_map_for_destructuring(map___1_4)))) : (map___1_4));
const chosen_6 = squint_core.get(map___1_5, "chosen");
const trace_7 = squint_core.get(map___1_5, "trace");
return squint_core.assoc(acc, "chosen", squint_core.assoc(squint_core.get(acc, "chosen"), squint_core.get(step, "id"), chosen_6), "trace", squint_core.into(squint_core.get(acc, "trace"), trace_7));

}), ({"given": squint_core.get(problem, "given"), "chosen": ({}), "trace": []}), squint_core.get(problem, "steps"));

};
var told = function (trace, words) {
const map___1_3 = ((squint_core.truth_(words)) ? (words) : (({})));
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const label_5 = squint_core.get(map___1_4, "label", (function (c) {
return squint_core.get(c, "id");

}));
const topos_6 = squint_core.get(map___1_4, "topos", (function (_) {
return null;

}));
const place_7 = squint_core.get(map___1_4, "place", (function (e) {
return ({"id": `${squint_core.get(e, "index")??''}`, "label": `${squint_core.get(e, "step")??''}${" "}${(squint_core.get(e, "index") + 1)}`});

}));
const at_8 = squint_core.get(map___1_4, "at", (function (e) {
return [["place", squint_core.get(e, "index")]];

}));
const costs_9 = squint_core.get(map___1_4, "costs", "core/costs");
const refused_10 = squint_core.get(map___1_4, "refused", "core/refused");
const drawn_11 = squint_core.get(map___1_4, "drawn");
const one_12 = (function (j, claims) {
return ({"id": squint_core.get(squint_core.get(j, "cand"), "id"), "label": label_5(squint_core.get(j, "cand")), "topos": topos_6(squint_core.get(j, "cand")), "claims": claims});

});
return squint_core.mapv((function (e) {
if ((squint_core.get(e, "index") == null)) {
return e} else {
const there_13 = at_8(e);
const alts_14 = squint_core.get(e, "alternatives");
const lost_15 = squint_core.get(e, "pin-refused");
const first_of_16 = ((!(squint_core.get(e, "chosen") == null)) ? (squint_core.nth(alts_14, squint_core.get(e, "chosen"))) : (null));
const costing_17 = (function (x) {
return ({"claim": costs_9, "rule": squint_core.get(x, "rule"), "by": "engine", "at": there_13, "cost": squint_core.get(x, "cost"), "why": why_of(squint_core.get(x, "why"))});

});
const refusing_18 = (function (x) {
return ({"claim": refused_10, "rule": squint_core.get(x, "rule"), "by": "engine", "at": there_13, "refused": true, "why": why_of(squint_core.get(x, "why"))});

});
const G__42_19 = ({"step": squint_core.get(e, "step"), "place": place_7(e), "chosen": ((squint_core.truth_(first_of_16)) ? (squint_core.get(squint_core.get(first_of_16, "cand"), "id")) : (null)), "by": squint_core.get(e, "by"), "why": (((first_of_16 == null)) ? ("nothing is left") : ((((squint_core.get(e, "by") === "musician")) ? ("fixed by the musician") : (((squint_core.truth_(drawn_11)) ? ("drawn, the cheaper the likelier") : ("the least cost")))))), "remain": squint_core.count(alts_14), "alternatives": squint_core.mapv((function (j) {
return squint_core.assoc(one_12(j, squint_core.mapv(costing_17, squint_core.get(j, "costs"))), "cost", squint_core.get(j, "cost"));

}), alts_14), "refused": squint_core.mapv((function (j) {
return one_12(j, [refusing_18(squint_core.get(j, "refused"))]);

}), squint_core.get(e, "refused"))});
if (squint_core.truth_(lost_15)) {
return ({...G__42_19,["warning"]:`${(() => {
const or_20_21 = squint_core.get(lost_15, "rule");
if (squint_core.truth_(or_20_21)) {
return or_20_21} else {
return "no rule"};

})()??''}${": "}${why_of(squint_core.get(lost_15, "why"))??''}`})} else {
return G__42_19};
};

}), trace);

};
var cost_of = function (table, outcome, k) {
const total_1 = squint_core.reduce(squint_core._PLUS_, 0, squint_core.vals(((squint_core.truth_(table)) ? (table) : (({})))));
const n_2 = squint_core.get(table, outcome, 0);
return (-(Math.log(((n_2 + 0.5) / (total_1 + (0.5 * k))))));

};
var counted = function (tables, spec) {
const table_1 = squint_core.get(tables, squint_core.get(spec, "table"));
const rows_2 = (new Map());
const row_of_3 = (function (r) {
const or_4_5 = rows_2.get(r);
if (squint_core.truth_(or_4_5)) {
return or_4_5} else {
const t_6 = squint_core.get(table_1, r);
const ns_7 = squint_core.vals(((squint_core.truth_(t_6)) ? (t_6) : (({}))));
const v_8 = ({"t": t_6, "total": squint_core.reduce(squint_core._PLUS_, 0, ns_7), "most": squint_core.reduce(squint_core.max, 0, ns_7)});
rows_2.set(r, v_8);
return v_8;
};

});
return squint_core.assoc(spec, "kind", "soft", "fn", (function (ctx, c) {
const temp__23171__auto___9 = squint_core.get(spec, "context")(ctx, c);
if (squint_core.truth_(temp__23171__auto___9)) {
const x_10 = temp__23171__auto___9;
const map___11_13 = row_of_3(squint_core.get(x_10, "row"));
const map___11_14 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___11_13))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___11_13))) ? (map___11_13) : (squint_core.seq_to_map_for_destructuring(map___11_13)))) : (map___11_13));
const t_15 = squint_core.get(map___11_14, "t");
const total_16 = squint_core.get(map___11_14, "total");
const most_17 = squint_core.get(map___11_14, "most");
const share_18 = (function (n) {
return (-(Math.log(((n + 0.5) / (total_16 + (0.5 * squint_core.get(x_10, "k")))))));

});
const cost_19 = share_18(squint_core.get(t_15, squint_core.get(x_10, "outcome"), 0));
const top_20 = ((squint_core.truth_(squint_core.seq(squint_core.get(x_10, "among")))) ? (squint_core.reduce(squint_core.max, 0, squint_core.map((function (_PERCENT_1) {
return squint_core.get(t_15, _PERCENT_1, 0);

}), squint_core.get(x_10, "among")))) : (most_17));
return ({"cost": ((squint_core.truth_((() => {
const and_21_22 = squint_core.get(spec, "within");
if (squint_core.truth_(and_21_22)) {
return !(t_15 == null)} else {
return and_21_22};

})())) ? (squint_core.max(0, (cost_19 - share_18(top_20)))) : (cost_19)), "why": squint_core.get(x_10, "why")});
};

}));

};
var tally = function (tables, spec, ctx, c, w) {
const temp__23171__auto___1 = squint_core.get(spec, "context")(ctx, c);
if (squint_core.truth_(temp__23171__auto___1)) {
const x_2 = temp__23171__auto___1;
const t_3 = (() => {
const or_4_5 = squint_core.get(tables, squint_core.get(spec, "table"));
if (squint_core.truth_(or_4_5)) {
return or_4_5} else {
const o_6 = ({});
(tables[squint_core.get(spec, "table")] = o_6);
return o_6;
};

})();
const r_7 = (() => {
const or_8_9 = squint_core.get(t_3, squint_core.get(x_2, "row"));
if (squint_core.truth_(or_8_9)) {
return or_8_9} else {
const o_10 = ({});
(t_3[squint_core.get(x_2, "row")] = o_10);
return o_10;
};

})();
return (r_7[squint_core.get(x_2, "outcome")] = (squint_core.get(r_7, squint_core.get(x_2, "outcome"), 0) + w));
};

};

export { solve, alternatives, rng, cost_of, nothing, why_of, counted, run_step, ask, tally, told, judge, draw, said, effective, weight, on_QMARK_ }
