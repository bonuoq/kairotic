// SPDX-License-Identifier: MPL-2.0
// Makes the example works by using the app, step by step, and saves each as a .kairotic with its whole history (#382):
//   node site/build.mjs && node examples/works/make.mjs out-folder [canon …]
// A work is data, examples/works/<id>.edn, read in the page by the app's own reader: each step is a list of gestures,
// each gesture a vector, [:box "tree" 60 50 :as :tree], whose first keyword is a hand of hands.mjs and whose arguments
// are the hand's (a keyword names a box that a gesture before it named with :as, or is a box's own id, :b2); [:repl …]
// holds Clojure the REPL evaluates, and :until what has to hold before the next gesture. #work/text "dir/file" is the
// text of a file beside the work, #work/edn ["dir/file.edn" :key …] a value in one.
// Between one step and the next, the clock of the page goes on as a person's would; nothing is waited for.
import { chromium } from "playwright";
import { createServer } from "node:http";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { hands } from "./hands.mjs";

const WORKS = ["canon", "answer", "free-to-written", "tresillo", "drone", "wind", "second-voice", "keys", "one-round", "one-line", "one-sound"];
const here = (f) => new URL(f, import.meta.url);

// what a work says, read in the page by clojure.edn: {id title branch steps: [{en es do: [{hand args as until}]}]}, an
// argument a string, a number, {ref} for a keyword or {form} for Clojure written out
const READ = `(let [files (js->clj (.-__workFiles js/window))
      edn (fn [p] (clojure.edn/read-string (get files p)))
      w (clojure.edn/read-string {:readers {'work/text (fn [p] (get files p)) 'work/edn (fn [[p & ks]] (get-in (edn p) (vec ks)))}}
                                 (.-__workText js/window))
      arg (fn [x] (cond (keyword? x) {:ref (name x)} (or (string? x) (number? x)) x (seq? x) {:form (pr-str x)}
                        :else (throw (js/Error. (str "an argument no hand takes: " (pr-str x))))))
      gesture (fn [[hand & xs]]
                (loop [xs xs g {:hand (name hand) :args []}]
                  (cond (empty? xs) g
                        (#{:as :until} (first xs)) (recur (drop 2 xs) (assoc g (first xs) (arg (second xs))))
                        :else (recur (rest xs) (update g :args conj (arg (first xs)))))))]
  (js/JSON.stringify (clj->js (update w :steps (fn [ss] (mapv #(update % :do (fn [gs] (mapv gesture gs))) ss))))))`;

/** A work, read from its EDN by the page (the app has to be loaded). */
async function readWork(page, h, id) {
  const text = readFileSync(here(`${id}.edn`), "utf8"), files = {};
  for (const m of text.matchAll(/#work\/(?:text|edn)\s+\[?\s*"([^"]+)"/g)) files[m[1]] = readFileSync(here(m[1]), "utf8");
  await page.evaluate(([t, f]) => { window.__workText = t; window.__workFiles = f; }, [text, files]);
  const json = await h.cljs(READ);
  if (json.startsWith("ERR")) throw new Error(`${id}.edn: ${json}`);
  return JSON.parse(JSON.parse(json));
}

/** Does one gesture of a step with the hands; w holds the boxes the work has named. */
async function gesture(h, w, g) {
  const val = (x) => {
    if (x === null || typeof x !== "object") return x;
    if ("form" in x) return x.form;
    if (x.ref in w) return w[x.ref];
    if (/^b\d+$/.test(x.ref)) return x.ref;
    throw new Error(`:${x.ref} names no box yet`);
  };
  if (g.hand === "repl") return h.repl(g.args.map(val).join("\n"), g.until && val(g.until));
  const hand = g.hand.replace(/-(\w)/g, (_, c) => c.toUpperCase());
  if (["page", "cljs", "until"].includes(hand) || typeof h[hand] !== "function") throw new Error(`no hand :${g.hand}`);
  const got = await h[hand](...g.args.map(val));
  if (g.as) w[g.as.ref] = got;
}

const [out, ...only] = process.argv.slice(2);
if (!out) { console.error("node examples/works/make.mjs OUT [work …]"); process.exit(2); }
mkdirSync(out, { recursive: true });

// the site as built, in UTF-8
const SITE = fileURLToPath(new URL("../../_site", import.meta.url));
const TYPES = { ".html": "text/html", ".mjs": "text/javascript", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".wasm": "application/wasm", ".svg": "image/svg+xml" };
const server = createServer((req, res) => {
  let f = join(SITE, normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)));
  if (f.endsWith("/")) f += "index.html";
  try {
    const b = readFileSync(f), t = TYPES[extname(f)] || "text/plain";
    res.writeHead(200, { "content-type": t === "application/wasm" ? t : `${t}; charset=utf-8` }); res.end(b);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const url = `http://127.0.0.1:${server.address().port}/`;

const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
for (const id of only.length ? only : WORKS) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 2 });
  await page.addInitScript(() => { const now = Date.now.bind(Date); let ahead = 0; Date.now = () => now() + ahead; window.__later = (ms) => { ahead += ms; }; });
  page.on("pageerror", (e) => console.error("page:", e.message));
  await page.goto(new URL("?peer=off", url).href);
  const h = hands(page), w = {};
  await h.until("(some? (resolve 'tx-log))", (x) => x === "true", "the app did not load");
  await page.waitForTimeout(2500);
  const work = await readWork(page, h, id);
  await h.cljs(`(open-work! :local "example-${id}" ${JSON.stringify(work.title.en)})`);
  await h.until("(:mode @hist)", (x) => x === ":local", "no local work open");
  await page.waitForTimeout(800);
  await h.cljs("(dismiss-welcome!)");
  try {
    for (const [i, step] of work.steps.entries()) {
      for (const g of step.do) await gesture(h, w, g);
      // a pause that is always the same for each step, longer after listening
      await page.evaluate((ms) => window.__later(ms), 4000 + ((i * 7919) % 17) * 1000);
      if (process.env.SHOW) console.log(i, step.en);
    }
  } catch (e) { await page.screenshot({ path: join(out, `${id}-error.png`) }); throw e; }
  const b64 = await page.evaluate(async () => {
    const b = await scittle.core.eval_string("(in-ns 'user) (export-bytes {:anonymous true})");
    let s = ""; for (const x of b) s += String.fromCharCode(x); return btoa(s);
  });
  writeFileSync(join(out, `${id}.kairotic`), Buffer.from(b64, "base64"));
  await page.screenshot({ path: join(out, `${id}.png`) });
  console.log(resolve(out, `${id}.kairotic`), await h.cljs("(frequencies (map :type (tx-log)))"));
  if (process.env.SHOW) console.log(await h.cljs("(mapv (juxt :type :via :event) (tx-log))"), await h.cljs("(patch->code (current))"));
  await page.close();
}
await browser.close();
server.close();
