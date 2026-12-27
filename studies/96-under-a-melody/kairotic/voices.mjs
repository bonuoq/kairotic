// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/voices.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import * as w from '../../95-modulation/kairotic/ways.mjs';
import * as s from '../../95-modulation/kairotic/sound.mjs';
import * as t from '../../89-elaboration/kairotic/tonal.mjs';
var bass_trace = function (BH, chords, pins) {
return squint_core.filterv((function (e) {
return !(squint_core.get(squint_core.get(e, "place"), "id") === "cadence");

}), s.bass_trace(BH, squint_core.mapv("place", chords), pins));

};
var spans = function (chords, ss, BH, pins) {
const places_1 = squint_core.mapv("place", chords);
const sixes_2 = squint_core.set(squint_core.keep((function (p__14) {
const vec___3_6 = p__14;
const i_7 = squint_core.nth(vec___3_6, 0, null);
const c_8 = squint_core.nth(vec___3_6, 1, null);
if (squint_core.truth_(squint_core.get(squint_core.get(c_8, "place"), "six-four"))) {
return i_7;
};

}), squint_core.map_indexed(squint_core.vector, chords)));
return squint_core.mapv((function (x) {
const c_12 = squint_core.nth(chords, squint_core.get(x, "chord-number"));
const two_QMARK__13 = squint_core.contains_QMARK_(sixes_2, squint_core.get(x, "chord-number"));
const vec___9_14 = ((squint_core.truth_(squint_core.get(x, "six-four"))) ? ([squint_core.get(c_12, "slot"), 1]) : (((two_QMARK__13) ? ([(squint_core.get(c_12, "slot") + 1), (squint_core.get(c_12, "len") - 1)]) : ([squint_core.get(c_12, "slot"), squint_core.get(c_12, "len")]))));
const from_15 = squint_core.nth(vec___9_14, 0, null);
const len_16 = squint_core.nth(vec___9_14, 1, null);
return squint_core.assoc(x, "basses", ((!(squint_core.get(c_12, "bass") == null)) ? ([squint_core.get(c_12, "bass")]) : (squint_core.get(x, "basses"))), "spare", squint_core.get(c_12, "spare"), "resolves", (() => {
const or_17_18 = squint_core.get(c_12, "resolves");
if (squint_core.truth_(or_17_18)) {
return or_17_18} else {
return squint_core.get(x, "resolves")};

})(), "slot", from_15, "len", len_16, "top", squint_core.get(squint_core.nth(ss, from_15), "midi"), "leaves", squint_core.get(squint_core.nth(ss, ((from_15 + len_16) - 1)), "midi"));

}), s.sonorities(places_1, bass_trace(BH, chords, pins), sixes_2));

};
var split = function (xs, ss, pass) {
return squint_core.vec(squint_core.mapcat((function (x) {
const own_1 = (function (m) {
return !(squint_core.first(squint_core.filterv((function (_PERCENT_1) {
return (t.fifths_pc(_PERCENT_1) === squint_core.mod(m, 12));

}), squint_core.get(x, "tones"))) == null);

});
const cuts_2 = squint_core.filterv((function (k) {
const a_3 = squint_core.get(squint_core.nth(ss, (k - 1)), "midi");
const m_4 = squint_core.get(squint_core.nth(ss, k), "midi");
if (!(a_3 === m_4)) {
const and_5_6 = own_1(m_4);
if (squint_core.truth_(and_5_6)) {
return squint_core.not(squint_core.nth(pass, k))} else {
return and_5_6};
} else {
return false};

}), squint_core.range((squint_core.get(x, "slot") + 1), (squint_core.get(x, "slot") + squint_core.get(x, "len"))));
const starts_7 = squint_core.vec(squint_core.concat([squint_core.get(x, "slot")], cuts_2));
const n_8 = squint_core.count(starts_7);
return squint_core.mapv((function (k) {
const from_9 = squint_core.nth(starts_7, k);
const to_10 = ((((k + 1) < n_8)) ? (squint_core.nth(starts_7, (k + 1))) : ((squint_core.get(x, "slot") + squint_core.get(x, "len"))));
const y_11 = squint_core.assoc(x, "slot", from_9, "len", (to_10 - from_9), "top", squint_core.get(squint_core.nth(ss, from_9), "midi"), "leaves", squint_core.get(squint_core.nth(ss, (to_10 - 1)), "midi"), "within", (k > 0));
const y_12 = ((squint_core.truth_((((k > 0)) && (squint_core.get(x, "again"))))) ? (squint_core.assoc(y_11, "tones", squint_core.get(x, "again"), "again", null)) : (y_11));
if (((k + 1) < n_8)) {
return squint_core.assoc(y_12, "resolves", null)} else {
return y_12};

}), squint_core.range(n_8));

}), xs));

};
var left = function (x, v) {
const so_1 = squint_core.nth(v, 0);
if ((squint_core.get(x, "top") === squint_core.get(x, "leaves"))) {
return v} else {
return [[squint_core.get(x, "leaves"), squint_core.nth(so_1, 1), squint_core.nth(so_1, 2, null)]].concat(v.slice(1))};

};
var singable = function (BH, chords, ss, pass, with$, hear, limit) {
const n_1 = squint_core.count(chords);
const xs_of_2 = (function (f) {
return split(spans(squint_core.vec(squint_core.map_indexed(f, chords)), ss, BH, squint_core.into(({}), squint_core.map((function (i) {
return [`${(i + 1)}`, "root"];

}), squint_core.range(n_1)))), ss, pass);

});
const every_bass_3 = squint_core.mapv((function (i) {
return xs_of_2((function (_, c) {
return with$(c, squint_core.min(i, (squint_core.count(squint_core.get(c, "tones")) - 1)));

}));

}), squint_core.range(4));
const xs_4 = squint_core.nth(every_bass_3, 0);
const seen_5 = (new Map());
const once_6 = (function (k, f) {
if (squint_core.truth_(seen_5.has(k))) {
return seen_5.get(k)} else {
const r_7 = f();
seen_5.set(k, r_7);
return r_7;
};

});
const cost_8 = (function (x, a, b) {
if (squint_core.truth_(hear)) {
return hear(x, a, b)} else {
return 0};

});
const layer_9 = (function (at, i) {
return once_6(`v${at??''}${":"}${i??''}`, (function () {
const x_10 = squint_core.nth(squint_core.nth(every_bass_3, i), at);
return s.voicings(squint_core.assoc(x_10, "soprano", squint_core.get(x_10, "top")));

}));

});
const goes_11 = (function (at, i, j) {
const a_12 = squint_core.nth(squint_core.nth(every_bass_3, i), at);
const b_13 = squint_core.nth(squint_core.nth(every_bass_3, j), (at + 1));
const within_14 = squint_core.get(b_13, "within");
return Boolean(squint_core.some((function (v) {
const u_15 = left(a_12, v);
return squint_core.some((function (y) {
if (((squint_core.not(within_14)) || ((squint_core.nth(squint_core.nth(y, 3), 0) === squint_core.nth(squint_core.nth(u_15, 3), 0))))) {
if ((s.move_cost(u_15, y, null, squint_core.get(a_12, "resolves"), true) < Infinity)) {
return (cost_8(b_13, u_15, y) < limit)} else {
return false}} else {
return false};

}), layer_9((at + 1), j));

}), layer_9(at, i)));

});
const first_of_16 = (function (k) {
return xs_4.findIndex((function (x) {
return (squint_core.get(x, "chord-number") === k);

}));

});
const last_of_17 = (function (k) {
return xs_4.findLastIndex((function (x) {
return (squint_core.get(x, "chord-number") === k);

}));

});
return function (k, i, j) {
const and_18_19 = once_6(`in${k??''}${":"}${i??''}`, (function () {
return squint_core.every_QMARK_((function (at) {
return goes_11(at, i, i);

}), squint_core.range(first_of_16(k), last_of_17(k)));

}));
if (squint_core.truth_(and_18_19)) {
return once_6(`${k??''}${":"}${i??''}${":"}${j??''}`, (function () {
return goes_11(last_of_17(k), i, j);

}))} else {
return and_18_19};

};

};
var set_chorale = function (xs, hear) {
const layers_1 = squint_core.mapv((function (x) {
return s.voicings(squint_core.assoc(x, "soprano", squint_core.get(x, "top")));

}), xs);
if (squint_core.every_QMARK_((function (_PERCENT_1) {
return (squint_core.count(_PERCENT_1) > 0);

}), layers_1)) {
let k_2 = 1;
let costs_3 = squint_core.mapv((function (v) {
return (((squint_core.truth_(hear)) ? (hear(squint_core.nth(xs, 0), null, v)) : (0)) + squint_core.reduce(squint_core._PLUS_, 0, squint_core.map((function (i, m) {
return (0.5 * Math.abs((squint_core.nth(squint_core.nth(v, i), 0) - m)));

}), [1, 2, 3], [64, 57, 48])));

}), squint_core.nth(layers_1, 0));
let backs_4 = [];
while(true){
if ((k_2 < squint_core.count(xs))) {
const ls_5 = squint_core.mapv((function (_PERCENT_1) {
return left(squint_core.nth(xs, (k_2 - 1)), _PERCENT_1);

}), squint_core.nth(layers_1, (k_2 - 1)));
const before_6 = squint_core.nth(xs, (k_2 - 1));
const within_7 = squint_core.get(squint_core.nth(xs, k_2), "within");
const back_8 = [];
const now_9 = [];
for (let G__10 of squint_core.iterable(squint_core.nth(layers_1, k_2))) {
const y_11 = G__10;
let i_12 = 0;
let b_13 = Infinity;
let from_14 = -1;
while(true){
if ((i_12 < squint_core.count(ls_5))) {
if ((((squint_core.nth(costs_3, i_12) < b_13)) && (((squint_core.not(within_7)) || ((squint_core.nth(squint_core.nth(y_11, 3), 0) === squint_core.nth(squint_core.nth(squint_core.nth(ls_5, i_12), 3), 0))))))) {
const c_15 = (squint_core.nth(costs_3, i_12) + s.move_cost(squint_core.nth(ls_5, i_12), y_11, null, squint_core.get(before_6, "resolves"), true) + ((squint_core.truth_(hear)) ? (hear(squint_core.nth(xs, k_2), squint_core.nth(ls_5, i_12), y_11)) : (0)));
if ((c_15 < b_13)) {
let G__16 = (i_12 + 1);
let G__17 = c_15;
let G__18 = i_12;
i_12 = G__16;
b_13 = G__17;
from_14 = G__18;
continue;
} else {
let G__19 = (i_12 + 1);
let G__20 = b_13;
let G__21 = from_14;
i_12 = G__19;
b_13 = G__20;
from_14 = G__21;
continue;
}} else {
let G__22 = (i_12 + 1);
let G__23 = b_13;
let G__24 = from_14;
i_12 = G__22;
b_13 = G__23;
from_14 = G__24;
continue;
}} else {
now_9.push(b_13);
back_8.push(from_14)};break;
}

};
let G__25 = (k_2 + 1);
let G__26 = now_9;
let G__27 = squint_core.conj(backs_4, back_8);
k_2 = G__25;
costs_3 = G__26;
backs_4 = G__27;
continue;
} else {
const m_28 = squint_core.reduce(squint_core.min, Infinity, costs_3);
if ((m_28 < Infinity)) {
let k_29 = (squint_core.count(layers_1) - 1);
let i_30 = costs_3.indexOf(m_28);
let out_31 = [];
while(true){
out_31.unshift(squint_core.nth(squint_core.nth(layers_1, k_29), i_30));
if ((k_29 === 0)) {
return out_31} else {
let G__32 = (k_29 - 1);
let G__33 = squint_core.nth(squint_core.nth(backs_4, (k_29 - 1)), i_30);
let G__34 = out_31;
k_29 = G__32;
i_30 = G__33;
out_31 = G__34;
continue;
};
;break;
}
;
};
};
;break;
}
;
};

};
var turned = function (trace, pins) {
const free_1 = squint_core.filterv(squint_core.some_QMARK_, squint_core.mapv((function (e) {
const id_2 = squint_core.get(squint_core.get(e, "place"), "id");
const alts_3 = squint_core.get(e, "alternatives");
if ((((squint_core.count(alts_3) === 2)) && (squint_core.not(pins[id_2])))) {
const odds_4 = (function (o) {
return (squint_core.get(squint_core.nth(squint_core.get(alts_3.find((function (a) {
return ((squint_core.get(a, "id") === squint_core.get(e, "chosen")) === o);

})), "claims"), 0), "odds") + 1);

});
const other_5 = squint_core.get(alts_3.find((function (a) {
return !(squint_core.get(a, "id") === squint_core.get(e, "chosen"));

})), "id");
return ({"id": id_2, "to": other_5, "loss": Math.log2((odds_4(true) / odds_4(false)))});
};

}), trace));
const ones_6 = squint_core.mapv((function (a) {
return ({"loss": squint_core.get(a, "loss"), "turn": [a]});

}), free_1);
const twos_7 = squint_core.vec(squint_core.lazy((function* () {
for (let G__8 of squint_core.iterable(free_1)) {
const a_9 = G__8;
for (let G__10 of squint_core.iterable(free_1)) {
const b_11 = G__10;
if ((Number(squint_core.get(a_9, "id")) < Number(squint_core.get(b_11, "id")))) {
yield ({"loss": (squint_core.get(a_9, "loss") + squint_core.get(b_11, "loss")), "turn": [a_9, b_11]});}
}
}
return null;

})));
return squint_core.vec(squint_core.concat(squint_core.sort_by("loss", ones_6), squint_core.sort_by("loss", twos_7)));

};
var chorale = function (BH, chords, ss, pass, pins, hear) {
const pins_1 = ((squint_core.truth_(pins)) ? (pins) : (({})));
const make_2 = (function (p) {
const xs_3 = split(spans(chords, ss, BH, p), ss, pass);
return ({"spans": xs_3, "voices": set_chorale(xs_3, hear), "bass": p, "turned": []});

});
const first_try_4 = make_2(pins_1);
if (squint_core.truth_(squint_core.get(first_try_4, "voices"))) {
return first_try_4} else {
let os_5 = turned(bass_trace(BH, chords, pins_1), pins_1);
let i_6 = 0;
while(true){
if ((i_6 < squint_core.count(os_5))) {
const o_7 = squint_core.get(squint_core.nth(os_5, i_6), "turn");
const r_8 = make_2(squint_core.reduce((function (p, a) {
return squint_core.assoc(p, squint_core.get(a, "id"), squint_core.get(a, "to"));

}), pins_1, o_7));
if (squint_core.truth_(squint_core.get(r_8, "voices"))) {
return squint_core.assoc(r_8, "turned", squint_core.mapv("id", o_7))} else {
let G__9 = os_5;
let G__10 = (i_6 + 1);
os_5 = G__9;
i_6 = G__10;
continue;
};
} else {
return first_try_4};
;break;
}
};

};
var accompanied = function (BH, chords, ss, pins) {
const xs_1 = spans(chords, ss, BH, pins);
return ({"spans": xs_1, "voices": s.voices(xs_1, null), "bass": ((squint_core.truth_(pins)) ? (pins) : (({}))), "turned": []});

};

export { bass_trace, spans, singable, chorale, accompanied }
