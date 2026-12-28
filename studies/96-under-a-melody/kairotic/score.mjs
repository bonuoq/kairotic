// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/score.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import * as s from '../../95-modulation/kairotic/sound.mjs';
import * as w from '../../95-modulation/kairotic/ways.mjs';
import * as t from '../../89-elaboration/kairotic/tonal.mjs';
var tonic_in = function (chords, x) {
const p_1 = squint_core.get(squint_core.nth(chords, squint_core.get(x, "chord-number")), "place");
return squint_core.get(w.read_name(squint_core.nth(squint_core.get(p_1, "in"), 0)), "tonic");

};
var named = function (midi, x, tonic) {
const pc_1 = squint_core.mod(midi, 12);
const f_2 = squint_core.first(squint_core.filterv((function (_PERCENT_1) {
return (t.fifths_pc(_PERCENT_1) === pc_1);

}), squint_core.get(x, "tones")));
if (!(f_2 == null)) {
return f_2} else {
return squint_core.first(squint_core.sort_by((function (f) {
return Math.abs((f - (tonic + 2)));

}), squint_core.filterv((function (_PERCENT_1) {
return (t.fifths_pc(_PERCENT_1) === pc_1);

}), squint_core.range((tonic - 9), (tonic + 15)))))};

};
var lines = function (notes, chords, setting, how) {
const xs_1 = squint_core.get(setting, "spans");
const vs_2 = squint_core.get(setting, "voices");
const span_at_3 = (function (slot) {
return xs_1.findLast((function (x) {
return (squint_core.get(x, "slot") <= slot);

}));

});
const melody_4 = (() => {
const out_5 = [];
let i_6 = 0;
let q_7 = 0;
while(true){
if ((i_6 < squint_core.count(notes))) {
const n_8 = squint_core.nth(notes, i_6);
const x_9 = span_at_3(q_7);
out_5.push(({"at": (2 * q_7), "len": (2 * squint_core.get(n_8, "quarters")), "midi": squint_core.get(n_8, "midi"), "fifths": named(squint_core.get(n_8, "midi"), x_9, tonic_in(chords, x_9)), "chord": squint_core.get(x_9, "chord-number"), "tie": false}));
let G__10 = (i_6 + 1);
let G__11 = (q_7 + squint_core.get(n_8, "quarters"));
i_6 = G__10;
q_7 = G__11;
continue;
};break;
}
;
return out_5;

})();
const voice_12 = (function (v) {
const out_13 = [];
for (let G__14 of squint_core.iterable(squint_core.map_indexed(squint_core.vector, xs_1))) {
const vec___15_18 = G__14;
const k_19 = squint_core.nth(vec___15_18, 0, null);
const x_20 = squint_core.nth(vec___15_18, 1, null);
const n_21 = squint_core.nth(squint_core.nth(vs_2, k_19), v);
const f2_22 = squint_core.nth(n_21, 2, null);
const at_23 = (2 * squint_core.get(x_20, "slot"));
const len_24 = (2 * squint_core.get(x_20, "len"));
const had_25 = out_13.at(-1);
const one_26 = ({"midi": squint_core.nth(n_21, 0), "chord": squint_core.get(x_20, "chord-number")});
if (squint_core.truth_(((squint_core.truth_(had_25)) ? ((((squint_core.get(had_25, "chord") === squint_core.get(x_20, "chord-number"))) && ((((squint_core.get(had_25, "midi") === squint_core.nth(n_21, 0))) && ((squint_core.get(had_25, "fifths") === squint_core.nth(n_21, 1))))))) : (had_25)))) {
(had_25["len"] = (squint_core.get(had_25, "len") + len_24))} else {
if (((!(f2_22 == null)) && (!(f2_22 === squint_core.nth(n_21, 1))))) {
const h_27 = Math.floor((len_24 / 2));
out_13.push(({...one_26,["at"]:at_23,["len"]:h_27,["fifths"]:squint_core.nth(n_21, 1),["tie"]:false}));
out_13.push(({...one_26,["at"]:(at_23 + h_27),["len"]:(len_24 - h_27),["fifths"]:f2_22,["tie"]:true}))} else {
out_13.push(({...one_26,["at"]:at_23,["len"]:len_24,["fifths"]:squint_core.nth(n_21, 1),["tie"]:false}))}}
};
return out_13;

});
return squint_core.vec(squint_core.concat([melody_4], ((squint_core.truth_(vs_2)) ? (squint_core.mapv(voice_12, (((how === "chorale")) ? ([1, 2, 3]) : ([0, 1, 2, 3])))) : ([]))));

};
var sounds = function (ls) {
return squint_core.vec(squint_core.mapcat((function (p__4) {
const vec___1_4 = p__4;
const v_5 = squint_core.nth(vec___1_4, 0, null);
const l_6 = squint_core.nth(vec___1_4, 1, null);
const out_7 = [];
for (let G__8 of squint_core.iterable(l_6)) {
const n_9 = G__8;
const had_10 = out_7.at(-1);
if (squint_core.truth_(((squint_core.truth_(had_10)) ? ((((v_5 > 0)) && ((squint_core.get(had_10, "midi") === squint_core.get(n_9, "midi"))))) : (had_10)))) {
(had_10["len"] = (squint_core.get(had_10, "len") + (squint_core.get(n_9, "len") / 2)))} else {
out_7.push(({"midi": squint_core.get(n_9, "midi"), "at": (squint_core.get(n_9, "at") / 2), "len": (squint_core.get(n_9, "len") / 2), "voice": v_5}))}
};
return out_7;

}), squint_core.map_indexed(squint_core.vector, ls)));

};
var written_as = ({"12": [1, 1], "4": [2, 0], "1": [8, 0], "8": [1, 0], "1.5": [8, 1], "2": [4, 0], "3": [4, 1], "6": [2, 1], "0.5": [16, 0]});
var pieces = function (l, bar_of, sizes) {
return squint_core.vec(squint_core.mapcat((function (p__5) {
const vec___1_4 = p__5;
const k_5 = squint_core.nth(vec___1_4, 0, null);
const n_6 = squint_core.nth(vec___1_4, 1, null);
const out_7 = [];
const end_8 = (squint_core.get(n_6, "at") + squint_core.get(n_6, "len"));
let at_9 = squint_core.get(n_6, "at");
while(true){
if ((at_9 < (end_8 - 0.001))) {
const vec___10_16 = bar_of(at_9);
const bar_17 = squint_core.nth(vec___10_16, 0, null);
const start_18 = squint_core.nth(vec___10_16, 1, null);
const stop_19 = squint_core.nth(vec___10_16, 2, null);
const room_20 = (Math.min(end_8, stop_19) - at_9);
const d_21 = squint_core.first(squint_core.filterv((function (_PERCENT_1) {
return (_PERCENT_1 <= room_20);

}), sizes));
const vec___13_22 = written_as[`${d_21??''}`];
const dur_23 = squint_core.nth(vec___13_22, 0, null);
const dots_24 = squint_core.nth(vec___13_22, 1, null);
out_7.push(squint_core.assoc(n_6, "bar", bar_17, "beat", (at_9 - start_18), "at", at_9, "dur", dur_23, "dots", dots_24, "from-tie", (((at_9 > squint_core.get(n_6, "at"))) || (squint_core.get(n_6, "tie"))), "to-tie", ((((at_9 + d_21) < end_8)) || (Boolean(squint_core.get(squint_core.nth(l, (k_5 + 1), null), "tie"))))));
let G__25 = (at_9 + d_21);
at_9 = G__25;
continue;
};break;
}
;
return out_7;

}), squint_core.map_indexed(squint_core.vector, l)));

};
var esc = function (x) {
return `${x??''}`.replaceAll("&", "&amp;").replaceAll("<", "&lt;");

};
var signs = function (x) {
return `${x??''}`.replace((new RegExp("^([A-Ga-g])b")), "$1♭").replaceAll("#", "♯");

};
var key_short = function (k) {
return signs(k);

};
var degree_short = function (d) {
return d.replace((new RegExp("-dorian|-passing")), "");

};
var labels = function (chords) {
return squint_core.vec(squint_core.map_indexed((function (i, c) {
const p_4 = squint_core.get(c, "place");
const before_5 = (((i > 0)) ? ((() => {
const q_6 = squint_core.get(squint_core.nth(chords, (i - 1)), "place");
return squint_core.nth((() => {
const or_7_8 = squint_core.get(q_6, "as");
if (squint_core.truth_(or_7_8)) {
return or_7_8} else {
return squint_core.get(q_6, "in")};

})(), 0);

})()) : (null));
const vec___1_9 = squint_core.get(p_4, "in");
const k_10 = squint_core.nth(vec___1_9, 0, null);
const d_11 = squint_core.nth(vec___1_9, 1, null);
if (squint_core.truth_(squint_core.get(c, "label"))) {
return squint_core.get(c, "label")} else {
return `${(((before_5 === k_10)) ? ("") : (`${key_short(k_10)??''}${": "}`))??''}${degree_short(d_11)??''}${((squint_core.truth_(squint_core.get(p_4, "as"))) ? (`${" = "}${key_short(squint_core.nth(squint_core.get(p_4, "as"), 0))??''}${": "}${degree_short(squint_core.nth(squint_core.get(p_4, "as"), 1))??''}`) : (""))??''}`};

}), chords));

};
var beamed = function (ns, beat) {
const short_QMARK__1 = (function (n) {
if (squint_core.truth_(n)) {
if (!(squint_core.get(n, "midi") == null)) {
return (squint_core.get(n, "dur") >= 8)} else {
return false}} else {
return n};

});
const joined_QMARK__2 = (function (a, b) {
const and_3_4 = short_QMARK__1(a);
if (squint_core.truth_(and_3_4)) {
const and_5_6 = short_QMARK__1(b);
if (squint_core.truth_(and_5_6)) {
if ((squint_core.get(a, "bar") === squint_core.get(b, "bar"))) {
return (Math.floor((squint_core.get(a, "beat") / beat)) === Math.floor((squint_core.get(b, "beat") / beat)))} else {
return false}} else {
return and_5_6};
} else {
return and_3_4};

});
for (let G__7 of squint_core.iterable(squint_core.map_indexed(squint_core.vector, ns))) {
const vec___8_11 = G__7;
const k_12 = squint_core.nth(vec___8_11, 0, null);
const n_13 = squint_core.nth(vec___8_11, 1, null);
const before_14 = joined_QMARK__2(squint_core.nth(ns, (k_12 - 1), null), n_13);
const after_15 = joined_QMARK__2(n_13, squint_core.nth(ns, (k_12 + 1), null));
(n_13["beam-from"] = ((squint_core.truth_(after_15)) ? (squint_core.not(before_14)) : (after_15)));
(n_13["beam-to"] = ((squint_core.truth_(before_14)) ? (squint_core.not(after_15)) : (before_14)))
};
return ns;

};
var mei = function (ls, chords, how, p__6) {
const map___1_3 = p__6;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const beats_5 = squint_core.get(map___1_4, "beats");
const upbeat_6 = squint_core.get(map___1_4, "upbeat");
const compound_7 = squint_core.get(map___1_4, "compound");
const beat_8 = ((squint_core.truth_(compound_7)) ? (3) : (2));
const B_9 = (beat_8 * beats_5);
const U_10 = (beat_8 * ((squint_core.truth_(upbeat_6)) ? (upbeat_6) : (0)));
const ls_11 = ((squint_core.truth_(compound_7)) ? (squint_core.mapv((function (l) {
return squint_core.mapv((function (n) {
return squint_core.assoc(n, "at", (Math.round((18 * squint_core.get(n, "at"))) / 12), "len", (Math.round((18 * squint_core.get(n, "len"))) / 12));

}), l);

}), ls)) : (ls));
const bar_of_12 = (function (at) {
if ((at < U_10)) {
return [0, (U_10 - B_9), U_10]} else {
const b_13 = Math.floor(((at - U_10) / B_9));
return [(b_13 + (((U_10 > 0)) ? (1) : (0))), (U_10 + (b_13 * B_9)), (U_10 + ((b_13 + 1) * B_9))];
};

});
const ps_14 = squint_core.mapv((function (_PERCENT_1) {
return beamed(pieces(_PERCENT_1, bar_of_12, ((squint_core.truth_(compound_7)) ? ([12, 6, 3, 2, 1.5, 1, 0.5]) : ([8, 6, 4, 3, 2, 1.5, 1, 0.5]))), beat_8);

}), ls_11);
const bars_15 = (squint_core.reduce(squint_core.max, 0, squint_core.map((function (l) {
return squint_core.get(l.at(-1), "bar");

}), ps_14)) + 1);
const chorale_QMARK__16 = (how === "chorale");
const staves_17 = ((squint_core.truth_(Array.isArray(how))) ? (how) : ((((squint_core.count(ls_11) === 1)) ? ([[0]]) : (((chorale_QMARK__16) ? ([[0, 1], [2, 3]]) : ([[0], [1, 2], [3, 4]]))))));
const text_18 = labels(chords);
const out_19 = [];
for (let G__20 of squint_core.iterable(staves_17)) {
const st_21 = G__20;
for (let G__22 of squint_core.iterable(squint_core.range(bars_15))) {
const b_23 = G__22;
const said_24 = (new Map());
for (let G__25 of squint_core.iterable(squint_core.sort_by((function (n) {
return squint_core.get(n, "at");

}), squint_core.vec(squint_core.mapcat((function (v) {
return squint_core.filterv((function (_PERCENT_1) {
if ((squint_core.get(_PERCENT_1, "bar") === b_23)) {
return !(squint_core.get(_PERCENT_1, "midi") == null)} else {
return false};

}), squint_core.nth(ps_14, v));

}), st_21))))) {
const n_26 = G__25;
const x_27 = s.written([squint_core.get(n_26, "midi"), squint_core.get(n_26, "fifths")]);
const at_28 = `${squint_core.get(x_27, "pname")??''}${squint_core.get(x_27, "oct")??''}`;
const now_29 = (() => {
const or_30_31 = said_24.get(at_28);
if (squint_core.truth_(or_30_31)) {
return or_30_31} else {
return "n"};

})();
(n_26["x"] = x_27);
if (squint_core.truth_((() => {
const and_32_33 = squint_core.get(n_26, "from-tie");
if (squint_core.truth_(and_32_33)) {
return (squint_core.get(n_26, "beat") === 0)} else {
return and_32_33};

})())) {
(n_26["show"] = false)} else {
(n_26["show"] = !(now_29 === squint_core.get(x_27, "accid")));
said_24.set(at_28, squint_core.get(x_27, "accid"))}
}
}
};
for (let G__34 of squint_core.iterable(squint_core.range(bars_15))) {
const b_35 = G__34;
const first_at_36 = (((U_10 > 0)) ? ((((b_35 === 0)) ? ((U_10 - B_9)) : ((U_10 + ((b_35 - 1) * B_9))))) : ((b_35 * B_9)));
out_19.push(`${"<measure n='"}${(((U_10 > 0)) ? (b_35) : ((b_35 + 1)))??''}${"'"}${(((((b_35 === 0)) && ((U_10 > 0)))) ? (" metcon='false'") : (""))??''}${(((b_35 === (bars_15 - 1))) ? (" right='end'") : (""))??''}${">"}`);
for (let G__37 of squint_core.iterable(squint_core.map_indexed(squint_core.vector, staves_17))) {
const vec___38_41 = G__37;
const si_42 = squint_core.nth(vec___38_41, 0, null);
const st_43 = squint_core.nth(vec___38_41, 1, null);
out_19.push(`${"<staff n='"}${(si_42 + 1)}${"'>"}`);
for (let G__44 of squint_core.iterable(squint_core.map_indexed(squint_core.vector, st_43))) {
const vec___45_48 = G__44;
const li_49 = squint_core.nth(vec___45_48, 0, null);
const v_50 = squint_core.nth(vec___45_48, 1, null);
out_19.push(`${"<layer n='"}${(li_49 + 1)}${"'>"}`);
for (let G__51 of squint_core.iterable(squint_core.map_indexed(squint_core.vector, squint_core.nth(ps_14, v_50)))) {
const vec___52_55 = G__51;
const k_56 = squint_core.nth(vec___52_55, 0, null);
const n_57 = squint_core.nth(vec___52_55, 1, null);
if ((squint_core.get(n_57, "bar") === b_35)) {
if ((squint_core.get(n_57, "midi") == null)) {
out_19.push(`${"<rest dur='"}${squint_core.get(n_57, "dur")??''}${"'"}${(((squint_core.get(n_57, "dots") > 0)) ? (" dots='1'") : (""))??''}${"/>"}`)} else {
const x_58 = squint_core.get(n_57, "x");
out_19.push(`${((squint_core.truth_(squint_core.get(n_57, "beam-from"))) ? ("<beam>") : (""))??''}${"<note xml:id='n"}${squint_core.get(n_57, "chord")??''}-${v_50??''}-${k_56??''}${"'"}${((squint_core.truth_(squint_core.get(n_57, "kind"))) ? (`${" type='"}${squint_core.get(n_57, "kind")??''}${"'"}`) : (""))??''}${" dur='"}${squint_core.get(n_57, "dur")??''}${"'"}${(((squint_core.get(n_57, "dots") > 0)) ? (" dots='1'") : (""))??''}${((squint_core.truth_((() => {
const and_59_60 = squint_core.get(n_57, "from-tie");
if (squint_core.truth_(and_59_60)) {
return squint_core.get(n_57, "to-tie")} else {
return and_59_60};

})())) ? (" tie='m'") : (((squint_core.truth_(squint_core.get(n_57, "from-tie"))) ? (" tie='t'") : (((squint_core.truth_(squint_core.get(n_57, "to-tie"))) ? (" tie='i'") : (""))))))??''}${" pname='"}${squint_core.get(x_58, "pname")??''}${"' oct='"}${squint_core.get(x_58, "oct")??''}${"'"}${(((squint_core.count(st_43) === 2)) ? (`${" stem.dir='"}${(((li_49 === 0)) ? ("up") : ("down"))??''}${"'"}`) : (""))??''}${((squint_core.truth_(squint_core.get(n_57, "show"))) ? (`${" accid='"}${squint_core.get(x_58, "accid")??''}${"'"}`) : ((((squint_core.get(x_58, "accid") === "n")) ? ("") : (`${" accid.ges='"}${squint_core.get(x_58, "accid")??''}${"'"}`))))??''}${"/>"}${((squint_core.truth_(squint_core.get(n_57, "beam-to"))) ? ("</beam>") : (""))??''}`)}}
};
out_19.push("</layer>")
};
out_19.push("</staff>")
};
for (let G__61 of squint_core.iterable(squint_core.map_indexed(squint_core.vector, chords))) {
const vec___62_65 = G__61;
const i_66 = squint_core.nth(vec___62_65, 0, null);
const c_67 = squint_core.nth(vec___62_65, 1, null);
const at_71 = (beat_8 * squint_core.get(c_67, "slot"));
const vec___68_72 = bar_of_12(at_71);
const bar_73 = squint_core.nth(vec___68_72, 0, null);
const start_74 = squint_core.nth(vec___68_72, 1, null);
if ((bar_73 === b_35)) {
out_19.push(`${"<harm staff='"}${squint_core.count(staves_17)??''}${"' place='below' tstamp='"}${(((at_71 - (((((b_35 === 0)) && ((U_10 > 0)))) ? (0) : (start_74))) / ((squint_core.truth_(compound_7)) ? (1) : (2))) + 1)}${"'>"}${esc(squint_core.nth(text_18, i_66))??''}${"</harm>"}`)}
};
out_19.push("</measure>")
};
return `${"<?xml version='1.0' encoding='UTF-8'?><mei xmlns='http://www.music-encoding.org/ns/mei' meiversion='5.0'><meiHead><fileDesc><titleStmt><title/></titleStmt><pubStmt/></fileDesc></meiHead><music><body><mdiv><score><scoreDef meter.count='"}${((squint_core.truth_(compound_7)) ? ((3 * beats_5)) : (beats_5))??''}${"' meter.unit='"}${((squint_core.truth_(compound_7)) ? (8) : (4))??''}${"'><staffGrp bar.thru='false'>"}${(((squint_core.count(staves_17) === 1)) ? ("<staffDef n='1' lines='5' clef.shape='G' clef.line='2'/>") : (((chorale_QMARK__16) ? ("<staffGrp symbol='brace' bar.thru='true'><staffDef n='1' lines='5' clef.shape='G' clef.line='2'/><staffDef n='2' lines='5' clef.shape='F' clef.line='4'/></staffGrp>") : ("<staffDef n='1' lines='5' clef.shape='G' clef.line='2'/><staffGrp symbol='brace' bar.thru='true'><staffDef n='2' lines='5' clef.shape='G' clef.line='2'/><staffDef n='3' lines='5' clef.shape='F' clef.line='4'/></staffGrp>"))))??''}${"</staffGrp></scoreDef><section>"}${out_19.join("")??''}${"</section></score></mdiv></body></music></mei>"}`;

};

export { lines, sounds, labels, mei }
