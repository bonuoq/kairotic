// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/whole.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import * as sound from '../../95-modulation/kairotic/sound.mjs';
import { loadExamples } from '../../95-modulation/kairotic/load.mjs';
import * as c from './chorale.mjs';
import * as k from './key.mjs';
import * as h from './harmony.mjs';
import * as p from './pulse.mjs';
import * as f from './figure.mjs';
import * as nu from './nuance.mjs';
import * as pass from './passing.mjs';
import * as m from './motive.mjs';
var habits = sound.bass_habits((await loadExamples()));
var near = 0.000001;
var whole_QMARK_ = function (x) {
return (Math.abs((x - Math.round(x))) < near);

};
var phrases_of = function (notes, ends, upbeat) {
const xs_1 = squint_core.vec(squint_core.sort_by("at", notes));
const n_2 = squint_core.count(xs_1);
const out_3 = [];
const stops_4 = [];
const now_5 = squint_core.volatile_BANG_([]);
const ends_6 = ((squint_core.truth_(ends)) ? (ends) : ([]));
for (let G__7 of squint_core.iterable(squint_core.map_indexed(squint_core.vector, xs_1))) {
const vec___8_11 = G__7;
const i_12 = squint_core.nth(vec___8_11, 0, null);
const x_13 = squint_core.nth(vec___8_11, 1, null);
const y_14 = squint_core.nth(xs_1, (i_12 + 1), null);
const stop_15 = (squint_core.get(x_13, "at") + squint_core.get(x_13, "len"));
const to_16 = ((squint_core.truth_(y_14)) ? (squint_core.get(y_14, "at")) : (stop_15));
const end_QMARK__17 = (((y_14 == null)) || (((((to_16 - stop_15) > near)) || (squint_core.some((function (e) {
return (Math.abs((e - to_16)) < near);

}), ends_6)))));
squint_core.deref(now_5).push(({"midi": squint_core.get(x_13, "midi"), "quarters": (to_16 - squint_core.get(x_13, "at"))}));
if (squint_core.truth_(end_QMARK__17)) {
out_3.push(squint_core.deref(now_5));
stops_4.push(to_16);
squint_core.vreset_BANG_(now_5, [])}
};
const from_18 = (((n_2 > 0)) ? (squint_core.get(squint_core.nth(xs_1, 0), "at")) : (0));
const starts_19 = squint_core.concat([from_18], stops_4.slice(0, -1));
const bar_20 = (function (t) {
return (Math.floor(((t + near) / 4)) + 1);

});
if ((n_2 === 0)) {
return ({"why": "no melody: a voice with notes is asked for"})} else {
if (squint_core.truth_(squint_core.some((function (p__43) {
const vec___21_24 = p__43;
const i_25 = squint_core.nth(vec___21_24, 0, null);
const x_26 = squint_core.nth(vec___21_24, 1, null);
if (((i_25 + 1) < n_2)) {
return ((squint_core.get(squint_core.nth(xs_1, (i_25 + 1)), "at") - (squint_core.get(x_26, "at") + squint_core.get(x_26, "len"))) < (-(near)))} else {
return false};

}), squint_core.map_indexed(squint_core.vector, xs_1)))) {
return ({"why": "more than one voice: the melody by itself is asked for"})} else {
if (squint_core.truth_(squint_core.some((function (t) {
return squint_core.not(whole_QMARK_(t));

}), stops_4))) {
return ({"why": `${"a phrase ends off the beat, at quarter "}${squint_core.some((function (t) {
if (squint_core.truth_(whole_QMARK_(t))) {
return null} else {
return t;
};

}), stops_4).toFixed(2)??''}`})} else {
if (squint_core.not(whole_QMARK_(from_18))) {
return ({"why": "the melody begins off the beat"})} else {
if (squint_core.truth_(squint_core.some((function (x) {
return (squint_core.get(x, "quarters") < (0.5 - near));

}), squint_core.mapcat(squint_core.identity, out_3)))) {
return ({"why": "a note shorter than an eighth: the melody has quarters, with eighths between them"})} else {
if (squint_core.truth_(squint_core.some((function (ph) {
return (squint_core.reduce(squint_core._PLUS_, 0, squint_core.map("quarters", ph)) < 3);

}), out_3))) {
return ({"why": "a phrase has three quarters or more"})} else {
return ({"from": from_18, "ends": stops_4, "phrases": squint_core.vec(squint_core.map_indexed((function (i, ph) {
return ({"id": `phrase-${(i + 1)}`, "sung": ph, "notes": ph, "upbeat": (((i === 0)) ? (((squint_core.truth_(upbeat)) ? (upbeat) : (0))) : (0))});

}), out_3))})}}}}}};

};
var label_of = function (cl) {
return `${h.label(squint_core.get(cl, "before"))??''}${"–"}${h.label(squint_core.get(cl, "last"))??''}`;

};
var last_of = ({});
var step = function (store, nm, asked, make) {
const id_1 = JSON.stringify(asked);
const had_2 = store[nm];
if (squint_core.truth_(((squint_core.truth_(had_2)) ? ((squint_core.get(had_2, "id") === id_1)) : (had_2)))) {
return squint_core.get(had_2, "got")} else {
const got_3 = make();
(store[nm] = ({"id": id_1, "got": got_3}));
return got_3;
};

};
var said_of = function (g, f) {
const kind_1 = squint_core.get(g, "kind");
if ((kind_1 === "free")) {
return "a free link"} else {
if ((kind_1 === "figure")) {
return `${"figure "}${((() => {
const or_2_3 = squint_core.get(g, "figure");
if (squint_core.truth_(or_2_3)) {
return or_2_3} else {
return 0};

})() + 1)}`} else {
if ((g === squint_core.get(f, "with"))) {
return "the countermotive"} else {
return `${"motive "}${(squint_core.get(g, "motive") + 1)}${(((kind_1 === "turned")) ? (", upside down") : ((((kind_1 === "near")) ? (", with one move turned") : (""))))??''}`}}};

};
var prelude = function (store, asked) {
const map___1_6 = asked;
const map___1_7 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_6))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_6))) ? (map___1_6) : (squint_core.seq_to_map_for_destructuring(map___1_6)))) : (map___1_6));
const notes_8 = squint_core.get(map___1_7, "notes");
const ends_9 = squint_core.get(map___1_7, "ends");
const upbeat_10 = squint_core.get(map___1_7, "upbeat");
const length_11 = squint_core.get(map___1_7, "length");
const beats_12 = squint_core.get(map___1_7, "beats");
const fixed_13 = squint_core.get(map___1_7, "fixed");
const plan_seed_14 = squint_core.get(map___1_7, "plan-seed");
const numbers_15 = squint_core.get(map___1_7, "numbers");
const seeds_16 = squint_core.get(map___1_7, "seeds");
const style_17 = squint_core.get(map___1_7, "style");
const lead_18 = squint_core.get(map___1_7, "lead");
const figures_19 = squint_core.get(map___1_7, "figures");
const lead_draw_20 = squint_core.get(map___1_7, "lead-draw");
const late_21 = squint_core.get(map___1_7, "late");
const late_draw_22 = squint_core.get(map___1_7, "late-draw");
const kind_23 = squint_core.get(map___1_7, "kind");
const links_24 = squint_core.get(map___1_7, "links");
const per_25 = squint_core.get(map___1_7, "per");
const draw_26 = squint_core.get(map___1_7, "draw");
const asks_27 = squint_core.get(map___1_7, "asks");
const vec___3_28 = [squint_core.get(asked, "planSeed"), (() => {
const or_29_30 = squint_core.get(asked, "leadDraw");
if (squint_core.truth_(or_29_30)) {
return or_29_30} else {
return 1};

})(), (() => {
const or_31_32 = squint_core.get(asked, "lateDraw");
if (squint_core.truth_(or_31_32)) {
return or_31_32} else {
return 1};

})()];
const plan_seed_33 = squint_core.nth(vec___3_28, 0, null);
const lead_draw_34 = squint_core.nth(vec___3_28, 1, null);
const late_draw_35 = squint_core.nth(vec___3_28, 2, null);
const length_36 = ((squint_core.truth_(length_11)) ? (length_11) : (1));
const per_37 = ((squint_core.truth_(per_25)) ? (per_25) : (4));
const lead_38 = ((squint_core.truth_(lead_18)) ? (lead_18) : ("bach"));
const late_39 = ((squint_core.truth_(late_21)) ? (late_21) : ("bach"));
const kind_40 = ((squint_core.truth_(kind_23)) ? (kind_23) : ("varied"));
const R_41 = phrases_of(notes_8, ends_9, upbeat_10);
if (squint_core.truth_(squint_core.get(R_41, "why"))) {
return R_41} else {
const phs_42 = squint_core.mapv("sung", squint_core.get(R_41, "phrases"));
const read_as_43 = (((squint_core.count(phs_42) > 1)) ? ("chorale") : ("phrase"));
const ks_44 = k.readings(phs_42, read_as_43, squint_core.get(asked, "key"));
const home_45 = (() => {
const or_46_47 = squint_core.get(asked, "key");
if (squint_core.truth_(or_46_47)) {
return or_46_47} else {
return squint_core.get(squint_core.nth(ks_44, 0), "name")};

})();
const A_48 = [notes_8, ends_9, upbeat_10, length_36, beats_12, home_45];
const C_49 = step(store, "chorale", A_48, (function () {
return c.chorale(({"id": "melody", "name": "", "home": home_45, "beats": ((squint_core.truth_(beats_12)) ? (beats_12) : (4)), "phrases": squint_core.get(R_41, "phrases")}), length_36);

}));
const n_50 = squint_core.count(squint_core.get(C_49, "phrases"));
const cs_51 = step(store, "closes", A_48, (function () {
return squint_core.mapv((function (i) {
return c.closes(C_49, i);

}), squint_core.range(n_50));

}));
const bare_52 = cs_51.findIndex((function (xs) {
return (squint_core.count(xs) === 0);

}));
const head_53 = ({"key": home_45, "keys": squint_core.mapv((function (x) {
return ({"name": squint_core.get(x, "name"), "share": squint_core.get(x, "share"), "why": squint_core.get(x, "why")});

}), k.offered(ks_44, home_45)), "T": squint_core.get(C_49, "T"), "from": squint_core.get(R_41, "from"), "ends": squint_core.get(R_41, "ends"), "per": per_37});
if ((bare_52 >= 0)) {
return ({...head_53,["why"]:`${"no close counted in Bach ends on the last note of phrase "}${(bare_52 + 1)}${" in this key: another key, or another place for the end of the phrase"}`})} else {
const B_54 = [A_48, fixed_13, plan_seed_33];
const pl_55 = step(store, "plan", B_54, (function () {
return c.plan(C_49, ((squint_core.truth_(fixed_13)) ? (fixed_13) : (({}))), plan_seed_33);

}));
const D_56 = [B_54, numbers_15, seeds_16, style_17];
const r0_57 = step(store, "voices", D_56, (function () {
return c.compose(habits, C_49, pl_55, ({"pins": ({}), "bass": ({}), "leans": ({}), "style": ((squint_core.truth_(style_17)) ? (style_17) : ("preludes")), "numbers": ((squint_core.truth_(numbers_15)) ? (numbers_15) : (({}))), "seeds": squint_core.mapv((function (i) {
const or_58_59 = ((squint_core.truth_(seeds_16)) ? (seeds_16) : (({})))[i];
if (squint_core.truth_(or_58_59)) {
return or_58_59} else {
return 1};

}), squint_core.range(n_50))}));

}));
const told_60 = (function () {
return squint_core.mapv((function (ph, i) {
return ({"from": squint_core.get(ph, "from"), "T": squint_core.get(ph, "T"), "close": squint_core.get(squint_core.nth(pl_55, i), "id"), "number": squint_core.get(squint_core.nth((() => {
const or_61_62 = squint_core.get(r0_57, "phrases");
if (squint_core.truth_(or_61_62)) {
return or_61_62} else {
return []};

})(), i, null), "number"), "closes": squint_core.mapv((function (x) {
return ({"id": squint_core.get(x, "id"), "label": label_of(x), "key": squint_core.get(squint_core.get(x, "key"), "name"), "share": squint_core.get(x, "share"), "relative": Boolean(squint_core.get(x, "relative"))});

}), squint_core.nth(cs_51, i))});

}), squint_core.get(C_49, "phrases"), squint_core.range(n_50));

});
if (!(squint_core.get(r0_57, "stuck") == null)) {
return ({...head_53,["phrases"]:told_60(),["why"]:`${"no way of chords goes with phrase "}${(squint_core.get(r0_57, "stuck") + 1)}${" as it is fixed: another close for it, or for the one before"}`})} else {
if (squint_core.not(squint_core.get(squint_core.get(r0_57, "setting"), "voices"))) {
return ({...head_53,["phrases"]:told_60(),["why"]:"no alto and tenor go with these chords: other chords, or another close"})} else {
const P_63 = squint_core.get(r0_57, "piece");
const E_64 = [D_56, per_37];
const free_QMARK__65 = (lead_38 === "none");
const r1_66 = step(store, "beats", E_64, (function () {
return p.onto(r0_57, per_37, null);

}));
const offered_67 = step(store, "offered", E_64, (function () {
return f.offered(P_63, per_37);

}));
const usual_68 = ((squint_core.truth_(((free_QMARK__65) ? (free_QMARK__65) : (squint_core.seq(figures_19))))) ? ([]) : (step(store, "usual", E_64, (function () {
return f.usual(P_63, r1_66, true, per_37);

}))));
const made_69 = ((free_QMARK__65) ? ([]) : (((squint_core.truth_(squint_core.seq(figures_19))) ? (squint_core.filterv((function (x) {
return squint_core.not(squint_core.get(x, "why"));

}), squint_core.mapv((function (x) {
return f.read_figure(x, per_37);

}), figures_19))) : (usual_68))));
const F_70 = [E_64, lead_38, lead_draw_34, squint_core.mapv("id", made_69), late_39, late_draw_35, squint_core.get(asked, "orders")];
const r2_71 = step(store, "led", F_70, (function () {
return nu.nuanced(P_63, f.led(P_63, r1_66, made_69, ({"amount": lead_38, "graces": true, "seed": lead_draw_34, "orders": squint_core.get(asked, "orders"), "bonus": 3})), ({"amount": late_39, "pins": ({}), "seed": late_draw_35}));

}));
const still_72 = (kind_40 === "still");
const stock_73 = ((still_72) ? (null) : (step(store, "stock", F_70, (function () {
return m.stock(P_63, r2_71, null, null, true);

}))));
const G_74 = [F_70, kind_40, links_24, asks_27, squint_core.get(asked, "same")];
const W_75 = ((still_72) ? (null) : (step(store, "world", G_74, (function () {
const how_76 = ({"manner": kind_40, "motives": squint_core.vec(squint_core.range(squint_core.min(c.USED, squint_core.count(squint_core.get(P_63, "motives"))))), "links": ((!(links_24 == null)) ? (links_24) : (c.LINKS)), "graces": "bach", "passing": "bach", "home": !free_QMARK__65, "same": squint_core.get(asked, "same"), "stock": stock_73});
return m.world(P_63, r2_71, ((squint_core.truth_(asks_27)) ? (asks_27) : (({}))), ({...how_76,["counter"]:squint_core.get(squint_core.nth(m.counters(P_63, stock_73, how_76, r2_71), 0, null), "id")}));

}))));
const r_77 = ((still_72) ? (r2_71) : (m.filled(r2_71, m.draw(W_75, h.random(((squint_core.truth_(draw_26)) ? (draw_26) : (1)))))));
const fill_78 = (() => {
const or_79_80 = squint_core.get(r_77, "filling");
if (squint_core.truth_(or_79_80)) {
return or_79_80} else {
return []};

})();
const plays_81 = (function (q, v) {
const g_82 = squint_core.nth(fill_78, q, null);
return squint_core.some((function (x) {
if (squint_core.truth_(((squint_core.truth_(x)) ? (((!(squint_core.get(x, "id") === "none")) && ((squint_core.get(x, "voice") === v)))) : (x)))) {
return x;
};

}), [g_82, ((squint_core.truth_(g_82)) ? (squint_core.get(g_82, "with")) : (null))]);

});
const key_of_83 = (function (q) {
return squint_core.nth(squint_core.get(P_63, "keys"), q);

});
return ({...head_53,["phrases"]:told_60(),["chords"]:squint_core.mapv((function (x) {
return ({"at": (squint_core.get(x, "slot") / 1), "label": squint_core.get(x, "label")});

}), squint_core.get(r_77, "chords")),["ids"]:squint_core.get(r_77, "ids"),["keyed"]:squint_core.mapv("name", squint_core.get(P_63, "keys")),["plan"]:squint_core.mapv("id", pl_55),["tones"]:squint_core.mapv((function (id) {
return squint_core.some((function (x) {
if ((squint_core.get(x, "id") === id)) {
return squint_core.get(x, "pcs");
};

}), squint_core.get(P_63, "chords"));

}), squint_core.get(r_77, "ids")),["voices"]:squint_core.mapv((function (line, v) {
return squint_core.vec(squint_core.keep((function (x) {
if (!(squint_core.get(x, "midi") == null)) {
const b_84 = Math.floor(((squint_core.get(x, "at") / p.BEAT) + near));
const q_85 = (new RegExp("beat-(\\d+)")).exec((() => {
const or_86_87 = squint_core.get(x, "kind");
if (squint_core.truth_(or_86_87)) {
return or_86_87} else {
return ""};

})());
const q_88 = ((squint_core.truth_(q_85)) ? (Number(squint_core.nth(q_85, 1))) : (null));
const g_89 = ((!(q_88 == null)) ? (plays_81(q_88, v)) : (null));
return ({"at": (squint_core.get(x, "at") / p.BEAT), "len": (squint_core.get(x, "len") / p.BEAT), "midi": squint_core.get(x, "midi"), "fifths": squint_core.get(x, "fifths"), "tie": Boolean(squint_core.get(x, "tie")), "kind": (() => {
const or_90_91 = squint_core.get(x, "kind");
if (squint_core.truth_(or_90_91)) {
return or_90_91} else {
return null};

})(), "said": ((squint_core.truth_(g_89)) ? (said_of(g_89, squint_core.nth(fill_78, q_88))) : (null))});
};

}), line));

}), squint_core.get(r_77, "lines").slice(0, 4), squint_core.range(4)),["moving"]:squint_core.mapv((function (q) {
return squint_core.vec(squint_core.keep((function (v) {
const temp__23171__auto___92 = plays_81(q, v);
if (squint_core.truth_(temp__23171__auto___92)) {
const g_93 = temp__23171__auto___92;
return ({"voice": v, "id": m.own_id(g_93), "said": said_of(g_93, squint_core.nth(fill_78, q))});
};

}), squint_core.range(4)));

}), squint_core.range(squint_core.get(P_63, "T"))),["figures"]:squint_core.mapv((function (x, i) {
return ({"id": squint_core.get(x, "id"), "on": (() => {
const or_96_97 = squint_core.get(squint_core.nth((() => {
const or_94_95 = squint_core.get(r2_71, "told");
if (squint_core.truth_(or_94_95)) {
return or_94_95} else {
return []};

})(), i, null), "on");
if (squint_core.truth_(or_96_97)) {
return or_96_97} else {
return 0};

})(), "from": (() => {
const or_98_99 = squint_core.get(x, "from");
if (squint_core.truth_(or_98_99)) {
return or_98_99} else {
return "hand"};

})()});

}), made_69, squint_core.range(squint_core.count(made_69))),["orders"]:(() => {
const or_100_101 = squint_core.get(r2_71, "orders");
if (squint_core.truth_(or_100_101)) {
return or_100_101} else {
return []};

})(),["in"]:(() => {
const or_102_103 = squint_core.get(r2_71, "in");
if (squint_core.truth_(or_102_103)) {
return or_102_103} else {
return []};

})(),["lead"]:(() => {
const or_104_105 = squint_core.get(r2_71, "lead");
if (squint_core.truth_(or_104_105)) {
return or_104_105} else {
return []};

})(),["offered"]:squint_core.mapv((function (x) {
return ({"id": squint_core.get(x, "id"), "from": squint_core.get(x, "from"), "times": (() => {
const or_106_107 = squint_core.get(x, "times");
if (squint_core.truth_(or_106_107)) {
return or_106_107} else {
return null};

})()});

}), offered_67),["late"]:squint_core.mapv((function (o) {
return ({"beat": squint_core.get(o, "beat"), "id": squint_core.get(o, "id"), "name": squint_core.get(o, "name"), "voice": squint_core.get(o, "voice"), "why": nu.why(o)});

}), (() => {
const or_108_109 = squint_core.get(r2_71, "nuances");
if (squint_core.truth_(or_108_109)) {
return or_108_109} else {
return []};

})()),["motives"]:squint_core.count(squint_core.get(P_63, "motives")),["passing"]:squint_core.mapv((function (x) {
return ({"beat": squint_core.get(x, "beat"), "name": squint_core.get(x, "name")});

}), pass.told(P_63, r_77))});
}};
};
};

};

export { phrases_of, prelude }
