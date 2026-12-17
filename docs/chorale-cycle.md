# What the chorale cycle found

*[Leer en castellano](chorale-cycle.es.md)* · Discussion [#353](https://github.com/bonuoq/kairotic/discussions/353),
4–17 December 2026.

For a fortnight three threads worked on one question: given a chorale tune, can the engine write the other three voices
so that a musician cannot tell them from Bach's? Two threads built and counted (the *structural* thread: the bass and the
eighths; the *chorale-rules* thread: the inner voices, the counts and the listening decks). A third only read and
reviewed. The maintainer listened, blind, and said what he heard.

The cycle was closed on 17 December by the maintainer's decision: the engine it leaves is a reference, not to be tuned
further, and a second engine, built from another angle, starts after 0.3.0. This page is what that second engine, and
anyone else, should know before starting. Every figure names the tool that read it; the tools are listed in
[Study 63](../studies/63-bridges/README.md), [Study 71](../studies/71-blind/README.md) and
[Study 76](../studies/76-continuo/README.md).

## The maintainer's two criteria

They stand above everything on this page.

**The order of priorities.** Harmonizing a chorale under a given soprano, in four parts, follows this strict order:
1. the cadences and structural landmarks;
2. a strong bass line;
3. the harmonic progression;
4. the inner voices (alto and tenor);
5. the check of voice leading and doublings.

A later step never alters what an earlier one decided, and every change says which step it belongs to.

**What the music must have.** Each voice should be a line with musical sense of its own, as far as possible; otherwise
the lines sound "obedient to constraining rules" and only the vertical is right. And the tonal weight of a chord goes
with its place in the bar and with the tunes of the soprano and the bass.

## The engine of this cycle

`main` after #653 (commit `1c272691`): the bridge of Study 63 writes the bass and its figures under the soprano (an
exact lattice over key, bass note and chord), `bach-4` of `@kairotic/rules` writes the alto and tenor over them, and
`diminish` adds the eighths. What is on and what is off, with the deck behind each, is in Study 63's README; the mend of
the metre's phase (#652) came after that README and is part of the reference.

- **On:** the bass's heights and moves, its tilt over the phrase, how a 7th comes, the bridge's refusals taken from the
  catalogue, `seconds` reading the wished chord, the eighths' weights.
- **Off, their code kept:** the shaped draw, the cadence table of three quarters, the suspensions in the eighths, the
  passing quarter on a weak beat.

Its interface is `realize(phrase, { r, weights })` → the four voices, the figures, the keys. Anything behind that
interface enters the decks and the tools unchanged.

## How it was heard

All decks are blind, fixed before they are heard, on phrases held out from every count (each fifth chorale).

| deck | what it set against what | answers |
|---|---|---|
| whole decks, 4–14 Dec | the engine against Bach, four voices | never taken for Bach (0 of 60 named); "both" about half the time; every decided pair right |
| Bach against Bach | two of his settings | "both" 19 of 20, then 10 of 10 |
| `deck-solo` | one voice alone, ours against his | found 10, ours taken for his 9, of 24 |
| `deck-versus` | the engine of 4 Dec against `main` | `main` 16, before 8, no difference 6 |
| `deck-weights` | `main` against itself with one weight off | `main` 13, off 4, no difference 7 |
| `deck-versus-bass` | the bass alone, before and after the tilt | a tie by arm; the bass that falls through the phrase chosen 14 of 15 |
| `deck-shape` | `main` with and without the shaped draw | without it 15, with it 6 |
| `deck-sc` | the suspensions on and off; the cadence table on and off | 0 / 4 / 4 against the suspensions; 3 / 3 / 2 |
| `deck-passing` | the passing quarter on and off | without it 5, with it 1 |
| `deck-quarters` | the engine against Bach, quarters only | drawn, not yet heard |

## What was measured in Bach

Ours beside his, on the same phrases and by the same reader unless said.

**The bass (step 2).**
- Its heights by seven bands and its moves (step, 3rd, wider): matched exactly (`under.mjs`, learn mode).
- His bass comes down to the cadence: by thirds of the phrase, +1.0 / +0.8 / −2.3 semitones from the phrase's mean; the
  slope −3.4. Ours was level (`bass-contour.mjs`).
- Into an authentic close he goes down a 5th 67 % of the time. His last note is the phrase's lowest 51 %, its highest
  8 % (2 % in V–I closes).
- After a step he goes on by step the same way 33.5–38 % of the time; ours 20–23 %.
- He leaps an octave on 1.9 % of strong beats and 4.8 % of weak ones; ours never.
- Held from a weak beat into a strong one on 8.3 % of strong beats. Over it: a dissonance 39 %, a changed chord 34 %,
  the phrase's opening 19 %, the same chord 8 % (`bass-across-bar.mjs`).

**The cadence (step 1).**
- His last three bass degrees: 4–5–1 11.2 %, 5–5–1 10.9 % over all phrases (`cadence3-table.mjs`). At the final
  cadences heard, his V of two quarters is 23 % and ours 7; ours comes by 4–5–1 36 % against his 13
  (`cadence-approach.mjs`).
- His V of two quarters is mostly a 4–3 on its first quarter.
- In 27.7 % of his authentic final cadences no leading tone is on the V's beat: an inner voice has the tonic or the 4th
  there and the leading tone comes on the eighth. Ours 4.7 %.
- His cadential 7th is a passing 8–7 on the eighth in 53 % of closes, on the beat in 23 %.

**The suspension** (`suspensions-where.mjs`, all 2271 phrases): 12.7 a 100 quarters in the upper voices. A 4th over the
bass 43 %, a 9th 28 %, a 7th 30 %. The bass moves onto the beat under it 97 % of the time. The alto has it 60 %, the
tenor 28 %. Resolved on the eighth 64 %, on the next quarter 36 %. Half of them are in the last three quarters.

**Dissonance on the beat.**
- Accented dissonances resolved on the eighth: his 8.1 a 100 quarters, ours 1.7; accented passing notes and held
  suspensions, in every voice (`accented.mjs`).
- A 7th or 2nd over the bass: on strong beats 9.1 (ours 6.9), on weak beats 17.6 (ours 8.6). The passing quarter on the
  weak beat 5.7 against 0.9 (`weak-dissonance.mjs`).
- A dissonance reached by step and left upward: ours 1.9–3.1 a 100 quarters, his 0.3. In most of ours the dissonant note
  is the given soprano, left out of the chord under it (`versus-beats.mjs`).

**The harmony against the bar** (`metric-gravity.mjs`): root-position I or V on 31 % of his strong beats and 28 % of his
weak ones; ours 21–23 and 35–38.

**The 7ths** (`sevenths-sounded.mjs`, read with `chordOf` on both sides): his 1.05 a phrase, ours 0.85. Short where he
has most: held in an inner voice, and weak passing.

**The eighths** (`diminutions.mjs`, `chromatic.mjs`).
- Passing, neighbour, chord and anticipation eighths are at his rates.
- The bass's eighths rub against another voice 78–80 % of the time against his 66.
- Chromatic eighths are as frequent as his; ours stand in a cross relation 60 % against his 43.

**The lines** (`line-shapes.mjs`, `lines-excess.mjs`): the inner voices are near his by every measure of a phrase; the
alto turns back after a step more than he does.

## What was mended and heard to help

- The bass's heights and moves matched together (#601, #604), the 7ths' weights (#606), the eighths' weights: `main`
  preferred to itself without them 13 to 4.
- The engine as a whole against that of 4 December: 16 to 8.
- The bridge's refusals from the catalogue (#609, #612): failed draws 14 → 3 of 300; every phrase realizes within two
  draws.
- `seconds` reading the wished chord (#619): the 7ths a phrase 0.73 → 0.97. Part of the engine; not heard alone.
- The tilt (#623): the direction of the close at his rate. Heard as a tie by arm, its direction as right.
- The metre's phase (#652): 133 phrases were read with the bar shifted. Not yet heard.

## What was matched to his rates and lost

- **The shaped draw** (#634): sixteen draws of the bass, one kept by a cost on the whole line. Its rates were his; it
  reached them by leaping (leaps of a 5th or more 18 → 30) and dragged the key path. The engine without it preferred
  15 to 6.
- **The suspensions in the eighths** (#639): his rate by voice and beat. Chosen 0 of 4.
- **The passing quarter on a weak beat** (#648): 2.2 → 5.7 a 100 weak beats, his rate. The engine without it preferred
  5 to 1.
- **The cadence table of three quarters:** the cadence's bits at his (0.96 against 0.92). Heard 3 / 3 / 2, and the V of
  two quarters did not come.

## What this architecture cannot say

These are the requirements for the next engine.

1. **A dissonance on the beat that the harmony asks for.** The 4–3 needs the bridge to ask a V whose first quarter is
   dissonant, the voices to hold the tonic in one of them, and the eighths to resolve it. No stage sees all three. In
   elaboration it is one figure, written where the V is.
2. **A figure with its context.** Every figure of `diminish` adds its note off the beat, and a quarter is dissonant only
   when the figure asks it. A figure added at his rate, without its place in the bar and what stands under it, was heard
   as worse each time.
3. **A property of the whole line:** its peak, its fall to the close, going on the same way. The bass is chosen note by
   note from the one before; the workaround (many draws and a choice) lost.
4. **The approach to the cadence as one decision.** It is priced quarter by quarter by tables that charge a held V
   twice.
5. **Voices that know each other.** The eighths are written one voice after another, so the bass rubs and two voices
   enter a dissonance together more than his. The bridge asks for 7ths the voices cannot hold.
6. **The bar in more than two grades,** and its phase read from the music.

## The method, learnt the hard way

- **One reader on both sides, named.** Most corrections of this cycle were two tools reading the same thing differently
  (the keys, the 7ths, the cadence's key).
- **His rates over all his phrases, with their spread.** Twice a subset of 150 phrases gave a figure the whole did not.
- **The seed.** A small seed's first value was near 0 and pinned the first quarter of every phrase (#624).
- **The phase is data.** 11 % of the phrases were read with the bar shifted, under every count and deck (#652).
- **A marginal rate is not a rule of his.** A figure is specified by its context before it is matched.
- **Off by default until a deck prefers it.** What does not improve is dropped, and said.
- **A change is judged with all four voices sounding.** The bass alone said what a bass should do, not what the change
  costs elsewhere.
- **The screen is an alarm, not a judge.** The automatic discriminator does not predict the ear's answers (AUC 0.61).
- **One weight against itself cannot show a fault both sides share.**
- **The binding rule is counted where the phrase dies** (`failures.mjs`), not from one state.
- **Bach's side is the control of every mark and every deck.**
- **Tests are run, not imported.** And a merge that changes the engine is posted where the work is discussed.

## Leads left open

- The 4–3, and the accented dissonance in general, as figures of the next engine.
- The bass held across the bar with the same chord, as a predicate of the catalogue.
- The bass's leaps matched by size, the octave with its place on the weak beat.
- The V as the phrase's peak; the bridge closing in the relative key more often than he does.
- The cross relation in the chromatic eighth, weighed against rather than refused.
- The soprano's quarters left dissonant by the chord under them (step 3).
- The 115 phrases that still end on a weak quarter: by score and by ear.
- The map of metric weights and accents from the tune and the bass, measured in Bach.
- Marks made blind on Bach's side, to tell a fault from the ear's suspicion.
- `deck-quarters`, to say how much of what is heard is the eighths.
