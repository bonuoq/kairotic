# @kairotic/cac

*Official package of [Kairotic](https://github.com/bonuoq/kairotic) · [all packages](../README.md)*

Composition assisted by computer (*CAC*, *composition assistée par ordinateur*, after IRCAM's OpenMusic): the
engines that write music with you — they propose, correct and write notes — apart from the views of
[`@kairotic/theory`](../theory/), which draw what sounds. Discussion [#172](https://github.com/bonuoq/kairotic/discussions/172)
(the futuribles) is where they come from.

| Class | What it does |
|---|---|
| `cac partimento\|inner\|judge [voices 4] [key] [temp 0.5] [seed 1] [unit 0]` | **operations on a tree that follow rules** (discussion #323), beside `mt`'s mechanical ones: **`cac partimento`** takes a tree whose lowest voice is a bass (its notes' figures, `:fig "6/5"`, and keys, `:local "G major"`, if it has them) and writes the voices above it (in minor, over a figure, ⑥ and ⑦ are raised only in the dominant, in a leading tone's chord, where the figure says so, and the ⑥ of iv and ii in a voice going up through it to the raised ⑦ — the tree's figure then says it) — 4 parts by default, or 3 or 2 — by the engine of Studies 51–62, counting the realizations exactly (for 1.5 s at most: a bass too long to count — say 16 bars without figures in four parts — is realized by search instead, without freezing the page); a bang writes another, `:any` any valid one. Where the bass rests, every voice rests. **`cac inner`** takes a melody and a bass (a tree's highest voice and its lowest) and writes the alto and the tenor between them (in minor, ⑥ and ⑦ are raised only in the dominant, in a leading tone's chord, where a figure says so, and the ⑥ of iv and ii in a voice going up through it to the raised ⑦ — the tree's figure then says it): up to six alternatives, a row each in the box, with what each is like and what it costs beside the one the style recommends (★); a press sends that one, a bang the next, `:any` any other valid one, and the tree box shows it as a ghost with its why until it is kept. What is written from a melody or a bass in measures is in the same measures, and the voice given keeps its name. **`cac judge`** takes voices (the lowest the bass) and says whether they keep the rules, where and why not. In four voices the highest is a melody given: only its parallel octaves and 5ths with the bass are judged. Where a voice rests, it judges the ones that sound, looks for no parallels across the silence, and says who is silent (`:silent`, on outlet 1, the units of the bass from 1). It judges by the style it is given, else by the one the tree says it was written in (`cac partimento` and `cac inner` write it, `:style`), and shows which. **A continuo** (`[:style :continuo-2]`, or the row `cac inner` offers where no alto and tenor fit): a keyboard's right hand, two voices, under a melody that is free above it; what it warns of (dissonances, what the melody does against it) is said on outlet 1 and on its note, and is no refusal. What the analysis finds goes back on the bass's notes as the tree's **analysis layer** (`:fig` the chord made, `:deg`, `:local`), which a tree box's code window shows with **Analysis** |
| `cac cadence [authentic\|authentic-6\|plagal\|half\|phrygian\|deceptive] [key]` | **how a phrase may end** (Study 89's step 1): a tree with a melody in, a row a type of cadence in its key — its three chords, what it costs beside the one recommended (★) —, the one chosen out as the bass's last notes, figured, silent before. `[:cadence :half]` shows the ways of one type, `[:cadence {:type :authentic :key "G major"}]` in another key; one that does not fit is never changed for another: the box says which note prevents it. `[:passage false]`: a whole piece, that ends on its tonic, and not a fragment (the default) |
| `cac bass [a cadence\|any] [key]` | **the figured basses that lead there** (Study 89's step 2), a row each: the bridge, counterpoint, a schema of the partimenti, a figure, a prepared 7th; its figures, its cost, and what it admits above it (`cac inner`'s alto and tenor, a continuo). In: a melody alone (the cadence recommended, or the one of the box's words or `[:cadence …]`), or with the cadence, `cac cadence`'s or written by hand as the bass's last notes, which stay as they are. The first bass goes out at once; the others arrive as they are found, in a Worker. A chord a quarter (`[:unit 2]` a half), the notes between them passing. **A note's `:local` is the key the engine found there, and nothing else**; what a chord has from outside its key its figures say, as in a thoroughbass (`7/♮5` over D in C minor: D F A♮ C), and `cac inner`, `partimento`, `judge` and `figuration` read them so (`♯ ♭ ♮`, or `# b`; alone, the 3rd's). Minor's leading tone over its dominant needs none |
| `cac figuration [level 2] [chorales\|unbroken\|in-turn\|in-pairs\|inner\|melody]`, `cac figuration motive [varied\|airy\|running]` | **the notes between the principal ones, in every voice** (Study 94): voices over a figured bass in (`cac inner`'s, a continuo, `cac partimento`'s, `cac bass`'s), the same voices figured out. Six levels, from the principal notes alone (0) through as much as in Bach's chorales (2) to sixteenths (5), `[:level [1 2 2 4]]` one a measure; under them who moves, a cell a voice and a quarter: a press fixes it (moves, holds, free: `[:fix "bass" 2 :moves]`), ⌥+press shows its figures and those a rule refuses, with why (`[:figures "bass" 2]`). `[:hold ["melody"]]` the voices that keep their notes, `[:bar 1 :frozen]` a measure kept as it is. The principal notes and the chords never change; each note added says its figure (`:figure`), and the other cac boxes read the principal notes under it. In both manners the notes added are of the key the bass's note says (`:local`, else the piece's), but for what its chord has from outside it. Without figures on the bass it says so, and invents no chord. Its other manner, `motive` or `[:manner :motive]` (Study 97): the voices under the melody move with **the melody's own motives**, also turned upside down or begun on another degree, and with free links between them. The most said four have a row each, with their notes and the beats where they are said (the countermotive, a second voice that goes with them, and the links have theirs): a press leaves it out or takes it back (`[:motives [0 2]]`); `[:kind :airy]` how much, a bang or `[:seed 3]` another drawing. The melody stays as it is; who moves, what is fixed and a frozen measure work as by levels |
| `cac prelude [free] [airy\|running\|still] [key]` | **a chorale prelude from a melody** (Study 97's whole engine, of the type of the Orgelbüchlein; as in the study's page): the melody plain above, with its eighths, and an alto, a tenor and a bass that move under it. It decides, and shows, the key, how each phrase closes, the chords, the figures that lead the voices, those that are late; each is changed by a press or a message: `[:end 8]` where a phrase ends (or a rest), `[:close 1 "cm ii V"]`, `[:plan :another]`, `[:chords :another]`, `[:figures ["xxxx 1 -2 1 -2"]]`, `[:order [0 0 2 1]]` the phrase that they make, which comes again on other notes (`:none`, no phrase), `[:lead :none]` free figuration, `[:late :more]`, `[:kind :airy]`, `[:per 3]` the beat in three, `[:unit 2]`, `[:length 2]`. A bang draws other notes over the same chords. Its harmony is its own: `cac figuration` is for voices already written. The engine is `assets/prelude.mjs` over `assets/motive.mjs` |
| `comes [system] [mode] [speed 1] [k -7] [d 3] [beats 2] [imitation 1] [bars 0] [upbeat 0] [inverted] [fourth] [live] [midi]` | **counterpoint live**: the **comes** reads the dux at a **speed** — `1` a canon, `0.5` an augmentation, `-1` a **crab**, written from both ends to the middle — and with `inverted` upside down (an inversion; backwards, a **table canon**). Forwards you play the dux and the comes answers, by turns or `live` on a pulse (Study 41: ties, suspensions, fourth species, the degree of imitation); backwards, a note at the start and then one at the end, or `live` beat by beat, the box answering at the end of your own line (Study 46). Every note is checked against the rules and against the future (the **futuribles**, counted exactly), and corrected to the nearest one that can be played. Both voices sound as Hz after their voice ids, for one `synth~`; the finished work goes out as a musical tree for a `tree` box (Studies 41–46, 50). **A pattern** on its left inlet (a `pbind`, a `pattern` box) gives **a pattern** on outlet 5, for a `player`: each of its notes is the dux's note asked for, kept or corrected by the rules and the futures, sounding with the comes's (a chord `[dux comes]` in `:freq`, what was done in `:counter {:dux :comes :asked :corrected :reason}`); rests pass as they are, a finished canon begins another — the rules as the judge of a pattern (#450) |

`continuo.mjs` (a bass filled under a free melody, what it warns of, and its judgement: Study 94) and `inner.mjs` (`cac inner`: a pool of realizations of `@kairotic/rules`' `fromOuter`, those far from one another kept, and
what each costs said under what a musician would call it) goes with it too.

`bass.mjs` (`cac cadence` and `cac bass`) reads a phrase, asks Study 89's engine and says what each bass admits;
`figuration.mjs` (`cac figuration`) reads a tree's voices a unit at a time, asks Study 94's figuration and writes its
notes back between the principal ones, or Study 97's motives where that is the manner (`motive.mjs`, loaded only then);
`elaboration.mjs` is Studies 89's and 94's engines and `motive.mjs` Study 97's, bundled from the studies by `tools/elaboration.mjs` (never edited by hand: a change
is made in the study, and bundled again), with Squint's runtime loaded from its CDN; `aside.mjs` asks them in a Worker,
one a box, from whatever origin the package comes.

Its kernels travel with it as modules for the page (`dist/`, or the page's own copy under `kairotic/packages/cac/`):
`counterpoint.mjs` (two voices note by note, Studies 40–42), `mirror.mjs` (canons by transformation, Study 43),
and `partimento.mjs` (a given bass realized in two or three parts, Studies 51 and 54). They weigh their decisions
with `@kairotic/rules`' `soft.mjs`, loaded from beside this package.

`comes` takes notes as a `keyboard` or `midiin` sends them (Hz; the list of notes held, the first new one
played), `[:midi 62]`, or MIDI numbers with the word `midi`; `:engine` lets it choose the next pair,
`:back`, `:reset`, `:hold`; `[:k -4]`, `[:imitation 0.5]`, `[:mode :hypodorian]`, `[:beats 3]`, `[:species 4]` change the
canon (by turns at once, live at the next section); `fourth` makes the dux a cantus firmus and the comes syncopated; `inversion` turns the comes upside down about an axis (`[:axis 62]`), `augmentation` makes it twice as slow. `:end` ends the section from outside. `comes` only reacts:
what is more — the mode heard, a modulation, the meter, phrases — is for boxes of analysis, which tell it with these
messages; with `nocues` it leaves them the meter and the sections too.
Both take a **system** (Study 42): the scale, its tuning and its rules as data — `diatonic` (the default),
`meantone`, `septimal31`, `pentatonic` (`comes pentatonic`, `comes pentatonic penta-A` — the words name the system and one of its modes, in any order; a mode it does not have is said, `[:system :septimal31]`), or
an EDN map with `:tuning`, `:steps`, `:vertical`, `:melodic`, `:modes`, `:canon`…; its modes and the distances
at which it imitates come with it, a key is taken as the nearest note of the system, and the notes out are tuned.
Less imitation (`comes dorian -7 3 2 0.8`) lets the comes move near the dux's notes; 0.3, only
follow its motion; below 0.2, free counterpoint. Its counterpoint is `counterpoint.mjs`, beside the components
(Study 41's kernel, the futures of every point counted exactly).

**How every engine weighs its decisions: `soft.mjs`.** The hard rules of a kernel decide what may be; the soft rules
decide what is likely: a candidate costs something by the shape of its own line (`melodicParts`) and by the vertical
it makes with another voice (`verticalParts`), each rule by its id and weight (`SOFT`, `defaultWeights()`), and an
engine chooses among the candidates with a future by a softmax of −cost / temperature (`choose`, `pick`), colder
where few futures are left (`temperature`). The comes box weighs with it (adding its own two rules, the mode and the
imitation), and so do the engines of the studies and the agents Claude builds: the same weights mean the same music
everywhere. There is one copy, `@kairotic/rules`' (#353): this package's kernels load it from beside them, and a
component or an agent reaches it as the page's own copy, `kairotic/packages/rules/soft.mjs`, or from npm
(`npm:@kairotic/rules@0.45.0/dist/soft.mjs`).

**A given bass in two or three parts: `partimento.mjs`.** The hard rules of tonal counterpoint over a bass, after Job
IJzerman's *Harmony, Counterpoint, Partimento*: `schemata(spec)` writes one voice over a bass (chapter 1: suspensions
prepared and resolved, passing tones, the melodic minor), `parts(spec)` two (chapters 2–3: the rules of upper voices,
a 4th a consonance between them, three notes of a chord — its 3rd not doubled, nor the leading tone —, the chord on
a dominant major in minor), each counting its realizations exactly, drawing one uniformly or by the engine (with
`soft.mjs`). The schemata of the book and its cadences come with it as data (`SCHEMATA`, `SCHEMATA3`, `CADENCES`),
and its prototypes (`PROTOTYPES`). Studies 51 and 54 publish copies of it; a change to a rule is made here.

```clojure
(box :b1 "keyboard 60 24" 40 30)
(box :b2 "comes" 40 130)
(box :b3 "synth~" 40 200)
(box :b4 "dac~" 40 260)
(connect :b1 0 :b2 0) (connect :b2 0 :b3 0) (connect :b3 0 :b4 0) (connect :b3 0 :b4 1)
```

**What is pressed in a `cac` box is kept** in its data, one step of the history a press, with the melody or the bass it
was chosen for: ⌘Z undoes it, ■ keeps it, and another melody starts from its own ★. What comes by a line is not written.

Writing one of its classes in a work brings the package into it. Licence: [MPL-2.0](../../LICENSE).
