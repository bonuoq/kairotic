// SPDX-License-Identifier: MPL-2.0
// The components of the example work one-line (examples/works/one-line): one line goes to a lute and to a gamelan
// component; the lute's short notes leave from each long note, the gamelan's lead to every second one, and each score is a sound tree.
// In the app loaded by tests/browser.mjs. check(label, ok, detail).
import { readFileSync } from "node:fs";
import { cljs } from "./gestures.mjs";

const read = (f) => readFileSync(new URL(`../examples/works/one-line/${f}.cljs`, import.meta.url), "utf8");
const line = "[3 2 1 0 5 4 3 2 4 3 2 1 3 2 1 0]";

export async function oneline(page, check) {
  const outs = (f, per) => `(into {} (:out ((:receive ${read(f)}) {:inlet 0 :value [:line {:notes ${line} :per ${per}}] :state nil})))`;
  // the events of n beats of a pattern, [onset freq]
  const events = `(fn [p n] (loop [es ((:make p)) t 0 acc []] (if (> t (- n 0.001)) [(js/Math.round t) acc] (let [e (first es)] (recur (rest es) (+ t (:dur e)) (conj acc [t (:freq e)]))))))`;
  for (const [f, n, beats] of [["divisions", 2, 32], ["gamelan", 5, 16]]) for (const per of [2, 4, 8]) {
    const got = await cljs(page, `(let [o ${outs(f, per)} t (get o ${n})] [(mapv (fn [i] (first (${events} (get o i) ${beats}))) (range ${n})) (mt/errors t) (mt/warnings t)])`);
    check(`${f}, ${per} short notes: every pattern lasts ${beats} long ones, and its score is a sound tree`, got === `[[${Array(n).fill(beats).join(" ")}] [] []]`, got);
  }
  // the note of the line at each beat is in the broken strain, and in the peking an octave up
  const near = "(fn [a b] (< (js/Math.abs (js/Math.log2 (/ a b))) 0.001))";
  for (const per of [2, 4, 8]) {
    const lute = await cljs(page, `(let [es (second (${events} (get ${outs("divisions", per)} 0) 32)) at (into {} (map (fn [[t f]] [(js/Math.round (* 8 t)) f]) es))] (every? (fn [i] (${near} (at (* 8 i)) (at (* 8 (+ 16 i))))) (range 16)))`);
    check(`divisions, ${per}: each long note of the plain strain begins its short ones`, lute === "true", lute);
    const bronze = await cljs(page, `(let [o ${outs("gamelan", per)} f (fn [i] (mapv second (second (${events} (get o i) 16)))) b (f 0) p (f 3)] (every? (fn [i] (${near} (* 2 (first (nth b i))) (nth p (* ${per} i)))) (range 0 16 2)))`);
    check(`gamelan, ${per}: the peking arrives with the second long note of each pair`, bronze === "true", bronze);
  }
  // the patterns written in Sumarsam's book for the balungan 2 1 2 6 (low), as steps
  const book = await cljs(page, `(let [o (into {} (:out ((:receive ${read("gamelan")}) {:inlet 0 :value [:line {:notes [2 1 2 0 2 1 2 0 2 1 2 0 2 1 2 0] :per 4}] :state nil}))) fs (mapv second (second (${events} (get o 3) 16)))] (mapv (fn [f] (js/Math.round (* 5 (js/Math.log2 (/ f 659.255))))) (take 16 (rest fs))))`);
  check("gamelan: the peking doubles as the book writes it", book === "[2 2 1 1 2 2 1 1 2 2 0 0 2 2 0 0]", book);
  // the line: a note dragged, and the speed of the players
  const ln = await cljs(page, `(let [c ${read("line")} args (into {} (:args c)) r ((:receive c) {:inlet 0 :value [:note 2 4] :args args :state nil}) p ((:receive c) {:inlet 0 :value [:per 8] :args args :state nil})] [(get-in (into {} (:out r)) [0 1 :notes]) ((:persist c) [:note 2 4]) (get (into {} (:out p)) 1)])`);
  check("line: a note dragged is in the line and in the text of its box; more short notes, a slower beat", ln === "[[3 2 4 0 5 4 3 2 4 3 2 1 3 2 1 0] {:n2 4} [:bpm 32.5]]", ln);
}
