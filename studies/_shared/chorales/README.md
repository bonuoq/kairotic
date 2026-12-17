# Bach's chorales, phrase by phrase

The corpus the chorale studies read (#301, #399): **2,272 phrases from the 370 chorales**, cut at the fermatas.

- `phrases.json` — `{source, license, phrases}`; a phrase is
  `{id, chorale, bwv, title, meter, key: {tonic, mode, church?}, cadence, keys, satb, names, held, strong, beat, A, B, lines}`:
  - `satb` — the four voices a quarter at a time, MIDI, soprano first: the note sounding on each quarter (the eighths
    between, passing and neighbour notes, are in `lines`);
  - `names` — the same notes as the edition spells them (`"F#4"`, `"Bb3"`): the engine reads them as they are spelt
    (a note's `name`, `fromNotes`'s `code("F#4")`), a 6th as a 6th where a MIDI number could be read as a 7th;
  - `held` — for each quarter and voice, whether its note began before it (a half note, a tie);
  - `strong` — the quarters on a strong beat (1 and 3 in 4/4, the downbeat in 3/4);
  - `beat` — where each quarter falls in its bar, in quarters from the downbeat (`3` an upbeat in 4/4): what puts a
    phrase in its bars (`tools/sung.mjs`). It says the same strong quarters as `strong`, but in one phrase whose metre
    changes (chor252-8);
  - `A`, `B` — the first and the last chord (the ends of a bridge, Study 63);
  - `key` — the chorale's key as the edition gives it (a church mode in `church`); `cadence` — the triad the phrase
    ends on, `null` when it is not a complete major or minor 5/3;
  - `lines` — each voice's notes in the phrase, `[onset in quarters, MIDI, quarters, name]`.
  - `keys` — the key each quarter is in (`"G major"`, `"E minor"`), read from the four voices: among the chorale's key
    and its neighbours two 5ths either way, in either mode, the path whose scales hold most of the notes (in minor ⑥ and
    ⑦ raised; the natural ⑦ counts as out of it, the relative major's), a change of key costing as one note out, the
    chorale's key a little preferred, and the last chord the key's I or V (`localKeys` in `tools/kern.mjs`). 0.45
    changes of key a phrase; read in them, `bach-4` keeps nearly twice as many of Bach's phrases as in the chorale's key.
- `tools/kern.mjs` — the extractor: `node studies/_shared/chorales/tools/kern.mjs <the edition's kern/ dir>`.
  A voice entering late after a rest begins its phrase where all four sound; 5 phrases (chorales 43, 280 and 283)
  are left out, with a rest inside or too short.

**License:** `phrases.json` is CC BY-NC-SA 4.0, after Craig Sapp's edition — not the MPL-2.0 of the rest of the
repository. See [LICENSE.md](LICENSE.md).

## `figures.json` — Bach's own figures (Study 76)

`{source, license, matched, phrases}`; `phrases` maps a phrase's id to `{file, transpose, differs?, figures}`: the figures of
Bach's continuo part, as the **Bach Chorales Figured Bass** dataset has them (BCFB, Ju et al., ISMIR 2020: 139 chorales
of the cantatas, after the Neue Bach-Ausgabe), for the 562 phrases of the corpus (93 chorales) found in it.
- `figures` — a quarter at a time, the figures that begin in it: `{at, f}`, `at` the offset in the quarter (0, 0.5),
  `f` the numbers as he wrote them, from the top (`"6"`, `"♯"` an accidental alone, `"6\\"` a raised 6 written with a
  stroke, `"_"` a line holding the figure). An empty quarter has none: his bass struck unfigured (a 5/3) or a figure
  held on.
- `transpose` — semitones from the dataset to the edition (the Breitkopf edition transposes some chorales); `differs` —
  the quarters where the two editions' basses are other notes (one in eight at most), their figures not to be trusted.
- A phrase is matched to a dataset chorale by its Breitkopf number (the dataset's reference table), then found in it by
  its soprano (the same notes, transposed alike) and its bass (the same pitch classes; the editions put a bass note an
  octave apart now and then). Written by `node studies/_shared/chorales/tools/bcfb.mjs <FB_source/musicXML_master>
  <reference_table.csv>`.

`@kairotic/rules`' `continuo.mjs` reads the corpus's quarters as a figured bass (`chordOf`, `figureOf`), checked against
these figures (`tests/chorales.mjs`), and keeps the tables counted from the corpus by `tools/continuo.mjs` (the
chorales but every fifth, kept out to measure against).

**License:** `figures.json` is CC BY 4.0, after the BCFB dataset. See [LICENSE.md](LICENSE.md).


## `lyrics.json` — the words Bach set, a quarter at a time (the prosody thread)

`{source, license, phrases}`; `phrases` maps a phrase's id to `{piece, transpose, kind, bachFound, texts}`: the hymn's text
under the soprano, for 2,196 of the 2,272 phrases (366 chorales), from the **Chorale Corpus**' edition of Breitkopf's
389 *Choralgesänge* (Chorale-Corpus/Bach_JS: Gerhardt, Hentschel, Phan, Kirsch, Kirsch and Gotham, *Beyond Ba(t)ch*,
TISMIR 9(1), 2026; digitised by Gertim Alberda).
- `texts` — the stanzas the edition prints over the phrase, the main one first: `{stanza, bach, quarters}`, `stanza` its
  number where the edition numbers it; `bach` true for the stanza Bach set (a cantata's, passion's or oratorio's chorale:
  the one the title's incipit gives), false for the others printed over his music (the same music, words he did not set
  — a control), null in a free-standing *Choralsatz* (no text of its own: the hymn's first stanza). A Stollen (the first
  half repeated, printed once with two texts) gives its phrases two texts of the same stanza. `kind` — `"cantata"` or
  `"choralsatz"`; `bachFound` false where the edition does not print Bach's stanza (5 chorales, as BWV 18/5).
- `quarters` — a quarter at a time: `state` `"new"` (a syllable struck on it), `"melisma"` (the soprano strikes a note, no
  syllable) or `"held"`; `syl`, `kind` (`single`, `begin`, `middle`, `end`), `stress` — the syllable's class in German
  (`S` a word's stressed syllable, `S2` a heavy suffix's secondary stress, `U` unstressed, `Ue` an unstressed final
  schwa, `C` a lexical monosyllable, `F` a grammatical one, `?` doubtful); `fermata`; `off` a syllable on the quarter's
  weak eighth (rare).
- A phrase is found in its chorale by the BWV number and the soprano (the same notes a quarter at a time, transposed
  alike, 85 % at least); where Breitkopf's two editions print the same words (the music21 corpus' Greentree encodings,
  1,251 phrases), they agree on every syllable but 5 quarters in 9,954. Written by
  `node studies/_shared/chorales/tools/lyrics.mjs <Chorale-Corpus/Bach_JS>`.
- What the words say about Bach's four voices (checked in `tests/chorales.mjs`): 90 % of the stressed syllables fall on
  a strong beat — the hymn's metre already holds the words' stress, and at the same metric place a stressed syllable
  and an unstressed one are set alike; but under a **melisma** of the soprano the other voices hold: all four strike on
  92 % of the quarters with a new syllable, on half of those with a melisma (the bass moves less, the held voices make
  more suspensions and common tones; the chord changes as often). The words' meaning, a keyword at a time (pain, joy,
  heaven, rest…), shows no measurable pattern over the corpus.

- `tools/sung.mjs` — a phrase's soprano with its words as a Kairotic tree (the lyrics layer, #536): `sungTree(phrase,
  lyrics)` puts the soprano in its bars (an upbeat after a rest), each syllable on the note struck where it falls with its
  class of stress (`:accent :S`…), the phrase's last syllable ending a line (`:lend`), the other texts printed over the
  same music as its `:verses`. 15,305 syllables placed; 6 find no note struck where they fall.

**License:** `lyrics.json` is CC BY-NC-SA 4.0, after the Chorale Corpus' edition and `phrases.json`. See [LICENSE.md](LICENSE.md).


## `bridges.json` — the outer voices for the blind test (Study 63)

`{source, license, count, seed, bridges}`; a bridge is `{phrase, soprano, bass, key, keys, readIn, strong, layers, variant, fillable}`:
the soprano and the bass of a phrase drawn from its first chord A to its last chord B by Study 63's `outer.mjs`, as
`fromOuter` reads them — for every phrase, two draws of each variant: `all` (functions, tension, economy) and each layer
off (`no-functions`, `no-tension`, `no-economy`), `arch` (all on, the tension following a generic arch instead), and
`no-keys` (all on, but no path of keys: every unit in the chorale's key, no tonicization).
The tension layer's target is the corpus's profile (`outer.mjs`' `PROFILE`: Bach's mean tension by tenth of a phrase,
a plateau released at the cadence) — the same for every phrase, so no phrase's own curve leaks into its bridge. Each
voice moves as often as Bach's does (`BACH_OUTER_MOTION`); `keys`, one a unit (`"A minor"`), is the path of keys the
bridge goes through — drawn on Bach's own moves between keys (`KEY_MOVES`, from phrases.json's), from the key his
phrase begins in to the one it ends in, four times as eager (`KEY_RATE`) for his quick tonicizations —, each key
entered on its dominant with its leading tone in the soprano or the bass, minor's ⑥–⑦ raised going up and natural
coming down; and each bridge is drawn again, ten times at most, until
bach-4 can fill its inner voices (`fillable`: fromOuter's count above 0; false where no draw could be). `readIn`: the key the tension is read in (the cadence's, or the
chorale's); the functions are read in the keys close to the chorale's and the cadence's. Written by
`node studies/63-bridges/tools/bridges.mjs studies/_shared/chorales studies/_shared/chorales/bridges.json 2 1 i/2` for
i = 0, 1 (two shards, side by side), then `node studies/63-bridges/tools/merge.mjs studies/_shared/chorales/bridges.json 2`;
`no-keys` was added afterwards, by itself: the same with seed 7 and `no-keys` as the last argument.
Adapted from `phrases.json` (its A and B), so under the same license, CC BY-NC-SA 4.0.


## `deck.json` — the blind test's trials (Study 71)

`{source, license, seed, perVariant, variants, trials, tried, failures}`; a trial is `{id, phrase, variant, draw, title,
bwv, key, strong, bach, bridge}`, `bach` and `bridge` each `{satb, held}` (MIDI a quarter, soprano to bass; a note held
where it is): a phrase of Bach's and one of its bridges of that variant, from his first chord to his last kept whole
(the alto and the tenor given there), the inner voices between written by `@kairotic/rules`' `fromOuter` (`bach-4`,
its moves weighed as his: `bach-motion`; the engine at temperature 1). Every phrase is in the deck once, `perVariant` trials of each variant; `tried`
counts, by variant, the phrases tried and those whose bridge `bach-4` could fill, and `failures` why it could not. The
same trials for every listener. Written by `node studies/71-blind/tools/deck.mjs 40 71`. Adapted from `phrases.json`
and `bridges.json`, so under the same license, CC BY-NC-SA 4.0.
