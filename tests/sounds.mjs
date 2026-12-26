// SPDX-License-Identifier: MPL-2.0
// Recording buffers: a sample box records what reaches it (rec … stop, or its length), keeps the sound in
// this browser and its description in the history; a reader~ plays it at the position of a phasor~; a
// sound file comes in decoded. In the app already loaded by tests/browser.mjs. check(label, ok, detail).
import { cljs } from "./gestures.mjs";

const until = async (page, src, ok, ms = 8000) => {
  const t0 = Date.now(); let got;
  while (Date.now() - t0 < ms) { got = await cljs(page, src); if (ok(got)) return got; await page.waitForTimeout(100); }
  return got;
};

export async function sounds(page, check) {
  const logs = [];
  // a 404 is the URL that must fail, below
  const onLog = (m) => { if ((m.type() === "error" || m.type() === "warning") && !/Failed to load resource/.test(m.text())) logs.push(m.text()); };
  const onErr = (e) => logs.push("pageerror: " + (e.stack || e.message));
  page.on("console", onLog); page.on("pageerror", onErr);
  if ((await cljs(page, "(:mode @hist)")) !== ":local") { check("a local work is open for the sound tests", false); return; }
  const osc = (await cljs(page, '(box "osc~ 220" 3600 100)')).trim();
  const s = (await cljs(page, '(box "sample 5" 3600 160)')).trim();
  const short = (await cljs(page, '(box "sample 0.3" 3900 160)')).trim();
  await cljs(page, `(connect ${osc} 0 ${s} 0) (connect ${osc} 0 ${short} 0)`);
  await cljs(page, "(play)");
  await until(page, '(= "running" (.-state (eng/ctx)))', (g) => g === "true", 5000);
  await page.waitForTimeout(300);
  const secs = (id) => `(snd/seconds (:data (get-in (current) [:boxes ${id}])))`;
  const events = "(depth-of (norm (:pos @world)))";

  // rec … stop
  const before = Number(await cljs(page, events));
  await cljs(page, `(send! ${s} :rec) (send! ${short} :rec)`);
  const shown = await until(page, `(boolean (:rec (second (last-shown ${s}))))`, (g) => g === "true", 3000);
  check("a sample shows that it records", shown === "true", shown);
  await page.waitForTimeout(700);
  await cljs(page, `(send! ${s} :stop)`);
  const took = await until(page, secs(s), (g) => Number(g) > 0);
  check("rec … stop keeps what was heard", Number(took) > 0.4 && Number(took) < 2, took);
  check("... as an event of the history", Number(await cljs(page, events)) > before, await cljs(page, events));
  check("... described with its peaks", (await cljs(page, `(count (:peaks (:data (get-in (current) [:boxes ${s}]))))`)) === "120");
  check("... and its sound is in this browser",
    (await until(page, `(get @snd/status (:audio (:data (get-in (current) [:boxes ${s}]))))`, (g) => g === ":here", 3000)) === ":here");
  const cut = await until(page, secs(short), (g) => Number(g) > 0);
  check("a sample stops by itself at its length", Math.abs(Number(cut) - 0.3) < 0.01, cut);
  check("the work's code writes it as (sample! …)",
    /\(sample! /.test(await cljs(page, "(patch->code (current))")), "");

  // punch-in: rec 0.3 keeps the first 0.3 s and records from there (here at half the level)
  const gp = (await cljs(page, '(box "gain~ 1" 3300 100)')).trim();
  const sp = (await cljs(page, '(box "sample 5" 3300 160)')).trim();
  const gl = (await cljs(page, '(box "snapshot~ 50 peak" 3300 220)')).trim();
  await cljs(page, `(connect ${osc} 0 ${gp} 0) (connect ${gp} 0 ${sp} 0) (connect ${gp} 0 ${gl} 0)`);
  await page.waitForTimeout(200);
  await cljs(page, `(send! ${sp} :rec)`); await page.waitForTimeout(600); await cljs(page, `(send! ${sp} :stop)`);
  const first = Number(await until(page, secs(sp), (g) => Number(g) > 0.4));
  await cljs(page, `(send! ${gp} 1 0.5)`); await page.waitForTimeout(200);
  const sent = await cljs(page, `(send! ${sp} [:rec 0.3])`); await page.waitForTimeout(150);
  const during = await cljs(page, `(let [n (eng/node ${sp})] [(some? n) (when n (pr-str (dissoc @(:rec n) :blocks :base))) (pr-str (last (get-in @eng/rt [:shows ${sp}])))])`);
  await page.waitForTimeout(250); await cljs(page, `(send! ${sp} :stop)`);
  // (the take of 0.6 s already passes for 0.7: wait for the new sound, written after it)
  const plen = await until(page, secs(sp), (g) => Number(g) !== first && Math.abs(Number(g) - 0.7) < 0.1, 8000);
  check("rec t keeps the sound until t and records from there", Math.abs(Number(plen) - 0.7) < 0.1, plen);
  const levels = await cljs(page, `(let [p (:peaks (:data (get-in (current) [:boxes ${sp}]))) n (count p)
                                        top (fn [xs] (apply max (map second xs)))]
                                    [(/ (js/Math.round (* 1000 (top (take (quot n 3) p)))) 1000)
                                     (/ (js/Math.round (* 1000 (top (take-last (quot n 3) p)))) 1000)])`);
  check("... the first part at its level, the take after it at the new one", /^\[0\.1[45]\d? 0\.0[78]\d?\]$/.test(levels),
        levels + " sent: " + sent + " during: " + during + " takes: " + await cljs(page, "(pr-str @snd/takes)") + " shows: " + await cljs(page, `(pr-str (take-last 4 (get-in @eng/rt [:shows ${sp}])))`) + " logs: " + logs.join(" | ") + " repl: " + await page.evaluate(() => [...document.querySelectorAll("#repl-out div")].slice(-6).map((d) => d.textContent).join(" | ")) + " gain out: " + await cljs(page, `(get-in @eng/rt [:states ${gl}])`) + " " + await cljs(page, `(pr-str (:data (get-in (current) [:boxes ${sp}])))`).then((x) => x.slice(0, 300)));
  // overwrite: ovr 0.1 replaces only what the take covers (at half the level again) and keeps what came after
  const hash = `(:audio (:data (get-in (current) [:boxes ${sp}])))`;
  await cljs(page, `(send! ${gp} 1 1)`); await page.waitForTimeout(200);
  const h0 = await cljs(page, hash);
  await cljs(page, `(send! ${sp} :rec)`); await page.waitForTimeout(800); await cljs(page, `(send! ${sp} :stop)`);
  const h1 = await until(page, hash, (g) => g !== h0, 8000);
  const full = Number(await cljs(page, secs(sp)));
  await cljs(page, `(send! ${gp} 1 0.5)`); await page.waitForTimeout(200);
  await cljs(page, `(send! ${sp} [:ovr 0.1])`); await page.waitForTimeout(250); await cljs(page, `(send! ${sp} :stop)`);
  const h2 = await until(page, hash, (g) => g !== h1, 8000);
  const olevels = await cljs(page, `(let [p (:peaks (:data (get-in (current) [:boxes ${sp}]))) n (count p)
                                         top (fn [xs] (apply max (map second xs)))]
                                     [(snd/seconds (:data (get-in (current) [:boxes ${sp}])))
                                      (/ (js/Math.round (* 1000 (apply min (map second p)))) 1000)
                                      (/ (js/Math.round (* 1000 (top (take-last (quot n 4) p)))) 1000)])`);
  const [olen2, omin, otail] = JSON.parse(olevels.replace(/ /g, ","));
  const olen = h2;
  check("ovr t keeps the length and what came after the take", Math.abs(olen2 - full) < 0.02 && Math.abs(otail - 0.15) < 0.01, olevels + " " + full + " " + olen);
  check("... and the take is in the middle, at its level", Math.abs(omin - 0.075) < 0.01, olevels);
  await cljs(page, `(delete ${gp} ${sp} ${gl})`);

  // a reader~ plays it
  const ph = (await cljs(page, '(box "phasor~ 2" 3600 260)')).trim();
  const rd = (await cljs(page, '(box "reader~ norm" 3600 310)')).trim();
  const lv = (await cljs(page, '(box "snapshot~ 100 peak" 3600 360)')).trim();
  await cljs(page, `(connect ${ph} 0 ${rd} 0) (connect ${s} 1 ${rd} 1) (connect ${rd} 0 ${lv} 0)`);
  const played = await until(page, `(get-in @eng/rt [:states ${lv}])`, (g) => Math.abs(Number(g) - 0.15) < 0.01);
  check("reader~ plays the recorded sound (an osc~ at 0.15)", Math.abs(Number(played) - 0.15) < 0.01, played);

  // a sound file comes in
  await cljs(page, `(-> (snd/lib) (.then (fn [L] (decode-sound! ${short} (.wav L #js [(js/Float32Array. 4800)] 48000)))))`);
  const loaded = await until(page, secs(short), (g) => Math.abs(Number(g) - 0.1) < 0.002);
  check("a sound file is decoded into a sample", Math.abs(Number(loaded) - 0.1) < 0.002, loaded);
  const saved = await cljs(page, `(save-sound ${s})`);
  await page.waitForTimeout(500);
  check("save-sound names a WAV file", /kairotic-[0-9a-f]{8}\.wav/.test(saved), saved + " " + logs.join(" | "));

  // sounds from URLs: a description that is only a URL is fetched by itself; load-sound! with a URL writes
  // it whole; a string on the left loads it; a URL that does not answer says so
  const u1 = (await cljs(page, '(box "sample" 3600 460)')).trim();
  const u2 = (await cljs(page, '(box "sample" 3900 460)')).trim();
  const u3 = (await cljs(page, '(box "sample" 3600 560)')).trim();
  const u4 = (await cljs(page, '(box "sample" 3900 560)')).trim();
  const url = '"tests/assets/a440.wav"';
  await cljs(page, `(sample! ${u1} {:url ${url}})`);
  const st = (id) => `(get @snd/status (:audio (:data (get-in (current) [:boxes ${id}]))))`;
  const got = await until(page, st(u1), (g) => g === ":here", 10000);
  check("a sample that is only a URL fetches its sound", got === ":here", got + " " + await cljs(page, "(pr-str @snd/failures)"));
  const len = await until(page, secs(u1), (g) => Math.abs(Number(g) - 1) < 0.01);
  check("... and learns its length (one second)", Math.abs(Number(len) - 1) < 0.01, len);
  await cljs(page, `(connect ${ph} 0 ${rd} 0) (disconnect ${s} 1 ${rd} 1) (connect ${u1} 1 ${rd} 1)`);
  const lvl = await until(page, `(get-in @eng/rt [:states ${lv}])`, (g) => Math.abs(Number(g) - 0.5) < 0.02);
  check("reader~ plays a sound from a URL (a sine at 0.5)", Math.abs(Number(lvl) - 0.5) < 0.02, lvl);
  await cljs(page, `(load-sound! ${u2} ${url})`);
  const whole = await until(page, `(let [d (:data (get-in (current) [:boxes ${u2}]))] [(:url d) (count (:peaks d))])`,
                            (g) => g === `[${url} 120]`, 10000);
  check("load-sound! with a URL writes the URL with the picture", whole === `[${url} 120]`, whole);
  await cljs(page, `(send! ${u3} ${url})`);
  const bystr = await until(page, `(:url (:data (get-in (current) [:boxes ${u3}])))`, (g) => g === url, 10000);
  check("a URL on the left of a sample loads it", bystr === url, bystr);
  // what a msg box sends: its words as keywords, with or without quotes, or after url
  const m1 = (await cljs(page, '(box "msg \\"tests/assets/a440.wav\\"" 3600 640)')).trim();
  const m2 = (await cljs(page, '(box "msg :url tests/assets/a440.wav" 3900 640)')).trim();
  const s1 = (await cljs(page, '(box "sample" 3600 690)')).trim();
  const s2 = (await cljs(page, '(box "sample" 3900 690)')).trim();
  await cljs(page, `(connect ${m1} 0 ${s1} 0) (connect ${m2} 0 ${s2} 0)`);
  await cljs(page, `(send! ${m1} :bang) (send! ${m2} :bang)`);
  const viaMsg = await until(page, `[(:url (:data (get-in (current) [:boxes ${s1}]))) (:url (:data (get-in (current) [:boxes ${s2}])))]`,
                             (g) => g === `[${url} ${url}]`, 10000);
  check('msg "url" and msg url … load a sample', viaMsg === `[${url} ${url}]`, viaMsg);
  await cljs(page, `(delete ${m1} ${m2} ${s1} ${s2})`);
  // a sound kept in an earlier session (in IndexedDB, not in memory) is described again when loaded
  await cljs(page, "(reset! snd/cache {}) (reset! snd/local {}) (reset! snd/status {}) (reset! snd/fetching {})");
  const again = (await cljs(page, '(box "sample" 4200 690)')).trim();
  await cljs(page, `(load-sound! ${again} ${url})`);
  // decoded at the rate of the engine: one second is as many frames as its rate
  const desc = await until(page, `(let [d (:data (get-in (current) [:boxes ${again}]))] [(= (:sr d) (:frames d)) (count (:peaks d))])`,
                           (g) => g === "[true 120]", 10000);
  check("a sound loaded in an earlier session keeps its length and picture", desc === "[true 120]",
        desc + " " + await cljs(page, `(pr-str (:data (get-in (current) [:boxes ${again}])))`));
  await cljs(page, `(delete ${again})`);
  await cljs(page, `(sample! ${u4} {:url "tests/assets/nothing-here.wav"})`);
  const failed = await until(page, st(u4), (g) => g === ":failed", 10000);
  check("a URL that does not answer says so", failed === ":failed", failed);

  // sources: github: through jsDelivr (this repository, at the commit that added the test sound), and
  // freesound: without a key, which says so
  const g1 = (await cljs(page, '(box "sample" 4200 460)')).trim();
  const g2 = (await cljs(page, '(box "sample" 4200 560)')).trim();
  await cljs(page, `(freesound-key! nil)`);
  await cljs(page, `(sample! ${g1} {:url "github:bonuoq/kairotic@fbcfa5fcb2208973eea6a71f49d8ac14bc308a9e/tests/assets/a440.wav"})`);
  const glen = await until(page, secs(g1), (g) => Math.abs(Number(g) - 1) < 0.01, 20000);
  check("github: loads a sound of a repository through jsDelivr", Math.abs(Number(glen) - 1) < 0.01, glen + " " + await cljs(page, st(g1)));
  // without @ref jsDelivr serves the latest semver tag (v0.1.0-alpha here, which has no tests/assets/): main first
  const g3 = (await cljs(page, '(box "sample" 4500 460)')).trim();
  const g4 = (await cljs(page, '(box "sample" 4500 560)')).trim();
  await cljs(page, `(sample! ${g3} {:url "github:bonuoq/kairotic/tests/assets/a440.wav"})`);
  const g3len = await until(page, secs(g3), (g) => Math.abs(Number(g) - 1) < 0.01, 40000);
  check("github: without @ref looks at main", Math.abs(Number(g3len) - 1) < 0.01, g3len + " " + await cljs(page, st(g3)));
  await cljs(page, `(sample! ${g4} {:url "github:bonuoq/kairotic@main/tests/assets/nothing-here.wav"})`);
  await until(page, st(g4), (g) => g === ":failed", 40000);
  const g4why = await cljs(page, `(get @snd/failures (:audio (:data (get-in (current) [:boxes ${g4}]))))`);
  check("a github: file that is not there says where it looked", /not in @main of bonuoq\/kairotic/.test(g4why) && !/CORS/.test(g4why), g4why);
  await cljs(page, `(delete ${g3} ${g4})`);
  await cljs(page, `(sample! ${g2} {:url "freesound:12345"})`);
  const nokey = await until(page, st(g2), (g) => g === ":failed", 5000);
  const why = await cljs(page, `(get @snd/failures (:audio (:data (get-in (current) [:boxes ${g2}]))))`);
  check("freesound: without an API key says it needs one", nokey === ":failed" && /API key/.test(why), nokey + " " + why);

  await cljs(page, `(send! ${short} :clear)`);
  const cleared = await until(page, secs(short), (g) => g === "0");
  check("clear empties it", cleared === "0", cleared);

  // a new text for an osc~, a gain~, a sig~ or a phasor~ (a number dragged): the same node goes there, no click (#650)
  const uo = (await cljs(page, '(box "osc~ 300" 3600 900)')).trim();
  const ug = (await cljs(page, '(box "gain~ 0.2" 3600 960)')).trim();
  const us = (await cljs(page, '(box "sig~ 0.1" 3800 900)')).trim();
  const up = (await cljs(page, '(box "phasor~ 2" 3900 900)')).trim();
  const ud = (await cljs(page, '(box "dac~ 1 2" 3600 1020)')).trim();
  // in the graph that sounds: a param is only computed where it is heard
  await cljs(page, `(connect ${uo} 0 ${ug} 0) (connect ${ug} 0 ${ud} 0)`);
  await until(page, `(every? some? [(eng/node ${uo}) (eng/node ${ug}) (eng/node ${us}) (eng/node ${up})])`, (g) => g === "true", 5000);
  await cljs(page, `(set! (.-kairoticTestNodes js/window) [(:osc (eng/node ${uo})) (:g (eng/node ${ug})) (:c (eng/node ${us})) (:out (eng/node ${up}))])`);
  await cljs(page, `(text! ${uo} "osc~ 310") (text! ${ug} "gain~ 0.3") (text! ${us} "sig~ 0.4") (text! ${up} "phasor~ 3")`);
  await page.waitForTimeout(400);
  check("a new text keeps the node of an osc~, a gain~, a sig~ and a phasor~ (no click)",
    (await cljs(page, `(mapv identical? (.-kairoticTestNodes js/window) [(:osc (eng/node ${uo})) (:g (eng/node ${ug})) (:c (eng/node ${us})) (:out (eng/node ${up}))])`)) === "[true true true true]");
  const vals = await cljs(page, `[(.. (:osc (eng/node ${uo})) -frequency -value) (.. (:g (eng/node ${ug})) -gain -value) @(:hz (eng/node ${up}))]`);
  const [fq, gn, hz] = JSON.parse(vals.replace(/ /g, ","));
  check("... and moves it to the new value", Math.abs(fq - 310) < 0.5 && Math.abs(gn - 0.3) < 0.01 && hz === 3, vals);
  await cljs(page, `(delete ${uo} ${ug} ${us} ${up} ${ud})`);

  // a ramp, a metro and a counter keep going when their text changes (a number dragged): they are not reset
  const rp = (await cljs(page, '(box "ramp 0 1 4" 4400 100)')).trim();
  const mt = (await cljs(page, '(box "metro 200" 4400 160)')).trim();
  const ct = (await cljs(page, '(box "counter 1" 4400 220)')).trim();
  await cljs(page, `(connect ${mt} 0 ${ct} 0)`);
  await cljs(page, `(send! ${rp} :bang) (send! ${mt} :bang)`);
  await page.waitForTimeout(700);
  const stOf = (id) => cljs(page, `(get-in @eng/rt [:states ${id}])`);
  const before2 = await cljs(page, `[(:on (get-in @eng/rt [:states ${rp}])) (get-in @eng/rt [:states ${ct}])]`);
  await cljs(page, `(text! ${rp} "ramp 0 1 8") (text! ${mt} "metro 100") (text! ${ct} "counter 2")`);
  const rs = await stOf(rp);
  check("a ramp on its way goes on when its length changes", /:on true/.test(rs) && /:s 8/.test(rs), rs + " (before: " + before2 + ")");
  const ms = await stOf(mt);
  check("... a metro keeps ticking at its new interval", /:on true/.test(ms) && /:ms 100/.test(ms), ms);
  const c0 = Number(await stOf(ct));
  await page.waitForTimeout(500);
  const c1 = Number(await stOf(ct));
  check("... and a counter keeps its count, now in steps of 2", c0 > 0 && c1 > c0 && (c1 - c0) % 2 === 0, `${c0} → ${c1}`);
  // the same while its number is dragged with ⌥ (a ghost, preview!), and still a moment later, when the trees are sent
  await cljs(page, `(text! ${rp} "ramp 0 1 4 loop") (send! ${rp} :bang)`);
  await cljs(page, `(preview! {:texts {${rp} "ramp 0 1 6 loop"}})`);
  await page.waitForTimeout(400);
  const gs = await stOf(rp);
  check("... and while a number of it is dragged (a ghost), a moment later too", /:on true/.test(gs) && /:s 6/.test(gs), gs);
  await cljs(page, `(keep! ${rp})`);
  await page.waitForTimeout(200);
  check("... and when it is let go", /:on true/.test(await stOf(rp)), await stOf(rp));
  // ... and when the change is undone (#650)
  const cu0 = Number(await stOf(ct));
  await cljs(page, `(text! ${mt} "metro 150")`);
  await cljs(page, "(undo)");
  await until(page, `(:ms (get-in @eng/rt [:states ${mt}]))`, (x) => x === "100", 3000);
  await page.waitForTimeout(400);
  const um = await stOf(mt);
  check("... a metro whose interval is undone goes on ticking, and the counter after it counting", /:on true/.test(um) && /:ms 100/.test(um) && Number(await stOf(ct)) > cu0, `${um} ${cu0} → ${await stOf(ct)}`);
  // ... and when it is undone at once, before the trees are sent (30 ms, longer in a busy page): in one call
  await cljs(page, `(do (text! ${mt} "metro 150") (undo))`);
  await until(page, `(:ms (get-in @eng/rt [:states ${mt}]))`, (x) => x === "100", 3000);
  const uq = await stOf(mt);
  check("... also when it is undone at once", /:on true/.test(uq) && /:ms 100/.test(uq), uq);
  await cljs(page, `(text! ${ct} "counter 5")`);
  const cu1 = Number(await stOf(ct));
  await cljs(page, "(undo)");
  await page.waitForTimeout(300);
  check("... and a counter keeps its count", Number(await stOf(ct)) >= cu1, `${cu1} → ${await stOf(ct)}`);
  await cljs(page, `(text! ${rp} "phasor~ 1")`);
  check("a new class forgets what the box held", (await stOf(rp)) === "nil", await stOf(rp));
  await cljs(page, `(delete ${rp} ${mt} ${ct})`);
  // a loadbang carries its own bang: pressed, it sends it again
  const lb = (await cljs(page, '(box "loadbang" 4400 300)')).trim();
  const pr = (await cljs(page, '(box "counter 1" 4400 360)')).trim();
  await cljs(page, `(connect ${lb} 0 ${pr} 0)`);
  const has = await page.evaluate((id) => !!document.querySelector(`#scene .box[data-box="${id.slice(1)}"] .lbang`), lb);
  check("a loadbang shows a bang of its own", has);
  const n0 = Number((await stOf(pr)) === "nil" ? 0 : await stOf(pr));
  await page.evaluate((id) => { const c = document.querySelector(`#scene .box[data-box="${id.slice(1)}"] .lbang`);
    c.scrollIntoView({ block: "center", inline: "center" }); }, lb);
  const lr = await page.evaluate((id) => { const r = document.querySelector(`#scene .box[data-box="${id.slice(1)}"] .lbang`).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, lb);
  await page.mouse.click(lr[0], lr[1]);
  await page.waitForTimeout(200);
  check("... pressed, it sends its bang again", Number(await stOf(pr)) === n0 + 1, `${n0} → ${await stOf(pr)}`);
  await cljs(page, `(delete ${lb} ${pr})`);

  await cljs(page, "(stop)");
  await cljs(page, `(delete ${osc} ${s} ${short} ${ph} ${rd} ${lv} ${u1} ${u2} ${u3} ${u4} ${g1} ${g2})`);
  page.off("console", onLog); page.off("pageerror", onErr);
  check("no errors in the console during the sound tests", logs.length === 0, logs.join(" | ").slice(0, 800));
}
