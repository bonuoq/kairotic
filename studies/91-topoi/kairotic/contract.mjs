// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/contract.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import { holds, test } from '../../80-answer/kairotic/choose.mjs';
var common = ["id", "family", "holes", "when", "asks", "elaborations", "source", "why"];
var a_map_QMARK_ = function (x) {
if (!(x == null)) {
if (((typeof x) === "object")) {
return squint_core.not(Array.isArray(x))} else {
return false}} else {
return false};

};
var given_QMARK_ = function (m, k) {
return !(void 0 === m[k]);

};
var empty_text_QMARK_ = function (x) {
if (!squint_core.string_QMARK_(x)) {
return true} else {
return (x === "")};

};
var say = function (v) {
if ((v == null)) {
return "nothing"} else {
if (squint_core.truth_(Array.isArray(v))) {
return `${"["}${squint_core.mapv(say, v).join(" ")??''}${"]"}`} else {
if (((typeof v) === "object")) {
return JSON.stringify(v)} else {
return String(v)}}};

};
var testWords = function (t) {
if ((t == null)) {
return "nothing"} else {
if ((t === "any")) {
return "anything"} else {
if (squint_core.not(Array.isArray(t))) {
return say(t)} else {
const vec___1_4 = t;
const op_5 = squint_core.nth(vec___1_4, 0, null);
const a_6 = squint_core.nth(vec___1_4, 1, null);
const b_7 = squint_core.nth(vec___1_4, 2, null);
const G__1_8 = op_5;
switch (G__1_8) {case "<":
return `${"under "}${a_6??''}`;

break;
case "<=":
return `${a_6??''}${" at most"}`;

break;
case ">":
return `${"over "}${a_6??''}`;

break;
case ">=":
return `${a_6??''}${" at least"}`;

break;
case "between":
return `${"between "}${a_6??''}${" and "}${b_7??''}`;

break;
case "in":
return squint_core.mapv(say, squint_core.rest(t)).join(" or ");

break;
default:
return say(t)};
}}};

};
var try_when = function (when_map) {
for (let G__1 of squint_core.iterable(Object.values(when_map))) {
const t_2 = G__1;
if (squint_core.truth_(a_map_QMARK_(t_2))) {
try_when(t_2)} else {
test(t_2, 0)}
}
return null;

};
var when_problem = function (t) {
if ((void 0 === squint_core.get(t, "when"))) {
return null} else {
if (squint_core.not(a_map_QMARK_(squint_core.get(t, "when")))) {
return ":when is a map"} else {
try{
try_when(squint_core.get(t, "when"));
return null;
}
catch(e_1){
return `${":when: "}${e_1.message??''}`;
}
}};

};
var topos_problems = function (topoi, i, t) {
const name_1 = ((squint_core.truth_(((!(t == null)) && (Boolean(squint_core.get(t, "id")))))) ? (`${":"}${squint_core.get(t, "id")??''}`) : (`${"topos "}${i??''}`));
if (squint_core.not(a_map_QMARK_(t))) {
return [`${name_1??''}${" is a map"}`]} else {
const before_2 = squint_core.filterv(a_map_QMARK_, squint_core.take(i, topoi));
const asks_3 = ((squint_core.truth_(Array.isArray(squint_core.get(t, "asks")))) ? (squint_core.get(t, "asks")) : ([]));
const wrong_4 = when_problem(t);
return squint_core.vec(squint_core.concat(squint_core.lazy((function* () {
for (let G__5 of squint_core.iterable(["id", "family", "why"])) {
const k_6 = G__5;
if (squint_core.truth_(empty_text_QMARK_(squint_core.get(t, k_6)))) {
yield `${name_1??''}${" has no :"}${k_6??''}`;}
}
return null;

})), ((squint_core.truth_(squint_core.some((function (_PERCENT_1) {
return (squint_core.get(_PERCENT_1, "id") === squint_core.get(t, "id"));

}), before_2))) ? ([`${name_1??''}${" is written twice"}`]) : (null)), ((squint_core.truth_((() => {
const and_7_8 = a_map_QMARK_(squint_core.get(t, "source"));
if (squint_core.truth_(and_7_8)) {
return squint_core.seq(Object.keys(squint_core.get(t, "source")))} else {
return and_7_8};

})())) ? (null) : ([`${name_1??''}${" has no :source (where it was learnt)"}`])), squint_core.lazy((function* () {
for (let G__9 of squint_core.iterable(["holes", "asks", "elaborations"])) {
const k_10 = G__9;
if (squint_core.truth_((yield* (function* () {
const and_11_12 = given_QMARK_(t, k_10);
if (squint_core.truth_(and_11_12)) {
return squint_core.not(Array.isArray(squint_core.get(t, k_10)))} else {
return and_11_12};

})()))) {
yield `${name_1??''}${": :"}${k_10??''}${" is a vector"}`;}
}
return null;

})), squint_core.lazy((function* () {
for (let G__13 of squint_core.iterable(asks_3)) {
const a_14 = G__13;
if (squint_core.not((yield* (function* () {
const and_15_16 = a_map_QMARK_(a_14);
if (squint_core.truth_(and_15_16)) {
const and_17_18 = Boolean(squint_core.get(a_14, "step"));
if (squint_core.truth_(and_17_18)) {
const or_19_20 = Boolean(squint_core.get(a_14, "rule"));
if (squint_core.truth_(or_19_20)) {
return or_19_20} else {
return Boolean(squint_core.get(a_14, "why"))};
} else {
return and_17_18};
} else {
return and_15_16};

})()))) {
yield `${name_1??''}${": what it :asks names a :step, and a :rule or a :why"}`;}
}
return null;

})), ((squint_core.truth_(wrong_4)) ? ([`${name_1??''}${": "}${wrong_4??''}`]) : (null))));
};

};
var problems = function (topoi) {
if (squint_core.truth_(Array.isArray(topoi))) {
return squint_core.vec(squint_core.apply(squint_core.concat, squint_core.map_indexed((function (i, t) {
return topos_problems(topoi, i, t);

}), topoi)))} else {
return ["the topoi are a vector"]};

};
var ownKeys = function (t) {
return squint_core.filterv((function (_PERCENT_1) {
return squint_core.not(common.includes(_PERCENT_1));

}), Object.keys(t));

};
var matching = function (topoi, facts) {
return squint_core.filterv((function (_PERCENT_1) {
return holds(squint_core.get(_PERCENT_1, "when"), facts);

}), topoi);

};
var whyNot = function (when_map, facts) {
return squint_core.vec(squint_core.mapcat((function (p__2) {
const vec___1_4 = p__2;
const k_5 = squint_core.nth(vec___1_4, 0, null);
const t_6 = squint_core.nth(vec___1_4, 1, null);
const v_7 = squint_core.get(facts, k_5);
if (squint_core.truth_(Boolean(test(t_6, v_7)))) {
return []} else {
if (squint_core.truth_((() => {
const and_8_9 = a_map_QMARK_(t_6);
if (squint_core.truth_(and_8_9)) {
return a_map_QMARK_(v_7)} else {
return and_8_9};

})())) {
return squint_core.mapv((function (_PERCENT_1) {
return `${k_5??''}${": "}${_PERCENT_1??''}`;

}), whyNot(t_6, v_7))} else {
return [`${k_5??''}${" is "}${say(v_7)??''}${", not "}${((squint_core.truth_(a_map_QMARK_(t_6))) ? (say(t_6)) : (testWords(t_6)))??''}`]}};

}), Object.entries(((squint_core.truth_(when_map)) ? (when_map) : (({}))))));

};
var claimProblems = function (c) {
if (squint_core.not(a_map_QMARK_(c))) {
return ["a claim is a map"]} else {
const does_1 = squint_core.filterv((function (_PERCENT_1) {
return given_QMARK_(c, _PERCENT_1);

}), ["refused", "cost", "odds"]);
return squint_core.vec(squint_core.concat(squint_core.lazy((function* () {
for (let G__2 of squint_core.iterable(["claim", "rule", "by", "why"])) {
const k_3 = G__2;
if (squint_core.truth_(empty_text_QMARK_(squint_core.get(c, k_3)))) {
yield `${"a claim has no :"}${k_3??''}`;}
}
return null;

})), ((squint_core.truth_(given_QMARK_(c, "at"))) ? (null) : (["a claim has no :at"])), (((squint_core.count(does_1) === 1)) ? (null) : ([`${"a claim does one thing, :refused, :cost or :odds ("}${((squint_core.truth_(squint_core.seq(does_1))) ? (does_1.join(", ")) : ("none"))??''}${")"}`]))));
};

};
var entry_problems = function (i, e) {
const at_3 = `${"entry "}${i??''}`;
const map___1_4 = e;
const map___1_5 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_4))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_4))) ? (map___1_4) : (squint_core.seq_to_map_for_destructuring(map___1_4)))) : (map___1_4));
const chosen_6 = squint_core.get(map___1_5, "chosen");
const remain_7 = squint_core.get(map___1_5, "remain");
const alternatives_8 = squint_core.get(map___1_5, "alternatives");
const refused_9 = squint_core.get(map___1_5, "refused");
return squint_core.concat(squint_core.lazy((function* () {
for (let G__10 of squint_core.iterable(["step", "place", "by"])) {
const k_11 = G__10;
if (squint_core.not(Boolean(squint_core.get(e, k_11)))) {
yield `${at_3}${" has no :"}${k_11??''}`;}
}
return null;

})), (((remain_7 === squint_core.count(alternatives_8))) ? (null) : ([`${at_3}${": :remain "}${remain_7??''}${", but "}${squint_core.count(alternatives_8)??''}${" alternatives"}`])), ((((squint_core.not(Object.is(chosen_6, null))) && (squint_core.not(squint_core.some((function (_PERCENT_1) {
return (squint_core.get(_PERCENT_1, "id") === chosen_6);

}), alternatives_8))))) ? ([`${at_3}${": "}${String(chosen_6)??''}${" chosen, not among the alternatives"}`]) : (null)), squint_core.lazy((function* () {
for (let G__12 of squint_core.iterable(squint_core.concat(alternatives_8, refused_9))) {
const a_13 = G__12;
for (let G__14 of squint_core.iterable(squint_core.get(a_13, "claims"))) {
const c_15 = G__14;
for (let G__16 of squint_core.iterable(claimProblems(c_15))) {
const p_17 = G__16;
yield `${at_3}${", "}${squint_core.get(a_13, "id")??''}${": "}${p_17??''}`;
}
}
}
return null;

})), squint_core.lazy((function* () {
for (let G__18 of squint_core.iterable(refused_9)) {
const a_19 = G__18;
if (squint_core.not(squint_core.some((function (_PERCENT_1) {
return Boolean(squint_core.get(_PERCENT_1, "refused"));

}), squint_core.get(a_19, "claims")))) {
yield `${at_3}${": "}${squint_core.get(a_19, "id")??''}${" refused, no claim says why"}`;}
}
return null;

})));

};
var traceProblems = function (trace) {
return squint_core.vec(squint_core.distinct(squint_core.apply(squint_core.concat, squint_core.map_indexed(entry_problems, trace))));

};
var same_QMARK_ = function (a, b) {
return (JSON.stringify(a) === JSON.stringify(b));

};
var last_index = function (f, xs) {
return xs.findLastIndex((function (x, k) {
return f(k, x);

}));

};
var broken_QMARK_ = function (alternative) {
return squint_core.some((function (_PERCENT_1) {
const and_1_2 = Boolean(squint_core.get(_PERCENT_1, "refused"));
if (squint_core.truth_(and_1_2)) {
return squint_core.not(squint_core.get(_PERCENT_1, "rule").endsWith("/when"))} else {
return and_1_2};

}), squint_core.get(alternative, "claims"));

};
var keeps_pin = function (system, opts, base) {
const i_1 = base.findIndex((function (e) {
return squint_core.boolean$(squint_core.some(broken_QMARK_, squint_core.get(e, "refused")));

}));
if (squint_core.not(Boolean(squint_core.get(system, "pins")))) {
return [null, "nothing can be fixed in this system yet"]} else {
if ((i_1 < 0)) {
return [null, "nothing is refused here"]} else {
const id_4 = squint_core.get(squint_core.first(squint_core.filter(broken_QMARK_, squint_core.get(squint_core.nth(base, i_1), "refused"))), "id");
const map___2_5 = squint_core.nth(squint_core.get(system, "run")(squint_core.assoc(opts, "pins", (() => {
const G__3_6 = ({});
(G__3_6[i_1] = id_4);
return G__3_6;

})())), i_1);
const map___2_7 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___2_5))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___2_5))) ? (map___2_5) : (squint_core.seq_to_map_for_destructuring(map___2_5)))) : (map___2_5));
const chosen_8 = squint_core.get(map___2_7, "chosen");
const by_9 = squint_core.get(map___2_7, "by");
const warning_10 = squint_core.get(map___2_7, "warning");
const warned_11 = Boolean(warning_10);
return [(((chosen_8 === id_4)) && ((((by_9 === "musician")) && (warned_11)))), (((chosen_8 === id_4)) ? (`${id_4??''}${" stayed, "}${((squint_core.truth_(warned_11)) ? (`${"with its warning ("}${warning_10??''}${")"}`) : ("but nothing says which rule it breaks"))??''}`) : (`${id_4??''}${", fixed, was refused"}${((squint_core.truth_(warned_11)) ? (`${" and the trace says so ("}${warning_10??''}${")"}`) : (""))??''}${"; the engine chose "}${String(chosen_8)??''}${((squint_core.truth_(warned_11)) ? ("") : (" and said nothing"))??''}`))];
}};

};
var says_why = function (system, opts, base) {
const bad_1 = squint_core.first(traceProblems(base));
const topos_of_2 = (function (e) {
return squint_core.get(squint_core.some((function (_PERCENT_1) {
if ((squint_core.get(_PERCENT_1, "id") === squint_core.get(e, "chosen"))) {
return _PERCENT_1;
};

}), squint_core.get(e, "alternatives")), "topos");

});
const ours_QMARK__3 = (function (t) {
return squint_core.some((function (_PERCENT_1) {
return (squint_core.get(_PERCENT_1, "id") === t);

}), squint_core.get(system, "topoi"));

});
const used_4 = squint_core.some((function (_PERCENT_1) {
const t_5 = topos_of_2(_PERCENT_1);
if (squint_core.truth_((() => {
const and_6_7 = Boolean(t_5);
if (squint_core.truth_(and_6_7)) {
return ours_QMARK__3(t_5)} else {
return and_6_7};

})())) {
return t_5;
};

}), base);
const still_8 = ((squint_core.truth_(used_4)) ? (squint_core.some((function (e) {
return squint_core.some((function (_PERCENT_1) {
return (squint_core.get(_PERCENT_1, "topos") === used_4);

}), squint_core.get(e, "alternatives"));

}), squint_core.get(system, "run")(squint_core.assoc(opts, "off", squint_core.conj(squint_core.vec(squint_core.get(opts, "off")), used_4))))) : (null));
return [(((bad_1 == null)) && (squint_core.not(still_8))), ((squint_core.truth_(bad_1)) ? (bad_1) : (((squint_core.truth_(used_4)) ? (`${":"}${used_4??''}${" switched off: nowhere used"}`) : ("nothing chosen"))))];

};
var redoes = function (system, opts, base) {
if (squint_core.not(Boolean(squint_core.get(system, "pins")))) {
return [null, "nothing can be fixed in this system yet"]} else {
if ((squint_core.count(base) < 2)) {
return [null, "one place only"]} else {
const head_1 = (function (k) {
return base.findIndex((function (e) {
return (squint_core.get(e, "step") === squint_core.get(squint_core.nth(base, k), "step"));

}));

});
const first_choice_2 = (function (k) {
return squint_core.get(squint_core.nth(base, head_1(k)), "chosen");

});
const later_QMARK__3 = (function (k, e) {
if ((head_1(k) < k)) {
return (squint_core.get(e, "remain") > 1)} else {
return false};

});
const same_4 = last_index((function (k, e) {
const and_5_6 = later_QMARK__3(k, e);
if (squint_core.truth_(and_5_6)) {
return squint_core.boolean$(squint_core.some((function (_PERCENT_1) {
return (squint_core.get(_PERCENT_1, "id") === first_choice_2(k));

}), squint_core.get(e, "alternatives")))} else {
return and_5_6};

}), base);
const n_7 = (((same_4 > 0)) ? (same_4) : (last_index(later_QMARK__3, base)));
const there_8 = (((n_7 > 0)) ? (squint_core.nth(base, n_7)) : (null));
const to_9 = ((squint_core.truth_(there_8)) ? ((() => {
const one_10 = (function (f) {
return squint_core.some((function (_PERCENT_1) {
if (squint_core.truth_(f(squint_core.get(_PERCENT_1, "id")))) {
return _PERCENT_1;
};

}), squint_core.get(there_8, "alternatives"));

});
const mine_11 = squint_core.get(there_8, "chosen");
const theirs_12 = first_choice_2(n_7);
const or_13_14 = one_10((function (_PERCENT_1) {
if ((_PERCENT_1 === theirs_12)) {
return !(_PERCENT_1 === mine_11)} else {
return false};

}));
if (squint_core.truth_(or_13_14)) {
return or_13_14} else {
const or_15_16 = one_10((function (_PERCENT_1) {
return !(_PERCENT_1 === mine_11);

}));
if (squint_core.truth_(or_15_16)) {
return or_15_16} else {
if ((same_4 > 0)) {
return one_10((function (_PERCENT_1) {
return (_PERCENT_1 === theirs_12);

}));
}};
};

})()) : (null));
if ((to_9 == null)) {
return [null, "no place after the first of its step has more than one alternative"]} else {
const now_17 = squint_core.get(system, "run")(squint_core.assoc(opts, "pins", (() => {
const G__4_18 = ({});
(G__4_18[n_7] = squint_core.get(to_9, "id"));
return G__4_18;

})()));
const moved_19 = squint_core.boolean$(squint_core.some((function (_PERCENT_1) {
return squint_core.not(same_QMARK_(squint_core.nth(now_17, _PERCENT_1), squint_core.nth(base, _PERCENT_1)));

}), squint_core.range(head_1(n_7), n_7)));
return [moved_19, `${"place "}${squint_core.get(squint_core.get(there_8, "place"), "label")??''}${" fixed: those before it "}${((moved_19) ? ("are judged again") : ("stay as they were"))??''}`];
};
}};

};
var promises = function (system, options) {
const opts_1 = ((squint_core.truth_(options)) ? (options) : (({})));
const base_2 = squint_core.get(system, "run")(opts_1);
const many_3 = squint_core.count(squint_core.filterv((function (_PERCENT_1) {
return (squint_core.get(_PERCENT_1, "remain") > 1);

}), base_2));
const promise_4 = (function (id, says, p__5) {
const vec___5_8 = p__5;
const kept_9 = squint_core.nth(vec___5_8, 0, null);
const why_10 = squint_core.nth(vec___5_8, 1, null);
return ({"id": id, "says": says, "kept": kept_9, "why": why_10});

});
return [promise_4("pin", "What the musician fixes stays, with a warning if a rule refuses it", keeps_pin(system, opts_1, base_2)), promise_4("possible", "Never one result alone: the alternatives, and how many are left", [squint_core.every_QMARK_((function (_PERCENT_1) {
return squint_core.number_QMARK_(squint_core.get(_PERCENT_1, "remain"));

}), base_2), `${many_3??''}${" of "}${squint_core.count(base_2)??''}${" places have more than one"}`]), promise_4("why", "Everything has its why, and can be switched off", says_why(system, opts_1, base_2)), promise_4("seed", "The same seed gives the same", [same_QMARK_(squint_core.get(system, "run")(opts_1), base_2), "run twice"]), promise_4("ghost", "A proposal is a ghost until it is kept", [null, "a study writes no history"]), promise_4("redo", "Fixing one place redoes the rest of its step", redoes(system, opts_1, base_2))];

};
var digest = function (entry, most) {
const map___1_3 = entry;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const alternatives_5 = squint_core.get(map___1_4, "alternatives");
const refused_6 = squint_core.get(map___1_4, "refused");
const chosen_7 = squint_core.get(map___1_4, "chosen");
const shown_8 = squint_core.vec(squint_core.take((((most == null)) ? (8) : (most)), alternatives_5));
const pick_9 = squint_core.some((function (_PERCENT_1) {
if ((squint_core.get(_PERCENT_1, "id") === chosen_7)) {
return _PERCENT_1;
};

}), alternatives_5);
const refusal_of_10 = (function (a) {
return squint_core.some((function (_PERCENT_1) {
if (squint_core.truth_(Boolean(squint_core.get(_PERCENT_1, "refused")))) {
return _PERCENT_1;
};

}), squint_core.get(a, "claims"));

});
const groups_11 = squint_core.vals(squint_core.group_by((function (_PERCENT_1) {
return `${squint_core.get(_PERCENT_1, "topos")??''}${"|"}${squint_core.get(refusal_of_10(_PERCENT_1), "rule")??''}`;

}), refused_6));
return squint_core.assoc(entry, "alternatives", ((squint_core.truth_(((squint_core.truth_(pick_9)) ? (squint_core.not(shown_8.includes(pick_9))) : (pick_9)))) ? (squint_core.conj(shown_8, pick_9)) : (shown_8)), "refused", squint_core.vec(squint_core.sort_by((function (_PERCENT_1) {
return (-(squint_core.get(_PERCENT_1, "n")));

}), squint_core.mapv((function (same) {
const a_12 = squint_core.first(same);
const c_13 = refusal_of_10(a_12);
return ({"id": squint_core.get(a_12, "id"), "topos": squint_core.get(a_12, "topos"), "rule": squint_core.get(c_13, "rule"), "n": squint_core.count(same), "label": squint_core.get(a_12, "label"), "why": squint_core.get(c_13, "why")});

}), groups_11))), "refusedN", squint_core.count(refused_6), "left", squint_core.frequencies(squint_core.filterv(Boolean, squint_core.mapv("topos", alternatives_5))));

};

export { promises, claimProblems, matching, ownKeys, whyNot, digest, problems, traceProblems, testWords }
