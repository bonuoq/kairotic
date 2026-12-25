// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/choices.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
var now = function () {
return (new Date()).toISOString();

};
var add = function (choices, here, p__1) {
const map___1_3 = p__1;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const type_5 = squint_core.get(map___1_4, "type");
const event_6 = squint_core.get(map___1_4, "event");
const trace_7 = squint_core.get(map___1_4, "trace");
const state_8 = squint_core.get(map___1_4, "state");
const at_9 = squint_core.get(map___1_4, "at");
const i_10 = squint_core.count(choices);
return ({"choices": squint_core.conj(choices, (() => {
const G__2_11 = ({"i": i_10, "from": here, "at": ((squint_core.truth_(at_9)) ? (at_9) : (now())), "type": type_5, "event": event_6, "state": state_8});
if (squint_core.truth_(trace_7)) {
return ({...G__2_11,["trace"]:trace_7})} else {
return G__2_11};

})()), "here": i_10});

};
var wayTo = function (choices, i) {
let k_1 = i;
let out_2 = [];
while(true){
if ((k_1 == null)) {
return out_2} else {
let G__3 = squint_core.get(squint_core.nth(choices, k_1), "from");
let G__4 = squint_core.into([k_1], out_2);
k_1 = G__3;
out_2 = G__4;
continue;
};
;break;
}
;

};
var decision = function (level, by) {
const who_1 = ((squint_core.truth_(by)) ? (by) : ("musician"));
const node_2 = squint_core.some((function (_PERCENT_1) {
if (squint_core.truth_(squint_core.get(_PERCENT_1, "chosen"))) {
return _PERCENT_1;
};

}), squint_core.get(level, "nodes"));
return ({"step": squint_core.get(level, "step"), "place": ({"id": squint_core.get(level, "step"), "label": squint_core.get(level, "step")}), "chosen": ((squint_core.truth_(node_2)) ? (squint_core.get(node_2, "id")) : (null)), "by": who_1, "why": (((who_1 === "musician")) ? ("fixed by the musician") : ("the style's first")), "remain": squint_core.get(level, "total"), "alternatives": squint_core.mapv((function (n) {
return ({"id": squint_core.get(n, "id"), "label": squint_core.get(n, "label"), "recommended": squint_core.get(n, "recommended"), "claims": []});

}), squint_core.get(level, "nodes")), "refused": []});

};
var exported = function (choices, there) {
return ({"study": "93-tetrachord", "exported": now(), "now": there, "choices": choices});

};

export { add, wayTo, decision, exported }
