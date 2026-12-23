// SPDX-License-Identifier: MPL-2.0
// An example work (#382): a rhythm on a circle and the same rhythm played, over a melody of another length.
const three = `{:degree [0 2 4 7]
 :dur #pat/euclid [3 8]}`;
const five = `{:degree [0 2 4 :rest 7 4]
 :dur #pat/euclid [5 8]
 :amp [0.6 0.4 0.4]}`;

export default {
  id: "tresillo",
  title: { en: "Five over eight", es: "Cinco sobre ocho" },
  branch: { en: "Rhythm and patterns", es: "Ritmo y patterns" },
  steps: [
    { do: async (h, w) => { w.pat = await h.box("pbind 7 loop", 60, 40); },
      en: "A pattern.", es: "Un pattern." },
    { do: async (h, w) => { await h.code(w.pat, three); },
      en: "Three onsets in eight pulses, and a melody of four notes: they meet every twelve.", es: "Tres ataques en ocho pulsos y una melodía de cuatro notas: coinciden cada doce." },
    { do: async (h, w) => { w.player = await h.box("player 110", 60, 180); await h.wire(w.pat, 0, w.player, 1); },
      en: "A player, with the pattern on its right.", es: "Un player, con el pattern por la derecha." },
    { do: async (h, w) => { w.start = await h.box("msg :start", 60, 120); await h.wire(w.start, 0, w.player, 0); },
      en: "To start it.", es: "Para empezar." },
    { do: async (h, w) => { w.stop = await h.box("msg :stop", 160, 120); await h.wire(w.stop, 0, w.player, 0); },
      en: "To stop it.", es: "Para pararlo." },
    { do: async (h, w) => { w.synth = await h.boxFrom(w.player, 0, "synth~", 60, 240); await h.wire(w.player, 1, w.synth, 1); },
      en: "A synth.", es: "Un sintetizador." },
    { do: async (h, w) => { w.gain = await h.boxFrom(w.synth, 0, "gain~ 0.5", 60, 300); },
      en: "A gain.", es: "Una ganancia." },
    { do: async (h, w) => { w.dac = await h.boxFrom(w.gain, 0, "dac~", 60, 360); await h.wire(w.gain, 0, w.dac, 1); },
      en: "The output, on both sides.", es: "La salida, por los dos lados." },
    { do: async (h, w) => { await h.dragNumber(w.player, 0, 80); },
      en: "Faster: 130.", es: "Más rápido: 130." },
    { do: async (h, w) => { w.euclid = await h.box("euclid 3 8", 360, 100); },
      en: "The same rhythm by itself, to see it.", es: "El mismo ritmo solo, para verlo." },
    { do: async (h, w) => { w.neck = await h.boxFrom(w.euclid, 0, "necklace", 360, 160); },
      en: "On a circle.", es: "En un círculo." },
    { do: async (h, w) => { w.show = await h.box("msg :bang", 360, 40); await h.wire(w.show, 0, w.euclid, 0); await h.click(w.show); },
      en: "A message that draws it.", es: "Un mensaje que lo dibuja." },
    { do: async (h, w) => { await h.dragNumber(w.euclid, 0, 8); await h.click(w.show); },
      en: "Five onsets, looking at the circle.", es: "Cinco ataques, mirando el círculo." },
    { do: async (h, w) => { await h.code(w.pat, five); },
      en: "And five in the pattern, with a silence in the melody.", es: "Y cinco en el pattern, con un silencio en la melodía." },
    { do: async (h, w) => { await h.dragNumber(w.player, 0, -40); },
      en: "There are more notes now: slower, 120.", es: "Ahora hay más notas: más lento, 120." },
    { do: async (h, w) => { await h.dragNumber(w.gain, 0, 8); },
      en: "A little louder.", es: "Un poco más fuerte." },
    { do: async (h, w) => { await h.move(w.stop, 170, 120); },
      en: "The two messages apart.", es: "Los dos mensajes, separados." },
    { do: async (h, w) => { await h.move(w.neck, 360, 170); },
      en: "The circle, lower.", es: "El círculo, más abajo." },
    { do: async (h, w) => { await h.note("5 in 8, seen", 470, 115); },
      en: "What the circle shows.", es: "Lo que enseña el círculo." },
    { do: async (h, w) => { await h.snapshot("five in eight"); },
      en: "Kept, with a name.", es: "Guardada, con nombre." },
  ],
};
