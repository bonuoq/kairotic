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
rules on it (#731 has the table).

## Step 1: the cadences (`engine/cadences.cljc`)

At each fermata the whole cadence is one decision: the key (the chorale's or one of its five neighbours), the type
(authentic, by step, plagal, half, Phrygian, deceptive), the bass's last three quarters, what the V carries (plain, a
7th, a 4–3, a 6/4) and, where the soprano strikes its last note again, on which quarter the last chord arrives. Hard
rules: the soprano's last two notes in their chords; no 5ths or 8ves into the close; the last phrase on the tonic
(not in a church mode). Soft rules, counted in Bach (`engine/cadence_tables.cljc`): the key by the phrase's place, the
type under the soprano's last two notes, the bass's approach, the V's figure, the beat, the key after the previous
close, the soprano's leading tone, the held last chord; and the soprano's note before the cadence off the chord.

## The engine is Clojure, compiled

`engine/*.cljc` is compiled to `kairotic/*.mjs` by [Squint](https://github.com/squint-cljs/squint), pinned to 0.16.220;
the compiled files are kept, so the study opens from a static server, and CI checks they are what the sources compile
to. The compiled code loads Squint's runtime (EPL-1.0) from npm in Node and from jsDelivr in a page
(`kairotic/squint-core.mjs`). In a hot loop compare numbers with `==`: `=` is Clojure's deep equality (5–6× slower in
the speed test of #731; the same code in Scittle ran about 50× slower than compiled).

```sh
npm install --no-save squint-cljs@0.16.220
node studies/89-elaboration/tools/compile.mjs            # after changing engine/*.cljc
node studies/89-elaboration/tools/compile.mjs --check    # what CI runs
node studies/89-elaboration/tests/kernel.mjs             # the engine's tests, in Node
```

## The page

The chorale's soprano in a continuum, each phrase's cadence under it as a ghost (pinned ones solid), a chip a phrase
with where Bach's own cadence is in the ranking. Hover an alternative: it is drawn in place and the rules that judged
it are lit in the code panel. Click it: pinned. Hold ⌥: the next three, under it. Drag a weight, untick a rule: the
ranking is redone while you drag. Click a rule's name: the phrases it spoke on are marked, and its code. Notes are kept
with the cadence and the rules that put it first, and copied as EDN.

## Tools and what they found (21 December 2026)

| tool | what |
|---|---|
| `tools/count.mjs` | counts the soft rules' tables over the calibration chorales (number not a multiple of 5) |
| `tools/coverage.mjs [calibration\|held-out]` | how many of Bach's cadences the catalogue can say, and why not the rest |
| `tools/measure.mjs [held-out] [--rules]` | where Bach's cadence is in the engine's ranking, each chorale run as the engine runs it |

- **Coverage**: 90.2 % of the 1832 calibration phrases, 91.3 % of the 439 held-out ones. The rest: no formula of the
  catalogue sounds Bach's notes (5.7 % held out; the commonest: a V held three quarters, a tonic chord held over
  moving bass), the soprano's penultimate note a dissonance on the beat (2.3 %), a last phrase off the tonic.
- **Ranking, held out** (73 chorales, 439 phrases, the cheapest run, no draws): Bach's cadence first in 13.0 %, among
  the first three in 30.3 %, mean rank 31 of 283 left; uniform among those left would put it first in 0.7 %. The
  first candidate's close alone (its last two bass notes) is his in 44.2 %.
- **Each counted rule off** (first / first three): the approach of the bass costs most when off (3.4 % / 17.8 %); the
  figure of the V helps the first three but not the first (14.6 % / 23.7 % off).

Not yet: hearing a cadence with its inner voices (`bach-4` over a bass that only the next step writes), and the
listening deck of #731, fixed before it is heard.
