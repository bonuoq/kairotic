// SPDX-License-Identifier: MPL-2.0
// GENERATED from engine/prelude.cljc by Squint 0.16.220 (tools/compile.mjs): do not edit; edit the .cljc and compile again.
import * as squint_core from './squint-core.mjs';
import { readEdn, readText } from '../../75-voice/kairotic/edn.mjs';
import * as w from '../../95-modulation/kairotic/ways.mjs';
import * as v from '../../96-under-a-melody/kairotic/voices.mjs';
import * as score from '../../96-under-a-melody/kairotic/score.mjs';
import * as h from './harmony.mjs';
import * as b from './bass.mjs';
import * as l from './line.mjs';
var corpus_key = function (k) {
const vec___1_4 = k.split(" ");
const t_5 = squint_core.nth(vec___1_4, 0, null);
const mode_6 = squint_core.nth(vec___1_4, 1, null);
const n_7 = t_5.replace("♭", "b").replace("♯", "#");
if ((mode_6 === "minor")) {
return `${n_7.slice(0, 1).toLowerCase()??''}${n_7.slice(1)??''}m`} else {
return n_7};

};
var first_strong = function (strong) {
return squint_core.max(0, strong.findIndex((function (x) {
return Boolean(x);

})));

};
var all_of = function (p) {
const T_1 = squint_core.count(squint_core.get(p, "satb"));
const line_2 = squint_core.filterv((function (n) {
return (squint_core.nth(n, 0) < T_1);

}), squint_core.get(squint_core.get(p, "lines"), "soprano"));
const start_3 = (function (i) {
if ((i === 0)) {
return 0} else {
return squint_core.nth(squint_core.nth(line_2, i), 0)};

});
return squint_core.vec(squint_core.map_indexed((function (i, n) {
return ({"midi": squint_core.nth(n, 1), "quarters": (((((i + 1) < squint_core.count(line_2))) ? (start_3((i + 1))) : (T_1)) - start_3(i))});

}), line_2));

};
var chorale_phrase = function (p) {
const notes_1 = [];
for (let G__2 of squint_core.iterable(squint_core.map_indexed(squint_core.vector, squint_core.get(p, "satb")))) {
const vec___3_6 = G__2;
const i_7 = squint_core.nth(vec___3_6, 0, null);
const x_8 = squint_core.nth(vec___3_6, 1, null);
if (squint_core.truth_((((i_7 > 0)) && (squint_core.nth(squint_core.nth(squint_core.get(p, "held"), i_7), 0))))) {
const had_9 = notes_1.at(-1);
(had_9["quarters"] = (squint_core.get(had_9, "quarters") + 1))} else {
notes_1.push(({"midi": squint_core.nth(x_8, 0), "quarters": 1}))}
};
return ({"id": squint_core.get(p, "id"), "key": corpus_key(squint_core.get(p, "keys").at(-1)), "notes": notes_1, "sung": all_of(p), "upbeat": first_strong(squint_core.get(p, "strong"))});

};
var loadMelodies = async function () {
return squint_core.mapv((function (m) {
return ({"id": squint_core.get(m, "id"), "name": squint_core.get(m, "name"), "ref": squint_core.get(m, "ref"), "phrases": squint_core.vec(squint_core.map_indexed((function (i, p) {
return ({"id": `${squint_core.get(m, "id")??''}-${(i + 1)}`, "key": corpus_key(`${squint_core.get(squint_core.get(m, "key"), "tonic")??''}${" "}${squint_core.get(squint_core.get(m, "key"), "mode")??''}`), "upbeat": first_strong(squint_core.get(p, "strong")), "notes": squint_core.mapv((function (x) {
return ({"midi": x, "quarters": 1});

}), squint_core.get(p, "soprano"))});

}), squint_core.get(m, "phrases")))});

}), readEdn((await readText((new URL("../../94-figured-bass/melodies.edn", import.meta.url))))));

};
var chorales = function (phrases) {
const by_1 = (new Map());
for (let G__2 of squint_core.iterable(phrases)) {
const p_3 = G__2;
if ((((squint_core.mod(squint_core.get(p_3, "chorale"), 5) === 0)) && ((squint_core.count(squint_core.get(p_3, "satb")) >= 3)))) {
if (squint_core.truth_(by_1.has(squint_core.get(p_3, "chorale")))) {
} else {
by_1.set(squint_core.get(p_3, "chorale"), ({"id": `chorale-${squint_core.get(p_3, "chorale")??''}`, "name": `${"Chorale "}${squint_core.get(p_3, "chorale")??''}${", "}${squint_core.get(p_3, "title")??''}`, "ref": "the soprano Bach harmonised, one of those the steps were not counted on", "phrases": []}))};
squint_core.get(by_1.get(squint_core.get(p_3, "chorale")), "phrases").push(chorale_phrase(p_3))}
};
return squint_core.vec(by_1.values());

};
var forms = squint_core.vec(squint_core.lazy((function* () {
for (let G__1 of squint_core.iterable([4, 8, 16])) {
const rate_2 = G__1;
for (let G__3 of squint_core.iterable([false, true])) {
const turned_4 = G__3;
for (let G__5 of squint_core.iterable([false, true])) {
const above_6 = G__5;
yield ({"id": `${"line/x"}${rate_2??''}${((squint_core.truth_(turned_4)) ? ("-upside-down") : (""))??''}${((squint_core.truth_(above_6)) ? ("-above") : ("-below"))??''}`, "family": "line", "rate": rate_2, "turned": turned_4, "above": above_6, "holes": ["from", "at"], "source": (((rate_2 === 16)) ? (({"work": "Study 97"})) : (({"work": ((squint_core.truth_(turned_4)) ? ("BWV 668, BWV 769 (variation V)") : ("BWV 668, BWV 769 (variations IV and V)"))}))), "why": `${"the melody "}${({"4": "four", "8": "eight", "16": "sixteen"})[`${rate_2??''}`]??''}${" times quicker, "}${((squint_core.truth_(turned_4)) ? ("upside down") : ("as it is"))??''}${", "}${((squint_core.truth_(above_6)) ? ("over") : ("under"))??''}${" the cantus"}`});
}
}
}
return null;

})));
var form_of = function (st) {
return squint_core.first(squint_core.filterv((function (f) {
if ((squint_core.get(f, "rate") === squint_core.get(st, "rate"))) {
if ((squint_core.get(f, "turned") === squint_core.get(st, "turned"))) {
return (squint_core.get(f, "above") === squint_core.get(st, "above"))} else {
return false}} else {
return false};

}), forms));

};
var rule_words = ({"line/room": "it would cross the cantus, or leave the room between G3 and C6", "line/leap": "from this step it leaps a tritone or a 7th", "line/perfect": "two 5ths or octaves in a row with the cantus", "line/over-another": "another statement of the line sounds there", "line/harmony": "no chords that follow one another in Bach go with both", "form/off": "this form is switched off"});
var phrase = function (p, close) {
const key_1 = w.read_name(squint_core.get(p, "key"));
const cs_2 = h.chords(key_1);
const cantus_3 = l.melody(squint_core.get(p, "notes"), key_1);
const closes_4 = h.closes(key_1, cs_2, squint_core.mod(squint_core.get(cantus_3.at(-1), "midi"), 12), squint_core.mod(squint_core.get(cantus_3.at(-2), "midi"), 12));
const chosen_5 = (() => {
const or_6_7 = squint_core.first(squint_core.filterv((function (c) {
return (squint_core.get(c, "id") === close);

}), closes_4));
if (squint_core.truth_(or_6_7)) {
return or_6_7} else {
return squint_core.nth(closes_4, 0, null)};

})();
const pcs_8 = squint_core.vec(squint_core.mapcat((function (n) {
return squint_core.mapv((function (_) {
return squint_core.mod(squint_core.get(n, "midi"), 12);

}), squint_core.range((4 * squint_core.get(n, "units"))));

}), cantus_3));
return ({"upbeat": squint_core.get(p, "upbeat"), "key": key_1, "cantus": cantus_3, "closes": closes_4, "T": squint_core.count(pcs_8), "close": chosen_5, "id": squint_core.get(p, "id"), "chords": cs_2, "pcs": pcs_8, "last": (4 * squint_core.get(cantus_3.at(-1), "units"))});

};
var source = function (P, p) {
return ({"id": squint_core.get(p, "id"), "notes": l.melody(squint_core.get(p, "notes"), squint_core.get(P, "key")), "upbeat": squint_core.get(p, "upbeat")});

};
var statement = function (id, sources) {
const m_1 = id.match((new RegExp("^x(4|8|16)( upside-down)? (above|below) \\+(\\d) @(\\d+(?:\\.5)?) (.*)$")));
return ({"rate": Number(squint_core.nth(m_1, 1)), "turned": !(squint_core.nth(m_1, 2) == null), "above": (squint_core.nth(m_1, 3) === "above"), "from": Number(squint_core.nth(m_1, 4)), "at": Number(squint_core.nth(m_1, 5)), "source-id": squint_core.nth(m_1, 6), "source": squint_core.first(squint_core.filterv((function (s) {
return (squint_core.get(s, "id") === squint_core.nth(m_1, 6));

}), sources))});

};
var with_chords = function (pins, bass) {
return squint_core.merge(({}), squint_core.into(({}), squint_core.map((function (p__28) {
const vec___1_4 = p__28;
const x_5 = squint_core.nth(vec___1_4, 0, null);
const at_6 = squint_core.nth(vec___1_4, 1, null);
return [x_5, squint_core.nth(at_6.split(":"), 0)];

}), Object.entries(((squint_core.truth_(bass)) ? (bass) : (({})))))), ((squint_core.truth_(pins)) ? (pins) : (({}))));

};
var off_beat = 0.1;
var begin_under = [[0, 0], [1, 1.05], [2, 1.74], [3, 2.6], [4, 3.23], [5, 4]];
var ends = function (st) {
return (squint_core.get(st, "at") + ((l.WHOLE / squint_core.get(st, "rate")) * squint_core.reduce(squint_core._PLUS_, 0, squint_core.map("units", squint_core.get(squint_core.get(st, "source"), "notes")))));

};
var quickest = function (statements, half) {
const lo_1 = (l.HALF * half);
return squint_core.reduce(squint_core.max, 4, squint_core.map("rate", squint_core.filterv((function (st) {
if (squint_core.not(squint_core.get(st, "refused"))) {
if ((squint_core.get(st, "at") < (lo_1 + l.HALF))) {
return (ends(st) > lo_1)} else {
return false}} else {
return false};

}), statements)));

};
var rhythm = function (P, statements, pins) {
return squint_core.vec(squint_core.mapcat((function (half) {
const a_1 = pins[(2 * half)];
const b_2 = pins[((2 * half) + 1)];
const rate_3 = quickest(statements, half);
return [1, ((((!(a_1 == null)) && (((!(b_2 == null)) && (!(a_1 === b_2)))))) ? (1) : ((((rate_3 === 16)) ? (1) : ((((rate_3 === 8)) ? (off_beat) : (0))))))];

}), squint_core.range((squint_core.get(P, "T") / 2))));

};
var usual_number = function (P, statements) {
const under_1 = (function (beats) {
const i_8 = squint_core.min(4, Math.floor(beats));
const vec___2_9 = squint_core.nth(begin_under, i_8);
const __10 = squint_core.nth(vec___2_9, 0, null);
const a_11 = squint_core.nth(vec___2_9, 1, null);
const vec___5_12 = squint_core.nth(begin_under, (i_8 + 1));
const __13 = squint_core.nth(vec___5_12, 0, null);
const b_14 = squint_core.nth(vec___5_12, 1, null);
return (a_11 + ((beats - i_8) * (b_14 - a_11)));

});
const out_15 = squint_core.volatile_BANG_(0);
const half_16 = squint_core.volatile_BANG_(0);
for (let G__17 of squint_core.iterable(squint_core.map_indexed(squint_core.vector, squint_core.get(P, "cantus")))) {
const vec___18_21 = G__17;
const i_22 = squint_core.nth(vec___18_21, 0, null);
const n_23 = squint_core.nth(vec___18_21, 1, null);
const k_24 = (2 * squint_core.get(n_23, "units"));
const beats_25 = squint_core.reduce(squint_core._PLUS_, 0, squint_core.map((function (j) {
return (quickest(statements, (squint_core.deref(half_16) + j)) / 8);

}), squint_core.range(k_24)));
squint_core.vreset_BANG_(half_16, (squint_core.deref(half_16) + k_24));
squint_core.vreset_BANG_(out_15, (squint_core.deref(out_15) + (((i_22 === (squint_core.count(squint_core.get(P, "cantus")) - 1))) ? (1) : (squint_core.max(under_1(beats_25), (1.5 * squint_core.get(n_23, "units")))))))
};
return Math.round(squint_core.deref(out_15));

};
var wished = function (P, st, open) {
return l.wish(squint_core.get(l.sounds(st, squint_core.get(squint_core.get(st, "source"), "notes"), squint_core.get(P, "cantus"), squint_core.get(P, "key")), "notes"), squint_core.get(P, "chords"), squint_core.get(P, "T"), open);

};
var opened = function (r) {
return squint_core.mapv((function (k) {
return (squint_core.nth(r, ((2 * k) + 1)) > 0);

}), squint_core.range((squint_core.count(r) / 2)));

};
var question = function (P, statements, pins) {
const pins_1 = ((squint_core.truth_(pins)) ? (pins) : (({})));
const r_2 = rhythm(P, statements, pins_1);
const open_3 = opened(r_2);
const wish_4 = squint_core.reduce((function (a, st) {
if (squint_core.truth_(squint_core.get(st, "refused"))) {
return a} else {
return h.both(a, wished(P, st, open_3))};

}), null, statements);
return ({"chords": squint_core.get(P, "chords"), "key": squint_core.get(P, "key"), "pcs": squint_core.get(P, "pcs"), "last": squint_core.get(P, "last"), "close": squint_core.get(P, "close"), "wish": wish_4, "rhythm": r_2, "pins": pins_1});

};
var likenesses = function (P, st, s, placed) {
const cantus_1 = squint_core.get(P, "cantus");
const at_2 = squint_core.get(st, "at");
const i_3 = l.cantus_at(cantus_1, at_2);
const begins_4 = (((at_2 === 0)) || (!(i_3 === l.cantus_at(cantus_1, (at_2 - 1)))));
const first_step_5 = squint_core.get(squint_core.nth(squint_core.get(s, "notes"), 0), "step");
const last_note_6 = squint_core.get(s, "notes").at(-1);
const j_7 = l.cantus_at(cantus_1, (squint_core.get(s, "end") - 1));
const same_8 = (function (a, b) {
return (squint_core.mod((a - b), 7) === 0);

});
return squint_core.filterv(squint_core.some_QMARK_, [((squint_core.truth_(squint_core.get(st, "turned"))) ? (null) : (({"id": "upright", "why": "the melody the right way up"}))), (((squint_core.get(st, "from") === 0)) ? (({"id": "own-step", "why": "it starts on the note the phrase starts on"})) : (null)), ((squint_core.truth_(((begins_4) ? (same_8(first_step_5, squint_core.get(squint_core.nth(cantus_1, i_3), "step"))) : (begins_4)))) ? (({"id": "meets", "why": "it starts together with a note of the cantus, on that note"})) : (null)), ((squint_core.truth_(same_8(squint_core.get(last_note_6, "step"), squint_core.get(squint_core.nth(cantus_1, j_7), "step")))) ? (({"id": "arrives", "why": "it ends on the note the cantus has then"})) : (null)), ((squint_core.truth_(squint_core.some((function (o) {
if ((squint_core.get(o, "rate") === squint_core.get(st, "rate"))) {
if ((squint_core.get(o, "source-id") === squint_core.get(st, "source-id"))) {
return (squint_core.get(o, "turned") === squint_core.get(st, "turned"))} else {
return false}} else {
return false};

}), placed))) ? (({"id": "answers", "why": "it says again, from another place, what a statement already here says"})) : (null)), ((squint_core.truth_(squint_core.some((function (o) {
if ((squint_core.get(o, "source-id") === squint_core.get(st, "source-id"))) {
return !(squint_core.get(o, "turned") === squint_core.get(st, "turned"))} else {
return false};

}), placed))) ? (({"id": "mirrors", "why": "it turns upside down a statement already here"})) : (null))]);

};
var place = function (P, st, placed, before, K) {
const K_1 = ((squint_core.truth_(K)) ? (K) : (h.counted(before)));
const s_2 = l.sounds(st, squint_core.get(squint_core.get(st, "source"), "notes"), squint_core.get(P, "cantus"), squint_core.get(P, "key"));
const rule_3 = ((squint_core.truth_(squint_core.some((function (o) {
if ((squint_core.get(st, "at") < ends(o))) {
return (squint_core.get(s_2, "end") > squint_core.get(o, "at"))} else {
return false};

}), placed))) ? ("line/over-another") : (l.refusal(s_2, squint_core.get(P, "cantus"), squint_core.get(P, "key"))));
const n_4 = ((squint_core.truth_(rule_3)) ? (0) : ((() => {
const r_5 = rhythm(P, squint_core.conj(placed, st), squint_core.get(before, "pins"));
const open_6 = opened(r_5);
const was_7 = opened(squint_core.get(before, "rhythm"));
const shares_8 = squint_core.some((function (half) {
const and_9_10 = squint_core.nth(open_6, half);
if (squint_core.truth_(and_9_10)) {
if (squint_core.not(squint_core.nth(was_7, half))) {
const lo_11 = (l.HALF * half);
return squint_core.some((function (o) {
if ((squint_core.get(o, "at") < (lo_11 + l.HALF))) {
return (ends(o) > lo_11)} else {
return false};

}), placed);
} else {
return false}} else {
return and_9_10};

}), squint_core.range(squint_core.count(open_6)));
if (squint_core.truth_(shares_8)) {
return squint_core.get(h.stand(question(P, squint_core.conj(placed, st), squint_core.get(before, "pins")), true), "count")} else {
return h.tried(K_1, squint_core.assoc(before, "rhythm", r_5, "wish", h.both(squint_core.get(before, "wish"), wished(P, st, open_6))), (2 * Math.floor((squint_core.get(st, "at") / l.HALF))), squint_core.min(squint_core.get(P, "T"), (2 * Math.ceil((squint_core.get(s_2, "end") / l.HALF)))))};

})()));
return ({"id": l.id_of(st), "from": squint_core.get(st, "from"), "at": squint_core.get(st, "at"), "end": squint_core.get(s_2, "end"), "refused": ((squint_core.truth_(rule_3)) ? (rule_3) : ((((n_4 === 0)) ? ("line/harmony") : (null)))), "count": n_4, "likenesses": ((squint_core.truth_(((squint_core.truth_(rule_3)) ? (rule_3) : ((n_4 === 0))))) ? ([]) : (likenesses(P, st, s_2, placed)))});

};
var places = function (P, form, source, placed, pins, ids) {
const unit_1 = (l.WHOLE / squint_core.get(form, "rate"));
const len_2 = (unit_1 * squint_core.reduce(squint_core._PLUS_, 0, squint_core.map("units", squint_core.get(source, "notes"))));
const grid_3 = (((squint_core.get(form, "rate") === 4)) ? (4) : (2));
const lead_4 = (unit_1 * squint_core.get(source, "upbeat"));
const before_5 = question(P, placed, ((squint_core.truth_(ids)) ? (squint_core.into(({}), squint_core.map_indexed((function (x, id) {
return [x, id];

}), ids))) : (pins)));
const K_6 = h.counted(before_5);
return squint_core.vec(squint_core.lazy((function* () {
for (let G__7 of squint_core.iterable(squint_core.range(7))) {
const from_8 = G__7;
for (let G__9 of squint_core.iterable(squint_core.range(0, (((l.BEAT * squint_core.get(P, "T")) - len_2) + 0.25), unit_1))) {
const at_10 = G__9;
if ((squint_core.mod((at_10 + lead_4), grid_3) === 0)) {
yield place(P, ({"rate": squint_core.get(form, "rate"), "turned": squint_core.get(form, "turned"), "above": squint_core.get(form, "above"), "from": from_8, "at": at_10, "source": source, "source-id": squint_core.get(source, "id")}), placed, before_5, K_6);}
}
}
return null;

})));

};
var starred = function (ps) {
const ok_1 = squint_core.filterv((function (p) {
return (squint_core.get(p, "refused") == null);

}), ps);
const most_2 = squint_core.reduce(squint_core.max, 0, squint_core.map((function (p) {
return squint_core.count(squint_core.get(p, "likenesses"));

}), ok_1));
if ((most_2 < 2)) {
return []} else {
return squint_core.mapv("id", squint_core.filterv((function (p) {
return (squint_core.count(squint_core.get(p, "likenesses")) === most_2);

}), ok_1))};

};
var perfect_QMARK_ = function (a, b, c, d) {
const u_1 = squint_core.mod((a - b), 12);
const x_2 = squint_core.mod((c - d), 12);
if ((u_1 === x_2)) {
if ((((u_1 === 0)) || ((u_1 === 7)))) {
if (!(a === c)) {
return !(b === d)} else {
return false}} else {
return false}} else {
return false};

};
var line_at = function (line, e) {
return squint_core.first(squint_core.filterv((function (n) {
if ((squint_core.get(n, "at") <= e)) {
return ((squint_core.get(n, "at") + squint_core.get(n, "len")) > e)} else {
return false};

}), line));

};
var faults = function (line, above_QMARK_, x, before, now) {
const e_1 = (2 * squint_core.get(x, "slot"));
const a_2 = line_at(line, (e_1 - 1));
const b_3 = line_at(line, e_1);
const end_4 = (e_1 + (2 * squint_core.get(x, "len")));
const while_there_5 = squint_core.filterv((function (n) {
if ((squint_core.get(n, "at") < end_4)) {
return ((squint_core.get(n, "at") + squint_core.get(n, "len")) > e_1)} else {
return false};

}), line);
return squint_core.vec(squint_core.concat(((squint_core.truth_(((squint_core.truth_(before)) ? (((squint_core.truth_(a_2)) ? (b_3) : (a_2))) : (before)))) ? (squint_core.keep((function (i) {
if (squint_core.truth_(perfect_QMARK_(squint_core.get(a_2, "midi"), squint_core.nth(squint_core.nth(before, i), 0), squint_core.get(b_3, "midi"), squint_core.nth(squint_core.nth(now, i), 0)))) {
return ({"rule": "voices/parallel", "voice": i, "at": e_1});
};

}), ((squint_core.truth_(above_QMARK_)) ? ([1, 2, 3]) : ([2, 3])))) : ([])), ((squint_core.truth_(above_QMARK_)) ? ([]) : (squint_core.keep((function (n) {
if ((squint_core.get(n, "midi") < squint_core.nth(squint_core.nth(now, 2), 0))) {
return ({"rule": "voices/crossing", "voice": 2, "at": squint_core.get(n, "at")});
};

}), while_there_5)))));

};
var crossed = function (line, x, now) {
const e_1 = (2 * squint_core.get(x, "slot"));
const end_2 = (e_1 + (2 * squint_core.get(x, "len")));
return squint_core.filterv((function (n) {
const and_3_4 = squint_core.get(n, "inner");
if (squint_core.truth_(and_3_4)) {
if ((squint_core.get(n, "at") < end_2)) {
if (((squint_core.get(n, "at") + squint_core.get(n, "len")) > e_1)) {
return (squint_core.get(n, "midi") < squint_core.nth(squint_core.nth(now, 1), 0))} else {
return false}} else {
return false}} else {
return and_3_4};

}), line);

};
var lacks_QMARK_ = function (line, x, now) {
if (!(squint_core.get(x, "spare") == null)) {
const pc_1 = squint_core.mod((7 * (84 + squint_core.get(x, "spare"))), 12);
const e_2 = (2 * squint_core.get(x, "slot"));
const has_3 = (function (m) {
return (squint_core.mod(m, 12) === pc_1);

});
return squint_core.not((() => {
const or_4_5 = squint_core.some((function (v) {
return has_3(squint_core.nth(v, 0));

}), now);
if (squint_core.truth_(or_4_5)) {
return or_4_5} else {
return squint_core.some((function (n) {
if ((squint_core.get(n, "at") < (e_2 + (2 * squint_core.get(x, "len"))))) {
if (((squint_core.get(n, "at") + squint_core.get(n, "len")) > e_2)) {
return has_3(squint_core.get(n, "midi"))} else {
return false}} else {
return false};

}), line)};

})());
} else {
return false};

};
var bare_QMARK_ = function (line, x, now) {
const e_1 = (2 * squint_core.get(x, "slot"));
const third_2 = squint_core.mod((7 * (84 + squint_core.nth(squint_core.get(x, "tones"), 1))), 12);
const has_3 = (function (m) {
return (squint_core.mod(m, 12) === third_2);

});
const and_4_5 = line_at(line, e_1);
if (squint_core.truth_(and_4_5)) {
if (squint_core.not(squint_core.some((function (i) {
return has_3(squint_core.nth(squint_core.nth(now, i), 0));

}), [0, 2, 3]))) {
return squint_core.not(squint_core.some((function (n) {
if ((squint_core.get(n, "at") >= e_1)) {
if ((squint_core.get(n, "at") < (e_1 + 4))) {
return has_3(squint_core.get(n, "midi"))} else {
return false}} else {
return false};

}), line))} else {
return false}} else {
return and_4_5};

};
var resolving = function (c, after) {
if (squint_core.truth_(((squint_core.truth_(after)) ? ((((squint_core.count(squint_core.get(c, "tones")) === 4)) && ((squint_core.count(squint_core.get(after, "tones")) === 4)))) : (after)))) {
return [[squint_core.nth(squint_core.get(c, "tones"), 3), [-1, -2]], [squint_core.nth(squint_core.get(c, "tones"), 1), ((((squint_core.nth(squint_core.get(c, "tones"), 0) - squint_core.nth(squint_core.get(after, "tones"), 0)) === 1)) ? ([1, -4, -1]) : ([1, -4, 2, -2]))]];
};

};
var spans_of = function (P, ids) {
const or_1_2 = squint_core.get(P, "spans");
if (squint_core.truth_(or_1_2)) {
return or_1_2} else {
return h.spans(squint_core.get(P, "key"), squint_core.get(P, "chords"), ids)};

};
var laid_out = function (P, statements, ids) {
const map___1_3 = P;
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const key_5 = squint_core.get(map___1_4, "key");
const cantus_6 = squint_core.get(map___1_4, "cantus");
const T_7 = squint_core.get(map___1_4, "T");
const cs_8 = squint_core.get(map___1_4, "chords");
const by_9 = squint_core.into(({}), squint_core.map((function (c) {
return [squint_core.get(c, "id"), c];

}), cs_8));
const sp_10 = spans_of(P, ids);
const tones_11 = (function (i) {
return squint_core.get(squint_core.get(by_9, squint_core.get(squint_core.nth(sp_10, i), "id")), "tones");

});
const chords_12 = squint_core.vec(squint_core.map_indexed((function (i, c) {
const r_13 = ((((i + 1) < squint_core.count(sp_10))) ? (resolving(({"tones": tones_11(i)}), ({"tones": tones_11((i + 1))}))) : (null));
const G__29_14 = squint_core.assoc(c, "tones", tones_11(i));
if (squint_core.truth_(r_13)) {
return squint_core.assoc(G__29_14, "resolves", r_13)} else {
return G__29_14};

}), sp_10));
const inside_15 = squint_core.get(P, "inside");
const led_16 = ((squint_core.truth_(inside_15)) ? (squint_core.mapv((function (x, id) {
const in$_17 = squint_core.nth(inside_15, x);
if (squint_core.truth_(((squint_core.truth_(in$_17)) ? ((h.lean(squint_core.get(by_9, id), squint_core.get(in$_17, "pcs")) === "second")) : (in$_17)))) {
return squint_core.get(in$_17, "midis").at(-1)} else {
return squint_core.nth(squint_core.get(P, "midis"), x)};

}), squint_core.range(T_7), squint_core.mapv((function (x) {
return squint_core.get(sp_10.findLast((function (c) {
return (squint_core.get(c, "slot") <= x);

})), "id");

}), squint_core.range(T_7)))) : (null));
const quick_18 = ((squint_core.truth_(((squint_core.truth_(inside_15)) ? (squint_core.some(squint_core.identity, inside_15)) : (inside_15)))) ? (squint_core.get(P, "quick")) : (null));
const notes_19 = ((squint_core.truth_(led_16)) ? (squint_core.mapv((function (m) {
return ({"midi": m, "quarters": 1, "strong": []});

}), led_16)) : (squint_core.mapv((function (n) {
return ({"midi": squint_core.get(n, "midi"), "quarters": (4 * squint_core.get(n, "units")), "strong": []});

}), cantus_6)));
const slots_20 = squint_core.vec(squint_core.mapcat((function (p__30) {
const vec___21_24 = p__30;
const i_25 = squint_core.nth(vec___21_24, 0, null);
const n_26 = squint_core.nth(vec___21_24, 1, null);
return squint_core.mapv((function (k) {
return ({"midi": squint_core.get(n_26, "midi"), "note": i_25, "first": (k === 0), "strong": (squint_core.mod(k, 2) === 0), "weak": false});

}), squint_core.range(squint_core.get(n_26, "quarters")));

}), squint_core.map_indexed(squint_core.vector, notes_19)));
const sung_27 = squint_core.vec(squint_core.map_indexed((function (i, st) {
return ({"above": squint_core.get(st, "above"), "notes": squint_core.mapv((function (n) {
return squint_core.assoc(n, "kind", `${"line line-"}${i??''}`);

}), l.sung(squint_core.get(l.sounds(st, squint_core.get(squint_core.get(st, "source"), "notes"), cantus_6, key_5), "notes"), ids, cs_8, key_5))});

}), statements));
const over_28 = squint_core.vec(squint_core.mapcat("notes", squint_core.filterv("above", sung_27)));
const under_29 = squint_core.vec(squint_core.mapcat("notes", squint_core.filterv((function (x) {
return squint_core.not(squint_core.get(x, "above"));

}), sung_27)));
const both_30 = squint_core.vec(squint_core.concat(under_29, over_28));
return ({"slots": slots_20, "hear": (function (x, before, now) {
return (((squint_core.truth_(quick_18)) ? ((300 * (squint_core.count(crossed(quick_18, x, now)) + ((squint_core.truth_(squint_core.get(line_at(quick_18, ((2 * squint_core.get(x, "slot")) - 1)), "inner"))) ? (squint_core.count(faults(quick_18, true, x, before, now))) : (0))))) : (0)) + (300 * squint_core.count(faults(over_28, true, x, before, now))) + (300 * squint_core.count(faults(under_29, false, x, before, now))) + ((squint_core.truth_(bare_QMARK_(under_29, x, now))) ? (40) : (0)) + ((squint_core.truth_(lacks_QMARK_(both_30, x, now))) ? (30) : (0)));

}), "with": (function (c, i) {
return squint_core.assoc(c, "bass", squint_core.nth(squint_core.get(c, "tones"), i), "spare", (((i === 0)) ? (squint_core.nth(squint_core.get(c, "tones"), 2)) : (null)));

}), "notes": notes_19, "chords": chords_12, "pass": squint_core.mapv((function (_) {
return false;

}), slots_20), "over": over_28, "quick": quick_18, "under": under_29});

};
var set_voices = function (BH, P, statements, ids, bass) {
const T_3 = squint_core.get(P, "T");
const map___1_4 = laid_out(P, statements, ids);
const map___1_5 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_4))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_4))) ? (map___1_4) : (squint_core.seq_to_map_for_destructuring(map___1_4)))) : (map___1_4));
const L_6 = map___1_5;
const notes_7 = squint_core.get(map___1_5, "notes");
const slots_8 = squint_core.get(map___1_5, "slots");
const pass_9 = squint_core.get(map___1_5, "pass");
const over_10 = squint_core.get(map___1_5, "over");
const under_11 = squint_core.get(map___1_5, "under");
const with$_12 = squint_core.get(map___1_5, "with");
const hear_13 = squint_core.get(map___1_5, "hear");
const quick_14 = squint_core.get(map___1_5, "quick");
const chords_15 = squint_core.vec(squint_core.map_indexed((function (i, c) {
if (squint_core.truth_(bass)) {
return squint_core.assoc(with$_12(c, squint_core.nth(bass, i)), "label", b.figured(squint_core.get(c, "label"), squint_core.nth(bass, i)))} else {
return c};

}), squint_core.get(L_6, "chords")));
const setting_16 = v.chorale(BH, chords_15, slots_8, pass_9, ((squint_core.truth_(bass)) ? (squint_core.into(({}), squint_core.map((function (i) {
return [`${(i + 1)}`, "root"];

}), squint_core.range(squint_core.count(chords_15))))) : (({}))), hear_13);
const ls_17 = score.lines(notes_7, chords_15, setting_16, "chorale");
const chord_at_18 = (function (e) {
return chords_15.findLastIndex((function (c) {
return ((2 * squint_core.get(c, "slot")) <= e);

}));

});
const said_19 = (function (ns) {
return squint_core.mapv((function (n) {
return squint_core.assoc(n, "chord", chord_at_18(squint_core.get(n, "at")), "tie", false);

}), squint_core.sort_by("at", ns));

});
const without_20 = (function (line, ns) {
return squint_core.reduce((function (acc, n) {
const from_21 = squint_core.get(n, "at");
const to_22 = (from_21 + squint_core.get(n, "len"));
return squint_core.vec(squint_core.mapcat((function (x) {
const a_23 = squint_core.get(x, "at");
const b_24 = (a_23 + squint_core.get(x, "len"));
if ((((b_24 <= from_21)) || ((a_23 >= to_22)))) {
return [x]} else {
return squint_core.filterv(squint_core.some_QMARK_, [(((a_23 < from_21)) ? (squint_core.assoc(x, "len", (from_21 - a_23))) : (null)), (((b_24 > to_22)) ? (squint_core.assoc(x, "at", to_22, "len", (b_24 - to_22), "tie", false)) : (null))])};

}), acc));

}), line, ns);

});
const rests_25 = (function (ns) {
const out_26 = [];
const end_27 = (l.BEAT * T_3);
let i_28 = 0;
let e_29 = 0;
while(true){
if ((i_28 < squint_core.count(ns))) {
const n_30 = squint_core.nth(ns, i_28);
if ((squint_core.get(n_30, "at") > e_29)) {
out_26.push(({"at": e_29, "len": (squint_core.get(n_30, "at") - e_29), "midi": null, "chord": 0}))};
out_26.push(n_30);
let G__31 = (i_28 + 1);
let G__32 = (squint_core.get(n_30, "at") + squint_core.get(n_30, "len"));
i_28 = G__31;
e_29 = G__32;
continue;
} else {
if ((e_29 < end_27)) {
out_26.push(({"at": e_29, "len": (end_27 - e_29), "midi": null, "chord": 0}))}};break;
}
;
return out_26;

});
const vs_33 = squint_core.get(setting_16, "voices");
const xs_34 = squint_core.get(setting_16, "spans");
const top_35 = ((!(quick_14 == null)) ? (squint_core.mapv((function (n) {
const k_36 = chord_at_18(squint_core.get(n, "at"));
const c_37 = squint_core.nth(chords_15, k_36);
const f_38 = squint_core.first(squint_core.filterv((function (f) {
return (squint_core.mod((7 * (84 + f)), 12) === squint_core.mod(squint_core.get(n, "midi"), 12));

}), squint_core.get(c_37, "tones")));
return ({"at": squint_core.get(n, "at"), "len": squint_core.get(n, "len"), "midi": squint_core.get(n, "midi"), "fifths": ((!(f_38 == null)) ? (f_38) : (l.named(squint_core.get(n, "midi"), w.read_name(squint_core.nth(squint_core.get(c_37, "id").split("."), 0))))), "chord": k_36, "tie": false, "kind": ((squint_core.truth_(squint_core.get(n, "inner"))) ? ("inner") : (null))});

}), quick_14)) : (squint_core.nth(ls_17, 0)));
return ({"ids": ids, "chords": chords_15, "setting": setting_16, "back": h.going_back(ids), "lines": ((squint_core.truth_(vs_33)) ? (squint_core.vec(squint_core.concat([top_35, squint_core.vec(squint_core.sort_by("at", squint_core.concat(without_20(squint_core.nth(ls_17, 1), under_11), said_19(under_11)))), squint_core.nth(ls_17, 2), squint_core.nth(ls_17, 3)], ((squint_core.truth_(squint_core.seq(over_10))) ? ([rests_25(said_19(over_10))]) : ([]))))) : (squint_core.vec(squint_core.concat([top_35], ((squint_core.truth_(squint_core.seq(under_11))) ? ([rests_25(said_19(under_11))]) : ([])), ((squint_core.truth_(squint_core.seq(over_10))) ? ([rests_25(said_19(over_10))]) : ([])))))), "over": Boolean(squint_core.seq(over_10)), "warnings": ((squint_core.truth_(vs_33)) ? (squint_core.vec(squint_core.mapcat((function (k) {
const before_39 = (((k > 0)) ? ((() => {
const u_40 = squint_core.nth(vs_33, (k - 1)).slice();
return u_40;

})()) : (null));
return squint_core.concat(faults(over_10, true, squint_core.nth(xs_34, k), before_39, squint_core.nth(vs_33, k)), faults(under_11, false, squint_core.nth(xs_34, k), before_39, squint_core.nth(vs_33, k)));

}), squint_core.range(squint_core.count(xs_34))))) : ([]))});

};
var staves = function (r) {
const n_1 = squint_core.count(squint_core.get(r, "lines"));
const voiced_2 = Boolean(squint_core.get(squint_core.get(r, "setting"), "voices"));
if (squint_core.truth_(voiced_2)) {
if (squint_core.truth_(squint_core.get(r, "over"))) {
return [[4], [0, 1], [2, 3]]} else {
return [[0], [1], [2, 3]]}} else {
return squint_core.vec(squint_core.reverse(squint_core.mapv((function (i) {
return [i];

}), squint_core.range(n_1))))};

};
var mei = function (r) {
return score.mei(squint_core.get(r, "lines"), ((squint_core.truth_(squint_core.seq(squint_core.get(r, "passing")))) ? (squint_core.vec(squint_core.sort_by("slot", squint_core.concat(squint_core.get(r, "chords"), squint_core.map((function (k) {
return ({"slot": squint_core.get(k, "at"), "label": `${"("}${squint_core.get(k, "name")??''}${")"}`});

}), squint_core.get(r, "passing")))))) : (squint_core.get(r, "chords"))), staves(r), squint_core.assoc((() => {
const or_1_2 = squint_core.get(r, "meter");
if (squint_core.truth_(or_1_2)) {
return or_1_2} else {
return ({"beats": 4, "upbeat": 0})};

})(), "compound", [3, 6].includes(squint_core.get(r, "per"))));

};
var heard = function (r) {
return squint_core.vec(squint_core.mapcat((function (p__31) {
const vec___1_4 = p__31;
const k_5 = squint_core.nth(vec___1_4, 0, null);
const line_6 = squint_core.nth(vec___1_4, 1, null);
const out_7 = [];
for (let G__8 of squint_core.iterable(line_6)) {
const n_9 = G__8;
if (!(squint_core.get(n_9, "midi") == null)) {
const had_10 = out_7.at(-1);
const moves_11 = (() => {
const or_12_13 = squint_core.get(n_9, "kind");
if (squint_core.truth_(or_12_13)) {
return or_12_13} else {
return ""};

})().startsWith("motive");
const mine_14 = (() => {
const and_15_16 = Boolean(squint_core.get(n_9, "kind"));
if (squint_core.truth_(and_15_16)) {
return squint_core.not(moves_11)} else {
return and_15_16};

})();
if (squint_core.truth_(((squint_core.truth_(had_10)) ? (((squint_core.not(mine_14)) && ((() => {
const and_17_18 = ((squint_core.not(moves_11)) || (squint_core.get(n_9, "tie")));
if (squint_core.truth_(and_17_18)) {
if (squint_core.not(squint_core.get(had_10, "line"))) {
if (squint_core.not((() => {
const and_19_20 = squint_core.get(had_10, "moves");
if (squint_core.truth_(and_19_20)) {
return squint_core.not(squint_core.get(n_9, "tie"))} else {
return and_19_20};

})())) {
if ((k_5 > 0)) {
if ((squint_core.get(had_10, "midi") === squint_core.get(n_9, "midi"))) {
return (Math.abs(((squint_core.get(had_10, "at") + squint_core.get(had_10, "len")) - (squint_core.get(n_9, "at") / 2))) < 0.001)} else {
return false}} else {
return false}} else {
return false}} else {
return false}} else {
return and_17_18};

})()))) : (had_10)))) {
(had_10["len"] = (squint_core.get(had_10, "len") + (squint_core.get(n_9, "len") / 2)))} else {
out_7.push(({"midi": squint_core.get(n_9, "midi"), "at": (squint_core.get(n_9, "at") / 2), "len": (squint_core.get(n_9, "len") / 2), "voice": k_5, "line": mine_14, "moves": moves_11}))}}
};
return out_7;

}), squint_core.map_indexed(squint_core.vector, squint_core.get(r, "lines"))));

};
var basses = function (P, ids, style, fixed, sung) {
const by_1 = squint_core.into(({}), squint_core.map((function (c) {
return [squint_core.get(c, "id"), c];

}), squint_core.get(P, "chords")));
const cs_2 = spans_of(P, ids);
const xs_3 = squint_core.mapv((function (c) {
return ({"id": squint_core.get(c, "id"), "pcs": squint_core.get(squint_core.get(by_1, squint_core.get(c, "id")), "pcs"), "at": squint_core.get(c, "slot"), "mode": squint_core.get(squint_core.get(by_1, squint_core.get(c, "id")), "mode"), "close": squint_core.get(c, "close")});

}), cs_2);
const held_4 = ({});
for (let G__5 of squint_core.iterable(Object.entries(((squint_core.truth_(fixed)) ? (fixed) : (({})))))) {
const vec___6_9 = G__5;
const x_10 = squint_core.nth(vec___6_9, 0, null);
const at_11 = squint_core.nth(vec___6_9, 1, null);
const vec___12_15 = at_11.split(":");
const id_16 = squint_core.nth(vec___12_15, 0, null);
const note_17 = squint_core.nth(vec___12_15, 1, null);
const k_18 = xs_3.findLastIndex((function (y) {
return (squint_core.get(y, "at") <= Number(x_10));

}));
if ((id_16 === squint_core.get(squint_core.nth(xs_3, k_18), "id"))) {
(held_4[k_18] = Number(note_17))}
};
return b.world(xs_3, squint_core.get(P, "pcs"), squint_core.get(squint_core.get(P, "key"), "mode"), ((squint_core.truth_(style)) ? (style) : ("preludes")), held_4, sung);

};
var sung_basses = function (BH, P, statements, ids, style, fixed) {
const map___1_3 = laid_out(P, statements, ids);
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const chords_5 = squint_core.get(map___1_4, "chords");
const slots_6 = squint_core.get(map___1_4, "slots");
const pass_7 = squint_core.get(map___1_4, "pass");
const with$_8 = squint_core.get(map___1_4, "with");
const hear_9 = squint_core.get(map___1_4, "hear");
const able_10 = (function (limit) {
return v.singable(BH, chords_5, slots_6, pass_7, with$_8, hear_9, limit);

});
const clean_11 = able_10(300);
const low_12 = basses(P, ids, style, fixed, clean_11);
if ((squint_core.get(low_12, "count") > 0)) {
return ({"low": low_12, "sung": "clean"})} else {
const sung_13 = able_10(Infinity);
const tones_14 = (function (k) {
return squint_core.range(squint_core.count(squint_core.get(squint_core.nth(chords_5, k), "tones")));

});
const stuck_15 = squint_core.mapv((function (k) {
return squint_core.not(squint_core.some((function (i) {
return squint_core.some((function (j) {
return clean_11(k, i, j);

}), tones_14((k + 1)));

}), tones_14(k)));

}), squint_core.range((squint_core.count(chords_5) - 1)));
const low_16 = basses(P, ids, style, fixed, (function (k, i, j) {
if (squint_core.truth_(squint_core.nth(stuck_15, k))) {
return sung_13(k, i, j)} else {
return clean_11(k, i, j)};

}));
const low_17 = (((squint_core.get(low_16, "count") > 0)) ? (low_16) : (basses(P, ids, style, fixed, sung_13)));
if ((squint_core.get(low_17, "count") > 0)) {
return ({"low": low_17, "sung": "with a fault"})} else {
return ({"low": basses(P, ids, style, fixed, null), "sung": null})};
};

};
var compose = function (BH, P, statements, pins, number, likeliest, seed, under) {
const map___1_3 = ((squint_core.truth_(under)) ? (under) : (({})));
const map___1_4 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___1_3))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___1_3))) ? (map___1_3) : (squint_core.seq_to_map_for_destructuring(map___1_3)))) : (map___1_3));
const style_5 = squint_core.get(map___1_4, "style");
const fixed_6 = squint_core.get(map___1_4, "fixed");
const W_7 = h.world(question(P, statements, with_chords(pins, fixed_6)));
const n_8 = ((squint_core.truth_(squint_core.seq(squint_core.get(W_7, "numbers")))) ? (squint_core.get(squint_core.reduce((function (a, b) {
if ((Math.abs((squint_core.get(b, "number") - number)) < Math.abs((squint_core.get(a, "number") - number)))) {
return b} else {
return a};

}), squint_core.get(W_7, "numbers")), "number")) : (null));
const rnd_9 = h.random(seed);
const cost_10 = (function (r) {
if ((r == null)) {
return Infinity} else {
if (squint_core.truth_(squint_core.get(squint_core.get(r, "setting"), "voices"))) {
return squint_core.count(squint_core.get(r, "warnings"))} else {
return 1000000}};

});
const seen_11 = (new Set());
if (squint_core.truth_(n_8)) {
let i_12 = 0;
let best_13 = null;
while(true){
const ids_16 = h.way(W_7, n_8, ((squint_core.truth_(likeliest)) ? ((i_12 < 12)) : (likeliest)), rnd_9);
const map___14_17 = sung_basses(BH, P, statements, ids_16, style_5, fixed_6);
const map___14_18 = ((squint_core.truth_(squint_core.sequential_QMARK_(map___14_17))) ? (((squint_core.truth_(squint_core.vector_QMARK_(map___14_17))) ? (map___14_17) : (squint_core.seq_to_map_for_destructuring(map___14_17)))) : (map___14_17));
const low_19 = squint_core.get(map___14_18, "low");
const sung_20 = squint_core.get(map___14_18, "sung");
const bass_21 = b.draw(low_19, rnd_9);
const it_22 = `${ids_16.join("|")??''}${bass_21??''}`;
const again_23 = seen_11.has(it_22);
const __24 = seen_11.add(it_22);
const r_25 = ((squint_core.truth_(((squint_core.truth_(again_23)) ? (again_23) : ((((bass_21 == null)) && (best_13)))))) ? (null) : (squint_core.assoc(set_voices(BH, P, statements, ids_16, bass_21), "bass", bass_21, "basses", low_19, "sung", sung_20, "number", n_8, "numbers", squint_core.get(W_7, "numbers"), "total", squint_core.get(W_7, "total"))));
const best_26 = (((cost_10(r_25) < cost_10(best_13))) ? (r_25) : (best_13));
if (squint_core.truth_((((cost_10(best_26) === 0)) || ((() => {
const or_27_28 = ((squint_core.truth_(likeliest)) ? ((((i_12 === 11)) && ((cost_10(best_26) < 1000000)))) : (likeliest));
if (squint_core.truth_(or_27_28)) {
return or_27_28} else {
return (i_12 === 35)};

})())))) {
return squint_core.assoc(best_26, "tried", (i_12 + 1))} else {
let G__29 = (i_12 + 1);
let G__30 = best_26;
i_12 = G__29;
best_13 = G__30;
continue;
};
;break;
}
;
};

};
var claim = function (rule, at, why, more) {
return squint_core.merge(({"claim": "prelude/choice", "rule": rule, "by": "engine", "at": [at], "why": why}), more);

};
var system = function (BH, p) {
return ({"id": "own-melody", "title": "A phrase and its own melody", "given": ({"phrase": squint_core.get(p, "id"), "key": squint_core.get(p, "key")}), "moment": null, "pins": true, "topoi": forms, "run": (function (o) {
const pins_1 = (() => {
const or_2_3 = squint_core.get(o, "pins");
if (squint_core.truth_(or_2_3)) {
return or_2_3} else {
return ({})};

})();
const off_4 = (() => {
const or_5_6 = squint_core.get(o, "off");
if (squint_core.truth_(or_5_6)) {
return or_5_6} else {
return []};

})();
const P_7 = phrase(p, pins_1[0]);
const src_8 = source(P_7, p);
const cells_9 = squint_core.vec(squint_core.mapcat((function (f) {
if (squint_core.truth_(off_4.includes(squint_core.get(f, "id")))) {
return []} else {
return squint_core.mapv((function (c) {
return squint_core.assoc(c, "topos", squint_core.get(f, "id"));

}), places(P_7, f, src_8, [], ({}), null))};

}), forms));
const fit_10 = squint_core.filterv((function (c) {
return (squint_core.get(c, "refused") == null);

}), cells_9);
const stars_11 = starred(cells_9);
const want_12 = pins_1[1];
const best_13 = ((squint_core.truth_(want_12)) ? (want_12) : ((() => {
const or_14_15 = squint_core.first(stars_11);
if (squint_core.truth_(or_14_15)) {
return or_14_15} else {
return squint_core.get(squint_core.first(fit_10), "id")};

})()));
const cell_16 = squint_core.first(squint_core.filterv((function (c) {
return (squint_core.get(c, "id") === best_13);

}), cells_9));
const st_17 = ((squint_core.truth_(best_13)) ? (squint_core.assoc(statement(best_13, [src_8]), "refused", squint_core.get(cell_16, "refused"))) : (null));
const T_18 = squint_core.get(P_7, "T");
const between_19 = (function (lo, hi) {
return squint_core.into(({}), squint_core.keep((function (p__32) {
const vec___20_23 = p__32;
const k_24 = squint_core.nth(vec___20_23, 0, null);
const x_25 = squint_core.nth(vec___20_23, 1, null);
if ((((Number(k_24) >= lo)) && ((Number(k_24) < hi)))) {
return [(Number(k_24) - lo), x_25];
};

}), Object.entries(pins_1)));

});
const bp_26 = between_19((2 + T_18), (2 + T_18 + T_18));
const hp_27 = with_chords(between_19(2, (2 + T_18)), bp_26);
const q_28 = question(P_7, ((squint_core.truth_(st_17)) ? ([st_17]) : ([])), hp_27);
const all_29 = squint_core.get(h.stand(q_28, false), "through");
const r_30 = compose(BH, P_7, ((squint_core.truth_(st_17)) ? ([st_17]) : ([])), hp_27, usual_number(P_7, ((squint_core.truth_(st_17)) ? ([st_17]) : ([]))), false, (() => {
const or_31_32 = squint_core.get(o, "seed");
if (squint_core.truth_(or_31_32)) {
return or_31_32} else {
return 1};

})(), ({"fixed": bp_26}));
const shown_33 = (function (c, no) {
return ({"id": squint_core.get(c, "id"), "label": squint_core.get(c, "id"), "topos": squint_core.get(c, "topos"), "futures": squint_core.get(c, "count"), "claims": ((squint_core.truth_(no)) ? ([claim(squint_core.get(c, "refused"), ["line", squint_core.get(c, "id")], squint_core.get(rule_words, squint_core.get(c, "refused")), ({"refused": true}))]) : (squint_core.mapv((function (x) {
return claim(`${"likeness/"}${squint_core.get(x, "id")??''}`, ["line", squint_core.get(c, "id")], squint_core.get(x, "why"), ({"odds": 1}));

}), squint_core.get(c, "likenesses"))))});

});
const stays_34 = ((squint_core.truth_(squint_core.get(cell_16, "refused"))) ? (shown_33(cell_16, false)) : (null));
return squint_core.vec(squint_core.concat([({"step": "close", "place": ({"id": "close", "label": "the close"}), "chosen": squint_core.get(squint_core.get(P_7, "close"), "id"), "by": ((squint_core.truth_(pins_1[0])) ? ("musician") : ("engine")), "why": `${squint_core.get(squint_core.get(P_7, "close"), "n")??''}${" of Bach's phrases that end on this note"}`, "remain": squint_core.count(squint_core.get(P_7, "closes")), "refused": [], "alternatives": squint_core.mapv((function (c) {
return ({"id": squint_core.get(c, "id"), "label": squint_core.get(c, "id"), "topos": null, "claims": [claim("close/share", ["close"], `${squint_core.get(c, "n")??''}${" of Bach's phrases that end on this note"}`, ({"odds": squint_core.get(c, "n")}))]});

}), squint_core.get(P_7, "closes"))}), (() => {
const alts_35 = ((squint_core.truth_(stays_34)) ? (squint_core.conj(squint_core.mapv((function (_PERCENT_1) {
return shown_33(_PERCENT_1, false);

}), fit_10), stays_34)) : (squint_core.mapv((function (_PERCENT_1) {
return shown_33(_PERCENT_1, false);

}), fit_10)));
const G__33_36 = ({"step": "line", "place": ({"id": "line", "label": "the line"}), "chosen": ((squint_core.truth_(best_13)) ? (best_13) : (null)), "by": ((squint_core.truth_(want_12)) ? ("musician") : ("engine")), "why": ((squint_core.truth_(cell_16)) ? (((squint_core.truth_(squint_core.seq(squint_core.get(cell_16, "likenesses")))) ? (squint_core.mapv("why", squint_core.get(cell_16, "likenesses")).join("; ")) : ("fixed"))) : ("no place for the line")), "remain": squint_core.count(alts_35), "alternatives": alts_35, "refused": squint_core.mapv((function (_PERCENT_1) {
return shown_33(_PERCENT_1, true);

}), squint_core.filterv((function (c) {
const and_37_38 = squint_core.get(c, "refused");
if (squint_core.truth_(and_37_38)) {
return !(squint_core.get(c, "id") === want_12)} else {
return and_37_38};

}), cells_9))});
if (squint_core.truth_(stays_34)) {
return ({...G__33_36,["warning"]:squint_core.get(rule_words, squint_core.get(cell_16, "refused"))})} else {
return G__33_36};

})()], squint_core.map_indexed((function (x, as) {
return ({"step": "harmony", "place": ({"id": `${x??''}`, "label": `${"quarter "}${(x + 1)}`}), "chosen": ((squint_core.truth_(r_30)) ? (squint_core.nth(squint_core.get(r_30, "ids"), x)) : (null)), "by": ((squint_core.truth_(hp_27[x])) ? ("musician") : ("engine")), "why": "drawn, each way as often as the steps it is made of in Bach", "remain": squint_core.count(as), "refused": [], "alternatives": squint_core.mapv((function (a) {
return ({"id": squint_core.get(a, "id"), "label": squint_core.get(a, "id"), "topos": null, "futures": squint_core.get(a, "count"), "claims": [claim("harmony/steps", ["quarter", x], "the share of the likelihood that passes through it", ({"odds": squint_core.get(a, "mass")}))]});

}), as)});

}), all_29), ((squint_core.truth_(((squint_core.truth_(r_30)) ? (squint_core.get(r_30, "bass")) : (r_30)))) ? (squint_core.map((function (x) {
const k_39 = squint_core.get(squint_core.get(r_30, "basses"), "xs").findLastIndex((function (y) {
return (squint_core.get(y, "at") <= x);

}));
const c_40 = squint_core.nth(squint_core.get(squint_core.get(r_30, "basses"), "xs"), k_39);
const as_41 = squint_core.nth(squint_core.get(squint_core.get(r_30, "basses"), "through"), k_39);
const at_42 = (function (i) {
return `${squint_core.get(c_40, "id")??''}${":"}${i??''}`;

});
return ({"step": "bass", "place": ({"id": `bass-${x??''}`, "label": `${"the bass of quarter "}${(x + 1)}`}), "chosen": at_42(squint_core.nth(squint_core.get(r_30, "bass"), k_39)), "by": ((squint_core.truth_(bp_26[x])) ? ("musician") : ("engine")), "why": "drawn, as often as Bach's Orgelbüchlein has this note of the chord in the bass, and goes on so", "remain": squint_core.count(as_41), "refused": [], "alternatives": squint_core.mapv((function (a) {
return ({"id": at_42(squint_core.get(a, "note")), "label": b.figured(h.label(squint_core.get(c_40, "id")), squint_core.get(a, "note")), "topos": null, "futures": squint_core.get(a, "count"), "claims": [claim("bass/counted", ["quarter", x], "the share of the likelihood that passes through it", ({"odds": squint_core.get(a, "mass")}))]});

}), as_41)});

}), squint_core.range(T_18))) : ([]))));

})});

};

export { corpus_key, phrase, place, starred, forms, faults, heard, with_chords, sung_basses, set_voices, basses, mei, off_beat, likenesses, question, statement, chorale_phrase, rule_words, compose, source, rhythm, loadMelodies, usual_number, places, staves, system, chorales }
