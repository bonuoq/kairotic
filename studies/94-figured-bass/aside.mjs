// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 94 · aside: the engines asked off the page's thread, one Worker an engine, so that the page is drawn
// and played while they search, and each column comes as soon as its engine is done. The same way as cac's
// (packages/cac/assets/aside.mjs): a module Worker started from a few lines of its own, which import the engines from
// beside this file; what is no longer wanted (another phrase chosen) is stopped. Where there is no Worker, or it cannot
// start, the same module answers here, on the page's thread, as before.

const kernel = new URL("./kairotic/challenge.mjs", import.meta.url).href;
const source = `const ready = import(${JSON.stringify(kernel)});
ready.then(() => postMessage({ ready: true }), (e) => postMessage({ broken: String(e && e.message || e) }));
onmessage = async ({ data: { n, ask, args } }) => {
  try { postMessage({ n, value: (await ready)[ask](...args) }); } catch (e) { postMessage({ n, error: String(e && e.message || e) }); }
};`;

const here = async (ask, args) => (await import(kernel))[ask](...args);
const workers = new Map();
let able = typeof Worker === "function" && typeof Blob === "function" && typeof URL.createObjectURL === "function", asked = 0;

function start(id) {
  const url = URL.createObjectURL(new Blob([source], { type: "text/javascript" })), worker = new Worker(url, { type: "module" });
  const w = { worker, waiting: new Map() };
  // (it could not start: what waits is answered here, and what comes after)
  const broken = () => { able = false; stop(id, w); for (const x of w.waiting.values()) here(x.ask, x.args).then(x.resolve, x.reject); w.waiting.clear(); };
  worker.onmessage = ({ data }) => {
    if (data.ready) return URL.revokeObjectURL(url);
    if (data.broken) return broken();
    const x = w.waiting.get(data.n);
    if (!x) return;
    w.waiting.delete(data.n);
    data.error === undefined ? x.resolve(data.value) : x.reject(new Error(data.error));
  };
  worker.onerror = (e) => { e.preventDefault?.(); broken(); };
  workers.set(id, w);
  return w;
}
function stop(id, w) { w.worker.terminate(); if (workers.get(id) === w) workers.delete(id); }

/** Ask engine id's Worker for a function of challenge.mjs (name) with its arguments (plain data). With fresh, what it was
 *  asked before is no longer wanted: its Worker is stopped and its promises never answer. */
export function ask(id, name, args, { fresh = false } = {}) {
  let w = workers.get(id);
  if (w && fresh && w.waiting.size) { stop(id, w); w = null; }
  if (!able) return here(name, args);
  w = w || start(id);
  return new Promise((resolve, reject) => {
    const n = ++asked;
    w.waiting.set(n, { ask: name, args, resolve, reject });
    // (what cannot be copied to a Worker is answered here)
    try { w.worker.postMessage({ n, ask: name, args }); } catch (e) { w.waiting.delete(n); here(name, args).then(resolve, reject); }
  });
}

/** Are the engines asked off the page's thread? */
export const aside = () => able;
