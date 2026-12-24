// SPDX-License-Identifier: MPL-2.0
// The History folded (discussion #298): neighbouring changes as one piece that says what it did, opened with a click;
// the distance it is read from; a branch; ⇧+click to forget; the changes of the box selected, its numbers as curves.
// In the app already loaded by tests/browser.mjs with a local work open. check(label, ok, detail).
import { cljs } from "./gestures.mjs";

export async function fold(page, check) {
  if ((await cljs(page, "(:mode @hist)")) !== ":local") { check("a local work is open for the fold tests", false); return; }
  const pieces = () => page.evaluate(() => [...document.querySelectorAll("#tree .piece")].map((g) => g.querySelector("text").textContent));
  // from the snapshot these tests begin with: the pieces of other branches, made before, are drawn after it too
  const from = async (n) => { const ps = await pieces(); return ps.slice(ps.indexOf("fold a"), ps.indexOf("fold a") + n).join(" | "); };
  const slide = (v) => page.evaluate((v) => { const e = document.getElementById("fold-distance"); e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })); }, v);
  const here = () => cljs(page, "(norm (:pos @world))");
  const click = async (text, opts) => {
    const l = page.locator("#tree .piece", { hasText: text }).last();
    await l.scrollIntoViewIfNeeded(); await l.locator("text").first().click(opts);
  };
  await cljs(page, "(dock :history)");
  await cljs(page, "(dock 330)");
  await cljs(page, "(tip)");
  check("the History opens folded by box", (await cljs(page, "(fold-history)")) === ":box");
  const count0 = await cljs(page, "(history-size)");

  await cljs(page, '(snapshot "fold a")');
  await cljs(page, '(box :b9701 "osc~ 220" 1500 40)');
  await cljs(page, '(box :b9702 "gain~ 0.2" 1500 90)');
  await cljs(page, "(connect :b9701 0 :b9702 0)");
  await cljs(page, "(move :b9702 1510 100)");
  for (const v of [0.4, 0.6, 0.5]) await cljs(page, `(text! :b9702 "gain~ ${v}")`);
  check("each piece says what its changes did", (await from(3)) === "fold a | 2 boxes, 1 wire | gain~ 0.2 → 0.5", await from(4));
  check("... a number moved several times with its curve", await page.evaluate(() => !!([...document.querySelectorAll("#tree .piece")].find((g) => g.textContent.includes("gain~ 0.2 → 0.5")).querySelector(".curve"))));
  check("... and the history keeps every change", Number(await cljs(page, "(history-size)")) - Number(count0) === 8);
  const tip = await here(), n0 = Number(tip.match(/ (\d+)\]/)[1]) - 8;   // the points of these tests come after n0

  // opened with a click: you are at its end, its changes there to be clicked
  await click("2 boxes, 1 wire");
  const open = () => page.evaluate((first) => [...document.querySelectorAll("#tree .piece")].find((g) => g.querySelector("text").textContent === "2 boxes, 1 wire" && g.dataset.piece.includes(first)).querySelectorAll(".step").length, ` ${n0 + 2}]`);
  check("a click opens a piece on its changes and goes to its end",
    (await open()) === 4 && (await cljs(page, "(:text (get-in (current) [:boxes :b9702]))")) === '"gain~ 0.2"', `${await open()}`);
  await page.locator("#tree .piece .step").nth(-3).click();
  check("... and a change clicked is where you go", (await cljs(page, "(mapv (comp some? (:boxes (current))) [:b9701 :b9702])")) === "[true true]" &&
    (await cljs(page, "(boolean (some #{[:b9701 0 :b9702 0]} (:lines (current))))")) === "false");
  await click("2 boxes, 1 wire");
  check("... another click folds it", (await open()) === 0);

  // the box selected: its changes and its numbers
  await cljs(page, "(goto (first (norm (:pos @world))) " + tip.match(/ (\d+)\]/)[1] + ")");
  await cljs(page, "(swap! ui assoc :sel [:box :b9702])");
  const box = () => page.evaluate(() => ({ hidden: document.getElementById("box-hist").hidden, name: document.getElementById("box-hist-name").textContent,
    steps: document.querySelectorAll("#box-hist .step").length, curves: document.querySelectorAll("#box-hist .curve").length }));
  const b = await box();
  check("a box selected: its changes under the history, its number as a curve", !b.hidden && b.name.startsWith("b9702 · gain~ 0.5 · 6 of") && b.steps === 6 && b.curves === 1, JSON.stringify(b));
  await page.locator("#box-hist .step").nth(3).click();
  check("... a change of it clicked is where you go", (await cljs(page, "(:text (get-in (current) [:boxes :b9702]))")) === '"gain~ 0.4"');
  check("... inside a folded piece, a mark says how far", await page.evaluate(() => !!document.querySelector("#tree .inside")));

  // a gesture from there: a branch, and the piece it leaves from is cut there
  await cljs(page, '(box :b9703 "dac~" 1500 160)');
  const cut = await pieces();
  check("acting there makes a branch, in a lane of its own; the piece is cut where it leaves",
    cut.includes("gain~ 0.2 → 0.4") && cut.includes("gain~ 0.4 → 0.5") && cut.includes("dac~"), cut.join(" | "));
  await cljs(page, "(swap! ui assoc :sel nil)");
  check("nothing selected: the box's changes make way", (await box()).hidden);

  // ⇧+click on a piece opens it, without travelling and with nothing chosen
  const before = await here();
  await click("2 boxes, 1 wire", { modifiers: ["Shift"] });
  check("⇧+click on a piece opens it to choose its points one by one", (await here()) === before && (await cljs(page, "(count @picked)")) === "0" &&
    (await page.evaluate(() => document.querySelectorAll("#tree .piece .step").length)) === 4);

  // the distance
  await slide(3);
  check("from mark to mark: the numbers with the boxes", (await cljs(page, "(fold-history)")) === ":passage" && (await pieces()).some((t) => t.startsWith("2 boxes, 1 wire, gain~")), await from(5));
  await slide(0);
  check("every change: a point each, as before", (await page.evaluate(() => [document.querySelectorAll("#tree .piece").length, document.querySelectorAll("#tree .ev").length > 8])).join() === "0,true");
  check("... and this browser remembers it", (await page.evaluate(() => localStorage.getItem("kairotic.fold"))) === "change");
  await cljs(page, "(fold-history :box)");
  await cljs(page, "(delete :b9701 :b9702 :b9703)");
  await cljs(page, "(dock :auto)");
}
