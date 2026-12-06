// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 77 · haiku: a corpus of Japanese chant — the six verses of the Nembutsu Wasan (念仏和讃, Shinran's
// Jōdo Wasan) as Jōdo Shinshū sings them in the Sōfu (草譜) style, read note by note from the staff transcription in
// Shin Buddhist Service Book (Buddhist Education Center, Orange County Buddhist Church, 2013), "Chanting": Shōshinge
// (Sō-fu) from p. 69, Nembutsu Wasan pp. 76–81.
// Only the melodies (Shinran's verses, a tradition's tune) and this reading of them are kept here, with where they come
// from; the transcription's pages are not.
//
// Written as corpus.mjs's pitch notation (Study 74): a syllable "text=NOTES", a hyphen between the syllables of a word,
// each note its pitch and its time in eighth notes ("d2" a quarter on D4, "a,2" on A3, "f#2", "b4" a half on B4).
// The syllables are the transcription's, which are the kana's morae: "ko-u" こう, "n" ん, and a mora sung on the vowel
// before a doubled consonant ("ho-os-shi-n" ほっしん, "i-is-sa-i" いっさい, "jik", "gok", "but"). A vowel the singers
// hold on a new note, which the word does not have, is written "~" and its vowel ("ni-~i" に held: one mora, two
// notes); a long vowel the word has stays a mora ("myo-o" みょう). `rest` is the silence after a phrase, in eighths.
// The transcription is unmeasured chant in quarters; its few eighths and halves are kept as written.
//
// Each verse: the leader's first line, then everyone. The verses rise as the service goes on: 1–2 lie on D (finals A
// and E below), 3–4 the same with the leader on E, 5–6 a fifth higher, on A (F♯ for B). The refrain between verses
// (Namo amida butsu) is not kept here. Where the reading is unsure: v3 "mi" (E4 or D4).

const P = (text, rest = 0) => ({ text, rest });

export const NEMBUTSU_WASAN = [
  { id: "wasan-1", n: 1, name: "Mida jōbutsu no", section: "D", lines: [
    P("Mi=d2-da=d2 jo=e2-u=e2-bu=e2-tsu=d2 no=d2", 2),
    P("ko=d2-no=d2 ka=d2-ta=d2 wa=d3-~a=c1-~a=d4"),
    P("i=e2-ma=e2 ni=e2-~i=d2 jik=d4-ko=d2-u=d2 o=d2-~o=d1", 1),
    P("he=d2-ta=d2-ma=d4-e=b,2-ri=a,2", 2),
    P("ho=b,2-os=d2-shi=d2-n=d2 no=d4 ko=d2-u=d2-ri=d2-~i=d2-n=d1", 1),
    P("ki=d2-wa=d2-mo=d4 na=b,2-ku=a,2", 2),
    P("se=a,2 no=d2 mo=a,2-u=a,2-myo=a,2-u=a,2 o=d2", 2),
    P("te=a,2-ra=a,2-su=a,2 na=a,2-ri=a,1e,1", 2),
  ] },
  { id: "wasan-2", n: 2, name: "Chie no kōmyō", section: "D", lines: [
    P("chi=d2-e=d2 no=d4 ko=d2-u=e2-myo=e2-u=d1", 1),
    P("ha=d2-ka=d2-ri=d2 na=d2-shi=d3-~i=c1-~i=d4"),
    P("u=e2-ryo=e2-u=e2 no=d2 sho=d2-so=d2-u=d2", 2),
    P("ko=d2-to=d2-go=d4-to=b,2-ku=a,2", 2),
    P("ko=b,2-u=d2-ke=d2-u=d2 ka=d2-mu=d2-ra=d2-~a=d2-nu=d2", 2),
    P("mo=d2-no=d2 wa=d4 na=b,2-shi=a,2", 2),
    P("shi=a,2-n=d2-ji=d2-tsu=d2 myo=a,2-u=a,2 ni=d2", 2),
    P("ki=a,2-myo=a,2-o=a,2 se=a,2-yo=a,1e,1", 2),
  ] },
  { id: "wasan-3", n: 3, name: "Gedatsu no kōrin", section: "D", lines: [
    P("ge=e2-da=e2-tsu=e2 no=e2 ko=e2-u=g2-ri=a2-n=e1", 1),
    P("ki=e2-wa=e2-mo=e2 na=e2-shi=e3d1e4d4e4"),
    P("ko=e2-u=e2 so=e2-ku=e2 ka=e2-mu=e2-ru=d2-~u=e1", 1),
    P("mo=d2-no=d2 wa=b,2 mi=e4-na=b,2", 2),
    P("u=e2-~u=d2-mu=e2 o=e2 ha=e1-na=e1-ru=d2 to=e2", 2),
    P("no=b,2-be=d2-ta=d2-mo=b,2-o=a,2", 2),
    P("byo=b,2-u=d2-do=d2-u=b,2 ka=a,2-ku=a,2 ni=a,2", 2),
    P("ki=a,2-myo=a,2-o=a,2 se=a,2-yo=a,1e,1", 2),
  ] },
  { id: "wasan-4", n: 4, name: "Kōun muge", section: "D", lines: [
    P("ko=d2-u=e2-u=e2-n=e2 mu=e4-ge=e3", 1),
    P("nyo=e2-o=g2 ko=a2-o=e2-ku=e3d1e4d4e4"),
    P("is=e4-sa=e2-i=e2 no=e4 u=e2-ge=e2 ni=d2-~i=e1", 1),
    P("sa=b,2-wa=d2-ri=d2 na=b,2-shi=a,2", 2),
    P("ko=e2-u=e2-ta=d2-ku=e2 ka=e2-mu=e2-ra=d2-nu=e2", 2),
    P("mo=b,2-no=d2 zo=d2 na=b,2-ki=a,2", 2),
    P("na=b,2-n=d2-ji=d2-~i=b,2-gi=a,4 o=a,2", 2),
    P("ki=a,2-myo=a,2-o=a,2 se=a,2-yo=a,1e,1", 2),
  ] },
  { id: "wasan-5", n: 5, name: "Shōjō kōmyō", section: "A", lines: [
    P("sho=a2-u=a2-jo=a2-u=a2 ko=a2-~o=e2-~o=a2-u=a2-myo=a2-u=a3", 1),
    P("na=a2-ra=a2-bi=a2 na=a2-shi=a2e2a4"),
    P("gu=b4-shi=b2-~i=a2-ko=a2-u=a2 no=a2", 2),
    P("yu=a2-e=a2 na=b4-re=f#2-ba=e2", 2),
    P("i=f#2-is=a2-sa=a2-i=a2 no=a4 gok=a4-ke=a2 mo=a3", 1),
    P("no=a2-zo=a2-ko=f#2-ri=b4-nu=f#2", 2),
    P("hik=e4-kyo=e2-u=e2 e=e2-~e=e2 o=e2", 2),
    P("ki=e2-myo=e2-o=e2 se=e2-yo=e1b,1", 2),
  ] },
  { id: "wasan-6", n: 6, name: "Butsukō shōyō", section: "A", lines: [
    P("bu=g2-u=a2-ko=a2-u=a2 se=a2-u=a2-e=a2-u=a2", 2),
    P("sa=a2-i=a2-da=g2-i=a2-i=a2-chi=a4"),
    P("ko=b2-u=b2-e=b2-n=a2-no=a2-u=a2-but=a4 to=a3", 1),
    P("na=a2-zu=a2-ke=f#2-ta=b4-ri=f#2", 2),
    P("sa=f#2-n=a2-zu=a2 no=a2 ko=a2-ku=a2-a=a2-n=a3", 1),
    P("hi=a2-ra=a2-ku=b4 na=f#2-ri=e2", 2),
    P("da=e2-i=e2-o=e2-u=e2-gu=e2-~u=e2 o=e2", 2),
    P("ki=e2-myo=e2-o=e2 se=e2-yo=e1b,1", 2),
  ] },
];

/** A verse as corpus.mjs's readPiece wants it: pitch notation, its phrases as lines. */
export const asPiece = (v) => ({ id: v.id, name: `Nembutsu Wasan ${v.n}, ${v.name}`, notation: "pitch",
  ref: "Shin Buddhist Service Book (OCBC Buddhist Education Center, 2013), pp. 76–81",
  lines: v.lines.map((l, i) => ({ n: i + 1, text: l.text, rest: l.rest })) });

/** A verse as four lines (its phrases two by two: the line of 7 and 5 morae Shinran wrote), for the formula. */
export const asVerse = (v) => {
  const p = asPiece(v), L = p.lines;
  return { ...p, lines: [0, 1, 2, 3].map((i) => ({ n: i + 1, text: L[2 * i].text + " " + L[2 * i + 1].text })) };
};
/** Each line's part in the formula: the leader's first line none (it recites, and is not counted), the second and
 *  third "cadence" (their last five morae D D D B A, or the half cadence D D B E B), the fourth "final" (A, falling
 *  to E). A haiku's: its last line the final, the others cadences, as aoidos gives them. */
export const verseRole = (i) => (i === 0 ? null : i === 3 ? "final" : "cadence");

/**
 * The wasan style: its own hard rules (Study 74's RULES), its formula (style.mjs's learnFormula: where a line's last
 * five syllables go, and the reciting tone before them), and the weights under which these verses are most likely
 * (style.mjs's fit, as the Greek style from Mesomedes and the Delphic paeans), read as four lines a verse in ritsu (yo)
 * by pure fifths, verses 1–4 on A and 5–6 on E an octave down, every beat (an eighth) a choice.
 * The rules, as the verses sing: a syllable up to five notes (the leader's melismas), a melisma moving by up to a 4th
 * (the fall that ends every verse within its last mora), the melody ending on the final or the 4th below it (A or E),
 * reached by any interval.
 * The formula, in degrees from the final A (0 A, 1 B, 3 D, 4 E, −3 the E below): recite on D (then E, then A); a
 * cadence's last syllables D D D B A; the final line on A, its last syllable falling to E.
 * The weights: a melisma dear (3.2), leaps (3.1); a note struck again free; the formula 0.75. The accent's weights
 * are not learned: the corpus carries no accents. tests/wasan.mjs learns them all again.
 */
export const WASAN = { system: { scale: "ritsu" }, maxRepeat: 16, turnAfterSmallLeap: false,
  rules: { melisma: { notes: 5, within: 520 }, final: { degrees: [-3, 0], approach: "any" } },
  formula: {
    cadence: [
      { "-3": 3.61, "0": 0, "1": 1.05, "3": 3.61, "4": 3.61, "7": 3.61 },
      { "-3": 3.61, "0": 3.61, "1": 0, "3": 3.61, "4": 0.39, "7": 3.61 },
      { "-3": 3.81, "0": 3.81, "1": 1.24, "3": 0, "4": 0.97, "7": 3.81 },
      { "-3": 3.89, "0": 3.89, "1": 3.89, "3": 0, "4": 3.89, "7": 3.89 },
      { "-3": 3.61, "0": 3.61, "1": 1.05, "3": 0, "4": 3.61, "7": 3.61 }],
    final: [
      { "-3": 0, "0": 0, "1": 2.56, "3": 2.56, "4": 2.56, "7": 2.56 },
      { "-3": 3.22, "0": 0, "1": 3.22, "3": 3.22, "4": 3.22, "7": 3.22 },
      { "-3": 3.22, "0": 0, "1": 3.22, "3": 3.22, "4": 3.22, "7": 3.22 },
      { "-3": 3.22, "0": 0, "1": 3.22, "3": 3.22, "4": 3.22, "7": 3.22 },
      { "-3": 3.22, "0": 0, "1": 3.22, "3": 3.22, "4": 3.22, "7": 3.22 }],
    recite: { "-3": 6.03, "0": 1.27, "1": 2.53, "3": 0, "4": 0.63, "7": 4.42 },
    unseen: 6.03 },
  weights: { climax: 1.13, "contrary-after-leap": 1.12, formula: 0.75, hover: 0.06, "leap-after-leap": 0, "leap-size": 3.09, "line-end": 0.97,
    melisma: 3.2, memory: 0.46, novelty: 0.08, open: 1.03, repeat: 0, return: 0.38, sequence: 0.55, "step-back": 0.24 } };

export default { NEMBUTSU_WASAN, asPiece, asVerse, verseRole, WASAN };
