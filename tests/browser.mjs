// SPDX-License-Identifier: MPL-2.0
// Runs tests/run.html (built as _site/tests.html) in a headless Chromium: node tests/browser.mjs [url]
import { chromium } from "playwright";
import { gestures, cljs } from "./gestures.mjs";
import { perform } from "./perform.mjs";
import { db } from "./db.mjs";
import { fold } from "./fold.mjs";
import { editor } from "./editor.mjs";
import { jam } from "./jam.mjs";
import { corefns } from "./corefns.mjs";
import { fnbox } from "./fnbox.mjs";
import { buttons } from "./buttons.mjs";
import { boxnames } from "./boxnames.mjs";
import { grip } from "./grip.mjs";
import { feedback } from "./feedback.mjs";
import { canvasmsg } from "./canvasmsg.mjs";
import { views } from "./views.mjs";
import { retouch } from "./retouch.mjs";
import { html } from "./html.mjs";
import { zorder } from "./zorder.mjs";
import { ids } from "./ids.mjs";
import { clipboard } from "./clipboard.mjs";
import { codetab } from "./codetab.mjs";
import { probes } from "./probes.mjs";
import { helplayout } from "./helplayout.mjs";
import { recipe } from "./recipe.mjs";
import { numinput } from "./numinput.mjs";
import { suggest } from "./suggest.mjs";
import { argdrag } from "./argdrag.mjs";
import { presets } from "./presets.mjs";
import { present, presetsTutorial, oneTwoTreeTutorial, patternsTutorial } from "./present.mjs";
import { topics } from "./topics.mjs";
import { audioin } from "./audioin.mjs";
import { sounds } from "./sounds.mjs";
import { analysis } from "./analysis.mjs";
import { record } from "./record.mjs";
import { ring } from "./ring.mjs";
import { ringaudio } from "./ringaudio.mjs";
import { layout } from "./layout.mjs";
import { zoom } from "./zoom.mjs";
import { release } from "./release.mjs";
import { embed } from "./embed.mjs";
import { relays } from "./relays.mjs";
import { layers } from "./layers.mjs";
import { theory } from "./theory.mjs";
import { cac } from "./cac.mjs";
import { oneround } from "./oneround.mjs";
import { oneline } from "./oneline.mjs";
import { onesound } from "./onesound.mjs";
import { data } from "./data.mjs";
import { words } from "./words.mjs";
import { claude } from "./claude.mjs";
import { agent } from "./agent.mjs";
import { craft } from "./craft.mjs";
import { help } from "./help.mjs";
import { components } from "./components.mjs";
import { gendy } from "./gendy.mjs";
import { spectral } from "./spectral.mjs";
import { faustpoly } from "./faustpoly.mjs";
import { labaudio } from "./labaudio.mjs";
import { wiremute } from "./wiremute.mjs";
import { patterns } from "./patterns.mjs";
import { faustview } from "./faustview.mjs";
import { faustrecipe } from "./faustrecipe.mjs";
import { realize } from "./realize.mjs";
import { patching } from "./patching.mjs";
import { io } from "./io.mjs";
import { net } from "./net.mjs";
import { learn } from "./learn.mjs";
import { lines } from "./lines.mjs";
import { timeline } from "./timeline.mjs";
import { futures } from "./futures.mjs";
import { variants } from "./variants.mjs";
import { workfile } from "./workfile.mjs";

const url = process.argv[2] || "http://localhost:8000/tests.html";
const base = url.replace(/tests\.html.*$/, "");
// sound without a click, and a fake microphone (a beep) that is allowed without asking: for adc~
const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required",
                                               "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });
const r = { total: 0, failed: [] };
// the last check of each suite, so a suite that hangs says where (see inApp)
const last = {};
const checker = (suite) => (label, ok, detail) => { r.total += 1; last[suite] = label; if (!ok) r.failed.push({ suite, label, detail: detail || "" }); };
const message = (e) => String(e && e.message || e);
// how long each part takes, printed at the end (and in the run's summary on GitHub Actions)
const timings = [];
const timed = async (name, fn) => {
  const t0 = Date.now();
  try { return await fn(); } finally { timings.push({ name, ms: Date.now() - t0 }); }
};

// the analysis suite waits for the other blocks to finish (see the end): its transcriptions hear a take as it
// sounds, and with the app block still running beside it (longer now than the audio block) notes came late,
// split or missing
let quietNow;
const quiet = new Promise((r) => { quietNow = r; });

// The blocks below run at the same time: each has a browser context of its own (browser.newPage makes
// one, browser.newContext too), so they share no page, localStorage or IndexedDB. Inside each app block
// the suites run one after another, in their order, on the same page.

// 1. tests/run.html: the ClojureScript tests, in the page
async function unit() {
  const check = checker("tests.html");
  try {
    const page = await browser.newPage();
    page.on("pageerror", (e) => console.error("page error:", e.message));
    await page.goto(url);
    await page.waitForFunction(() => window.kairoticTests, null, { timeout: 90000 });
    const t = await page.evaluate(() => window.kairoticTests);
    r.total += t.total;
    r.failed.push(...t.failed);
  } catch (e) { check("tests.html ran", false, message(e)); }
}

// 2. the app itself loads, every part of the page, without an error (e.g. a symbol used before it is
// defined); then the gestures and the rest, one suite after another, in the app just loaded
const appSuites = [
  ["gestures", gestures, "the gestures ran"],
  ["patching", patching, "the patching tests ran"],
  ["perform", perform, "the Perform tests ran"],
  ["db", db, "the history-as-database tests ran"],
  ["fold", fold, "the folded history tests ran"],
  ["editor", editor, "the editor tests ran"],
  ["jam", jam, "the jam tests ran"],
  ["corefns", corefns, "the function box tests ran"],
  ["fnbox", fnbox, "the fn box tests ran"],
  ["buttons", buttons, "the buttons and order symbols tests ran"],
  ["boxnames", boxnames, "the box names tests ran"],
  ["grip", grip, "the grey grip tests ran"],
  ["feedback", feedback, "the feedback tests ran"],
  ["canvasmsg", canvasmsg, "the canvas message tests ran"],
  ["views", views, "the view tests ran"],
  ["retouch", retouch, "the tests of what is changed by hand ran"],
  ["html", html, "the html box tests ran"],
  ["zorder", zorder, "the z-order tests ran"],
  ["ids", ids, "the box id tests ran"],
  ["clipboard", clipboard, "the clipboard tests ran"],
  ["codetab", codetab, "the Code tab tests ran"],
  ["probes", probes, "the probe tests ran"],
  ["recipe", recipe, "the recipe tests ran"],
  ["numinput", numinput, "the number input tests ran"],
  ["suggest", suggest, "the box suggestion tests ran"],
  ["argdrag", argdrag, "the number drag tests ran"],
  ["presets", presets, "the presets tests ran"],
  ["futures", futures, "the futures tests ran"],
  ["present", present, "the present tests ran"],
  ["layout", layout, "the layout tests ran"],
  // makes a line of its own in the local work, and archives it
  ["zoom", zoom, "the zoom tests ran"],
  ["relays", relays, "the relay tests ran"],
  ["layers", layers, "the layer tests ran"],
  ["theory", theory, "the theory tests ran"],
  // it composes whole chorales: about 200 s, and near 4 minutes by a slow runner
  ["cac", cac, "the cac tests ran", 360000],
  ["components", components, "the component tab tests ran"],
  ["oneround", oneround, "the one-round example tests ran"],
  ["oneline", oneline, "the one-line example tests ran"],
  ["onesound", onesound, "the one-sound example tests ran"],
  ["data", data, "the data tests ran"],
  ["words", words, "the text box tests ran"],
  ["claude", claude, "the Claude tab tests ran"],
  ["agent", agent, "the agent box tests ran"],
  ["craft", craft, "the craft tests ran"],
  // opens a solo work and a room of its own, then a local one again
  ["lines", lines, "the lines tests ran"],
  // makes lines of its own in the local work, and archives them
  ["timeline", timeline, "the timeline tests ran"],
  // opens the solo work a file makes, deletes it, then a local one again
  ["workfile", workfile, "the work file tests ran"],
  // opens other works, then a local one again
  ["release", release, "the release tests ran"],
  // opens a lesson (another local work): last
  ["presetsTutorial", presetsTutorial, "the presets tutorial tests ran"],
  ["patternsTutorial", patternsTutorial, "the patterns tutorial tests ran"],
  ["oneTwoTreeTutorial", oneTwoTreeTutorial, "the one-two-tree tutorial tests ran"],
  ["topics", topics, "the topics tests ran"],
  // help patches with several steps (lessons too)
  ["help", help, "the help patch tests ran"],
];
// 3. the suites that play sound, about half the time of the app's suites, in a second app of their
// own: each only needs a local work open (opened here as gestures opens it in the first app), makes its boxes in a place of the patch of its own, and
// deletes them at the end
const audioSuites = [
  ["audioin", audioin, "the audio input tests ran"],
  ["sounds", sounds, "the sound tests ran"],
  ["record", record, "the record tests ran"],
  ["ring", ring, "the ring tests ran"],
  ["ringaudio", ringaudio, "the ring~ tests ran"],
  ["gendy", gendy, "the gendy~ tests ran"],
  ["spectral", spectral, "the shift~ tests ran"],
  ["faustpoly", faustpoly, "the polyphonic faust~ tests ran"],
  ["faustview", faustview, "the faust~ patch view tests ran"],
  ["faustrecipe", faustrecipe, "the faust~ recipe tests ran"],
  ["variants", variants, "the faust~ variants tests ran"],
  ["labaudio", labaudio, "the lab~ audio tests ran"],
  ["wiremute", wiremute, "the wire mute tests ran"],
  ["realize", realize, "the realize~ tests ran"],
  ["patterns", patterns, "the patterns tests ran"],
  ["io", io, "the @kairotic/io tests ran"],
  ["net", net, "the @kairotic/net tests ran"],
  ["learn", learn, "the learn tests ran"],
  // last, and alone: its transcriptions depend on timing, so it waits for the other blocks to finish
  // (alongside them, a take could start late, a note split or lost and an overwrite check fail); its limit
  // counts the wait
  ["analysis", async (app, check) => { await quiet; return analysis(app, check); }, "the analysis tests ran", 900000],
];

// loads the app in a page of its own and runs suites in it; before(app, check) first and after(app,
// check) at the end, if given
async function inApp(name, suites, suite, { before, after } = {}) {
  const app = await browser.newPage();
  const appErrors = [];
  app.on("pageerror", (e) => appErrors.push(e.message));
  const loaded = await timed(name + " · load", async () => {
    // without a relay (?peer=off): the tests do not write to the site's relay, and do not depend on it
    await app.goto(base + "?peer=off");
    await app.waitForFunction(() => {
      try { return /local|Error|work/.test(document.getElementById("status").textContent) &&
                   scittle.core.eval_string("(in-ns 'user) (fn? feedback)") === true; }
      catch (_) { return /Error/.test((document.getElementById("status") || {}).textContent || ""); }
    }, null, { timeout: 90000 }).catch(() => {});
    const status = await app.evaluate(() => document.getElementById("status").textContent);
    const loaded = await app.evaluate(() => { try { return scittle.core.eval_string("(in-ns 'user) (fn? feedback)") === true; } catch (_) { return false; } });
    if (!loaded || /Error/.test(status)) r.failed.push({ suite: name, label: "the app loads", detail: status + " " + appErrors.join("; ") });
    r.total += 1;
    return loaded;
  });
  if (!loaded) return;
  const check = checker(suite);
  if (before) await before(app, check);
  for (const [n, fn, ran, limitMs] of suites)
    await timed(name + " · " + n, async () => {
      // a suite that hangs (a page that stops answering) fails after 4 minutes, saying its last check,
      // instead of using up the job
      let timer;
      const limit = new Promise((_, fail) => {
        const ms = limitMs || 240000;
        timer = setTimeout(() => fail(new Error(n + ": still running after " + Math.round(ms / 60000) + " minutes; its last check: " + (last[suite] || "none"))), ms);
      });
      try { await Promise.race([fn(app, check), limit]); } catch (e) { check(ran, false, message(e)); } finally { clearTimeout(timer); }
    });
  if (after) await after(app, check);
  if (appErrors.length) check("no page errors during the " + suite, false, appErrors.join("; "));
}

const app = () => inApp("app", appSuites, "gestures", { after: async (app, check) => {
  // GUN keeps its copy of the graph in IndexedDB (RAD), not in localStorage, where 5 MB filled up
  // ("localStorage max!") and every save failed
  const store = await app.evaluate(() => ({ rad: !!window.RindexedDB, peers: (window.kairoticPeers || []).length,
                                            ls: (localStorage.getItem("gun/") || "").length }));
  check("GUN keeps its copy in IndexedDB, not in localStorage", store.rad && store.ls === 0, JSON.stringify(store));
  check("... and the tests ran without a relay", store.peers === 0, JSON.stringify(store));
} });
// a local work, as tests/gestures.mjs opens it in the first app
const audio = () => inApp("audio", audioSuites, "audio", { before: async (app, check) => {
  await cljs(app, "(open-work! :local \"local\" \"Local\")");
  await app.waitForFunction(() => document.getElementById("manager").hidden, null, { timeout: 10000 }).catch(() => {});
  const mode = await cljs(app, "(:mode @hist)");
  check("a local work opens for the audio tests", mode === ":local", mode);
  // (it begins empty; the tests were written beside the example work, so it is loaded, as its button does)
  await cljs(app, '(gesture! "(load-example)")');
} });

// 3b. the help patches, all of them, step by step (issue #166): in an app of its own, beside the others
const helpLayout = () => inApp("help layout", [["helplayout", helplayout, "the help layout tests ran", 600000]], "help layout", { before: async (app, check) => {
  await cljs(app, "(open-work! :local \"local\" \"Local\")");
  await app.waitForFunction(() => document.getElementById("manager").hidden, null, { timeout: 10000 }).catch(() => {});
} });

// 4. a Release/Perform embed (issue #50), in a page of its own
async function embedded() {
  const check = checker("embed");
  try { await embed(browser, base, check); } catch (e) { check("the embed tests ran", false, message(e)); }
}

// 5. what an earlier version kept in localStorage ("gun/") reaches IndexedDB, in a browser context of its own
async function storage() {
  const check = checker("storage");
  try {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    await page.goto(base + "?peer=off");
    const soul = "kairotic-v1/data/migtest/doc1";
    await page.evaluate((soul) => {
      // the graph as GUN's localStorage adapter kept it: every node with its states, linked from the root
      const link = (s, k, to) => ({ _: { "#": s, ">": { [k]: 1 } }, [k]: { "#": to } });
      const graph = {
        "kairotic-v1": link("kairotic-v1", "data", "kairotic-v1/data"),
        "kairotic-v1/data": link("kairotic-v1/data", "migtest", "kairotic-v1/data/migtest"),
        "kairotic-v1/data/migtest": link("kairotic-v1/data/migtest", "doc1", soul),
        [soul]: { _: { "#": soul, ">": { json: 1, del: 1, t: 1 } }, json: JSON.stringify({ hello: "localStorage" }), del: false, t: 1 },
        "another-app": { _: { "#": "another-app", ">": { x: 1 } }, x: 1 },
      };
      localStorage.setItem("gun/", JSON.stringify(graph));
      localStorage.removeItem("kairotic.gun-migrated");
    }, soul);
    await page.reload();
    await page.waitForFunction(() => window.kairoticBackend && window.kairoticBackend.db, null, { timeout: 60000 });
    const got = await page.evaluate(async () => {
      const s = await window.kairoticBackend.db.doc("data/migtest/doc1").get();
      return s.exists ? s.data() : null;
    });
    check("data kept in localStorage by an earlier version is read after moving to IndexedDB", got && got.hello === "localStorage", JSON.stringify(got));
    // the move is done once IndexedDB has it: RAD answers the put after writing it (it writes in batches), and only
    // then is kairotic.gun-migrated written. Waited for, not a fixed time: on a loaded machine its answer came after
    // the 1.5 s waited before, so the page reloaded before IndexedDB had the data, and the answer, arriving after the
    // line below, wrote the time again over the minute set there
    const moved = await page.waitForFunction(() => localStorage.getItem("kairotic.gun-migrated"), null, { timeout: 30000 }).then(() => true, () => false);
    check("... and moved to IndexedDB (RAD answers once it has written it)", moved);
    // a minute later, our nodes leave localStorage and the other app's stay
    await page.evaluate(() => localStorage.setItem("kairotic.gun-migrated", String(Date.now() - 120000)));
    await page.reload();
    await page.waitForFunction(() => window.kairoticBackend && window.kairoticBackend.db, null, { timeout: 60000 });
    const left = await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem("gun/") || "{}")));
    check("... then it leaves localStorage, and what other apps keep there stays", JSON.stringify(left) === '["another-app"]', JSON.stringify(left));
    const again = await page.evaluate(async () => {
      const s = await window.kairoticBackend.db.doc("data/migtest/doc1").get();
      return s.exists ? s.data() : null;
    });
    check("... and it is still there, from IndexedDB", again && again.hello === "localStorage", JSON.stringify(again));
    await ctx.close();
  } catch (e) { check("the storage tests ran", false, message(e)); }
}

// KAIROTIC_TESTS_SERIAL=1 runs the blocks one after another, as before: to compare the times, or to
// rule out that a failure comes from running them together
// KAIROTIC_BENCH=1 (the tests workflow run by hand with bench) measures the Datalog index with long histories: only
// the db suite runs (after gestures, which opens the local work), alone, so the numbers are taken with the machine
// free and nothing that depends on real time (the audio suites) runs beside it
const blocks = process.env.KAIROTIC_BENCH
  ? [["app (bench)", () => inApp("app", appSuites.filter(([n]) => n === "gestures" || n === "db"), "gestures")]]
  : [["tests.html", unit], ["app", app], ["audio", audio], ["help layout", helpLayout], ["embed", embedded], ["storage", storage]];
const t0 = Date.now();
if (process.env.KAIROTIC_TESTS_SERIAL) { quietNow(); for (const [name, fn] of blocks) await timed(name, fn); }
else {
  const runs = blocks.map(([name, fn]) => [name, timed(name, fn)]);
  // every block but the audio one done (or failed): the analysis suite may start
  Promise.allSettled(runs.filter(([n]) => n !== "audio").map(([, p]) => p)).then(() => quietNow());
  await Promise.all(runs.map(([, p]) => p));
}
const wall = Date.now() - t0;
await browser.close();
const secs = (ms) => (ms / 1000).toFixed(1) + " s";
console.log("time:", timings.map((t) => `${t.name} ${secs(t.ms)}`).join(" · "), process.env.KAIROTIC_TESTS_SERIAL ? "· all, one after another:" : "· all, at the same time:", secs(wall));
// on GitHub Actions, also a notice on the run's page, readable without opening the log
if (process.env.GITHUB_ACTIONS)
  console.log("::notice title=Browser tests: time::" + timings.map((t) => `${t.name} ${secs(t.ms)}`).join(" · ") + " · all " + secs(wall));
if (process.env.GITHUB_STEP_SUMMARY) {
  const { appendFileSync } = await import("node:fs");
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, "### Browser tests: time\n\n| part | time |\n|---|---:|\n" +
    timings.map((t) => `| ${t.name} | ${secs(t.ms)} |`).join("\n") + `\n| **all${process.env.KAIROTIC_TESTS_SERIAL ? ", one after another" : ", at the same time"}** | **${secs(wall)}** |\n`);
}
for (const f of r.failed) console.log("✗", f.suite ? f.suite + " · " : "", f.label, f.detail ? "— " + f.detail : "");
// on GitHub Actions, each failure is also an annotation of the run (readable without the log)
// (at most 10 errors are shown per step: first all of them in one, short)
if (process.env.GITHUB_ACTIONS && r.failed.length)
  console.log(`::error title=${r.failed.length} failed::` + r.failed.map((f) => (f.suite ? f.suite + " · " : "") + f.label + (f.detail ? " — " + f.detail.slice(0, 160) : "")).join(" ¦ ").replace(/\n/g, " ").slice(0, 6000));
if (process.env.GITHUB_ACTIONS)
  for (const f of r.failed) console.log(`::error title=${(f.suite || "test").replace(/[:,\n]/g, " ")}::${(f.label + (f.detail ? " — " + f.detail : "")).replace(/\n/g, " ").slice(0, 900)}`);
console.log(r.failed.length ? `${r.failed.length} of ${r.total} failed` : `all ${r.total} passed`);
process.exit(r.failed.length || !r.total ? 1 : 0);
