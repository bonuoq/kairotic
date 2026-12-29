// SPDX-License-Identifier: MPL-2.0
// Kairotic · @kairotic/cac · aside: bass.mjs and figuration.mjs asked off the page's thread. A phrase takes the engine seconds, and on the
// page's own thread nothing would be drawn or played meanwhile: each box has a Worker, and what it no longer wants
// is stopped (a melody dragged asks many times over).
//
// A module Worker cannot be started from another origin (npm's CDN), but it can import from it: it starts from a few
// lines of its own, which import the kernel asked (from) from beside this file. Where there is no Worker (Node), or it cannot start,
// the same module answers here.

const kernel = (from) => new URL(`./${from}`, import.meta.url).href;
const source = (from) => `const ready = import(${JSON.stringify(kernel(from))}).then((m) => m.default);
ready.then(() => postMessage({ ready: true }), (e) => postMessage({ broken: String(e && e.message || e) }));
onmessage = async ({ data: { n, ask, args } }) => {
  try { postMessage({ n, value: await (await ready)[ask](...args) }); } catch (e) { postMessage({ n, error: String(e && e.message || e) }); }
};`;
const IDLE = 120000;   // a box that asks nothing for this long gives its Worker back (ms)

const here = async (from, ask, args) => (await import(kernel(from))).default[ask](...args);
const boxes = new Map();
let able = typeof Worker === "function" && typeof Blob === "function" && typeof URL.createObjectURL === "function", asked = 0;

function start(id, from) {
  const url = URL.createObjectURL(new Blob([source(from)], { type: "text/javascript" })), worker = new Worker(url, { type: "module" });
  const box = { from, worker, waiting: new Map(), idle: null };
  // (it could not start: what waits is answered here, and what comes after)
  const broken = () => { able = false; stop(id, box); for (const w of box.waiting.values()) here(from, w.ask, w.args).then(w.resolve, w.reject); box.waiting.clear(); };
  worker.onmessage = ({ data }) => {
    if (data.ready) return URL.revokeObjectURL(url);
    if (data.broken) return broken();
    const w = box.waiting.get(data.n);
    if (!w) return;
    box.waiting.delete(data.n);
    if (!box.waiting.size) box.idle = setTimeout(() => stop(id, box), IDLE);
    data.error === undefined ? w.resolve(data.value) : w.reject(new Error(data.error));
  };
  worker.onerror = (e) => { e.preventDefault?.(); broken(); };
  boxes.set(id, box);
  return box;
}
function stop(id, box) { clearTimeout(box.idle); box.worker.terminate(); if (boxes.get(id) === box) boxes.delete(id); }

/** What a box asks of a kernel (from: "bass.mjs", or "figuration.mjs"): a function's name (ask: "cadences", "plan", "bass";
 *  "figure", "levels", "choices") and its arguments (plain data). With fresh, or of another kernel than before, what it asked before is of no use any more: it is stopped, and its promises never answer. */
export function ask(id, name, args, { fresh = false, from = "bass.mjs" } = {}) {
  let box = boxes.get(id);
  if (box && ((fresh && box.waiting.size) || box.from !== from)) { stop(id, box); box = null; }
  if (!able) return here(from, name, args);
  box = box || start(id, from);
  clearTimeout(box.idle);
  return new Promise((resolve, reject) => { const n = ++asked; box.waiting.set(n, { ask: name, args, resolve, reject }); box.worker.postMessage({ n, ask: name, args }); });
}

// (a box loads the module's default export: api/import-module)
export default { ask };
