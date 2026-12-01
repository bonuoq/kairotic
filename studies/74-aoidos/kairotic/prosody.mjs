// SPDX-License-Identifier: MPL-2.0
// Kairotic · Study 74 · aoidos: the prosody of classical Greek (discussion #192). A text in polytonic Greek → its
// syllables, the quantity of each, its accent, and a line's scansion in a metre: what the singer (ἀοιδός) reads before
// singing it.
//
// Since discussion #536 (step 2) the language is data: Study 77's lang/grc.edn says every rule (syllables, nature and
// position, correption, the laws of the accent, the metres and how a line is timed), and Study 77's engine reads it.
// This module is that engine on that file, with the functions it always had. Edit the rules in grc.edn; the code
// that was here is kept unchanged in studies/77-haiku/tests/reference/prosody-grc.mjs, the engine tested equal to it.
import { loadLanguage, languageUrl } from "../../77-haiku/kairotic/language.mjs";
import { prosodyOf } from "../../77-haiku/kairotic/prosody.mjs";

const P = prosodyOf(await loadLanguage(languageUrl("grc")));

export const { readText, wordSyllables, scan, timeOf, scansionText, METRES } = P;
/** The language as the engine read it (lang/grc.edn, with what it includes). */
export const LANGUAGE = P.lang;

export default { readText, wordSyllables, scan, timeOf, scansionText, METRES };
