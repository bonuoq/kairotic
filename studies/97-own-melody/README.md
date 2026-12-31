<!-- SPDX-License-Identifier: CC-BY-SA-4.0 -->
# Study 97 · Own melody

*[Leer en castellano](README.es.md)*

**A chorale's phrase in whole notes, and its own melody, quicker, among the other voices**: a first step towards chorale
preludes (discussions [#342](https://github.com/bonuoq/kairotic/discussions/342) and
[#353](https://github.com/bonuoq/kairotic/discussions/353)). A system of [Study 91](../91-topoi/)'s contract, over the
chords and voices of [Studies 95](../95-modulation/) and [96](../96-under-a-melody/).

The page is a map. The phrase, in whole notes, runs from left to right; down the side are the seven steps its own melody
can start from. A dashed cell is a place where it fits. Click one and it is placed: the harmony is made again round it,
then the alto, tenor and bass. **★** is where, in each form, it resembles the work most, and says why.

## The seven questions ([Engines that propose](../../docs/engines.md))

1. **Given**: a phrase of a chorale (one of those kept out of the counts, or one of Study 94's melodies).
2. **Ladder**: the close; the line; a chord a half note, or a quarter where the line runs; the bass; the voices; the motive. *What goes first* turns the line and the chords over:
   the line first, and the harmony follows it, or the harmony first, and only the lines that fit it as it is.
3. **Moulds**: the melody four, eight or sixteen times quicker, as it is or upside down, over the cantus or under it:
   twelve forms. Models: Bach's BWV 668, and the canons by augmentation and inversion of BWV 769. Sixteen times is ours.
4. **Elaboration**: the line itself, and the motive in the voices that have none.
5. **Rules**: where a chord may begin the line has a note of it, or a suspension that falls a step; elsewhere a dissonance
   comes and goes by step; the 7th of a dominant falls; no 5ths or octaves in a row with the cantus; no leap of a tritone
   or a 7th; it stays on its side of the cantus. The bass has its own (below). What you place against a rule stays, with ⚠ and its reason.
6. **Moment**: none.
7. **How we know it goes well**: the counts below, and by ear.

## The harmony

Which chord follows which is counted in Bach's chorales (`steps.edn`: every chorale but one in five, a chord a quarter).
Every way of chords that goes with the cantus, the line and what you fixed is counted exactly; the tests write 19,913 of
them out one by one, and the counts and their shares agree.

A way is **drawn**, each as often as Bach takes its steps, or is **the likeliest**. The letter each note of the line has
is fixed; whether it is F or F♯ is the chord's to say. That is how the same line turns the harmony under a held note.

## The harmony goes by the figuration's beat

A note held for a whole note is not one chord in a chorale prelude. In nine of Bach's with the melody in long notes
(BWV 651, 657, 661, 669, 670, 671, 684, 686 and 688) the harmony keeps to about a chord a beat, however long the note is:

| the note lasts, in beats | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| chords that begin under it | 1.05 | 1.74 | 2.60 | 3.23 |

These were read by a program of ours, not by a person: set on half of the Orgelbüchlein against the analyses its organists
wrote, it finds as many chords as they do on the other half (0.92 a beat, and 0.93), with the same root 8 times in 10; on
notes of three beats or more it finds more than they do. Take the table as an upper figure.

So the beat is the line's: a half note where it goes in quarters, a quarter where it goes in eighths or sixteenths. The page
**recommends a number of chords** from the table and from what is placed, and you can change it and go back to it. Where the
line runs, a chord may last a quarter; elsewhere, a half note, as before. Off the beat a chord may change too, but weighs a tenth.

On 101 phrases kept out (100 for four times, 89 for sixteen), with one draw each (`node tools/rhythm.mjs 1/36` to `8/36`):

| | chords a whole note | asked for | voices found | with no fault |
|---|---|---|---|---|
| four times quicker, one statement | 1.48 | 1.48 | 98 % | 92 % |
| … as many as go in | 1.48 | 1.48 | 98 % | 86 % |
| eight times, one statement | 1.48 | 1.48 | 100 % | 93 % |
| … as many as go in | 1.78 | 1.58 | 100 % | 79 % |
| sixteen times, one statement | 1.59 | 1.59 | 100 % | 99 % |
| … as many as go in | 2.34 | 2.71 | 93 % | 75 % |

What is not right yet:

- in **a phrase filled with quick statements**, one in four or five has voices with a fault, which the page says with ⚠; most
  often it is a place where the chords the line asks for leave the tenor no other way;
- eight times quicker, 3 chords in 10 change off the beat, against 1 or 2 in 10 in those preludes: the line's own notes ask
  for them;
- sixteen times quicker, a phrase filled does not get to all the chords it asks for, and goes back to the chord it has just
  left 22 % of the times.

## The bass

Under the chords, which it never changes, each chord takes one of its notes in the bass: root, 3rd, 5th or, in a dominant
7th, the 7th. How often each has each, and how much more often than by chance the bass goes on by a step, a 3rd or a leap,
is counted (`bass.edn`) in two places to choose from: **39 preludes of Bach's Orgelbüchlein** with the melody on top, or his
**chorales**. The rules: the 7th in the bass falls a step; a leading tone in it rises, or falls to the 5th of its
tonic, or to the 7th of the next chord if that is a dominant 7th a 5th below; a 6/4 is come to and left by step; under a dominant 7th it doubles the cantus only at the root; no 5ths or octaves in a row with the cantus; the last chord has its root. Every bass that
keeps them is counted, and one is drawn. Click a chord: below the chords it could be are the basses it could have, each with
its share. The one you click stays, with its chord.

Before, no dominant 7th was ever in its 2nd or 3rd inversion. Now, over 436 phrases kept out, one draw each, without a line
(the chord before the last is left out, as a phrase here is short and closes more often than a prelude):

| dominant 7ths, in % | root | 3rd | 5th | 7th |
|---|---|---|---|---|
| as in the preludes (201) | 37 | 32 | 20 | 11 |
| *Bach's preludes (251)* | *25* | *32* | *21* | *22* |
| as in the chorales (201) | 40 | 44 | 3 | 13 |
| *Bach's chorales (560)* | *15* | *46* | *3* | *37* |

**The 7th is still in the bass about half as often as in Bach.** The counts are not why: on Bach's own chords, without
the rules, they give his figures (28 of 140 dominants in the preludes' major, where he has 31). The chords are drawn first,
without hearing the bass, and in 4 of 10 dominants the 7th has no step to fall to, or another rule refuses it.

**Only basses the voices can go with are drawn.** From each chord to the next, a bass is left out when no alto and tenor can go
with it, or none without a fault, next to the cantus and the line. Before, one was drawn without knowing, and a phrase filled
eight times quicker had voices in 73 % of 52 phrases; now, the same phrases, in all of them (sixteen times: 47 phrases, from 64
to 94 %). Nearly every failure was a dominant 7th whose notes had nowhere to go over that bass. When every bass has a fault
somewhere, the page says so.

Two **linked dominants** also have the way out Bach gives them: before a 7th chord a 5th below, the leading tone falls a semitone
to its 7th (in the chorales counted, 4 of 6 times in the alto and tenor, and 11 of 13 in the bass).

## Does the line turn the harmony?

With a melody in whole notes and many chords, Study 96 tends to go round in V–I–V–I. The question was whether a quicker
line would change that. How often the harmony goes back to the chord it has just left, on 434 phrases of the chorales
kept out, with the same number of chords in every row and the line four or eight times quicker (`node tools/measure.mjs`,
12 minutes, or in parts: `1.5 1/4`; eight draws a phrase):

| | the likeliest way | drawn |
|---|---|---|
| no line | 24.9 % | 15.2 % |
| one statement | 20.0 % | 13.4 % |
| as many as go in | 15.3 % | 13.3 % |
| *Bach, the same phrases, in quarters* | *17.1 %* | |

About 1.5 chords a whole note. So:

- **the line does turn it**, and the more of it there is, the less the harmony goes back;
- a good part of the going round came from always taking the likeliest step. A way that is drawn goes back about as
  often as Bach with no line at all. With the line all through it goes back less than he does. This does not hold for a
  phrase filled sixteen times quicker (above);
- Bach's figure is from chorales in quarters, not from his preludes.

## That it fits says little

The phrase's own melody goes in 434 of 438 phrases (99 %), four times quicker in 417 and eight times in 434; with as many
statements as go in of those two, 4 a phrase, over 70 % of it. But an earlier count, of two voices alone with simpler rules, found
that **the melody of another chorale fits as often as its own** (88 % both). So fitting is no reason to recommend a place. The likenesses
are, each with its name: it starts on the phrase's own note, it meets a note of the cantus or arrives on one, it is the
right way up, it answers or mirrors a statement already there. They all weigh the same: a proposal, not a count.

## The voices

Study 96's, which now hear the line: under the cantus it takes the alto's place, and over it, it is a fifth voice. If a
way of chords has no voices, or has them with a fault, others are drawn, up to 36. A 7th chord in root position may leave its
5th out, as Bach's do. With one statement, in the first and the last place of each map, on a third of the phrases kept out
(841 cases, `node tools/voices.mjs 1/12` to `4/12`):

| | voices found | with no fault |
|---|---|---|
| four times quicker (285) | 99 % | 91 % |
| eight times (296) | 100 % | 94 % |
| sixteen times (260) | 98 % | 96 % |

The rest say it with ⚠: 5ths or octaves in a row with the line, or the tenor over it.

## The motives

The voices that have no line move with **motives from every part of the phrase itself**: four of its moves in sixteenths, from each of its
notes, each shape once (2 or 3 in a phrase). A note the phrase says again is one longer note, so no figure repeats a note. One voice has the motive at a time, and goes from its own note to its next one, so that
chords, bass and voices stay as they are. Where the line runs in sixteenths, and under the last note, nothing is added.

**Not every sixteenth is filled.** A beat has one of five rhythms (x begins, - goes on): `xxxx`, `x-x-`, `x-xx`, `xxx-`, `x--x`. A shorter
one takes the first notes of a motive. A note held from a beat where its voice was still is tied, not struck again. The voices can move
*varied as in Bach's Orgelbüchlein*, *with beats of rest* (a proposal, not counted), *all in sixteenths*, or stay still.

How strict and how varied to be is counted in 39 preludes of the Orgelbüchlein, in the voices that do not have the chorale, a beat
at a time (4,653 beats that move; the rhythms in the 35 whose beat goes in four; the median of the pieces). Beside it, what the page draws on 82 phrases kept
out, with one statement four times quicker, four draws each (`node tools/motive.mjs 5/16` to `7/16`), and the same with only the
first motive, all in sixteenths. One voice moves at a time:

| | Bach | varied | one motive, sixteenths |
|---|---|---|---|
| in 7 moving beats of a voice: different rhythms | 2.2 | 2.7 | 1 |
| … different rhythms and shapes | 4.9 | 5.3 | 4.1 |
| a voice that goes on moving: the same rhythm on the next beat | 51 % | 46 % | 100 % |
| … the same rhythm and shape | 13 % | 3 % | 6 % |
| the voice that moves moves on the next beat | 87 % | 84 % | 81 % |
| in the shape of a motive, or upside down | – | 79 % | 47 % |
| the same intervals exactly | 29 % | 10 % | 2 % |
| moves by step | 73 % | 76 % | 79 % |

With more motives to choose from, there is less need to turn a move of one: 21 % of the figures, against 53 %. A shape of two notes says
little by itself: what is heard as the motive is mostly the figures of four.

**It keeps the intervals less than Bach**: each voice has to land on the note it already had, where he
would choose the notes for the motive too.

A figure's note that is not of the chord is come to and left by step; no leap of a tritone or a 7th; no voice over another; no 5ths or
octaves in a row. A beat has about 100 figures that keep the rules. Click one to see them, each with its rhythm and its motive's letter:
↕ is upside down, ≈ has one move turned. The one you choose stays when the rest is drawn again. Click a motive to leave it out. A phrase that never moves
twice has none.

## The countermotive

On most beats a second voice moves with the motive, all through the phrase with **one rhythm and one shape: its countermotive**. Each beat of the
line sets off the two together, as a note sets off the response of a room. That is an allegory of a convolution: the copies are not
added up, the harmony filters them. The rhythm and the shape are kept, and the intervals give way.

The countermotives offered are the beginnings of the phrase's own motives, as they are or upside down, in each of the five rhythms, and headless (below).
**The two are invertible at the octave**: every pair is judged as it is and changed over. So, besides the rules of a figure, no two 4ths
in a row, which would be 5ths, and no note struck against one that is not of the chord unless it is a consonance both ways. Each says on how many
beats it can go under the motive and over it; ★ goes on both sides the most. It can be kept under or over, or change sides, or be left out.

Counted in the Orgelbüchlein (2,307 pairs of voices moving on one beat, in 30 preludes; the median), and on the 82 phrases above with ★
(`node tools/motive.mjs 5/16 varied two` to `7/16`):

| | Bach | here |
|---|---|---|
| beats on which two voices move (Bach: or more) | 85 % | 84 % |
| the two in the same rhythm | 20 % | 6 % |
| something begins on every sixteenth | 80 % | 82 % |
| struck together: a 3rd or a 6th | 64 % | 57 % |
| the same two voices on the next beat, if two move on both | 63 % | 78 % |

★ can go on both sides on 90 % of the beats that move, and the two are changed over on 21 % of those that follow one another.

What Bach does not do there, and this does: he does not keep to one pair. In windows of a beat, a pair of his comes back changed over no
more than by chance (30 %), and in windows of two beats only in his longer preludes (13 %, by chance 2 %; most in BWV 655, 661 and 688). How often the two are changed over
here is a proposal. Nor does the response begin with the notes of the chorale: his motives come as often on the first beat of a long note as on the others (80 and 84 %).

## Free links, and the sixteenths shared

After listening: the pair tires where the harmony hardly moves, or under a long note with no line; the voices lacked free links and did not share the
sixteenths; and a sixteenth said again wants to be a longer note. Each was counted first, in 35 preludes (2,123 beats) and on this page as it was, and as it is now (84 and 87
draws, with a statement and without):

| | Bach | before | now |
|---|---|---|---|
| sixteenths that say the note before again | 3.9 % | 22–26 % | 1 % |
| something begins on every sixteenth of a beat | 71 % | 86–87 % | 68–70 % |
| … and no voice has all four: they are shared | 38 % | 5–6 % | 28–33 % |
| the chord stays, and every voice says the same again | 3 % | 19–21 % | 2–3 % |
| the chord changes, and every voice says the same again | 3 % | 11 % | 1 % |

- **A free link** (~) is a beat of two figures of no motive, by step or by 3rd, that fill the four sixteenths between them, neither having them all. They are 28 % of the beats with two
  voices. Of the moving voices of Bach, 44 % have none of the four commonest motives of their piece, and 24 % none of the eight. They can be none, or many.
- **Every voice saying the same again on the next beat** weighs a tenth.
- It was a hypothesis that Bach's free figures come where the chord stays. They do not: 37 % there, 45 % where it changes. So links are not sent to those places.

### Dactyls, not anapests

Another thing heard: Bach prefers the dactyl (`x-xx`) to the anapest (`xxx-`). By count, in the same 35 preludes, and on this page (Bach 4,111 moving beats of a voice; before, 5,810, on 129 draws; now, 11,896, on 255):

| | Bach | before | now |
|---|---|---|---|
| dactyls, of a voice's moving beats | 6.5 % | 5.2–5.5 % | 5.1–5.8 % |
| anapests | 3.5 % | 13.8–13.9 % | 2.6–3.1 % |
| dactyls for each anapest | 1.9 | 0.4 | 1.9 |
| a beat's sixteenths are shared: with an anapest | 16 % | 69–74 % | 7–9 % |
| … with a voice that begins a sixteenth after the beat, `-xxx`: held from before | 40 % | 12–14 % | 25–30 % |
| … or after a rest | 33 % | 0 | 58–67 % |

The anapests came from the links: only they could fill the second sixteenth. In Bach a voice that **begins a sixteenth after the beat** does that, the *suspirans*, most often while another has two eighths. So
there is one more rhythm: `-xxx`. The voice is tied from before if it was still, or has a rest of a sixteenth, and begins on a note of the chord. The bass comes in so only where it is held.
Bach's preludes differ: some keep to one of the two rhythms (BWV 627 and 629, dactyls; 610 and 640, anapests), and 13 of the 35 have more dactyls, 12 more anapests, 10 as many of each. The preference is of the whole, not of each piece.

### Headless motives

Is that late entry a link, or a motive? Mostly a motive, and what it keeps is its end. In the same preludes 514 figures of 4,274 (12 %) begin so:

- 59 % are one of the four commonest motives of their piece, as often as any figure (57 %).
- In the 16 preludes that have enough of both, their three moves are the **last** three of one of the piece's two commonest figures of four in 70 % (in another piece's, 27 %); the first three, in 7 %. It is the motive without its first note.
- The same voice enters so again on the next beat once in 514 times.

So the motive and the countermotive can lose their first note too: the three moves that are left are the motive's, and the one that leads in is free. It happens only while another voice is on the beat, and hardly ever twice in a row in one voice.
Of the voice's moving beats 13–14 % begin late (Bach 12 %). Of those that have the rhythm for its own sake, 47 % are the motive or the countermotive, and the others links. A rest is written oftener than a tie, against Bach: on the organ, and in Baroque
practice, a tie there is often articulated as a silence, so the two are taken as one figure.

Who moves on each beat is not taken from Study 94 (`sharing.cljc`): that shares quarters among the voices of a chorale, and here it is the sixteenths of one beat that are shared.

## The whole chorale

A second page, [chorale.html](chorale.html), has a whole chorale: its phrases one after another, a note a quarter, as in the Orgelbüchlein (a half note or a whole note if you
like). It opens with *Vater unser im Himmelreich*, which Bach set in BWV 636. The ladder is **the plan**, the harmony, the bass, the voices, the motives.

**The plan** is a map: a column a phrase, a row a chord it could close on, each with how often Bach closes so on that note (`plan.edn`). Click one and it stays; the harmony under it is made
again, and the other closes are what they were. The closes proposed for *Vater unser*, the most frequent, are C minor, E♭, C minor, G, E♭, C: the chords of BWV 636 in five of the six (in the third he has C major).

Counted first, in 34 preludes of the Orgelbüchlein (199 phrases) and in the chorales:

- **Nothing comes between the phrases.** From the last note of one to the next, 2 beats; the other voices go on.
- **The plan has no memory.** That each close would depend on those before it was a hypothesis, and it does not hold: with the mode alone 26 % of the closes are guessed, on 364 phrases kept
  out; with the phrase's last note, 69 %; with its place in the chorale and the close before too, 71 %. So there is no engine for the plan: each phrase says its own closes.
- **A phrase turns inside.** In the Orgelbüchlein, of 113 phrases that close in another key than the one before, 50 % begin in the old key, 32 % in their own and 19 % elsewhere.

So a phrase's **harmony** begins in the key the last one closed in, or in its own, and passes from one to the other once, at a chord that both have, written with its two names (`i = E♭: vi`). Every way is counted, over the two
keys; the tests write 1,777 of them out one by one. The last chord of each phrase has its root in the bass, as 98 % of Bach's do. The bass and the voices go on over the joins. What you redraw in one phrase
leaves the chords and the bass of those before it.

On the 71 chorales kept out that have three phrases or more (`node tools/chorale.mjs 1 2`, `2 1` and `4 1`; with the most frequent closes):

| a note of the chorale lasts | a quarter | a half note | a whole note | *Bach* |
|---|---|---|---|---|
| drawn, and with no way in some phrase | 142, 0 | 71, 0 | 71, 0 | |
| with voices | 99 % | 99 % | 100 % | |
| a phrase that changes key begins in the old one | 63 % | 73 % | 76 % | *61 % (of those that begin in one of the two)* |
| … and leaves it, of the way through | 0.43 | 0.57 | 0.50 | *0.33* |
| goes back to the chord just left | 20 % | 18 % | 22 % | *15 %, 22 % in his chorales* |

The chord Bach closes on is among those offered in 94 % of 326 phrases, and is the first in 75 %; his very close, with its key and its last two chords, is offered in 66 % and is the first in 40 %.

What is not right yet: a phrase goes through two keys at most, where 31 % of Bach's in the Orgelbüchlein change more than once; chords change only on the beat, where a quarter of his do so off it.

### The key

A melody does not say its key. Until now it was given: the edition's for a whole chorale, and for one phrase the key it ends in as Bach harmonises it, read from his four voices. Now both pages **offer the keys the melody alone can be read in**, each
with what it weighs and why, and you choose; ★ is the one that was given, and stays until you do. A key weighs by how many of Bach's chorale melodies are in its mode, how many of them end on that degree, and how long they stay on each degree (`keys.edn`).

It came from a question: why could chorale 345 not end on I of C major? In A minor it ends on the 5th, and the closes are counted by the mode of the chorale. The melody can be read in C (11 %, against 89 %), and that is how Bach has it in major in chorales 74, 80 and 98,
where it ends on I. So:

- Read in C, its last phrase closes on I first.
- In A minor, the last phrase of a chorale can now close on I of the relative major too, with little weight: of the 17 counted in minor that end on the 3rd or the 5th of that chord, one does. How it closes there is taken from the chorales in major.

Measured on the melodies kept out (`node tools/keys.mjs measure`):

| | the key is the first | one of the first two | of the first three |
|---|---|---|---|
| a whole chorale (73) | 95 % | 97 % | 97 % |
| one phrase (439) | 65 % | 83 % | 88 % |

**Did the figures above owe something to a key that came from Bach's harmony?** For the whole chorale, no: the chord Bach closes a phrase on is offered in 94 % and first in 75 %, with the edition's key or with the likeliest one. For one phrase, yes: with the key given, the chord Bach ends on is offered
in 94 % and first in 87 %; with the one the phrase alone says, in 68 % and 62 %. A phrase by itself often does not say where it goes.

### The melody's eighths

A chorale's melody is not only quarters: half of the phrases (936 of 1,833) have shorter notes, and *Vater unser* has six pairs of eighths. Here they are all kept, in the score, in the sound and **in the motives**, which are read from the
whole melody.

Under a pair of eighths there is one chord, and it may have **both notes**, only **the first** (the second passes) or only **the second** (the first leans on it, an appoggiatura). In Bach's chorales, against the chord of the other voices on
the beat, these are 18, 75 and 7 in 100 of 1,379 quarters (`node tools/inside.mjs`), and `LEANS` weighs the ways of chords so. The page lists the pairs, says what each is, and shows the readings of the one you click, with their shares:
choose one and it stays, and the harmony is made again round it. On the chorales kept out it comes to 5, 88 and 7: a chord that has two notes a step apart is a 7th chord, and there are fewer of them here than in Bach.

The alto, the tenor and the bass hear the eighths too: none goes over them, nor in 5ths or octaves with them from one chord to the next. That the other voices would move less under them was a hypothesis, and it does not hold: in the
Orgelbüchlein 2.1 voices move under them and 2.2 elsewhere, so nothing changes for that. With the chorale in half notes or longer, an eighth lasts a quarter or more, and has its own chord.

### The motives over the whole chorale

**One stock for the whole chorale**, as counted: the four commonest figures of the rest of the piece explain 54 % of a phrase's beats, and those of another piece 16 %. The motives are the shapes of four moves in the chorale's
own phrases, a shape and the same upside down being one, those said the most first; *Vater unser* has seven, most of them by step since the eighths are read, and four are at work until you say otherwise. One countermotive serves from the first phrase to the last, ★ the one
that goes on both sides of the motive on the most beats. The voices go on **under the last note of each phrase**, into the next one. The notes that are not of the chord are those of the key the chord is in, so the same motive
changes its accidentals where a phrase turns. Each beat shows what else could move there; click it, choose, and it stays while the others are drawn again.

On 24 of the chorales kept out (152 phrases, 3,381 beats, three draws each; `node tools/moving.mjs 1/12`, `5/12`, `9/12` and `11/12`), beside 34 preludes of the Orgelbüchlein:

| | here | *Bach* |
|---|---|---|
| sixteenths on which something begins | 92 % | *87 %* |
| … under a phrase's last note | 93 % | *82 %* |
| beats on which nothing moves | 4 % | *3 %* |
| beats on which two voices or more move | 80 % | *85 %* |
| moving voices a beat: first phrase, middle ones, last | 1.8, 1.8, 1.7 | *2.1, 2.2, 2.0* |
| voices that move with none of the four motives | 39 % | *44 %* |

More free links would bring the last row to Bach's (about 0.7 of the pairs instead of 0.6) and take the fourth further from it, so the page stops between the two; the choice is yours there.

What is not right yet: never more than two voices move at once, where Bach at times moves three; and the page takes some seconds to find what each beat of a whole chorale can have, a phrase at a time, more in half or whole notes.

### Leaps that go on with a line, and the beat heard as a whole

Two things heard: some leaps broke the melody of a voice, where Bach's make its structure; and an anapest was still heard, above all where no voice began on the last sixteenth.

**A leap leaves one line and goes on with another.** Kurth (*Grundlagen des linearen Kontrapunkts*, 1917, ch. VIII) calls them apparent voices; Davis (2011) takes a 4th as the threshold. Counted in 35 preludes of the
Orgelbüchlein, without the chorale's voice, within two beats of the leap, and here on 24 chorales kept out, two draws each (`node tools/leaps.mjs 2/12`, `6/12`, `10/12` and `12/12`):

| | *Bach* | *his beats shuffled* | before | now |
|---|---|---|---|---|
| alto and tenor: the leap takes up by step a line left before | *69 %* | *51 %* | 63 % | 69 % |
| … it turns back by step | *44 %* | *31 %* | 28 % | 34 % |
| … a short note lands on the next beat by step | *81 %* | | 63 % | 74 % |
| the bass: the leap takes up by step a line left before | *62 %* | *39 %* | 44 % | 52 % |
| … or comes back to the same note | *9 %* | *17 %* | 35 % | 28 % |

So a figure weighs by how it lands and by what each of its leaps goes on with (`landing`, `leaping`): these weights are ours, set on 24 other chorales until the counts came near. Click a beat and the page says it, *the bass leaps from C to G: it takes up the
line it left on A, a step away*, and marks that note in the score. It was a hypothesis that Bach's leaps come back at the same place of the next beats. They do not: 33 % against 34 % by chance in the inner voices.

**The beat is heard as the rhythm all the voices make together.** In Bach a voice has an anapest on 8 beats of 100, and another voice covers it nearly always. So it is not the anapest of a voice that weighs little here, but the beat that stops short (`:ends` in `manners`):

| | *Bach* | before | now |
|---|---|---|---|
| all together, the beat is an anapest, `xxx-` | *0.6 %* | 3.5 % | 0.1 % |
| nothing begins on its last sixteenth | *8 %* | 19 % | 6 % |
| a voice's anapests that the others cover | *96 %* | 70 % | 99 % |

(Bach: 1,948 beats of 33 preludes; here 2,050, without the last long note.) With beats of rest, or one voice at a time, only the bare anapest weighs little. The figures are no less varied: in 7 beats, 8.4 different rhythms and shapes, 7.9 before.

What is not right yet: the bass still comes back to the same note three times as often as Bach's, as its note on each beat stands before the figures come; and a dotted voice, `x--x`, comes on 7 % of a voice's beats, in Bach on 4 %.

### Voices that are late: suspensions and held 7ths

The motives also make harmony that the plan did not have (`engine/nuance.cljc`). What stands is the melody, the closes, and the chord and the bass of each beat; what flows is what the alto and the tenor sing over them.
So a voice can keep a note of the chord before: a **suspension**, which goes down a step to its own note, late; or a **held 7th**, a note that this chord gets as its 7th, and that is a step below on the next beat.
The note it goes to may be another of the same chord than the one the voice had, if the chord misses nothing.

First counted in the alto and the tenor of 35 preludes of the Orgelbüchlein (2,123 beats):

- Of the times an inner voice could be late to a note a step below, it is 19 %. It keeps a note it has had for an eighth or more (66 of 69), and nearly always resolves within the same chord (64 of 69), a sixteenth or an eighth late.
- A held 7th is a step below within two beats 91 % of the times; a 7th that could have been held and was not, 47 %. So it was right that a 7th falls, but often after other notes: in 40 % the voice goes on in three sixteenths, as a motive that has lost its first note.
- Other voices strike the note of the resolution while it waits, but nearly always the bass: another upper voice has it in 3 of 69.
- The pieces differ much, from none to 7 in 50 beats: this is a choice of the piece, so the page asks how many.

Then here, on 24 chorales that the rates were not set on, two draws each (`node tools/nuance.mjs 3/12`, `6/12`, `9/12` and `12/12`):

| every 100 beats, alto and tenor | *Bach* | before | now |
|---|---|---|---|
| suspensions | *3.3* | 0 | 4.0 |
| … to the chord's root, its 3rd, its 5th | *1.7, 1.2, 0.3* | | 2.8, 0.8, 0.4 |
| held 7ths | *7.8* | 0 | 6.5 |
| … a step below within two beats | *91 %* | | 96 % |
| sixteenths on which something begins | *87 %* | 92 % | 92 % |

Each has its name in the score, by its figures over the bass, *V 4–3*, or *+7*. On the page each can be clicked, to see what else could be late there and how often it comes, fixed, or taken away; the motives then go on in the other voices.

What is not right yet: more suspensions go to the root than in Bach and fewer to the 3rd; the bass, whose notes stand, is never late, where Bach's is 13 times; two voices are never late together, which in Bach they are on 9 of 69; and only the page of the whole chorale has them.

### Double neighbours, appoggiaturas and 7ths by leap

A passing note and a neighbour are come to and left by step, and until here a figure had no other note outside its chord. Bach's have three more (`engine/motive.cljc`, *graces*), which make a dissonance that the plan does not have while the chord, its bass and the melody stay as they are:

- a **double neighbour**: from a note of the chord a step to one side, a 3rd to the other, and back (C D B C);
- an **appoggiatura**: a leap to a note that is not of the chord, and a step to one that is;
- a **7th by leap**: the same, where the note is the 7th that the chord does not have.

None is a beat's first note, so the chord is heard before it. Every 100 beats, in 35 preludes of the Orgelbüchlein (2123 beats, the voices round the melody, each note come to from one of the triad and left to one), and in 23 chorales that the weights were not set on, three draws each (`node tools/graces.mjs 3/12`, `6/12`, `9/12` and `12/12`):

| | Bach | here | before |
|---|---|---|---|
| double neighbours | 5.8 | 6.6 | 0 |
| appoggiaturas | 6.4 | 7.2 | 0 |
| 7ths by leap | 5.4 | 5.3 | 0 |
| of the 7ths, those that go down by step | 58 % | 53 % | |

They come beside the other figures, each kind with its share, so the motives and the links keep theirs, but for one thing: figures with one move turned (≈) go from 5.6 to 7.5 % of all.
On the page a beat that has one is marked °, and says which and on what note; they can be none, as many as in Bach, or more, and one that is fixed stays. With none, what is drawn is note for note what it was.

Bach is counted against the triads of the printed analyses, a chord or two a beat: some of his appoggiaturas may be a chord that passes and is not written there. In a figure of five or six notes there are double neighbours, but no appoggiatura. The page of one phrase has none of them.

### The figures of the piece, that lead the alto and the tenor

Something heard: what came again in these preludes was a rhythm and not a melodic figure. Counted, in 35 preludes of the Orgelbüchlein (1,765 figures: three or four notes in a beat of the voices round the melody, and the one they land on), it is so. In Bach a figure comes again with its intervals; here it hardly did,
because the notes of the alto and the tenor on each beat were there first, and a figure had to fit between them.

Now a piece has a few **figures**, each a pattern and its exact moves, `xxxx 1 -1 -1 -1`, and the alto and the tenor go where they lead (`engine/figure.cljc`). The melody, the closes, and the chord and the bass of each beat stand; of all the notes of the chords that the two voices could have,
the ones are chosen, for the whole piece at once, that let each figure go on as many beats as its part, with no two 5ths or octaves in a row, no voice over another, the 3rd in every chord and the 7ths falling. On the beats where none leads the motives go on as before, and a second voice joins the figure on most of the others.

How Bach shares them out, in the 25 preludes with 20 figures or more:

- The commonest is 19 % of a piece's figures, and the next three 12, 8 and 6 % (medians). 54 % of the beats that have a figure have one of those four: here they are asked for on half of the beats, in those parts.
- The commonest figure upside down is one of the next three in 5 preludes of 25. So none is turned here, unless it is taken as a figure of its own.
- The next three have the first one's rhythm 61 % of the times.
- The same figure does not come on the next beat more than its part would give (29 % against 31 %).

On 23 chorales kept out, two draws each, the notes of the figures at their usual (`node tools/figures.mjs 3/12`, `6/12`, `9/12` and `12/12`):

| | *Bach* | before | now |
|---|---|---|---|
| two figures of one rhythm have the same intervals, in one piece | *14.4 %* | 2.5 % | 10.6 % |
| … in two pieces | *2.8 %* | 2.1 % | 2.6 % |
| the commonest figure of a piece, and its four commonest (medians) | *19, 49 %* | 6, 20 % | 16, 40 % |
| from its lowest note to its highest, a figure has a 4th | *39.5 %* | 25.2 % | 35.0 % |
| … a 3rd | *24.0 %* | 41.2 % | 34.3 % |
| on the next beat the voice is back on the note it began on | *6.8 %* | 28.5 % | 21.8 %, now 9.1 % (below) |
| suspensions and held 7ths, every 100 beats | *11.1* | 10.9 | 13.5 |

The usual four are the melody's own, those that can go on the most beats and that it says the most: three whole and one without its first note. **That Bach took his from the melody has little evidence**: a prelude's three commonest figures are in its own melody 59 % of the times, and in another's 51 %.
So the page also offers the ones that are among the four commonest of two preludes or more, with their BWV, and those written by hand; each says on how many beats of this chorale it could go, before it is chosen. It serves *show what is possible* and *the musician decides*.

What is not right yet: in Bach two voices have one of the four at once on 10 % of the beats, and here never; the bass, whose notes stand, has them less than Bach's (10 % of them, and 15);
something begins on 93 % of the sixteenths (89 before, and 87 in Bach); and with six figures or few beats a part can fall short. A figure changed anywhere is a new way through the whole piece, so other beats can change too. The tables above were made with no figure that leads; with none, what is drawn is note for note what it was.

### A voice that goes somewhere

Where a voice moves within a beat, in Bach it is seldom back on the same note on the next one. Here it was, and that sounds as if it stood still. The alto and the tenor were chosen as if staying cost nothing, and a figure that turns back on its note weighed as much as another.
Now both cost something, where figures lead (`STAYS` and `RETURNS` in `engine/figure.cljc`, `HOME` in `engine/motive.cljc`). They were set on 12 chorales; on 23 others, two draws each:

| | *Bach* | before | now |
|---|---|---|---|
| the alto and the tenor have the same note on the next beat | *23.9 %* | 38.3 % | 19.5 % |
| … where they move in between | *10.9 %* | 28.5 % | 8.9 % |
| they stay the whole beat | *13.8 %* | 17.9 % | 12.0 % |
| the bass, where it moves in between | *7.4 %* | 29.7 % | 15.1 % |
| the alto and the tenor go to a 3rd on the next beat | *24.3 %* | 23.3 % | 38.6 % |
| … to a 4th or more | *21.8 %* | 9.4 % | 10.7 % |

A first setting came near Bach in the second line and went past him in the first: 15.3 %, a voice that hardly ever stays. So both are looked at.

What it costs: more 3rds from beat to beat than in Bach, and fewer chords that pass (19.8 in 100 beats, where they were 22.4 and Bach has 24.1). What is not right yet: where a chord comes twice the bass has its note again, as it is of the plan and stands; Bach changes it more.
With no figure that leads, nothing of this is asked, and what is drawn is note for note what it was. The page of one phrase has none of it.

### Phrases of figures, that come again in order

Llorenç heard it: longer figured phrases that can be recognised, made of figures one after another in the same order, and no motive twice running on the same notes. Counted before it was built, in 35 preludes: of
the groups of figures that follow each other in a voice, a share comes again elsewhere in the piece in the same order, with the same rhythm and shape. By chance, with the same figures in another order, far fewer do.
The engine had the figures and not the order: nothing in it knew which one had come before. Set on 7 chorales; on 12 others, two draws each (`tools/phrases.mjs`; medians, by chance in brackets):

| of the groups of figures in a voice, those that come again in the same order | *Bach* | before | now |
|---|---|---|---|
| two beats | *60.5 % (39.7)* | 14.3 % (11.1) | 32.4 % (11.3) |
| three beats | *25.9 % (5.3)* | 0 | 12.7 % (0.5) |
| four beats | *13.6 % (0.2)* | 0 | 0 |
| a voice says the same notes again on the next beat | *0.92 %* | 0.40 % | 0.09 % |

So the figures of the piece make a **phrase**: four of them in an order, ①①③④, that one voice says without a stop and that comes again on other notes, in that voice or in another. The way through the piece is chosen with it (`engine/figure.cljc`: `walk` knows where in the
phrase it is), over the same melody, chords and basses. Where a figure does not go as it is, one of its moves could change: it left for another note, or a step was longer or shorter the same way (the next section says what may change since). That is why four beats, the last move
included, still hardly ever came again whole. A phrase never says twice running a figure that would come back to its note, nor one figure, another and the first again, which came out as the same notes two beats later.
And a motive that a voice would say twice running from the same note weighs 0.05 (`SAME`, in `engine/motive.cljc`), here and in voices given from elsewhere.

The page shows the phrase and the others there could be, with how many times each could go: a click has another, or none, and one of two to six figures can be written by its numbers. It serves *show what is possible* and *the musician decides*. With no phrase, the figures lead as they did.

What it costs: the four commonest figures, with their exact intervals, are 36 % of a piece's where they were 40 (47 in Bach, by this count). Notes that stay, 3rds from beat to beat and leaps are no further from Bach than they were. The tables of the sections above were made with no phrase.

### Leaps that adapt, and no motive cut on a dissonance

Llorenç heard two things in those phrases: the leaps of a motive should be of a variable size, so that it fits in more places, as in the answer of a fugue; and no motive should be cut from a passing or an escaped note to a rest,
with no structural note to land on. Both were counted first, in 35 preludes.

- **The leaps do adapt.** Of the 1654 figures of three or four notes, taken where one comes again in its piece with its rhythm and its directions: a step inside it keeps its size 89 times in 100, a 3rd 67, a wider leap 49. Of the figures with a leap that come again
  with another size, 85 in 100 have changed only leaps. They go on to the next beat the same way 74 times in 100.
- **The cut was ours.** Of the silences of a voice in Bach, 1.7 in 100 come after a note foreign to the chord. Here it was almost half: a figure that has lost its first note was put after one that had still to land.

So in a phrase the leaps of a figure (a 3rd or more) may be of any size, the same way, and it may leave for another note (`kin-of`). One of its steps may be a 3rd, or its last move go the other way, and each costs (`STRAINS`). And a figure that ends on a note foreign to
the chord **lands on the next beat**: where one that begins late follows it, the note of the beat sounds in place of the rest, and one that would only say that note again is not had (`CUT`, `:lands`, in `engine/motive.cljc`; the walk in `engine/figure.cljc` knows it too). This holds wherever the
motives of this study go, `cac figuration` by motives included. On the same 12 chorales as above, two draws each:

| | *Bach* | before | now |
|---|---|---|---|
| silences after a note foreign to the chord | *1.7 %* | 149 of 305 | 0 of 169 |
| groups of two beats that come again in order | *60.5 % (39.7)* | 32.4 % (11.7) | 41.3 % (16.9) |
| …of three | *25.9 % (5.3)* | 12.7 % (0.4) | 27.3 % (0.8) |
| …of four | *13.6 % (0.2)* | 0 | 16.7 % (0) |
| a voice says the same notes again on the next beat | *0.92 %* | 0.09 % | 0.14 % |

Both bring the phrases: with the landing alone, and what a phrase could change before, three beats came to 20.5 and four to 12.9; the leaps and what they cost do the rest. With figures so free, a phrase could say the second figure more than the main one; an order now says the main one more often than any other, ①①③④, where one so goes, as it is in a piece. What it costs: silences are about half as many, since a good part of them were those cuts, and some figures that began after one now go on from the figure before. The answer of
a fugue itself was not counted, only the preludes.

### Chords that pass inside a beat

The last of the nuances: between a beat and the next the voices say together another chord, over the same melody, chords and basses. The count said first that **they were there already**. Bach has one on 24.1 of every 100 beats (35 preludes, 2080 beats); before the leaps, the graces and the figures the engine had 10, by another count, and now, with nobody asking, 19.9.
What was not right was where and which. So no layer was added to put them there: the figures that make them weigh more or less (`engine/passing.cljc`), and each has its name.

It is one when the three notes of another triad sound, with its 7th or not, and one of the beat's own three is gone: a 7th or a neighbour added to the whole chord is not. The beat's own chord and its bass are heard first, on the beat. Every 100 beats, on 23 chorales that the weights were not set on, three draws each (`node tools/passing.mjs 3/12`, `6/12`, `9/12` and `12/12`):

| | *Bach* | by themselves | as many as in Bach |
|---|---|---|---|
| beats with one (22.4 before a voice went somewhere, 19.8 after) | *24.1* | 19.9 | 22.4 |
| halfway through the beat | *11.3* | 6.6 | 10.1 |
| … a 4th above the beat's: I–IV–I, often over a bass that stays | *3.3* | 1.0 | 3.3 |
| … a 3rd below: I–vi | *4.0* | 3.5 | 3.8 |
| … a 4th below: I–V | *1.4* | 1.1 | 1.6 |
| … another | *2.6* | 0.9 | 1.5 |
| on the second sixteenth or the last | *12.8* | 13.3 | 12.2 |
| … a 3rd below | *3.4* | 7.0 | 3.0 |

What it costs could not be found: something begins on as many sixteenths (92.8 %), the figures lead as many beats, and a few less leap to the next beat (25.7 %, and 26.2).

On the page a beat that has one is marked ›, and the score says it in brackets where it sounds, by its degree and its bass, *(IV⁶₄)*, or by its notes where the key does not have it. A beat clicked says which chord each of its figures would make. They can be none, as many as in Bach, or more, and one that is fixed stays.
With none, the few that are left are made by the melody's eighths alone. It serves *nothing without its why* and *show what is possible*.

The analyses of Bach that it is counted against write a chord or two a beat, so some of these are his analyst's choice as much as his. In three and in six the weights are those of four, not counted. The page of one phrase has none of this.

### The beat in three, four or six, and patterns of your own

A motive is moves, a step up or a 3rd down, and not a rhythm; so the same motives can go in triplets or in sextuplets, over the same closes, chords and basses (`engine/pulse.cljc`). On the page of the whole chorale each beat is in three, four or six,
and the patterns of its voices are data that can be written: `x` where a note begins, `-` where it goes on, and how often it comes beside the others.

| | the usual patterns |
|---|---|
| in three | `xxx` 36, `x-x` 34, `-xx` 18, `xx-` 12 |
| in four | `x-x-` 38, `xxxx` 28, `x-xx` 14, `-xxx` 12, `xxx-` 4, `x--x` 4 |
| in six | `x-x-x-` 24, `xxxxxx` 16, `x-x-xx` 14, `x--x--` 12, `x-xxxx` 12, `-xxxxx` 12, `x--xx-` 10 |

*x--xx- 3, x--x-- 1*, for instance, is a siciliana. With patterns written by hand only those are heard, in the motive, the countermotive and the free links; the nuances, and the figures that lead, keep their own. What can not be read is said, and the rest goes on.

**Only the patterns in four are counted in Bach.** Those in three and in six, how often each comes, and what a late voice does there, are a proposal to be changed by ear. In four, what is drawn is note for note what it was.

Three choices: in three, the melody's two eighths are a long and a short, as a dotted figure was often played beside triplets; the score is then in a compound metre, 12/8 for four beats, with no triplet signs; and past the four moves of a motive, a figure of six goes on by step.
All the voices have the same division: three against four is not here. In six the page takes longer to find what each beat can have.

## Any piece in two to four voices

`engine/given.cljc` gives the motives to voices that are already written: a melody, a bass with its figures and the voices between, from wherever they come. The principal notes stand, each on its beat and as long as it was, and the melody is not touched; the voices under it move with its motives, and with free links between them.
It is the same stock: for the chorales 110, 255 and 345, given their own voices, each beat can have the same figures as in this study's page. A phrase ends at a rest; where the melody has none, its motives can run over the join of two phrases. What can be asked for on a beat: that a voice holds, that it moves, or a figure by its name.
It is the manner `motive` of the box [`cac figuration`](../../packages/cac/README.md), which has the package's own copy of the engine: after a change here, `node packages/cac/tools/elaboration.mjs`, and the package's version goes up.

The box has less than this page: no voices that are late, no figures that lead the alto and the tenor (they are given), and the beat always in four.

## Any melody, all the steps at once

`engine/whole.cljc` takes a melody as notes, with where its phrases end, and does what the page does step by step: the plan, the chords and the voices, the figures that lead, the voices that are late, the stock and a drawing. For the chorale 110 the prelude is the page's, note for note (`tests/chorale.mjs`). What has not changed is not worked out again: another drawing takes some hundredths of a second.
It is the box [`cac prelude`](../../packages/cac/README.md). What it cannot do it says, with what is known so far: a note shorter than an eighth, a phrase of fewer than three quarters, a close that no alto and tenor go with.

## Not here yet

The melody's eighths in the page of one phrase, which still reads a note a quarter; a countermotive of two beats; harmony in the response, as a dominant before each note; the quick line in the bass;
ternary metres; the church modes; a likeness that hears the plan of the keys.
Interludes are left out on purpose: they belong to the preludes with the chorale in long notes, and in the Orgelbüchlein, the type of this study, the upper voice is silent for two beats or more in only 6 of 45.

## Files

`engine/harmony.cljc` (the chords, the ways, the draw), `engine/bass.cljc` (the bass), `engine/line.cljc` (the line and its rules), `engine/prelude.cljc`
(the map, the likenesses, the voices, the trace), `engine/motive.cljc` (the motive), `engine/chorale.cljc` (the plan and the whole chorale), `engine/key.cljc` (the keys a melody can be read in), `engine/nuance.cljc` (the voices that are late), `engine/pulse.cljc` (in how many the beat is divided, and its patterns), `engine/whole.cljc` (all the steps together, from any melody), `engine/figure.cljc` (the figures that lead the alto and the tenor), `engine/passing.cljc` (the chords that pass inside a beat), `engine/given.cljc` (the motives in voices already written), compiled to `kairotic/*.mjs` by Squint (`node tools/compile.mjs`).
`tools/measure.mjs`, `tools/rhythm.mjs`, `tools/voices.mjs`, `tools/motive.mjs`, `tools/chorale.mjs`, `tools/moving.mjs`, `tools/inside.mjs`, `tools/leaps.mjs`, `tools/keys.mjs`, `tools/nuance.mjs`, `tools/graces.mjs`, `tools/figures.mjs`, `tools/phrases.mjs` and `tools/passing.mjs` make the tables above.
`steps.edn`: the counts, made by `node tools/steps.mjs`; `plan.edn`: the closes', by `node tools/plan.mjs`; `keys.edn`: the degrees of the melodies, by `node tools/keys.mjs`; `bass.edn`: the
bass's, by `node tools/bass.mjs`, from the chorales and from a copy of the
[Little Organ Book Dataset](https://github.com/yui-u/little-organ-analyses) (CC BY-NC 3.0), which is not kept here; what
is said of its motives was counted there too. The chords under long notes (`begin-under` in `engine/prelude.cljc`) were counted in the scores of the nine preludes at
[Tobis Notenarchiv](https://tobis-notenarchiv.de) (CC BY-NC 4.0), not kept here either: only the numbers. Tests: `tests/kernel.html`, `tests/page.html`, `tests/chorale-kernel.html` and `tests/chorale.html`.
