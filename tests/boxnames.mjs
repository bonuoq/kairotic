// SPDX-License-Identifier: MPL-2.0
// A box with a view of its own says which box it is, at rest and while it works, except those known by their drawing
// (#650). In the app loaded by tests/browser.mjs with a local work open. check(label, ok, detail).
import { cljs } from "./gestures.mjs";

const known = ["knob", "keyboard", "tonnetz", "pcclock", "fourier", "necklace", "buttons"];

export async function boxnames(page, check) {
  if ((await cljs(page, "(:mode @hist)")) !== ":local") { check("a local work is open for the box names tests", false); return; }
  await cljs(page, "(stop)");
  const all = JSON.parse(JSON.parse(await cljs(page,
    "(js/JSON.stringify (clj->js (sort (distinct (concat (keys @comp/registry) (mapcat (comp :classes val) lib/packages))))))")));
  // every class known, its package brought by writing it
  const mine = await cljs(page, `(vec (for [[i k] (map-indexed vector ${"[" + all.map((k) => JSON.stringify(k)).join(" ")}]) :when (not (comp/lookup k))] (box k (+ 3600 (* 10 i)) 1700)))`);
  let missing = "";
  for (let i = 0; i < 200; i++) {
    missing = await cljs(page, `(vec (remove comp/lookup (mapcat (comp :classes val) lib/packages)))`);
    if (missing === "[]") break;
    await page.waitForTimeout(100);
  }
  check("the classes of every package are there", missing === "[]", missing);
  // the words of its view, with nothing shown yet and with something shown
  const without = (shown) => cljs(page, `(vec (for [k (sort (keys @comp/registry)) :let [b {:text k}]
      :when (and (own-view? b) (not (#{${known.map((k) => JSON.stringify(k)).join(" ")}} k)) (#{:core :library nil} (:origin (comp/lookup k))))
      :let [[w h] (comp/size-of b)
            sh (try (ctl-shapes* {:id :b0 :shown ${shown} :state nil :args (comp/args-for (comp/lookup k) k) :text k :data nil :w w :h h} b)
                    (catch :default e [[:text {} (str "ERR " (.-message e))]]))]
      :when (not (some (fn [s] (and (vector? s) (= :text (first s)) (str/includes? (str (nth s 2 nil)) k))) sh))] k))`);
  const rest = await without("nil");
  check("every box with a view of its own says its name", rest === "[]", rest);
  const busy = await without('{:label "x" :dux "c4" :comes "g4" :strength 0.3}');
  check("... while it works too", busy === "[]", busy);
  // the work as it was: the suites after this one count its boxes
  await cljs(page, `(some->> (seq ${mine}) (apply delete))`);
  const left = await cljs(page, `(count (filter (set ${mine}) (keys (:boxes (current)))))`);
  check("the boxes written here are gone", left === "0", left);
}
