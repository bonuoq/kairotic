// SPDX-License-Identifier: MPL-2.0
// The hands that make the example works (#382): each function does what a person does in the app, with the pointer
// and the keyboard, so that the history of the work is the one the app itself writes (via, time, whole gestures).
// A work is EDN, examples/works/<id>.edn: {:id :title :branch :steps [{:do [gesture …] :en :es}]}, each gesture a hand of
// these by its name in kebab case ([:box-from :tree 0 "score" 60 270 :as :score]); en and es say why (make.mjs reads it).

export function hands(page) {
  const cljs = (src) => page.evaluate((s) => {
    try { return String(scittle.core.eval_string("(in-ns 'user) (pr-str (do " + s + "))")); }
    catch (e) { return "ERR " + (e.message || e); }
  }, src);
  const settled = () => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const until = async (src, ok, what) => {
    let got;
    for (let i = 0; i < 100; i++) { got = await cljs(src); if (ok(got)) return got; await page.waitForTimeout(100); }
    throw new Error(`${what}: ${got}`);
  };
  const boxOf = (id) => `#scene .box[data-box="${id}"]`;
  // where an element is on screen, brought into view if it is not
  const rect = async (sel) => {
    await page.waitForSelector(sel, { state: "attached", timeout: 8000 });
    await page.evaluate((s) => {
      const el = document.querySelector(s), r = el.getBoundingClientRect(), c = document.getElementById("canvas").parentElement.getBoundingClientRect();
      if (r.top < c.top || r.left < c.left || r.bottom > c.bottom || r.right > c.right) el.scrollIntoView({ block: "center", inline: "center" });
    }, sel);
    await settled();
    return page.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }, sel);
  };
  const at = async (x, y) => {
    const q = () => page.evaluate(([x, y]) => {
      const s = document.getElementById("canvas"), p = s.createSVGPoint(); p.x = x; p.y = y;
      const m = p.matrixTransform(s.getScreenCTM()), c = s.parentElement.getBoundingClientRect();
      return { x: m.x, y: m.y, inside: m.x > c.left + 5 && m.x < c.right - 5 && m.y > c.top + 5 && m.y < c.bottom - 25,
               dx: m.x - (c.left + c.width / 2), dy: m.y - (c.top + c.height / 2) };
    }, [x, y]);
    let p = await q();
    if (!p.inside) {
      await page.evaluate(({ dx, dy }) => document.getElementById("canvas").parentElement.scrollBy(dx, dy), p);
      await settled(); p = await q();
    }
    return [p.x, p.y];
  };
  const drag = async ([x0, y0], [x1, y1]) => {
    await page.mouse.move(x0, y0); await page.mouse.down();
    await page.mouse.move((x0 + x1) / 2, (y0 + y1) / 2, { steps: 5 });
    await page.mouse.move(x1, y1, { steps: 5 });
    await page.mouse.up(); await settled();
  };
  const depth = () => cljs("[(go-line) (:pos (db))]");
  // does something and waits until the history has it
  const wrote = async (what, f) => {
    const was = await depth(); await f();
    await until("[(go-line) (:pos (db))]", (x) => x !== was, `${what} wrote nothing`);
    await settled();
  };
  const ids = () => cljs("(mapv name (keys (:boxes (current))))").then((s) => JSON.parse(s.replaceAll(" ", ",")));
  const port = async (id, dir, n) => { const r = await rect(`#scene .port.${dir}[data-box="${id}"][data-${dir}="${n}"]`); return [r.x + r.w / 2, r.y + r.h / 2]; };
  const typeBox = async (text) => {
    await page.waitForSelector("#box-edit", { timeout: 5000 });
    await page.keyboard.type(text, { delay: 5 });
    const was = await ids();
    await wrote(`the box ${text}`, () => page.keyboard.press("Enter"));
    // (the first box of a package brings its definition too: a component box)
    const now = (await ids()).filter((i) => !was.includes(i));
    for (const i of now) if ((await cljs(`(klass (:text (get-in (current) [:boxes :${i}])))`)) !== '"component"') return i;
    throw new Error(`no box for ${text}`);
  };

  const inspect = async (id) => {
    const r = await rect(`${boxOf(id)} rect.body`);
    await page.keyboard.down("Control"); await page.mouse.click(r.x + 4, r.y + 6); await page.keyboard.up("Control");
    await page.waitForSelector("#inspector", { timeout: 5000 });
  };

  const h = {
    page, cljs, until,
    // a new box: a double-click on the paper, and its text
    box: async (text, x, y) => { await page.keyboard.press("Escape"); const p = await at(x, y); await page.mouse.dblclick(...p); return typeBox(text); },
    // a new box already wired: Ctrl+drag from an outlet to the paper, and its text
    boxFrom: async (id, n, text, x, y) => {
      await at(x, y); const o = await port(id, "out", n), p = await at(x, y);
      await page.keyboard.down("Control"); await drag(o, p); await page.keyboard.up("Control");
      return typeBox(text);
    },
    wire: async (a, o, b, i) => {
      await port(a, "out", o); const q = await port(b, "in", i), p = await port(a, "out", o);
      await wrote(`the wire ${a} ${o} → ${b} ${i}`, () => drag(p, q));
    },
    cut: async (a, o, b, i) => {
      const n = await cljs(`(first (keep-indexed (fn [k l] (when (= l [:${a} ${o} :${b} ${i}]) k)) (:lines (current))))`);
      await rect(boxOf(a));
      const p = await page.evaluate((n) => {
        // a point of the wire that no box covers
        const e = document.querySelector(`#scene .wire-hit[data-line="${n}"]`), L = e.getTotalLength();
        for (const t of [0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8, 0.12, 0.88]) {
          const q = e.getPointAtLength(L * t).matrixTransform(e.getScreenCTM());
          if (document.elementFromPoint(q.x, q.y) === e) return [q.x, q.y];
        }
        throw new Error("the whole wire is covered");
      }, n);
      await page.mouse.click(...p); await wrote("cutting a wire", () => page.keyboard.press("Delete"));
    },
    // another class or other arguments: a double-click on the box, and its text
    retext: async (id, text) => {
      const r = await rect(`${boxOf(id)} rect.body`);
      // a box that is a drawing (a keyboard, a scale) or shows what it found (quantize) is written in its inspector
      if (r.h > 40 && !(await page.$(`${boxOf(id)} .hchip`)) || (await cljs(`(klass (:text (get-in (current) [:boxes :${id}])))`)) .match(/^"(scale|quantize)"$/)) {
        await inspect(id); await page.fill("#inspector .insp-text", text);
        await wrote(`${id} as ${text}`, () => page.keyboard.press("Enter")); await page.keyboard.press("Escape"); return;
      }
      await page.mouse.dblclick(r.h > 40 ? r.x + 24 : r.x + r.w - 6, r.y + 6); await page.waitForSelector("#box-edit", { timeout: 5000 });
      await page.keyboard.press("Control+a"); await page.keyboard.type(text, { delay: 5 });
      await wrote(`${id} as ${text}`, () => page.keyboard.press("Enter"));
    },
    // ⌥+drag on the n-th number of a box's text
    dragNumber: async (id, n, px) => {
      const s = `${boxOf(id)} tspan.num`; await rect(`${boxOf(id)} rect.body`);
      if (!(await page.$(s))) {   // not written on the box: by its name, in the inspector
        await inspect(id); const e = await page.$(`#inspector label.insp-num[data-tok="${n}"] .insp-drag`), q = await e.boundingBox(), p = [q.x + q.width / 2, q.y + q.height / 2];
        await wrote(`the number ${n} of ${id}`, () => drag(p, [p[0] + px, p[1]])); await page.keyboard.press("Escape"); return;
      }
      const r = await page.evaluate(([s, n]) => { const r = document.querySelectorAll(s)[n].getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, [s, n]);
      await page.keyboard.down("Alt");
      await wrote(`the number ${n} of ${id}`, () => drag(r, [r[0] + px, r[1]])); await page.keyboard.up("Alt");
    },
    move: async (id, x, y) => {
      const r = await rect(`${boxOf(id)} rect.body`), b = JSON.parse(await cljs(`(let [b (get-in (current) [:boxes :${id}])] (js/JSON.stringify (clj->js [(:x b) (:y b)])))`).then(JSON.parse));
      const g = [r.x + 4, r.y + 6], a = await at(...b), z = [a[0] + x - b[0], a[1] + y - b[1]];
      await wrote(`moving ${id}`, () => drag(g, [g[0] + z[0] - a[0], g[1] + z[1] - a[1]]));
    },
    // the box's code window: { }, all of it written again, Ctrl+Enter
    code: async (id, text) => {
      const r = await rect(`${boxOf(id)} rect.body`);
      // (a box of a package just brought in is drawn again when its class arrives)
      const chip = await page.waitForSelector(`${boxOf(id)} .hchip[data-chip="code"]`, { state: "attached", timeout: 1500 }).catch(() => null);
      await page.waitForTimeout(300);
      if (chip) { const c = await chip.boundingBox(); await page.mouse.click(c.x + c.width / 2, c.y + c.height / 2); }
      else { await page.mouse.click(r.x + 4, r.y + 6); await page.keyboard.press("Control+ArrowDown"); }
      await page.waitForSelector("#code-win .cm-content", { timeout: 20000 });
      await page.click("#code-win .cm-content"); await page.keyboard.press("Control+a");
      await page.keyboard.insertText(text);
      await wrote(`the code of ${id}`, () => page.keyboard.press("Control+Enter"));
      await cljs("(close-code-win!)");
    },
    // into the line of a box with @, by its name, and back
    enter: async (id) => { const l = await cljs("(go-line)"); const r = await rect(`${boxOf(id)} rect.body`);
      await page.mouse.click(r.x + 4, r.y + 6); await page.keyboard.press("Control+ArrowDown"); await until("(go-line)", (x) => x !== l, `entering ${id}`); await settled(); },
    back: async () => { const l = await cljs("(go-line)"); await page.keyboard.press("Escape"); await until("(go-line)", (x) => x !== l, "coming back").catch(async () => { await page.keyboard.press("Control+ArrowUp"); await until("(go-line)", (x) => x !== l, "coming back"); }); await settled(); },
    undo: async () => { await wrote("undoing", () => page.keyboard.press("Control+z")); },
    click: async (id) => { const r = await rect(`${boxOf(id)} rect.body`); await page.mouse.click(r.x + r.w / 2, r.y + r.h / 2); await page.waitForTimeout(150); },
    // a control turned: pressed in its middle and dragged up (dy < 0) or down
    turn: async (id, dy) => {
      const r = await rect(`${boxOf(id)} rect.body`), p = [r.x + r.w / 2, r.y + r.h / 2];
      await wrote(`turning ${id}`, () => drag(p, [p[0], p[1] + dy]));
    },
    // a message box or a button clicked, when what it does is written in the work
    press: async (id) => { await wrote(`pressing ${id}`, () => h.click(id)); },
    remove: async (id) => { const r = await rect(`${boxOf(id)} rect.body`); await page.mouse.click(r.x + 4, r.y + 6); await wrote(`deleting ${id}`, () => page.keyboard.press("Delete")); },
    // the Annotate bar
    note: async (text, x, y) => {
      await page.click("#annot-toggle"); await page.click('[data-atool="text"]'); await page.fill("#annot-text", text);
      const p = await at(x, y); await wrote("the text", () => page.mouse.click(...p)); await page.click("#annot-done");
    },
    arrow: async (from, to) => {
      await page.click("#annot-toggle"); await page.click('[data-atool="arrow"]');
      await at(...to); const a = await at(...from), b = await at(...to);
      await wrote("the arrow", () => drag(a, b)); await page.click("#annot-done");
    },
    // Clojure written in the REPL: what is long to do by hand, or has no gesture. ready: when what it brings has come
    repl: async (code, ready) => {
      await wrote("the REPL", () => cljs(`(repl-eval! ${JSON.stringify(code)} :repl)`));
      if (ready) await until(ready, (x) => x === "true", ready);
    },
    snapshot: async (name) => { await wrote("the snapshot", () => cljs(`(snapshot ${JSON.stringify(name)})`)); },
  };
  return h;
}
