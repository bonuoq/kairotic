// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 75 · Bashō's frog (furu ike ya, 1686), to hear the voice sing Japanese before Japanese's own
// engine reads it (discussion #536): its seventeen morae (5 · 7 · 5) written by hand as the phonemes of Tokyo
// Japanese, a mora a beat, a beat's rest between the lines. The melody is a placeholder — a line in the yō scale
// (d e g a b), not yet from the words' pitch accent, which aoidos will set once it runs on that engine.
//
//   古池や   ふ る い け や          ɸɯ ɾɯ i ke ja
//   蛙飛び込む か わ ず と び こ む    ka wa zɯ to bi ko mɯ
//   水の音   み ず の お と          mi zɯ no o to

const m = (kana, onset, nucleus, midi) => ({ kana, ph: { onset, nucleus: [nucleus] }, midi });
export const LINES = [
  [m("ふ", ["ɸ"], "ɯ", 69), m("る", ["ɾ"], "ɯ", 69), m("い", [], "i", 71), m("け", ["k"], "e", 69), m("や", ["j"], "a", 67)],
  [m("か", ["k"], "a", 67), m("わ", ["w"], "a", 69), m("ず", ["z"], "ɯ", 71), m("と", ["t"], "o", 74), m("び", ["b"], "i", 71), m("こ", ["k"], "o", 69), m("む", ["m"], "ɯ", 67)],
  [m("み", ["m"], "i", 64), m("ず", ["z"], "ɯ", 67), m("の", ["n"], "o", 69), m("お", [], "o", 67), m("と", ["t"], "o", 64)],
];

/** The haiku as notes for the voice: a mora a beat (beat seconds), each line's last mora held two, a beat's rest after
 *  each line. Each note shows its kana (syl) and sings its phonemes (ph). */
export function notes(beat = 0.5) {
  const out = [];
  let t = 0;
  LINES.forEach((line) => {
    line.forEach((x, i) => {
      const d = (i === line.length - 1 ? 2 : 1) * beat;
      out.push({ t, dur: d, midi: x.midi, syl: x.kana, ph: x.ph });
      t += d;
    });
    t += beat;
  });
  return out;
}
