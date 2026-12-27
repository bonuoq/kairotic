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
var written_as = ({"8": [1, 0], "6": [2, 1], "4": [2, 0], "3": [4, 1], "2": [4, 0], "1.5": [8, 1], "1": [8, 0], "0.5": [16, 0]});
var pieces = function (l, bar_of) {
return squint_core.vec(squint_core.mapcat((function (p__5) {
const vec___1_4 = p__5;
const k_5 = squint_core.nth(vec___1_4, 0, null);
const n_6 = squint_core.nth(vec___1_4, 1, null);
const out_7 = [];
const end_8 = (squint_core.get(n_6, "at") + squint_core.get(n_6, "len"));
let at_9 = squint_core.get(n_6, "at");
while(true){
if ((at_9 < end_8)) {
const vec___10_16 = bar_of(at_9);
const bar_17 = squint_core.nth(vec___10_16, 0, null);
const start_18 = squint_core.nth(vec___10_16, 1, null);
const stop_19 = squint_core.nth(vec___10_16, 2, null);
const room_20 = (Math.min(end_8, stop_19) - at_9);
const d_21 = squint_core.first(squint_core.filterv((function (_PERCENT_1) {
return (_PERCENT_1 <= room_20);

}), [8, 6, 4, 3, 2, 1.5, 1, 0.5]));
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
var beamed = function (ns) {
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
return (Math.floor((squint_core.get(a, "beat") / 2)) === Math.floor((squint_core.get(b, "beat") / 2)))} else {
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
const B_7 = (2 * beats_5);
const U_8 = (2 * ((squint_core.truth_(upbeat_6)) ? (upbeat_6) : (0)));
const bar_of_9 = (function (at) {
if ((at < U_8)) {
return [0, (U_8 - B_7), U_8]} else {
const b_10 = Math.floor(((at - U_8) / B_7));
return [(b_10 + (((U_8 > 0)) ? (1) : (0))), (U_8 + (b_10 * B_7)), (U_8 + ((b_10 + 1) * B_7))];
};

});
const ps_11 = squint_core.mapv((function (_PERCENT_1) {
return beamed(pieces(_PERCENT_1, bar_of_9));

}), ls);
const bars_12 = (squint_core.reduce(squint_core.max, 0, squint_core.map((function (l) {
return squint_core.get(l.at(-1), "bar");

}), ps_11)) + 1);
const chorale_QMARK__13 = (how === "chorale");
const staves_14 = ((squint_core.truth_(Array.isArray(how))) ? (how) : ((((squint_core.count(ls) === 1)) ? ([[0]]) : (((chorale_QMARK__13) ? ([[0, 1], [2, 3]]) : ([[0], [1, 2], [3, 4]]))))));
const text_15 = labels(chords);
const out_16 = [];
for (let G__17 of squint_core.iterable(staves_14)) {
const st_18 = G__17;
for (let G__19 of squint_core.iterable(squint_core.range(bars_12))) {
const b_20 = G__19;
const said_21 = (new Map());
for (let G__22 of squint_core.iterable(squint_core.sort_by((function (n) {
return squint_core.get(n, "at");

}), squint_core.vec(squint_core.mapcat((function (v) {
return squint_core.filterv((function (_PERCENT_1) {
if ((squint_core.get(_PERCENT_1, "bar") === b_20)) {
return !(squint_core.get(_PERCENT_1, "midi") == null)} else {
return false};

}), squint_core.nth(ps_11, v));

}), st_18))))) {
const n_23 = G__22;
const x_24 = s.written([squint_core.get(n_23, "midi"), squint_core.get(n_23, "fifths")]);
const at_25 = `${squint_core.get(x_24, "pname")??''}${squint_core.get(x_24, "oct")??''}`;
const now_26 = (() => {
const or_27_28 = said_21.get(at_25);
if (squint_core.truth_(or_27_28)) {
return or_27_28} else {
return "n"};

})();
(n_23["x"] = x_24);
if (squint_core.truth_((() => {
const and_29_30 = squint_core.get(n_23, "from-tie");
if (squint_core.truth_(and_29_30)) {
return (squint_core.get(n_23, "beat") === 0)} else {
return and_29_30};

})())) {
(n_23["show"] = false)} else {
(n_23["show"] = !(now_26 === squint_core.get(x_24, "accid")));
said_21.set(at_25, squint_core.get(x_24, "accid"))}
}
}
};
for (let G__31 of squint_core.iterable(squint_core.range(bars_12))) {
const b_32 = G__31;
const first_at_33 = (((U_8 > 0)) ? ((((b_32 === 0)) ? ((U_8 - B_7)) : ((U_8 + ((b_32 - 1) * B_7))))) : ((b_32 * B_7)));
out_16.push(`${"<measure n='"}${(((U_8 > 0)) ? (b_32) : ((b_32 + 1)))??''}${"'"}${(((((b_32 === 0)) && ((U_8 > 0)))) ? (" metcon='false'") : (""))??''}${(((b_32 === (bars_12 - 1))) ? (" right='end'") : (""))??''}${">"}`);
for (let G__34 of squint_core.iterable(squint_core.map_indexed(squint_core.vector, staves_14))) {
const vec___35_38 = G__34;
const si_39 = squint_core.nth(vec___35_38, 0, null);
const st_40 = squint_core.nth(vec___35_38, 1, null);
out_16.push(`${"<staff n='"}${(si_39 + 1)}${"'>"}`);
for (let G__41 of squint_core.iterable(squint_core.map_indexed(squint_core.vector, st_40))) {
const vec___42_45 = G__41;
const li_46 = squint_core.nth(vec___42_45, 0, null);
const v_47 = squint_core.nth(vec___42_45, 1, null);
out_16.push(`${"<layer n='"}${(li_46 + 1)}${"'>"}`);
for (let G__48 of squint_core.iterable(squint_core.map_indexed(squint_core.vector, squint_core.nth(ps_11, v_47)))) {
const vec___49_52 = G__48;
const k_53 = squint_core.nth(vec___49_52, 0, null);
const n_54 = squint_core.nth(vec___49_52, 1, null);
if ((squint_core.get(n_54, "bar") === b_32)) {
if ((squint_core.get(n_54, "midi") == null)) {
out_16.push(`${"<rest dur='"}${squint_core.get(n_54, "dur")??''}${"'"}${(((squint_core.get(n_54, "dots") > 0)) ? (" dots='1'") : (""))??''}${"/>"}`)} else {
const x_55 = squint_core.get(n_54, "x");
out_16.push(`${((squint_core.truth_(squint_core.get(n_54, "beam-from"))) ? ("<beam>") : (""))??''}${"<note xml:id='n"}${squint_core.get(n_54, "chord")??''}-${v_47??''}-${k_53??''}${"'"}${((squint_core.truth_(squint_core.get(n_54, "kind"))) ? (`${" type='"}${squint_core.get(n_54, "kind")??''}${"'"}`) : (""))??''}${" dur='"}${squint_core.get(n_54, "dur")??''}${"'"}${(((squint_core.get(n_54, "dots") > 0)) ? (" dots='1'") : (""))??''}${((squint_core.truth_((() => {
const and_56_57 = squint_core.get(n_54, "from-tie");
if (squint_core.truth_(and_56_57)) {
return squint_core.get(n_54, "to-tie")} else {
return and_56_57};

})())) ? (" tie='m'") : (((squint_core.truth_(squint_core.get(n_54, "from-tie"))) ? (" tie='t'") : (((squint_core.truth_(squint_core.get(n_54, "to-tie"))) ? (" tie='i'") : (""))))))??''}${" pname='"}${squint_core.get(x_55, "pname")??''}${"' oct='"}${squint_core.get(x_55, "oct")??''}${"'"}${(((squint_core.count(st_40) === 2)) ? (`${" stem.dir='"}${(((li_46 === 0)) ? ("up") : ("down"))??''}${"'"}`) : (""))??''}${((squint_core.truth_(squint_core.get(n_54, "show"))) ? (`${" accid='"}${squint_core.get(x_55, "accid")??''}${"'"}`) : ((((squint_core.get(x_55, "accid") === "n")) ? ("") : (`${" accid.ges='"}${squint_core.get(x_55, "accid")??''}${"'"}`))))??''}${"/>"}${((squint_core.truth_(squint_core.get(n_54, "beam-to"))) ? ("</beam>") : (""))??''}`)}}
};
out_16.push("</layer>")
};
out_16.push("</staff>")
};
for (let G__58 of squint_core.iterable(squint_core.map_indexed(squint_core.vector, chords))) {
const vec___59_62 = G__58;
const i_63 = squint_core.nth(vec___59_62, 0, null);
const c_64 = squint_core.nth(vec___59_62, 1, null);
const at_68 = (2 * squint_core.get(c_64, "slot"));
const vec___65_69 = bar_of_9(at_68);
const bar_70 = squint_core.nth(vec___65_69, 0, null);
const start_71 = squint_core.nth(vec___65_69, 1, null);
if ((bar_70 === b_32)) {
out_16.push(`${"<harm staff='"}${squint_core.count(staves_14)??''}${"' place='below' tstamp='"}${(((at_68 - (((((b_32 === 0)) && ((U_8 > 0)))) ? (0) : (start_71))) / 2) + 1)}${"'>"}${esc(squint_core.nth(text_15, i_63))??''}${"</harm>"}`)}
};
out_16.push("</measure>")
};
return `${"<?xml version='1.0' encoding='UTF-8'?><mei xmlns='http://www.music-encoding.org/ns/mei' meiversion='5.0'><meiHead><fileDesc><titleStmt><title/></titleStmt><pubStmt/></fileDesc></meiHead><music><body><mdiv><score><scoreDef meter.count='"}${beats_5??''}${"' meter.unit='4'><staffGrp bar.thru='false'>"}${(((squint_core.count(staves_14) === 1)) ? ("<staffDef n='1' lines='5' clef.shape='G' clef.line='2'/>") : (((chorale_QMARK__13) ? ("<staffGrp symbol='brace' bar.thru='true'><staffDef n='1' lines='5' clef.shape='G' clef.line='2'/><staffDef n='2' lines='5' clef.shape='F' clef.line='4'/></staffGrp>") : ("<staffDef n='1' lines='5' clef.shape='G' clef.line='2'/><staffGrp symbol='brace' bar.thru='true'><staffDef n='2' lines='5' clef.shape='G' clef.line='2'/><staffDef n='3' lines='5' clef.shape='F' clef.line='4'/></staffGrp>"))))??''}${"</staffGrp></scoreDef><section>"}${out_16.join("")??''}${"</section></score></mdiv></body></music></mei>"}`;

};

export { lines, sounds, labels, mei }
