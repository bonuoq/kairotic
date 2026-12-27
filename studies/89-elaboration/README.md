# Study 89 · elaboration

*[Leer en castellano](README.es.md)* · Discussion [#731](https://github.com/bonuoq/kairotic/discussions/731) (and #353)

One model for problems of composition, and its first case: a four-part chorale under a given soprano, step 1, the
cadences. The second chorale engine of #353's close, built from the top down; the engine of that cycle stays as the
reference ([What the chorale cycle found](../../docs/chorale-cycle.md)).

## The model (`engine/core.cljc`)

A problem is a ladder of steps. Each step chooses, place by place, among candidates that named rules judge — a hard
rule refuses, a soft rule costs — and keeps every judgement with its reason. A style says which rules are on and what
each soft rule weighs. What an earlier step chose reaches a later one as given and cannot be changed by it: the core
keeps the order of priorities. A pin is the musician's choice; the rest is drawn (the cheapest, or by cost with a
seed). A soft rule *counted* from a corpus names its context and its outcome, and the same reading counts the corpus
and costs a candidate. Nothing in the core knows about chorales: a fugue or a spectral field would be other steps and
rules on it (#731 has the table). A step whose places cannot be chosen one by one, without looking to the end, brings its
own `:search`: the four steps of [Study 93](../93-tetrachord/) are steps of this core. `told` says a trace in the form
every engine shares ([Engines that propose](../../docs/engines.md)).

## Above step 1: the plan of the chorale (`engine/plan.cljc`)

Before the cadences, one decision for the whole chorale: in which key each phrase closes, and whether its cadence
closes, stays open on the V or deceives (a *cell* a phrase). The row is searched whole (dynamic programming over the
phrases), so that pinning one phrase's cell, or one phrase's cadence, redoes the phrases before it as well as after.
Its costs are counted in Bach: the key and the class of a phrase by its place among six (first, early, middle, late,
penultimate, last), the step between the keys of two phrases in a row, and what the cheapest cadence of the cell costs
under the soprano (the plan does not ask the soprano for what it cannot give). The cadence step then chooses inside
the plan's cell (the hard rule `cadence/in-plan`). The page shows the plan's row, each phrase's other cells with what
the whole row costs more through each, and the next rows; untick *the plan of the chorale first* to compare with the
cadences alone. *Draw* draws the plan too, among every row the pins allow, as often as its cost says (forward
filtering, backward sampling): the cheapest row is always the most common, Bach does not always write it.

## Step 1: the cadences (`engine/cadences.cljc`)

At each fermata the whole cadence is one decision: the key (the chorale's, one of its five neighbours, or by modal exchange the other mode of its tonic or dominant), the type
(authentic, by step, plagal, half, Phrygian, deceptive), the bass's last three quarters, what the V carries (plain, a
7th, a 4–3, a 6/4), the chord over the bass before the cadence's two (ii6/5, IV, I6…, with or without its 7th) and,
where the soprano strikes its last note again, on which quarter the last chord arrives. Each cadence is an instance of
a named formula (IJzerman, ch. 3 and 6: simple, compound 6/4 or 4–3, with 6/5 on fa, tenor, by the leading tone,
plagal, half, Phrygian, deceptive), with what the formula asks of the steps below (the 7th of ii6/5 held in its voice
from the chord before; over V–vi the leading tone rising, the other voices falling). Hard
rules: the soprano's last two notes in their chords; a 7th in the soprano prepared and falling by step, unless it is of
the V's family and its chord goes where it leads, or it is passing (IJzerman, ch. 4, 6 and 7); no 5ths or 8ves into
the close; the last phrase on the tonic (not in a church mode, nor where the phrases are a passage: `:passage` in `:given`). Soft rules, counted in Bach
(`engine/cadence_tables.cljc`): how far the key is from the chorale's, by the phrase's place, and from the previous
close's; how many of the phrase's soprano notes the key leaves out of its scale; the type under the soprano's last two
notes; the bass's approach; the chord over it, ordered among those over the same bass; the V's figure; the beat; the soprano's leading tone; the held last chord; and the
soprano's note before the cadence off the chord. The tables are counted in the key the corpus reads at each phrase's
end (from all four voices): three bass notes alone fit more than one key in half of Bach's phrases.

## Step 2: the whole bass (`engine/bass.cljc`)

Under each phrase, the bass from its first quarter to the fermata, inside the cadence step 1 chose: its key, the bass
of its last two quarters and the chords over them stay as they are. Step 1 leaves two holes, filled here: the quarter
before the cadence, any bass of the cadence's *family* (every cadence of the same formula, key, type and figure that
step 1's hard rules let through), at what step 1 charges each member beyond the one it chose (`bass/cadence-member`);
and the octave of every note. The candidates are the lines of the bridge of Study 63
(`studies/76-continuo/kairotic/under.mjs`): the lattice of every bass and chord under the soprano with the costs Study
76 counted in Bach, told what step 1 decided at each of the cadence's quarters (`allowAt`, `keysAt`), drawn 32 times
with a fixed seed, each bass once. The named rules group the bridge's own costs as a musician names them (the chord
over each note, the bass against the soprano, its motion, its register, its keys, its dissonances, how it begins and
ends): together they are what the bridge charges a line, and on the page each can be weighed or switched off. A
weight re-ranks the lines drawn; it does not draw others (the bridge's own weights stay as Study 76 tuned them).

**A second source: the partimento** (`engine/schemata.cljc`). The bridge's lines are the commonest ways under each
quarter, and the cheapest of them have little character: on 147 held-out phrases they move in 10ths with the soprano
more than Bach's, have fewer pitch classes, a smaller range and no octave leaps, and under the bridge Bach's line is
less likely than its cheapest in 127 of 141. In Vater unser im Himmelreich (BWV 245/5) Bach writes 8 applied dominants
and the 12 cheapest lines 3 a phrase's worth: the bridge does not draw them, whatever the weights. So step 2 has a
second source: the schemata of @kairotic/cac's partimento (IJzerman, chapters 1, 2 and 5: 7–6, 2–3, Fifth Down
Fourth Up, Fauxbourdon, Romanescas, Prinner, Quiescenza, Fenaroli, Folia…), each read as a skeleton (its bass degree by
degree, what it puts above each) and placed under the soprano wherever its notes fit (every strong quarter, all the
weak ones but one), in the chorale's key and the cadence's; the six best placements are written by the bridge through
those notes, and those whose moves allow it also with applied dominants on the way (a V7 over each note a 4th below
the next, the leading tone and V6/5 under a step up). Each line says where it comes from and why it is there.

**A third source: figures of counterpoint** (`engine/figures.cljc`). The schemata are named ways for a stretch of
bass in itself; these are named ways for a bass against *this* soprano: it takes up a motive of the soprano one to
three quarters later, at the octave or at the 5th or 4th below (imitation); it sings the soprano's three notes by step,
or its 3rd, the other way round (voice exchange); it steps the other way while the soprano steps, from an octave or a
10th below (the wedge); or it carries a figure the teachers of musical rhetoric named, falling or rising by step five
quarters or more (catabasis, anabasis; Kircher) or falling by semitones from ① to ⑤ in minor (the passus duriusculus;
Bernhard). Each is found where its notes are consonant with the soprano (every strong quarter, all the weak ones but
one), and the bridge writes the line through them, as for a schema. The figure is the argument the line makes: the
line says which figure, where and why, and its cost only how rare it is.

**A fourth source: Study 93's skeleton** (`skeleton-of` in `engine/bass.cljc`, over
`studies/93-tetrachord/engine/skeleton.cljc`). Another engine writes the whole line, note against note under the
soprano, a quarter a note: the two sets of rules Study 93 writes its skeleton with, used as they are, counterpoint
(canon-2, the rules of Studies 38–46) and partimento (partimento-1, Studies 51–59, the Rule of the Octave giving each
note its chord), the piece's edges off, inside the cadence step 1 chose. Under a phrase the lines are too many to write
them all, so the cheapest by the skeleton's own costs are kept a quarter at a time (a beam of 150); the six cheapest,
one per line of pitch classes, go to the bridge, which keeps those pitch classes on every quarter and chooses the
chords over them and their registers. Each line names the sets that allow it. On the 12 held-out chorales (70
phrases): counterpoint allows Bach's own bass in 23 phrases and partimento in 13; there are skeleton lines in 66
phrases, voices fit under some of them in 50, and the first of them is 11th by the bridge's cost (median): an
alternative to hear, seldom the cheapest (once in 70). 40.6 s a chorale in Node, against 36.8.

**A fifth source: the moulds of dissonance** (`engine/moulds.cljc`, `mould-lines` in `engine/bass.cljc`). Eight
prepared 7ths, as data: ii6/5, V6/5, IV6/5, V4/2, V7, ii7, ii4/2 and IV7, each the chord the bass and the bridge must
take on one quarter, its 7th's tone in the chord before (a triad) and its resolution a step below in the chord after.
Bach writes them 463 times in 406 of 1 832 calibration phrases, the 7th held in the same voice and falling
(`tools/moulds.mjs`): the ii6/5 218 times, 89 % of them at the cadence. Each mould is placed under the soprano before
the cadence's penultimate, the commonest first (six at most); the line it gives has no other 7th to prepare before the
cadence, and writes which voice holds the 7th (`:tie`): the soprano or the bass where they do, else an inner voice,
which step 4 then holds (`tie-inners` in `engine/voices.cljc`: the alto or the tenor, the one Bach's holds it more
often first, in each octave that fits). Where IJzerman's appendix II has the same 7th (the 6/5 on ④, the 2–3 in the
lower voice), the mould names it. On the 12 held-out chorales (70 phrases) the engine chooses a mould's line in 8;
the voices hold a prepared 7th in 27 of the 67 phrases they fill, against 26 without the moulds (Bach, in the same
phrases, 15 of 70: the engine already prepared the cadence's ii6/5). Their gain is the choice of the 7th, not the
count. 68 s a chorale in Node, against 45.

**Across the fermata.** Each phrase's bass goes on from the one before: the rule *bass/join* weighs the leap from the
last bass of the phrase before (the line the page shows for it, pinned or the cheapest) to this line's first, by how
much more or less often than chance Bach's bass goes on so (a phrase's end against the starts of the other phrases of
its chorale): the octave and the same note far more (16.5 % of his joins against 6.4 % by chance; 17.7 against 10.7),
a 6th or a 7th and wider far less (8.4 against 18.4; 2.0 against 5.7). The bridge also draws lines that start on that
note, its octave, or a 4th or 5th from it ("bridge, from the phrase before"). Pinning a line rewrites the phrases after
it. The other hole agreed for step 2, the final chord's inversion, is left closed: Bach ends a phrase on an inverted
chord in 40 of 2 131 (1.9 %).

**How the line is written.** Its notes are spelled in the key the bridge reads under each quarter, a note outside the
scale by where it goes: a semitone up as the note below raised (fi to sol), a semitone down as the note above lowered
(te to la). On Bach's own basses, with his keys, that is right for 99.9 % of 17 941 notes (99.8 % in minor; the key
alone, 99.5 %, wrote leading tones as flats). Under each note its figures, as a continuo player reads them, and Bach's
under his, read from his four voices (· where they spell no chord: a passing note, a suspension).

**Traits describe, they do not judge.** Every line carries its traits (notes outside the key, applied dominants,
leaps and octave leaps, moves against the soprano and with it in 3rds, 6ths or 10ths, range, pitch classes), and
Bach's are read beside them from his four voices. A trait weighs nothing: the cost stays what it was, a warning of how
rare a line is under Bach's counts, not a measure of how good it is.

## Step 4: the inner voices (`engine/voices.cljc`)

Between the soprano and the line step 2 chose, the alto and the tenor as Study 76's bach-4 writes them
(`studies/76-continuo/kairotic/rules.mjs`, `fromOuter`). Its rules are hard (no parallel 5ths or octaves, the 7th down
by step, the leading tone not doubled…) and its costs are Bach's, counted from his inner voices (how they take the
tones of each chord, move and lie apart). **The line's figures are obeyed**: every chord is the one step 2 wrote, and
step 4 never changes it (the order of the ladder: a later step does not alter an earlier one).

So step 2 asks first. Its hard rule *bass/inner-voices* refuses a line under which no alto and tenor obey its figures,
with where they stop (the quarter and the rule of bach-4 that refuses most there), unless no line of the phrase lets
them: then the line stays and step 4 says where the voices stop. The bridge draws ten lines from the last bass of the
phrase before (four before), since many of them are refused.

A candidate of step 4 is one realization. How many there are under the line is counted exactly; twelve are drawn
(bach-4's engine near its cheapest, then freer, and some evenly among all) and ranked by named rules that group
bach-4's costs: *voices/spacing*, *voices/roles* (which tone of the chord each voice takes), *voices/doubling*,
*voices/lines* (how they move), *voices/against-outer*, *voices/dissonance*, and *voices/other* for the rest. On the
page each weight can be dragged and each rule switched off; hover a realization to see and hear it in the score, click
it to pin it.

On 24 held-out chorales (142 phrases, the cheapest of everything, no draw; `tools/voices.mjs`): alto and tenor are
written in 138; in 4 no line of the phrase lets them. Step 2 refuses 24.6 lines a phrase for it (17.1 left), and
chooses another line than without the rule in 49 of the 142 phrases, with nearly the same traits (leaps 2.97 a phrase
against 3.15, contrary motion 2.89 against 3.01, range 9.7 semitones). Under a
line there are a median of 2 560 realizations. The inner voices hold, step, move by a 3rd and leap 27.8 / 43.6 / 18.1 /
10.5 % of the time (Bach 29.6 / 39.0 / 20.1 / 11.3); soprano–alto 4.9 semitones apart (Bach 5.5), alto–tenor 5.0
(5.5), tenor–bass 10.4 (8.5). Bach's own figured bass, read the same way, lets bach-4's voices obey it in 50 of 70
held-out phrases: its hard rules refuse Bach too in one phrase in three (below the bass, the 7th down by step), and
with the figures a wish in 69.

**Traits, not faults.** bach-4's hard rules refuse Bach's own alto and tenor in 43 % of his 2 272 phrases (his eighths
as licence; first rule refusing: the leading tone doubled 125, the tenor above the alto 118, alto and tenor more than an
octave apart 94). Step 4's style, *bach-4-traits* (in `voices.cljc`; the rules package does not change), lets the
voices cross, lie more than an octave apart and double the leading tone, each time paying −log of how often Bach's
voices do it a quarter at a time (`tools/voices.mjs --traits`: the tenor above the alto 1.34 % of his quarters, alto
and tenor apart 1.08 %, the leading tone doubled 4.05 %). They are the rules *voices/crossing*, *voices/apart* and
*voices/leading-tone*. bach-4-traits accepts Bach's voices in 69.9 % of his phrases (bach-4 57.3 %); what still refuses
him is read on quarters: a dissonance on a weak quarter not passing by step 76, a voice under the bass 66, a held note
not falling into its dissonance 51. On the same 24 held-out chorales, step 2 still refuses 24.3 lines a phrase (24.6
before) and 4 phrases still have no line with voices: under the engine's lines what refuses the voices is the chord the
figures ask against the soprano, not these traits. Under a line there are now a median of 4 180 realizations (2 560).

**A 7th chord with a tone left out.** Under a 6/5 whose soprano sits on the bass's octave, four voices cannot play the
whole chord, and bach-4 asks the whole of it. Bach leaves a tone out of an inverted 7th chord seldom: the 6/5 without
its 5th in 0.138 % of his quarters, the 4/2 without its 5th 0.186 %, the 6/4/3 without its 3rd 0.117 % (complete: 6.448,
3.362, 2.480 %; 14 516 calibration quarters). In step 4's style that is a trait too (*voices/incomplete*: the tone left
out, the bass's doubled, paying −log of those rates). On 12 held-out chorales (70 phrases) step 2 refuses 23.4 lines a
phrase for want of voices (25.7 before), 17.6 left (15.2); the 3 phrases with no line that takes voices stay. Where
the voices stop under a line (6 held-out chorales, 1 138 lines), freeing that one quarter's figure lets them through in
53 % (6/5 256, 7 176, 6/4 83), freeing it and the one before in 7 % more; only 5 % stop with every figure free. Most of
what is left is getting to the chord, a 7th prepared from the chord before, not the chord alone.

**A 7th no voice can prepare.** Bach prepares a dissonance and resolves it down a step 1 107 times in 1 833 calibration
phrases (45 % of them). A 7th outside the dominant's family and the diminished 7th's whose tone is in no voice of the
chord before cannot be prepared: under such a line the voices fail 9 times in 10 (679 of 745 lines, 12 held-out
chorales). Step 2 says so by name (*bass/seventh-prepared*, with the quarter): of the 23.4 lines a phrase refused for
want of voices, 8.3 are this. It refuses only lines under which the voices do not fit, so it loses none (66 lines with
such a 7th still take voices, the 7th left free or passing). It names a reason; it makes no new line.

## Degrees in movable do (`engine/tonal.cljc`)

Everything a cadence says is said in movable do, the minor read from do (do re me fa sol le te, with la and ti
raised): the V is sol-ti-re in both modes, and a rule is written once for every key. Under the syllables is the line of
fifths, as `kairotic.spell` keeps it: a key's tonic is its place there (C 0, G 1, F −1), a syllable a place over the
tonic (do 0, sol 1, fa −1, ti 5, fi 6, te −2, me −3, le −4), and a key is named with a capital when major and small when minor (`Gb`, `c#m`), as the app reads them. How
far two keys are is how far their signatures are, one more between modes. A sounding note is read as the syllable of
its pitch class from ra to fi, the window the chorales spell in.

## The engine is Clojure, compiled

`engine/*.cljc` is compiled to `kairotic/*.mjs` by [Squint](https://github.com/squint-cljs/squint), pinned to 0.16.220;
the compiled files are kept, so the study opens from a static server, and CI checks they are what the sources compile
to. The compiled code loads Squint's runtime (EPL-1.0) from npm in Node and from jsDelivr in a page
(`kairotic/squint-core.mjs`). In a hot loop compare numbers with `==`: `=` is Clojure's deep equality (5–6× slower in
the speed test of #731; the same code in Scittle ran about 50× slower than compiled).

The tools that count and measure (`tools/*.cljc`: the tables, the catalogue, coverage, the measures of each step) are
Clojure too, compiled the same way to the `tools/*.mjs` beside them, which run in Node as before and print the same
numbers. Two stay in JavaScript: `tools/compile.mjs`, which runs the compiler, and `studies/_shared/compile.mjs`, the
build itself.

```sh
npm install --no-save squint-cljs@0.16.220
node studies/89-elaboration/tools/compile.mjs            # after changing engine/*.cljc or tools/*.cljc
node studies/89-elaboration/tools/compile.mjs --check    # what CI runs
node studies/89-elaboration/tests/kernel.mjs             # the engine's tests, in Node
```

## The page

**Top down, a level a scroll.** What holds for the whole chorale stays in sight at the top (the chorale, ▶, Draw,
Cheapest, Unpin all, your choices). Then, as the page scrolls, it goes down the ladder: **1** the plan of the chorale,
with the whole chorale under it; **2** the cadences, a chip a phrase and the alternatives of the one selected; **3** one
phrase, its whole bass (step 2) and its inner voices (step 4); and at the bottom, folded, the why (rule by rule, your
marks and notes, the code). Each level's style, its rules and weights, is folded under it; none is taken away. The
figures are always in sight: under the whole chorale's bass (each line's as a continuo player writes them, or the
cadence's chords before step 2 has written the line), and under the phrase. Once the page has been quiet a moment, the
next phrase's bass and inner voices are written ahead, so going on to it is at once (0.2 s, 3 s before); step 1 is
redone in 0.6 s instead of 1.6, the same choices (the core keeps what a rule that reads only a cadence and its place
said of it, `core/ask`).

**One phrase.** One phrase at a time (◀ ▶, or a chip): its soprano over the three bass notes
of Bach's cadence and of the engine's, each figured as a continuo player reads it (`ii6/5 – V7 – I`, `I6 – IV – V`,
from `cadences/figured-bass`), with its key, type and formula, and where Bach's stands in the ranking (or which hard
rule refused it, or that no candidate sounds it). Under them, rule by rule, what each costs the two, with its why: a
rule that costs Bach's more pulls towards the engine's, one that costs the engine's more pulls towards Bach's, the
largest pulls first. Hover an alternative to put it in the engine's place; click a rule to see its code; play either
over the soprano.

**What is habitual.** The catalogue of Bach's cadences (`tools/catalogue.mjs`, `engine/reading.cljc`,
`data/catalogue.json`: from the corpus, CC BY-NC-SA, it stays here) reads each phrase's cadence from his four voices,
on the beat and its eighth: the three chords figured, what the V carries, and the formula (2032 of 2271 phrases; the
239 with none are listed by shape, commonest first, to be named). The view shows his cadence as read there, and beside
each cadence how often Bach closes with its formula under the same last two soprano notes. The counts say what is
habitual; whether a cadence serves is heard.

**The whole bass.** Under the figures, *Step 2 · the whole bass*: the bridge writes the phrase's bass under its
cadence (a second or two the first time; the lines are kept for that cadence), and the engine's voice and Bach's show
the whole line. The lines are listed cheapest first, as note names and figures, with what weighs most in each; the
quarter before the cadence and the notes of its family are named. Hover a line to see and hear it in the engine's
place, click it to pin it (again to unpin). Below, the step's rules: drag a weight and the lines are re-ranked while it
moves, untick one to switch it off. *Write every phrase's bass* writes the rest, phrase by phrase, into the whole
chorale's score. *One a source* lists the cheapest line of each source (the bridge, each schema, each figure; hover the
source for why), untick it for the 12 cheapest; each line's traits are beside Bach's.

**Marks, and a voice for the figures.** Under the figures, mark the engine's cadence as you hear it: ✓ serves (it is
pinned in its phrase) or ✗ doesn't serve, with why. The marks are kept in the browser and listed (× takes one away), and
the engine reads them as a hard rule, `cadence/heard`: a cadence that sounds like one marked ✗ (the same mode, type,
bass and last two soprano notes, its `sound-key`) is no longer proposed there, and its reason is its why. A mark holds
in its phrase only; with ⇧ it holds wherever the cadence sounds alike (✗: every phrase of every chorale; ✓: pinned in
every phrase of this chorale where it is among the options), and it says how many phrases it touches.
Cadences that sound alike with the soprano and the bass alone, an inner voice apart (ii6/5 or IV over fa, a V with or
without its 4–3), say so in the list. *A voice that sounds the figures* (off by default) adds one ghost note per chord
below the soprano: the note its figures ask for that the soprano and the bass do not sound, first what sets it apart
from the plainest chord over that bass (the 6 of ii6/5), and the V's 4–3 or 6/4–5/3. It is not a voice of the chorale,
nor step 4; a mark made while it sounds holds only for the same figures.

**The whole chorale**, below: the chorale's soprano in a continuum, each phrase's cadence under it as a ghost (pinned ones solid), a chip a phrase
with where Bach's own cadence is in the ranking. A phrase's alternatives are listed by key: a tab per key it may close in, with its cheapest cost and how many cadences it has (Bach's key marked); picking a tab only shows that key's cadences, ranked among all. Hover an alternative: it is drawn in place and the rules that judged
it are lit in the code panel. Click it: pinned. Hold ⌥: the next three, under it. Drag a weight, untick a rule: the
ranking is redone while you drag. Click a rule's name: the phrases it spoke on are marked, and its code. Notes are kept
with the cadence and the rules that put it first, and copied as EDN.

**Your choices, kept in order.** Every choice on the page (a cadence, a cell of the plan, a line of the bass, the
inner voices fixed or given back; a weight released, a rule switched; Draw, Cheapest, Unpin all) is kept in this browser
in the order it was made, as a change of the history as the app classes them (Study 92: `:i`, `:type`, `:event`). A
choice that fixes a place also carries its decision in the trace's form every engine shares
([Engines that propose](../../docs/engines.md): `:step :place :chosen :by :remain :alternatives`, each alternative with
its cost and its claims): what was chosen, by whom, among what, and why each cost what it did. **Export my choices**
downloads them for the chorale shown, with what is fixed now and every phrase as it sounds; **Clear** forgets them.

## Tools and what they found (22 December 2026)

| tool | what |
|---|---|
| `tools/count.mjs` | counts the soft rules' tables over the calibration chorales (number not a multiple of 5) |
| `tools/coverage.mjs [calibration\|held-out]` | how many of Bach's cadences the catalogue can say, and why not the rest |
| `tools/measure.mjs [held-out] [--rules]` | where Bach's cadence is in the engine's ranking, each chorale run as the engine runs it |

- **Coverage**: 89.9 % of the 1832 calibration phrases, 91.3 % of the 439 held-out ones. The rest: no formula of the
  catalogue sounds Bach's notes (5.7 % held out; the commonest: a V held three quarters, a tonic chord held over
  moving bass), the soprano's penultimate note a dissonance on the beat (1.6 %), a last phrase off the tonic.
- **Ranking, held out** (73 chorales, 439 phrases, the cheapest run, no draws): Bach's cadence first in 17.3 %, among
  the first three in 30.1 %, mean rank 31 of 258 left; uniform among those left would put it first in 0.7 %. The
  first candidate's close alone (its last two bass notes) is his in 52.4 %; its key is the one the corpus reads in
  60.4 %.
- **What each change did** (held out, first / first three, the key the corpus's): on 21 December 13.0 % / 30.3 % /
  51.5 %; the tables counted in the corpus's key and the soprano's notes as a sign of the key 13.9 % / 26.4 % / 62.4 %
  (his notes in his key, first three: 20.5 % → 23.0 %); the 7ths 15.0 % / 28.5 % (unprepared 7ths or 9ths over the
  bass 104 → 39; Bach's own 13); movable do, with a VII in minor, 15.3 % / 28.9 %; the key by its distance from the
  chorale's, chosen on the calibration chorales (17.0 % → 18.1 % first there), 17.3 % / 30.1 % / 60.4 %.
- **The formulas, with the chord before the V**: the cadence now says that chord too, a finer choice (1104 candidates
  left a phrase, not 258). Bach's whole cadence, that chord included, first in 14.4 % held out (18.0 % in calibration);
  whatever that chord, his bass and figure first in 16.6 % (17.3 % before), among the first three 24.6 % (30.1 %): the
  first three now often differ only by that chord. His ii6/5–V–I is the commonest first choice. A run of a chorale takes
  about twice as long (0.3 s in Node, 0.6 s in the page, while a weight is dragged).

Not yet: hearing a cadence with its inner voices (`bach-4` over a bass that only the next step writes), and the
listening deck of #731, fixed before it is heard.
