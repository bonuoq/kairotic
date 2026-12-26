// SPDX-License-Identifier: MPL-2.0
// An example work (#382): one round of twelve chords, played as Shona mbira music plays it and as a jazz quartet does,
// on the same clock. What it simplifies of each music, and its sources: one-round/README.md. Its three components and its
// sounds are the files beside that one; the patch is written in the REPL, step by step.
import { readFileSync } from "node:fs";
const read = (f) => readFileSync(new URL(`one-round/${f}`, import.meta.url), "utf8");
// the Faust source of a sound, as the string sounds.edn holds
const sound = (k) => read("sounds.edn").match(new RegExp(`:${k} ("(?:[^"\\\\]|\\\\.)*")`))[1];
const define = (id, f) => (h) => h.repl(`(box :${id} "component" 0 0) (code :${id} ${JSON.stringify(read(f))})`);

// inside the lab~ @ of a style: for each pattern, inlet → player → faust~ → left and right; the last inlet is the level
const x = (i) => 160 + 260 * i;
const channel = (box, sounds, stereo) => async (h) => {
  await h.enter(box);
  await h.repl(`(apply delete (keys (:boxes (current)))) (add-package! "@kairotic/patterns")`, '(boolean (some (fn [[_ b]] (= "component" (:text b))) (:boxes (current))))');
  const n = sounds.length;
  await h.repl(`(box :b10 "inlet" 40 40) (box :b11 "inlet" ${x(n)} 40)
(box :b12 "gain~ 0" 160 500) (box :b13 "gain~ 0" 420 500)
(box :b14 "outlet~" 160 560) (box :b15 "outlet~" 420 560) (box :b16 "outlet" ${x(n)} 560)
(connect :b11 0 :b12 1) (connect :b11 0 :b13 1) (connect :b12 0 :b14 0) (connect :b13 0 :b15 0)`);
  for (const [i, s] of sounds.entries()) {
    const [inlet, player, faust] = [20, 30, 40].map((k) => `:b${k + i}`);
    await h.repl(`(box ${inlet} "inlet" ${x(i)} 40) (box ${player} "player 116" ${x(i)} 110) (box ${faust} "faust~" ${x(i)} 190)
(code ${faust} ${sound(s)})
(connect :b10 0 ${player} 0) (connect ${inlet} 0 ${player} 1) (connect ${player} 0 ${faust} 0)`,
      `(= :ok (:status (cbox/compiled "faust" (source ${faust}))))`);
    // its other ports are there once Faust has compiled it
    await h.repl(`(connect ${player} 1 ${faust} 1) (connect ${faust} 0 :b12 0) (connect ${faust} ${stereo.includes(s) ? 1 : 0} :b13 0)`);
  }
  // the first player says where the round is
  await h.repl("(connect :b30 3 :b16 0)");
  await h.back();
};

export default {
  id: "one-round",
  title: { en: "One round, two ways", es: "Una rueda, dos maneras" },
  branch: { en: "Music of the world", es: "Músicas del mundo" },
  steps: [
    { do: (h) => h.repl('(add-package! "@kairotic/controls")', '(boolean (comp/lookup "knob"))'),
      en: "The knobs' package.", es: "El paquete de los mandos." },
    { do: define("b2", "round.cljs"),
      en: "A component of its own: twelve chords in a circle, that a click turns.", es: "Un componente propio: doce acordes en círculo, que un clic gira." },
    { do: define("b3", "mbira.cljs"),
      en: "Another one makes of the round two interlocking mbira parts, a rattle and their score.", es: "Otro hace de la rueda dos partes de mbira entrelazadas, una maraca y su partitura." },
    { do: define("b4", "jazz.cljs"),
      en: "And another a bass, a piano, a soloist, a cymbal and their score.", es: "Y otro, un bajo, un piano, un solista, un plato y su partitura." },
    { do: (h) => h.repl(`(box :b10 "round 0 2 4 0 2 5 0 3 5 1 3 5" 40 110) (box :b11 "mbira" 340 300) (box :b12 "jazz" 640 300)
(connect :b10 0 :b11 0) (connect :b10 0 :b12 0)`),
      en: "One round, read by both.", es: "Una sola rueda, que leen los dos." },
    { do: (h) => h.repl(`(box :b13 "score" 40 645) (resize :b13 850 210) (lens :b13 [:open {:order :tree}]) (connect :b11 3 :b13 0)`),
      en: "The score of the mbiras: each part plays in the silences of the other.", es: "La partitura de las mbiras: cada parte toca en los silencios de la otra." },
    { do: (h) => h.repl(`(box :b14 "score" 40 895) (resize :b14 850 420) (lens :b14 [:open {:order :tree}]) (connect :b12 4 :b14 0)`),
      en: "The score of the quartet: the same chords, three to a bar of four.", es: "La partitura del cuarteto: los mismos acordes, tres por compás de cuatro." },
    { do: async (h) => { await h.repl('(box :b15 "lab~ @mbira" 340 490)'); await channel("b15", ["kushaura", "kutsinhira", "hosho"], ["kushaura", "kutsinhira"])(h); },
      en: "The sound of the mbiras, in a lab of its own: a plucked tine with its buzz, one to each side.", es: "El sonido de las mbiras, en un lab propio: una lengüeta pulsada con su zumbido, una a cada lado." },
    { do: async (h) => { await h.repl('(box :b16 "lab~ @jazz" 640 490)'); await channel("b16", ["bass", "piano", "solo", "ride"], [])(h); },
      en: "The sound of the quartet, in another.", es: "El sonido del cuarteto, en otro." },
    { do: (h) => h.repl(`(doseq [i (range 3)] (connect :b11 i :b15 (inc i))) (doseq [i (range 4)] (connect :b12 i :b16 (inc i)))`),
      en: "Each pattern to its player.", es: "Cada pattern, a su player." },
    { do: (h) => h.repl(`(box :b17 "dac~" 340 560)
(connect :b15 0 :b17 0) (connect :b15 1 :b17 1) (connect :b16 0 :b17 0) (connect :b16 1 :b17 1)`),
      en: "The output.", es: "La salida." },
    { do: (h) => h.repl(`(box :b18 "buttons :start :stop [:bpm 80] [:bpm 116]" 40 40) (connect :b18 0 :b15 0) (connect :b18 0 :b16 0)`),
      en: "One clock for both: they start together and stay together.", es: "Un reloj para los dos: empiezan juntos y siguen juntos." },
    { do: (h) => h.repl(`(box :b19 "knob 0 1 0 jazz" 40 320) (box :b20 "fn (fn [[_ x]] (- 1 x))" 40 420) (box :b21 "fn second" 240 420)
(connect :b19 0 :b20 0) (connect :b19 0 :b21 0) (connect :b20 0 :b15 4) (connect :b21 0 :b16 5)`),
      en: "A knob from one to the other, without losing the place in the round.", es: "Un mando que va de una a otra sin perder el sitio en la rueda." },
    { do: (h) => h.repl(`(box :b22 "knob 0 1 0 tuning" 340 175) (connect :b22 0 :b11 0)`),
      en: "The tuning: from seven equal steps to the scale of the piano.", es: "La afinación: de siete pasos iguales a la escala del piano." },
    { do: (h) => h.repl(`(box :b23 "knob 1 3 2 swing" 640 175) (box :b24 "knob 0 1 0.3 behind" 730 175) (connect :b23 0 :b12 0) (connect :b24 0 :b12 0)`),
      en: "How long the long note of the swing is, and how late the soloist comes.", es: "Cuánto dura la nota larga del swing y cuánto se retrasa el solista." },
    { do: (h) => h.repl("(connect :b15 2 :b10 1)"),
      en: "Where the players are, back to the round: it lights the chord that sounds.", es: "Por dónde van los players, de vuelta a la rueda: ilumina el acorde que suena." },
    { do: (h) => h.repl(`(box :b25 "loadbang" 180 330) (doseq [b [:b19 :b22 :b23 :b24 :b10]] (connect :b25 0 b 0))`),
      en: "On ▶ the knobs and the round say what they hold, also when the work has just been opened.", es: "Con ▶, los mandos y la rueda dicen lo que tienen, también cuando la obra se acaba de abrir." },
    { do: (h) => h.repl(`(doseq [[x y t] [[340 52 "One round of twelve chords, two ways of playing it, one clock"]
                  [340 74 "1  Press ▶ and :start. Knob jazz: 0 the mbira, 1 the jazz"]
                  [340 96 "2  Click a chord of the round while it sounds: it begins there now"]
                  [340 118 "3  tuning: from seven equal steps to the scale of the piano"]
                  [340 140 "4  swing: long against short. behind: how late the soloist comes"]
                  [340 162 "5  Both scores are written again when the round turns"]
                  [70 632 "Mbira: kushaura and kutsinhira. The numbers are the chords of the round"]
                  [70 882 "Jazz: soloist, piano answers, piano chords, bass"]]]
  (mark :notes {:kind :text :at [:patch x y] :txt t}))`),
      en: "What to try.", es: "Qué probar." },
    { do: (h) => h.snapshot("two ways"),
      en: "Kept, with a name.", es: "Guardada, con nombre." },
  ],
};
