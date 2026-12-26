// SPDX-License-Identifier: MPL-2.0
// The components of the example work one-round (examples/works/one-round): one round of twelve chords goes to a mbira and
// to a jazz component; each answers with patterns that all last the same, and with a score that is a sound tree.
// In the app loaded by tests/browser.mjs. check(label, ok, detail).
import { readFileSync } from "node:fs";
import { cljs } from "./gestures.mjs";

const read = (f) => readFileSync(new URL(`../examples/works/one-round/${f}.cljs`, import.meta.url), "utf8");
const written = "[0 2 4 0 2 5 0 3 5 1 3 5]";

export async function oneround(page, check) {
  const send = (f, msg, state = "nil") => `((:receive ${read(f)}) {:inlet 0 :value ${msg} :state ${state}})`;
  const outs = (f, msg, state) => `(into {} (:out ${send(f, msg, state)}))`;
  // one round of a pattern: how many beats its events last, and when they start, in pulses
  const onsets = `(fn [p] (loop [es ((:make p)) t 0 acc []] (if (> t 15.999) [(js/Math.round t) acc] (let [e (first es) r? (= :rest (:freq e))] (recur (rest es) (+ t (:dur e)) (if r? acc (conj acc (js/Math.round (* 3 t)))))))))`;
  for (const [f, n] of [["mbira", 3], ["jazz", 4]]) {
    const o = outs(f, `[:round ${written}]`);
    const lasts = await cljs(page, `(let [o ${o}] (mapv (fn [i] (first (${onsets} (get o i)))) (range ${n})))`);
    check(`${f}: every pattern goes round in sixteen beats`, lasts === `[${Array(n).fill(16).join(" ")}]`, lasts);
    const tree = await cljs(page, `(let [t (get ${o} ${n})] [(mt/errors t) (mt/warnings t)])`);
    check(`${f}: its score is a sound tree, every bar whole`, tree === "[[] []]", tree);
  }
  const parts = await cljs(page, `(let [o ${outs("mbira", `[:round ${written}]`)} [a b] (map (fn [i] (set (second (${onsets} (get o i))))) [0 1])] [(count a) (count b) (count (filter a b))])`);
  check("mbira: each part plays in the silences of the other", parts === "[24 24 0]", parts);

  // the same round begun elsewhere is the same music begun elsewhere
  const turned = await cljs(page, `(:out ((:receive ${read("round")}) {:inlet 0 :value [:start 3] :args {:c0 0 :c1 2 :c2 4 :c3 0 :c4 2 :c5 5 :c6 0 :c7 3 :c8 5 :c9 1 :c10 3 :c11 5} :state nil}))`);
  check("round: a click makes it begin at that chord", turned === "[[0 [:round [0 2 5 0 3 5 1 3 5 0 2 4]]]]", turned);

  // the tuning: a fifth of seven equal steps, or the piano's
  const fifth = (t) => cljs(page, `(let [o ${outs("mbira", `[:tuning ${t}]`, `{:tuning 0 :round ${written}}`)} es ((:make (get o 0)))] (js/Math.round (* 1200 (js/Math.log2 (/ (:freq (second es)) (* 2 (:freq (first es))))))))`);
  check("mbira: seven equal steps to the octave, a fifth of 686 cents", (await fifth(0)) === "686", await fifth(0));
  check("... and at the other end of the knob, the piano's 700", (await fifth(1)) === "700", await fifth(1));
}
