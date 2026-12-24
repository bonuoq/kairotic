// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 91 · topoi: the systems, loaded from where they belong: Study 89's topoi (topoi.cljc,
// compiled) on the corpus's chorales, Study 80's strategies.edn on Study 78's six streams of notes, and
// the partimento's schemata, each on its bass. For the page and the tests.
import { readEdn, readText } from "../../75-voice/kairotic/edn.mjs";
import { STREAMS } from "../../78-listen/tests/streams.mjs";
import { topoi, cadence_facts } from "../../89-elaboration/kairotic/topoi.mjs";
import { matching } from "./contract.mjs";
import { choralesOf, cadences } from "./chorale.mjs";
import { answers } from "./answer.mjs";
import { partimento, SCHEMATA } from "./schemata.mjs";

const at = (path) => readText(new URL(`../../${path}`, import.meta.url));

/** What a cadence of Study 89 says to a topos's :when. */
export const factsOf = (c) => cadence_facts(c.type, c.figure, c.bass, c.ante.chord, c.ante.seventh);
/** The topos a cadence is an instance of, read by the common reader: the first whose :when holds. */
export const toposFor = (c) => { const [t] = matching(topoi, factsOf(c)); return t ? t.id : null; };

export async function load() {
  const [phrases, strategies, listenText] = await Promise.all([at("_shared/chorales/phrases.json"), at("80-answer/strategies.edn"), at("78-listen/listen.edn")]);
  const all = choralesOf(JSON.parse(phrases)), file = readEdn(strategies), listen = readEdn(listenText);
  const chorale = (i) => cadences({ chorale: all[i], topoi, toposFor });
  // (where the promises are tried: its first phrase said twice, so that one place has something to say to the other, and its last)
  const trial = (i) => { const [p] = all[i].phrases, last = all[i].phrases.at(-1); return cadences({ chorale: { ...all[i], phrases: [p, { ...p, id: `${p.id}, again` }, last] }, topoi, toposFor }); };
  const stream = (i) => answers({ file, listen, notes: STREAMS[i].notes });
  const schemata = Object.keys(SCHEMATA), bass = (i) => partimento({ schema: schemata[i] });
  return { all, file, listen, topoi, chorale, trial, stream, schemata, bass, STREAMS,
           chorales: all.map((c) => `${c.chorale} · ${c.title}`), streams: STREAMS.map((s) => s.name), basses: schemata.map((id) => SCHEMATA[id].name) };
}
