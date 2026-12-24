// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 91 · topoi: the two systems, loaded from the studies they belong to: Study 89's topoi (topoi.cljc,
// compiled) on the corpus's chorales, and Study 80's strategies.edn on Study 78's six streams of notes. For the page and the tests.
import { readEdn, readText } from "../../75-voice/kairotic/edn.mjs";
import { STREAMS } from "../../78-listen/tests/streams.mjs";
import { topoi, cadence_facts } from "../../89-elaboration/kairotic/topoi.mjs";
import { matching } from "./contract.mjs";
import { choralesOf, cadences } from "./chorale.mjs";
import { answers } from "./answer.mjs";

const at = (path) => readText(new URL(`../../${path}`, import.meta.url));

/** What a cadence of Study 89 says to a topos's :when. */
export const factsOf = (c) => cadence_facts(c.type, c.figure, c.bass, c.ante.chord, c.ante.seventh);
/** The topos a cadence is an instance of, read by the common reader: the first whose :when holds. */
export const toposFor = (c) => { const [t] = matching(topoi, factsOf(c)); return t ? t.id : null; };

export async function load() {
  const [phrases, strategies, listenText] = await Promise.all([at("_shared/chorales/phrases.json"), at("80-answer/strategies.edn"), at("78-listen/listen.edn")]);
  const all = choralesOf(JSON.parse(phrases)), file = readEdn(strategies), listen = readEdn(listenText);
  const chorale = (i, n) => cadences({ chorale: n ? { ...all[i], phrases: all[i].phrases.slice(0, n) } : all[i], topoi, toposFor });
  const stream = (i) => answers({ file, listen, notes: STREAMS[i].notes });
  return { all, file, listen, topoi, chorale, stream, STREAMS,
           chorales: all.map((c) => `${c.chorale} · ${c.title}`), streams: STREAMS.map((s) => s.name) };
}
