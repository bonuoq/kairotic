// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/passing.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import * as b from './bass.mjs';
import * as h from './harmony.mjs';
import * as p from './pulse.mjs';
var counted = ({"half": ({"3rd down": 4, "4th down": 1.4, "4th up": 3.3, "other": 2.6}), "quarter": ({"3rd down": 3.4, "4th down": 1.9, "4th up": 3.1, "other": 4.4})});
var weights = ({"half": ({"3rd down": 1.65, "4th down": 2.4, "4th up": 8, "other": 2}), "quarter": ({"3rd down": 0.16, "4th down": 6, "4th up": 1.1, "other": 2})});
var amounts = ({"none": 1e-9, "free": null, "bach": 1, "more": 3});
var pc = function (m) {
return squint_core.mod(m, 12);

};
var bits = function (pcs) {
return squint_core.reduce((function (a, x) {
return (a | (1 << squint_core.mod(x, 12)));

}), 0, pcs);

};
var found = (() => {
const out_1 = ({});
for (let G__2 of squint_core.iterable(squint_core.range(12))) {
const root_3 = G__2;
for (let G__4 of squint_core.iterable([["", [0, 4, 7]], ["m", [0, 3, 7]], ["°", [0, 3, 6]]])) {
const vec___5_8 = G__4;
const kind_9 = squint_core.nth(vec___5_8, 0, null);
const tri_10 = squint_core.nth(vec___5_8, 1, null);
for (let G__11 of squint_core.iterable([null, 10, 11, 9])) {
const seventh_12 = G__11;
if (((!(seventh_12 === 9)) || ((kind_9 === "°")))) {
const k_13 = bits(squint_core.mapv((function (x) {
return (x + root_3);

}), ((squint_core.truth_(seventh_12)) ? (squint_core.conj(tri_10, seventh_12)) : (tri_10))));
if (squint_core.truth_(out_1[k_13])) {
} else {
(out_1[k_13] = ({"root": root_3, "kind": kind_9, "seventh": !(seventh_12 == null), "full": (seventh_12 === 9)}))}}
}
}
};
return out_1;

})();
var midi_at = function (line, at) {
const n_1 = squint_core.some((function (n) {
if ((((squint_core.get(n, "at") <= at)) && ((p.ends(n) > at)))) {
return n;
};

}), line);
if (squint_core.truth_(n_1)) {
return squint_core.get(n_1, "midi");
};

};
var which = function (d) {
const G__34_1 = squint_core.mod(d, 12);
switch (G__34_1) {case 5:
return "4th up";

break;
case 7:
return "4th down";

break;
case 8:
return "3rd down";

break;
case 9:
return "3rd down";

break;
default:
return "other"};

};
var ground = function (P, r, q) {
const chord_1 = squint_core.some((function (c) {
if ((squint_core.get(c, "id") === squint_core.nth(squint_core.get(r, "ids"), q))) {
return c;
};

}), squint_core.get(P, "chords"));
const n_2 = p.per(r);
if (squint_core.truth_(((squint_core.truth_(chord_1)) ? (squint_core.get(squint_core.get(r, "setting"), "voices")) : (chord_1)))) {
const tri_3 = squint_core.mapv((function (f) {
return pc((7 * (84 + f)));

}), squint_core.get(chord_1, "tones").slice(0, 3));
const root_4 = squint_core.nth(tri_3, 0);
return ({"n": n_2, "root": root_4, "tri": bits(tri_3), "own": bits(squint_core.concat(tri_3, [(root_4 + 10), (root_4 + 11)])), "voices": squint_core.mapv((function (v) {
return squint_core.mapv((function (i) {
return midi_at(squint_core.nth(squint_core.get(r, "lines"), v), p.part(r, (2 * q), i));

}), squint_core.range(n_2));

}), squint_core.range(4))});
};

};
var passes = function (g, f) {
const out_1 = [];
const sung_2 = (function (v, i) {
const x_3 = (((squint_core.get(f, "voice") === v)) ? (f) : (((squint_core.truth_((() => {
const and_4_5 = squint_core.get(f, "with");
if (squint_core.truth_(and_4_5)) {
return (squint_core.get(squint_core.get(f, "with"), "voice") === v)} else {
return and_4_5};

})())) ? (squint_core.get(f, "with")) : (null))));
if (squint_core.truth_(((squint_core.truth_(x_3)) ? (squint_core.get(x_3, "sounds")) : (x_3)))) {
return squint_core.get(squint_core.get(x_3, "sounds"), "midi")[i]} else {
return squint_core.get(g, "voices")[v][i]};

});
if (squint_core.truth_(g)) {
let i_6 = 1;
while(true){
if ((i_6 < squint_core.get(g, "n"))) {
const low_7 = sung_2(3, i_6);
const all_8 = (() => {
let v_9 = 0;
let a_10 = 0;
while(true){
if ((v_9 === 4)) {
return a_10} else {
const m_11 = sung_2(v_9, i_6);
let G__12 = (v_9 + 1);
let G__13 = (((m_11 == null)) ? (a_10) : ((a_10 | (1 << squint_core.mod(m_11, 12)))));
v_9 = G__12;
a_10 = G__13;
continue;
};
;break;
}

})();
const k_14 = found[all_8];
if (squint_core.truth_(((squint_core.truth_(k_14)) ? ((() => {
const and_17_18 = (() => {
const or_15_16 = squint_core.get(k_14, "full");
if (squint_core.truth_(or_15_16)) {
return or_15_16} else {
return !(squint_core.get(k_14, "root") === squint_core.get(g, "root"))};

})();
if (squint_core.truth_(and_17_18)) {
if (!((all_8 & squint_core.get(g, "tri")) === squint_core.get(g, "tri"))) {
return !((all_8 | squint_core.get(g, "own")) === squint_core.get(g, "own"))} else {
return false}} else {
return and_17_18};

})()) : (k_14)))) {
out_1.push(({"where": ((((2 * i_6) === squint_core.get(g, "n"))) ? ("half") : ("quarter")), "full": squint_core.get(k_14, "full"), "bass": ((!(low_7 == null)) ? (pc(low_7)) : (null)), "part": i_6, "which": ((squint_core.truth_(squint_core.get(k_14, "full"))) ? ("other") : (which((squint_core.get(k_14, "root") - squint_core.get(g, "root"))))), "root": squint_core.get(k_14, "root"), "kind": squint_core.get(k_14, "kind"), "seventh": squint_core.get(k_14, "seventh"), "pcs": all_8}))};
let G__19 = (i_6 + 1);
i_6 = G__19;
continue;
};break;
}
};
return out_1;

};
var main = function (ks) {
const or_1_2 = squint_core.some((function (k) {
if ((squint_core.get(k, "where") === "half")) {
return k;
};

}), ks);
if (squint_core.truth_(or_1_2)) {
return or_1_2} else {
return squint_core.nth(ks, 0, null)};

};
var weigher = function (P, r, q, amount, own) {
const much_1 = squint_core.get(amounts, ((squint_core.truth_(amount)) ? (amount) : ("free")));
const W_2 = ((squint_core.truth_(own)) ? (own) : (weights));
const g_3 = ((!(much_1 == null)) ? (ground(P, r, q)) : (null));
if (squint_core.truth_(g_3)) {
return function (f) {
const k_4 = main(passes(g_3, f));
if ((k_4 == null)) {
return 1} else {
if ((much_1 < 1)) {
return much_1} else {
return (much_1 * squint_core.get(squint_core.get(W_2, squint_core.get(k_4, "where")), squint_core.get(k_4, "which")))}};

};
};

};
var letters = ["C", "D", "E", "F", "G", "A", "B"];
var spelled = function (r, q, k, f) {
const from_1 = (2 * q);
const out_2 = ({});
for (let G__3 of squint_core.iterable(squint_core.concat(squint_core.get(f, "notes"), ((squint_core.truth_(squint_core.get(f, "with"))) ? (squint_core.get(squint_core.get(f, "with"), "notes")) : ([])), squint_core.filterv((function (n) {
if ((squint_core.get(n, "at") < (from_1 + 2))) {
return (p.ends(n) > from_1)} else {
return false};

}), squint_core.vec(squint_core.mapcat(squint_core.identity, squint_core.get(r, "lines"))))))) {
const n_4 = G__3;
if (squint_core.truth_(((squint_core.truth_(n_4)) ? (((!(squint_core.get(n_4, "midi") == null)) && (((!(squint_core.get(n_4, "fifths") == null)) && ((((out_2[pc(squint_core.get(n_4, "midi"))] == null)) && (((squint_core.get(k, "pcs") & (1 << pc(squint_core.get(n_4, "midi")))) > 0)))))))) : (n_4)))) {
(out_2[pc(squint_core.get(n_4, "midi"))] = squint_core.get(n_4, "fifths"))}
};
return out_2;

};
var named = function (P, r, q, k, f) {
const written_1 = spelled(r, q, k, f);
const key_2 = ((squint_core.truth_(squint_core.get(P, "keys"))) ? (squint_core.nth(squint_core.get(P, "keys"), q)) : (squint_core.get(P, "key")));
const mine_3 = squint_core.filterv((function (c) {
if ((squint_core.get(c, "of") == null)) {
return true} else {
return (squint_core.get(c, "of") === squint_core.get(key_2, "name"))};

}), squint_core.get(P, "chords"));
const root_4 = ((squint_core.truth_(squint_core.get(k, "full"))) ? (Number(squint_core.nth(squint_core.reduce((function (a, b) {
if ((squint_core.nth(b, 1) > squint_core.nth(a, 1))) {
return b} else {
return a};

}), Object.entries(written_1)), 0))) : (squint_core.get(k, "root")));
const c_5 = (() => {
const or_6_7 = squint_core.some((function (c) {
if ((bits(squint_core.get(c, "pcs")) === squint_core.get(k, "pcs"))) {
return c;
};

}), mine_3);
if (squint_core.truth_(or_6_7)) {
return or_6_7} else {
return squint_core.some((function (c) {
if ((((squint_core.count(squint_core.get(c, "pcs")) === 3)) && ((((pc(squint_core.nth(squint_core.get(c, "pcs"), 0)) === root_4)) && (((bits(squint_core.get(c, "pcs")) & squint_core.get(k, "pcs")) === bits(squint_core.get(c, "pcs")))))))) {
return c;
};

}), mine_3)};

})();
const third_8 = (((squint_core.get(k, "kind") === "")) ? (4) : (3));
const fifth_9 = (((squint_core.get(k, "kind") === "°")) ? (6) : (7));
const place_10 = (((squint_core.get(k, "bass") == null)) ? (0) : ((() => {
const d_11 = pc((squint_core.get(k, "bass") - root_4));
if ((d_11 === 0)) {
return 0} else {
if ((d_11 === third_8)) {
return 1} else {
if ((d_11 === fifth_9)) {
return 2} else {
return 3}}};

})()));
if (squint_core.truth_(c_5)) {
const vec___12_15 = h.label(squint_core.get(c_5, "id")).split("/");
const d_16 = squint_core.nth(vec___12_15, 0, null);
const of_17 = squint_core.nth(vec___12_15, 1, null);
return b.figured(`${d_16??''}${((squint_core.truth_((() => {
const and_18_19 = squint_core.get(k, "seventh");
if (squint_core.truth_(and_18_19)) {
return squint_core.not(d_16.endsWith("7"))} else {
return and_18_19};

})())) ? ("7") : (""))??''}${((squint_core.truth_(of_17)) ? (`${"/"}${of_17??''}`) : (""))??''}`, place_10);
} else {
const f_20 = written_1[root_4];
const n_21 = h.accidental(f_20);
return `${squint_core.nth(letters, h.letter(f_20))??''}${(((n_21 < 0)) ? ("♭") : ("♯")).repeat(Math.abs(n_21))??''}${squint_core.get(k, "kind")??''}${((squint_core.truth_(squint_core.get(k, "seventh"))) ? ("7") : (""))??''}`;
};

};
var told = function (P, r) {
return squint_core.vec(squint_core.keep((function (q) {
const temp__23171__auto___1 = main(passes(ground(P, r, q), ({"voice": 0})));
if (squint_core.truth_(temp__23171__auto___1)) {
const k_2 = temp__23171__auto___1;
return ({"beat": q, "part": squint_core.get(k_2, "part"), "at": (q + (squint_core.get(k_2, "part") / p.per(r))), "where": squint_core.get(k_2, "where"), "which": squint_core.get(k_2, "which"), "name": named(P, r, q, k_2, ({"notes": []}))});
};

}), squint_core.range(squint_core.get(P, "T"))));

};
var words = ({"4th up": "a 4th above", "3rd down": "a 3rd below", "4th down": "a 4th below", "other": "away from"});

export { weigher, weights, words, amounts, ground, main, counted, named, told, passes }
