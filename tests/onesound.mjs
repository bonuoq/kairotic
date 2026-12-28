// SPDX-License-Identifier: MPL-2.0
// The components of the example work one-sound (examples/works/one-sound): one low E goes to a throat singer's component
// and to an ensemble's; every note of both is a harmonic of it, both last a breath, and each score is a sound tree.
// In the app loaded by tests/browser.mjs. check(label, ok, detail).
import { readFileSync } from "node:fs";
import { cljs } from "./gestures.mjs";

const read = (f) => readFileSync(new URL(`../examples/works/one-sound/${f}.cljs`, import.meta.url), "utf8");

export async function onesound(page, check) {
  const sound = "{:melody [8 8 9 10 12 12 10 9 10 8 9 6 8 8 0 0] :levels [6 6 6 5 9 6 5 5 8 5 4 4 3 3 2 2]}";
  const outs = (f, state = "nil", msg = `[:sound ${sound}]`) => `(into {} (:out ((:receive ${read(f)}) {:inlet 0 :value ${msg} :state ${state}})))`;
  // one breath of a pattern: [length, the harmonics of the low E it plays, in order]
  const e2 = 440 * 2 ** (-29 / 12);
  const heard = `(fn [p] (loop [es ((:make p)) t 0 acc []] (if (> t 15.999) [(js/Math.round t) acc] (let [e (first es) f (:freq e)] (recur (rest es) (+ t (:dur e)) (if (= :rest f) acc (into acc (map (fn [x] (/ (js/Math.round (* 100 (/ x ${e2}))) 100)) (if (vector? f) f [f])))))))))`;
  for (const [f, by] of [["khoomii", ":voice"], ["khoomii", ":harp"], ["partiels", ""]]) {
    const got = await cljs(page, `(let [o ${outs(f, by ? `{:by ${by}}` : "nil")} t (get o 3)] [(mapv (fn [i] (first (${heard} (get o i)))) (range 3)) (mt/errors t) (mt/warnings t)])`);
    check(`${f} ${by}: every pattern lasts one breath, and its score is a sound tree`, got === "[[16 16 16] [] []]", got);
  }
  const sung = await cljs(page, `(let [o ${outs("khoomii")}] (mapv (fn [i] (second (${heard} (get o i)))) (range 3)))`);
  check("khoomii: a low note that lasts, the harmonics of the melody, and no jaw harp", sung === "[[1] [8 9 10 12 10 9 10 8 9 6 8] []]", sung);
  const harp = await cljs(page, `(let [o ${outs("khoomii", "{:by :harp}")} es (take-while some? (take 40 ((:make (get o 2)))))
      beat (reductions + 0 (map :dur es)) breath (take-while (fn [[t]] (< t 15.999)) (map vector beat es))
      cells (vals (group-by (fn [[t]] (js/Math.floor t)) breath))]
      [(mapv (fn [i] (count (second (${heard} (get o i))))) [0 1]) (= 16 (count cells)) (every? (fn [c] (= 1 (count (set (map (fn [[_ e]] (:freq e)) c))))) cells) (count (set (map (fn [c] (mapv (fn [[_ e]] (:dur e)) c)) cells)))])`);
  check("... on the jaw harp, no voice: one harmonic a beat, and more than four ways of plucking it", /^\[\[0 0\] true true [5-9]\]$/.test(harp), harp);
  const melody = (by, x) => cljs(page, `(let [t (get ${outs("khoomii", `{:melody [8 8 9 10 12 12 10 9 10 8 9 6 8 8 0 0] :by ${by}}`, `[:drift ${x}]`)} 3)] [(mt/errors t) (first (keep (fn [n] (when (and (vector? n) (= :note (first n)) (= "12" (:text (second n)))) (select-keys (second n) [:pitch :cents]))) (tree-seq vector? seq t)))])`);
  for (const by of [":voice", ":harp"]) {
    check(`khoomii ${by}: the twelfth harmonic is written where it is`, (await melody(by, 0)) === '[[] {:pitch "b5"}]', await melody(by, 0));
    check("... and drifts up, as in the ensemble", (await melody(by, 1)) === '[[] {:pitch "c6", :cents 50}]', await melody(by, 1));
    check("... or down, below 0", (await melody(by, -1)) === '[[] {:pitch "a5", :cents 50}]', await melody(by, -1));
  }
  const shared = await cljs(page, `(let [o ${outs("partiels")}] (mapv (fn [i] (second (${heard} (get o i)))) (range 3)))`);
  check("partiels: each harmonic from the second to the sixteenth on one instrument, from low to high", shared === "[[0.5 1 0.5 0.5] [3 7 9 11 13 15] [2 4 5 6 8 10 12 14 16]]", shared);
  const seventh = (x) => cljs(page, `(let [t (get ${outs("partiels", `{:levels [6]}`, `[:drift ${x}]`)} 3)] (some (fn [n] (when (and (vector? n) (= :note (first n)) (= "7" (:text (second n)))) (select-keys (second n) [:pitch :cents]))) (tree-seq vector? seq t)))`);
  check("partiels: the seventh harmonic is written at its quarter tone", (await seventh(0)) === '{:pitch "c#5", :cents 50}', await seventh(0));
  check("... and drifts up", (await seventh(1)) === '{:pitch "d#5"}', await seventh(1));
  check("... or down, below 0", (await seventh(-1)) === '{:pitch "c5", :cents 50}', await seventh(-1));
  const got = await cljs(page, `(let [c ${read("sound")} args (into {} (:args c)) r (fn [v] (second (second (last (:out ((:receive c) {:inlet 0 :value v :args args :state nil}))))))] [(nth (:melody (r [:melody 2 0])) 2) (nth (:levels (r [:level 5 1])) 4) ((:persist c) [:melody 2 0]) ((:persist c) [:level 5 1]) ((:gesture c) {:hit 3 :x 0 :y 190}) ((:gesture c) {:hit 105 :x 42 :y 0})])`);
  check("sound: a dot or a bar dragged is in the sound and in the text of its box", got === "[0 1 {:m2 0} {:l5 1} [:melody 3 0] [:level 5 5]]", got);
  const where = await cljs(page, `(let [c ${read("sound")} args (into {} (:args c)) p (second (first (filter (fn [[i]] (= 1 i)) (:out ((:receive c) {:inlet 0 :value :bang :args args :state nil})))))]
      [(mapv (fn [e] [(:freq e) (:dur e)]) (take 2 ((:make p)))) (mapv (fn [b] (:now (:state ((:receive c) {:inlet 1 :value b :args args :state nil})))) [0 3 4 15 16 17])])`);
  check("sound: it gives a player its beats, silent, and shows every one of them", where === "[[[:rest 1] [:rest 1]] [0 3 4 15 0 1]]", where);
  const drift = await cljs(page, `(let [c ${read("sound")} args (into {} (:args c)) r (fn [x] ((:receive c) {:inlet 0 :value [:drift x] :args args :state nil}))
      dots (fn [x] (mapv :cy (keep (fn [[k m]] (when (and (= :circle k) (= 4 (:hit m)) ) m)) ((:draw c) {:shown (:show (r x)) :args args}))))
      grab (fn [x] ((:gesture c) {:hit 4 :x 0 :y (first (dots x)) :start (:show (r x))}))]
      [(:out (r 1)) (apply > (mapv (comp first dots) [-1 0 1])) (mapv grab [-1 0 1])])`);
  check("sound: drift moves a dot up or down, sends nothing, and a dot pressed where it is drawn keeps its harmonic", drift === "[nil true [[:melody 4 12] [:melody 4 12] [:melody 4 12]]]", drift);
}
