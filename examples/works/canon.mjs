// SPDX-License-Identifier: MPL-2.0
// An example work (#382): a melody of four bars becomes a canon, is heard, corrected by ear and given a room.
// The canon at a bar and an octave has only thirds, sixths and octaves on the beats: written for it.
const melody = `[:voice
 [:measure {:meter [4 4]} "c4/1 e4 g3 b3"]
 [:measure "e4/.5 f4 e4/1 g4/.5 f4 d4/1"]
 [:measure "g4/1 c5 b4/.5 a4 b4/1"]
 [:measure "e5/.5 d5 c5/1 g4/2"]]`;

const echo = `import("stdfaust.lib");
// a short echo under the dry sound
process = _ <: _, (ef.echo(1, 0.3, 0.4) * 0.5) :> _;`;

export default {
  id: "canon",
  title: { en: "A canon, by ear", es: "Un canon, de oído" },
  branch: { en: "Assisted composition", es: "Composición asistida" },
  steps: [
    { do: async (h, w) => { w.tree = await h.box("tree", 60, 50); },
      en: "A tree to write the melody in.", es: "Un tree donde escribir la melodía." },
    { do: (h, w) => h.code(w.tree, melody),
      en: "Four bars in C, moving between C and G twice a bar.", es: "Cuatro compases en do, que van de do a sol dos veces por compás." },
    { do: async (h, w) => { w.canon = await h.boxFrom(w.tree, 0, "mt canon 2 7", 60, 220); },
      en: "The same melody against itself, two beats later and a fifth up.", es: "La misma melodía contra sí misma, dos tiempos después y una quinta arriba." },
    { do: async (h, w) => { w.score = await h.boxFrom(w.canon, 0, "score", 60, 270); },
      en: "A score, to see both voices.", es: "Una partitura, para ver las dos voces." },
    { do: async (h, w) => { w.play = await h.boxFrom(w.canon, 0, "mt play loop", 540, 290); },
      en: "Something that plays it, in a loop.", es: "Algo que lo toque, en bucle." },
    { do: async (h, w) => { w.start = await h.box("msg :bang", 540, 50); await h.wire(w.start, 0, w.play, 0); },
      en: "A message to start it.", es: "Un mensaje para ponerlo en marcha." },
    { do: async (h, w) => { w.stop = await h.box("msg :stop", 640, 50); await h.wire(w.stop, 0, w.play, 0); },
      en: "And one to stop it.", es: "Y otro para pararlo." },
    { do: async (h, w) => { w.synth = await h.boxFrom(w.play, 0, "synth~", 540, 350); await h.wire(w.play, 1, w.synth, 1); },
      en: "A synth: the pitches on the left, which voice each one is on the right.", es: "Un sintetizador: las alturas por la izquierda, de qué voz es cada una por la derecha." },
    { do: async (h, w) => { w.gain = await h.boxFrom(w.synth, 0, "gain~ 0.2", 540, 410); },
      en: "A gain before the output.", es: "Una ganancia antes de la salida." },
    { do: async (h, w) => { w.dac = await h.boxFrom(w.gain, 0, "dac~", 540, 470); await h.wire(w.gain, 0, w.dac, 1); },
      en: "The output, on both sides.", es: "La salida, por los dos lados." },
    { do: (h, w) => h.dragNumber(w.gain, 0, 24),
      en: "Too soft: up to 0.8.", es: "Demasiado flojo: sube a 0.8." },
    { do: (h, w) => h.dragNumber(w.canon, 0, 8),
      en: "The voices clash on four beats; a whole bar later, still a fifth up, it is no better.", es: "Las voces chocan en cuatro tiempos; a un compás entero, aún a la quinta, no mejora." },
    { do: (h, w) => h.retext(w.canon, "mt canon 4 5"),
      en: "A fourth instead of a fifth: other clashes.", es: "Una cuarta en vez de una quinta: otros choques." },
    { do: (h) => h.undo(),
      en: "No: back.", es: "No: atrás." },
    { do: (h, w) => h.retext(w.canon, "mt canon 4 -12"),
      en: "An octave below: thirds, sixths and octaves on every beat.", es: "Una octava abajo: terceras, sextas y octavas en cada tiempo." },
    { do: (h) => h.snapshot("canon at the octave"),
      en: "This one is kept, with a name.", es: "Esta versión se guarda, con nombre." },
    { do: (h, w) => h.move(w.score, 60, 300),
      en: "The score a little lower, away from the box.", es: "La partitura un poco más abajo, separada de la caja." },
    { do: (h) => h.note("one bar later, an octave below", 190, 236),
      en: "A note beside the canon, for whoever opens the work.", es: "Una nota junto al canon, para quien abra la obra." },
    { do: async (h, w) => { await h.move(w.dac, 540, 590); await h.move(w.gain, 540, 530); },
      en: "The gain and the output go down, to make room above them.", es: "La ganancia y la salida bajan, para dejar sitio encima." },
    { do: async (h, w) => { await h.cut(w.synth, 0, w.gain, 0); w.room = await h.box("lab~ @room", 540, 440); },
      en: "A room of its own for the sound, between the synth and the gain.", es: "Un sitio propio para trabajar el sonido, entre el sintetizador y la ganancia." },
    { do: async (h, w) => { await h.wire(w.synth, 0, w.room, 0); await h.wire(w.room, 0, w.gain, 0); },
      en: "It lets the sound through: nothing has changed yet.", es: "Deja pasar el sonido: aún no ha cambiado nada." },
    { do: async (h, w) => { await h.enter(w.room); await h.cut("b2", 0, "b4", 0); w.echo = await h.boxFrom("b2", 0, "faust~", 40, 120); },
      en: "Inside it, a faust~ in the way of the sound.", es: "Dentro, un faust~ en el camino del sonido." },
    { do: (h, w) => h.code(w.echo, echo),
      en: "Its code: a short echo under the dry sound.", es: "Su código: un eco corto bajo el sonido directo." },
    { do: async (h, w) => { await h.wire(w.echo, 0, "b4", 0); await h.back(); },
      en: "To the way out, and back to the patch.", es: "A la salida, y de vuelta al patch." },
    { do: (h, w) => h.dragNumber(w.gain, 0, -4),
      en: "With the echo it sounds louder: a little less gain.", es: "Con el eco suena más: un poco menos de ganancia." },
    { do: (h, w) => h.retext(w.tree, "grove @canon"),
      en: "The melody goes into a grove, with its history: the composing gets a place of its own too.", es: "La melodía pasa a un grove, con su historia: también la composición tiene su sitio." },
    { do: async (h, w) => { await h.enter(w.tree); await h.cut("b2", 0, "b3", 0); w.inner = await h.boxFrom("b2", 0, "mt canon 4 -12", 40, 260); },
      en: "Inside, the canon, under the melody.", es: "Dentro, el canon, debajo de la melodía." },
    { do: async (h, w) => { await h.wire(w.inner, 0, "b3", 0); await h.back(); },
      en: "To the way out, and back to the patch.", es: "A la salida, y de vuelta al patch." },
    { do: async (h, w) => { await h.remove(w.canon); await h.wire(w.tree, 0, w.score, 0); await h.wire(w.tree, 0, w.play, 0); },
      en: "The canon outside is no longer needed: the grove gives both voices.", es: "El canon de fuera ya sobra: el grove da las dos voces." },
    { do: (h, w) => h.move(w.tree, 34, 220),
      en: "The grove, by its note and its score.", es: "El grove, junto a su nota y su partitura." },
    { do: (h) => h.snapshot("with its room"),
      en: "The finished work, with a name.", es: "La obra acabada, con nombre." },
  ],
};
