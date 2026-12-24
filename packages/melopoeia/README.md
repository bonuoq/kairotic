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
| `text [grc\|ja] [meter]` | a text in (a string, or the words of a msg; `/` ends a line) read in Ancient Greek (`grc`, the default) or Japanese (`ja`), out as a tree: one note per syllable or mora, timed as the language's prosody times it. Greek: `hexameter`, `pentameter`, `iambic-trimeter`, `iambic-dimeter`, `free` (the default) or `seikilos`, its syllables long or short by position and nature; Japanese: `bekku` (four beats a line, the default) or `morae`, with its Tokyo pitch accent. `[:meter :pentameter]` reads the same text again in another; on the right each line as the engine reads it (`{:text :meter :units …}`), `:languages` the languages there are, or `[:error "…"]` |

```clojure
(box :b1 "msg \"furu ike ya / kawazu tobikomu / mizu no oto\"" 40 30)
(box :b2 "text ja" 40 80)
(box :b3 "tree" 40 140)
(connect :b1 0 :b2 0) (connect :b2 0 :b3 0)
```

## The languages

`lang/` holds them, one EDN file each, written to be read and changed: `grc.edn` (Ancient Greek, polytonic;
its phonemes in `grc-phonemes.edn`), `ja.edn` (Japanese, Tokyo) and `de.edn` (German as far as Bach's
chorales need it: the classes of their annotated syllables). `schema.edn` says what a file may hold, and
`language.mjs` checks every file against it. Two sections weigh the clashes that `mt/prosody-claims` finds:
`:prominence`, how strong each accent class is, and `:pairs`, how much each kind of clash costs. German's
`:pairs` are counted from how much Bach avoids each kind in the chorales (Study 85's *Count again*); its
classes' weights were set by ear. Greek's and Japanese's are proposals.

German is not read from a text yet: in the chorales its words come already split into syllables, as the
edition prints them under the notes, and the classes are given to those syllables by rules (the root stressed,
prefixes such as be- and ver- not, heavy suffixes such as -keit with a secondary stress, a final -e a schwa, a list
of grammatical words). Reading it from a text needs those rules as data here and a German syllabifier.

A page inside claude.ai can bring a module from npm but cannot fetch a file there, so the languages also
travel inside a module, `assets/languages.mjs`, written from `lang/` by `node packages/melopoeia/tools/languages.mjs`
(`tests/melopoeia.mjs` fails while it is behind). Change the `.edn` files, never that module.

## Where it comes from

The prosody engine (`prosody.mjs`, `morae.mjs`, `rhythm.mjs`) and the language files are
[Study 77](../../studies/77-haiku/)'s, after Study 74's (aoidos, #192) and Study 75's (the voice); the
studies keep their own copies. Still to come here (#536): a lens on trees with words in the app, aoidos as a
box, and Study 75's voice as `sing~`.

Writing one of its classes in a work brings the package into it. Licence: [MPL-2.0](../../LICENSE).
