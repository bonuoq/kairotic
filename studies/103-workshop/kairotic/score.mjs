// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 103 · workshop: a passage of a work as data, read from its MEI, and any exercise written as MEI.
//
//   a score    {fifths, meter: [3 4], first (its first bar), staves: [{name, clef, bars: [[event …] …]}]}
//   an event   {id, bar, t (crotchets into the bar), dur (crotchets), notes: ["Bb3" …] (none: a rest), grace, tie, artic, trill,
//              slur: [end id …]}
//
// The reader knows the MEI this study writes (one element, one tag; ids that say where an event is), not every MEI: the
// app's own reader is kairotic.mei. Pure: no page, no clock.
import { midiOf, stepOf, transpose } from "../../81-exercises/kairotic/exercise.mjs";
export { midiOf, stepOf, transpose };

const EPS = 1e-6, near = (a, b) => Math.abs(a - b) < EPS;
/** A time as short as it can be written: 2.5, 1.333. */
export const num = (x) => String(Math.round(x * 1000) / 1000);
/** A time read back: thirds are thirds again, and sixteenths of a crotchet stay. */
const time = (x) => Math.round(Number(x) * 48) / 48;

// ── reading ──
const attrs = (s) => Object.fromEntries([...s.matchAll(/([\w.:]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
const ALT = { s: "#", f: "b", n: "", ss: "##", ff: "bb" };
/** A MEI text → a score. An accidental holds to the end of its bar, as in print, unless accid.ges says what sounds. */
export function readMei(text) {
  const src = text.replace(/<!--[\s\S]*?-->/g, ""), def = attrs(/<scoreDef([^>]*)>/.exec(src)[1]);
  const sig = /^(\d)([sf])$/.exec(def.keysig || ""), fifths = sig ? Number(sig[1]) * (sig[2] === "s" ? 1 : -1) : 0;
  const signed = Object.fromEntries((fifths < 0 ? "BEADGCF" : "FCGDAEB").slice(0, Math.abs(fifths)).split("").map((l) => [l, fifths < 0 ? "b" : "#"]));
  const staves = [...src.matchAll(/<staffDef([^>]*)>/g)].map((m) => { const a = attrs(m[1]); return { n: a.n, clef: a["clef.shape"] + a["clef.line"], clefs: {}, bars: [] }; });
  const bars = [...src.matchAll(/<measure([^>]*)>([\s\S]*?)<\/measure>/g)].map((m) => ({ bar: Number(attrs(m[1]).n), body: m[2] }));
  const byId = new Map();
  for (const { bar, body } of bars) for (const m of body.matchAll(/<staff n="(\d+)">([\s\S]*?)<\/staff>/g)) {
    const staff = staves.find((s) => s.n === m[1]), evs = [], acc = {};
    for (const l of m[2].matchAll(/<layer[^>]*>([\s\S]*?)<\/layer>/g)) {
      let t = 0, third = false, chord = null;
      for (const x of l[1].matchAll(/<(\/?)(\w+)([^>]*?)(\/?)>/g)) {
        const [, close, tag, rest, empty] = x, a = attrs(rest);
        if (tag === "tuplet") third = !close;
        else if (tag === "clef") staff.clefs[bar + 1] = a.shape + a.line;
        else if (tag === "chord" && close) chord = null;
        else if (tag === "chord" || tag === "rest" || (tag === "note" && !chord)) {
          const dur = a.grace ? 0 : (4 / Number(a.dur)) * (2 - 0.5 ** Number(a.dots || 0)) * (third ? 2 / 3 : 1);
          const e = { id: a["xml:id"], bar, t: time(t), dur, notes: [], ...(a.grace ? { grace: true } : {}), ...(a.artic ? { artic: a.artic } : {}) };
          t += dur; evs.push(e); byId.set(e.id, e);
          if (tag === "chord" && !empty) chord = e;
        }
        if (tag === "note") {
          const e = chord || evs[evs.length - 1], L = a.pname.toUpperCase(), k = L + a.oct;
          if (a.accid || a["accid.ges"]) acc[k] = ALT[a.accid || a["accid.ges"]];
          e.notes.push(L + (acc[k] ?? signed[L] ?? "") + a.oct);
          if (a.tie) (e.ties ||= []).push([e.notes[e.notes.length - 1], a.tie]);
        }
      }
    }
    staff.bars.push(evs.sort((a, b) => a.t - b.t || (a.grace ? -1 : 0)));
  }
  for (const m of src.matchAll(/<(slur|mordent)([^>]*)\/>/g)) {
    const a = attrs(m[2]), e = byId.get(a.startid.slice(1));
    if (m[1] === "slur") (e.slur ||= []).push(a.endid.slice(1)); else e.trill = true;
  }
  return { fifths, meter: [Number(def["meter.count"]), Number(def["meter.unit"])], first: bars[0].bar, staves };
}
/** The bars from–to of a score, as a score. */
export function bars(score, from, to) {
  return { ...score, first: from, staves: score.staves.map((s) => {
    let clef = s.clef;
    for (const [b, c] of Object.entries(s.clefs || {})) if (Number(b) <= from) clef = c;
    return { ...s, clef, bars: s.bars.slice(from - score.first, to - score.first + 1) };
  }) };
}
/** What sounds: a note at each attack (a tie is one note, a grace note takes a little of the next), in crotchets from the
 *  score's first bar → [{id, bar, t, on, dur, midi, name, staff}]. */
export function sounding(score) {
  const per = score.meter[0], out = [];
  score.staves.forEach((s, staff) => {
    const held = new Map();
    s.bars.forEach((evs, i) => { for (const e of evs) for (const name of e.notes) {
      const on = i * per + e.t, tie = (e.ties || []).find(([n]) => n === name), h = held.get(name);
      if (tie && tie[1] !== "i" && h && near(h.on + h.dur, on)) { h.dur += e.dur; if (tie[1] === "t") held.delete(name); continue; }
      const n = { id: e.id, bar: e.bar, t: e.t, on, dur: e.grace ? 0.125 : e.dur, midi: midiOf(name), name, staff, ...(e.artic ? { short: true } : {}), ...(e.grace ? { grace: true } : {}),
                  ...(e.src ? { src: e.src } : {}), ...(e.role ? { role: e.role, link: e.link } : {}) };
      out.push(n);
      if (tie && tie[1] !== "t") held.set(name, n);
    } });
  });
  for (const g of out.filter((n) => n.grace)) for (const n of out) if (n.id !== g.id && n.staff === g.staff && near(n.on, g.on)) { n.on += 0.125; n.dur -= 0.125; }
  return out.sort((a, b) => a.on - b.on || a.staff - b.staff || a.midi - b.midi);
}

// ── writing ──
const WRITTEN = [[3, 2, 1], [2, 2, 0], [1.5, 4, 1], [1, 4, 0], [0.5, 8, 0], [1 / 3, 8, 0], [0, 8, 0]];
const written = (d) => WRITTEN.find(([x]) => near(x, d));
/** A length in lengths that can be written, tied: 2.5 → [2 0.5]. */
export function lengths(d) {
  if (written(d)) return [d];
  const [x] = WRITTEN.find(([y]) => y < d + EPS && y > 0) || [];
  if (!x) throw new Error(`a length of ${d} crotchets is not written here`);
  return [x, ...lengths(d - x)];
}
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
/** A score as MEI; breaks: the bars that begin a line. Each event keeps its id, so that what sounds can be marked in what is drawn. */
export function writeMei(score, { title = "", breaks = [] } = {}) {
  const { fifths, meter, first, staves } = score, order = fifths < 0 ? "BEADGCF" : "FCGDAEB";
  const signed = Object.fromEntries(order.slice(0, Math.abs(fifths)).split("").map((l) => [l, fifths < 0 ? "b" : "#"]));
  const here = new Set(staves.flatMap((s) => s.bars.flat().map((e) => e.id))), NAME = { "": "n", "#": "s", b: "f", "##": "x", bb: "ff" };
  const defs = staves.map((s, i) => `<staffDef n="${i + 1}" lines="5" clef.shape="${s.clef[0]}" clef.line="${s.clef[1]}">${s.name ? `<label>${esc(s.name)}</label>` : ""}</staffDef>`);
  const n = Math.max(...staves.map((s) => s.bars.length));
  let out = "";
  for (let i = 0; i < n; i++) {
    const marks = [];
    if (breaks.includes(first + i)) out += "<sb/>";
    out += `<measure n="${first + i}"${i === n - 1 ? ' right="end"' : ""}>`;
    staves.forEach((s, k) => {
      const evs = s.bars[i] || [], acc = {}, clef = (s.clefs || {})[first + i + 1];
      const drawn = [];
      // (two voices in a staff: a second layer for what sounds over something else)
      const layers = [[], []];
      for (const e of evs) { const L = layers[0], last = L[L.length - 1]; (e.grace || !last || last.t + last.dur <= e.t + EPS ? L : layers[1]).push(e); }
      for (const L of layers) {
        if (!L.length && L === layers[1]) continue;
        const xml = [];
        for (const e of L) lengths(e.dur).forEach((d, j, all) => {
          const [, dur, dots] = written(d), id = j ? `${e.id}-${j}` : e.id, at = `dur="${dur}"${dots ? ' dots="1"' : ""}${e.grace ? ' grace="unacc"' : ""}`;
          const t = e.t + all.slice(0, j).reduce((a, b) => a + b, 0);
          const note = (nm, own) => {
            const [, l, alt, oct] = /^([A-G])(#{1,2}|b{1,2})?(\d)$/.exec(nm), a = alt || "", now = acc[l + oct] ?? signed[l] ?? "";
            acc[l + oct] = a;
            const own2 = (e.ties || []).find(([x]) => x === nm), tie = all.length > 1 ? (j === 0 ? "i" : j === all.length - 1 ? "t" : "m") : own2 && own2[1];
            return `<note ${own}pname="${l.toLowerCase()}" oct="${oct}"${a !== now ? ` accid="${NAME[a]}"` : a ? ` accid.ges="${{ "#": "s", b: "f", "##": "ss", bb: "ff" }[a]}"` : ""}${tie ? ` tie="${tie}"` : ""}/>`;
          };
          const art = e.artic && !j ? ` artic="${e.artic}"` : "";
          const x = !e.notes.length ? `<rest xml:id="${id}" ${at}/>`
            : e.notes.length === 1 ? note(e.notes[0], `xml:id="${id}" ${at}${art} `)
            : `<chord xml:id="${id}" ${at}${art}>${e.notes.map((nm) => note(nm, "")).join("")}</chord>`;
          xml.push({ x, t, d, rest: !e.notes.length, grace: e.grace });
          if (!j) { for (const to of e.slur || []) if (here.has(to)) marks.push(`<slur staff="${k + 1}" startid="#${id}" endid="#${to}"/>`); if (e.trill) marks.push(`<mordent staff="${k + 1}" startid="#${id}" form="upper"/>`); }
        });
        // (quavers beamed a crotchet at a time; three thirds, a triplet)
        let body = "";
        for (let j = 0; j < xml.length;) {
          const { d, t, grace } = xml[j], third = near(d, 1 / 3), run = [];
          if (d < 1 - EPS && !grace) for (let q = j; q < xml.length && xml[q].d < 1 - EPS && !xml[q].grace && Math.floor(xml[q].t + EPS) === Math.floor(t + EPS); q++) run.push(xml[q]);
          if (run.length > 1) { const b = `<beam>${run.map((r) => r.x).join("")}</beam>`; body += third ? `<tuplet num="3" numbase="2">${b}</tuplet>` : b; j += run.length; }
          else { body += xml[j].x; j++; }
        }
        drawn.push(body || "<mRest/>");
      }
      if (clef && i < n - 1) drawn[0] += `<clef shape="${clef[0]}" line="${clef[1]}"/>`;
      out += `<staff n="${k + 1}">${drawn.map((b, l) => `<layer n="${l + 1}">${b}</layer>`).join("")}</staff>`;
    });
    out += marks.join("") + "</measure>";
  }
  return `<?xml version="1.0" encoding="UTF-8"?>\n<mei xmlns="http://www.music-encoding.org/ns/mei" meiversion="5.0"><meiHead><fileDesc><titleStmt><title>${esc(title)}</title></titleStmt><pubStmt/></fileDesc></meiHead>` +
    `<music><body><mdiv><score><scoreDef keysig="${Math.abs(fifths) || 0}${fifths > 0 ? "s" : fifths < 0 ? "f" : ""}" meter.count="${meter[0]}" meter.unit="${meter[1]}"><staffGrp>` +
    (defs.length === 3 ? `${defs[0]}<staffGrp symbol="brace" bar.thru="true">${defs[1]}${defs[2]}</staffGrp>` : defs.length === 2 ? `<staffGrp symbol="brace" bar.thru="true">${defs.join("")}</staffGrp>` : defs.join("")) +
    `</staffGrp></scoreDef><section>${out}</section></score></mdiv></body></music></mei>\n`;
}
