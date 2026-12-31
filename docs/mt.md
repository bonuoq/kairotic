# Musical trees (kairotic.mt)

*[Versión en español](mt.es.md)*

Music in Kairotic can be written as **data**: a tree in EDN, in the *hiccup* style
`[:tag {attributes} & children]`. It is the common language of notation, composition and CAC: boxes
and components take trees and return trees, and a `tree` box shows one as its continuum, a `score` box engraves one (a `canvas hz` or a `canvas` can show one too, over their strokes).
The idea comes from the *llll* of [bach](https://www.bachproject.net) for Max: lists that nest freely.
The difference is that here attributes have names, so any extra data (bach's *slots*) is one more key.

```clojure
[:piece {:tempo 72 :defs {:cell "e5/.5 d5 c5"}}
 [:voice {:name "flute"}
  [:measure {:meter [3 4]}
   [:note {:pitch "e5" :dur 1 :dyn "p" :art [:tenuto]}]
   [:tuplet {:ratio [3 2]} "d5/.5 c5 b4"]                ; a triplet of eighths
   [:chord {:dur 1} [:note {:pitch "g4"}] [:note {:pitch 64.5}]]]   ; 64.5 = E a quarter tone up
  [:measure
   [:note {:pitch "a4" :dur 3 :gliss [[0 0] [1 -150]]}]]            ; a glissando in cents
  [:measure [:use {:ref :cell :transpose -12}] [:rest {:dur 1.5}]]]
 [:voice {:name "electronics"}
  [:par
   [:param {:name :cutoff :value 300 :to 3000 :dur 6}]              ; a ramp of a synth parameter
   [:text {:text "slowly opening"}]
   [:seq "c3/2 r/1 g2/3"]]]]
```

## Time

Time is in **beats** (a quarter note = 1). `:tempo` (beats per minute, 60 by default) turns it into
seconds when the tree is played.

| tag | children are… |
|---|---|
| `:seq` `:voice` `:section` | one after another |
| `:measure {:meter [3 4]}` | one after another; a measure without `:meter` keeps the previous one; `:groups [2 3]` or `"5/8[2+3]"` groups its units |
| `:tuplet {:ratio [3 2]}` | one after another, 3 in the time of 2 |
| `:par` `:piece` | at the same time |
| `:chord {:dur 1}` | notes at the same time, lasting the chord's duration |

Any node can carry `:at`: an offset from the start of its parent that does not move its cursor
(a voice entering later, a parameter change in the middle of a note). A note or rest without
`:dur` lasts as long as the previous one in its container (1 at first).

## Leaves

| tag | attributes |
|---|---|
| `:note` | `:pitch` (`"c4"`, `"f#3"`, `"bb2"`, `"f##3"`, `"ebb2"`, or a MIDI number with decimals for microtones; a name may carry `:cents`, its deviation) or `:hz`; `:dur`; and optionally `:dyn "mf"`, `:art [:staccato :accent :tenuto :marcato]`, `:text`, `:gliss [[x cents] …]`, `:env [[x level] …]`, `:vel`, or any key of your own |
| `:rest` | `:dur` |
| `:param` | `:name`, `:value`, and for a ramp `:to` and `:dur`: a parameter change coordinated with the score |
| `:dyn` | `:mark "mf"`; `"<"` or `">"` with `:dur` is a hairpin |
| `:text` | `:text "dolce"` |
| `:use` | `:ref` (a key of `:defs`) and optionally `:pitches` (the fragment over other pitches: its distinct pitches, in the order they first come, become these — a figure said again over another chord), `:voices` (the same, said as each voice's step in semitones from the same voice of the fragment's use before — the first time, from the fragment as written: `[0 -1 0 1 0]`), `:transpose`, `:invert`, `:retrograde`, `:augment` |

The curves (`:gliss`, `:env`) go from 0 to 1 over the duration of the note, the same way a stroke
of a canvas hz is drawn.

**Strings** are a shorthand for notes in any container: `"c4/1 e4/.5 r/1 c4+e4+g4/2 f4"` (pitch/duration;
`r` is a rest, `+` makes a chord, a token without a duration keeps the previous one).

**Fragments**: `:defs` (a map in the attributes of any container) defines fragments, and
`[:use {:ref :cell :transpose 5}]` writes them, varied. A section of a larger work can be a `:section`,
placed with `:at` in a `:piece`.

## Proportional rhythm (`:rtm`)

A rhythm can be written as **shares** instead of durations, as in the rhythm trees (RTM) of OpenMusic
and PWGL. The idea for Kairotic comes from [Rastrum](https://github.com/smoge/Rastrum) ([discussion
#17](https://github.com/bonuoq/kairotic/discussions/17)):

```clojure
[:measure {:meter [4 4]}
 [:rtm {:shares [1 [1 [1 1 1]] -1 2] :pitches "c4 d4 e4 f4 g4"}]]
```

- A number is a share; a negative number is a silence; `[weight [shares …]]` divides a share further.
- Shares are relative: `[2 2 2]` is the same rhythm as `[1 1 1]`.
- The `:rtm` lasts its `:dur` (in beats) or, without it, **fills its measure** (the meter in force,
  also when the measure inherits it). Outside a measure and without `:dur`, it lasts 4 beats.
- **Note values and tuplets are not written: they follow from the shares and the meter.** When the
  equal unit of a level is a written value (a beat, half a beat, two beats…) the notes take it as it
  is; when it is not, that level becomes a tuplet of the smallest written value that is not shorter.
  Three shares of a 3/4 bar are quarters; three of a 4/4 bar, a 3:2 of halves; five in a beat, a 5:4
  of sixteenths. The example above is a 5:4 of quarters with a triplet of eighths inside.
- `:pitches` (a melody string, or a list of pitches) go to the notes in order and **start again when
  they run out**, so rhythm and pitches can have different lengths (*talea* and *color*); `r` there
  makes that note a rest. Without `:pitches`, every note takes `:pitch` (`"c4"` by default).
- `:shares` can also be RTM text, `"(1 (1 (1 1 1)) -1 2)"`, or an EDN list.

Rhythm and pitches stay apart, so a cell can be rotated or moved to another meter without touching
its pitches. The functions `mt/cell-retrograde`, `mt/cell-rotate`, `mt/cell-at` and
`mt/cell-replace-at` change the shares themselves; `cell-replace-at` divides a share into a cell, so
a cell can grow inside itself:

```clojure
(def seed [2 [2 [1 1 1]] 3])
(mt/cell-replace-at seed [1] seed)   ; [2 [2 [2 [2 [1 1 1]] 3]] 3]
```

The notes of an `:rtm` are not edited one by one from a score: edit its `:shares` or `:pitches`.


## Meters, groups and metric weight

A measure can say how its units group: `{:meter [5 8] :groups [2 3]}`, or written as it reads,
`{:meter "5/8[2+3]"}` (also `"7/8[2+2+3]"`, `"3/4"`). A measure without a meter keeps the previous
meter and its groups; a new meter without groups has none. The groups must add up to the meter.

The score writes a grouped meter as its groups (2+3 over 8) and **beams** eighths and shorter notes
by group, or, without groups, by beat: quarters in 2/4, 3/4 and 4/4, dotted quarters in 6/8, 9/8 and
12/8, the whole bar in 3/8. A tuplet beams its own notes. Rests break beams.

**Metric weight** (after [Rastrum](https://github.com/smoge/Rastrum) and Clarence Barlow) is
composition data, not notation:

| function | |
|---|---|
| `(mt/meter-level meter beat)` | 0 at the bar, 1 at a group, deeper for each division: `[4 4]` in eighths → 0 3 2 3 1 3 2 3 |
| `(mt/indispensability meter [pulse])` | Barlow's ranking of every pulse (the highest, the downbeat): `[3 4]` in eighths → 5 0 3 1 4 2, `[6 8]` → 5 0 2 4 1 3 |
| `(mt/indispensability-at meter beat [pulse])` · `(mt/pulses meter [pulse])` | one position · where the pulses are, in beats |
| `(mt/thin amount tree)` · box `mt thin 0.5` | keeps, in every measure, the notes on its strongest positions (a share of them, or how many) and turns the others into rests |

3/4 and 6/8 hold the same six eighths and rank them differently, which is Barlow's argument: `mt thin 2`
keeps the first and fifth eighths of a 3/4 bar, and the first and fourth of a 6/8 one. A meter can be
given as `[p q]`, as text `"5/8[2+3]"` or as a measure. For a grouped meter Kairotic ranks by metric
level, then by Barlow inside each group, then the earlier group.

## The work, its history and its score

**A work as a tree.** In a `:piece` (and in a `:section`), voices and `:par` sound together from its
start, and everything else — sections in a piece, measures in a section — follows in order:

```clojure
[:piece {:tempo 80}
 [:section {:name "A"} [:voice {:name "fl"} [:measure {:meter [3 4]} "e5/1 d5 c5"]] [:voice {:name "vc"} [:measure "c3/3"]]]
 [:section {:name "B"} [:voice {:name "fl"} [:measure "c5/3"]] [:voice {:name "vc"} [:measure "g2/3"]]]]
```

The score keeps one staff per voice name across sections, writes each section's name over its first
bar and a double bar between sections.

**A history of nodes.** The data of a `tree` box is the tree itself, and each event of its history is a
list of edits of nodes, addressed by **path** (the child indices from the root; attributes are not
counted):

| edit | |
|---|---|
| `[:set path x]` | replaces the node (or melody string) at path |
| `[:attrs path {…}]` | replaces its attributes |
| `[:insert path x]` | inserts x so that it ends up at path |
| `[:remove path]` | removes it |

`(tree-edit! :b2 [:set [1 0 0 0] "e5/.5 f5 g5"])` writes edits as they are; `(tree! :b2 tree)` and editing
the text of the box write the difference with what it had (`mt/diff`). Two branches can be merged when
they change different nodes; if one changed a node and the other that node or something inside it,
the merge says which.

**Editing in the continuum.** A tree box shows its tree as a continuum, and knows where each note is
written. Click a note, then ↑ ↓ (pitch, ⇧ an octave), a…g (the nearest note of that name), + − (duration),
← → (previous, next), Delete (a rest), Esc. Right after Delete, Enter makes the rest a note again (the
pitch of the note before it), ↑ ↓ a step above or below that one, a…g that note. Each change is one `(tree-edit! …)`; a note written in a melody string is first written out
as notes, in the same event. Notes that come from `:defs` are edited in their definition.

A measure that does not add up is a warning (⚠ in the REPL and on the box), not an error, while you
write.

## Boxes

| box | |
|---|---|
| `tree` | holds a tree, seen as its **continuum** (where it is edited), its text in the code window ({ }): one box (below). A bang sends it; a `reader~` wired from it plays it (its notes as a buffer). Reading EDN evaluates nothing, so a tree box is safe in a shared room |
| `mt transpose 7` · `mt invert c4` · `mt retrograde` · `mt augment 2` · `mt rotate 1` · `mt canon 4 7` · `mt thin 0.5` | transformations (the right inlet changes the amount) |
| `mt seq` · `mt par` | joins the left tree with the right one, one after the other or at once (voice by voice, every measure whole) |
| `mt events` · `mt pitches` · `mt duration` | the tree as plain data |
| `mt canon d 2 k P5 speed 0.5 inversion` | the canon with the words of a reader on a ring: d beats later, k away (semitones or an interval), the comes at a speed (0.5 twice as slow, −1 backwards: a crab), upside down |
| `mt play [loop] [speed s]` | plays the last tree on a bang: Hz (0) and voice ids (1) for `synth~`, parameters `[name value]` (2), dynamics and texts (3); at a speed (`msg :speed -1`: the tree backwards) |
| `score` · `roll` | **cameras** on a tree: the tree that last came on their inlet, engraved as a score or drawn as a piano roll; they hold no music, have no outlet and change nothing (a score has its own lens and layers) |
| `canvas hz` · `canvas` | a tree on their inlet is **shown live** over their buffer; `(keep! :bN)` writes it into the buffer as one event of the history |
| `tree` | a tree on its inlet is **a ghost** of it (a dashed frame), sent on and heard; ✓ keep in its header, or `(keep! :bN)`, writes it as one event of the history, with what made it as its why; ✕ or `(discard! :bN)` forgets it. What you had changed by hand in the tree that came before is put back on the new one, with a pencil ✎ over it, or ✎? where the new one says another thing than when you wrote yours: `(retouches :bN)`, `(settle! :bN 0 :mine)` |

A score (a `score` box) shows a tree written in `:measure`s as measured notation (tuplets, chords, rests, dynamics,
articulations, texts, changes of meter). Without measures, and for the strokes of a `canvas hz`, it shows them
**quantized** into measures (below).

Outside tuplets each value is written where the beats can be seen: a quarter off the beat over beat 2 of
4/4 stays one syncopated quarter, but over the middle of the bar it becomes two tied eighths; a dotted
quarter on beat 2 of 3/4 stays dotted, on beat 2 of 4/4 it shows beat 3. Two more keys of a note:
`:tie true` goes on into the next note of the same pitch (one sound, tied across a barline or into a
tuplet) and `:grace true` is a grace note before the next one (it takes no time).

## One box: the tree and its cameras

A `tree` box is the one box for music in time (discussion [#92](https://github.com/bonuoq/kairotic/discussions/92)):
its data is the tree, shown as its **continuum** (each voice on the staves of its lens), where it is edited
(discussion [#650](https://github.com/bonuoq/kairotic/discussions/650)). Its text is not a view: **{ }** in its
header (or ⌘/Ctrl+↓ with it selected) opens it in the code window, where Ctrl+Enter applies it as edits of
the nodes that changed. A **score** or a **roll** box wired from it is a camera: it engraves the tree, or draws it
as a piano roll (its notes as strokes of frequency over time, as a canvas hz draws them), and changes nothing. Works
that showed a tree box as a score or a roll open it as its continuum.

From code, strokes edit a tree as they edit a canvas hz: `(stroke …)`, `(move-stroke …)`, `(erase-stroke …)`, one event
of the history each, merged between branches like any edit of a tree.

- **Free time** (a tree without measures): a stroke adds a note placed with `:at`. A free tree is kept as
  `[:voice {…} [:par [:note {:at 0 :dur 1 :pitch 60} …]]]`; one written otherwise (a melody string, a
  sequence) takes that form the first time a note's time changes. A score of it shows it quantized, with its
  divisions chosen by `division!` and its names by `enharmonic!`, kept in the tree's `:quant`.
- **Measures**: a change of pitch alone is written in the note (in its melody string, if it is in one); a
  change of time re-quantizes the bars it touches, in their meter; an erased note leaves a rest as long.
  A stroke in a measured tree goes into its bar (one voice: a note on a held one joins it as a chord). With
  `:free` (`(stroke :bN :t9 pts :free)`) a note leaves the measures for a free voice of the tree
  (`{:name "free"}`), which a score quantizes on its own staff.
- **Its grid and tuning** are attributes of the tree's root: `(grid-x :bN 0.25 [4])` writes `:grid`,
  `(tuning :bN "19-tet")` writes `:tuning`. A tree is drawn in semitones (12-tet) unless it says otherwise
  (`:tuning false` is continuous frequency); a measured tree without `:grid` shows its bars.

```clojure
(box :b3 "roll" 40 300) (connect :b2 0 :b3 0)   ; a roll of the tree :b2
(stroke :b2 [[0 261.63] [1 261.63]])   ; a note c4 from 0 to 1, by code
(quantize! :b2)                    ; its free time written in measures (one event; undo goes back)
(unquantize! :b2)                  ; its notes in free time again
(to-tree! :b5)                     ; a new tree box beside the canvas hz :b5, with its strokes as notes
```

The same quantization as a box of the patch: **`quantize`** takes a canvas hz on its right inlet (its second outlet), or a tree in
free time on the left, keeps the options that come as messages (`[:meter "3/4"]`, `[:divs [1 2 3 4]]`, `[:legato 0.25]`,
`[:time :track]`…) and, on a bang, sends the measured tree — into a `tree` box, an `mt`. Only a bang sends, so the options
can be tried first, and two `quantize` boxes can write one take two ways. A tree box shows what it receives as a ghost of
itself, and writes it, as one event of the history, when it is kept (✓ keep in its header, or `(keep! :bN)`).

A `canvas hz` stays the buffer of raw frequency over time (what `transcribe` writes from a voice, a
drawing in continuous Hz): `(to-tree! :bN)` turns its drawing into a tree when it is to become a score.

## Quantization: free time as measured notation

A `canvas hz`'s strokes read as a score are quantized (`(quantize :bN)`, or a `quantize` box into a tree box, with a `score` wired from it): they become a tree of measures, tuplets, ties and grace
notes (issue [#86](https://github.com/bonuoq/kairotic/issues/86); after bach.quantize, FOMUS and Nauert).

- **The meter** comes from the buffer's bar grid: `(grid-x :bN 0.25 [4])` is 4/4, `[3]` 3/4,
  `[1.5 1.5]` 6/8, `[1.5 1.5 1]` 8/8 in 3+3+2. Without a grid, 4/4.
- **Each bar** is cut in spans (the beats of a simple meter, the dotted beats or groups of 6/8, 7/8 …),
  and each span takes the division (1 to 8, and those of its own units) that costs least: how far the
  notes are from its points, how deep the points it uses are (the beat, its half, its quarters; 32nds
  cost much), being a tuplet (a triplet less than a quintuplet), and notes lost (two starts on one
  point, a note shrunk to nothing). Two beats can go together (a half-note triplet), and a beat can be
  cut in halves (or a dotted beat in its eighths) with a division each (an eighth and a triplet of
  sixteenths).
- **Voices**: notes that overlap go to different voices, each note to the free voice nearest in pitch
  (at most `:voices`, 2 by default); notes that start and end together stay one chord. All the voices
  are quantized on the same points and written as layers of one staff (the highest first, stems up). A
  note held through another voice's triplet is not written in the triplet.
- **The notes** go on those points: chords where starts meet, rests in the gaps (a small gap before the
  next note is legato, not a rest), a tie over a barline or out of a tuplet, a grace note for a note too
  short for any point. A pitch half-way between semitones takes a quarter-tone accidental, others keep
  their cents as a text; a stroke that bends into the next note is a glissando line to it (a text,
  *gliss. ↗ +120¢*, when it bends into nothing).

At the REPL, `(quantize :bN)` gives that tree (it can be kept, edited, sent to a tree box), and options
change how it is made:

```clojure
(quantize :b1)                                   ; what the score shows
(quantize :b1 {:meter "6/8"})                    ; another meter than the grid's
(quantize :b1 {:divs [1 2 4] :merge [] :nest false})   ; no tuplets at all
(quantize :b1 {:grace false :legato 0})          ; no grace notes; every gap a rest
(quantize :b1 {:voices 1})                       ; one voice: overlapping notes cut
(qz/quantize-tree [:par [:note {:at 0 :pitch "c4" :dur 1.5}] …] {:meter [3 4]})   ; a tree without measures
```

The other options are `:chord` (how close two starts are to be one chord, 0.04 beats), `:overlap` (how
much a note may run into the next one and stay in its voice, 0.15 beats) and `:w`, the weights of the
cost (`{:err 8 :off 0.35 :cpx 1 :lost 1.5 :coh 0.5}`). `:coh` is what changing kind of division (binary,
triplet, quintuplet…) between neighbouring beats costs: a lone triplet among eighths pays it twice, a run of
triplets once, so notes played a little early or late do not become tuplets (issue #108; `0` decides each
beat on its own). A rhythm that comes back is written the same way each time: the division of the mean of its
returns is preferred for all of them (`:rep` 1 of the weights for another, `:repeat` the tolerance, 0.08 of the
beat; `:repeat false` for none). `(as-tree :bN)` still reads a canvas hz's strokes exactly, without quantizing them.

**Its motives.** With `:describe true`, what is written is described too: its motives (`kairotic.motif`, spans of
3 to 5 notes that come back repeated, transposed, in sequence or inverted, in the same voice or another) are written
on its notes, in the analysis layer: `:motif` the label on the first note of each statement and return (`"a"`,
`"b"`…), `:motif.rel` how a return is related to the statement (`"in sequence, a step higher"`). The score draws them
above the notes. On the root, `:compression` says how much of the tree its own formulas say (`kairotic.compress`,
Study 66's shortest description, coded in bits as a listener hears them, as `@kairotic/rules`' `bits.mjs` counts):
`{:bits :raw :ratio :rules [{:id "F1" :kind :figure :uses 32 :what "broken chord over 5 notes: …"}]}` — Bach's C major
prelude is said in 16 % of its notes' bits, a folk melody in 65 to 98 %. `(quant :b1 {:describe true})` keeps it for a canvas hz; `(motif/annotate tree)` describes any tree, and
`api/motif-annotate` is the same for a component.

**Choosing another division.** The quantizer guesses; when it guesses wrong, `(division! :bN t)`
gives the beat at t the next way to divide it (the quantizer's own first, then the others, cheapest
first: another division, the beat in halves, the beat with the next one). Each choice is kept in the
buffer, with the options, as one event of the history:

```clojure
(quant :b1 {:meter "6/8" :divs [1 2 3 4 6]})     ; how this canvas hz is quantized (kept in its buffer)
(quant :b1)                                      ; → {:meter "6/8" …}
(divisions :b1 2.5)                              ; the ways the beat at 2.5 can be divided, the current first
(division! :b1 2.5)                              ; the next one → kept in :fix
(division! :b1 2.5 [:merge 3])                   ; this one: n, [n1 n2] (in halves) or [:merge n]
(division! :b1 2.5 nil)                          ; the quantizer chooses again
(quant :b1 nil)                                  ; the defaults
```

The buffer's text shows them as `:quant {:meter "6/8" :fix {2 [:merge 3]}}`, and a message
`[:quantize {…}]` on the canvas hz's inlet sets them too (in a tree box without measures, its root's `:quant`).

**Meters that change** (issue [#107](https://github.com/bonuoq/kairotic/issues/107)). `:meters` gives each bar its
meter, the last one going on: `(quant :b1 {:meters ["3/4" "3/4" "5/8[2+3]" "4/4"]})`. The score says each meter
where it changes.

**Played time** (issue [#106](https://github.com/bonuoq/kairotic/issues/106), `kairotic.tempo`). What is played
freely — a take of `transcribe`, notes drawn without a grid — is in seconds (or in beats at a tempo nobody chose),
at a tempo that moves. `:time :track` finds its beats before quantizing:

1. the tempo: the beat period that explains most intervals between onsets (each onset weighs as long as its note
   lasts, and as strong as it was played: its `:vel`, or the weight of its stroke, which `transcribe` writes from
   `onset~`), with a mild preference for moderate tempos;
2. the beats: a dynamic programme (after Ellis 2007) that puts each beat where the onsets are and keeps the gap to
   the one before close to the period, so it follows rubato, accelerando and ritardando;
3. the bar: which beats are downbeats, and the pickup if the first note is not on one.

The result is a **time map** `[[time beat] …]` (beats as a quarter = 1), linear between its points. The score is
written through it, with its tempo (`:tempo`) in the tree. `(track! :bN)` finds it once and keeps it in `:quant
:time`, so the score does not change while you edit (and `division!` divides the same beats); `(track! :bN nil)`
forgets it.

```clojure
(quant :b1 {:time :track :meter "3/4"})   ; found each time
(track! :b1 {:meter "3/4"})               ; found once, kept → {:tempo 97 :beats 18}
(quantize! :b2)                           ; a tree box with a kept map: its measures written on those beats
```

**Where the bar starts.** The beat is found more often than the bar: the whole rhythm can come out shifted by a beat
or two, a pickup misread. `(downbeat! :bN t)` says that the note at t starts a bar: its time as
played is kept as `:downbeat` in `:quant`, one event of the history. Tracked, the beats are found again with that note
on a downbeat (a kept map is found again too); in beats already, the bars move so that it starts one, and what comes
before it is a pickup.

```clojure
(downbeat! :b1 2.5)                       ; the note at beat 2.5 of the score starts a bar → {:downbeat 1.912}
(downbeat! :b1 nil)                       ; forgotten
(quant :b1 {:downbeat 0.5})               ; the same by hand, with the note's own time
```

## How pitches are written: names, keys, accidentals

A pitch is written as a **letter, an alteration and an octave** (issue [#88](https://github.com/bonuoq/kairotic/issues/88)):
G# and Ab sound alike and are written apart, and a tree keeps the name it was given. `kairotic.spell`
places each name on the **line of fifths** (… Bb F C G D A E B F# C# …), where transposing, inverting and
choosing a name are arithmetic.

- **Written names stay**: `"bb4"`, `"f##3"` (or `"fx3"`), `"ebb2"` are written as they are, and `mt/pitches`
  gives them back. A name may carry `:cents` (`{:pitch "c4" :cents 50}` is a quarter tone above C).
- **Transposing keeps the spelling**: `(mt/transpose "m3" "c4 e4 g4")` is eb4 g4 bb4; by a number of
  semitones a tree moves by the interval it is usually written as (1 a minor second: c4 e4 g4 → db4 f4
  ab4; 6 the augmented fourth or the diminished fifth, whichever needs fewer alterations). Intervals are
  `"M3"`, `"-P5"`, `"A4"`, `"d5"`, `"m9"`… (`mt transpose M3` in a box). `mt/invert` around a written pivot
  mirrors names on the line of fifths too (c4 around e4 is g#4). A tree's keys move with it: `{:key "Eb"}`
  transposed by `"M3"` is `{:key "G"}`.
- **Keys**: `{:key "Eb"}` on the tree, a section, a voice or a measure (from there on): `"c#m"`,
  `"d dorian"`, `"f lydian"`, a number of sharps (`3`) or flats (`-2`), or `:none`. A major key is a capital
  letter (`"E"`), a minor one says so (`"em"`); a small letter alone (`"e"`) is a note, not a key, and the tree
  warns. The score writes its
  signature and its changes; an accidental lasts to the end of its bar (and comes back as a courtesy in the
  next one); `:key :none`, or `:accidentals :every` on the tree, writes every accidental (atonal music).
- **Notes without a name** (numbers, Hz, a canvas hz's strokes) are named by `mt/spell`, which ->mei and the
  quantizer use: near the key (the one written, or estimated bar by bar with Temperley's profiles; without
  four pitch classes to go on, or when they fit no key clearly, as a chromatic line does, C), moving well in each voice (a chromatic line rises in sharps and falls in
  flats, no augmented second where a minor third does) and stacked well in each chord (Ab C Eb, not
  G# C D#), over the whole line at once (a Viterbi on the line of fifths). `(mt/spell tree)` writes those
  names into the tree. Without `:key` the score has no signature, only those names.
- **Another name by hand**: on a selected note of a tree's continuum, `#` cycles its spelling (c#4 → db4 →
  b##3), and ⌥ (⌥+Enter, or ⌥+click on the note) shows its other names as ghosts beside it, each where it sits on
  the staff: ← → choose, Enter or a click writes it, Esc closes. A note written or moved there (a…g at the cursor or on a
  rest, ↑ ↓) is already named as the key and the notes around it ask; ⇧⌥+click on a note (or ⇧⌥+Enter) names its
  whole stretch in one key again, forgetting the names written there before. A click on the clef and key signature
  gives the tree its key (F, dm, Eb), and the field of a bar number takes a key from that bar too (3/4 Bb); the notes
  keep their names; for a canvas hz, `(enharmonic! :bN beat midi [name])`, kept in its
  `:quant` as `:spell {[beat midi] name}`. `(quant :bN {:key "Eb"})` gives a canvas hz's reading a key.
- Quarter tones take quarter-tone accidentals; for tunings by ratios, HEJI (later) builds on these same
  names.

## Lenses and optics: how a tree is read and written (#380)

A tree holds only music. How it is written on staves is a **lens**, chosen per tree box and kept in the work,
never in the tree: `(lens :b3 :open)` (the default: each voice on its own staff, highest to lowest, its clef by its
range), `(lens :b3 :closed)` (SA on a treble staff, TB on a bass one; `[:closed {:upper 1}]` how many go up),
`(lens :b3 :grand)` (a keyboard's grand staff: a voice crosses to the other staff only where it needs to, a beat at
a time), `(lens :b3 :ottava)` (up to four staves for a very wide range, with 8va and 8vb). A lens can be
**fixed** as an edition, with hand corrections by note `:id`, and a MEI's own layout comes in as a fixed lens (see
[Keys and gestures](keys.md)). The score and the MEI are written through the box's lens; `(lens :b3)` says which one it shows, and
`(ln/layout tree lens)` what a lens makes of a tree.

An **optic** is a path into a tree, to read a part of it or to change it in place, leaving the rest as it was (as
Haskell's lens or Clojure's Specter). A path is a vector of steps: `:voices`, `[:voice k]` (an index or a name),
`:measures` and `[:measures a b]` (from 1, both included), `:notes`, `:rests`, `:chords`, `[:tag :t]`,
`[:where f]` (or a function), `[:nth i]` (or an integer), `[:id x]`.

- `(optics/view t path)`: the nodes reached, in order; `(optics/view1 t path)` the first.
- `(optics/over t path f)`: the tree with each of them as `(f node)`.
- `(optics/put t path x)`: the tree with each of them as `x`.

`(tree! :b3 (optics/over (tree-data :b3) [[:voice "soprano"] [:measures 3 5]] #(mt/transpose 2 %)))` moves those
measures of the soprano up a tone, and nothing else. A melody written as a string is one leaf until
`mt/expand`.

## REPL and components

The functions are in `mt/`: `mt/transpose`, `mt/invert`, `mt/retrograde`, `mt/augment`, `mt/rotate`,
`mt/canon`, `mt/expand`, `mt/events`, `mt/notes`, `mt/pitches`, `mt/duration`, `mt/problems`,
`mt/pp`, `mt/->mei`, `mt/->strokes`, `mt/<-strokes`, `mt/schedule`, and for proportional rhythm
`mt/cell-retrograde`, `mt/cell-rotate`, `mt/cell-at`, `mt/cell-replace-at`, and for meters `mt/meter-of`,
`mt/meter-level`, `mt/indispensability`, `mt/indispensability-at`, `mt/pulses`, `mt/thin`. At the REPL:

- `(tree! :b2 [:voice …])` writes a tree into a tree box;
- `(as-tree :bN)` reads a tree box, or the tree a score is showing, or a canvas hz's strokes, as a tree;
- `(quantize :bN [opts])` gives a canvas hz's strokes (or a tree without measures) quantized into measures;
- `(quant :bN opts)`, `(divisions :bN t)`, `(division! :bN t [choice])`: how a canvas hz is quantized, kept in its buffer;
- `(quantize! :bN [opts])`, `(unquantize! :bN)`, `(to-tree! :bN)`: a tree box's free time in measures and back, a canvas hz's strokes as a tree;
- `(mei :bN)`, `(export-mei! :bN)`, `(import-mei!)`, `(import-mei! :bN)`: a tree box as MEI (with where its notes really sounded, `@tstamp.real`/`@dur.real`, and what MEI has no place for in `<extMeta type="kairotic">`), and a .mei or MusicXML file as a tree box (a file dropped on the patch too); read back, a MEI written here is the same tree (below);
- `(enharmonic! :bN beat midi [name])`: another name for a note of a canvas hz's quantized reading; `mt/spell`, `mt/transpose "M3"`, and `kairotic.spell` (`sp/parse`, `sp/interval`, `sp/parse-key`, `sp/estimate-key`…);
- `(keep! :bN)` and `(unlive! :bN)`;
- `(recipe :bN)` and `(remake! :bN)` (below).

**What the MEI of a tree keeps.** Everything: read back, it is the same tree. Notes, dynamics, hairpins, texts,
articulations and lyrics are in MEI's own notation, and a deviation in cents is the line of cents under its note, so
another program can read them. What MEI has no place for goes in `<extMeta type="kairotic">`: a `:param` and its curve,
a note's own keys. A tree the notation cannot say as it is (melody strings, `:use`, `:rtm`, sections, free time) is kept
there whole. If another program changes the notation, the notation is what is read: the music comes in with the
changes, and what only that whole tree said is not there any more. From a MEI or MusicXML made elsewhere,
dynamics, hairpins, `<dir>` texts and articulations come in too; slurs do not yet.

A component can send trees from its `:receive` and use `mt/…`. See the example `examples/claude/notation/walk.cljs`.

## Recipes: where a kept buffer came from

`(keep! :bN)` writes the tree a canvas hz or canvas is showing into its buffer, as strokes. The
buffer is plain data, but **beside it the box keeps the recipe that made it** (the idea comes from
[Rastrum](https://github.com/smoge/Rastrum), [discussion #17](https://github.com/bonuoq/kairotic/discussions/17)):

```clojure
(recipe :b5)
;; {:tree  [:voice [:measure {:meter [4 4]} …]]      the tree as it arrived
;;  :calls "(box :b2 \"tree\" 40 60)\n(box :b3 \"mt transpose 7\" …)…"   the boxes and lines upstream, as code
;;  :from  :b3}                                       the box it came from
```

- While the buffer is unchanged, `(as-tree :bN)` gives the tree itself (measures, tuplets, dynamics), not an
  approximation of its strokes.
- Once the buffer changes (a stroke drawn, a message on its inlet), the recipe is kept but marked
  `:stale`: it says where the buffer came from, no longer what it is. The header says *changed since
  kept*.
- `(remake! :bN)` writes the recipe's tree back into the buffer (one event), dropping the changes.
- `:calls` is the code of the boxes upstream, so the recipe still says how it was made after those
  boxes are deleted or changed: paste it into the Code tab to build them again.
- The work's code (Work) writes each recipe as `(recipe :b5 {…})`, after the data; the EDN view
  shows it as `:recipe`, beside `:data`.

## History

A tree lives in the work as the text of a `tree` box, so each edit is one event, with its diff, in
the branching history. A score that is showing a tree has not changed: its buffer only changes with
`keep!`, which keeps the recipe beside it. Next steps: a tree that is the whole work, with sections whose edits are diffs of the tree
itself (node by node), and scores that edit the tree directly.
