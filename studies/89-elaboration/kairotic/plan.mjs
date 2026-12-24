// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/plan.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import * as core from './core.mjs';
import * as t from './tonal.mjs';
import * as cad from './cadences.mjs';
var place_of = function (i, n) {
if ((i === 0)) {
return "first"} else {
if ((i === (n - 1))) {
return "last"} else {
if ((i === (n - 2))) {
return "penultimate"} else {
if (((i / (n - 1)) < 0.4)) {
return "early"} else {
if (((i / (n - 1)) < 0.65)) {
return "middle"} else {
return "late"}}}}};

};
var class_of = function (ty) {
const G__25_1 = squint_core.name(ty);
switch (G__25_1) {case "half":
return "open";

break;
case "phrygian":
return "open";

break;
case "deceptive":
return "deceptive";

break;
default:
return "closed"};

};
var cell_id = function (k, cl) {
return `${squint_core.get(k, "name")??''}${"|"}${cl??''}`;

};
var plan_owned = ["cadence/key-by-position", "cadence/after-previous"];
var cells = function (cstep, style, given, i) {
const place_1 = squint_core.nth(squint_core.get(given, "phrases"), i);
const st_2 = squint_core.assoc(style, "off", squint_core.into(squint_core.vec(squint_core.get(style, "off")), plan_owned));
const a_3 = core.alternatives(cstep, st_2, ({"given": given, "fixed": ({}), "chosen": [], "index": i, "pinned": ({})}), place_1);
const best_4 = (new Map());
for (let G__5 of squint_core.iterable(squint_core.get(a_3, "alternatives"))) {
const j_6 = G__5;
const c_7 = squint_core.get(j_6, "cand");
const id_8 = cell_id(squint_core.get(c_7, "key"), class_of(squint_core.get(c_7, "type")));
if (squint_core.truth_(best_4.has(id_8))) {
} else {
best_4.set(id_8, ({"id": id_8, "key": squint_core.get(c_7, "key"), "relation": (() => {
const or_9_10 = squint_core.get(c_7, "relation");
if (squint_core.truth_(or_9_10)) {
return or_9_10} else {
return "far"};

})(), "class": class_of(squint_core.get(c_7, "type")), "cost": squint_core.get(j_6, "cost"), "cadence": squint_core.get(c_7, "id")}))}
};
const cs_11 = squint_core.vec(best_4.values());
const c0_12 = squint_core.reduce(squint_core.min, Infinity, squint_core.map("cost", cs_11));
if (squint_core.truth_(squint_core.seq(cs_11))) {
return squint_core.mapv((function (_PERCENT_1) {
return squint_core.assoc(_PERCENT_1, "fit", (squint_core.get(_PERCENT_1, "cost") - c0_12));

}), cs_11)} else {
return [({"id": "*", "key": null, "relation": "far", "class": "none", "fit": 0, "cadence": null})]};

};
var table_cost = function (tables, name, row, outcome, k) {
return core.cost_of(squint_core.get(squint_core.get(tables, name), row), outcome, k);

};
var cell_cost = function (tables, home, i, n, cell) {
const row_1 = `${squint_core.get(home, "mode")??''}${"|"}${place_of(i, n)??''}`;
if ((squint_core.get(cell, "id") === "*")) {
return ({"plan/fit": 0, "plan/key-by-place": 0, "plan/class-by-place": 0})} else {
return ({"plan/fit": squint_core.get(cell, "fit"), "plan/key-by-place": table_cost(tables, "plan-key-by-place", row_1, squint_core.name(squint_core.get(cell, "relation")), 9), "plan/class-by-place": table_cost(tables, "plan-class-by-place", row_1, squint_core.get(cell, "class"), 3)})};

};
var step_cost = function (tables, home, a, b) {
if ((((squint_core.get(a, "key") == null)) || ((squint_core.get(b, "key") == null)))) {
return 0} else {
const d_1 = t.distance(squint_core.get(a, "key"), squint_core.get(b, "key"));
const r_2 = (((d_1 > 2)) ? ("3+") : (`${d_1??''}`));
return table_cost(tables, "after-previous", squint_core.get(home, "mode"), r_2, 4);
};

};
var total = function (parts) {
return squint_core.reduce(squint_core._PLUS_, 0, squint_core.vals(parts));

};
var search = function (tables, home, cellss, pins) {
const n_4 = squint_core.count(cellss);
const allowed_5 = (function (i, k) {
const p_6 = squint_core.get(pins, i);
if ((p_6 == null)) {
return true} else {
return (p_6 === squint_core.get(squint_core.nth(squint_core.nth(cellss, i), k), "id"))};

});
const own_7 = squint_core.mapv((function (i) {
return squint_core.mapv((function (c) {
return total(cell_cost(tables, home, i, n_4, c));

}), squint_core.nth(cellss, i));

}), squint_core.range(n_4));
const inf_8 = Infinity;
const fwd_9 = (() => {
let i_10 = 0;
let acc_11 = [];
while(true){
if ((i_10 === n_4)) {
return acc_11} else {
const cs_12 = squint_core.nth(cellss, i_10);
const row_13 = squint_core.mapv((function (k) {
if (squint_core.not(allowed_5(i_10, k))) {
return [inf_8, -1]} else {
const o_14 = squint_core.nth(squint_core.nth(own_7, i_10), k);
if ((i_10 === 0)) {
return [o_14, -1]} else {
const prev_15 = squint_core.nth(acc_11, (i_10 - 1));
const pcs_16 = squint_core.nth(cellss, (i_10 - 1));
return squint_core.reduce((function (p__26, pk) {
const vec___17_20 = p__26;
const bc_21 = squint_core.nth(vec___17_20, 0, null);
const bk_22 = squint_core.nth(vec___17_20, 1, null);
const v_23 = (squint_core.first(squint_core.nth(prev_15, pk)) + step_cost(tables, home, squint_core.nth(pcs_16, pk), squint_core.nth(cs_12, k)) + o_14);
if ((v_23 < bc_21)) {
return [v_23, pk]} else {
return [bc_21, bk_22]};

}), [inf_8, -1], squint_core.range(squint_core.count(pcs_16)));
};
};

}), squint_core.range(squint_core.count(cs_12)));
let G__24 = (i_10 + 1);
let G__25 = squint_core.conj(acc_11, row_13);
i_10 = G__24;
acc_11 = G__25;
continue;
};
;break;
}

})();
const bwd_26 = (() => {
let i_27 = (n_4 - 1);
let acc_28 = squint_core.list();
while(true){
if ((i_27 < 0)) {
return squint_core.vec(acc_28)} else {
const cs_29 = squint_core.nth(cellss, i_27);
const row_30 = squint_core.mapv((function (k) {
if (squint_core.not(allowed_5(i_27, k))) {
return inf_8} else {
if ((i_27 === (n_4 - 1))) {
return 0} else {
const nxt_31 = squint_core.first(acc_28);
const ncs_32 = squint_core.nth(cellss, (i_27 + 1));
return squint_core.reduce((function (b, nk) {
return squint_core.min(b, (step_cost(tables, home, squint_core.nth(cs_29, k), squint_core.nth(ncs_32, nk)) + squint_core.nth(squint_core.nth(own_7, (i_27 + 1)), nk) + squint_core.nth(nxt_31, nk)));

}), inf_8, squint_core.range(squint_core.count(ncs_32)));
}};

}), squint_core.range(squint_core.count(cs_29)));
let G__33 = (i_27 - 1);
let G__34 = squint_core.conj(acc_28, row_30);
i_27 = G__33;
acc_28 = G__34;
continue;
};
;break;
}

})();
const last_row_35 = squint_core.nth(fwd_9, (n_4 - 1));
const vec___1_36 = squint_core.reduce((function (p__27, k) {
const vec___37_40 = p__27;
const bc_41 = squint_core.nth(vec___37_40, 0, null);
const bk_42 = squint_core.nth(vec___37_40, 1, null);
const v_43 = squint_core.first(squint_core.nth(last_row_35, k));
if ((v_43 < bc_41)) {
return [v_43, k]} else {
return [bc_41, bk_42]};

}), [inf_8, -1], squint_core.range(squint_core.count(last_row_35)));
const cost_44 = squint_core.nth(vec___1_36, 0, null);
const kend_45 = squint_core.nth(vec___1_36, 1, null);
if ((((n_4 > 0)) && ((cost_44 < inf_8)))) {
return ({"best": (() => {
let i_46 = (n_4 - 1);
let k_47 = kend_45;
let acc_48 = squint_core.list();
while(true){
if ((i_46 < 0)) {
return squint_core.vec(acc_48)} else {
let G__49 = (i_46 - 1);
let G__50 = squint_core.second(squint_core.nth(squint_core.nth(fwd_9, i_46), k_47));
let G__51 = squint_core.conj(acc_48, k_47);
i_46 = G__49;
k_47 = G__50;
acc_48 = G__51;
continue;
};
;break;
}

})(), "cost": cost_44, "through": squint_core.mapv((function (i) {
return squint_core.mapv((function (k) {
return (squint_core.first(squint_core.nth(squint_core.nth(fwd_9, i), k)) + squint_core.nth(squint_core.nth(bwd_26, i), k));

}), squint_core.range(squint_core.count(squint_core.nth(cellss, i))));

}), squint_core.range(n_4))});
};

};
var row_of = function (tables, home, cellss, ks) {
const n_1 = squint_core.count(ks);
const cs_2 = squint_core.mapv((function (i) {
return squint_core.nth(squint_core.nth(cellss, i), squint_core.nth(ks, i));

}), squint_core.range(n_1));
const parts_3 = squint_core.reduce((function (acc, i) {
const own_4 = cell_cost(tables, home, i, n_1, squint_core.nth(cs_2, i));
const stp_5 = (((i > 0)) ? (step_cost(tables, home, squint_core.nth(cs_2, (i - 1)), squint_core.nth(cs_2, i))) : (0));
return squint_core.update(squint_core.merge_with(squint_core._PLUS_, acc, own_4), "plan/after-previous", squint_core._PLUS_, stp_5);

}), ({"plan/fit": 0, "plan/key-by-place": 0, "plan/class-by-place": 0, "plan/after-previous": 0}), squint_core.range(n_1));
return ({"id": squint_core.mapv("id", cs_2).join(" / "), "cells": cs_2, "parts": parts_3});

};
var rules = function () {
return squint_core.mapv((function (p__28) {
const vec___1_4 = p__28;
const id_5 = squint_core.nth(vec___1_4, 0, null);
const doc_6 = squint_core.nth(vec___1_4, 1, null);
return ({"id": id_5, "kind": "soft", "doc": doc_6, "fn": (function (_, row) {
const c_7 = squint_core.get(squint_core.get(row, "parts"), id_5);
if (!(c_7 == null)) {
return ({"cost": c_7, "why": doc_6});
};

})});

}), [["plan/fit", "what the row's cadences cost under the soprano, over each phrase's cheapest"], ["plan/key-by-place", "the key of each phrase, by its place in the chorale, as Bach chooses"], ["plan/class-by-place", "whether each phrase closes or stays open, by its place, as Bach chooses"], ["plan/after-previous", "the step between the keys of two phrases in a row, as Bach steps"]]);

};
var step = function (tables, cstep) {
return ({"id": "plan", "doc": "In which key each phrase closes, and whether its cadence closes or stays open: the whole row at once.", "places": (function (ctx) {
return [squint_core.get(ctx, "given")];

}), "candidates": (function (ctx, given) {
const home_1 = squint_core.get(given, "key");
const n_2 = squint_core.count(squint_core.get(given, "phrases"));
const style_3 = (() => {
const or_4_5 = squint_core.get(ctx, "style");
if (squint_core.truth_(or_4_5)) {
return or_4_5} else {
return ({"weights": ({}), "off": []})};

})();
const cellss0_6 = squint_core.mapv((function (_PERCENT_1) {
return cells(cstep, style_3, given, _PERCENT_1);

}), squint_core.range(n_2));
const forced_7 = squint_core.into(({}), squint_core.keep((function (p__29) {
const vec___8_11 = p__29;
const i_12 = squint_core.nth(vec___8_11, 0, null);
const id_13 = squint_core.nth(vec___8_11, 1, null);
const i_14 = Number(i_12);
const place_15 = squint_core.nth(squint_core.get(given, "phrases"), i_14, null);
const c_16 = ((squint_core.truth_(place_15)) ? (squint_core.some((function (_PERCENT_1) {
if ((squint_core.get(_PERCENT_1, "id") === id_13)) {
return _PERCENT_1;
};

}), squint_core.get(cstep, "candidates")(({"given": given, "index": i_14}), place_15))) : (null));
if (squint_core.truth_(c_16)) {
return [i_14, ({"id": cell_id(squint_core.get(c_16, "key"), class_of(squint_core.get(c_16, "type"))), "key": squint_core.get(c_16, "key"), "relation": (() => {
const or_17_18 = squint_core.get(c_16, "relation");
if (squint_core.truth_(or_17_18)) {
return or_17_18} else {
return "far"};

})(), "class": class_of(squint_core.get(c_16, "type")), "fit": 0, "cadence": id_13})];
};

}), (() => {
const or_19_20 = squint_core.get(given, "cadence-pins");
if (squint_core.truth_(or_19_20)) {
return or_19_20} else {
return ({})};

})()));
const cellss_21 = squint_core.mapv((function (i) {
const cs_22 = squint_core.nth(cellss0_6, i);
const f_23 = squint_core.get(forced_7, i);
if (squint_core.truth_(((squint_core.truth_(f_23)) ? (squint_core.not(squint_core.some((function (_PERCENT_1) {
return (squint_core.get(_PERCENT_1, "id") === squint_core.get(f_23, "id"));

}), cs_22))) : (f_23)))) {
return squint_core.conj(squint_core.filterv((function (_PERCENT_1) {
return !(squint_core.get(_PERCENT_1, "id") === "*");

}), cs_22), f_23)} else {
return cs_22};

}), squint_core.range(n_2));
const pins_24 = squint_core.merge(squint_core.into(({}), squint_core.map((function (p__30) {
const vec___25_28 = p__30;
const i_29 = squint_core.nth(vec___25_28, 0, null);
const f_30 = squint_core.nth(vec___25_28, 1, null);
return [i_29, squint_core.get(f_30, "id")];

}), forced_7)), squint_core.into(({}), squint_core.map((function (p__31) {
const vec___31_34 = p__31;
const i_35 = squint_core.nth(vec___31_34, 0, null);
const id_36 = squint_core.nth(vec___31_34, 1, null);
return [Number(i_35), id_36];

}), (() => {
const or_37_38 = squint_core.get(given, "cell-pins");
if (squint_core.truth_(or_37_38)) {
return or_37_38} else {
return ({})};

})())));
const s_39 = search(tables, home_1, cellss_21, pins_24);
if (squint_core.not(s_39)) {
return []} else {
const ks_40 = squint_core.get(s_39, "best");
const others_41 = squint_core.lazy((function* () {
for (let G__42 of squint_core.iterable(squint_core.range(n_2))) {
const i_43 = G__42;
for (let G__44 of squint_core.iterable(squint_core.range(squint_core.count(squint_core.nth(cellss_21, i_43))))) {
const k_45 = G__44;
if (((!squint_core._EQ_(k_45, squint_core.nth(ks_40, i_43))) && ((squint_core.nth(squint_core.nth(squint_core.get(s_39, "through"), i_43), k_45) < Infinity)))) {
yield [i_43, k_45, squint_core.nth(squint_core.nth(squint_core.get(s_39, "through"), i_43), k_45)];}
}
}
return null;

}));
const near_46 = squint_core.take((3 * n_2), squint_core.sort_by((function (_PERCENT_1) {
return squint_core.nth(_PERCENT_1, 2);

}), others_41));
const rows_47 = squint_core.keep((function (p__32) {
const vec___48_51 = p__32;
const i_52 = squint_core.nth(vec___48_51, 0, null);
const k_53 = squint_core.nth(vec___48_51, 1, null);
const __54 = squint_core.nth(vec___48_51, 2, null);
const temp__23171__auto___55 = search(tables, home_1, cellss_21, squint_core.assoc(pins_24, i_52, squint_core.get(squint_core.nth(squint_core.nth(cellss_21, i_52), k_53), "id")));
if (squint_core.truth_(temp__23171__auto___55)) {
const s2_56 = temp__23171__auto___55;
return row_of(tables, home_1, cellss_21, squint_core.get(s2_56, "best"));
};

}), near_46);
const options_57 = squint_core.mapv((function (i) {
const s2_58 = ((squint_core.contains_QMARK_(pins_24, i)) ? (search(tables, home_1, cellss_21, squint_core.dissoc(pins_24, i))) : (s_39));
return squint_core.vec(squint_core.sort_by("through", squint_core.keep_indexed((function (k, c) {
const v_59 = ((squint_core.truth_(s2_58)) ? (squint_core.nth(squint_core.nth(squint_core.get(s2_58, "through"), i), k)) : (Infinity));
if ((v_59 < Infinity)) {
return squint_core.assoc(c, "through", (v_59 - squint_core.get(s_39, "cost")));
};

}), squint_core.nth(cellss_21, i))));

}), squint_core.range(n_2));
const seen_60 = (new Set());
return squint_core.filterv((function (r) {
if (squint_core.truth_(seen_60.has(squint_core.get(r, "id")))) {
return null} else {
seen_60.add(squint_core.get(r, "id"));
return true;
};

}), squint_core.cons(squint_core.assoc(row_of(tables, home_1, cellss_21, ks_40), "options", options_57, "pins", pins_24), rows_47));
};

}), "rules": rules()});

};
var in_plan = ({"id": "cadence/in-plan", "kind": "hard", "doc": "The cadence closes in the key, and closes or stays open, as the plan of the chorale says for its phrase.", "fn": (function (ctx, c) {
const temp__23171__auto___1 = squint_core.first(squint_core.get(squint_core.get(ctx, "fixed"), "plan"));
if (squint_core.truth_(temp__23171__auto___1)) {
const row_2 = temp__23171__auto___1;
const cell_3 = squint_core.nth(squint_core.get(row_2, "cells"), squint_core.get(ctx, "index"), null);
if (squint_core.truth_(((squint_core.truth_(cell_3)) ? (((!(squint_core.get(cell_3, "id") === "*")) && (!squint_core._EQ_(squint_core.get(cell_3, "id"), cell_id(squint_core.get(c, "key"), class_of(squint_core.get(c, "type"))))))) : (cell_3)))) {
return ({"why": `${"the plan says "}${squint_core.get(squint_core.get(cell_3, "key"), "name")??''}${", "}${squint_core.get(cell_3, "class")??''}`});
};
};

})});
var problem = /* @__PURE__ */ (() => {
let f33_1 = null;
const impl36_2 = (function (key, phrases, tables) {
return problem(key, phrases, tables, ({}));

});
const impl37_3 = (function (key, phrases, tables, pins) {
const p_4 = cad.problem(key, phrases, tables);
const cstep_5 = squint_core.first(squint_core.get(p_4, "steps"));
const cstep_PLUS__6 = squint_core.update(cstep_5, "rules", (function (_PERCENT_1) {
return squint_core.conj(squint_core.vec(_PERCENT_1), in_plan);

}));
return squint_core.assoc(p_4, "given", squint_core.merge(squint_core.get(p_4, "given"), pins), "steps", [step(tables, cstep_5), cstep_PLUS__6]);

});
f33_1 = (function (...args34) {
const self38_7 = this;
const G__39_8 = args34.length;
switch (G__39_8) {case 3:
return impl36_2.call(self38_7, args34[0], args34[1], args34[2]);

break;
case 4:
return impl37_3.call(self38_7, args34[0], args34[1], args34[2], args34[3]);

break;
default:
throw (new Error(`${"Invalid arity: "}${args34.length??''}`))};

});
return f33_1;

})();

export { total, place_of, table_cost, in_plan, cell_cost, cell_id, rules, plan_owned, row_of, cells, problem, class_of, search, step_cost, step }
