// SPDX-License-Identifier: MPL-2.0
// Study 103: does Study 61's reduction find the levels written by hand in recipes.edn? Every level of the reduction against the two that
// simplify the tune (frame, sighs), beat by beat: how many beats have the note the hand wrote. node studies/103-workshop/tools/levels.mjs
import { reduceNotes, eventsOf } from "../../61-reduction/kairotic/reduction.mjs";
import { readEdn, readText } from "../../75-voice/kairotic/edn.mjs";
import * as S from "../kairotic/score.mjs";
import { level } from "../kairotic/workshop.mjs";

const at = (f) => readText(new URL(f, import.meta.url));
const work = S.readMei(await at("../works/op5-2-allegro.mei")), recipe = readEdn(await at("../recipes.edn")).ladder, [from, to] = recipe.bars;
const all = S.sounding(S.bars(work, from, to)).filter((n) => !n.grace);
// (the reduction counts in halves, 32 to a bar: a bar of three beats is laid as 8 + 8 + 16, and a triplet at 1 and 3 of its beat)
const place = (q) => { const bar = Math.floor(q / 3 + 1e-6), t = q - 3 * bar, k = Math.floor(t + 1e-6), f = t - k; return 32 * bar + 8 * k + (f < 0.1 ? 0 : f < 0.4 ? 1 : f < 0.6 ? 3 : 5); };
const note = (n, voice, on = n.on, end = n.on + n.dur) => ({ id: `${n.id}/${n.midi}`, pitch: n.name, voice, on: place(on), dur: place(end) - place(on) });
const last = 3 * (to - from), tune = all.filter((n) => n.staff === 0 && n.on <= last).map((n) => note(n, "tune"));
const low = all.filter((n) => n.staff === 2 && n.on < last && !all.some((o) => o.staff === 2 && o.on === n.on && o.midi < n.midi));
const bass = low.map((n, i) => note(n, "bass", n.on, low[i + 1]?.on ?? last)), right = all.filter((n) => n.staff === 1 && n.on < last), of3 = (n) => Math.round(n.on * 3) % 3;
const textures = { "tune and bass": [], "arpeggios as written": right.map((n) => note(n, `r${of3(n)}`)), "arpeggios as chords": right.map((n) => note(n, `r${of3(n)}`, Math.floor(n.on + 1e-6), Math.floor(n.on + 1e-6) + 1)) };
const beats = Array.from({ length: last + 1 }, (_, i) => i);
const hand = recipe.levels.slice(0, 2).map((l, k) => { const ns = S.sounding(level(work, recipe, k)).filter((n) => n.staff === 0); return { id: l.id, at: beats.map((b) => ns.find((n) => n.on <= b && b < n.on + n.dur)?.name) }; });
const found = (events, names) => { const said = beats.filter((b) => names[b]); return `${said.filter((b) => events.some((e) => e.voice === "tune" && e.on <= place(b) && place(b) < e.on + e.dur && e.pitch === names[b])).length}/${said.length}`; };
for (const [name, more] of Object.entries(textures)) for (const economy of [0, 1]) {
  const notes = [...tune, ...bass, ...more].sort((a, b) => a.on - b.on), r = reduceNotes(notes, { per: 32, economy, maxSpread: 6 });
  console.log(`${name}, economy ${economy}`);
  r.levels.forEach((path, i) => { const e = eventsOf(path); console.log(`  level ${i}: ${hand.map((h) => `${h.id} ${found(e, h.at)}`).join(" · ")}`); });
}
