// SPDX-License-Identifier: MPL-2.0
// An example work (#382): a melody played freely, and what it becomes when it is written in measures.
const played = `[:voice [:par
 [:note {:at 0 :dur 0.95 :pitch "d4"}]
 [:note {:at 1.03 :dur 0.45 :pitch "g4"}]
 [:note {:at 1.52 :dur 0.46 :pitch "a4"}]
 [:note {:at 2.02 :dur 0.94 :pitch "b4"}]
 [:note {:at 2.97 :dur 0.98 :pitch "a4"}]
 [:note {:at 4.04 :dur 1.9 :pitch "f#4"}]
 [:note {:at 5.98 :dur 1.95 :pitch "g4"}]]]`;

export default {
  id: "free-to-written",
  title: { en: "From played to written", es: "De lo tocado a lo escrito" },
  branch: { en: "Notation", es: "Notación" },
  steps: [
    { do: async (h, w) => { w.tree = await h.box("tree", 60, 40); },
      en: "A tree for what was played.", es: "Un tree para lo que se tocó." },
    { do: async (h, w) => { await h.code(w.tree, played); },
      en: "Seven notes with their real times, none quite on the beat.", es: "Siete notas con sus tiempos reales, ninguna justo en el pulso." },
    { do: async (h, w) => { w.roll = await h.boxFrom(w.tree, 0, "roll", 640, 40); },
      en: "A roll: how long each one really lasted.", es: "Un roll: lo que duró de verdad cada una." },
    { do: async (h, w) => { w.q = await h.boxFrom(w.tree, 0, "quantize", 60, 250); },
      en: "Something that writes it in measures.", es: "Algo que la escriba en compases." },
    { do: async (h, w) => { w.score = await h.boxFrom(w.q, 0, "score", 60, 310); },
      en: "A score of what it finds.", es: "Una partitura de lo que encuentra." },
    { do: async (h, w) => { w.go = await h.box("msg :bang", 110, 200); await h.wire(w.go, 0, w.q, 0); await h.click(w.go); },
      en: "A message that writes it.", es: "Un mensaje que la escribe." },
    { do: async (h, w) => { w.three = await h.box('msg [:meter "3/4"]', 190, 180); await h.wire(w.three, 0, w.q, 0); },
      en: "In three, to compare.", es: "A tres, para comparar." },
    { do: async (h, w) => { w.four = await h.box('msg [:meter "4/4"]', 340, 180); await h.wire(w.four, 0, w.q, 0); },
      en: "And in four.", es: "Y a cuatro." },
    { do: async (h, w) => { await h.click(w.three); await h.click(w.four); await h.move(w.three, 190, 200); },
      en: "Both heard with the eyes: four fits better. The messages, tidier.", es: "Los dos, mirados: a cuatro cabe mejor. Los mensajes, más ordenados." },
    { do: async (h, w) => { await h.move(w.four, 340, 200); },
      en: "In a row.", es: "En fila." },
    { do: async (h, w) => { w.key = await h.box('msg [:key "G"]', 490, 200); await h.wire(w.key, 0, w.q, 0); await h.click(w.key); await h.click(w.go); },
      en: "The key it is written in: G major.", es: "La tonalidad en que se escribe: sol mayor." },
    { do: async (h, w) => { await h.move(w.score, 60, 340); },
      en: "The score lower, to leave the box in view.", es: "La partitura más abajo, para que se vea la caja." },
    { do: async (h, w) => { w.play = await h.boxFrom(w.tree, 0, "mt play", 640, 340); },
      en: "To hear it as it was played.", es: "Para oírla como se tocó." },
    { do: async (h, w) => { w.bang = await h.box("msg :bang", 720, 290); await h.wire(w.bang, 0, w.play, 0); },
      en: "A message to start it.", es: "Un mensaje para empezar." },
    { do: async (h, w) => { w.synth = await h.boxFrom(w.play, 0, "synth~", 640, 400); await h.wire(w.play, 1, w.synth, 1); },
      en: "A synth.", es: "Un sintetizador." },
    { do: async (h, w) => { w.gain = await h.boxFrom(w.synth, 0, "gain~ 0.4", 640, 460); },
      en: "A gain.", es: "Una ganancia." },
    { do: async (h, w) => { w.dac = await h.boxFrom(w.gain, 0, "dac~", 640, 520); await h.wire(w.gain, 0, w.dac, 1); },
      en: "The output.", es: "La salida." },
    { do: async (h, w) => { await h.dragNumber(w.gain, 0, 12); },
      en: "A little louder: 0.7.", es: "Un poco más fuerte: 0.7." },
    { do: async (h, w) => { await h.note("as played", 640, 30); },
      en: "What the roll shows.", es: "Lo que enseña el roll." },
    { do: async (h, w) => { await h.note("as written", 60, 335); },
      en: "And what the score shows.", es: "Y lo que enseña la partitura." },
    { do: async (h, w) => { await h.retext(w.q, "grove @written"); },
      en: "The writing gets a grove of its own: outside, the wires stay.", es: "La escritura tiene un grove propio: fuera, los cables se quedan." },
    { do: async (h, w) => { await h.enter(w.q); await h.retext("b2", "quantize"); await h.back(); },
      en: "Inside, what writes it, between the way in and the way out.", es: "Dentro, lo que la escribe, entre la entrada y la salida." },
    { do: async (h, w) => { await h.click(w.four); await h.click(w.key); await h.click(w.go); },
      en: "The same messages, and the same score.", es: "Los mismos mensajes, y la misma partitura." },
    { do: async (h, w) => { await h.snapshot("played and written"); },
      en: "Kept, with a name.", es: "Guardada, con nombre." },
  ],
};
