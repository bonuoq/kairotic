// SPDX-License-Identifier: MPL-2.0
// The topics of the help (#545): the catalogue is EDN (docs/tutorials/catalog.edn, served as kairotic/tutorials.edn),
// the Help tab lists the topics by branch, a topic opens as a lesson whose first step is an example, and the live
// values of its note ({[:b2 0]}) show the numbers of a box and are dragged in the text: the box has the new value
// while it moves, and letting go keeps it, one event.
// In the app already loaded by tests/browser.mjs. check(label, ok, detail).
import { cljs } from "./gestures.mjs";

const until = async (page, src, ok, ms = 20000) => {
  const t0 = Date.now(); let got;
  while (Date.now() - t0 < ms) { got = await cljs(page, src); if (got === ok) return got; await page.waitForTimeout(100); }
  return got;
};

export async function topics(page, check) {
  const loaded = await until(page, '(do (when-not (sequential? @topics) (load-tutorials!)) (boolean (some #(= "canon" (:id %)) (when (sequential? @topics) @topics))))', "true", 20000);
  check("the catalogue (EDN) has the topic canon", loaded === "true", loaded);
  if (loaded !== "true") return;
  check("... and the tutorials, read from the same file", (await cljs(page, '(boolean (some #(= "patch-to-code" (:id %)) @tutorials))')) === "true");
  check("the Help tab lists the topics by branch",
    (await cljs(page, '(let [h (help-index)] [(str/includes? h "data-topic=\\"canon\\"") (str/includes? h "Computer-assisted composition")])')) === "[true true]");
  check("a note's live value names a number of a box: shown as it is written",
    (await cljs(page, '(do (box :b960 "mt canon 4 -12" 9000 900) (let [h (rich "in {[:b960 1]} semitones")] (delete :b960) [(str/includes? h "data-live-box=\\":b960\\"") (str/includes? h ">-12</span>")]))')) === "[true true]");
  check("... and a box that is not on the line is not dragged", (await cljs(page, '(str/includes? (rich "{[:b961 0]}") "live off")')) === "true");

  await cljs(page, '(open-topic! "canon")');
  const steps = await until(page, "(if @lesson (count (:steps @lesson)) -1)", "2", 40000);
  check("the topic opens as a lesson of two steps", steps === "2", steps);
  if (steps !== "2") return;
  check("... its card in the Help tab: classes, tutorials, example works",
    (await cljs(page, '(let [h (topic-page "canon")] [(str/includes? h "data-help=\\"grove\\"") (str/includes? h "data-tut=\\"motif-transformations\\"") (str/includes? h "examples/works/canon")])')) === "[true true true]");
  check("... its first step is the example: a canon of the melody, and something that plays it",
    (await until(page, '[(:text (get-in (current) [:boxes :b2])) (:text (get-in (current) [:boxes :b5]))]', '["mt canon 4 -12" "mt play loop"]', 15000)) === '["mt canon 4 -12" "mt play loop"]');

  const span = page.locator('#lesson-note .live[data-live-box=":b2"][data-live-n="1"]');
  check("the note shows the canon's interval as a live value", (await span.textContent().catch(() => "")) === "-12");
  await span.scrollIntoViewIfNeeded();
  const r = await span.boundingBox();
  const events0 = await cljs(page, "(count (:nodes @hist))");
  const pos0 = await cljs(page, "(:pos @world)");
  await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
  await page.mouse.down();
  await page.mouse.move(r.x + r.width / 2 + 12, r.y + r.height / 2, { steps: 3 });
  const during = await cljs(page, "(:text (get-in (current) [:boxes :b2]))");
  check("dragged in the text, the box has the new value while it moves", during === '"mt canon 4 -9"', during);
  check("... and the text shows it", (await span.textContent().catch(() => "")) === "-9");
  check("... not yet written in the history", (await cljs(page, "(:pos @world)")) === pos0);
  await page.mouse.move(r.x + r.width / 2 + 20, r.y + r.height / 2, { steps: 2 });
  await page.mouse.up();
  const after = await until(page, "(:text (get-in (current) [:boxes :b2]))", '"mt canon 4 -7"', 5000);
  check("letting go keeps it", after === '"mt canon 4 -7"', after);
  check("... as one event of the history", (await until(page, "(not= (:pos @world) " + pos0 + ")", "true", 5000)) === "true",
    `${events0} → ${await cljs(page, "(count (:nodes @hist))")}`);
  check("... and the note shows what the box now says",
    (await until(page, '(.-textContent (.querySelector (js/document.getElementById "lesson-note") ".live[data-live-n=\\"1\\"]"))', '"-7"', 5000)) === '"-7"');

  await cljs(page, "(lesson-go! 1)");
  const grove = await until(page, '(boolean (some #(= "grove @canon" (:text %)) (vals (:boxes (current)))))', "true", 15000);
  check("its second step takes the melody and the canon into a grove @canon", grove === "true");
  check("... used where they were: no tree or canon left in main",
    (await cljs(page, "[(get-in (current) [:boxes :b1]) (get-in (current) [:boxes :b2])]")) === "[nil nil]");
  await cljs(page, "(close-lesson!)");
  check("the lesson closes", (await until(page, "(nil? @lesson)", "true")) === "true");
}
