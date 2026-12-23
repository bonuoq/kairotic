// SPDX-License-Identifier: MPL-2.0
// The faust~ boxes of a lab~ sound as one Faust program (#650, kairotic.labaudio): two boxes wired in the line of a
// lab~ @name are one node of audio, each box keeps its controls under its own labels, and the lab sounds.
// In the audio app of tests/browser.mjs with a local work open. check(label, ok, detail).
import { cljs } from "./gestures.mjs";

const until = async (page, src, ok, ms = 8000) => {
  const t0 = Date.now(); let got;
  while (Date.now() - t0 < ms) { got = await cljs(page, src); if (ok(got)) return got; await page.waitForTimeout(150); }
  return got;
};

const voice = 'import("stdfaust.lib");\n// a tone, added to what comes in\nprocess = _ + os.osc(hslider("freq", 220, 40, 2000, 0.01)) * 0.2;';
const filter = 'import("stdfaust.lib");\nprocess = fi.lowpass(2, hslider("cutoff", 1200, 50, 8000, 1));';

export async function labaudio(page, check) {
  if ((await cljs(page, "(:mode @hist)")) !== ":local") { check("a local work is open for the lab~ audio tests", false); return; }
  const lab = (await cljs(page, '(box "lab~ @joined" 6400 100)')).trim();
  await cljs(page, `(enter-line ${lab})`);
  await until(page, "(go-line)", (x) => x === '"joined"', 5000);
  // inside: inlet~ (b2) → voice → filter → outlet~ (b4), in place of the template's inlet~ → outlet~
  await cljs(page, '(box :b5 "faust~" 40 120) (box :b6 "faust~" 40 220)');
  await cljs(page, `(code :b5 ${JSON.stringify(voice)}) (code :b6 ${JSON.stringify(filter)})`);
  await cljs(page, "(disconnect :b2 0 :b4 0) (connect :b2 0 :b5 0) (connect :b5 0 :b6 0) (connect :b6 0 :b4 0)");
  await cljs(page, "(back-line)");
  await until(page, "(go-line)", (x) => x !== '"joined"', 5000);
  const ok = await until(page, `[(:status (cbox/compiled "faust" ${JSON.stringify(voice)})) (:status (cbox/compiled "faust" ${JSON.stringify(filter)}))]`,
                         (x) => x === "[:ok :ok]", 60000);
  check("the two faust~ boxes of the lab compile", ok === "[:ok :ok]", ok);
  const lvl = (await cljs(page, '(box "snapshot~ 100 peak" 6400 300)')).trim();
  await cljs(page, `(connect ${lab} 0 ${lvl} 0)`);
  await cljs(page, "(play)");

  const v = `${lab}.b5`, f = `${lab}.b6`;
  const ap = "(eng/audio-patch (eng/patch))";
  const aliases = await until(page, `(:aliases ${ap})`, (x) => x.includes(v) && x.includes(f), 60000);
  check("in the audio, the two boxes wired in the lab are one program", aliases.includes(v) && aliases.includes(f), aliases);
  const gid = await cljs(page, `(get (:aliases ${ap}) ${v})`);
  check("... one node of audio stands for both", (await cljs(page, `(some? (get-in @eng/rt [:nodes ${gid}]))`)) === "true", gid);
  const src = await cljs(page, `(get-in ${ap} [:boxes ${gid} :data :source])`);
  check("... its program holds each box's code in a group of its own, wired voice → filter",
        src.includes('hgroup(\\"b5\\"') && src.includes('hgroup(\\"b6\\"') && /s_\w*b6_0 = \(s_\w*b5_0\) : m_/.test(src), src);
  check("... each box keeps its own controls, under its own labels",
        (await until(page, `[(mapv :label (get-in @eng/rt [:nodes ${v} :info :params])) (mapv :label (get-in @eng/rt [:nodes ${f} :info :params]))]`,
                     (x) => x === '[["freq"] ["cutoff"]]', 20000)) === '[["freq"] ["cutoff"]]');
  await until(page, `(boolean @(:faust (get-in @eng/rt [:nodes ${gid}])))`, (x) => x === "true", 20000);
  const peak = `(or (get-in @eng/rt [:states ${lvl}]) 0)`;
  const p1 = await until(page, peak, (x) => Number(x) > 0.02, 8000);
  check("... and the lab sounds through it", Number(p1) > 0.02, p1);

  // a control of one box reaches the program: the filter's cutoff, by its own label
  await cljs(page, `(eng/effect! ${f} [:param [:cutoff 300]] (eng/now))`);
  check("a message to one box's control reaches its control in the program",
        (await cljs(page, `(get @(:values (get-in @eng/rt [:nodes ${f}])) "cutoff")`)) === "300");

  // S and M: a lab~ @name is a channel of sound; muted, nothing comes out of it, and its program is not made again
  const node = `(get-in @eng/rt [:nodes ${gid}])`;
  const before = await cljs(page, `(hash ${node})`);
  await cljs(page, `(mute ${lab})`);
  check("(mute :bN) mutes a lab~, kept in the work", (await cljs(page, `(get-in (current) [:boxes ${lab} :mute])`)) === "true");
  const quiet = await until(page, peak, (x) => Number(x) < 0.001, 8000);
  check("... nothing comes out of it", Number(quiet) < 0.001, quiet);
  check("... its joined program is the same node (no Faust compiled again)", (await cljs(page, `(hash ${node})`)) === before);
  check("... the box shows its M on", (await cljs(page, `(boolean (.querySelector js/document "#scene .box[data-box=\\"${lab.slice(1)}\\"] .ref-mute.on"))`)) === "true");
  check("... and the code of the work says so", (await cljs(page, "(shown-code (current))")).includes(`(mute ${lab})`));
  await cljs(page, `(unmute ${lab})`);
  const back = await until(page, peak, (x) => Number(x) > 0.02, 8000);
  check("(unmute :bN) lets it sound again", Number(back) > 0.02 && (await cljs(page, `(get-in (current) [:boxes ${lab} :mute])`)) === "nil", back);
  check("(mute \"@joined\") names the line: every box on screen that uses it", (await cljs(page, '(mute "@joined")')) === lab &&
        (await cljs(page, "(unmute \"@joined\")")) === lab);
  check("S and M belong to lab~ boxes: mute on another box fails, with why",
        (await cljs(page, `(try (mute ${lvl}) nil (catch :default e (ex-message e)))`)).includes("lab~ @name"));
  await page.click(`#scene .box[data-box="${lab.slice(1)}"] .ref-mute`, { force: true });
  check("a click on the M mutes it", (await until(page, `(get-in (current) [:boxes ${lab} :mute])`, (x) => x === "true", 3000)) === "true");
  await page.click(`#scene .box[data-box="${lab.slice(1)}"] .ref-mute`, { force: true });
  check("... and another lets it sound", (await until(page, `(get-in (current) [:boxes ${lab} :mute])`, (x) => x === "nil", 3000)) === "nil");

  // S: a lab~ in solo is heard, the other lab~ @ boxes go silent; for listening only, not in the work
  const other = (await cljs(page, '(box "lab~ @other-lab" 6700 100)')).trim();
  const otherOut = `${other}.b4`;
  await until(page, `(some? (get-in @eng/rt [:nodes ${otherOut}]))`, (x) => x === "true", 10000);
  const depth0 = await cljs(page, "(count (:events (node (first (norm (:pos @world))))))");
  await cljs(page, `(solo ${lab})`);
  check("(solo :bN) puts a lab~ in solo, not in the work", (await cljs(page, `(in-solo? ${lab})`)) === "true" &&
        (await cljs(page, "(count (:events (node (first (norm (:pos @world))))))")) === depth0);
  check("... the other lab~ go silent", (await until(page, `(get-in @eng/rt [:nodes ${otherOut} :level])`, (x) => x === "0", 5000)) === "0");
  check("... while it sounds on", Number(await until(page, peak, (x) => Number(x) > 0.02, 8000)) > 0.02);
  check("... the box shows its S on, the others at half light",
        (await cljs(page, `[(boolean (.querySelector js/document "#scene .box[data-box=\\"${lab.slice(1)}\\"] .ref-solo.on")) (boolean (.querySelector js/document "#scene .box[data-box=\\"${other.slice(1)}\\"] text.muted"))]`)) === "[true true]");
  await cljs(page, "(unsolo)");
  check("(unsolo) lets them all sound", (await until(page, `(get-in @eng/rt [:nodes ${otherOut} :level])`, (x) => x === "1", 5000)) === "1");
  check("S belongs to lab~ boxes too: solo on another box fails", (await cljs(page, `(solo ${lvl})`)).startsWith("ERR "));
  await page.click(`#scene .box[data-box="${lab.slice(1)}"] .ref-solo`, { force: true });
  check("a click on the S puts it in solo", (await until(page, `(in-solo? ${lab})`, (x) => x === "true", 3000)) === "true");
  await cljs(page, "(unsolo)");
  // the tab of a line main uses as a lab~ has the same S: for the box it was entered by
  await cljs(page, `(enter-line ${lab})`);
  await until(page, "(go-line)", (x) => x === '"joined"', 5000);
  check("▶ plays main from the tab of a line", (await cljs(page, "(playing-line)")) === '"main"');
  await page.click("#line-tabs [data-line-solo]");
  check("the S on its tab puts the box it was entered by in solo", (await until(page, `(contains? @eng/solo ${lab})`, (x) => x === "true", 3000)) === "true" &&
        (await cljs(page, "(count @eng/solo)")) === "1");
  check("... and shows it on", (await cljs(page, '(boolean (.querySelector js/document "#line-tabs .ref-solo.on"))')) === "true");
  await cljs(page, "(back-line)");
  await until(page, "(go-line)", (x) => x !== '"joined"', 5000);
  check("... the same state as the S of its box", (await cljs(page, `(in-solo? ${lab})`)) === "true");
  await cljs(page, "(unsolo)");
  await cljs(page, `(delete ${other})`);

  // a box that is no longer wired to the other sounds on its own again
  await cljs(page, `(enter-line ${lab})`);
  await until(page, "(go-line)", (x) => x === '"joined"', 5000);
  await cljs(page, "(disconnect :b5 0 :b6 0) (connect :b5 0 :b4 0)");
  await cljs(page, "(back-line)");
  const apart = await until(page, `(:aliases ${ap})`, (x) => x === "nil" || x === "{}", 20000);
  check("unwired, each box has its own node again", apart === "nil" || apart === "{}", apart);
  await cljs(page, "(stop)");
  await cljs(page, `(delete ${lab} ${lvl})`);
}
