// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/given.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import * as w from '../../95-modulation/kairotic/ways.mjs';
import * as l from './line.mjs';
import * as h from './harmony.mjs';
import * as p from './pulse.mjs';
import * as m from './motive.mjs';
var stacked = (() => {
const G__11_1 = ({});
(G__11_1[0] = 0);
(G__11_1[3] = -3);
(G__11_1[4] = 4);
(G__11_1[6] = -6);
(G__11_1[7] = 1);
(G__11_1[8] = 8);
(G__11_1[9] = -9);
(G__11_1[10] = -2);
(G__11_1[11] = 5);
return G__11_1;

})();
var places = (() => {
const G__12_1 = ({});
(G__12_1[2] = [0, 3]);
(G__12_1[3] = [0, 1, 3]);
(G__12_1[4] = [0, 1, 2, 3]);
return G__12_1;

})();
var USED = 4;
var LINKS = 0.6;
var chord_of = function (id, root, ivs, key) {
const f_1 = l.named(root, key);
const tones_2 = squint_core.mapv((function (x) {
return (f_1 + squint_core.get(stacked, x));

}), ivs);
return ({"id": id, "tones": tones_2, "pcs": squint_core.mapv((function (x) {
return squint_core.mod((root + x), 12);

}), ivs), "letters": squint_core.into(({}), squint_core.map((function (t) {
return [h.letter(t), t];

}), tones_2)), "of": squint_core.get(key, "name")});

};
var ready = function (G, kinds, parts, own) {
const vs_1 = squint_core.get(G, "voices");
const places_of_2 = squint_core.get(places, squint_core.count(vs_1));
const T_3 = squint_core.count(squint_core.get(G, "chords"));
const home_4 = w.read_name(squint_core.get(G, "key"));
const by_5 = ({});
const key_at_6 = (function (q) {
const k_7 = squint_core.nth((() => {
const or_8_9 = squint_core.get(G, "keys");
if (squint_core.truth_(or_8_9)) {
return or_8_9} else {
return []};

})(), q, null);
if (squint_core.truth_(k_7)) {
const or_10_11 = by_5[k_7];
if (squint_core.truth_(or_10_11)) {
return or_10_11} else {
return (by_5[k_7] = w.read_name(k_7))};
} else {
return home_4};

});
const chords_12 = ({});
const ids_13 = squint_core.mapv((function (c, q) {
if ((c == null)) {
return "none"} else {
const key_14 = key_at_6(q);
const id_15 = `${squint_core.get(key_14, "name")??''}${"."}${squint_core.get(c, "root")??''}${squint_core.get(c, "kind")??''}`;
if ((chords_12[id_15] == null)) {
(chords_12[id_15] = chord_of(id_15, squint_core.get(c, "root"), squint_core.get(kinds, squint_core.get(c, "kind")), key_14))};
return id_15;
};

}), squint_core.get(G, "chords"), squint_core.range(T_3));
const at_beat_16 = (function (t) {
return squint_core.max(0, squint_core.min((T_3 - 1), Math.floor((t + 0.000001))));

});
const written_17 = (function (n, v) {
const q_18 = at_beat_16(squint_core.get(n, "at"));
const c_19 = chords_12[squint_core.nth(ids_13, q_18)];
const pc_20 = squint_core.mod(squint_core.get(n, "midi"), 12);
const i_21 = ((squint_core.truth_(c_19)) ? (squint_core.get(c_19, "pcs").indexOf(pc_20)) : (-1));
const f_22 = (((i_21 >= 0)) ? (squint_core.nth(squint_core.get(c_19, "tones"), i_21)) : (l.named(squint_core.get(n, "midi"), key_at_6(q_18))));
return ({"at": p.snap((l.BEAT * squint_core.get(n, "at"))), "len": p.snap((l.BEAT * squint_core.get(n, "len"))), "midi": squint_core.get(n, "midi"), "fifths": f_22, "chord": q_18, "tie": false, "kind": (((((v === 0)) && ((Math.abs((squint_core.get(n, "at") - Math.round(squint_core.get(n, "at")))) > 0.000001)))) ? ("inner") : (null))});

});
const lines_23 = squint_core.mapv((function (v) {
const i_24 = places_of_2.indexOf(v);
if ((i_24 < 0)) {
return []} else {
return squint_core.mapv((function (n) {
return written_17(n, v);

}), squint_core.nth(vs_1, i_24))};

}), [0, 1, 2, 3]);
const phrases_25 = squint_core.reduce((function (out, n) {
const had_26 = out.at(-1);
const x_27 = ((squint_core.truth_(had_26)) ? (had_26.at(-1)) : (null));
if (squint_core.truth_(((squint_core.truth_(x_27)) ? (((squint_core.get(n, "at") - (squint_core.get(x_27, "at") + squint_core.get(x_27, "len"))) < 0.000001)) : (x_27)))) {
had_26.push(n);
return out;
} else {
out.push([n]);
return out;
};

}), [], squint_core.nth(vs_1, 0));
const read_28 = squint_core.mapv((function (ns) {
return l.melody(squint_core.mapv((function (n) {
return ({"midi": squint_core.get(n, "midi"), "quarters": squint_core.get(n, "len")});

}), ns), home_4);

}), phrases_25);
const all_29 = m.said_most(read_28);
return p.onto(({"lines": lines_23, "ids": ids_13, "setting": ({"voices": true}), "piece": ({"T": T_3, "last": (T_3 - squint_core.min(T_3, squint_core.get(G, "still"))), "key": home_4, "keys": squint_core.mapv(key_at_6, squint_core.range(T_3)), "chords": squint_core.vec((() => {
const G__13_30 = Object.values(chords_12);
if (squint_core.truth_(squint_core.some((function (c) {
return (c == null);

}), squint_core.get(G, "chords")))) {
return squint_core.conj(G__13_30, ({"id": "none", "tones": [0], "pcs": [], "letters": ({})}))} else {
return G__13_30};

})()), "cantus": squint_core.vec(squint_core.mapcat(squint_core.identity, read_28)), "motives": all_29})}), ((squint_core.truth_(parts)) ? (parts) : (4)), own);

};
var stock = function (r) {
return squint_core.mapv((function (fs) {
return squint_core.filterv((function (f) {
return squint_core.not((() => {
const and_1_2 = squint_core.get(f, "late");
if (squint_core.truth_(and_1_2)) {
return (squint_core.get(m.note_at(squint_core.nth(squint_core.get(r, "lines"), squint_core.get(f, "voice")), (l.BEAT * squint_core.get(f, "beat"))), "at") === (l.BEAT * squint_core.get(f, "beat")))} else {
return and_1_2};

})());

}), fs);

}), m.stock(squint_core.get(r, "piece"), r, null, null, true));

};
var moved = function (r, how) {
const P_1 = squint_core.get(r, "piece");
const S_2 = m.held((() => {
const or_3_4 = squint_core.get(how, "stock");
if (squint_core.truth_(or_3_4)) {
return or_3_4} else {
return stock(r)};

})(), squint_core.get(how, "asks"));
const used_5 = (() => {
const or_6_7 = squint_core.get(how, "motives");
if (squint_core.truth_(or_6_7)) {
return or_6_7} else {
return squint_core.vec(squint_core.range(squint_core.min(USED, squint_core.count(squint_core.get(P_1, "motives")))))};

})();
const base_8 = ({"home": true, "patterns": squint_core.get(how, "patterns"), "motives": used_5, "graces": (() => {
const or_9_10 = squint_core.get(how, "graces");
if (squint_core.truth_(or_9_10)) {
return or_9_10} else {
return "bach"};

})(), "passing": (() => {
const or_11_12 = squint_core.get(how, "passing");
if (squint_core.truth_(or_11_12)) {
return or_11_12} else {
return "bach"};

})(), "manner": (() => {
const or_13_14 = squint_core.get(how, "manner");
if (squint_core.truth_(or_13_14)) {
return or_13_14} else {
return "varied"};

})(), "links": LINKS, "stock": S_2, "asks": squint_core.get(how, "asks")});
const counter_15 = ((squint_core.truth_(squint_core.get(how, "was"))) ? (squint_core.get(squint_core.get(how, "was"), "counter")) : (squint_core.get(squint_core.nth(m.counters(P_1, S_2, base_8, r), 0, null), "id")));
const world_16 = ((squint_core.truth_(squint_core.get(how, "was"))) ? (squint_core.get(squint_core.get(how, "was"), "world")) : (m.world(P_1, r, ({}), ({...base_8,["counter"]:counter_15}))));
const filling_17 = m.draw(world_16, h.random((() => {
const or_18_19 = squint_core.get(how, "seed");
if (squint_core.truth_(or_18_19)) {
return or_18_19} else {
return 1};

})()));
const out_20 = m.filled(r, filling_17);
const has_21 = (function (f, v) {
return squint_core.some((function (g) {
if (squint_core.truth_(((squint_core.truth_(g)) ? ((squint_core.get(g, "voice") === v)) : (g)))) {
return g;
};

}), [f, squint_core.get(f, "with")]);

});
return ({"lines": squint_core.get(out_20, "lines"), "filling": filling_17, "world": world_16, "counter": counter_15, "missed": squint_core.vec(squint_core.mapcat((function (p__14) {
const vec___22_25 = p__14;
const q_26 = squint_core.nth(vec___22_25, 0, null);
const a_27 = squint_core.nth(vec___22_25, 1, null);
return squint_core.keep((function (p__15) {
const vec___28_31 = p__15;
const v_32 = squint_core.nth(vec___28_31, 0, null);
const x_33 = squint_core.nth(vec___28_31, 1, null);
if ((x_33 === "holds")) {
return null} else {
const g_34 = has_21(squint_core.nth(filling_17, Number(q_26)), Number(v_32));
if (squint_core.truth_(((squint_core.truth_(g_34)) ? ((((x_33 === "moves")) || ((m.own_id(g_34) === x_33)))) : (g_34)))) {
return null} else {
return [Number(q_26), Number(v_32)];
};
};

}), Object.entries(a_27));

}), Object.entries((() => {
const or_35_36 = squint_core.get(how, "asks");
if (squint_core.truth_(or_35_36)) {
return or_35_36} else {
return ({})};

})())))});

};
var ways = function (world, q, v) {
const by_1 = ({});
for (let G__2 of squint_core.iterable(squint_core.nth(squint_core.get(world, "through"), q))) {
const f_3 = G__2;
for (let G__4 of squint_core.iterable([f_3, squint_core.get(f_3, "with")])) {
const g_5 = G__4;
if (squint_core.truth_(((squint_core.truth_(g_5)) ? ((squint_core.get(g_5, "voice") === v)) : (g_5)))) {
const id_6 = m.own_id(g_5);
const had_7 = (() => {
const or_8_9 = by_1[id_6];
if (squint_core.truth_(or_8_9)) {
return or_8_9} else {
return (by_1[id_6] = squint_core.assoc(g_5, "id", id_6, "share", 0))};

})();
(had_7["share"] = (squint_core.get(had_7, "share") + squint_core.get(f_3, "mass")))}
}
};
return squint_core.vec(squint_core.sort_by((function (g) {
return (-(squint_core.get(g, "share")));

}), Object.values(by_1)));

};

export { USED, LINKS, ready, stock, moved, ways }
