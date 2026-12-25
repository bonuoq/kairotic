<!-- SPDX-License-Identifier: CC-BY-SA-4.0 -->
# @kairotic/melopoeia

*Official package of [Kairotic](https://github.com/bonuoq/kairotic) · [all packages](../README.md)*

Words and music (*melopoeia*, the making of melody for words). A language is **data**: what its syllables
or morae are, where its accent falls and how strong each kind is, how long each syllable lasts, which meters
it is sung in, and how much each kind of clash between accent and meter is avoided. A text read in a
language comes out as a **musical tree** whose notes carry its words — the core's lyrics layer (`:syl`,
`:accent`, `:qty`, `:lend`) —, so a `tree` box shows them under the notes and plays them, and any box that
reads trees can work on them (discussion [#536](https://github.com/bonuoq/kairotic/discussions/536)).

| Class | What it does |
|---|---|
| `text [grc\|ja\|de] [meter]` | a text in (a string, or the words of a msg; `/` ends a line) read in Ancient Greek (`grc`, the default), Japanese (`ja`) or German (`de`), out as a tree: one note per syllable or mora, timed as the language's prosody times it. Greek: `hexameter`, `pentameter`, `iambic-trimeter`, `iambic-dimeter`, `free` (the default) or `seikilos`, its syllables long or short by position and nature; Japanese: `bekku` (four beats a line, the default) or `morae`, with its Tokyo pitch accent; German: a quarter a syllable in 4/4, its stresses on the strong beats. `[:meter :pentameter]` reads the same text again in another; on the right each line as the engine reads it (`{:text :meter :units …}`), `:languages` the languages there are, or `[:error "…"]` |
| `aoidos [grc\|ja\|de] [meter]` | a text sung: an Ancient Greek, Japanese or German text in (a string, the words of a msg, or a `text` box's tree), its melody out as a tree, a note or a melisma a syllable, each syllable under its note. Study 74's engine writes it a beat at a time within hard rules (the ambitus, a start and an end on the final, the system's melodic intervals, a leap turned, a melisma by step) and weighs it by the accent (the voice rises to an acute, the accented syllable holds its word's highest note, a circumflex falls, the voice falls after the accent), in the style learned from Mesomedes and the Delphic paeans; the accent rules a syllable's melody does not keep are its note's `:why`. The most likely melody first; bang draws another (its seed on the right), `:best` the most likely again; `[:tonos :lydian]` (and its genus, `[:tonos :hyperdorian :chromatic]`), `[:mode :dorian :E]`; Japanese sings in Koizumi's scales of tetrachords (Study 77's `scales.mjs`, `systems/japanese.edn`), `[:scale :in :E]` (in, yo, minyo, ryukyu; `[:scale :yo :D :equal]` in equal temperament, by pure fifths otherwise), its accent Tokyo's pitch; German is timed as a `text` box times it (its stressed syllables on the strong beats) and sung in a major or minor key, `[:key :G]` (the default) or `[:key :em]`, in the style counted from the sopranos of Bach's chorales (`styles/chorale.edn`, counted by a tool in the studies, beside the corpus), a note a syllable; its stress asks nothing of the pitch unless `[:stress]` (the chorales' weight; `[:stress 0]` off) makes a stressed syllable lower than its neighbours cost; `[:final 0]`, `[:melisma 1]`. On the right `{:count :system :accent :seed}`: how many melodies the rules allow. It writes with `@kairotic/rules`, brought beside it |
| `sing~ [grc\|ja\|de] [pron]` | a tree with lyrics sung: the tree of `aoidos`, of a `text` box, or any score whose notes carry syllables in, the voice out (Study 75's). Each syllable or mora becomes its phonemes in a pronunciation the language's file gives (Greek: `attic`, the default, or `koine`; Japanese: `tokyo`, sung, or `tokyo-spoken`; German, read a word at a time by `lang/de-phonemes.edn`: `sung`, the stage pronunciation with the r rolled, or `spoken`, the r after a vowel vocalized), each phoneme the targets of a formant voice (`lang/ipa.edn`), and two Faust programs (`dsp/voice.dsp`, a glottal source through four formants; `dsp/noise.dsp`, the consonants' breath) follow the curves drawn between them (`tract.mjs`). Nothing is learnt. The line is rendered when the tree comes, at its tempo; `:start` (or bang, or a press) sings it, `:stop` stops it, and the box shows the syllable sounding and its phonemes. `[:pron :koine]`, `[:voice :alto]` (bass, tenor, alto, soprano) or `[:size 1.1]`, `[:bpm 72]`, `[:vibrato 25]`, `[:ring 0.3]`, `[:noise 1]` |
| `prosody [de\|grc\|ja]` | a tree with lyrics in (a `text` box's, a chorale's); the same tree out, each clash between accent and meter written on its note (`:why`, with its cost, in the analysis layer), and on the right the clashes, each with its rule (`{:rule :at :against :cost :cost-of :why}`). A clash: a syllable more prominent than its neighbour on a weaker place in the bar; its cost, the prominence between them × the metric levels between their places × the weight of that kind of pair. The weights are the language's (the tree's `:lang`, or the box's word): `[:pair :C :F 0.5]` weighs a kind anew (0: no clash), `[:prominence :S 2]` a class, `:reset` takes the language's again; a weight in the box can be dragged, and the tree is judged again as it moves; a score after it, with its analysis shown, marks each clashing note red |

```clojure
(box :b1 "msg \"furu ike ya / kawazu tobikomu / mizu no oto\"" 40 30)
(box :b2 "text ja" 40 80)
(box :b3 "tree" 40 140)
(connect :b1 0 :b2 0) (connect :b2 0 :b3 0)
```

A German line judged: `text de` sets it, `prosody` says where its stresses fall on weaker beats and what each
costs, and a score with its analysis shown marks each clashing note red (the stronger the more it costs), its why
on hover.

```clojure
(box :b1 "msg \"Herzlich tut mich verlangen\"" 40 30)
(box :b2 "text de" 40 80)
(box :b3 "prosody" 40 130)
(box :b4 "score" 40 210)
(box :b5 "print" 300 130)
(connect :b1 0 :b2 0) (connect :b2 0 :b3 0) (connect :b3 0 :b4 0) (connect :b3 1 :b5 0)
(show-layers :b4 :analysis :lyrics)
```

## The languages

`lang/` holds them, one EDN file each, written to be read and changed: `grc.edn` (Ancient Greek, polytonic;
its phonemes in `grc-phonemes.edn`), `ja.edn` (Japanese, Tokyo) and `de.edn` (German as far as Bach's
chorales need it: the classes of their annotated syllables). `schema.edn` says what a file may hold, and
`language.mjs` checks every file against it. Two sections weigh the clashes that `mt/prosody-claims` finds:
`:prominence`, how strong each accent class is, and `:pairs`, how much each kind of clash costs. German's
`:pairs` are counted from how much Bach avoids each kind in the chorales (Study 85's *Count again*); its
classes' weights were set by ear. Greek's and Japanese's are proposals.

German is read by rules written as data in `de.edn` (`stress.mjs` reads them): a syllabifier in the old spelling
the chorales' edition prints (Chri-sten, zu-rü-cke, käm-pfen), and the rules the chorales' words were classed by
(the root stressed; prefixes such as be- and ver- not; heavy suffixes such as -keit with a secondary stress; a final
-e a schwa; a list of grammatical words; a few words whose stress is elsewhere, or decided by the sense: `:?`).
Against the chorales: 98.9 % of the sung words are cut as the edition prints them (16,260 of 16,441), 99.8 % get the
same classes. A German text is set a quarter a syllable in 4/4, as the chorales set their words, each line with an
upbeat or without, whichever puts more of its prominence on the strong beats: 85.9 % of the syllables then fall on
the kind of beat Bach puts them on, in the 1,834 phrases he sets a quarter a syllable (`tests/melopoeia.mjs`).

A page inside claude.ai can bring a module from npm but cannot fetch a file there, so the languages also
travel inside a module, `assets/languages.mjs`, written from `lang/`, `systems/` and `styles/` by `node packages/melopoeia/tools/languages.mjs`
(`tests/melopoeia.mjs` fails while it is behind). Change the `.edn` files, never that module.

## Where it comes from

The prosody engine (`prosody.mjs`, `morae.mjs`, `rhythm.mjs`) and the language files are
[Study 77](../../studies/77-haiku/)'s, after Study 74's (aoidos, #192) and Study 75's (the voice); the
studies keep their own copies; aoidos (`aoidos.mjs`, `greek.mjs`) is Study 74's, and the voice (`phonemes.mjs`,
`tract.mjs`, `voice.mjs`, `dsp/`, `lang/ipa.edn`) Study 75's, Japanese's phonemes Study 77's. Still to come here (#536):
a voice that sings in real time, following the tempo and an instrument, and a plan of keys for a German song's lines.

Writing one of its classes in a work brings the package into it. Licence: [MPL-2.0](../../LICENSE).
