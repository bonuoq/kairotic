// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/nuance.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import * as h from './harmony.mjs';
import * as l from './line.mjs';
import * as m from './motive.mjs';
import * as p from './pulse.mjs';
var forms = ({"suspension": ({"--x-": 0.46, "--xx": 0.16, "-xx-": 0.16, "-xxx": 0.22}), "seventh": ({"----": 0.12, "--x-": 0.23, "--xx": 0.11, "-xx-": 0.14, "-xxx": 0.4})});
var forms_in = function (r) {
if ((p.per(r) === 4)) {
return forms} else {
return squint_core.get(p.forms, p.per(r))};

};
var plain_form = function (r) {
const G__25_1 = p.per(r);
switch (G__25_1) {case 3:
return "-x-";

break;
case 6:
return "---x--";

break;
default:
return "--x-"};

};
var RATES = ({"root": 0.15, "third": 0.08, "fifth": 0.04, "seventh": 0.75});
var MOTIVES = 0.59;
var amounts = ({"none": 0, "bach": 1, "more": 2.5});
var LED = 4;
var room = [[0, 127], [53, 77], [46, 69], [36, 62]];
var voice_words = ["", "alto", "tenor", "bass"];
var pc = function (x) {
return squint_core.mod(x, 12);

};
var step_of = function (n) {
return l.step_of(squint_core.get(n, "midi"), squint_core.get(n, "fifths"));

};
var consonant_QMARK_ = function (a, b) {
return [0, 3, 4, 5, 7, 8, 9].includes(squint_core.mod((a - b), 12));

};
var perfect = function (a, b) {
const d_1 = squint_core.mod((a - b), 12);
if ((((d_1 === 0)) || ((d_1 === 7)))) {
return d_1} else {
return -1};

};
var written = function (line, from, to, ns) {
return squint_core.vec(squint_core.concat(squint_core.mapcat((function (n) {
if ((p.ends(n) <= from)) {
return [n]} else {
if ((squint_core.get(n, "at") < from)) {
return [squint_core.assoc(n, "len", p.snap((from - squint_core.get(n, "at"))))]} else {
return []}};

}), line), ns, squint_core.mapcat((function (n) {
if ((squint_core.get(n, "at") >= to)) {
return [n]} else {
if ((p.ends(n) > to)) {
const had_1 = ns.at(-1);
return [squint_core.assoc(n, "at", to, "len", p.snap((p.ends(n) - to)), "tie", (squint_core.get(had_1, "midi") === squint_core.get(n, "midi")))];
} else {
return []}};

}), line)));

};
var right_QMARK_ = function (r, lines, v, from, to, has_at) {
const line_1 = squint_core.nth(lines, v);
const others_2 = squint_core.filterv((function (w) {
return !(w === v);

}), squint_core.range(squint_core.min(4, squint_core.count(lines))));
const at_3 = (function (w, e) {
return m.note_at(squint_core.nth(lines, w), e);

});
return squint_core.every_QMARK_((function (k) {
const e_4 = p.part(r, from, k);
const b_5 = m.note_at(line_1, e_4);
const a_6 = m.note_at(line_1, p.part(r, from, (k - 1)));
if ((b_5 == null)) {
return true} else {
if ((squint_core.get(b_5, "midi") == null)) {
return true} else {
return squint_core.every_QMARK_((function (w) {
const o_7 = at_3(w, e_4);
const before_8 = at_3(w, p.part(r, from, (k - 1)));
if ((o_7 == null)) {
return true} else {
if ((squint_core.get(o_7, "midi") == null)) {
return true} else {
const and_9_10 = (((w < v)) ? ((squint_core.get(b_5, "midi") < squint_core.get(o_7, "midi"))) : ((squint_core.get(b_5, "midi") > squint_core.get(o_7, "midi"))));
if (squint_core.truth_(and_9_10)) {
const and_19_20 = ((!(squint_core.get(o_7, "at") === e_4)) || (((!(squint_core.get(b_5, "at") === e_4)) || ((() => {
const or_11_12 = squint_core.get(b_5, "tie");
if (squint_core.truth_(or_11_12)) {
return or_11_12} else {
const or_13_14 = squint_core.get(o_7, "tie");
if (squint_core.truth_(or_13_14)) {
return or_13_14} else {
const or_17_18 = (() => {
const and_15_16 = has_at(e_4, b_5);
if (squint_core.truth_(and_15_16)) {
return has_at(e_4, o_7)} else {
return and_15_16};

})();
if (squint_core.truth_(or_17_18)) {
return or_17_18} else {
return consonant_QMARK_(squint_core.get(b_5, "midi"), squint_core.get(o_7, "midi"))};
};
};

})()))));
if (squint_core.truth_(and_19_20)) {
if ((a_6 == null)) {
return true} else {
if ((before_8 == null)) {
return true} else {
if ((squint_core.get(a_6, "midi") == null)) {
return true} else {
if ((squint_core.get(before_8, "midi") == null)) {
return true} else {
if ((squint_core.get(a_6, "midi") === squint_core.get(b_5, "midi"))) {
return true} else {
if ((squint_core.get(before_8, "midi") === squint_core.get(o_7, "midi"))) {
return true} else {
if ((perfect(squint_core.get(a_6, "midi"), squint_core.get(before_8, "midi")) === -1)) {
return true} else {
return !(perfect(squint_core.get(a_6, "midi"), squint_core.get(before_8, "midi")) === perfect(squint_core.get(b_5, "midi"), squint_core.get(o_7, "midi")))}}}}}}}} else {
return and_19_20};
} else {
return and_9_10};
}};

}), others_2)}};

}), squint_core.range((Math.round(((to - from) / p.unit(r))) + 1)));

};
var easy_QMARK_ = function (a, b) {
const d_1 = Math.abs((step_of(a) - step_of(b)));
const semis_2 = Math.abs((squint_core.get(a, "midi") - squint_core.get(b, "midi")));
const G__26_3 = d_1;
switch (G__26_3) {case 0:
return (semis_2 === 0);

break;
case 1:
if ((semis_2 === 1)) {
return true} else {
return (semis_2 === 2)};

break;
default:
return !(((semis_2 === 6)) || ((((semis_2 === 10)) || ((((semis_2 === 11)) || ((semis_2 > 12)))))))};

};
var beats_of = function (r, form, held, own_step, seventh_QMARK_, end_step, has, from) {
const ls_1 = p.lens(form);
const k_2 = squint_core.count(ls_1);
const out_3 = [];
const has_QMARK__4 = (function (s) {
const or_5_6 = has(s);
if (squint_core.truth_(or_5_6)) {
return or_5_6} else {
if (squint_core.truth_(seventh_QMARK_)) {
return (squint_core.mod((s - held), 7) === 0)} else {
return seventh_QMARK_}};

});
const go_7 = (function (steps) {
const here_8 = steps.at(-1);
const n_9 = squint_core.count(steps);
if ((n_9 === k_2)) {
if (squint_core.truth_(((!(((here_8 === end_step)) && ((k_2 > 2)))) && ((() => {
const or_10_11 = has_QMARK__4(here_8);
if (squint_core.truth_(or_10_11)) {
return or_10_11} else {
return (Math.abs((end_step - here_8)) === 1)};

})())))) {
return out_3.push(steps);
}} else {
for (let G__12 of squint_core.iterable((((((n_9 === 1)) && (squint_core.not(seventh_QMARK_)))) ? ([(own_step - held)]) : ([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5])))) {
const d_13 = G__12;
const s_14 = (here_8 + d_13);
const step_QMARK__15 = (Math.abs(d_13) === 1);
if (squint_core.truth_((() => {
const and_18_19 = ((step_QMARK__15) ? (step_QMARK__15) : ((() => {
const or_16_17 = has_QMARK__4(here_8);
if (squint_core.truth_(or_16_17)) {
return or_16_17} else {
if ((n_9 === 1)) {
return seventh_QMARK_} else {
return false}};

})()));
if (squint_core.truth_(and_18_19)) {
const or_20_21 = has_QMARK__4(s_14);
if (squint_core.truth_(or_20_21)) {
return or_20_21} else {
if (step_QMARK__15) {
const and_22_23 = has_QMARK__4(here_8);
if (squint_core.truth_(and_22_23)) {
return (squint_core.nth(ls_1, n_9) < 2)} else {
return and_22_23};
} else {
return step_QMARK__15}};
} else {
return and_18_19};

})())) {
go_7(squint_core.conj(steps, s_14))}
}
return null};

});
go_7([held]);
return squint_core.mapv((function (steps) {
const at_24 = squint_core.volatile_BANG_(0);
return squint_core.vec(squint_core.map_indexed((function (i, s) {
const a_25 = squint_core.deref(at_24);
const n_26 = squint_core.nth(ls_1, i);
squint_core.vreset_BANG_(at_24, (squint_core.deref(at_24) + n_26));
return ({"at": p.part(r, from, a_25), "len": p.snap((n_26 * p.unit(r))), "step": s});

}), steps));

}), out_3);

};
var giving_way = function (r, by, v, q, step, end, key) {
const lines_1 = squint_core.get(r, "lines");
const line_2 = squint_core.nth(lines_1, v);
const from_3 = (l.BEAT * q);
const to_4 = (from_3 + l.BEAT);
const x_5 = m.note_at(line_2, from_3);
const next_6 = m.note_at(line_2, to_4);
const chord_7 = squint_core.get(by, squint_core.nth(squint_core.get(r, "ids"), q, null));
const f_8 = ((squint_core.truth_(chord_7)) ? (squint_core.get(chord_7, "letters")[squint_core.mod(step, 7)]) : (null));
if (squint_core.truth_((((x_5 == null)) || ((((squint_core.get(x_5, "midi") == null)) || ((() => {
const or_9_10 = squint_core.get(x_5, "kind");
if (squint_core.truth_(or_9_10)) {
return or_9_10} else {
return (p.ends(x_5) < to_4)};

})())))))) {
return null} else {
if ((step_of(x_5) === step)) {
return lines_1} else {
if ((((f_8 == null)) || ((q >= end)))) {
return null} else {
const pcs_11 = squint_core.mapv((function (t) {
return pc((7 * (84 + t)));

}), squint_core.get(chord_7, "tones"));
const had_12 = pc(squint_core.get(x_5, "midi"));
const y_13 = ({"midi": l.midi_of(step, f_8), "fifths": f_8});
const new$_14 = pc(y_13["midi"]);
const third_15 = squint_core.nth(pcs_11, 1);
const leading_16 = pc(((7 * (84 + squint_core.get(key, "tonic"))) + 11));
const others_17 = squint_core.vec(squint_core.keep((function (w) {
if ((w === v)) {
return null} else {
const n_18 = m.note_at(squint_core.nth(lines_1, w), from_3);
if (squint_core.truth_(((squint_core.truth_(n_18)) ? (!(squint_core.get(n_18, "midi") == null)) : (n_18)))) {
return pc(squint_core.get(n_18, "midi"));
};
};

}), squint_core.range(4)));
if (squint_core.truth_((() => {
const and_19_20 = (((new$_14 === third_15)) || (others_17.includes(third_15)));
if (squint_core.truth_(and_19_20)) {
if (squint_core.not((((new$_14 === leading_16)) && (others_17.includes(new$_14))))) {
if ((((squint_core.count(pcs_11) < 4)) || (((!(had_12 === squint_core.nth(pcs_11, 3))) && (!(new$_14 === squint_core.nth(pcs_11, 3))))))) {
const and_21_22 = ((!(had_12 === squint_core.nth(pcs_11, 0))) || (others_17.includes(had_12)));
if (squint_core.truth_(and_21_22)) {
if ((next_6 == null)) {
return true} else {
if ((squint_core.get(next_6, "midi") == null)) {
return true} else {
return easy_QMARK_(y_13, next_6)}}} else {
return and_21_22};
} else {
return false}} else {
return false}} else {
return and_19_20};

})())) {
return squint_core.vec(squint_core.map_indexed((function (i, ln) {
if ((i === v)) {
return written(ln, from_3, to_4, [squint_core.assoc(x_5, "at", from_3, "len", l.BEAT, "midi", y_13["midi"], "fifths", f_8, "tie", false)])} else {
return ln};

}), lines_1));
};
}}};

};
var interval = function (step, low) {
const n_1 = (squint_core.mod((step - low), 7) + 1);
if ((n_1 === 1)) {
return 8} else {
if ((n_1 === 2)) {
return 9} else {
return n_1}};

};
var leads_QMARK_ = function (r, q, v) {
const x_1 = squint_core.nth((() => {
const or_2_3 = squint_core.get(r, "lead");
if (squint_core.truth_(or_2_3)) {
return or_2_3} else {
return []};

})(), q, null);
if (squint_core.truth_(x_1)) {
return (squint_core.get(x_1, "voice") === v)} else {
return x_1};

};
var leads_on_QMARK_ = function (P, r, lines, q) {
if ((squint_core.get(r, "lead") == null)) {
return true} else {
return squint_core.every_QMARK_((function (b) {
if ((squint_core.nth(squint_core.get(r, "lead"), b, null) == null)) {
return true} else {
const f_1 = m.leader(P, squint_core.assoc(r, "lines", lines), b);
if (squint_core.truth_(f_1)) {
return squint_core.empty_QMARK_(squint_core.get(f_1, "hits"))} else {
return f_1};
};

}), [(q - 1), q, (q + 1)])};

};
var options = function (P, r, q) {
const map___1_3 = r;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const ids_5 = squint_core.get(map___1_4, "ids");
const lines_6 = squint_core.get(map___1_4, "lines");
const all_forms_7 = forms_in(r);
const plain_8 = plain_form(r);
const half_9 = (((p.per(r) === 3)) ? ((4 / 3)) : (1));
const end_10 = (squint_core.get(P, "T") - squint_core.get(P, "last"));
const from_11 = (l.BEAT * q);
const back_12 = (from_11 - l.BEAT);
const to_13 = (from_11 + l.BEAT);
const out_14 = [];
const by_15 = squint_core.into(({}), squint_core.map((function (c) {
return [squint_core.get(c, "id"), c];

}), squint_core.get(P, "chords")));
const Ms_16 = m.motives(P);
const key_17 = ((squint_core.truth_(squint_core.get(P, "keys"))) ? (squint_core.nth(squint_core.get(P, "keys"), q)) : (squint_core.get(P, "key")));
if (squint_core.truth_((() => {
const and_18_19 = squint_core.get(squint_core.get(r, "setting"), "voices");
if (squint_core.truth_(and_18_19)) {
if ((q > 0)) {
if ((q <= end_10)) {
if ((q < squint_core.get(P, "T"))) {
return !(squint_core.nth(ids_5, q) === squint_core.nth(ids_5, (q - 1)))} else {
return false}} else {
return false}} else {
return false}} else {
return and_18_19};

})())) {
const chord_20 = squint_core.get(by_15, squint_core.nth(ids_5, q));
const was_21 = squint_core.get(by_15, squint_core.nth(ids_5, (q - 1)));
const has_22 = (function (s) {
return !(squint_core.get(chord_20, "letters")[squint_core.mod(s, 7)] == null);

});
const root_23 = h.letter(squint_core.nth(squint_core.get(chord_20, "tones"), 0));
const third_24 = pc((7 * (84 + squint_core.nth(squint_core.get(chord_20, "tones"), 1))));
const root_pc_25 = pc((7 * (84 + squint_core.nth(squint_core.get(chord_20, "tones"), 0))));
const low_26 = m.note_at(squint_core.nth(lines_6, 3), from_11);
const pcs_at_27 = (function (e, v) {
return squint_core.vec(squint_core.keep((function (w) {
if ((w === v)) {
return null} else {
const n_28 = m.note_at(squint_core.nth(lines_6, w), e);
if (squint_core.truth_(((squint_core.truth_(n_28)) ? (!(squint_core.get(n_28, "midi") == null)) : (n_28)))) {
return pc(squint_core.get(n_28, "midi"));
};
};

}), squint_core.range(4)));

});
const has_at_29 = (function (e, n) {
const c_30 = (((e < from_11)) ? (was_21) : ((((e < to_13)) ? (chord_20) : (squint_core.get(by_15, squint_core.nth(ids_5, squint_core.min((squint_core.get(P, "T") - 1), Math.floor((e / l.BEAT)))))))));
return squint_core.get(c_30, "pcs").includes(pc(squint_core.get(n, "midi")));

});
for (let G__31 of squint_core.iterable(squint_core.filterv((function (v) {
return squint_core.not((() => {
const or_32_33 = leads_QMARK_(r, q, v);
if (squint_core.truth_(or_32_33)) {
return or_32_33} else {
return leads_QMARK_(r, (q - 1), v)};

})());

}), [1, 2]))) {
const v_34 = G__31;
const line_35 = squint_core.nth(lines_6, v_34);
const x0_36 = m.note_at(line_35, from_11);
const y0_37 = m.note_at(line_35, to_13);
const w_38 = m.note_at(line_35, p.part(r, from_11, -1));
if (squint_core.truth_(((squint_core.truth_(x0_36)) ? (((squint_core.truth_(w_38)) ? (((squint_core.truth_(low_26)) ? (((!(squint_core.get(x0_36, "midi") == null)) && (((!(squint_core.get(w_38, "midi") == null)) && (((squint_core.not(squint_core.get(x0_36, "kind"))) && ((((p.ends(x0_36) >= to_13)) && ((((Math.max(back_12, squint_core.get(w_38, "at")) === ((squint_core.truth_(squint_core.get(w_38, "kind"))) ? (squint_core.get(w_38, "at")) : (back_12)))) && (((from_11 - squint_core.get(w_38, "at")) >= (1.99 - half_9))))))))))))) : (low_26))) : (w_38))) : (x0_36)))) {
for (let G__39 of squint_core.iterable(Object.entries(squint_core.get(was_21, "letters")))) {
const vec___40_43 = G__39;
const l_44 = squint_core.nth(vec___40_43, 0, null);
const f_45 = squint_core.nth(vec___40_43, 1, null);
for (let G__46 of squint_core.iterable([-1, 0, 1])) {
const oct_47 = G__46;
const step_48 = (Number(l_44) + (7 * (oct_47 + Math.floor((step_of(w_38) / 7)))));
const held_49 = ({"midi": l.midi_of(step_48, f_45), "fifths": f_45});
const foreign_50 = squint_core.not(squint_core.get(chord_20, "pcs").includes(pc(held_49["midi"])));
const seventh_QMARK__51 = (squint_core.mod((step_48 - root_23), 7) === 6);
const down_52 = (step_48 - 1);
const kept_53 = (held_49["midi"] === squint_core.get(w_38, "midi"));
const led_54 = ((squint_core.truth_(((foreign_50) ? (squint_core.not(((seventh_QMARK__51) ? (leads_QMARK_(r, (q + 1), v_34)) : (seventh_QMARK__51)))) : (foreign_50)))) ? (giving_way(r, by_15, v_34, ((seventh_QMARK__51) ? ((q + 1)) : (q)), down_52, end_10, key_17)) : (null));
const line2_55 = ((squint_core.truth_(led_54)) ? (squint_core.nth(led_54, v_34)) : (null));
const x_56 = ((squint_core.truth_(led_54)) ? (m.note_at(line2_55, from_11)) : (null));
const y_57 = ((squint_core.truth_(led_54)) ? (m.note_at(line2_55, to_13)) : (null));
const own_58 = ((squint_core.truth_(led_54)) ? (step_of(x_56)) : (null));
const other_59 = ((squint_core.truth_(led_54)) ? (!(step_of(((seventh_QMARK__51) ? (y0_37) : (x0_36))) === down_52)) : (null));
if (squint_core.truth_(((foreign_50) ? (((squint_core.truth_(led_54)) ? ((() => {
const and_60_61 = ((kept_53) ? (kept_53) : ((((squint_core.get(w_38, "kind") == null)) && (easy_QMARK_(w_38, held_49)))));
if (squint_core.truth_(and_60_61)) {
if ((held_49["midi"] >= squint_core.nth(squint_core.nth(room, v_34), 0))) {
if ((held_49["midi"] <= squint_core.nth(squint_core.nth(room, v_34), 1))) {
if (seventh_QMARK__51) {
const there_62 = pcs_at_27(from_11, v_34);
if ((q < end_10)) {
if (squint_core.truth_(y_57)) {
if (!(squint_core.get(y_57, "midi") == null)) {
if ((step_of(y_57) === down_52)) {
const and_63_64 = easy_QMARK_(held_49, y_57);
if (squint_core.truth_(and_63_64)) {
const and_65_66 = there_62.includes(third_24);
if (squint_core.truth_(and_65_66)) {
return there_62.includes(root_pc_25)} else {
return and_65_66};
} else {
return and_63_64};
} else {
return false}} else {
return false}} else {
return y_57}} else {
return false};
} else {
if ((own_58 === down_52)) {
const and_67_68 = easy_QMARK_(held_49, x_56);
if (squint_core.truth_(and_67_68)) {
return squint_core.not(squint_core.vec(squint_core.map((function (w) {
const n_69 = (((w === v_34)) ? (null) : (m.note_at(squint_core.nth(lines_6, w), from_11)));
if (squint_core.truth_(n_69)) {
return pc(squint_core.get(n_69, "midi"))} else {
return -1};

}), [0, 1, 2])).slice(0).includes(pc(squint_core.get(x_56, "midi"))))} else {
return and_67_68};
} else {
return false}}} else {
return false}} else {
return false}} else {
return and_60_61};

})()) : (led_54))) : (foreign_50)))) {
const kind_70 = ((seventh_QMARK__51) ? ("seventh") : ("suspension"));
const share_71 = squint_core.get(all_forms_7, kind_70);
for (let G__72 of squint_core.iterable(Object.keys(share_71))) {
const form_73 = G__72;
if ((((q < end_10)) || ((form_73 === plain_8)))) {
for (let G__74 of squint_core.iterable(beats_of(r, form_73, step_48, own_58, seventh_QMARK__51, ((squint_core.truth_(y_57)) ? (step_of(y_57)) : (own_58)), has_22, from_11))) {
const ss_75 = G__74;
const ns_76 = l.sung(ss_75, ids_5, squint_core.get(P, "chords"), key_17);
const ns_77 = squint_core.mapv((function (n, i) {
if ((i === 0)) {
return squint_core.assoc(n, "midi", held_49["midi"], "fifths", held_49["fifths"])} else {
return n};

}), ns_76, squint_core.range(squint_core.count(ns_76)));
const all_78 = ((squint_core.truth_(((squint_core.truth_(y_57)) ? (!(squint_core.get(y_57, "midi") == null)) : (y_57)))) ? (squint_core.conj(ns_77, y_57)) : (ns_77));
const moves_79 = squint_core.mapv((function (i) {
return (step_of(squint_core.nth(all_78, (i + 1))) - step_of(squint_core.nth(all_78, i)));

}), squint_core.range((squint_core.count(all_78) - 1)));
const of_80 = `${"motive nuance beat-"}`;
const before_81 = ((squint_core.truth_(((kept_53) ? (kept_53) : (squint_core.get(w_38, "kind"))))) ? ([squint_core.assoc(w_38, "at", Math.max(back_12, squint_core.get(w_38, "at")), "len", p.snap((from_11 - Math.max(back_12, squint_core.get(w_38, "at")))), "tie", (((squint_core.get(w_38, "at") < back_12)) ? (true) : (squint_core.get(w_38, "tie"))))]) : ([squint_core.assoc(w_38, "at", back_12, "len", p.snap(half_9), "kind", `${of_80}${q??''}`, "tie", (squint_core.get(w_38, "at") < back_12)), squint_core.assoc(w_38, "at", p.snap((back_12 + half_9)), "len", p.snap((l.BEAT - half_9)), "midi", held_49["midi"], "fifths", held_49["fifths"], "kind", `${of_80}${q??''}`, "tie", false)]));
const notes_82 = squint_core.vec(squint_core.concat(before_81, squint_core.map_indexed((function (i, n) {
return ({"at": squint_core.get(n, "at"), "len": squint_core.get(n, "len"), "midi": squint_core.get(n, "midi"), "fifths": squint_core.get(n, "fifths"), "chord": squint_core.get(x_56, "chord"), "tie": (i === 0), "kind": `${of_80}${q??''}`});

}), ns_77)));
const lines2_83 = squint_core.vec(squint_core.map_indexed((function (i, ln) {
if ((i === v_34)) {
return written(ln, squint_core.get(squint_core.nth(before_81, 0), "at"), to_13, notes_82)} else {
return ln};

}), led_54));
if (squint_core.truth_(((squint_core.every_QMARK_((function (i) {
return easy_QMARK_(squint_core.nth(all_78, i), squint_core.nth(all_78, (i + 1)));

}), squint_core.range((squint_core.count(all_78) - 1)))) && (((squint_core.every_QMARK_((function (n) {
if ((squint_core.get(n, "midi") >= squint_core.nth(squint_core.nth(room, v_34), 0))) {
return (squint_core.get(n, "midi") <= squint_core.nth(squint_core.nth(room, v_34), 1))} else {
return false};

}), ns_77)) && ((() => {
const and_84_85 = right_QMARK_(r, lines2_83, v_34, back_12, ((squint_core.truth_(((seventh_QMARK__51) ? (other_59) : (seventh_QMARK__51)))) ? ((to_13 + l.BEAT)) : (to_13)), has_at_29);
if (squint_core.truth_(and_84_85)) {
return leads_on_QMARK_(P, r, lines2_83, q)} else {
return and_84_85};

})())))))) {
out_14.push(({"beat": q, "kept": kept_53, "own": ({"midi": squint_core.get(x_56, "midi"), "fifths": squint_core.get(x_56, "fifths")}), "moves": moves_79, "other": ((squint_core.truth_(other_59)) ? ((() => {
const n_86 = ((seventh_QMARK__51) ? (y0_37) : (x0_36));
return ({"midi": squint_core.get(n_86, "midi"), "fifths": squint_core.get(n_86, "fifths")});

})()) : (null)), "name": ((seventh_QMARK__51) ? ("7") : (`${interval(step_48, step_of(low_26))??''}${"–"}${(() => {
const n_87 = interval(down_52, step_of(low_26));
return n_87;

})()??''}`)), "lines": lines2_83, "held": held_49, "voice": v_34, "motive": Boolean((((squint_core.count(moves_79) === m.MOVES)) && (squint_core.some((function (M) {
return ["same", "turned"].includes(m.kind_of(M, moves_79, true));

}), Ms_16)))), "id": `${v_34??''}${" "}${kind_70??''}${" "}${((kept_53) ? ("") : ("to "))??''}${((squint_core.truth_(other_59)) ? ("other ") : (""))??''}${form_73??''}${" "}${moves_79.join(" ")??''}`, "kind": kind_70, "notes": squint_core.vec(ns_77), "form": form_73, "to": ((seventh_QMARK__51) ? ("seventh") : (squint_core.nth(["root", "third", "fifth", "seventh"], squint_core.vec(squint_core.map((function (t) {
return h.letter(t);

}), squint_core.get(chord_20, "tones"))).indexOf(squint_core.mod(down_52, 7)))))}))}
}}
}}
}
}}
}};
return out_14;

};
var weighed = function (os, rates, forms) {
const place_1 = (function (o) {
return `${squint_core.get(o, "voice")??''}${squint_core.get(o, "kind")??''}${squint_core.get(squint_core.get(o, "held"), "midi")??''}`;

});
const smooth_2 = (function (o) {
return Math.pow(2, (-(squint_core.reduce(squint_core._PLUS_, 0, squint_core.map((function (d) {
return squint_core.max(0, (Math.abs(d) - 1));

}), squint_core.get(o, "moves"))))));

});
const out_3 = [];
for (let G__4 of squint_core.iterable(squint_core.vec((new Set(squint_core.mapv(place_1, os)))))) {
const p_5 = G__4;
const mine_6 = squint_core.filterv((function (o) {
return (place_1(o) === p_5);

}), os);
const there_7 = squint_core.vec((new Set(squint_core.mapv("form", mine_6))));
const share_8 = squint_core.get(forms, squint_core.get(squint_core.nth(mine_6, 0), "kind"));
const all_9 = squint_core.reduce(squint_core._PLUS_, 0, squint_core.map((function (f) {
return squint_core.get(share_8, f);

}), there_7));
for (let G__10 of squint_core.iterable(there_7)) {
const f_11 = G__10;
const fs_12 = squint_core.filterv((function (o) {
return (squint_core.get(o, "form") === f_11);

}), mine_6);
const sum_13 = (function (a, b) {
return squint_core.reduce(squint_core._PLUS_, 0, squint_core.map((function (o) {
if ((squint_core.get(o, "motive") === a)) {
return smooth_2(o)} else {
return 0};

}), fs_12));

});
const a_14 = sum_13(true);
const b_15 = sum_13(false);
for (let G__16 of squint_core.iterable(fs_12)) {
const o_17 = G__16;
out_3.push(squint_core.assoc(o_17, "weight", ((() => {
const or_18_19 = squint_core.get(rates, squint_core.get(o_17, "to"));
if (squint_core.truth_(or_18_19)) {
return or_18_19} else {
return 0};

})() * (squint_core.get(share_8, f_11) / all_9) * ((squint_core.truth_(squint_core.get(o_17, "motive"))) ? (((((b_15 > 0)) ? (MOTIVES) : (1)) * (smooth_2(o_17) / a_14))) : (((((a_14 > 0)) ? ((1 - MOTIVES)) : (1)) * (smooth_2(o_17) / b_15)))))))
}
}
};
const sum_20 = squint_core.reduce(squint_core._PLUS_, 0, squint_core.map("weight", out_3));
const most_21 = 0.95;
if ((sum_20 > most_21)) {
return squint_core.mapv((function (o) {
return squint_core.assoc(o, "weight", ((most_21 * squint_core.get(o, "weight")) / sum_20));

}), out_3)} else {
return out_3};

};
var marked = function (r, o) {
return squint_core.assoc(r, "chords", (() => {
const k_1 = squint_core.get(r, "chords").findLastIndex((function (c) {
return (squint_core.get(c, "slot") <= squint_core.get(o, "beat"));

}));
return squint_core.vec(squint_core.map_indexed((function (i, c) {
if ((i === k_1)) {
return squint_core.assoc(c, "plain", (() => {
const or_2_3 = squint_core.get(c, "plain");
if (squint_core.truth_(or_2_3)) {
return or_2_3} else {
return squint_core.get(c, "label")};

})(), "label", `${(() => {
const or_4_5 = squint_core.get(c, "plain");
if (squint_core.truth_(or_4_5)) {
return or_4_5} else {
return squint_core.get(c, "label")};

})()??''}${" "}${(((squint_core.get(o, "kind") === "seventh")) ? ("+7") : (squint_core.get(o, "name")))??''}`)} else {
return c};

}), squint_core.get(r, "chords")));

})());

};
var nuanced = function (P, r, how) {
const map___1_3 = how;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const amount_5 = squint_core.get(map___1_4, "amount");
const pins_6 = squint_core.get(map___1_4, "pins");
const seed_7 = squint_core.get(map___1_4, "seed");
const rates_8 = (() => {
const or_9_10 = squint_core.get(how, "rates");
if (squint_core.truth_(or_9_10)) {
return or_9_10} else {
return RATES};

})();
const much_11 = (squint_core.get(amounts, ((squint_core.truth_(amount_5)) ? (amount_5) : ("bach"))) * ((squint_core.truth_(squint_core.get(r, "lead"))) ? (LED) : (1)));
const pins_12 = ((squint_core.truth_(pins_6)) ? (pins_6) : (({})));
let q_13 = 0;
let r_14 = squint_core.assoc(r, "plain-lines", squint_core.get(r, "lines"));
let had_15 = [];
let could_16 = [];
while(true){
if ((q_13 === squint_core.get(P, "T"))) {
return squint_core.assoc(r_14, "nuances", had_15, "could", could_16)} else {
const os_17 = weighed(options(P, r_14, q_13), rates_8, forms_in(r_14));
const pin_18 = pins_12[q_13];
const kept_19 = ((squint_core.truth_(pin_18)) ? (squint_core.some((function (o) {
if ((squint_core.get(o, "id") === pin_18)) {
return o;
};

}), os_17)) : (null));
const x_20 = (h.random(((7919 * ((squint_core.truth_(seed_7)) ? (seed_7) : (1))) + (613 * (q_13 + 1))))() / squint_core.max(much_11, 1e-9));
const drawn_21 = ((squint_core.truth_(((squint_core.truth_(kept_19)) ? (kept_19) : ((((pin_18 === "none")) || ((much_11 === 0))))))) ? (null) : ((() => {
let i_22 = 0;
let s_23 = 0;
while(true){
if ((i_22 < squint_core.count(os_17))) {
const s_24 = (s_23 + squint_core.get(squint_core.nth(os_17, i_22), "weight"));
if ((x_20 < s_24)) {
return squint_core.nth(os_17, i_22)} else {
let G__25 = (i_22 + 1);
let G__26 = s_24;
i_22 = G__25;
s_23 = G__26;
continue;
};
};
;break;
}

})()));
const o_27 = ((squint_core.truth_(kept_19)) ? (kept_19) : (drawn_21));
const lean_28 = squint_core.mapv((function (o) {
return squint_core.dissoc(o, "lines");

}), os_17);
let G__29 = (q_13 + 1);
let G__30 = ((squint_core.truth_(o_27)) ? (marked(squint_core.assoc(r_14, "lines", squint_core.get(o_27, "lines")), o_27)) : (r_14));
let G__31 = ((squint_core.truth_(o_27)) ? (squint_core.conj(had_15, squint_core.assoc(squint_core.dissoc(o_27, "lines"), "fixed", Boolean(kept_19)))) : (had_15));
let G__32 = squint_core.conj(could_16, lean_28);
q_13 = G__29;
r_14 = G__30;
had_15 = G__31;
could_16 = G__32;
continue;
};
;break;
}
;

};
var why = function (o) {
return `${"The "}${squint_core.nth(voice_words, squint_core.get(o, "voice"))??''}${((squint_core.truth_(squint_core.get(o, "kept"))) ? (" keeps") : (" goes halfway to"))??''}${(((squint_core.get(o, "kind") === "seventh")) ? (" a note that is the 7th of this chord, and is a step below on the next beat") : (" a note of the chord before, and is late to its own, a step below"))??''}${((squint_core.truth_(squint_core.get(o, "motive"))) ? (". What it does next is a motive that has lost its first note.") : ("."))??''}`;

};

export { MOTIVES, RATES, weighed, forms, why, amounts, nuanced, options, LED }
