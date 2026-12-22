// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/cadences.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import * as core from './core.mjs';
import * as t from './tonal.mjs';
var types = [({"id": "authentic", "doc": "V → I, the bass falling a 5th or rising a 4th.", "penult": ["sol"], "final": "I", "figures": ["plain", "seven", "sus43", "sixfour"]}), ({"id": "authentic-6", "doc": "V6, V4/3 or vii° → I, the bass moving by step onto the tonic.", "penult": ["ti", "re"], "final": "I", "figures": ["plain"]}), ({"id": "plagal", "doc": "IV or IV6 → I.", "penult": ["fa", "la"], "final": "I", "figures": ["plain"]}), ({"id": "half", "doc": "Any chord → V, the phrase left open on the dominant (from a 6/4 on the same bass too).", "penult": ["do", "ra", "re", "me", "mi", "fa", "fi", "sol", "la", "te", "ti"], "final": "V", "figures": ["plain"]}), ({"id": "phrygian", "doc": "iv6 → V in minor, the bass falling a semitone onto the dominant.", "penult": ["le"], "final": "V", "figures": ["plain"], "modes": (new Set (["minor"]))}), ({"id": "deceptive", "doc": "V → vi, the bass rising a step where the tonic was expected.", "penult": ["sol"], "final": "vi", "figures": ["plain", "seven", "sus43", "sixfour"]})];
var type_ids = squint_core.mapv("id", types);
var figures = ({"plain": "the V as it is", "seven": "the V with its 7th", "sus43": "the V's first quarter with a 4th that falls to the 3rd (the tonic held over the bass's 5th)", "sixfour": "the V's first quarter as a 6/4 (the tonic's 3rd and root over the bass's 5th), then 5/3"});
var final_chord = function (ty, m) {
const G__1_1 = squint_core.get(ty, "final");
switch (G__1_1) {case "I":
if ((m === "minor")) {
return "i"} else {
return "I"};

break;
case "V":
return "V";

break;
case "vi":
if ((m === "minor")) {
return "VI"} else {
return "vi"};

break;
default:
throw (new Error(`${"No matching clause: "}${G__1_1??''}`))};

};
var final_tones = function (ty, m) {
if ((((m === "minor")) && ((squint_core.get(ty, "final") === "I")))) {
return (new Set (["do", "me", "mi", "sol"]))} else {
return t.chord(m, final_chord(ty, m))};

};
var penult_chords = function (ty, m, p) {
const G__2_1 = squint_core.get(ty, "id");
switch (G__2_1) {case "authentic":
return ["V"];

break;
case "deceptive":
return ["V"];

break;
case "authentic-6":
return squint_core.filterv((function (_PERCENT_1) {
return squint_core.contains_QMARK_((new Set (["V", "vii"])), _PERCENT_1);

}), t.chords_over(m, p));

break;
case "plagal":
return squint_core.filterv((function (_PERCENT_1) {
return squint_core.contains_QMARK_((new Set (["IV", "iv", "ii"])), _PERCENT_1);

}), t.chords_over(m, p));

break;
case "phrygian":
return ["iv"];

break;
default:
return squint_core.filterv((function (_PERCENT_1) {
return !(_PERCENT_1 === "V");

}), t.chords_over(m, p))};

};
var v_at = function (bass) {
if ((squint_core.nth(bass, 1) === "sol")) {
if ((squint_core.nth(bass, 0) === "sol")) {
return 0} else {
return 1};
};

};
var figure_allowed_QMARK_ = function (ty, fig, ante) {
const and_1_2 = squint_core.some((function (_PERCENT_1) {
return (_PERCENT_1 === fig);

}), squint_core.get(ty, "figures"));
if (squint_core.truth_(and_1_2)) {
if (!(fig === "sixfour")) {
return true} else {
return (ante === "sol")}} else {
return and_1_2};

};
var candidates = function (home, soprano) {
return squint_core.vec(squint_core.lazy((function* () {
for (let G__1 of squint_core.iterable(squint_core.range((repeats(soprano) + 1)))) {
const hold_2 = G__1;
for (let G__3 of squint_core.iterable(t.neighbours(home))) {
const vec___4_7 = G__3;
const rel_8 = squint_core.nth(vec___4_7, 0, null);
const k_9 = squint_core.nth(vec___4_7, 1, null);
for (let G__10 of squint_core.iterable(types)) {
const ty_11 = G__10;
if ((((squint_core.get(ty_11, "modes") == null)) || (squint_core.contains_QMARK_(squint_core.get(ty_11, "modes"), squint_core.get(k_9, "mode"))))) {
for (let G__12 of squint_core.iterable(squint_core.get(ty_11, "penult"))) {
const p_13 = G__12;
for (let G__14 of squint_core.iterable(t.chromatic)) {
const a_15 = G__14;
for (let G__16 of squint_core.iterable(squint_core.get(ty_11, "figures"))) {
const fig_17 = G__16;
if (squint_core.truth_(figure_allowed_QMARK_(ty_11, fig_17, a_15))) {
const m_18 = squint_core.get(k_9, "mode");
const f_19 = (yield* (function* () {
const G__3_20 = squint_core.get(ty_11, "final");
switch (G__3_20) {case "I":
return "do";

break;
case "V":
return "sol";

break;
case "vi":
if ((m_18 === "minor")) {
return "le"} else {
return "la"};

break;
default:
throw (new Error(`${"No matching clause: "}${G__3_20??''}`))};

})());
yield ({"figure": fig_17, "key": k_9, "bass": [a_15, p_13, f_19], "hold": hold_2, "type": squint_core.get(ty_11, "id"), "abs": squint_core.mapv((function (_PERCENT_1) {
return t.pc((t.semis(_PERCENT_1) + t.tonic_pc(k_9)));

}), [a_15, p_13, f_19]), "id": `${squint_core.get(k_9, "name")??''}${"|"}${squint_core.name(squint_core.get(ty_11, "id"))}${"|"}${squint_core.name(a_15)}${","}${squint_core.name(p_13)}${","}${squint_core.name(f_19)}${"|"}${squint_core.name(fig_17)}${(((hold_2 > 0)) ? (`${"|held "}${hold_2??''}`) : (""))??''}`, "chords": [t.chords_over(m_18, a_15), penult_chords(ty_11, m_18, p_13), [final_chord(ty_11, m_18)]], "relation": rel_8});}
}
}
}}
}
}
}
return null;

})));

};
var type_of = function (id) {
return squint_core.first(squint_core.filter((function (_PERCENT_1) {
return (squint_core.get(_PERCENT_1, "id") === id);

}), types));

};
var figure_of = function (satb, k) {
const bass_1 = squint_core.mapv((function (_PERCENT_1) {
return t.deg(k, squint_core.nth(_PERCENT_1, 3));

}), satb);
const at_2 = v_at(bass_1);
if ((at_2 == null)) {
return "plain"} else {
const upper_3 = (function (q) {
return squint_core.set(squint_core.map((function (_PERCENT_1) {
return t.deg(k, _PERCENT_1);

}), squint_core.subvec(squint_core.nth(satb, q), 0, 3)));

});
const u_4 = upper_3(at_2);
if (((squint_core.contains_QMARK_(u_4, "do")) && ((((at_2 === 0)) && (((squint_core.contains_QMARK_(u_4, "me")) || (squint_core.contains_QMARK_(u_4, "mi")))))))) {
return "sixfour"} else {
if (squint_core.contains_QMARK_(u_4, "do")) {
return "sus43"} else {
if (squint_core.contains_QMARK_(upper_3(1), "fa")) {
return "seven"} else {
return "plain"}}};
};

};
var repeats = function (soprano) {
const n_1 = squint_core.count(soprano);
let k_2 = 0;
while(true){
if ((((k_2 < 2)) && (((((n_1 - k_2) > 3)) && ((squint_core.nth(soprano, (n_1 - 1 - k_2)) === squint_core.nth(soprano, (n_1 - 2 - k_2)))))))) {
let G__3 = (k_2 + 1);
k_2 = G__3;
continue;
} else {
return k_2};
;break;
}
;

};
var window = function (xs, hold) {
const n_1 = squint_core.count(xs);
return squint_core.subvec(squint_core.vec(xs), (n_1 - 3 - hold), (n_1 - hold));

};
var matches_QMARK_ = function (c, satb) {
const k_1 = squint_core.get(c, "key");
const ty_2 = type_of(squint_core.get(c, "type"));
const hold_3 = (() => {
const or_4_5 = squint_core.get(c, "hold");
if (squint_core.truth_(or_4_5)) {
return or_4_5} else {
return 0};

})();
const w_6 = window(satb, hold_3);
const tail_7 = squint_core.subvec(squint_core.vec(satb), (squint_core.count(satb) - 1 - hold_3));
const tones_8 = final_tones(ty_2, squint_core.get(k_1, "mode"));
if (squint_core.every_QMARK_(squint_core.true_QMARK_, squint_core.map((function (q, b) {
return (t.pc(squint_core.nth(q, 3)) === b);

}), w_6, squint_core.get(c, "abs")))) {
if (squint_core.every_QMARK_((function (i) {
const q_9 = squint_core.nth(tail_7, i);
const ok_10 = (((i === 0)) ? ((function (v, x) {
if (squint_core.contains_QMARK_(tones_8, x)) {
return true} else {
if ((((v === 1)) || ((v === 2)))) {
return squint_core.contains_QMARK_((new Set (["fa", "re"])), x)} else {
return false}};

})) : ((function (_, x) {
return squint_core.contains_QMARK_(tones_8, x);

})));
if ((t.pc(squint_core.nth(q_9, 3)) === squint_core.nth(squint_core.get(c, "abs"), 2))) {
return squint_core.every_QMARK_(squint_core.true_QMARK_, squint_core.map_indexed((function (v, n) {
return ok_10(v, t.deg(k_1, n));

}), q_9))} else {
return false};

}), squint_core.range(squint_core.count(tail_7)))) {
return (figure_of(w_6, k_1) === squint_core.get(c, "figure"))} else {
return false}} else {
return false};

};
var position = function (i, n) {
if ((i === (n - 1))) {
return "last"} else {
if ((i === 0)) {
return "first"} else {
if ((i === (n - 2))) {
return "penultimate"} else {
return "middle"}}};

};
var sop = function (ctx, c) {
return squint_core.mapv((function (_PERCENT_1) {
return t.deg(squint_core.get(c, "key"), _PERCENT_1);

}), window(squint_core.get(squint_core.get(ctx, "place"), "soprano"), squint_core.get(c, "hold")));

};
var penult_tones = function (c) {
const m_1 = squint_core.get(squint_core.get(c, "key"), "mode");
const base_2 = squint_core.reduce((function (s, ch) {
return squint_core.into(s, t.seventh(m_1, ch));

}), (new Set ([])), squint_core.nth(squint_core.get(c, "chords"), 1));
const G__4_3 = base_2;
const G__4_4 = (((((squint_core.get(c, "figure") === "seven")) && (!(v_at(squint_core.get(c, "bass")) == null)))) ? (squint_core.conj(G__4_3, "fa")) : (G__4_3));
if ((((squint_core.get(c, "figure") === "sus43")) && ((v_at(squint_core.get(c, "bass")) === 1)))) {
return squint_core.conj(G__4_4, "do")} else {
return G__4_4};

};
var hard_rules = [({"id": "cadence/soprano-on-final", "kind": "hard", "doc": "The soprano's last note is a tone of the last chord.", "fn": (function (ctx, c) {
const s_1 = squint_core.nth(sop(ctx, c), 2);
if (squint_core.contains_QMARK_(final_tones(type_of(squint_core.get(c, "type")), squint_core.get(squint_core.get(c, "key"), "mode")), s_1)) {
return null} else {
return ({"why": "the soprano's last note is not in the last chord"});
};

})}), ({"id": "cadence/soprano-on-penult", "kind": "hard", "doc": "The soprano's penultimate note is a tone of its chord, or the 7th or the 4th the figure asks for.", "fn": (function (ctx, c) {
if (squint_core.contains_QMARK_(penult_tones(c), squint_core.nth(sop(ctx, c), 1))) {
return null} else {
return ({"why": "the soprano's penultimate note is not in the chord under it"});
};

})}), ({"id": "cadence/outer-parallels", "kind": "hard", "doc": "No 5ths or octaves in a row between the soprano and the bass into the last chord.", "fn": (function (ctx, c) {
const vec___2_8 = sop(ctx, c);
const __9 = squint_core.nth(vec___2_8, 0, null);
const s1_10 = squint_core.nth(vec___2_8, 1, null);
const s2_11 = squint_core.nth(vec___2_8, 2, null);
const vec___5_12 = squint_core.get(c, "bass");
const __13 = squint_core.nth(vec___5_12, 0, null);
const b1_14 = squint_core.nth(vec___5_12, 1, null);
const b2_15 = squint_core.nth(vec___5_12, 2, null);
const i1_16 = t.interval(b1_14, s1_10);
const i2_17 = t.interval(b2_15, s2_11);
if ((((i1_16 === i2_17)) && ((((((i1_16 === 0)) || ((i1_16 === 7)))) && (!squint_core._EQ_(b1_14, b2_15)))))) {
return ({"why": `${"parallel "}${(((i1_16 === 0)) ? ("octaves") : ("5ths"))??''}${" between the soprano and the bass"}`});
};

})}), ({"id": "cadence/sevenths", "kind": "hard", "doc": "A 7th the soprano sings in the cadence (IJzerman, ch. 4, 6 and 7): those of the V's family (a dominant 7th on any degree, a diminished or half-diminished 7th), when their chord goes where it leads, may come unprepared, as semiconsonances, but fall by step; any other is held from the note before and falls by step. A passing note (in and out by step, the same way) is neither.", "fn": (function (ctx, c) {
const m_21 = squint_core.get(squint_core.get(c, "key"), "mode");
const h_22 = (() => {
const or_23_24 = squint_core.get(c, "hold");
if (squint_core.truth_(or_23_24)) {
return or_23_24} else {
return 0};

})();
const raw_25 = squint_core.get(squint_core.get(ctx, "place"), "soprano");
const n_26 = squint_core.count(raw_25);
const at_27 = (n_26 - 3 - h_22);
const vec___18_28 = sop(ctx, c);
const s0_29 = squint_core.nth(vec___18_28, 0, null);
const s1_30 = squint_core.nth(vec___18_28, 1, null);
const s2_31 = squint_core.nth(vec___18_28, 2, null);
const falls_QMARK__32 = (function (a, b) {
return squint_core.contains_QMARK_((new Set ([1, 2])), t.interval(b, a));

});
const held_QMARK__33 = (function (i) {
if ((i > 0)) {
return (squint_core.nth(raw_25, (i - 1)) === squint_core.nth(raw_25, i))} else {
return false};

});
const sevenths_of_34 = (function (chs, x) {
if (squint_core.truth_(squint_core.some((function (_PERCENT_1) {
return squint_core.contains_QMARK_(t.chord(m_21, _PERCENT_1), x);

}), chs))) {
return []} else {
return squint_core.filterv((function (_PERCENT_1) {
return squint_core.contains_QMARK_(t.seventh(m_21, _PERCENT_1), x);

}), chs)};

});
const passing_QMARK__35 = (function (i) {
if ((i > 0)) {
if (((i + 1) < n_26)) {
const a_36 = (squint_core.nth(raw_25, i) - squint_core.nth(raw_25, (i - 1)));
const b_37 = (squint_core.nth(raw_25, (i + 1)) - squint_core.nth(raw_25, i));
const and_38_39 = ((1 <= Math.abs(a_36)) && (Math.abs(a_36) <= 2));
if (squint_core.truth_(and_38_39)) {
const and_40_41 = ((1 <= Math.abs(b_37)) && (Math.abs(b_37) <= 2));
if (squint_core.truth_(and_40_41)) {
return (Math.sign(a_36) === Math.sign(b_37))} else {
return and_40_41};
} else {
return and_38_39};
} else {
return false}} else {
return false};

});
const resolved_QMARK__42 = (function (ch, nexts) {
const to_43 = t.resolves_to(m_21, ch);
if (!(to_43 == null)) {
return squint_core.some((function (_PERCENT_1) {
return (t.root_semis(_PERCENT_1) === to_43);

}), nexts)} else {
return false};

});
const judge_44 = (function (ch, x, nxt, nexts, i, where) {
if ((ch == null)) {
return null} else {
if (squint_core.truth_(passing_QMARK__35(i))) {
return null} else {
if (squint_core.not(falls_QMARK__32(x, nxt))) {
return ({"why": `${"the soprano's 7th of "}${squint_core.name(ch)}${" "}${where??''}${" does not fall by step"}`})} else {
if (((!(ch === "V")) && (((squint_core.not(resolved_QMARK__42(ch, nexts))) && (squint_core.not(held_QMARK__33(i))))))) {
return ({"why": `${"the soprano's 7th of "}${squint_core.name(ch)}${" "}${where??''}${" is not prepared"}`})} else {
return null}}}};

});
const any_ok_45 = (function (chs, x, nxt, nexts, i, where) {
const js_46 = squint_core.mapv((function (_PERCENT_1) {
return judge_44(_PERCENT_1, x, nxt, nexts, i, where);

}), chs);
if (squint_core.truth_((() => {
const and_47_48 = squint_core.seq(js_46);
if (squint_core.truth_(and_47_48)) {
return squint_core.every_QMARK_(squint_core.some_QMARK_, js_46)} else {
return and_47_48};

})())) {
return squint_core.first(js_46);
};

});
const or_49_50 = any_ok_45(sevenths_of_34(squint_core.first(squint_core.get(c, "chords")), s0_29), s0_29, s1_30, squint_core.nth(squint_core.get(c, "chords"), 1), at_27, "before the cadence");
if (squint_core.truth_(or_49_50)) {
return or_49_50} else {
return any_ok_45((((((squint_core.get(c, "figure") === "seven")) && (((!(v_at(squint_core.get(c, "bass")) == null)) && ((s1_30 === "fa")))))) ? (["V"]) : (sevenths_of_34(squint_core.nth(squint_core.get(c, "chords"), 1), s1_30))), s1_30, s2_31, squint_core.nth(squint_core.get(c, "chords"), 2), (at_27 + 1), "on the penultimate")};

})}), ({"id": "cadence/last-in-tonic", "kind": "hard", "doc": "The chorale's last phrase closes in its own key, on its tonic (not in a church mode: a Phrygian chorale ends on its V).", "fn": (function (ctx, c) {
if (((squint_core.not(squint_core.get(squint_core.get(ctx, "given"), "church"))) && ((((squint_core.get(ctx, "index") === (squint_core.count(squint_core.get(squint_core.get(ctx, "given"), "phrases")) - 1))) && (((!(squint_core.get(c, "relation") === "tonic")) || (!(squint_core.get(type_of(squint_core.get(c, "type")), "final") === "I")))))))) {
return ({"why": "the last phrase does not close on the chorale's tonic"});
};

})})];
var counted_rules = [({"id": "cadence/key-by-position", "doc": "Which key a phrase closes in, by where it is in the chorale (first, middle, penultimate, last).", "table": "key-by-position", "context": (function (ctx, c) {
const home_1 = squint_core.get(squint_core.get(ctx, "given"), "key");
const p_2 = squint_core.name(position(squint_core.get(ctx, "index"), squint_core.count(squint_core.get(squint_core.get(ctx, "given"), "phrases"))));
return ({"row": `${squint_core.get(home_1, "mode")??''}${"|"}${p_2}`, "outcome": `${t.distance(home_1, squint_core.get(c, "key"))??''}`, "k": 3, "why": `${squint_core.name(squint_core.get(c, "relation"))}${" key ("}${t.distance(home_1, squint_core.get(c, "key"))??''}${" from the chorale's) in the "}${p_2}${" phrase"}`});

})}), ({"id": "cadence/type-by-soprano", "doc": "Which cadence goes under the soprano's last two notes, read in the cadence's key.", "table": "type-by-soprano", "context": (function (ctx, c) {
const vec___3_6 = sop(ctx, c);
const __7 = squint_core.nth(vec___3_6, 0, null);
const s1_8 = squint_core.nth(vec___3_6, 1, null);
const s2_9 = squint_core.nth(vec___3_6, 2, null);
return ({"row": `${squint_core.get(squint_core.get(c, "key"), "mode")??''}${"|"}${squint_core.name(s1_8)}${","}${squint_core.name(s2_9)}`, "outcome": squint_core.name(squint_core.get(c, "type")), "k": squint_core.count(types), "why": `${squint_core.name(squint_core.get(c, "type"))}${" under the soprano's "}${squint_core.name(s1_8)}${"–"}${squint_core.name(s2_9)}`});

})}), ({"id": "cadence/approach", "doc": "The bass note before the cadence's two, by type and by the penultimate bass note.", "table": "approach", "context": (function (ctx, c) {
const vec___10_13 = squint_core.get(c, "bass");
const a_14 = squint_core.nth(vec___10_13, 0, null);
const p_15 = squint_core.nth(vec___10_13, 1, null);
return ({"row": `${squint_core.get(squint_core.get(c, "key"), "mode")??''}${"|"}${squint_core.name(squint_core.get(c, "type"))}${"|"}${squint_core.name(p_15)}`, "outcome": squint_core.name(a_14), "k": 12, "why": `${"the bass comes from "}${squint_core.name(a_14)}${" onto "}${squint_core.name(p_15)}`});

})}), ({"id": "cadence/figure", "doc": "What the V carries (plain, a 7th, a 4–3, a 6/4), by type and by whether the V lasts two quarters.", "table": "figure", "context": (function (ctx, c) {
const temp__23171__auto___16 = v_at(squint_core.get(c, "bass"));
if (squint_core.truth_(temp__23171__auto___16)) {
const at_17 = temp__23171__auto___16;
return ({"row": `${squint_core.get(squint_core.get(c, "key"), "mode")??''}${"|"}${squint_core.name(squint_core.get(c, "type"))}${"|"}${(((at_17 === 0)) ? ("long") : ("short"))??''}`, "outcome": squint_core.name(squint_core.get(c, "figure")), "k": 4, "why": `${"the V "}${squint_core.get(figures, squint_core.get(c, "figure"))??''}`});
};

})}), ({"id": "cadence/beat", "doc": "The type of cadence by whether its last chord arrives on a strong beat.", "table": "beat", "context": (function (ctx, c) {
const st_18 = squint_core.get(squint_core.get(ctx, "place"), "strong");
const n_19 = squint_core.count(st_18);
const strong_20 = squint_core.nth(st_18, (n_19 - 1 - (() => {
const or_21_22 = squint_core.get(c, "hold");
if (squint_core.truth_(or_21_22)) {
return or_21_22} else {
return 0};

})()));
const k_23 = ((squint_core.truth_(strong_20)) ? ("strong") : ("weak"));
return ({"row": k_23, "outcome": squint_core.name(squint_core.get(c, "type")), "k": squint_core.count(types), "why": `${squint_core.name(squint_core.get(c, "type"))}${", its last chord on a "}${k_23??''}${" beat"}`});

})}), ({"id": "cadence/after-previous", "doc": "The key a phrase closes in, by how it stands to the key the phrase before closed in.", "table": "after-previous", "context": (function (ctx, c) {
const temp__23171__auto___24 = squint_core.last(squint_core.get(ctx, "chosen"));
if (squint_core.truth_(temp__23171__auto___24)) {
const prev_25 = temp__23171__auto___24;
const d_26 = t.distance(squint_core.get(prev_25, "key"), squint_core.get(c, "key"));
const r_27 = (((d_26 > 2)) ? ("3+") : (`${d_26??''}`));
return ({"row": squint_core.get(squint_core.get(squint_core.get(ctx, "given"), "key"), "mode"), "outcome": r_27, "k": 4, "why": `${"after a close in "}${squint_core.get(squint_core.get(prev_25, "key"), "name")??''}${": "}${r_27??''}${" away"}`});
};

})}), ({"id": "cadence/key-by-soprano", "doc": "How many of the phrase's soprano notes the cadence's key leaves out of its scale: the whole phrase, not only the cadence's three notes, says which key it closes in.", "table": "key-by-soprano", "context": (function (ctx, c) {
const m_28 = squint_core.get(squint_core.get(c, "key"), "mode");
const out_29 = squint_core.count(squint_core.remove((function (_PERCENT_1) {
return squint_core.contains_QMARK_(squint_core.get(t.scale, m_28), t.deg(squint_core.get(c, "key"), _PERCENT_1));

}), squint_core.get(squint_core.get(ctx, "place"), "soprano")));
const o_30 = (((out_29 > 2)) ? ("3+") : (`${out_29??''}`));
return ({"row": m_28, "outcome": o_30, "k": 4, "why": `${o_30??''}${" of the soprano's notes out of "}${squint_core.get(squint_core.get(c, "key"), "name")??''}`});

})}), ({"id": "cadence/leading-tone", "doc": "Over a V that resolves, whether the soprano's leading tone rises to the tonic or falls.", "table": "leading-tone", "context": (function (ctx, c) {
const vec___31_34 = sop(ctx, c);
const __35 = squint_core.nth(vec___31_34, 0, null);
const s1_36 = squint_core.nth(vec___31_34, 1, null);
const s2_37 = squint_core.nth(vec___31_34, 2, null);
if (((squint_core.contains_QMARK_((new Set (["authentic", "authentic-6", "deceptive"])), squint_core.get(c, "type"))) && ((s1_36 === "ti")))) {
const o_38 = (((s2_37 === "do")) ? ("rises") : ("falls"));
return ({"row": "all", "outcome": o_38, "k": 2, "why": `${"the soprano's leading tone "}${o_38??''}`});
};

})}), ({"id": "cadence/hold", "doc": "Where the soprano strikes its last note again, on which of those quarters the last chord arrives.", "table": "hold", "context": (function (ctx, c) {
const r_39 = repeats(squint_core.get(squint_core.get(ctx, "place"), "soprano"));
const h_40 = (() => {
const or_41_42 = squint_core.get(c, "hold");
if (squint_core.truth_(or_41_42)) {
return or_41_42} else {
return 0};

})();
if ((r_39 > 0)) {
return ({"row": `${r_39??''}`, "outcome": `${h_40??''}`, "k": (r_39 + 1), "why": (((h_40 > 0)) ? (`${"the last chord arrives "}${h_40??''}${" quarter(s) early, held to the end"}`) : ("the last chord arrives on the last quarter"))});
};

})})];
var soprano_antepenult = ({"id": "cadence/soprano-antepenult", "kind": "soft", "doc": "The soprano's third note from the end is a tone of a chord over the bass there (or the 4th a 4–3 holds).", "fn": (function (ctx, c) {
const s0_1 = squint_core.first(sop(ctx, c));
const m_2 = squint_core.get(squint_core.get(c, "key"), "mode");
const ok_3 = (() => {
const or_4_5 = squint_core.some((function (_PERCENT_1) {
return squint_core.contains_QMARK_(t.seventh(m_2, _PERCENT_1), s0_1);

}), squint_core.first(squint_core.get(c, "chords")));
if (squint_core.truth_(or_4_5)) {
return or_4_5} else {
if ((s0_1 === "do")) {
if ((v_at(squint_core.get(c, "bass")) === 0)) {
return squint_core.contains_QMARK_((new Set (["sus43", "sixfour"])), squint_core.get(c, "figure"))} else {
return false}} else {
return false}};

})();
if (squint_core.truth_(ok_3)) {
return null} else {
return ({"cost": 1, "why": "the soprano's note before the cadence is not in a chord over the bass"});
};

})});
var soft_rules = function (tables) {
return squint_core.conj(squint_core.mapv((function (_PERCENT_1) {
return core.counted(tables, _PERCENT_1);

}), counted_rules), soprano_antepenult);

};
var step = function (tables) {
return ({"id": "cadences", "doc": "At each fermata, the whole cadence as one decision: key, type, the bass's last three quarters, the V's figure.", "places": (function (ctx) {
return squint_core.get(squint_core.get(ctx, "given"), "phrases");

}), "candidates": (function (ctx, place) {
return candidates(squint_core.get(squint_core.get(ctx, "given"), "key"), squint_core.get(place, "soprano"));

}), "rules": squint_core.into(hard_rules, soft_rules(tables))});

};
var problem = function (key, phrases, tables) {
return ({"given": ({"key": t.read_key(key), "church": !(squint_core.get(key, "church") == null), "phrases": phrases}), "steps": [step(tables)]});

};

export { window, repeats, hard_rules, figures, figure_allowed_QMARK_, final_tones, figure_of, candidates, sop, types, soprano_antepenult, position, soft_rules, counted_rules, penult_chords, v_at, type_ids, type_of, problem, matches_QMARK_, penult_tones, step, final_chord }
