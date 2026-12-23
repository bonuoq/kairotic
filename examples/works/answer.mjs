// SPDX-License-Identifier: MPL-2.0
// An example work (#382): a phrase in a grove of its own, and its answer made from it, one after the other.
const phrase = `[:piece [:voice
 [:measure {:meter [3 4]} "d4/1 f4 a4"]
 [:measure "g4/1 f4 a4"]]]`;
const varied = `[:piece [:voice
 [:measure {:meter [3 4]} "d4/1 f4 a4"]
 [:measure "g4/.5 a4 g4 f4 a4/1"]]]`;

export default {
  id: "answer",
  title: { en: "A phrase and its answer", es: "Una frase y su respuesta" },
  branch: { en: "Assisted composition", es: "Composición asistida" },
  steps: [
    { do: async (h, w) => { w.tree = await h.box("tree", 60, 40); },
      en: "A tree for a phrase.", es: "Un tree para una frase." },
    { do: async (h, w) => { await h.code(w.tree, phrase); },
      en: "Two bars that stay open, on the fifth.", es: "Dos compases que quedan abiertos, en la quinta." },
    { do: async (h, w) => { w.fn = await h.boxFrom(w.tree, 0, "fn #(mt/transpose 7 %)", 260, 230); },
      en: "The answer, for now the same a fifth higher.", es: "La respuesta, de momento la misma una quinta arriba." },
    { do: async (h, w) => { w.seq = await h.boxFrom(w.tree, 0, "mt seq", 60, 300); await h.wire(w.fn, 0, w.seq, 1); },
      en: "One after the other.", es: "Una detrás de otra." },
    { do: async (h, w) => { w.score = await h.boxFrom(w.seq, 0, "score", 60, 370); },
      en: "A score, to see the whole.", es: "Una partitura, para ver el conjunto." },
    { do: async (h, w) => { await h.dragNumber(w.fn, 0, -48); },
      en: "Too high. Down, listening to each one: a fourth below.", es: "Demasiado arriba. Hacia abajo, escuchando cada una: una cuarta por debajo." },
    { do: async (h, w) => { w.play = await h.boxFrom(w.seq, 0, "mt play loop", 560, 370); },
      en: "Something that plays it.", es: "Algo que la toque." },
    { do: async (h, w) => { w.bang = await h.box("msg :bang", 560, 300); await h.wire(w.bang, 0, w.play, 0); },
      en: "To start it.", es: "Para empezar." },
    { do: async (h, w) => { w.stop = await h.box("msg :stop", 660, 300); await h.wire(w.stop, 0, w.play, 0); },
      en: "To stop it.", es: "Para pararla." },
    { do: async (h, w) => { w.synth = await h.boxFrom(w.play, 0, "synth~", 560, 430); await h.wire(w.play, 1, w.synth, 1); },
      en: "A synth.", es: "Un sintetizador." },
    { do: async (h, w) => { w.gain = await h.boxFrom(w.synth, 0, "gain~ 0.4", 560, 490); },
      en: "A gain.", es: "Una ganancia." },
    { do: async (h, w) => { w.dac = await h.boxFrom(w.gain, 0, "dac~", 560, 550); await h.wire(w.gain, 0, w.dac, 1); },
      en: "The output, on both sides.", es: "La salida, por los dos lados." },
    { do: async (h, w) => { await h.retext(w.fn, "fn mt/retrograde"); },
      en: "Backwards instead: it ends where it began, on the tonic.", es: "Al revés, mejor: acaba donde empezó, en la tónica." },
    { do: async (h, w) => { await h.dragNumber(w.gain, 0, 12); },
      en: "A little louder: 0.7.", es: "Un poco más fuerte: 0.7." },
    { do: async (h, w) => { await h.snapshot("there and back"); },
      en: "This one is kept.", es: "Esta se guarda." },
    { do: async (h, w) => { await h.retext(w.tree, "grove @answer"); },
      en: "The phrase goes into a grove, with its history.", es: "La frase pasa a un grove, con su historia." },
    { do: async (h, w) => { await h.enter(w.tree); await h.cut("b2", 0, "b3", 0); w.back = await h.boxFrom("b2", 0, "fn mt/retrograde", 240, 230); },
      en: "Inside, the answer beside the phrase.", es: "Dentro, la respuesta junto a la frase." },
    { do: async (h, w) => { w.join = await h.boxFrom("b2", 0, "mt seq", 40, 280); await h.wire(w.back, 0, w.join, 1); await h.wire(w.join, 0, "b3", 0); await h.back(); },
      en: "The join under both, to the way out.", es: "La unión debajo de las dos, hacia la salida." },
    { do: async (h, w) => { await h.remove(w.fn); await h.remove(w.seq); await h.wire(w.tree, 0, w.score, 0); await h.wire(w.tree, 0, w.play, 0); },
      en: "What was outside is no longer needed: the grove gives the whole.", es: "Lo de fuera ya sobra: el grove da el conjunto." },
    { do: async (h, w) => { await h.move(w.score, 60, 130); },
      en: "The score, up, under it.", es: "La partitura, arriba, debajo de él." },
    { do: async (h, w) => { await h.enter(w.tree); await h.code("b2", varied); await h.back(); },
      en: "Inside, the second bar moves more; the answer follows, and the score outside.", es: "Dentro, el segundo compás se mueve más; la respuesta lo sigue, y fuera, la partitura." },
    { do: async (h, w) => { await h.note("the phrase, then the phrase backwards", 250, 57); },
      en: "What the grove makes.", es: "Lo que hace el grove." },
    { do: async (h, w) => { await h.snapshot("phrase and answer"); },
      en: "Kept, with a name.", es: "Guardada, con nombre." },
  ],
};
