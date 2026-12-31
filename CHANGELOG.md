# Changelog

## Unreleased

- **Study 98: a notebook of acoustics by ear, *Two tones that beat*** (#650). From a beat that can be counted to roughness, to the intervals where a
  timbre rests, to a scale made of them. The second tone is tuned by ear on a strip with no numbers; the curve of roughness is worked out as the
  numbers move, and is gone along while it sounds. One page starts from Jung Hee Choi's *Tonecycle*.
- **A polyphonic `faust~` stopped while a player feeds it no longer leaves a note on.** A player plays a little ahead, so ■ or `:stop` could release a
  note before the moment it started, and it went on for ever.
- **`cac judge` hears the parallels between the melody and the bass** (#323, `@kairotic/cac` 0.33.0). In four voices the highest is taken as a melody
  given and nothing was asked of it, so its parallel octaves and 5ths with the bass went by with a ✓. Now they are said, with their unit. How
  it leaps, begins and ends is still its own. **What changes:** a passage with them goes from ✓ to ✗. Of 2,272 phrases of Bach's chorales, read by quarters,
  16 have one; one of the 270 that kept every rule of `bach-4` no longer does.
- **What you change by hand in a tree that came made stays when its layer is made again** (#650, #323). A `tree` box keeps the tree that came on its
  inlet, as it came, beside what you wrote in it. Ask `cac` for another cadence, and the ghost has the new layer with your notes on it: pitches,
  lengths, notes added or taken away, voices, attributes. Each has a pencil, ✎; ✎? where the layer now says another thing than when you wrote
  yours. Your note stays there, and a click on the sign says what was there and what is now: ✓ yours, ✕ the layer's. `(retouches :b3)` lists
  them and `(settle! :b3 0 :mine)` decides. **What changes:** ✓ keep replaced the whole tree. `(settle! :b3 :layer)` leaves the layer alone,
  and a tree that comes back to its own box, changed, still replaces it.
- **Entering a line with the engine stopped no longer empties it** (#117, #650). With ▶ off, entering a `grove @`, `lab~ @` or `patch @` forgot what every box
  held: the `cac` boxes inside were empty, and so was main on the way back. Now it is as with ▶ on: the line is shown where its box uses it, with
  what its boxes hold, and what is changed inside comes out in main. The ▶ on the tab of another line begins with what its own boxes
  hold, never with what main's did under the same ids.
- **What `cac` writes keeps the measures, the names and the tempo of what it was given** (#323, `@kairotic/cac` 0.32.0). A melody in measures came out of
  `cac cadence`, `bass`, `inner`, `partimento`, `figuration` and `imitation` without them, and called *soprano* whatever its name was. Now every voice is written
  in its measures, notes over a bar line cut and tied, and the melody and the bass given go on with their names. **What changes:** in `cac figuration`
  a voice is called by that name (`[:hold ["veu"]]`); `"soprano"` and `"bass"` still say the highest and the lowest, and what was fixed by hand stays.
  A continuo's melody is still called *melody*, and `cac prelude`, whose melody may be longer than it was given, writes as before.
- **`quantize` keeps what a voice sings** (#192): each syllable, on the first of the notes it is written in, and the voice's language. A tree of several
  voices in measures keeps them apart, where it made one voice of them all.
- **`tree-bars` and `tree-in-bars`** in the API: the measures of a tree, and a tree written in them.
- **`cac judge` goes on reading where a voice rests** (#323, `@kairotic/cac` 0.31.0). A silence in any voice where a note of the bass sounds stopped it (*a
  note out of the key, or a voice silent*), even in what `cac inner` writes. Now the voices that sound are judged, by the same rules: nothing is
  compared across a silence, a voice that comes in later does not begin the piece, and a chord is not asked to be whole of a voice that rests.
  It says which voices are silent, and in how many units (`:silent` on outlet 1). A note out of the key is now said by its name, its voice and its unit.
- **Motives that land, and leaps that adapt** (#342, #323; `@kairotic/cac` 0.30.0; Study 97). In `cac prelude`, and in `cac figuration` by motives, a voice no longer
  falls silent on a passing or an escaped note: it goes to the note of the next beat. In a phrase of figures the leaps may be of another size, the same way,
  as they are in the Orgelbüchlein when a motive comes again. Phrases of three and four beats come again as often as Bach's. The same melody and seed give another prelude than before.
- **The paper of a patch has no size of its own** (#650). It grows with the boxes on its four sides, and there is always room around them, half of
  what the pane shows: a box can be put above or to the left of the first ones, without moving the rest out of the way. What is on screen stays where
  it is while the paper grows. Places above and left of where the patch began are written below 0. Presentations keep their corner.
- **The zoom buttons are at half opacity** until the pointer is over them or the zoom changes (#650).
- **`cac prelude`: figures that make phrases** (#342, #323; `@kairotic/cac` 0.29.0; Study 97). The figures that lead a prelude now come in an order: four of
  them, one after another in one voice, that come again on other notes, as they do in the Orgelbüchlein. The box shows the phrase and frames where it
  comes; a press gives another or none, and `[:order [0 0 2 1]]` writes one. The same melody and seed give another prelude than before;
  `[:order :none]` leaves the figures without a phrase. There and in `cac figuration` by motives, a voice hardly ever says a motive twice running from the same note.
- **Zoom, one more way of moving through a patch** (#650). ⌘/Ctrl+wheel or a pinch brings the patch closer or takes it away around the pointer, and
  stops at 100 %; from there, over a `tree`, it goes on opening the tree's time, and away it takes the same steps back. ⇧⌘0 (Ctrl+Shift+0) shows the
  whole patch and, again, goes back to where you were; ⌘0 is 100 % around the pointer. The buttons in the corner of the patch do the same. Boxes are
  edited at any distance, and from far away the text of the one under the pointer is shown. The zoom is yours, not in the work, and each line keeps
  its own. **What changes:** with the patch farther than 100 %, ⌘/Ctrl+wheel over a `tree` moves the patch, and ⌘0 brings the patch to 100 % first.
- **A cursor left in a tree does not take the keys of another line** (#650). With the writing cursor in a `tree`, entering a line by its `@name`, choosing
  another tab or opening another work left the cursor behind: the first Esc did not go back up, and a letter was taken for a note. What was chosen in
  the patch that leaves the screen is now let go.
- **Study 98: a second lesson as a notebook, *A figured chorale, two ways*** (#650, #323, #342). *Vater unser im Himmelreich* is dressed by layers,
  a phrase at a time (`cac cadence`, `bass`, `inner`, `figuration` by levels and by motives), and at once with `cac prelude`. The two are heard one after
  the other, with why they differ and when each serves better.
- **Study 103, workshop: a work taken apart to be studied** (#650, #613). Bars 26 to 34 of the Allegro of Beethoven's op. 5 no. 2 as three
  exercises, each made by a recipe written as data: the bars at four levels, from their frame to the page; their leap alone, in five sizes and twelve
  keys; and the phrase, weighed by three numbers that are heard on the other pages too. It is a notebook of Study 98, for the cellist or the pianist, and
  hears the keys, MIDI or the microphone. Counted first: Study 61's reduction does not find the levels, so they are written by hand. An exercise of
  Study 81 can take the bars of a work as its material (`:source :work`).
- **Study 103: playing the silences, and the door home** (#650, #613). Two exercises from other places of the same sonata, each with its recipe.
  At the end of the Adagio (bars 39 to 44) a gesture sounds while a button is held, and what is kept is how long each silence lasted, beside how
  long it is written and who breaks it. In the Rondo (bars 158 to 168) a figure of four notes looks for the chord on which the theme returns, a
  semitone at a time: each arrow says how many ways are left, Beethoven's is shown when asked for, and then it can be improvised over the pulse.
- **`cac inner` and `cac partimento` play, in minor, the ⑥ and the ⑦ their figures say** (#323; `@kairotic/cac` 0.27.0 and 0.28.0, `@kairotic/rules`
  0.47.0 and 0.48.0), and so does a continuo's right hand. An E♭ chord in C minor could sound with a B♮ though its figures asked no accidental.
  ⑥ and ⑦ are raised in the dominant, in a leading tone's chord and where a figure says so (`5/♮3`); and, as the ascending melodic minor has
  it, the ⑥ of iv and ii in a voice that goes up through it to the raised ⑦. The box then writes the accidental in the figure of its tree. A
  note of the melody stays as it is given, a bass note without figures takes its chord as before, and `cac judge` judges as before. In minor, an
  alternative chosen by hand may be no longer there, and a realization may differ from the one the same seed gave.
- **`cac prelude`: a chorale prelude from a melody** (#342, #323; `@kairotic/cac` 0.26.0). The whole engine of Study 97 in a box: send it a melody
  and it writes the prelude under it, as the study's page does — its plan of closes, its harmony, the figures that lead the voices, the
  voices that are late. What it decides is shown and can be changed: the key, where a phrase ends, each close, each figure, or free figuration.
  A bang draws another over the same chords. `cac figuration` stays for voices that are already written.
- **`cac figuration` by motives** (#323, #342; `@kairotic/cac` 0.25.0). A second manner beside the six levels: the voices under a melody
  move with the melody's own motives, and with free links between them (Study 97's engine). Each motive is a row, with the beats where it is
  said, and a press leaves it out; a bang draws another. The melody, the principal notes and the chords stay as they are, and so does
  what the box does by levels, where it still starts.
- **A figured bass says its accidentals** (#323; `@kairotic/cac` 0.25.0). `cac bass` wrote a chord with a note from outside the key as if the
  music had gone to another key, so that its figures needed no accidental, and `cac figuration` then took its passing notes from that key (an E♮
  in C minor over D F A♮ C). Now `:local` is the key the engine found, wherever it finds one, and the accidental is in the figures (`7/♮5`),
  which `cac inner`, `partimento`, `judge` and `figuration` read. The notes added keep that key, by levels and by motives. A bass kept in a tree
  before this still says the old key: send its melody to `cac bass` again. An alternative chosen in `cac inner` over a bass whose figures
  or keys change is to be chosen again.
- **Study 102, the plan of a form** (#284, #172, #212, #650). What a work is made of, with no clock: its sections, their relations (returns,
  contrasts, grows from), what each one seeks, and their order, fixed or open. A value worked out from another section says why, and follows it
  when it is dragged. In an open order every section comes once unless the form decides otherwise, with the rules of `paths`; the ways are counted
  exactly. The plan is performed with the engine of Study 90, or laid on a `timeline`, which says what it has no place for.
- **Study 101, assist: a composition assistant wired to a tree and back** (#650, #323). A tree goes to `cac assist`, which answers on the tree itself while a melody
  is written over its bass: every breach is marked with its reason and stays written; asked, it shows what could come next, each note with
  how many ways to the end it leaves, and whole lines to the end along one criterion. Its rules and what it prefers are the text of its box.
- **Study 98: the tutorial on patterns as a notebook** (#650). *A pattern of your own*: the reader has one pattern and each page
  adds something to it, while it goes on sounding. The text holds the box's code, its numbers dragged where they are read, and
  buttons write in it round what the reader has. Two topics of the help are pages, read from the app's catalogue and not copied.
  The notebooks over a patch are now kept in the browser: loaded again, they are where they were left.
- **Study 97: a whole chorale and its plan of keys** (#342, #353). A second page has all the phrases of a chorale one after another, as in the Orgelbüchlein. A map says on
  which chords each phrase can close and how often Bach closes so on that note; the harmony goes from one close to the next and turns at a chord that both keys have, with one bass and voices
  over the joins. Counted first: the plan has no memory of its own, the melody carries it. The voices move with one stock of motives and one countermotive
  for the whole chorale, also under the last note of each phrase, and in the key each chord is in; a beat can be chosen and fixed.
  A leap goes on with a line that was left, as in Bach, and a beat says which; and the voices together hardly ever make an anapest, on the page of one phrase too.
  The keys a melody can be read in are offered, each with its weight in Bach and its why, on both pages; and a chorale in minor can end in its relative major.
  The alto and the tenor can be late to a chord, with suspensions and held 7ths about as often as Bach's, each named in the score, over the same melody, chords and basses.
  The figures can have double neighbours, appoggiaturas and 7ths by leap, about as often as in the Orgelbüchlein, over the same chords and basses.
  A piece has a few figures with their exact intervals, from its own melody, from Bach's preludes or written by hand (`xxxx 1 -1 -1 -1`), and the alto and the tenor go where they lead; each says on how many beats it could go.
  Where figures lead, a voice comes back to the note it left about as seldom as in Bach; with none, all is as it was.
  The chords that the voices make inside a beat are named, on the page and in the score, and come about as often, and of the same kinds, as in the Orgelbüchlein, over the same chords and basses.
  Each beat can go in three, four or six, with the same motives, and the patterns of its voices can be written by hand (`x--xx- 3, x--x-- 1` is a siciliana); in three and six the score is in a compound metre.
  The melody keeps its eighths: they are heard, written and read into the motives, and the chord under two of them has both, the first or the second, as often as in Bach or as you choose.
- **Study 100, gesture** (#719, #284, #650). A piano part written in six signs of our own, and electronics that listens to how they are
  played. The player teaches each sign with a few takes; a gesture is named by the nearest, with its why; what the sign leaves free
  (how loud, how high) is what the electronics responds to. In each moment of the piece it listens, accompanies, answers, contradicts or
  leads, a role given as data, changed by hand while it sounds, or chosen by itself. Takes and performances are kept whole, with their sound.
- **Study 99, a mixed score** (#217, #650). Half a minute for cello and electronics, one tree on three staves over one time:
  the notes with dynamics, cents and extended techniques, what the bow does, and the electronics as sound objects over the
  spectrogram of what they make. A curve dragged is heard while it is held; each sign is an entry of EDN, with its strokes
  and its sound; its MEI reads back as the same tree.
- **Nothing of a tree is lost in its MEI** (#217). A hairpin, a dynamic or a text standing between the notes, a curve of a
  parameter (`:param`), a deviation of +30 cents, a chord's dynamic, and trees written with melody strings, `:use`, `:rtm`,
  sections or free time did not come back from the MEI as they were. Now `(mei :bN)` read back is the same tree. If another
  program changes the notation, the notation is what is read. A tree in free time comes back in free time, no longer
  quantized. From a MEI or MusicXML made elsewhere, dynamics, hairpins, texts, articulations and cents come in too. A
  mark with `:at` is drawn where it says, and a two-voice MEI written here no longer opens with a fixed lens and new
  `:id`s.
- **An example work: *One sound, two ways*** (#382). One low E and its harmonics: a Mongolian throat singer, or a jaw harp,
  draws a melody from them, and an ensemble shares them out until they are one timbre, as at the opening of Grisey's
  *Partiels*. Drag a harmonic of the melody or how loud each one is, and both scores follow; `drift` stretches or
  compresses the series, and is heard and drawn; `spectrogram~` shows what sounds under what is asked for. Its README (English and Spanish) says what it simplifies of each music.
- **`spectrogram~`, a sound over time (@kairotic/analysis 0.10.0).** Time goes to the right over `beats` pulses (a bang on
  its right inlet is a pulse, as in `phase`; `:reset` starts at the first one), pitch goes up from lo to hi Hz (a log axis
  as in `canvas hz` and `spectrum~`, linear in Hz with `lin`), and it is darker when louder. It draws with a new shape,
  `[:image {:x :y :w :h :src}]`: a PNG used as a mask in a palette colour, so it follows the theme and carries no markup
  (#650: what was written and what sounds, side by side).
- **What is pressed in a `cac` box is written in the work** (@kairotic/cac 0.24.0, #323, #650). A cadence, a bass, an
  alternative, another realization, a level, a voice held, a note fixed or a measure kept were lost with ■, on closing the
  work and when the box's text was rewritten. Each press is now a step of the history, in the box's data: ⌘Z undoes it, and
  ■, a copy, the Code tab and a link keep it. It is kept with the melody or the bass it was chosen for, and is not applied
  to another; what comes by a line is played and not written, as with a knob. Inside a sub-patch it is still only
  heard (the app says so). For components: `:hand` in `:receive`, `[:keep d :hand]` and `:on-data`
  ([Writing a component](docs/writing-a-component.md)).
- **@kairotic/faust-units 0.1.6: `en.asr`, `fi.resonbp` and `os.phasor` as boxes.** The patch view of a faust~ knew
  `en.adsr` and `en.ar` but not `en.asr`, so the sounds of *One line, two ways* opened only in part as a patch (what
  it did not know stayed a box of code; the sound itself was right, Faust compiles the code). With these three, every
  sound of the example works opens whole as a patch, and `tests/works.mjs` checks it. `ma.PI` was already one.
  @kairotic/analysis 0.9.6 pins the new faust-units; @kairotic/melopoeia 0.8.3 changes only its number, so that npm's
  trusted publishing is confirmed by a release from GitHub.
- **An example work: *One line, two ways*** (#382). One line of sixteen long notes, broken into short ones as a lute strain
  of Dowland's time is, and filled as a Javanese gamelan fills its skeleton, on one clock. Drag a note of the line and
  both musics and both scores follow; more short notes in each long one slow the line down, as *irama* does. Its README
  (English and Spanish) says what it simplifies of each music.
- **A canon that enters inside a measure is drawn as it sounds** (#650). With `mt canon 2 7` in 4/4, `score` and `tree`
  drew both voices starting together, and `score` a staff too many. The comes now waits on its rests, its notes barred
  again and tied over the bar lines. Only the drawing changes; a comes with a tuplet across a bar line, or with grace
  notes, is still drawn as before.
- **Study 98: a lesson as a notebook, *From a tune to a prelude*** (#650, #323). Eight pages over one patch: a tune, how it
  ends, a bass, the voices between, a continuo, the notes that run, a rule broken, a tune of your own. What is chosen
  in one layer stays, and the layers under it are redone, by the `cac` boxes. A page may name the boxes it shows
  (`:boxes`), and a notebook the limits of its numbers (`:limits`). Its Stop no longer undoes what was chosen in a box.
- **`(presentation {:b2 [0 0] :b7 [0 260]})`** (#650) presents those boxes there without writing anything in the patch, so
  one line can be shown in several ways. `(presentation)` and *Present* are as before.
- **Study 98: an exercise on a page of the notebook** (#650, #613). An exercise of Study 81 may take its notes from a line
  of a work (`:source :line`): the reader plays the second voice of the canon, as they have left it, against the patch.
- **Study 98: a notebook to learn with** (#650). Pages of text over the lines of one work: a note dragged, a tempo moved in
  a sentence or a function rewritten on one page changes every other. Six pages, for a musician new to Kairotic, hear,
  play, transform and give a sound to the same line. What to do next is offered with its why, never imposed. Three more
  (`patch.html`) are over a real patch, the app in a frame beside the text: a number dragged in a sentence is a number of a
  box, and a note moved in the patch goes with the reader to the next page.
- **A plan's transition `:by :hand` with a `:when` is offered, not taken** (Study 83; #614). It used to move by itself.
  `open` says which ways are offered, and a plan's tests can expect them (`:offers`). One reader (`studies/_shared/live.mjs`)
  now takes the holes of an exercise, of a box and of a line.
- **Study 94: how much moves is a level** (#731, #353), from 0, the principal notes, to 5, two voices or more with
  sixteenths, for a whole phrase or one a quarter; at level 2 as many voices move as in Bach's chorales (1.12 a quarter,
  over 439 phrases left out). The engine also hears the notes a voice brings inside a quarter and its silences.
- **Study 94 redoes a bass without alto and tenor from where they stop** (#731). Its beginning is kept up to the
  quarter where the voices cannot go on (or the one before), the rest taken from a bass of the phrase that worked, or
  drawn anew by the bridge; the original stays and the redone bass is shown under it, saying what it keeps. Over 80
  phrases, 648 of 876 basses without voices are redone, keeping a median of 38 % of the original.
- **Study 94 no longer holds the page while its engines write** (#731). Each engine writes in a Worker of its own
  (`studies/94-figured-bass/aside.mjs`, the way of cac's `aside.mjs`), all four at once; each column shows as its engine
  is done, and another phrase stops what was being written. On one phrase the longest stall went from 5.3 s to 57 ms.
- **`?work=<id>` opens an example work already made** (#382). Kairotic Pages makes the example works on every deploy
  (`examples/works/make.mjs` into `works/<id>.kairotic`), and a link such as `?work=canon` opens one as a new solo
  work with its whole history, as *Open a file…* would. A topic's example works are links that open them.
- **Study 94: the figuration shared among all the voices** (#731, #353). Who moves on each quarter is settled first, and
  then what each voice plays, hearing the others. Six sharings are proposed, one counted on Bach's chorales (a voice with
  a 3rd to fill, above all; the voices do not take turns), the rest first proposals; any voice can be fixed to move, to
  hold or to play a figure, on any quarter. The principal notes and the chords stay as they are.
- **Studies 89 and 93 go down one ladder** (#731, #353). A step of Study 89's core may bring its own `:search`, for what
  cannot be chosen without looking to the end, and Study 93's mould, skeleton, rhythm and figures are now steps of that
  core. `told` says the core's trace in the common form of Study 91, which reads the chorales through it. Both choose what
  they chose. (One count corrected: a pin kept against a rule is now counted among what remains.)
- **Study 89: the melody is heard with its eighths** (#731), as Bach writes it, dotted quarters and sixteenths too; it
  sounded a note a quarter. The eighth after a dotted quarter is now drawn as well. The engine still reads the quarters.
- **Study 89 can be told its phrases are a passage; Study 94 tells it so** (#731). With `:passage true` in its
  `:given`, Study 89's last phrase need not close on the tonic (`cadence/last-in-tonic`); a whole chorale, the default,
  still must. Study 94 gives it each phrase alone, which it took for a whole chorale, so every half cadence was refused:
  19 phrases of 80 had no cadence and the Elaboration column stayed empty. As passages the 19 have their basses, and
  alto and tenor fit under the first in all of them.
- **`cac figuration`: the notes between the principal ones, in every voice** (#323, #731; `@kairotic/cac` 0.23.0). It
  takes what `cac inner`, a continuo, `cac partimento` or `cac bass` wrote, and figures it in six levels, from the
  principal notes alone (0) through as much as in Bach's chorales (2, where it starts) to sixteenths (5). Under the
  levels, who moves: a cell a voice and a quarter. A press fixes one to move or to hold, ⌥+press shows its figures and
  those a rule refuses, with why; a voice can hold throughout (the melody does, from the start), a measure can stay as it
  is, and each measure can have its level. The principal notes and the chords never change. Each note added says which
  figure it is (`:figure`, in the analysis layer), and every other cac box reads the principal notes under it. The engine
  is Study 94's, bundled into the package. A press on a component now says whether ⌥ was held (`:alt`),
  and `:receive` gets the box's `:text`, as its view does.
- **`cac cadence` and `cac bass`: from a melody to a figured bass** (#323, #731; `@kairotic/cac` 0.22.0). `cac cadence`
  shows how a phrase may end, a row a type of cadence, with its chords and what it costs beside the one recommended; the
  one chosen goes out as the bass's last notes, figured, and what does not fit is said with the note that prevents it
  (`[:cadence :half]` asks for one). `cac bass` writes whole figured basses inside that cadence, a row each: the bridge's,
  counterpoint, a schema of the partimenti, a figure, a prepared 7th; each says whether it takes `cac inner`'s alto and
  tenor, a continuo, or both. It needs no cadence first: a melody alone takes the recommended one, `cac bass half` asks
  for a type, `[:cadence :any]` shows a bass for each. A cadence written by hand, as the bass's last notes, is kept as
  it is. A phrase is a fragment unless `[:passage false]`. The engine is Study 89's, bundled into the package
  (`packages/cac/tools/elaboration.mjs`), and it computes in a Worker, so the page goes on meanwhile. What a box shows
  when a task ends is now drawn with the engine stopped too.
- **Study 94: the figuration of a bass already chosen** (#731, #353), the last of its layers: principal notes, figures,
  filling, figuration. Study 93's figures, and the octave, are played between the bass's notes in eighths and
  sixteenths; the notes, the chords and the filling above stay as they are. One proposal for each of six movements, in
  the style of Bach's basses (counted, Study 63's tables) or of Study 93's three; every quarter opens to show what it
  can carry and what a rule refuses, and either can be fixed. Styles and movements are data (`figuration.edn`).
- **The example works are EDN** (#382). Each work is `examples/works/<id>.edn`: its title, its branch and its steps,
  each step a list of gestures (`[:box "tree" 60 50 :as :tree]`, `[:wire :tree 0 :score 0]`, `[:drag-number :gain 0 24]`)
  with its why in English and Spanish; One round, two ways writes its patch as Clojure for the REPL (`[:repl (box …)
  (connect …) :until …]`), and takes its components and its sounds from the files beside it (`#work/text`, `#work/edn`).
  `make.mjs` reads them with the app's own reader and does them with `hands.mjs`, the only JavaScript left; the works
  it makes are the same as before. `tests/works.mjs` also checks that each gesture is a hand there is and that a box is
  named before it is used.
- **A continuo in the cac boxes** (#323, #731; `@kairotic/rules` 0.46.0, `@kairotic/cac` 0.21.0). A keyboard's right hand,
  two voices, under a melody that is free above it, as Study 94 fills a figured bass. Where `cac inner` finds no alto and
  tenor it offers one in a row, with how many warnings it has, sent only when it is pressed. `cac partimento` writes one
  in `[:style :continuo-2]`, hearing the melody. `cac judge` reads a tree in that style by its rules, and says its
  warnings apart. No default changes. A voice named `melody` is now the melody for these boxes, wherever it lies; else
  it is the highest, as before. (The studies' copies of `rules.mjs` follow the package.)
- **Study 89: moulds of dissonance, a fifth source of step 2** (#731). Eight prepared 7ths as data
  (`engine/moulds.cljc`: ii6/5, V6/5, IV6/5, V4/2, V7, ii7, ii4/2, IV7), with how often Bach writes each, where and in
  which voice (463 in 1 832 calibration phrases, `tools/moulds.mjs`), and IJzerman's cadence where his appendix II has
  the same 7th. Each is placed under the soprano before the cadence; its line writes which voice holds the 7th, and
  step 4 holds it in the alto or the tenor where neither the soprano nor the bass does. On 12 held-out chorales the
  engine chooses a mould's line in 8 of 70 phrases; the voices hold a prepared 7th in 27 of 67 (26 before): the gain
  is the choice, not the count. A chorale takes 68 s in Node instead of 45.
- **Undoing a change at once reaches the sound.** A box's text changed and undone within a moment (30 ms, longer when the
  page is busy) went back to the old text while the box went on with the new one: a `metro 100` that ticked every 150.
- **An example work that brings many things together: *One round, two ways*** (#382). One round of twelve chords, played
  as Shona mbira music plays it and as a jazz quartet does, on one clock: three components of its own, patterns, sounds
  in Faust inside two `lab~ @`, a knob from one music to the other, and two scores written again when a click turns the
  round. Its README (English and Spanish) says what it simplifies of each music. `examples/works/hands.mjs` can write
  in the REPL. The other works and the app do not change.
- **Study 94: the continuo offered where a chorale has no voices, and the right hand above the melody said as what it
  is** (#731). Where `bach-4`'s alto and tenor do not fit under a bass, the page says so and offers to fill it as a
  continuo there; it fills it only when that is clicked. A continuo's right hand above a free melody is no fault: it
  is said in grey, beside the warnings, not among them.
- **Study 97: headless motives** (#342, #353). The motive and its countermotive can begin a sixteenth after the beat, without their first note, held from before or after a rest, as 12 % of the figures do in the
  Orgelbüchlein: there it is most often the motive's three last moves.
- **Study 97: dactyls rather than anapests** (#342, #353). As in the Orgelbüchlein, about two for each anapest (before, one for every two or three). What shares the sixteenths is now a voice that begins one
  after the beat, held from before or after a rest.
- **Study 97: free links between the voices, and the sixteenths shared** (#342, #353). Between one motive and the next, two voices move freely
  and fill the four sixteenths between them; a note said again is one longer note; and the voices seldom say all the same again on the next beat (3 % of the beats where the chord stays, as in the
  Orgelbüchlein; before, 21 %).
- **Study 97: a motive and its countermotive** (#342, #353). A second voice moves with the motive on most beats, all through the phrase
  with one rhythm and one shape, taken from the phrase itself. The two are invertible at the octave, and the page says on how many beats each countermotive can go under the
  motive and over it. Two voices move on 86 % of the beats, where Bach has two or more on 85 % in the Orgelbüchlein.
- **Study 97: the voices' figuration is varied** (#342, #353). The motives come from every part of the phrase, not only from its
  beginning, and a beat has one of five rhythms, not always four sixteenths; a held note is tied. As varied as Bach, by count:
  in seven beats of a voice, 2.7 rhythms and 5.2 rhythms and shapes, where he has 2.2 and 4.9. Each motive can be left out, and the voices can also rest
  for some beats or run in sixteenths.
- **Study 97: the other voices move with the phrase's own motive** (#342, #353). Its first notes, in sixteenths, pass from voice
  to voice between the notes they already have, one voice at a time: the rhythm is kept, the shape nearly always, and the
  intervals are free, as counted in 39 preludes of Bach's Orgelbüchlein. Each beat shows the other figures it could have, and
  the one chosen stays. They can also stay still, as before.
- **Study 97: the harmony goes by the figuration's beat** (#342, #353). Where the line runs, a chord may last a quarter, and
  the page recommends how many chords there are from what is placed, as counted under the long notes of nine of Bach's
  chorale preludes; the number can be changed, and there is a way back to it. The line can also go sixteen times quicker,
  in sixteenths. A 7th chord may leave its 5th out, so more ways have voices, and only basses that an alto and a tenor can
  go with are drawn: with one statement, no fault in 93 % of 841 cases; a phrase filled with quick statements has voices in 100 %
  (eight times) and 93 % (sixteen) of 101 and 89 phrases, one in four or five with a fault, which the page says. Between linked
  dominants the leading tone may fall to the next 7th. Study 96's score writes
  sixteenths, and beams eighths and sixteenths.
- **Study 97: the bass is a step of its own** (#342, #353). Each chord of a chorale prelude's phrase takes its root, 3rd,
  5th or 7th in the bass, as often as counted in Bach's Orgelbüchlein or in his chorales (`bass.edn`), and a 7th there falls
  a step. Every bass is counted; a chord shows the ones it could have, and the one clicked stays. Dominant 7ths, never in
  their 2nd or 3rd inversion before, are now in 32 % (Bach's preludes, 43 %). Voices with no fault round a line go from 73 to
  84 % of 855 cases. Study 96's voices take a chord with its bass given, with the same results.
- **Study 97, a chorale's phrase in whole notes among its own melody** (#342, #353): a first step towards chorale
  preludes. The melody again, four or eight times quicker, as it is or upside down, over the long notes or under them: a
  map of where it fits, ★ where it resembles the work most, with why. The quick line turns the harmony under the note that
  is held, or keeps to the harmony there is. Every way of chords is counted, by the steps of Bach's chorales. Counted on
  429 phrases kept out: the likeliest harmony goes back to the chord it has just left 24 % of the times with no line, 13 %
  with the line all through (Bach, 17 %). Study 96's voices and score take what this one needs, with the same results.
- **Study 96, a modulation under a given melody** (#731, #353). A map of the melody against the keys it can close in: each
  door is a chord read again, over Study 95's moulds. Every way is counted; the chords around a door can be changed one by
  one, their number moved, and several put under one long note. Set as a chorale or as an accompanied melody. Under 593
  phrases of Bach that modulate, a way is found for 384, and in 79 % of these a door is where Bach has his (65 % at
  random). Study 95's steps, bass and voices take what this one needs, with the same results.
- **Study 95: the ways through an enharmony, after IJzerman** (#731, #353). Beside Reger's ways, those where a chord is
  read again as what it sounds like in another key: the dominant 7th and the augmented 6th, the diminished 7th, the
  augmented triad. 18 moulds that can be switched off, 20 examples of his chapter 9 as data, every way counted exactly;
  the score writes the chord twice, once for each key.
- **Study 95, modulation: the ways from one key to another, after Max Reger** (#731, #353). His 100 examples as data
  (`reger.edn`, progressions in our notation), and an engine on Study 91's contract that counts every way made of the
  chords he puts one after another and of the chords he reads in two keys, and offers them in the order of his habits,
  not of their length. Each chord shows what else it could be and how many ways that leaves; one fixed redoes the rest,
  and what Reger never does stays with ⚠. Four voices let a way be heard. Nothing changes in the
  chorales.
- **Study 94: a figured bass filled as a chorale or as a continuo** (#731). Each bass can be heard not filled, as a
  chorale (alto and tenor by `bach-4`, as before) or as a continuo: two voices over the bass, a keyboard's right hand,
  by cac partimento's engine (`fromNotes`) in two styles kept as data (`continuo.edn`): `continuo-3` realizes without
  the rules for the end of a work and of dissonance, which these phrases' basses seldom leave room for (108 basses:
  1 realized with them all, 107 without); `continuo-strict` says where the realization breaks one. The melody stays
  free above it, the right hand under its lowest note where it can; what it does against the melody (the leading tone
  doubled, octaves or fifths in a row, the melody's notes outside the chord, the right hand above the melody) is said
  as warnings, marked in the roll and listed, not refused.
- **Study 94: a second listening deck, deck 1 with its letters reversed** (#731). The same ten trials in the same
  order, each one's A now its D, to tell whether the ear followed the bass or the order of hearing (in deck 1, A was
  never chosen). `deck.edn` holds the decks in order; the page opens the first not finished, and another can be chosen.
- **Study 94: a blind listening deck, fixed before it is heard** (#731). Ten phrases of the melodies; in each, the
  first figured bass of every engine, the melody and the bass alone, as letters balanced across engines; the question
  which is the most convincing. Answered in order, kept in the browser; whose each bass was is shown, and the choices
  can be downloaded as EDN, only after the last trial. The deck is data (`deck.edn`).
- **Study 89's tools are Clojure** (#731). The scripts that count the tables, read the catalogue and measure each
  step (`tools/*.cljc`) are compiled by Squint as the engine is, to the `tools/*.mjs` that run in Node; they print the
  same numbers and write the same files. `studies/_shared/compile.mjs` compiles a study's `tools/*.cljc` when asked
  (`tools: true`), and CI checks them with the rest.
- **Study 94, figured bass: a challenge for the engines already here** (#731, #353). Under a melody that is not Bach's, or a
  held-out chorale, four engines each offer up to six figured basses with their why, as entries of Study 91's contract:
  the bridge (Studies 63 and 76), Study 93's skeleton judged by partimento (figures from the Rule of the Octave) or by
  counterpoint (figures from the bridge, held to the skeleton's notes), and Study 89's steps 1 and 2. Each is drawn and
  heard with its figures, with alto and tenor by `bach-4` where they fit; *blind* names the engines A to D. The engine
  and its measure are Clojure (`engine/*.cljc`), the melodies EDN.
- **Study 93's skeleton no longer judges a given melody by the rules of its own line** (#731). Writing a bass under a
  melody, only the rules between the two voices (`dissonance`, `parallels`) look at the melody; before, a leap the melody
  could not help ruled out every line under it. Partimento now allows Bach's bass in 18 of 70 held-out phrases (before
  13); counterpoint's lines do not change. In Study 89 the skeleton's lines are found under 67 of the 70 (before 66),
  alto and tenor fit under one of them in 46 (before 50), and one is chosen, as before.
- **`cac judge` judges what `cac partimento` writes by the style it was written in, too** (#323, `@kairotic/cac` 0.20.2).
  `cac partimento` writes its style at the root of its tree (`:style`), as `cac inner` does; asked for another style than the
  usual one, what it wrote was judged by rules it had not been written by.
- **`cac judge` judges what `cac inner` writes by the style it was written in** (#323, `@kairotic/cac` 0.20.1). `cac inner`
  writes its style at the root of its tree (`:style "bach-4"`), which is kept with it, edited or not; `cac judge` reads it
  when it is given no style of its own, where before it judged by `chorale-4`, stricter. Any other tree is judged as it
  was. `cac judge` now shows the style it judged by, and says it on outlet 1.
- **`cac inner`: the alto and the tenor between a melody and a bass, as alternatives** (#323, `@kairotic/cac` 0.20.0). A
  tree of two voices in (the highest the melody, the lowest the bass, its figures obeyed); in the box, up to six ways to
  fill it, a row each: its two lines drawn, what it is like, what it costs beside the one the style recommends (★). A
  press on a row sends it to the tree box, a ghost with its why until it is kept; a bang the next, `:any` any other
  valid one. They are chosen to differ from one another, and none breaks a rule for `cac judge` in the same style
  unless there is no other (then ⚠ and which). Where nothing fits, it says at which note and why, and whether there is a
  way without the figures. The engine is `@kairotic/rules`' `fromOuter`, unchanged, in the style `bach-4`; the
  alternatives and their whys are a new module, `inner.mjs`.
- **Studies 91 and 93 in Clojure, compiled** (#353, #731). The contract of `docs/engines.md` (`engine/contract.cljc`) and
  Study 93's engine (`engine/*.cljc`) are written in Clojure and compiled to `.mjs` by Squint, as Study 89's engine is;
  the page loads the compiled file and interprets nothing. What they export keeps its names and shapes, and they say the
  same as before, compared with the JavaScript they replace: 871 calls to the contract, and 3,744 runs, trees and scores
  of Study 93, their costs and whys included. Writing every line for a tetrachord takes about a third longer. One build
  serves the three studies (`studies/_shared/compile.mjs`), and CI checks them all.
- **`cac judge` reads the figures `cac partimento` writes** (`@kairotic/rules` 0.45.1, `cac` 0.19.4, `melopoeia` 0.8.1).
  The analysis writes a chord in full, 6/5/3 or 6/4/2, and in four parts the engine knew only 6/5 and 4/2: the figure
  was ignored, and a realization with either could be judged against the rules it had been written by. Both are now read
  as the chord they are, also in a bass sent to `cac partimento`, where a 6/5/3 was passed over. An augmented 6th asked
  for (+6/4/3, +6/5/3) keeps its sign in the analysis.
- **Study 89: Study 93's skeleton writes basses for step 2** (#731, #353). A fourth source of lines: the rules Study 93
  writes its skeleton with (counterpoint canon-2, partimento-1 with the Rule of the Octave) write the bass note against
  note under the soprano, inside the cadence step 1 chose, and the bridge chooses the chords over it. Study 93's
  skeleton now takes a melody of any length given above (`givenOfLine`, the cheapest lines by a beam, `bestLines`);
  the tetrachord's counts are unchanged. On 12 held-out chorales: voices fit under a skeleton line in 50 of 70
  phrases; it is the cheapest once.
- **`cac partimento` keeps the bass's rests** (`@kairotic/cac` 0.19.3). It read only the notes, so the realization
  began at 0 with its notes one after another, out of step with the strong beats it had been written for. Now where the
  bass rests — before its first note, between two, after the last — every voice rests, and a note held across a rest is
  struck again after it. The voices also end with the bass's note when that is no whole number of units (a dotted
  quarter over a unit of a quarter). The count and the choices are the same as before: the rules still join the chords
  on either side of a rest as if nothing came between them. `cac judge` reads each voice where the bass's notes sound,
  so a bass with rests is judged in its place. A bass without rests is realized as it was.
- **Study 93: a tree of what can be chosen, and styles that recommend** (#353, #731). The page draws the four levels as
  a tree: the branches of each (moulds, skeletons, rhythms, diminutions), each with its notes, heard with ▶ and chosen
  with a click, and the next level grows from it. Three styles in `moulds.edn` (Dowland and his time, partimento, florid
  counterpoint after Fux) say which branches they recommend, which rules write the skeleton and what each figure costs;
  what they do not recommend is still offered, and each of these can be changed on the page. The choices are kept in
  order as Study 89 keeps them; going back to one and choosing again makes a branch.
- **Study 93: tetrachord — a voice for four notes going down, on four levels** (#353, #731). The first engine written
  on the contract of `docs/engines.md` from the start: a mould, a skeleton (suspensions included), a rhythm and figures
  of diminution, in six modes, for a tetrachord in the upper voice or in the bass. The skeleton is judged by the rules
  of counterpoint and by those of partimento, both of `@kairotic/rules` and unchanged; Study 64's figures are data
  (`moulds.edn`), checked against its functions in 884 cases, and serve either voice. Fixing a place makes again what
  lies below it; what breaks a rule stays with its warning. The first style follows Ornithoparchus (in Dowland's
  translation) and Morley; no music was counted for it, and its weights are the ear's.
- **`aoidos de`: German sung (#536, @kairotic/melopoeia 0.8.0).** A German text is timed as a `text` box times it
  (a quarter a syllable, its stressed syllables on the strong beats) and its melody written by aoidos in a major or
  minor key (`[:key :G]`, the default; `[:key :em]`), in a style that is data: `styles/chorale.edn`, counted by
  `studies/_shared/chorales/tools/style.mjs` from the sopranos of Bach's chorales with the words he set (Study 74's
  fit; calibrated on 978 phrases, measured on 1073 others: a written note's log-likelihood −1.52 a choice, against
  −2.26 with aoidos's own weights). Counted first: the stress asks little of the pitch in the chorales (a hymn's tune
  serves every stanza; its stress is the meter's), so the new soft rule `stress-height` (a stressed syllable lower
  than the notes on either side costs) is off unless `[:stress]` turns it on, with the weight the chorales give it
  (decided by the maintainer). `styles/` travels in `assets/languages.mjs` (`STYLES`).
- **`sing~` sings German (#536, @kairotic/melopoeia 0.7.0).** `lang/de-phonemes.edn`: how a German word is sung,
  read whole — a vowel long or short by what follows it, an unstressed e a schwa (the stress engine's classes say
  where), b d g voiceless at a syllable's end, ch as k, x or ç by its place, s voiced before a vowel, st and sp ʃt ʃp
  at a word's start, -ig ɪç —, in two pronunciations: `sung`, the stage's (Bühnenaussprache), the r rolled and -er
  ər, the default (decided by the maintainer), and `spoken`, the r after a vowel vocalized. Thirteen sounds added to
  `lang/ipa.edn` (ɪ ʊ ʏ ø œ ə ɐ f v ʃ x pf tʃ). A `text de` tree into `sing~` sings it.
- **`aoidos` sings Japanese, in Koizumi's scales (#536, @kairotic/melopoeia 0.6.0).** `aoidos ja` writes the melody
  of a Japanese text (Bashō's haiku: 4,388,385,324 melodies in the in scale on E) by Tokyo's pitch accent, as Study 74
  does with Study 77's engine: the scales (`scales.mjs`, `systems/japanese.edn`, Study 77's) move into the package;
  `[:scale :in :E]` (in, yo, minyo, ryukyu, by pure fifths or `:equal`), a church mode too. Its tree goes to `sing~`,
  which sings it. Counted as Study 74 counts (`tests/melopoeia.mjs`).
- **`sing~`: a tree with lyrics, sung by a voice (#536, #467, @kairotic/melopoeia 0.5.0).** Step 5 of melopoeia.
  Study 75's formant voice moves into the package (`phonemes.mjs`, `tract.mjs`, `voice.mjs`, `dsp/voice.dsp`,
  `dsp/noise.dsp`, `lang/ipa.edn`): the tree of `aoidos`, of a `text` box or of any score with syllables in, each
  syllable (or mora) its phonemes in a pronunciation of its language (Greek attic or koine, Japanese sung or spoken),
  rendered at once at the tree's tempo and kept as a buffer; `:start` sings it, `:stop` stops it, and the box shows
  the syllable sounding and its phonemes. `[:pron]`, `[:voice :alto]`, `[:bpm]`, `[:vibrato]`, `[:ring]`, `[:noise]`.
  The phonemes and the curves are Study 75's and 77's, frame by frame (`tests/melopoeia.mjs`). A voice in real time
  is a step of its own (decided by the maintainer).
- **`aoidos`: a text sung, as a box (#192, #536, @kairotic/melopoeia 0.4.0).** Step 4 of melopoeia. Study 74's engine
  moves into the package (`assets/aoidos.mjs`, its Greek system `greek.mjs`; `@kairotic/rules` given to it, not
  copied): an Ancient Greek text in (a string, or a `text` box's tree), its melody out as a tree, written a beat at a
  time within its hard rules and weighed by the accent, in the style learned from Mesomedes and the Delphic paeans.
  The most likely melody first, bang draws another (with its seed), `:best` the first again; a Greek tonos and its
  genus, or a church mode; the accent rules a syllable's melody does not keep are its note's `:why`; on the right how
  many melodies the rules allow. Counted as Study 74 counts (`tests/melopoeia.mjs`).
- **A score marks in red the notes `cac judge` finds wrong (#536).** With its analysis shown, a note with a `:why` and
  no cost is red at full strength, its why on hover, as a clash of prosody is (decided by the maintainer).
- **A score marks the clashes of prosody (#536, @kairotic/melopoeia 0.3.1).** With its analysis shown, a note with
  a `:why` and a `:cost` (new in the analysis layer, which `prosody-annotate` writes) is red, the stronger the more
  it costs against the others, its why on hover, as the maintainer chose. A `:why` with no cost (`cac judge`'s) is
  drawn as before. The `prosody` box shows each kind of clash in the tree with its weight, to drag; a kind
  weighed 0 stays there, to drag back up.
- **`prosody`: where a sung text and its meter clash, in the app (#536, @kairotic/melopoeia 0.3.0).** A box of the
  package: a tree with lyrics in (a `text` box's, a chorale's), the same tree out with each clash's `:why` and cost
  on its note (the analysis layer, as `cac judge` writes a broken rule), and the clashes on the right, each with its
  rule. The weights are the language's (`:prominence` of each class, `:pairs` of each kind of clash); a message
  (`[:pair :C :F 0.5]`, `[:prominence :S 2]`, `:reset`) or a drag of a weight in the box changes them, and the tree
  is judged again as it moves. The api v1 gains `sung-syllables`, `prosody-claims`, `prosody-rules` and
  `prosody-annotate` (new in `mt`), and the package's module `weights(id)`.
  Also fixed: `text` no longer keeps a meter it refused (`[:meter :iambic]` on German), which made every text after it
  an error.
- **`text de`: German read from a text (#536, @kairotic/melopoeia 0.2.0).** `de.edn` gains how a word is cut into
  syllables (the old spelling of the chorales' edition: Chri-sten, zu-rü-cke, käm-pfen) and the rules its stress and
  classes follow (the ones the chorales' words were classed by, now as data), which `stress.mjs` reads. Against the
  chorales: 98.9 % of the sung words cut as the edition prints them, 99.8 % with the same classes. `text de` sets a
  text a quarter a syllable in 4/4, each line with an upbeat or without, whichever puts more of its prominence on the
  strong beats (decided by the maintainer): 85.9 % of the syllables on the kind of beat Bach puts them on, 94.2 % of
  the stressed ones on a strong beat (his 91.2 %). German's `:accent :source` is `:rules`, and its classes gain `:?`.

- **`@kairotic/melopoeia`: words and music as a package, and the `text` box (#536).** The languages are the
  package's data (`packages/melopoeia/lang/`: Ancient Greek, Japanese and German, with their weights and `:pairs`,
  checked against their schema), and travel inside a module too (`assets/languages.mjs`, written from them by
  `tools/languages.mjs`), so that a page in claude.ai has them. `text [grc|ja] [meter]` reads a text in a language
  with Study 77's prosody engine and gives it out as a tree whose notes carry its syllables (`:syl :accent :qty
  :lend`); `[:meter :pentameter]` reads it again in another meter; on the right, each line as read. German is not
  read from a text yet. One spelling, `meter`, in the package and in `mt/prosody-claims`' `:cost-of` (it was
  `:metre`), as the core writes a measure's `:meter`. `tests/melopoeia.mjs` checks the trees against Study 77's,
  `tests/words.mjs` the box in the app.

- **Studies on the packages as they are now, a first step (#416).** Studies 66 (compression) and 68 (mixture) no
  longer keep a copy of `@kairotic/rules`' `bits.mjs`: they load it through `studies/_shared/packages.mjs`, from
  the copy Kairotic Pages serves or the repository's, so a change to the package reaches them. Their tests pass as
  before; the copies they kept are in the history. The other studies keep theirs for now.

- **Each language keeps its own weights, and a prosodic clash has a cost (#536).** German is a language file
  (`studies/77-haiku/lang/de.edn`: its classes of accent, their `:prominence` and the `:pairs` counted from the
  chorales), and Greek and Japanese carry their `:prominence` in theirs; the language schema knows both sections and an
  `:annotated` source of accent. Study 85 reads the weights from the language files (its `prosody.edn` is gone). A
  clash from `mt/prosody-claims` says how much it costs as `:cost`, with its parts in `:cost-of` (it was `:degree`),
  the shape Study 91's contract asks of a judgement that pushes away. The first step towards `@kairotic/melopoeia`.

- **The kinds of prosodic clash weighed by how much Bach avoids them (#536).** `mt/prosody-avoidance` counts, over
  any trees, how often the more prominent of two neighbouring syllables falls on the weaker place, kind by kind;
  `mt/avoidance-pairs` turns that into a `:pairs` map (how far below chance, as a share of the commonest kind's).
  German's `:pairs` in Study 85 are now counted from the chorales (C/F 0.75, S/U 0.8, S/Ue 1…), each slider says
  what Bach does, and *Count again* redoes the count in the page.

- **The grey grip means that a box is touched** (#650). It was on every box with a view of its own, though pressing
  most of them did nothing. Now only the boxes whose body does something when pressed have it (`msg`, `buttons`, `knob`,
  `quantize`…), to be moved by; `pitch~`, `scale`, `midiin`, `monitor` and the others that are only looked at are
  dragged from anywhere, and a double-click on them changes their class, as on a text box. A component without a
  `:gesture` that wants a press to send it a bang says `:on-press true`. `@kairotic/cac` 0.19.2, `data` 0.1.6,
  `analysis` 0.9.5.
- **One word sets a box going: `:start`** (#650). `:start` sets going what a box does in time, `:stop` ends it and
  `:bang` does it once; `:play` is gone, so that playing is only what the engine does. A `timeline` takes `:start`; a
  `paths` box that plays the form itself is written `paths auto`, and `:start` sets both kinds going; `ramp` takes
  `:start` too. **A patch with `msg :play` into a `timeline` or a `paths` needs `msg :start`**: the box says so in the
  REPL. `@kairotic/analysis` 0.9.4.
- **Boxes with a view of their own say which box they are** (#650). `realize~`, `fetch`, `adsr~`, `space~`,
  `spectrum~`, `chroma~`, `scope~`, `snapshot~`, `sample`, `monitor`, `draw`, `onset~` and `form~` write their name; `midiin`, `midiout`,
  `oscin`, `oscout`, `serial`, `gamepad`, `share`, `shared`, `edn` and `comes` keep it while they work, small, over what they
  show. `knob`, `keyboard`, `tonnetz`, `pcclock`, `fourier` and `necklace` are known by their drawing. The sizes of the
  boxes do not change. `@kairotic/io` 0.2.7, `net` 0.2.1, `cac` 0.19.1, `analysis` 0.9.3, `data` 0.1.5, `synth` 0.4.2,
  `spatial` 0.1.2.
- **`buttons`: several messages in one box, a button each** (#650). `buttons :start :stop :reset [:bpm 90]` beside a
  `player` is its transport; `buttons icons …` shows only the symbols. A press sends at once, as with a `msg`; it
  works too where a sub-patch presents it. A component can ask for the same with `:on-press true`.
- **Common orders carry a symbol** (#650). A `msg` that sends `:bang`, `:start`, `:stop`, `:rec` or `:reset`
  draws it beside the word. They are hollow, as the filled ▶ and ■ are the engine's; only `:rec` is filled.
- **`pitch~` and `scale` show their name** (#650). `pitch~` writes it over the note it hears, beside the Hz; `scale`
  before its ranges, and the box is as wide as they need (`scale 0…1 → 220…880 log` ran out of it). While it learns,
  `scale · learning…`. `@kairotic/analysis` 0.9.2, `@kairotic/controls` 0.2.5.
- **A topic for Claude: a patch that Claude changes** (#545). A tone that sounds without Claude, then how to ask the
  Claude tab for a change, which arrives as one event with the request as its why; the second step makes that
  change by hand, as the code Claude answers with. In English and Spanish.
- **A topic of rhythm with two holes** (#545). A `pbind` whose pitches come from a tree and whose rhythm comes from a
  necklace, each by a hole of its own (`#pat/in`); the rhythm's numbers are dragged in the text, and the melody then
  goes into a `grove @` of its own. In English and Spanish.
- **A topic for the core: every change is in the history** (#545). One tone whose frequency is dragged in the text,
  each value let go one event; then a snapshot to come back to, and a branch. In English and Spanish.
- **`grove @` and `lab~ @` have their help** (#545). Each opens with a patch that works (a phrase and its fifth; a
  tone through a Faust low-pass) and a second step that puts it into a line of its own with `(encapsulate …)`;
  the lab~'s step shows its M. Both name their ports, how to go in, ⌘/Ctrl+G, and M and S.
- **A wire into a `dac~` can be muted** (#545, #650). Its M shows by the `dac~`'s inlet when the pointer is over a
  signal wire into it; a click mutes it, at half light, kept in the work; `(mute [:b2 0 :b3 0])` and `(unmute …)`.
  One rule for channels and wires: M silences what reaches the `dac~`. A lesson's step can quiet the sound of the
  one before without deleting it.
- **Study 84 reads `(encapsulate …)`** (#172). A lesson step that puts boxes in a line of their own (#802) was an
  unread gesture, and the kernel test said so; the reader now makes it one event, the boxes replaced by the line's
  box with the crossing wires at it. The futuribles table does not change. A new `corpus` workflow runs these
  tests whenever the lessons or the core help change, which the studies workflow did not see.
- **⌘Z does not start a `ramp`, a `metro` or a `counter` again** (#650). A number undone, a moment of the history or a
  text changed by someone else in the room now keeps what the box holds, as a number typed or dragged here does; so do
  `euclid` and `necklace`. They started again.
- **Holes: a `pbind` and a `pattern` that change while they play** (#84). `#pat/in [:pitches ["c4" "e4"]]` in a pbind,
  `(in :pitches ["c4" "e4"])` in a pattern's code, is a value with a name and an inlet of its own. What arrives is read
  for its key (a tree gives its pitches to `:note` and its durations to `:dur`; a `necklace` or a `euclid`, its rhythm to
  `:dur`), is heard from the next note and starts nothing again: a rhythm keeps its place in the bar, the other keys go
  on. `[:pitches [60 64]]` on the left fills it by name. Nothing is written in the source or the history. Wires follow
  the names of the holes when the source changes. A `pbind` with holes
  says so when a name such as `[:foo 1]` is none of them.
- **A `player` goes on playing when its bpm changes** (fix, #84). Another bpm in its text (typed, dragged with ⌥, undone)
  stopped it: it forgot its pattern and its clock. It keeps the beat it is on and goes on at the new tempo, as with
  `[:bpm 90]`; on a transport's clock the tempo stays the transport's. A component's `:retext` may answer with
  `:later`.
- **The guide names the topics and the grove** (#545). Its Help tab says what a topic is (an example that sounds,
  numbers to drag in the text, `(topic "canon")`), that a lesson's step can start clean, and where the looks of the
  interface are explained; *Music as data* says that one transformation is one `mt` box and that what is composed
  goes in a `grove @`; a `tree` shows its continuum, not a comment. In English and Spanish.
- **The tutorials that compose end in a `grove @`** (#545). *A motif and its transformations* takes the motif and
  its `mt` box into `grove @motif`, and *The work as a tree* its tree into `grove @work`, as music that is composed
  goes now. The Spanish documentation says *continuum* for the view of a tree everywhere, as the tutorials and the
  help already did (it said *continuo* in the guide, flow, interface, map and studies).
- **A topic for each branch of the map** (#545). Seven new topics of the help, each made from one of the example
  works and opening with an example that sounds and numbers to drag in its text: *Two tones that beat* (patcher),
  *Five over eight* (rhythm), *A wandering voice* (audio, with a `lab~ @`), *A second voice, a fifth above*
  (listening), *Played freely, then written* (notation), *Keys, on screen and by MIDI* (world) and *A phrase and its
  answer* (composition, ending in a `grove @`, with a `mt` box for its one transformation).
- **A step of a lesson can start clean** (#545). `keep: :b3` under a step's title deletes the boxes of the steps
  before but those named, as one event, so that what sounded is silent and what is new is seen alone. *Signal and
  listening* and *First Faust* use it, so their envelope, their microphone and their keyboard no longer sound over
  the drone of the step before. Boxes that covered each other in *one-two-tree*, *patterns* and *First Faust* are
  moved, and the help layout test now opens the tutorials and the topics too.
- **Eight lessons that stumbled on opening work again** (fix, #545). The tutorial *one-two-tree* asked a `canvas hz`
  for a score view it no longer has: a `quantize` and a `score` camera now show its reading. *work-tree* and the help
  of `cac`, `comes`, `euclid`, `necklace` and `quantize` resized `tree` boxes, which have no size of their own since
  they show only their continuum (*work-tree* gets a `score` camera instead). An open form (`[:open … [:frag …]]`,
  read by `paths`) is no longer reported as unknown tags.
- **Study 89: the page goes down a level as it scrolls, with the figures always in sight, and faster.** At the top,
  what holds for the chorale; then the plan, the cadences, one phrase (steps 2 and 4), and folded at the bottom the
  why. Each level's style (rules and weights) is folded under it, none taken away. The figures are always under the
  whole chorale's bass and under the phrase. Step 1 is redone in 0.6 s instead of 1.6 with the same choices (the core
  keeps what a :pure rule says of a candidate, `core/ask`; the marks' rule asks nothing when there are none), and the
  next phrase is written ahead while the page is quiet (going on to it 0.2 s, 3 s before).
- **Study 89: step 2 names the 7th no voice can prepare.** A 7th outside the dominant's family and the diminished 7th's
  whose tone is in no voice of the chord before cannot be prepared; under such a line the voices fail 9 times in 10
  (679 of 745 lines, 12 held-out chorales). The new rule *bass/seventh-prepared* refuses those lines with that reason
  and its quarter, only where the voices do not fit: 8.3 of the 23.4 lines a phrase refused for want of voices.
- **Study 89: an inverted 7th chord may leave a tone out in step 4, as a trait.** Under a 6/5 with the soprano on the
  bass's octave four voices cannot play the whole chord, which bach-4 asks. Step 4's style lets the 6/5 and the 4/2 go
  without their 5th and the 6/4/3 without its 3rd, the bass's tone doubled, paying −log of how often Bach does it (0.14,
  0.19, 0.12 % of his quarters; rule *voices/incomplete*). On 12 held-out chorales step 2 refuses 23.4 lines a phrase for
  want of voices (25.7 before); the phrases with no line that takes voices stay 3 of 70.
- **Study 89: what Bach's voices do seldom is a trait in step 4, not a fault.** bach-4's hard rules refused Bach's own
  alto and tenor in 43 % of his phrases. Step 4's style, *bach-4-traits*, lets the voices cross, lie more than an
  octave apart and double the leading tone, each paying −log of how often Bach does it (rules *voices/crossing*,
  *voices/apart*, *voices/leading-tone*); the rules package does not change. It accepts Bach's voices in 69.9 % of his
  2 272 phrases (bach-4 57.3 %). Step 2 barely changes (24.3 lines refused a phrase, 24.6 before; 24 held-out chorales):
  under the engine's lines the voices stop on the chord the figures ask against the soprano.
- **Study 89: the musician's choices, kept in order and exported.** Every choice on the page is kept in the browser
  in the order it was made, as a change of the history (Study 92's types) and, where it fixes a place, a decision in
  the trace's form of docs/engines.md (what was chosen, by whom, among what, each alternative's costs with their why).
  **Export my choices** downloads them with what is fixed now and every phrase as it sounds.
- **Study 89: step 4, the inner voices.** Between the soprano and the line step 2 chose, the alto and the tenor of
  Study 76's bach-4, the line's figures obeyed: how many realizations there are is counted, twelve are drawn and ranked
  by named rules grouping bach-4's costs (spacing, roles, doubling, lines, against the outer voices, dissonance), and
  the page shows and plays them in the score. Step 2 now refuses a line under which no alto and tenor obey its figures
  (*bass/inner-voices*, with where they stop), unless no line of the phrase lets them, and draws ten lines from the
  phrase before instead of four. On 24 held-out chorales, voices in 138 of 142 phrases, step 2 choosing another line
  in 49; their moves held / step / 3rd /
  leap 27.8 / 43.6 / 18.1 / 10.5 % (Bach 29.6 / 39.0 / 20.1 / 11.3).
- **Study 89: step 2's bass goes on from the phrase before.** Each phrase's line was written alone, and across the
  fermata the engine leapt a 6th, a 7th or wider in 24 % of the joins (Bach 8 %) and went on from the same note or its
  octave in 22 % (Bach 43 %; 20 held-out chorales). A named rule, *bass/join*, weighs the leap from the last bass of the
  phrase before by how much more or less often than chance Bach's bass goes on so (`tools/joins.mjs`, calibration
  chorales: the octave 16.5 % of his joins against 6.4 % by chance, a 6th or 7th 8.4 against 18.4), and the bridge
  also draws lines starting on that note, its octave, or a 4th or 5th from it. The page follows the line each phrase
  shows, and pinning one rewrites the phrases after it. On the 73 held-out chorales (364 joins), engine / Bach: the same
  note or the octave 35.5 / 40.4 %, a 6th or 7th 12.9 / 8.0 %, wider 1.6 / 0.5 %. The final chord's inversion stays
  closed: Bach ends a phrase on an inverted chord in 40 of 2 131 (1.9 %).
- **Study 89: figures of counterpoint as a third source for step 2, its figures shown, the bass spelled by where it
  goes.** After listening, the musician asked to see each line's figures to judge it, for counterpoint as a source,
  and for the bass to be spelled right in its key, in minor above all. `engine/figures.cljc` finds named figures of a
  bass against the given soprano (imitation at the octave, 5th or 4th below; voice exchange; the wedge; catabasis and
  anabasis; the passus duriusculus), where their notes are consonant with it, and the bridge writes the line through
  them; each line says which figure, where and why. Each line is shown note by note with its figures under each note,
  and under the score, Bach's beside it, read from his four voices. A note outside the scale is now spelled by where
  it goes (a semitone up raised, a semitone down lowered): on Bach's own basses right for 99.9 % of 17 941 notes (the
  key alone, 99.5 %). On the 439 held-out phrases a figure is placed in 327; the cheapest line carrying one ranks 7.6th
  on average and moves against the soprano more than the others (3.4 moves a phrase; Bach 2.9). The passus
  duriusculus is found in 12 phrases. Step 2 takes 38 s a chorale in Node (23 before).
- **Study 89: step 2's lines through the partimento's schemata, and each line's traits.** The cheapest of the bridge's
  lines have little character (on held-out phrases: more 10ths with the soprano than Bach's, fewer pitch classes, a
  smaller range, no octave leaps; Bach's line less likely than the cheapest in 127 of 141), and no weight brings what
  the bridge does not draw (Vater unser, BWV 245/5: Bach's 8 applied dominants, the 12 cheapest lines about 3). So step
  2 has a second source (`engine/schemata.cljc`): each schema of @kairotic/cac's partimento (IJzerman, chapters 1, 2
  and 5) is placed under the soprano where its notes fit, and the bridge writes the line through it, also with applied
  dominants on the way where its moves allow. Each line says where it comes from and why, and carries its traits
  (notes outside the key, applied dominants, leaps, contrary and parallel motion, range), read for Bach from his four
  voices; traits describe and weigh nothing. The page lists one line a source. On the 439 held-out phrases a schema
  fits 327; the cheapest line through one has a range of 11.4 semitones (the bridge's 9.5, Bach 10.7) and 5.5 pitch
  classes (4.75, Bach 5.0); with applied dominants (128 phrases) 1.2 of them a phrase (the bridge's 0.36, Bach 0.68).
- **Study 89: step 2, the whole bass.** Under each phrase, the bass from its first quarter to the fermata, inside the
  cadence step 1 chose (`engine/bass.cljc`, discussion #731). The candidates are the lines of the bridge of Study 63,
  told what step 1 decided on the cadence's quarters; named rules group the bridge's own costs (chord, against the
  soprano, motion, register, keys, dissonance, ends) and add what step 1 charges the member of the cadence's family the
  line takes before it. The page shows the phrase's whole bass beside Bach's, its lines (hover to hear, click to pin)
  and the rules' weights, dragged live. The bridge (`under.mjs`, Studies 63 and 76) takes `allowAt`, gives each line's
  costs with `learn`, and builds about 30 % faster, with the same results. Counted on the 439 held-out phrases: the
  line keeps step 1's bass before the cadence in 71 %; it moves by step 42 % (Bach 34 %), by a 3rd 28 % (27 %), wider
  19 % (29 %); where the cadence is Bach's, 37 % of the notes before it have his pitch class.
- **Study 89: Draw draws the plan of the chorale.** The plan is drawn among every row the pins allow, with probability
  by its cost (forward filtering, backward sampling over the same costs as the search); Cheapest still gives the
  cheapest row. A step may now draw by itself (`:draw`), beyond its listed alternatives. Drawn four times over the
  held-out chorales in major, the middle phrases close in the tonic 53 % (the cheapest row 58 %, Bach 36 %) and in ii
  11 % (0 %, Bach 18 %).
- **Study 89: the figures' voice is written in the cadence's key.** Each of its notes is spelled as the cadence's key
  spells that degree on the line of fifths (G♯ as the leading tone of A minor, B♯ in C♯ minor), as its bass already
  was; before, the continuum spelled them from their pitch alone. Checked on all 605 chords the cadences use in 27
  keys: every chord's letters stack in thirds from its root, and every name sounds its pitch.
- **Study 89: a pin that breaks a rule is kept, with a warning.** The musician decides: a cadence pinned against a
  hard rule is chosen all the same (`:by :musician`), joins the alternatives judged by the soft rules, and the trace
  names the rule it breaks (`:pin-refused`); the page marks it ●! with the rule and its why. A pin that is not a
  candidate of its phrase still cannot be kept. A pinned cadence pins its cell in the plan, even outside the plan's
  cells. Before, the engine chose another cadence (#822).
- **Study 89: inner tierces de Picardie.** An inner phrase in minor that ends on its tonic's major chord is a tierce de
  Picardie where it comes from the dominant (V or vii°), and a half cadence in the subdominant where it comes from a
  subdominant or closes plagally (the musician's criterion; a chorale's last phrase stays a full close, a plagal one
  too). 9 of the 44 such phrases are now read in the tonic; the tables were counted again (1569 of 1832 calibration
  phrases read). Held out, with the plan: habitual 60.4 %, Bach's in the top 3 35.1 %, unchanged.
- **Study 89: the plan of the chorale.** A level above the cadences (discussion #731, the rhetorical engine's
  dispositio): for each phrase, the key it closes in and whether it closes or stays open, chosen for the whole chorale
  at once, so that pinning one phrase (its cell or its cadence) redoes the others, before and after. Counted in Bach by
  place (six places in the chorale) and by the step between two keys; the cadence step chooses inside the plan's cell
  (`cadence/in-plan`). On the 439 held-out phrases: the engine's cadence habitual 58.3 → 60.4 %, Bach's in its top 3
  34.6 → 35.1 %, his median rank 7 → 4. The middle of a chorale in major still stays in the tonic more than Bach does
  (58 % against 36 %) and never closes in ii (Bach 18 %).
- **Study 89: a chorale in minor ends in its key.** The catalogue read the last phrase of 115 chorales in minor, which
  end on the tonic's major chord (a tierce de Picardie), as a half cadence in their subdominant (Allein zu dir, Herr
  Jesu Christ: i – V/V – V in D minor). The last phrase is now read in the chorale's key, as a full close: half
  cadences in the catalogue go from 721 to 606, and in the calibration chorales in minor the last phrase closes in the
  tonic in 92 % (19 % before). The tables were counted again (1566 of 1832 calibration phrases read, 1485 before). On
  the held-out phrases, against the corrected catalogue, the engine's cadence is habitual in 58.3 % and Bach's is in
  its top 3 in 34.6 %. 44 inner phrases in minor that end on the tonic's major chord are still read as half cadences
  in the subdominant: whether they are, is the musician's call.
- **Study 89: pins that are not lost.** A pinned cadence that a hard rule refuses is no longer replaced in silence:
  the phrase shows ◌ and which rule refused it, and why. And a pin reaches the phrases before it: writing a cadence
  that a later phrase is pinned to, under the same soprano and key, costs as `cadence/repeat-in-chorale` says.
- **Study 89: the cadence formulas are topoi, as data.** The first step of the rhetorical engine (discussion #731):
  each formula (ii6/5–V–I, compound-64, phrygian…) is a topos in `engine/topoi.cljc`, with its holes, when it holds
  (in the syntax of Study 80's `choose.mjs`, read by its `holds`), what it asks of the later steps, its source and its
  why. One `topos-of` names the engine's candidates and Bach's cadences read from his voices. Nothing chosen changes:
  the catalogue reads the same 2271 phrases and the engine makes the same choices.
- **Study 89: no parallel octaves or 5ths between the soprano and the bass from the antepenult to the penult.**
  `cadence/outer-parallels` looked only at the step into the last chord, so the engine could write, for example,
  ii I6 V under the soprano D–E–D in C (octaves D–E; Nun lob, mein Seel, den Herren, BWV 17/7, phrase 6). It now looks
  at both steps of the cadence. It refuses one more of Bach's 2271 cadences (3 in all) and changes the engine's
  choice in 13 of 439 held-out phrases; the habitual count goes from 61.3 % to 60.8 %, Bach's cadence in the top 3
  stays at 36.4 %. The step from the note before the cadence is the bass line's (step 2), not yet checked.
- **Study 89: the tables no longer count a cadence in a key it is not in.** Where no candidate said the catalogue's
  reading exactly, `tools/count.mjs` shared a phrase among the candidates in the corpus's last key, or in any key: a
  half cadence in d minor (III4/2 – V/V – V, ending on A major) was counted as a 6/4 to an a minor i. It now takes the
  catalogue's key, bass and V's figure, then its key, and leaves out a phrase none fits (1485 of 1832 calibration
  phrases read, 1681 before). The engine's minor 6/4s fall to where the catalogue has them: in calibration 139 → 55 of
  645 (Bach 25 of 762), held out 23 → 9 (Bach 2); its cadence habitual held out 58.3 % → 61.3 %, Bach's own in the
  top 3 37.1 % → 36.4 %. A joint count of the approach and the V's figure was tried and dropped: it made more 6/4s, not
  fewer (habitual 54.0 %).
- **Study 89: fewer foreign notes in the soprano.** `cadence/soprano-antepenult` weighs 1.5 by default, as the
  musician chose (a rule may now carry its own `:weight`; the page shows it and it can still be dragged). At 1 the
  engine put a passing note or a suspension on the soprano's note before the cadence in 5.7 % of calibration phrases
  (Bach 2.6 %), mostly over ii6/5 – V – I; at 1.5, in 2.4 %. Held out, 6.4 % → 4.3 % (Bach 2.7 %); the engine's
  cadence habitual 59.2 % → 58.3 %, Bach's own in the top 3 36.9 % → 37.1 %.
- **Tests: room for slow pages.** `tests/studies.mjs` waits up to 300 s for a page's results (it was 120 s, and Study
  76's kernel tests take about 117 s on a fast machine), the studies' CI job may run 20 minutes, and Study 74's page
  waits up to 90 s for the Odyssey with an aulos in heterophony. No test was changed: they failed only on time.
- **Study 89: Bach's eighths.** The score draws and plays Bach's soprano and bass in eighths where he writes them, not
  only the first eighth of each quarter: in *Ich dank dir, lieber Herre*, phrase 5, the soprano's D–C# over the bass's
  C#–D, where a quarter alone showed a minor 9th.
  `cadence/soprano-on-penult` lets through a passing eighth that moves by step, inside the penultimate quarter, to a tone
  of its chord (Bach's I – I6 – V there is proposed again); `soprano-chord-tones` still refuses it.
- **Study 89: a soprano of chord tones, a minor 6/4, a spelled bass.** A new optional rule, off by default,
  `cadence/soprano-chord-tones`: the soprano sings only what the figures name on the cadence's three quarters (a
  passing, neighbour or suspended note before it, which `soprano-antepenult` lets through at a cost, is refused). The
  catalogue's reader took a minor key's 6/4 (do and me over sol) for a 4–3; it reads it now as a 6/4 (97 V's 6/4 in
  the corpus, 69 before), so the list's counts of Bach say so. The bass is written as its key spells it: in d minor, the
  V of the V's 3rd is g#, not ab, in the engine's bass and in Bach's.
  The voice that sounds the figures plays a minor key's 6/4 with me, not mi (in b minor, d over f#, not d#).
- **Topics of the help, with values that move the example** (#545, #650). The Help tab lists topics by the branches
  of the map, above the classes. A topic is a lesson with a card (its classes, tutorials and example works) whose
  first step is an example that sounds; `(topic "canon")` opens one. A note of any lesson may hold live values,
  `{[:b2 1]}`: the number 1 written in box `:b2`, shown in the text and dragged there, the box taking the new value as
  it moves (a ghost, as ⌥+drag) and keeping it, one event, when let go. A first topic, *A canon*, a melody against
  itself, then taken into a `grove @canon`. Topics are written as tutorials are, in `docs/topics/<branch>/<id>.md`.
- **The catalogues of tutorials and of Claude's examples are EDN** (`docs/tutorials/catalog.edn`,
  `examples/catalog.edn`; they were `.mjs`). The app reads them with `clojure.edn`, served as `kairotic/tutorials.edn`
  and `kairotic/examples.edn`; Study 84 reads them with its own reader, and its counts do not change.
- **A fn unfolds into mt boxes (#650).** `(unfold! :bN)` turns a fn that is only a chain of transformations of one
  tree (`fn #(->> % (mt/transpose 2) mt/retrograde)`, or nested calls) into mt boxes one below the other, wired as the
  fn was, in one event (⌘Z folds it back); its inspector (⌘+click) offers it as **Unfold into boxes**, saying into what. One transformation is a box, where it can be seen with a camera, dragged and
  warned about; fn is for combinations and functions of one's own (chosen by the maintainer). `code/unfold-steps`
  reads the chain.
- **Study 89: varied options.** The list of alternatives shows one option a family (a formula over its bass), the
  cheapest of each, with how often Bach writes that family under the soprano; a button shows every option. A new
  counted rule, `cadence/repeat-in-chorale`, costs writing again, in one chorale, the cadence of an earlier phrase in
  the same key under the same last two soprano notes, as often as Bach does it (calibration: 32 % in major, 18 % in
  minor). Held out, the engine repeated such a cadence in 86 % of those phrases; now in 14 % (Bach 25 %). The engine's
  cadence is habitual in 59.5 % (63.8 %); Bach's own is in the top 3 in 37.1 % (36.2 %).
  A half cadence whose bass holds the V's sol names its penultimate as that V with the soprano's 6/4 or 4
  (iv6 – V6/4 – V4–3), not as the plainest chord over sol that holds the soprano (III6).
- **Study 90: islands, an open order** (#284). A transition `:by :hand` is taken only by hand (Study 83's plan gains
  it; its tests unchanged), and the view stacks every way out of a state like a map. `[:set :name value]` keeps a value
  of the performance that later instructions read as `{name}`: leaving an island sets how the next begins. A third
  micro-work of our own, *islands*: four islands in the order the player chooses.
- **Study 89: a minor half cadence's chord over do is i, not I.** The plainest chord over a bass, which names a half
  cadence's penultimate, now puts the mode's own chords first (i and iv before the major I and IV in minor) and, given
  the soprano's note, one that holds it.
- **Study 89: each option names its three chords.** The list of alternatives and the phrase chips show the key, the
  cadence's three chords figured (ii6/5 – V – I) and the bass, instead of an id that named only the first chord.
- **Encapsulate: the selection into a line of its own** (#650): `(encapsulate "melody")` or **⌘/Ctrl+G** puts the boxes
  selected into a new line, used where they were by one box: a `grove @` when they are music (trees and what
  transforms or shows them), a `lab~ @` when they are sound, a `patch @` for the rest or a mix (lines nest within one
  domain). The wires that crossed its edge become its inlets and outlets (inlet~/outlet~ for sound), in the same
  order; adc~ and dac~ stay in main. One event in the line on screen. A section in a line costs one box in the patch.
- **A patch of trees and scores is quicker to touch** (#650): selecting or clicking redrew and laid out every box.
  Now a box whose drawing did not change keeps its element in its place (with its score and prelude), the summary of a
  tree in a header is read once per tree, and a continuum's clef and key signature are measured once. In a work of 40
  boxes (trees, scores, continua), selecting a box keeps the page busy about 195 ms instead of about 1050 ms, and a
  click on the paper about 110 ms instead of 500 ms. A section in a `grove @` costs one box: the patch draws only the
  line on screen.
- **A large tree zooms and pans quickly** (#650): each step of the wheel or of a drag rebuilt the tree, worked out
  every note again and drew all of them, also those outside the window. Now the tree and what is worked out from it
  are kept while it does not change, only the notes near the window are drawn, and the steps that come within one
  frame are drawn once. With 800 notes in two voices, a step went from about 570 ms to about 50 ms.
- **Study 89: `approach-pair`, the bass's two notes before the cadence's last counted together**, under the soprano's
  three notes there; off by default, in place of `approach` when on. `approach` weighs the note before the penultimate
  once the penultimate is chosen, and nothing weighs the penultimate itself. Held out (437 phrases): the engine's
  cadence habitual in 74.6 % (63.8 %), never in Bach 24.7 % (35.0 %), Bach's own in the top 3 34.8 % (36.2 %). In
  phrase 3 of *An Wasserflüssen Babylon* it puts I – V – I first. The bass of a cadence drawn on the page turns after a
  leap of a 4th or 5th instead of leaping twice the same way (re down a 5th to sol, then up a 4th to do).
- **Study 90: relative actions, more-less-same** (#284). An action's value may say how a line changes against what
  it had: `[:+ x]`, `[:- x]`, `[:* x]` or `[:=]` (`[:send "@drone" 1 [:+ 0.15]]`, `[:pin "@drone" [:- 3]]`); each change
  is a row of the log, with its sign and the state that made it. A second micro-work of our own, *more-less-same*: a
  sign for the player and the same change on the drone, state after state.
- **Each line keeps its own scroll** (#650): entering a line kept the scroll of the one you came from, so a line
  entered from far down main could look empty. Now each line is where you left it, and the first time it opens on
  its boxes.
- **Study 90: a form waits for a silence** (#284). Once somebody has played in a state, each whole second of quiet
  on the microphone (or after a tap of the attack button) is an event, `onset/silence` with its `:seconds`, so a
  transition can wait for four seconds of quiet. A first micro-work of our own, *until-silence*: three states and no
  clock.
- **The page never grows with the work** (#650): a long history (its timeline) made the whole page wider than the
  screen, and the patch with it, so wide boxes looked like they deformed the interface. The page now keeps the
  screen's width, and the patch, the line tabs and the history each scroll on their own (in 2D for the patch), also
  in presentation and on a phone.
- **A lab~ is played as an instrument** (#650, Study 87). With a `lab~ @name` selected, the keys a w s e d… (z x the
  octave) play it as they play a faust~: each note enters by the lab's inlet for messages, as `[hz]` and `[]`, and goes
  where that inlet is wired inside, so the voice it reaches sounds through the lab. A `midiin` wired to that inlet
  plays it as well, by the same way. They only sound: nothing is written.
- **Variants across the boxes of a lab~** (#650, Study 87). Inside a lab~, the variants of a faust~ wired to other
  faust~ boxes (⌥+click a slider) are rendered from the lab's one program, heard as the lab sounds where its sound
  leaves, not as the box alone (a filter alone, fed by nothing, was silent). ⇧⌥+click on a slider of another box of
  that program crosses the two in a 4 × 4 grid, each named by its box (b6/cutoff); Enter writes each value in its own
  box's code, as one event. `(variants :b6 "cutoff" :b5 "freq")` from the REPL.
- **Claude's patch maker knows the newest boxes, and starts from patches that work** (#382). What it reads before it
  makes a patch now says how to write a function in a `fn`'s own text, that orders are keywords (`msg :stop`, not
  `msg stop`), how loud each source should be, and how to join trees with `mt seq` and `mt par`; and it carries five
  short patches taken from the example works. They are data (`kairotic.assistant/patch-shapes`), and the tests check each one as
  Claude's own patches are checked.
- **The code of a `pbind` arrives with its patch** (fix). In a work whose patterns package had not come yet, a patch from
  a link or made by Claude that wrote the code of a `pbind` or a `pattern` was refused («is not a code box»). The code
  is now kept until the package comes.
- **adc~ and dac~ live only in main** (#650). In a line, sound comes in by inlet~ and goes out by outlet~: written
  by hand in a line, dac~ becomes outlet~ and adc~ inlet~, with a word why (a change of behaviour). A work added as a
  line (a help, a tutorial, Sessions' Add as a line) has its adc~ and dac~ turned into ports, one per channel, wired
  as they were, as one event at the end of the line; a `patch @name` box in main then uses it, wired to main's dac~
  (made if missing), its inlet~ left unwired so that no microphone opens unasked. Lines written before keep their
  adc~ and dac~, quiet inside main. Opened as a work of its own (↗ on its tab), a line has its outlet~ boxes turned
  back into one dac~, so that the new work sounds; its inlet~ boxes stay.
- **One look, one meaning** (#650): the interface follows one visual rule, written in
  [How the interface looks](docs/interface.md) (also in the Help tab). A dashed outline means only *not written yet*
  (ghosts, previews, the wire being drawn); violet (`--ghost`) is what the tool proposes and what ⌥ shows; blue your
  focus; kairos time; yellow (`--sel`) a selection marked in another view; an underline is only a link. What changes
  in what you see: `@` boxes and presented boxes have a solid outline (a pinned line fills its badge in kairos; a
  presented box carries a mark in its corner); ghosts, futuribles and a tree a wire would rewrite turn violet; holding
  ⌥ tints the numbers that can be dragged instead of underlining them; the drop target is solid and tinted; a probed
  wire is solid and thicker; a buffer wire is a double line and audio wires are thicker; the selected note of a roll
  is blue; annotations are a grey pencil; a score's echo of a selection is yellow. Study 87 follows it too.
  `tests/ui.mjs` fails on a dashed box or wire outside those classes.
- **Study 89: the figures account for the soprano.** A new hard rule, `cadence/soprano-figured`, refuses a V4 5/3
  whose soprano sings the 6 over the held V (with the 4 that is a 6/4) or the 3 the 4 holds back, a 6/4 under the 3 or
  5 it delays, and a soprano note before the cadence that is not in its chord and does not move on by step.
  `soprano-antepenult` now says what such a note is: a suspension or passing note costs 1, a neighbour or appoggiatura
  2 (in the calibration chorales 95 % of these notes are chord tones). Bach's own cadence is refused in 2 of 2165
  phrases. Held out (437 phrases): Bach's cadence in the top 3 in 36.2 % (33.2 %), median rank 7 (9); the engine's
  cadence habitual in 63.8 % (66.6 %). In phrase 3 of *An Wasserflüssen Babylon*, ii6/5 under the soprano's B falls
  from 1st to 4th, and the engine's first is V6/4–5/3.
- **Study 89: a rule against the dominant going to the subdominant**, `cadence/dominant-to-subdominant`, off by
  default: V – IV, vii – ii… inside the cadence cost 2, except where Bach writes them (a IV6 passing over la between V
  and I; a subdominant over the tonic's held bass). In 2271 cadences Bach goes D → S 26 times. The chords' functions
  are data (`functions`): vi, iii and V/V have none.
- **▶ plays main, and S puts a lab~ @ in solo** (#650). ▶ now plays the main line, the work, from any tab;
  pressing it on another tab no longer makes that line the one that plays (a change of behaviour). A line main does not
  use has a ▶ of its own on its tab, `(play-line)`, which plays it on its own, as before. A `lab~ @name` box has an S,
  and the tab of a line main uses as a lab~ has the same S: in solo it is heard with what feeds it and what it goes
  to, the other lab~ @ go silent (at half light), boxes outside a lab~ sound on. `(solo :b3)`, `(unsolo)`. Solo is for
  listening, not kept in the work, and changes no node and compiles nothing.
- **The history says what kind of change each one is, and who proposed it** (#382). Besides `:kind`, `(tx-at)` and
  `(tx-log)` give the `:type` of a change — `:structure`, `:material`, `:parameter`, `:annotation`, `:interface`, or
  `:mark` for a snapshot, a take or a merge — and `:types`, all of them when it is several at once; in Datalog,
  `:tx/type`. They are read from what the event changed, so works made before have them too. A ghost kept now keeps
  why it was shown and who proposed it (`:proposed-by`: `:futures`, or the box a tree came from); changes from the
  Code tab and the code window say `:via :code` (they said `:repl`, `:gesture` or nothing); a take keeps where each of its changes came from
  (`:made-via`). `(history-of :b3)` and `(datoms)` now tell a box's name, mute, lens and layers. **Changed:** a tree's
  lens and the layers it shows count as `:layout`, as its view did, in `:kind` and in the summary of a take. How the
  history is drawn does not change; its tooltips tell who proposed a change.
- **Example works made by using the app** (#382): `examples/works/` holds eight small works — a canon, a phrase and its
  answer, a melody from played to written, five over eight, two tones that beat, a wandering voice, a second voice from
  the microphone, a keyboard and MIDI — as their steps, each with its why in English and Spanish. `make.mjs` makes them
  with the pointer and the keyboard, corrections and all, and saves each as a `.kairotic` with its whole history.
- **A guide to engines that propose** (#353, #731): `docs/engines.md`, in English and Spanish. Seven questions before
  writing one, the common form of a topos, a judgement and a trace, six promises, and how Study 91 checks them.
- **Study 91: a partimento read through the contract** (#353). IJzerman's two-part schemata are topoi, and the rules
  that refuse or weigh each note of the upper voice are claims, on the packages' own engine. Any alternative can now be
  fixed with a click: one a rule refuses stays, with ⚠ and the rule it breaks.
- **Study 91: topoi — one contract, two systems** (#353, #731). A learnt mould, a judgement and a trace as data, the
  same for any system that proposes music. Study 89's cadences and Study 80's live answers are read through it and
  drawn by one view, their engines unchanged and choosing what they chose before; six promises are tried on each.
- **Study 90: form — states, windows, instructions** (#284, #650). The boxes Study 1 named and never ran (state,
  instruction, transition 30..60s) run as a form over the lines of a work: a window of flexible time on a transition
  (an event before its min does not count, between min and max it does, at its max the form moves on), actions on
  lines (pin, send, preset, a performance mute), curves into an inlet and instructions for the players. Every way out
  can be taken by hand and any state launched; a window's edges are dragged while it runs. Study 83's plan engine
  gains `:window`, `user/go`, `jump` and `open` (its own tests unchanged).
- **Study 89: the V's 7th before the cadence, and two rules to switch on.** The V now takes its 7th (fa) before the
  cadence, so V6/5 over ti and V4/3 over re are read in Bach and offered by the engine (before, a V6/5 was read as V6 or
  vii). Held out (437 phrases), Bach's cadence is in the top 3 as often as before (33.2 %); the engine's cadence is one
  Bach writes at least twice there in 66.6 % (58.4 %), measured on a catalogue that this change itself rereads (58.6 % on
  the old one). Two rules, off by default, each in place of `ante-chord` when switched on, to compare by ear:
  `ante-chord-by-soprano` (each chord against the commonest that holds the soprano's note: ti–do–sol rises from 22nd
  to 7th among the half cadences in C in phrase 7 of *An Wasserflüssen Babylon*; top 3 30.0 %) and
  `ante-chord-soprano-bass` (counted by soprano and bass together; top 3 33.4 %, habitual 62.0 %). A style now has
  `:on` for such optional rules; `tools/habitual.mjs` takes them as arguments.
- **Study 89: the tables counted with one reader.** `tools/count.mjs` now reads each calibration phrase as the
  catalogue does (one reading, where a candidate says it exactly: 839 of 1683 phrases), not shared among every candidate
  that fits Bach's notes. On the 437 held-out phrases the engine's cadence is one Bach writes at least twice there in
  58.4 % (55.8 before), and Bach's own is in the top 3 in 33.2 % (28.4). A new `tools/habitual.mjs` measures the first.
  The figure before the cadence read from soprano and bass, tried on top, made both worse (51.5 %, 31.6 %) and was
  dropped.
- **M on lab~ @: a channel of sound can be muted** (#650). A `lab~ @name` box has an M, drawn as the visual norm
  says (a button filled in ink when on, the box's text at half light). Muted, nothing comes out of its outlet~ boxes
  (a ramp of 10 ms), while inside it goes on sounding in time; its joined Faust program is not compiled again. A
  click on the M, or `(mute :b3)` / `(unmute :b3)`, and `(mute "@synth")` for every box using that line. Muted is
  kept in the work (`[:mute id true]`) and written in its code. Only lab~ @ boxes have it; on another box the orders
  fail with why. Solo comes next.
- **Lines nest within one domain** (#650): a lab~ @ goes inside a lab~ @ and a grove @ inside a grove @, but a grove @
  inside a lab~ @ (or the other way round) is refused, with why, also through a patch @ in between. A patch @ has no
  domain of its own: it can go inside a lab~ or a grove only when what it holds is of that domain. Keeping each line
  to one domain is what will let it be optimised as a whole.
- **The faust~ boxes of a lab~ sound as one Faust program** (#650, the next step of Study 87). Inside a lab~ @name,
  faust~ boxes wired to one another by signal are compiled together: each keeps its code in a group of its own (two
  may both have a `cutoff`), its controls drawn in its box and its messages; only the audio is joined
  (`kairotic.labaudio`, through the engine's new `audio-patch`). Counted first in Study 87: with 4 boxes one program
  costs 36–42 % less CPU than one AudioWorklet each. A polyphonic faust~, one that does not compile, and boxes wired
  in a loop stay in nodes of their own; while the joined program compiles, the boxes sound one by one.
- **Study 89: a phrase's options by key, and the bass's approach under the soprano.** The list of a phrase's cadences
  shows its possible keys as tabs (each with its cheapest cost and how many cadences it has, Bach's marked); picking one
  lists its cadences, ranked among all, and pins nothing. `cadence/approach` now reads the soprano's last two notes, so
  that under mi–re a half cadence's bass comes onto do from la, ti or do as Bach's does. Tables recounted. A half
  cadence's V may hold a 4–3 (do falling to ti in an inner voice), in the engine, the catalogue and the figures' voice:
  Bach writes it in 15 of his 721 half cadences.
- **The public map is up to date to 27 December (#650).** `docs/map.md` and `docs/map.es.md` now show the folded
  History (Study 92), the notebook of Study 98, `@kairotic/melopoeia` (`text`, `prosody`, `aoidos`, `sing~`), help by
  topic, example works opened by `?work=`, the figured bass of Study 94, modulation (Studies 95 and 96) and chorale
  preludes (Study 97).
- **The public map is up to date to 23 December (#650).** `docs/map.md` and `docs/map.es.md` now show the domains of
  `@` (`patch`, `lab~`, `grove`), encapsulating, kinds of change, form (Study 90), the continuum as the score's editor,
  the futuribles in the app, the engine of Study 89 and Kairotic inside Claude.
- **Study 87: the echo of lab~ @dub opens as a patch, and the patch says what it cannot draw.** Its delay was
  `de.fdelay(44100, time * ma.SR)`, an argument the boxes cannot read yet, so entering it showed only the code; it is
  now `de.delay(44100, time)` with the time in samples. When code is beyond the boxes, the patch itself says so
  (it was only the line under it).
- **fn writes its expression in its text** (#650, chosen by Llorenç): `fn #(mt/transpose 2 %)`, `fn (fn [a b] …)`,
  `fn :pitch`. It is seen as the box, a double-click edits it as any box's text, and ⌥-drag moves its numbers with
  the result redone as it moves. It has as many inlets as the expression takes (`#(+ %1 %2)` or `(fn [a b] …)` two),
  so `fn 2` is gone. Its right inlets follow the rule of material: after a collection or a tree on the
  left they send again at once, after a loose message they wait, ^:hot always. It is no longer a code box: no { }, no code window, no `(code :bN …)`. Longer code goes in a
  script.
- **Arithmetic after a list answers on its right inlet too (#650, chosen by the maintainer).** `+ 12` (and `-`, `*`, `/`,
  `!-`, `!/`) given a list on the left (a chord, several notes) adds the new argument at once, as the rule of
  [Conventions](docs/conventions.md) asks for material; after a loose number the right inlet still only stores.
- **Code boxes open with { } and ⌘↓, and show only what their code says it does** (#650, chosen by Llorenç). A
  double-click on the code of a script, faust~, pattern or pbind no longer opens it: a double-click changes a box's
  class, on every box. Their code opens with **{ }** in the header, as a tree's does, or **⌘/Ctrl+↓** with the box
  selected (also on a tree, canvas or score; ⌘/Ctrl+↑ closes the window). A double-click on the right half of a data box's
  header no longer opens its data either. In the patch the box no longer shows its first line of code:
  only the comment its code starts with, if any (`;; …`, `// …`), as what it says it does; a faust~ keeps its
  controls. fn still shows its one expression, which is what it does. Study 87: a box of a lab is entered by its { }.
- **Study 89: modal exchange, and the tierce de Picardie read.** The engine may close a phrase in the other mode of
  the chorale's tonic or dominant too (G minor, D minor in a chorale in G), as rare as Bach makes it (counted by
  key-by-position, now from the catalogue's keys). The catalogue reads a minor key's last chord with its tierce de
  Picardie as a full close there, where the corpus took it for the V of a major key (13 phrases, An Wasserflüssen
  Babylon's seventh among them). A run takes about 1 s in the page (0.6 before).
- **Study 89: Bach's bass drawn where the engine has no cadence like it.** The one-phrase view drew and played Bach's
  three bass notes only when a candidate of the engine sounded them; a phrase in a key the engine does not reach (An
  Wasserflüssen Babylon's seventh, in D minor) showed none. They are now drawn and heard from his own notes.
- **`^:hot` in any box (#650).** Written before any class, `^:hot` makes every inlet hot: a value on another inlet
  sends the last value that came on the left again (`^:hot + 5`), as it already did in the boxes
  of clojure.core. Orders (keywords) are not sent again. The engine does it (`eng/hot-box?`), for every box that does
  not read `^:hot` itself.
- **Hot and cold inlets by what comes on the left (#650, chosen by the maintainer).** After material on the left (a
  tree, or a collection: a list, a vector, a map), the other inlets make it again at once: `mt transpose`, `mt invert`,
  `mt augment`, `mt canon` and the other transformations of trees (an interval dragged on the right is heard at once),
  and the boxes of clojure.core given a collection (`conj`, `concat`, `merge`, `take`…). After a loose message (a
  number, a note) they wait, as before (`+`, `max`). Clock inlets still send, and `swap`'s reference still waits. The rule
  is written in [Conventions](docs/conventions.md).
- **Study 89: the key by its relation, the V's figure under the soprano.** `cadence/key-by-position` counted a
  phrase's key by its distance from the chorale's, so the subdominant passed for as common as the dominant (An
  Wasserflüssen Babylon's first phrase closed in C, not G); it now counts the relation (tonic, dominant, subdominant,
  relative…), counted from the key the corpus reads at each phrase's end. `cadence/figure` now reads the soprano's last two notes, so a 7th the soprano holds and resolves (do–do–ti,
  fa–mi in G) costs as little as Bach makes it there. Tables recounted.
- **mt par and mt seq say when their voices are barred apart (#650).** When the joined voices keep their measures but
  not how long they last (a source augmented, or in another meter), the box shows ⚠ (its border, and why when hovered:
  "bar 1 lasts 3 beats in voice 0, 4 beats in voice 1"); the tree goes out all the same, not mended. `ct/misaligned`
  says where, for the app and Study 88 alike. **Both inlets of mt par and mt seq take a tree now**: a tree on the right
  makes them again too, once one has come on the left (before, the right inlet only kept it, so changing the second tree
  of a grove @ changed nothing until the first changed; chosen by the maintainer).
- **Study 87: the inside of a `lab~`** (step B). Several faust~ boxes wired between the lab's outlet~ and the sound,
  each keeping its own program and drawing its controls in its box, named after it (`filter/cutoff`), so two boxes may
  name a control alike. The lab compiles as one Faust program (`kairotic/lab.mjs`: each box's program an environment
  in a group of its name), as counted in `tools/merge.mjs`. Moving a control compiles nothing; variants may cross boxes
  (⇧⌥ on another box's control) and Enter writes each value in its own box's code; the keys play the lab. { } on a
  box (or ⌘↓) goes inside it as one faust~ (a double-click does not: in Kairotic it changes the class); Esc or ⌘↑ comes back up with what was written there.
- **Study 87: one Faust program or one worklet per box, counted** (step B of `lab~`, before building it).
  `tools/merge.html` and `tools/merge.mjs` compare a chain of faust~ boxes compiled as one program with one AudioWorklet
  per box, on chains of 2, 4 and 8 boxes, in Chromium. Two runs: one program spends 36–42 % less CPU with 4 boxes
  (33–39 % with 8), recompiling all 8 takes about 80 ms (one box alone, 11–21 ms), and the two sound the same. By the
  rule fixed before counting (≥ 30 % with 4 boxes and < 150 ms with 8) the lab~ of the study compiles as one program.
- **What a grove @ sends out, fixed as a tree of its own (#650).** `(bake! :bN)` of a grove @ (or of an outlet inside
  one), and ✓ tree in the header of a score or roll camera, make a new tree box beside it with that tree, in one event:
  its own from then on, which changing the trees upstream no longer changes.
- **The variants of a faust~'s slider, in the app** (from Study 87): ⌥+click a slider (a click: ⌥+drag still moves
  it) shows its sound at seven values across its range, each rendered offline from the compiled code and drawn as its
  wave and spectrum; ⇧⌥+click a second slider makes a 4 × 4 grid. A click or the arrows hear a cell, only sounding;
  Enter writes the values in the code as the sliders' initial ones, one event; Esc closes. `(variants :b3 "cutoff")`.
  A faust~ selected is also played by the computer's keyboard (a…k from C4, z x the octave), only sounding.
- **Study 89: marks, and a voice for the figures.** The engine's cadence of a phrase can be marked as heard, serves
  (pinned) or doesn't serve, with why; a new hard rule, `cadence/heard`, stops proposing what sounds like a cadence
  marked so: in its phrase, or with ⇧ in every phrase where it sounds alike, saying how many phrases it touches. Cadences that sound alike with the soprano and the bass alone say so, and an optional
  ghost voice sounds what the figures say (the 6 of ii6/5, the V's 4–3), one note per chord below the soprano.
- **Linked views in a grove @ (#650).** A note selected in a score camera is marked in the continuum of the tree it is
  written in, and one selected in a tree is marked in every camera that shows it, also after `mt par`, `mt seq` or a
  transformation. Every note expanded from a tree box knows that box (`mt/expand-source` puts `:box` beside `:src`), so
  a camera after `mt par` no longer takes the second tree's notes for the first's. `ct/svg` takes `:linked`.
- **Study 89: the cadence's bass as a line.** Its three notes are placed each in the octave nearest the next, so that
  IV–V–I or ii6–V–I rises by step in every key (in some keys it fell a 7th: the lowest octave was cut at D2).
- **Study 89: a catalogue of Bach's cadences.** A new reader (`engine/reading.cljc`) reads each phrase's cadence from
  Bach's four voices, on the beat and its eighth: its three chords figured, what the V carries, and the formula of
  IJzerman's it is an instance of (2032 of 2271 phrases), or none, with its shape, commonest first. The one-phrase view
  shows his cadence as read there, and beside each cadence how often Bach uses its formula under that soprano.
- **Study 89: one phrase first.** The page opens on one phrase: its soprano over the three bass notes of Bach's cadence
  and of the engine's, each figured as a continuo player reads it (a new `figured-bass` in the engine), and rule by
  rule what each costs the two, with its why, so that what pulls towards each can be read. The whole chorale follows.
- **Study 89: clefs, key signatures and whole bars.** The page drew no clef or key signature (it gave the continuum no
  place for them): Verovio now draws them as in the app. In 3/4 a phrase's last chord is held up to where the next
  phrase starts, so the bars after a fermata stay whole (the corpus's beats were right; the drawing dropped the rest of
  the bar). Majors are named with a capital (`G`, `Bb`). It plays on Study 76's soft organ, each note held its length.
- **A small letter alone is a note, not a key.** E major is `"E"`, E minor `"em"` (or `"e minor"`), everywhere in
  Kairotic: `kairotic.spell`'s `parse-key` no longer reads `"e"` or `"eb"` as a major key, and `@kairotic/rules`
  0.45.0 and `@kairotic/cac` 0.19.0 (whose `parseKey` read it as minor) no longer read it either. A tree with such a
  key warns (`mt/warnings`: write E or em) and is read with no signature; the key field of the continuum says the
  same; `cac` refuses it with that message. `sp/key-problem` says why a key is not one. Examples, help, the tree
  tutorial and the tests write `"Eb"`, `"D"`. Behaviour changed without keeping the old reading (alpha; no works
  are kept that use it).
- **Study 89: a chorale's cadences in movable do, with IJzerman's 7ths and named formulas (#731).** Every degree is a
  syllable of movable do, the minor read from do, over the line of fifths as `kairotic.spell` keeps it; keys are named
  with majors capital and minors small (`Gb`, `c#m`) and stand at a distance (their signatures). The key of a cadence is weighed by its
  distance from the chorale's and the previous close's and by the soprano's notes out of its scale, the tables counted
  in the key the corpus reads. A 7th in the soprano is prepared and falls by step unless it is of the V's family and
  goes where it leads, or passing. Each cadence names its chord before the V (ii6/5, IV, I6…) and the formula it is an
  instance of (simple, compound, with 6/5 on fa, tenor…), with what that formula asks of the steps below. Held out:
  Bach's whole cadence first in 14 % of 439 phrases; his bass and figure first in 17 % (13 % before).
- **Major keys written in capitals: Bb, F, G (#88).** `sp/key-name` (and the new `sp/key-text`) name a major key with
  its letter in capitals, as a score does, and the others as before (`c#m`, `d dorian`): the continuum's key field shows
  and writes them so, and a transposed key comes out so. (A small letter alone, below, is no longer a key.)
- **The clef and key signature show on any page (#650).** The place of the key over them (`.ct-keyhit`) is transparent
  in itself, not only by the app's style: Study 88 and other studies no longer draw it black over them.
- **↑ ↓ and + − on a note just written into an :rtm (#650).** ↑ ↓ move it a semitone (⇧ an octave), that note
  alone, named in the key; + − make its share twice or half as heavy among its siblings ([1 1 1 1] → [1 2 1 1]): the
  measure stays whole, the others take the rest. The :rtm stays as it is written.
- **A proportional rhythm (:rtm) edited in the continuum where it is written (#650).** A click puts the cursor on
  the share there; a letter gives its note that pitch (a rest becomes a note), and a number then a letter divide the
  share in n, as a cell of the grid is divided (`[1 [1 -1 -1]]`). It stays an `:rtm`: its pitches are written out, one
  for each note, when they repeated. Its tuplets are drawn with their brackets.
- **Tuplets in tuplets in the continuum (#650).** With the cursor in a written tuplet, a number divides the slot
  under it: a tuplet in the tuplet, written when a note goes in (3 in a slot of a triplet, a ninth of a beat each).
  Notes are written, moved and drawn inside at any depth; the brackets step up, the outer one highest. A voice with
  nested tuplets is no longer refused.
- **Tuplets drawn in the continuum, and a cell with notes can be divided (#650).** Each written tuplet has its
  bracket and number over the staff. A cell that holds notes is divided too: each note moves to the slot nearest where
  it began, with its pitch and name, and the new note takes its own slot; a note that crosses the cell's edge still
  refuses the division.
- **A number divides the cell of a continuum's grid at the cursor; tuplets written there (#650).** 2 4 8 divide it in
  halves, quarters, eighths (no longer the grid of the whole piece), 3 5 6 7 in a tuplet (3 in the time of 2, 5 in 4);
  the cell is drawn with its number, and a click in it keeps its slots. A letter there writes the note in its slot: where
  the cell holds only rests they make way for the slots (a `[:tuplet {:ratio [3 2]} …]` when n asks for one), and the
  next letters fill the next slots; 1 makes the cell whole again. A voice with tuplets can now be written into (a tuplet
  is one item of it, never cut by a bar line). A cell with a note in it is not divided yet, nor a slot of a tuplet
  (nested tuplets), and the continuum does not draw a tuplet's number once written.
- **Study 89 · elaboration: one model for problems of composition, and a chorale's cadences (#731, #353).** A problem
  is a ladder of steps; each step chooses, place by place, among candidates that named rules judge (hard ones refuse,
  soft ones cost), and keeps every reason; what an earlier step chose reaches a later one as given and cannot be
  changed by it. The engine is Clojure (`.cljc`), compiled to JavaScript by Squint (`tools/compile.mjs`, the output
  kept and checked in CI). Its first step for a chorale under a given soprano decides each cadence whole: key, type,
  the bass's last three quarters and what the V carries (a 7th, a 4–3, a 6/4), the soft rules counted in Bach. On the
  held-out chorales Bach's cadence is the engine's first in 13 % of 439 phrases and among its first three in 30 %
  (uniform: 0.7 %). The page draws the alternatives as ghosts in a continuum, lights the rules that judged one in the
  code, and redoes the ranking while a weight is dragged.
- **A continuum shows each measure's grid level by level (#650).** The grid comes from the meter (4/4: beats, their
  halves, quarters…; 6/8: two dotted beats, their thirds…), as an `:rtm` divides its length, and the zoom brings its finer
  levels into sight, fainter level by level. With no grid chosen (1 2 4 8), the cursor moves on the finest level seen
  well. First step of the grid as a rhythm tree: dividing a cell (tuplets) comes next.
- **A whole work as a line of another, and a line as a work (#117, #650).** In Sessions, **Add as a line**
  (`(add-work-as-line "name")`) brings a saved work into the open one: its main line becomes `@name`, with its whole
  history and its own lines (prefixed with its name where this work has the same). **↗** on the tab on screen
  (`(open-line-as-work)`) opens that line as a new work, with its history and the lines it uses.
- **A help patch or a tutorial can become yours (#117, #650).** Lines can be made in a lesson (`patch @x` there no
  longer fails), and they live in it until it is closed. Two buttons on the lesson's bar keep what was begun:
  **Open as a work** (`(lesson-own!)`) makes a new work with the lesson's steps as its history and its lines, and
  **Add to my work** (`(lesson-add!)`) goes back to the work open before and adds the lesson to it as a line
  (`timeline-help`…), with its history and its lines; `class @name` boxes follow the names it takes there.
- **A continuum's key, and its notes named by it (#88, #650).** A click on the clef and key signature opens a field
  for the tree's key (F, dm, Eb; empty: none); the field of a bar number takes a meter and/or a key from that bar on
  (3/4, Bb, 6/8 dm). The notes keep their names; ⇧⌥+click on one (or ⇧⌥+Enter on the selected one) names every note of
  its stretch in one key again, as that key and the notes around it ask, as one event. ↑ ↓ and a…g on a selected note
  name it the same way (in F, a4 ↑ is b♭4), as the cursor already did. A key that changes at a later bar is used to
  name the notes, but the continuum still draws only the key at the start.
- **⌥ on a note of a continuum shows its other names (#88, #650).** ⌥+Enter on the selected note, or ⌥+click on it,
  draws its other spellings as ghosts beside it, each where it sits on the staff with its accidental (b♭4: a♯4,
  c𝄫5); ← → choose, Enter or a click writes the one chosen as one event, Esc closes. `#` still cycles them blind.
- **A note written in a continuum is named as the key asks (#88, #650).** It used to be always a sharp; now it is
  spelled by the key the tree or its voice says, or the one its notes suggest bar by bar, and the line around it
  (`kairotic.spell`, as quantize names a drawing): in F a b♭, in D an f♯, a chromatic line rises in sharps and falls in
  flats. The names already written stay.
- **Changed: one rule for the ports of a box with @, and a grove @ with one outlet (#650).** In `patch @`, `grove @` and
  `lab~ @` the ports are the inlet and outlet boxes inside, left to right, the signal ones first; they are added and
  taken away as boxes. A new `grove @` begins with a tree between an inlet and one outlet (the second, its notes as a
  buffer, is gone: a reader~ wired from a grove @ plays the tree that comes out of it). An outlet checks the trees that
  go through it (`mt/errors`): one that is not valid goes out all the same, with ⚠ and why on the outlet and on the box
  outside. A `tree` box has one outlet too: its second (its notes for a reader~) is gone, since a reader~ wired from
  any outlet of a tree reads its tree; a wire from the old second outlet is moved to the first when a work loads.
- **Changed: `mt seq` and `mt par` join voice by voice (#650).** `mt seq` (the name of the tree's own `:seq`) puts the right
  tree's measures after the left's, voice by voice (a voice the right tree lacks is silent there); `mt par` sounds them
  together, their voices one tree after the other; either way every voice is barred alike, each measure whole
  (`kairotic.continuum/combine`, as in Study 88's grove workshop). Trees not written in measured voices are joined as
  before, in a `[:seq …]` or a `[:par …]`.
- **A continuum zooms and pans anywhere on its paper (#650).** ⌘/Ctrl+wheel works over the whole paper of a tree's
  continuum, not only over what is drawn on it, which no longer shows the box's move cursor; once zoomed, ⇧+wheel (or a
  sideways swipe) moves it in time. Without a modifier, and not zoomed, the wheel scrolls the page as before. Study 88
  does the same.
- **Study 88: `grove @` as a workshop where trees are recombined (#650).** Several sources, each a tree with its own
  history; a chain of steps for each (`mt transpose`, `invert`, `retrograde`, `augment`) that makes a new tree of it
  without touching it, its numbers dragged while what comes out is made again; the sources combined with `mt par`
  (together) or `mt seq` (one after the other), every voice barred alike; one outlet with the joint tree, checked
  with `mt/errors` (when it is not valid it comes out all the same, with ⚠ and why). A camera looks at any source or at
  what comes out, a note selected in one is marked in the others (a click in what comes out selects the note of the
  source it was made of), and ✓ bakes what comes out into a tree of its own. When the voices keep their measures
  but not their time (a source augmented under `mt par`), what comes out says so with ⚠, bar by bar, and is not mended.
- **Claude answers again in the claude.ai artifact** (fix, #382). The description of the `work_history` tool had grown past the
  1 KB claude.ai takes, so it refused every request for a patch; a long history now answers with as many of its last
  events as fit. A test checks the limits of every tool.
- **A Euclidean rhythm is heard and seen while its numbers are dragged** (#650). `euclid 3 8` dragged to 5 sends the
  new pulses at once, if it had already sent some, so the necklace, tree and score after it follow; a `necklace`
  keeps its rhythm while its own numbers are dragged, and draws it. A component's `:retext` may now answer as
  `:receive` does, to show the change or send it again, and gets the arguments before as `:was`
  (@kairotic/rhythm 0.8.1).
- **`mt seq` and `mt par` take a voice alone as a piece of one voice** (fix). A rhythm from a `necklace`, a `[:voice …]` with no
  `[:piece …]` around it, was joined outside the measures; each voice now keeps its measures and its meter.
- **⌘/Ctrl+↓ on a `pbind` or a `pattern` just made opens its code** (fix), once its package is here; it did nothing before.
- **Three example works compose inside a `grove @`** (#117, #382): the canon, the phrase and its answer, and from played to
  written end by putting the trees and what transforms them in a grove, with what plays and shows the result outside.
- **Asking Claude to change a patch costs much less** (#382). It read, and had to write back, the whole source of the official
  packages in the work: in the example works, 58,000 to 167,000 characters a request; now about 34,000, nearly all of
  them its instructions. The packages stay in the work as they were.
- **Links and Claude read back all a patch says** (fix). A patch with a named box (`name-box`), a kept buffer's recipe, a
  pinned line or a muted `lab~ @` was refused («a link can only make a patch»).
- **A pbind goes on where each key was** (#84). With `loop` or a number of passes, every key started again when the
  longest sequence ended, so five degrees over three durations always gave the same five notes, and a rhythm such as
  `#pat/euclid [3 8]` was cut short under four degrees. Now every key goes round on its own, as with SuperCollider's
  `Pseq(…, inf)`, and the lists shift against each other; the same in a `pattern` box's `(pbind …)` and with a
  `:tree`. A looping pbind whose lists have different lengths, or that draws at random in a loop, sounds different
  from its second pass on; to have a figure repeat exactly, give its lists the same length. `@kairotic/patterns`
  0.3.4 says so in its help.
- **A looping `pattern` repeats events written by hand** (#84). `pattern 7 loop` and `pattern 7 4` only reached a
  `(pbind …)`: code that returned a list of events played it once. Now that code is evaluated again for each pass
  (drawing at random anew, from the same seed), and so are phrases that count their own passes:
  `(concat (pbind a 1) (pbind b 1))` goes round both. `@kairotic/patterns` 0.3.5.
- **The History folds**: neighbouring changes are drawn as one piece that says what it did (*4 boxes, 8 wires*, *gain~ 0.2 → 0.8* with its curve) and opens with a click; a slider goes from every change, drawn as before, to by box (the default), by type and from mark to mark. Select a box and its own changes appear under the history, its numbers as curves. The history itself, its points and Ctrl+Z are the same (#298).
- **Study 92 · fold**: the history of a work read at several distances (every change, by box, by type, from mark to mark), drawn folded, in lanes and one box at a time. (#298).
- **Claude composes inside `grove @`** (#117, #382). A patch as code can now say what a box with @ holds,
  `(box :b1 "grove @canon" 40 40)` `(inside :b1 …)`: checked at every level, and put in the box's line when it comes in
  (a patch made by Claude or by an agent, or a link written so). What Claude reads asks it to put the trees and what
  transforms or composes them in a `grove @name`, with what plays and shows the result outside, and three of its short patches
  show how. Asked to change a patch, Claude now reads what its boxes with @ hold, and changes it as a new point of
  their lines.
- **A renamed line keeps its boxes' class** (fix). Renaming the line of a `grove @` or a `lab~ @` wrote its boxes as `patch @`.
- **Changed: writing in a tree's continuum keeps the measures whole (#650).** After a note is written (or made longer
  or shorter), every voice in measures is barred again alike: the last measure filled with a rest, the other voices as
  long, the measures past the last note taken away; notes tied over a bar line are rewritten as one and cut again
  where the bar line falls now, so a score or a roll of it is right. The cursor moves on a grid (1 2 4 8: a beat, its
  halves, quarters, eighths); inside a note or a rest the new note takes the rest of it and nothing moves. A click on a
  bar number opens a field for the meter from there on (3/4, 6/8…), written in every voice as one event. Study 88 does
  the same, its continuum's drag pans again and its clefs are Verovio's.
- **Study 88: inside a `grove @`, with a continuum camera (#650).** The page is the line a `grove @motif` holds,
  drawn as its patch (inlet, tree, outlets, the step, a box for each camera, each leading to its part of the page), and
  a continuum is one more camera beside the score and the roll: linked selection and ghost, a cursor and a…g to write
  notes into the data (one event each, with its why), Ctrl/⌘+wheel and a drag to zoom and pan its time.
- **Zoom and pan in a tree's continuum (#650).** ⌘/Ctrl+wheel, or a pinch, over a continuum zooms its time around
  the pointer, as close as a ten-thousandth of the piece; dragging its paper moves it in time once it is zoomed (a
  click that does not move still puts the writing cursor); ⌘0 / Ctrl+0 shows the last one zoomed whole again. The
  window is yours alone: it is not written in the tree or in the history. Notes, cursor and bar lines outside it are
  cut at its edges, clear of the clef.
- **Time threads: which lines a timeline governs (#172, #650).** A dashed thread goes from each `timeline` box to
  every line box it holds as a track; it takes no inlet. Drag from the timeline's ◷ handle to a line box to make it
  a track (`(add-track! :b5 :b1)`, its newest point from step 0), click a thread and press Delete to take it away
  (`(remove-track! :b5 :b1)`, a new `:untrack` event of its data); a line held by two timelines shows ⚠.
  **Changed:** a timeline keeps its tracks by the name of their line (`{:tracks {"@bass" […]}}`), not by box id, so
  every box that uses that line follows it, and any box with @ (`patch @`, `lab~ @`…) can be a track; its left
  outlet says `{"@bass" point …}`. A timeline kept by box ids is renamed by their lines with its next change.
- **Writing new notes in a tree's continuum (#650).** A click on the paper of a continuum, between its notes, puts a
  cursor there, on that staff and drawn where the note will begin; a…g writes a note of that name (the nearest one to
  where the click was) with the length of the note before it, and the notes after it come later (a measured voice is
  barred again, a note across a bar line tied over it); on a rest the note fills it. + and − double or halve the note
  just written, ↑ ↓ move it a semitone (⇧ an octave), Esc takes the cursor away; each key is one event. Voices with
  tuplets, parallel voices or fragments are not written this way yet.
- **Every `class @name` box is as wide as its name (#117, #650).** `lab~ @`, `tree @` and the rest now widen with their
  name as `patch @` did, and the badge (↻, ⌖, ▸, ⚠) sits in its own place after a thin rule, apart from the name.
- **`grove @name`: a composition sub-patch with a line of its own (#117, #650).** The sibling of `lab~ @` for musical
  data: inside go trees, `mt` boxes, `fn`, `quantize`, judges and cameras (`score`, `roll`). A new one begins with a
  tree between an inlet and its two outlets; a `tree` box rewritten as `grove @name` goes inside with its tree and its
  history; a bare `grove` typed in a box becomes `grove @groveN`. **Changed:** `tree @name` is gone (no work used it
  yet): `tree` is a component without a line of its own, inside a `grove @` or outside.
- **Study 87: variants and the keyboard (#650).** ⌥+click a slider of the synth and the variants show its sound at seven
  values across the slider's range (⇧⌥+click a second one: a 4 × 4 grid of both), each rendered offline from the code
  already compiled; hearing a cell moves the control (only sounding), Enter keeps it as the control's initial value in
  the code, Esc closes. The keys a…k and a MIDI keyboard play it (a pitch control and its gate), and a MIDI knob moved
  with a control selected is joined to it.
- **Changed: freqt is now `canvas hz`, one canvas box (#650).** A canvas written `canvas hz` has time (beats from 0)
  and frequency (Hz, log) as its axes: it takes notes, tunings and bar grids, and a `quantize` box reads it into a
  tree, as a freqt did; `freqt` is no longer a class (no work used it yet). Two behaviours are unified: a
  number in `[:note t pitch dur]` or `(note :bN t pitch dur)` is now Hz on every canvas (it was MIDI on a freqt; a
  name such as "c4" is unchanged), and axes (`:ax`) in what a `canvas hz` loads are left out instead of turning it,
  silently, into a canvas with free axes. The help of `freqt` is the help of `canvas hz`; `@kairotic/analysis`
  0.9.1, `@kairotic/io` 0.2.6 and `@kairotic/patterns` 0.3.3 only rename it in their help.
- **`lab~ @name`: a signal-processing sub-patch with a line of its own (#117, #650).** A piece of sound worked on
  and refined apart from the work, as a tree is a piece of musical data. Its line is a patch (`faust~`, `osc~`,
  `gendy~`, `ring~`, analysers, controls, other `lab~ @`) whose `inlet~`, `inlet` and `outlet~` boxes are its ports;
  outside it shows only what is presented inside, and a click on its @name enters it. A new one begins with an
  `inlet~` wired to an `outlet~` and an `inlet` for messages; a bare `lab~` written in a box gets `@lab1`… A `faust~`
  box rewritten as `lab~ @name` goes inside, with its code and history, between ports made from its code (an
  `inlet~` for each audio input, an `inlet` for messages, an `outlet~` for each output). A line's `:template` can be
  a function of the box rewritten, and `:takes` names the classes it takes in. **Changed:** `faust~ @name`, on main
  for a few hours, is gone: `faust~` is a component without a line of its own, inside a `lab~` or outside.
- **Changed: the continuum's bar lines and accidentals (#650).** A bar line is now one dashed, faint line across the
  whole drawing, every staff, with its measure's number at the top; an accidental ends further left of its head, so
  a double sharp or flat no longer touches it.
- **A ramp dragged with ⌥ goes on (#650).** While a number of a ramp, metro or counter was dragged, the next sending
  of the trees forgot it a moment after each step, so a ramp stopped again. A ghost now keeps it as `text!` does.
- **`faust~ @name`: a synth in a line of its own (#117, #650).** As `patch @name` and `tree @name`, it uses the line
  called name, made if the work has none with one `faust~` inside, and a `faust~` box rewritten so takes its code and
  its history there. Entering it (a click on its @name) opens that `faust~`'s editor, its patch of elements beside
  its code. Its ports are that `faust~`'s, so they follow its code (two outputs, two outlets), not inlet or outlet
  boxes: a class's `:line` can say `:ports :holds` (`kairotic.components/box-ports`). Outside, the box shows only
  what is presented inside. A `faust~` without @ is as before.

- **Fixed: what a page that was busy for a moment lost (#125).** The browser tests failed now and then on a loaded
  machine, each time a different one; three of the causes were in the app. The engine counted every message it found
  due at once as one instant, so after a pause of the page a box that receives many (a `realize~` listening to a
  `features~`, 150 values a second) was cut as a loop, losing its own later message: its gain stayed where it was. A
  value an analyser hears (`pitch~`, `onset~`, `features~`) now keeps the time of the sound it was heard in, even when
  the page reads it late: `transcribe` started a note late, or lost it, when the page was busy as it wrote its first
  notes. A tree box made and filled by one command no longer stays on "Loading the notation". In the tests, the
  storage test waits for IndexedDB to say it has the data instead of a fixed 1.5 s, and the theory tests keep what
  print boxes printed instead of reading it before the page takes it.
- **Futuribles asked for with the keys, and the single handle (#172, #650).** With a box selected, ⌥+Enter shows the
  futuribles of its first outlet and ⌥+→ ⌥+← those of the next or the previous one, in place of those shown;
  ⇧⌥+Enter (`(offer-handle! :b3)`) shows those of the box from whichever outlet, each wired from the outlet the corpus
  used for it (`kairotic.futures/handle-futures`; among five 65 %, 70 % with the outlet given, leaving each source
  out over 303 wires).
- **A tree box shows only its continuum; a roll box is a camera, like a score (#650).** A tree is seen as its
  continuum and edited there (click a note, then the keys of a score) or in its text ({ }); a single-staff continuum
  is now 100 px tall, 80 px a staff. A new `roll` box shows the tree on its inlet as a piano roll, as `score` engraves
  it: it holds no music, has no outlet and changes nothing. A `score` box shows or hides the tree's layers (analysis,
  lyrics) with `show-layers`, as a tree box does for its code window. **Changed:** a tree box can no longer be shown as
  a score or a roll (no ⇄ in its header; `(view :bN :score)` or `:roll` leaves it a continuum), and works that showed
  it so open it as its continuum; drawing or dragging notes on a tree's roll is gone until the continuum can be drawn
  on (from code, `stroke`, `move-stroke` and `erase-stroke` still edit a tree), and so is alt-click on its score
  (`division!` and `enharmonic!` remain). Wire a `score` or a `roll` from the tree to see it so.
  A `freqt` is now only a canvas of strokes: no score view and no edits outlet (two outlets, not three; a work that
  showed one as a score opens it as its drawing). To read its strokes as a score, a `quantize` box writes them into a
  tree box, and a `score` wired from the tree engraves it; `quantize`, `quant`, `division!`, `track!`, `downbeat!` and
  `enharmonic!` work on its buffer as before, but the clicks on its score (alt, shift-alt, ⌥⌘) are gone with it.

- **Futuribles chosen with the keys (#172, #650).** While futuribles are on screen, ← → go from one to the next and
  ↓ ↑ to its tail and back, as in the suggestions of the field of a new box; the one chosen is outlined, with all of
  its why. Enter keeps it, Tab keeps it or the first, Esc lets go of it and then forgets them all; a click chooses one.
- **⌥/Alt+drag from an outlet shows what may follow it (#172, #650).** As you press, the futuribles of that outlet
  appear under its box as ghosts: dashed wires, each with its why under it, its tail fainter below. Let go on one and
  it is written with its wire (one event); on an inlet, a plain wire and they go; on the paper they stay, with ✓ ✕
  beside each, until one is kept or Esc forgets them. They are placed inside what the patch pane shows.
- **⌘/Ctrl is an order, ⌥/Alt shows alternatives (#650).** Four gestures move from ⌥ to ⌘/Ctrl so that the
  modifier keys follow one rule (⌥ alternatives, ⌘ an order of yours, ⇧ widens either): a probe on a wire is now
  **⌘/Ctrl+click** on it; a presented box is moved, in presentation, with **⌘/Ctrl+drag**; on a canvas or a freqt
  a stroke is drawn freehand with **⌘/Ctrl**, and a stroke dragged with **⌘/Ctrl** leaves the measures. Elsewhere on
  a box, ⌘/Ctrl+click still opens the inspector. **Changed:** ⌥ no longer does these four. The keys page gains a
  section on the modifiers. (The fifth, ⌥⌘+click on a note of a freqt's score, goes away with that score view.)
- **A ramp, a metro or a counter goes on when its text changes (#650).** Changing a number of a sounding box (⌥+drag,
  the field, the REPL, a ghost) no longer starts it again from nothing: a `ramp` on its way keeps where it is and goes
  on with its new length and ends, a `metro` keeps ticking at its new interval, a `counter` keeps its count with its
  new step. Components can say how with `:retext`; a box without it, or a box given a new class, forgets what it held
  as before. **Changed:** before, these boxes stopped and waited for a new bang. **A `loadbang` has a bang of its
  own:** the circle inside the box sends its bang again when pressed.
- **Futuribles from an outlet (#172, Study 84).** `(futures :b3 0)` lists what may follow an outlet, counted in the
  tutorials and the help patches (`core/kairotic/futurestable.cljs`, generated by
  `studies/84-futuribles/tools/table.mjs`), each with its why (what the box does, how many times, what it implies)
  and its tail. `(offer-futures! :b3 0)` shows them as ghosts: new boxes with their wire, seen, not played, not in
  the history, each with its tail fainter below it; keeping one writes it as one event and takes the others away
  (its tail stays a ghost; a tail kept brings its box). Ghosts can now be new boxes. Measured
  leaving each source out: the right box first 45 %, among five 69 % (38 % without the outlet). The ⌥+drag gesture
  that asks for them comes next.
- **A tree's continuum draws every voice, and edits it (#650, #217).** The continuum of a tree box draws each voice on
  the staves of its lens (one staff a voice, each with its clef, by default; `(lens :bN :closed)` two), one above the
  other, and the box grows with them; before, it drew only the first voice. Clicking a note selects it, and the keys of
  a score change it (↑ ↓, a…g, #, + −, ← →, Delete), each one an edit of the tree.

- **The README says where Kairotic is going (#650).** A new section, in English and Spanish: the time of the
  creative process as a branching tree with its futures in ghost, Kairotic as a place to learn, and AI without black
  boxes. It now names the lines too, each with a history of its own, and the timeline that plays them from a
  point of it.

- **Kairotic on a phone (#650).** Up to 860 px wide, the patch takes the screen and one bottom sheet gathers the
  tabs of the panel and of the dock (Code · Help · History · REPL, and Components, Room, Claude under ⋯), dragged to
  three heights: folded, half, almost full. The patch's header puts Present, Perform, Learn and Annotate under ⋯; the
  inspector opens as a bottom sheet and the code window full screen; the app keeps λ above the keyboard. The editor
  now has a viewport for phones (it was drawn at desktop width and zoomed out); `?present` and `?embed` keep theirs.
- **The app is one screen; History and REPL are tabs of a dock under the work (#650).** The page no longer scrolls:
  the patch and the panel on the right take the height of the window, and under them a dock has two tabs, History
  and REPL, folded or open (Ctrl/⌘+J, its ▾, or a click on the open tab; its bar dragged to a height). Folded, its
  bar sums up where the history is and the REPL's last answer. `(dock …)` from the REPL. What the History uses less
  (Follow the front, Simultaneity, Merge, Release, Forget) is under its ⋯, and the REPL's cheat sheet moved to the
  Help (REPL, its commands written in λ with a click). Present and Perform fold the dock while they last.
- **Names in the code are links (#650).** In the Live view, the Code tab and the code window `{ }`, hovering a name
  shows its docstring (a command such as `box`, `to`, `keep!`) or the usage and doc of the box it names (`:osc-`,
  `"osc~"`, `map`); ⌘/Ctrl+click on it opens its help (a function of clojure.core without a box: its page on
  clojuredocs.org). The code editor's bundle gains `onName` for this. Going to the source of a function is left for
  later.

- **A tree that reaches a tree box is a ghost of it (#650).** A tree on a tree box's inlet (from a `fn`, an `mt` box, an
  engine, another tree) is shown with a dashed frame, sent on and heard as a ghost, and written only when it is kept:
  ✓ keep in the box's header, or `(keep! :bN)`, as one event whose why is what made it (a `fn`'s expression); ✕ or
  `(discard! :bN)` forgets it. A tree box can so take its own tree back, changed. **Changed:** before, a tree on the
  inlet replaced the box's tree at once, and its own tree back was refused.

- **`faust~`: a fresh compiler after each compile error (#650).** libfaust is WebAssembly built without catching
  exceptions, so an error (code that does not parse, a negative delay, a filter of negative order) can stop it half
  way and leave its memory undefined, which showed later as errors such as "memory access out of bounds". The next
  compile now loads a new compiler; what was already compiled keeps sounding. The same in the recipe of the code
  window and in Study 87.

- **`score` is a box of its own: a camera on a tree (#650, #380).** It holds no music and changes none: it shows the
  tree that last came on its inlet, engraved through its own lens (`(lens :bN :closed)`, `[:lens …]`); the notes are
  changed in the tree. There can be as many scores of one tree as wanted. **Changed:** `score` is no longer another
  name for a freqt shown as a score; a `score` box of an older work, which held a buffer, is now this camera and shows
  nothing until a tree reaches it.

- **The Pages backend is ClojureScript (`core/backends/gun.cljs`).** What gives the page its database, rooms, user
  and Claude outside claude.ai (GUN, a key pair kept in the browser, the visitor's own Anthropic key) was
  `gun-backend.js` and `site/boot.js`; it is now one ClojureScript file, the same objects with the same shape
  (`window.kairoticBackend`), so the page and the tests read it as before. The Pages edition evaluates it first
  (`window.kairoticPreload`), before the page's other files are read. Nothing in it is a hot loop: it waits on GUN,
  SEA and the network. `window.KairoticGun` is gone; nothing else used it.

- **Gestures: an exercise practised without the screen (Studies 81 and 83, #650).** A gesture on the instrument is
  an event of the plan: `:user/stop` ends the phase as the Stop button does, `:user/again` takes it from its start,
  unjudged (every phase made by `fromExercise` has that transition), and starts a run between runs. Which gestures
  say so is data, in `instruments.edn` (the piano's soft pedal is *again*, its three keys below C1 *stop*; the
  organ's swell pedal and a key below C2) or an exercise's `:gestures`; the computer's Esc and ⌫ always. A note taken
  as a gesture is not heard as played, and the page lists the gestures. A phase left early now stops its metronome.


- **No click when the text of an `osc~`, `gain~`, `sig~` or `phasor~` changes (#650).** A new text (a number
  ⌥+dragged, written in the box, from Live or the REPL) used to make a new node: the oscillator began again from
  phase 0 and the gain jumped, a click at every step of a drag. Now the same node goes to the new value, gliding
  in about 10 ms (`:audio :update`, as `pan~`, `space~` or `adsr~` already did).
- **A ghost that is discarded sends again what it changed (#650).** `preview!` and `discard!` send the trees again
  toward what they change, as an edit does: a `fn` box whose code is being dragged is redone with each value, and
  comes back to what its own code gives when the ghost is discarded.

- **One ghost for every preview (#650).** What a box would be, seen and heard before it is written, is one thing
  in the app: `(preview! {:texts {:b3 "osc~ 230"} :sources {:b4 "(fn …)"} :data {:b2 tree} :why "…"})` shows it
  without touching the history, `(keep! :b3)` writes it as one event, as the box's own gestures would (`(keep!)`:
  every ghost), and `(discard! :b3)` forgets it; `(preview)` says what it is and why. `keep!` is the one that
  already kept what a canvas, freqt or score shows: a box with a ghost keeps its ghost. Dragging a number (in a
  box, its inspector, the Live view) is a ghost kept when it is let go; a new text forgets what the box held while
  it sounded, a new source keeps its state.
- **A script's function is written as code, not as a string (#650). Behaviour change, decided by Llorenç:** the
  Code tab writes `(code :b3 (fn [m] …))` and Live code takes `[:script (fn [m] …)]`, comments and line breaks kept
  (the box still keeps its source as text; a string is still read). So its numbers are ⌥+dragged like any other,
  in the Live view and in the code window `{ }` of the box, which now has ⌥+drag too: the box sounds with the code
  while it moves, and it is applied when let go. Faust code stays a string. Works keep their scripts as they were:
  they are written as code the next time they are shown.
- **`fn`: one Clojure expression as a step (#650, #12).** A code box whose source is a function
  (`#(mt/transpose 2 %)`, `(fn [t cell] …)`, `:pitch`): what comes in on the left goes out as `(f value)`, with
  what came last on the other inlets (`fn 2`) as the next arguments, and a bang sends it again. The value it gives
  is shown under its code, as natto.dev shows a pane's. Changing its code redoes it at once: the tree above it is
  sent to it again, with ▶ off too. Unlike the `clojure.core` boxes, it evaluates code, so in a shared room it
  waits for `(trust-scripts true)`, as a `script` does.

- **Study 87 · synth: the inside of a `faust~ @name` box, first step (#115, #650).** Its patch of Faust's elements,
  its code and its sound in three linked views: a box selected marks its definition in the code and draws what
  leaves it (rendered offline from the patch cut there), and the cursor in a definition selects its box. Its
  sliders and buttons are drawn in their boxes and moved there with no key: they only set their parameter on the
  sound that plays, compiling and writing nothing; other numbers are written, not dragged (dragging any number and
  compiling as it moved could stop the compiler). ⌘+click on a wire puts a probe with its wave on it. Moving a box changes only the layout comment and compiles nothing. Studies only: the app's
  `faust~ @name` comes later.

- **Study 88 · studio: one tree, many cameras (#117, #380, #650).** The first study of the composition studio a
  `tree @name` opens. The tree is the data, shown as its code; a score (through a lens) or a roll is a camera that
  frames voices and bars of it and holds no music. A selection is a path in the tree, marked in every view at once; a
  step on it (`mt transpose k`) is drawn as a ghost while k is dragged and kept as one event, with its why, when let
  go. Engravings are timed (about 30 ms for two voices, four bars).

- **Everything that holds a patch is a line with a name (#650, #117).** `patch` written in the field where boxes
  are written, or `(box "patch")` / `(text! :bN "patch")` written by hand in the REPL, becomes `patch @p1` (`@p2`… when taken), an embedded patch with a line of its own, whose name can be
  changed like any line's (`rename-line`). Duplicating a `class @name` box makes `@name-2` (`-3`…): a new line with
  a copy of the history of the one it used, so the two can part from there. The work's code (a box written with its
  id, `(box :b3 "patch" …)`, as the Code tab, links and releases write it), live code, a lesson, Perform and the
  scratch patch still make a plain embedded patch. **A work from before brought into the new base** (Archive →
  *Bring into the new base*) has each of its embedded patches turned into a line `@pN` once, with the history it
  had inside its box, the patches inside those too; the Archive itself is left as it was. `(name-embedded!)` does
  the same for the work open.

- **One way down and up the levels (#650, #117). Behaviour change, decided by Llorenç:** a double-click on any box
  now opens its text to change its class, a `patch`, `patch @name`, `tree @name` or `agent` box too; it no longer
  opens what the box holds. What a box holds is entered instead by the **@name of the box, drawn as a link** (a
  click on it opens its line in its tab), or by **⌘/Ctrl+↓** with the box selected (an embedded patch, an agent's
  content, any `class @name`). **Esc** (once nothing is selected) **or ⌘/Ctrl+↑** goes back up: out of an embedded
  patch, or back to the line the @name was entered from, with that box selected. The crumbs above the patch show
  the way down through lines too, each a button back. New commands: `(enter-line :bN)`, `(back-line)`.

- **⌥+drag on a number of the Live view (#650).** The numbers of the Live code are marked while ⌥ is held, and
  dragging one changes it in the code by its last decimal (⇧: one more decimal). While it moves, its form is
  evaluated as a preview: the boxes whose text it rewrites already sound with it, nothing is written to the
  history nor printed in the REPL; letting go evaluates the form as ⇧+Enter does, one event. A form that would
  make or take away boxes is only applied when it is let go. ⌥+drag elsewhere in the editor still selects a
  rectangle. The code editor's bundle gains `onNumber` for this (numbers found by the syntax tree, never in a
  string or a comment).

- **One rule for every box written with @name: `patch @name`, and now `tree @name` (#117).** A box whose class can
  use a line (its definition has `:line`) written `class @name` uses the line called name, and makes it when the
  work has none — **changed:** `patch @name` with no such line used to fail; now it makes the line, empty. A
  `tree @name` begins its line with the tree between an inlet and its two outlets; a box that already held
  something (an embedded `patch`, a `tree`) and is rewritten with `@name` takes it into the new line, with its
  history, as `extract-line` does. Such a box is a `patch @name` in everything but its text: its ports are the
  line's, a double-click opens the line in its tab, and outside it shows only the boxes presented inside it. This
  is where a tree gets a composition studio of its own; `faust~ @name` will follow the same rule.

- **⌘/Ctrl+drag from an outlet, let go on the paper: the field of a new box, already wired.** The field where
  boxes are written opens there, with its menu of classes; the box written is connected from that outlet to its
  first inlet (an idea of natto.dev). Esc leaves no box. A plain drag let go on the paper still makes nothing. The
  field is ready to also offer the futuribles of Study 84 once they can be read from the patch (#172).

- **One `soft.mjs`, `@kairotic/rules`' (#353).** How every engine weighs its decisions lived twice, byte for byte, in
  `@kairotic/cac` and `@kairotic/rules`. Now there is one copy, in rules: cac's kernels (`counterpoint.mjs`,
  `partimento.mjs`) load it from beside them, from npm at the pinned version (`@kairotic/rules@0.44.0`), the page's
  own copy or the repository. `@kairotic/cac` 0.18.0 no longer ships `dist/soft.mjs`: whoever loaded it from there
  loads `npm:@kairotic/rules@0.44.0/dist/soft.mjs` instead (the same file). The studies keep their own copies.

- **The numbers of a box can be dragged, and it sounds while they move (#650).** In the inspector (⌘/Ctrl+click)
  each number has its name (from the usage of its class, or its declared argument): dragging the name right or
  left raises or lowers it by its last decimal (⇧: one more decimal), and ⌥ drags its field too. On the patch,
  ⌥+drag on a number written in a box does the same without opening anything. While it moves, the box already has
  the new value (a preview the history does not keep); releasing writes it, one event. Holding ⌥ marks every
  number that can be dragged, on the boxes and in the inspector. In presentation ⌥+drag still moves a box, and
  inside a canvas or a score ⌥ keeps its meaning (freehand, out of the measures).

- **The `timeline` box: the lines of a work as tracks, in the app (#172, Study 86).** Each `patch @name` box
  beside it is a track; its keys (`(key! :b5 :b1 4 ["s1" 7])`, its data) say from which point of its history each
  line plays at each step. `:play`, `:stop`, `:reset`, a step on either inlet, `[:loop a b]`, `[:rate r]` and a
  transport's `[:sync t0 bpm]`. Playing moves the lines outside the history (their boxes show ▸); `:keep` writes
  where they stand as their pins, one event (`(pin-refs {…})`); `:release` and ■ give them back. The `sequence`
  box of Study 86 is this box's first sketch.

- **A double-click on a box opens it again in the field where boxes are written, with the menu of classes.** It
  was meant to, but the first click redraws the box and the browser's double-click never reached it. Now the second
  press opens the field with the box's text selected and the menu already showing what its class takes; typing
  replaces it, with the same suggestions as for a new box, and Enter changes that box. Action boxes (bang, msg),
  number boxes and knobs keep what a double-click does on them (the grip of an action box opens its text).

- **Study 86: the lines of a work as the tracks of a sequencer (#117, #172).** Each `patch @name` box of a host
  patch is a track whose height is its line's history (snapshots as levels, branches where they leave); a sequence,
  EDN kept by a `sequence` box, keyframes where each track's pin stands over time. Playing writes nothing; a pin
  dragged is one `[:pin …]` of the host, a key changed one `[:data …]`. The host patch draws each line where its
  track stands.

- **Study 82 · Cante: the eight doubtful finals, fixed by ear** (#617). The 8 cantes of cante2midi whose four
  readings of the final disagree now have it set by Llorenç's ear in `cante.edn` (`:fix`): 01 Gabriel Moreno C,
  02 Bernardo el de los Lobitos F#, 06 el Sordera D, 10 Camarón F, 13 el Turronero B, 14 Fernando Terremoto C#,
  16 Manuel Soto B, 20 Camarón C#. The page marks a final fixed by ear with ♪ (no longer ?), and `cards.mjs` says
  how many are fixed and how many are left to decide.

- **Instructions for AI assistants (`AGENTS.md`, `CLAUDE.md`).** Whoever contributes with Claude Code or another
  assistant now finds at the root what the project asks of it: how Kairotic is built, the repository's rules, the
  sign-off (the person is the author; the assistant is `Assisted-by`), the design principles of #650, and that
  matters of taste or direction are the person's to decide. In Spanish in `AGENTS.es.md`; CONTRIBUTING links them.

- **The database is renewed, and the history of your works is shared only if you say so (#382, #172).** The
  page now writes its works at paths of their own (`rooms-v2/<id>`, `data/users/<uid>/v2/works/<id>`), the same
  in GUN and inside claude.ai, and every work and history segment carries `:schema 2`, so that the next change of
  shape can be migrated instead of reset. The works made before stay where they were, read only, in a new
  **Archive** in the Sessions window: each can be opened (to travel its history or download it as a .kairotic) or
  brought into the new base with its whole history; a notice says so once. Nothing is deleted. The Sessions window
  gains a checkbox, off by default, to share the history of the works you create (only the gestures, under CC0),
  and each work's row its own; the answer is kept in the work (`:share`, who, when, licence) and nothing is sent
  anywhere yet. The welcome has an **ES · EN** switch that changes it, the help and the tutorials at once.

- **Study 84 reads the patch's data, not its code (#172).** Its corpus of steps is lowered to the events the
  history keeps (box, text, connect, disconnect, delete, data, …), and the trigram's tokens come from the event and
  the patch before it, so a history read from the app gives the same tokens as the code that made it. Each
  futurible carries its event; held out, boxes and wires are offered as well as before (53.8 % among five, v1
  53.5 %), and 42 of the 79 other changes of the work, which v1 could not offer.

- **An index of the studies (`studies/index.html`).** Kairotic Pages now serves a page at `studies/` that links
  every study from 24 to 85, each with one line on what it tests, in English and Spanish (Spanish where the browser
  asks for it); docs/studies.md says where it is.

- **A prosodic clash has a degree (#536).** `mt/prosody-claims` gives each clash its `:degree`, the prominence
  between the two syllables × the metric levels between their places (½ when only Barlow's rank sets them apart) ×
  the weight of its kind, with the parts in `:degree-of`; a new options argument weighs kinds of clash
  (`{:pairs {[:C :F] 0.5}}`, 0 for none). Study 85 draws each clash as deep as its degree, offers every kind found
  as a weight to move (`prosody.edn` gains `:pairs`) and hides the clashes under a degree chosen with a slider.

- **Live premises and live numbers (Studies 81 and 83, #650).** An exercise's `:premises` name its values by their
  path (`{[:phases 1 :tempo]}`, `{[:material :shortest] :note}`) instead of copying them: the page draws them in
  colour, and dragging one rewrites the file in place, draws the material again and runs the tests on letting go; a
  number left loose in the prose is said, and the four exercises have none. In Study 83 any number of a plan can be
  ⌥-dragged where it is written: the plan is drawn again, the last run runs again and so do the plan's own `:tests`.
  One shared piece, `studies/_shared/live.mjs`, finds a value of an EDN file by its path and writes it anew without
  touching the rest.

- **Study 85 · prosody: the text's accent and the metre's weight in one view (#536, #650).** A sung text and its
  metre side by side — the score (Verovio), a grid with each syllable's prominence above and the metre's dots below,
  the claims with their rule, the tree's code — all drawn from one state: a clash (`mt/prosody-claims`) is marked in
  every view at once, a syllable selected in one is marked in the others, and each class's weight moves with a slider
  while the clashes are judged again. Bach's chorales with the words he set (`tools/sung.mjs`), Bashō's haiku and
  Odyssey 1.1; the weights of each language in `prosody.edn`, proposals to be decided.

- **The text's accent against the metre (#536).** `mt/sung-syllables` says where each sung syllable falls (its bar, beats
  into it, its metric level and Barlow's rank there), voice by voice and verse by verse, with its path in the tree.
  `mt/prosody-claims` judges the text against the metre with named rules (`mt/prosody-rules`; the first,
  `:stress-on-weaker`: a syllable more prominent than the one beside it, in the same line, on a weaker place in the bar)
  and the language's weights for its classes of accent, given by the caller. Each disagreement is a claim with its rule,
  the two syllables' paths and why, in words. Over Bach's chorales (2,196 phrases with words, the first text):
  90 % of the stressed syllables fall on a strong beat, as counted before; the rule finds 1,241 clashes.

- **What prosody knows of a syllable, in the lyrics layer (#536).** A syllable on a note or a chord may carry its
  accent, in its language's own classes (`:accent :S`, `:acute`, `:H`…), its quantity (`:qty :long`, or its morae),
  where a line of the text ends (`:lend true`) and its language (`:lang "grc"`, where it is not the voice's); each
  verse its own. In MEI they go in the `<syl>` itself: `type="accent:S qty:long lend:true"` and `xml:lang`, there and
  back. Nothing changes for a tree without them. The first step of the lyrics layer that aoidos, the chorales'
  prosody, the haiku and the voice read.

- **A message sent right after changing tabs keeps what it shows.** While another line plays, the boxes of the tab on
  screen come into the engine under their line's prefix; they were emptied when the trees were sent, 30 ms after the
  change, so a message sent in between lost what it showed. They are emptied at the change itself (`forget-entering!`).
  It was also why `tests/lines.mjs` failed on the faster runners; a check sends the message in the same turn as the
  change.

- **`@kairotic/app` 0.3.0.** The package the claude.ai shell loads (`site/shell.html`) takes the app's number: the
  app of 0.3.0-alpha, published with the tag `app-v0.3.0`.

## 0.3.0-alpha — 2026-12-17

The second alpha. Since 0.2.0-alpha the work has gone four ways: the repository was opened to the community, the patch
and its code became one thing that can be written live, composition got engines with rules of their own, and the app
learnt to listen and to follow a player. In short:

- **Open to the community.** MPL-2.0 for the code and CC BY-SA 4.0 for the documentation, an SPDX header in every
  source file, third-party code and data listed in `THIRD_PARTY.md`, contributions signed off under the DCO, and
  *How Kairotic is built*: a note on how this code is written with an assistant and who answers for it. Issue, pull
  request and Discussions templates, a code of conduct, a security policy and a roadmap.
- **The work as data, and live coding.** The Code tab writes the work as data; chains (`=>`) can be evaluated again;
  patterns, arguments and live code are data; the history is a database that can be queried with Datalog. Boxes named
  as the functions of `clojure.core`, functions as values through the wires, copy and paste of boxes, a menu, a safe
  mode.
- **Composition assisted by computer.** `@kairotic/cac` (`cac partimento`, `cac judge`, `cac imitation`, `comes` and
  its canons) on one engine of rules, `@kairotic/rules`: rules as named primitives, styles in EDN that extend one
  another, predicates shared by every engine. Studies 51–69 follow IJzerman's *Harmony, Counterpoint, Partimento*
  chapter by chapter: the Rule of the Octave, the Galant schemata, florid counterpoint, reduction, chromaticism.
- **Bach's chorales as a test.** A bass and three voices under a given chorale tune, heard blind against Bach's own
  (Studies 63, 71 and 76; discussion #353). What that cycle measured, what helped and what it could not say is in
  [docs/chorale-cycle.md](docs/chorale-cycle.md). Its engine lives in the studies, not yet in the app.
- **Notation.** One box for canvas, score and code; MEI in and out through Verovio; lenses of one tree (grand staff,
  ottavas, a MEI's own layout), with the staves the tree box's and not the engine's; free time written in measures
  (`quantize`); lyrics as a layer of the tree.
- **Rhythm.** `@kairotic/rhythm` and `@kairotic/patterns` meet: `euclid`, `necklace`, `chance`, `morph` and `vary`,
  `phase`, and a `pbind` that takes them.
- **Listening.** `follow` and `paths` (an open form, followed), `click~`, `realize~`, `phase` between onsets, one
  clock for a room.
- **Claude in Kairotic.** The `agent` box and its panel, agents that can be read from outside, one Claude for every
  box with the craft as tools.
- **Words and voices, in the studies.** aoidos (a verse sung by rules, in the Greek system and in Japanese), a sung
  voice, the haiku and the wasan, cante flamenco read as a collector would, exercises and plans as data.
- **Help.** Every box class with its help patch and a generated class reference; tutorials of live coding, DSP and
  Faust; the conventions written down.

Breaking, as an alpha may: orders are keywords with their colon everywhere, `comes` replaces the canon boxes, `state`,
`transition`, `instruction` and `region` left the core, and the studies' first code was removed (it remains in the
history).

### In detail

- **Study 71: the quarters-only deck** (#353). The cycle's closing deck. `deck-continuo.mjs` gets a `quarters` set: the
  engine as it stands against Bach reduced to his quarters, no eighths on either side, on the mended phase, none of its
  phrases heard in the decks since #601. `deck-quarters.json` (seed 653, 24 pairs) is on the page as "quarters only",
  with a kernel test. "Which is Bach's, or both": how much of what gave ours away is the eighths, and the baseline the
  next engine will be heard against.

- **The chorales' metre: the phase mended** (#353). `kern.mjs` read every barline as a downbeat. After the Stollen's
  repeat sign, the edition writes a part bar: the upbeat to the next phrase. Counted from its barline, that upbeat was
  read as a strong quarter, so the anacrusic phrase was read as thetic. The part bar after a repeat sign (or after a
  change of metre) now counts on from the bar before it. `phrases.json`'s `strong` is re-read from the edition: 133
  phrases change, and the phrases with two strong quarters in a row go from 135 to 2 (chor011-11 and chor197-11, at a
  change of metre). 115 phrases end on a weak quarter, in 51 chorales, as the edition writes their fermatas; they are
  left for the ear to check. `tests/chorales.mjs` checks both. The continuo tables are recounted from the mended corpus
  (`continuo.mjs`, copies synced into studies 63, 65, 69, 71, 74, 76).
- **Study 83: flows; Study 81: the reading a flow, `:replay`** (#614, dsim's model). A state's `:flows` are what is
  alive while it is in it: finite (`:seconds`, from 0 to 1, `:from` → `:to`), infinite (until `end(name)`), sampled
  (`:every`, `:flow/sample`); a finite one over is `:flow/end`. A read phase's time is now such a flow: Study 81's page
  reads its countdown from the plan and the plan says when it is over (Stop ends it early), with no timers of its own.
  A transition may say `:max` (how many times it may be taken), and an exercise's play phase `:replay {:while … :max n}`:
  the same phase again while the judgement says so. The drawing lists a state's flows. A new draw on Study 81's page
  stops what was running and frees Start.

- **Study 83: ranks, paths and regions, a run forked — dsim's model in the plan** (#614). From the first reference of
  Kairotic, [dsim.cljc](https://github.com/helins/dsim.cljc), its model and not its code (a plan stays EDN): an
  event's `:rank` orders what comes at one moment (rank by rank, each meeting the states the one before left); a state
  may hold states (`:initial` `:states`, statecharts' compound states) or regions side by side (`:regions`), its
  transitions looked for from the inside out and a `:to` a name (the nearest) or a path; a state whose leaf is `:final`
  (or all of whose regions are) is done, `:plan/done`; the machine keeps a run's inputs and `fork(k)` runs it again up
  to any of them, to branch from there. A plan may carry its own `:tests` (moments and the states it should end in),
  run on the page. Two new plans: a lesson (states inside a state, "stop" from anywhere in it) and an ensemble (two
  groups as regions, cued, the ranks ordering a cue for one and one for all). The drawing frames what holds states,
  its leaves in the order the plan is written. Studies 80 and 81 run unchanged on it.

- **Study 63 · closing the cycle (#353)**: `SUSPEND` off by default (`deck-sc`: main, with them, chosen 0 of 4; the
  matched chances kept as `SUSPEND_MATCHED`). A README names the engine of this cycle (what is on, what is off and why),
  the branches left unmerged with what each showed, the tools with what each reads, and the 4–3 written up from his
  chorales (`tools/suspensions-where.mjs`: 1995 suspensions, the 4–3 over the V 88 % at the close, the bass moving
  onto the beat 97 %) as the next engine's first requirement. `tools/bass-across-bar.mjs` from `metre`. The Study 76
  copy synced.
- **`@kairotic/rules`: `figures.weakPass`; Study 71: `deck-passing.json`** (#353, steps 4–5). `figures` takes
  `weakPass`, what a voice off the chord pays on a weak quarter when it comes there by step (a passing or neighbour
  quarter), apart from `weak`, which a held one pays. Left out, it is `weak`, so bach-4 is unchanged (rules copies
  synced into studies 63, 65, 69, 71, 74, 76). At −1, the weak beats' passing 7ths and 2nds over the bass go from 2.2
  to 5.3 a 100 (his 5.7), suspensions unchanged (4.8), on 150 held-out phrases (`weak-dissonance.mjs`). On 148 of them
  (`versus-beats.mjs`), the passing 7ths go from 5.9 to 8.4 a 100 quarters (his 7.6), while "reached by step, left up
  by step" grows from 0.8 to 1.1 (his 0.3). `deck-weights.mjs` has a `passing` feature (the other side with weakPass
  −1, a style registered for the draw); `deck-passing.json` (seed 645) has 8 pairs, a page option and a kernel test.
- **cac writes only music; how it is written on staves is the tree box's lens** (discussion #380, the migration;
  `@kairotic/cac` 0.17.0). `cac partimento` and `cac imitation` no longer put `:staff` or `:clef` on their voices:
  the tree box's lens writes them — the open score by default, which now gives a voice named tenor the treble clef an
  octave down wherever its notes sit on it, as a choir's score does. `[:staves 2]` sends `[:lens :closed]` after the
  tree (and `[:staves 4]` `[:lens :open]`); without it, the box keeps the lens it has. A tree box takes `[:lens …]` on
  its inlet, as `(lens :bN …)`. Older trees that carry `:staff` or `:clef` are still read as hints.
- **Study 71: `deck-sc.json`, the suspensions and the cadence table against main; Study 76: `weak-dissonance.mjs`**
  (#353). `eighthsOf` takes `suspend`: diminish's suspensions (#639), its own when not given. `deck-weights.mjs` adds
  two features. `suspensions` sets SUSPEND to 0 on the other side, so only the eighths differ and the same randomness
  is drawn. `cad3` takes the other side from a worktree of the structural thread's `cadence-three` branch (`CAD3_TREE`)
  with `cad3` 0.7. `deck-sc.json` (seed 639) has 8 pairs of each and a kernel test; the page's reveal names "the other
  side". `dropped-sevenths.mjs` says where a held 7th that no inner voice could keep was prepared. `weak-dissonance.mjs`
  classes the 7ths and 2nds over the bass on the beats by metric place: passing, neighbour, suspension, prepared, other;
  over a held, stepping or leaping bass.
- **Study 83: the plan drawn** (#614). A lens of the plan, the first step toward its IDE: the states in a row in the
  order the plan reaches them, an arrow for each transition that leaves a state (to the next, over some — above — or
  back — below), its `:id` and its `:when` in words a test a line; the transitions that stay listed under their state
  with what they do; the initial state's arrow in, the final one ringed; what the last run went through in colour (the
  path's arrows, the strategies answered with and how often). `plan.mjs`: `layout` (positions only) and `whenWords`,
  with kernel tests; the page draws them as SVG.

- **Study 80 answers through the plan** (#614). `answerer` runs `strategies.edn` as Study 83's plan
  (`machine(fromStrategies(file))`): one state, never left, each strategy a transition that does something, the chooser
  its `:choose`. Studies 80 and 81 now run on the same engine. A kernel test checks, on Study 78's six streams and two
  seeds, that the strategies and candidates are the ones the chooser alone gave.

- **Study 84 · futuribles**: the first step towards a model of Kairotic's own that offers a patch's next gestures.
  A corpus of steps (an intention, then its gestures) read from the tutorials and the help patches, each with its origin
  and a vocabulary version, downloadable as JSON lines; a trigram that ranks what the patch can do now. Each source held
  out: the gesture that came was the first futurible 41% of the time, among five 53% (11%, 23% without context).
- **Study 81 runs as a plan; an exercise may branch** (#613, #614). The page no longer decides which phase comes next:
  it makes the exercise a plan (Study 83's `fromExercise`) and gives it the events of the moment that ended each phase
  (a play phase's `:rubric/judged`, a read phase's `:time/after`). A phase may name itself (`:id`) and branch (`:on`,
  transitions as a plan's); a phase reached by name is out of the order. `transpose-second.edn` now carries the branch
  Study 83 wrote by hand (judged under 0.6 a major 2nd up: once more at ♩ = 46), and `fromExercise` of it is Study 83's
  plan exactly. Study 83's `:choose` is Study 80's chooser itself (`choose.mjs`), no longer a copy.

- **Study 63 · the bridge: `UNDER_SHAPE` off by default; the cadence's three quarters given the soprano's
  (`cad3`, off by default)** (#353). The deck for #634 preferred the engine before it 15 of 21 (more leaps of a 5th or
  more, the key path dragged): the shaped draw is off, its code kept, `UNDER_MOVES` back to #623's. `CADENCE3`
  (`tools/cadence3-table.mjs`): his last three bass notes by the soprano's last three and the mode, two costs on the
  lattice's pairs; at `UNDER_CAD3` (0.7) our cadences cost 0.96 bits under his table (his 0.92, without it 1.26) and
  reach his in 121 of 150 held-out phrases (104), the chord's place by tenths left to it in the last three quarters.
  Off until a deck has heard it. The Study 76 copy synced.
- **Study 76: `tools/metric-gravity.mjs`** (#353). The harmony against the metre, ours against Bach's, at the quarters,
  by strong and weak beats (phrases.json's `strong`): how often the chord changes and the bass moves, root-position
  tonics and dominants, 6/4s, 7ths or 2nds over the bass; under a repeated soprano note and over a repeated bass note,
  how often the chord changes; the bass's octave leaps, where they land and whether the chord is kept; and the bass's
  falling runs by step, with the share of their notes over a 6 chord.
- **Study 63 · `diminish`: suspensions (`SUSPEND`, step 4; #353)**. A voice that comes down by step onto its quarter's
  note may hold the note before over the beat for an eighth (tied or struck again, as Bach by voice and beat),
  dissonant there (a 2nd, 7th or 9th with a voice, a 4th over the bass), and resolve onto its note on the eighth after:
  only where the quarter is kept whole, the resolution does not sound in an upper voice on the beat, and no parallels
  follow. The chances by voice and beat matched so that his rate of such delayed dissonances is ours
  (`tools/suspensions.mjs`): held-out phrases about 0.5 → 3.2 a 100 voice-quarters (his 3.4); alto 7.9 / 4.8, tenor 1.4 / 3.3,
  bass 1.4 / 0.4 on strong / weak beats (his 6.2 / 7.0, 1.7 / 3.7, 0.5 / 0.9). The held note sounds the eighth before
  at least. Nothing the bridge chose changes. Screen
  77.1 / 80.0 → 75.5 / 78.1 % (seeds 300 / 1300). The Study 76 copy synced.
- **Study 71: `deck-shape.json`, main before #634 against main; Study 76: `dropped-sevenths.mjs` runs on main**
  (#353). `deck-weights.mjs` takes the features to draw (a fifth argument) and a `shape` feature: one draw, the
  shape's weights at 0 and `UNDER_MOVES` as matched before #634, which gives pre-#634 main exactly on the same
  randomness (6 of 6 phrases checked against a worktree). `deck-shape.json` (seed 634): 24 pairs, the bass changed in
  each, on the page's deck menu (heard whole or the bass alone by the voice choice), with a kernel test.
  `dropped-sevenths.mjs` no longer fails where a phrase's voices fail (its probe got no voices).
- **Study 82 · Cante: the final read four ways** (#617). Each card keeps four readings of its final: the last note
  (Bartók's rule, still the default), the last note at least `:min-dur` long, the pitch class most lines end on, and
  the one sounding longest; `:from` picks one and `:fix` sets a cante's final by ear. On the 20 cantes the four agree
  in 12; the page and `cards.mjs` mark the other 8 for listening.

- **Study 76: `tools/cadence-approach.mjs`** (#353). The approach to the final cadence, ours against Bach's: in the
  three quarters before the final chord, the alto's, tenor's and bass's chromatic notes and chromatic steps, augmented
  2nds, tritone leaps and leaps of a 5th or more, a lower voice held over the V outside its triad, eighths (alone and
  together) and unisons; unisons over the whole phrase; and the formula, the last three quarters' bass as degrees of the
  final key and their chords, the commonest of each side by side.
- **Study 83 · plan: the time of execution** (#614). A plan is EDN: states, and the transitions that leave them in a
  vector (`{:when … :to … :do …}`); events namespaced; the state's `:choose` (Study 80's chooser) or the first that
  holds; the events of one moment one step. `plan.mjs` (`problems`, `machine`, `fromStrategies`, `fromExercise`); two
  plans, Study 80's duet (the same answers on Study 78's streams) and Study 81's transposing exercise with a branch.
  Study 78's ear says `:ear/phrase-end` and `:ear/key-change` (Study 80's `strategies.edn` and pages follow); Study
  81's rubric emits `:rubric/judged` at the end of a play phase.

- **Study 81 · Exercises: named views, the id a keyword** (#613, #614). `:views {:score {…} :substitute {:from :score}}`
  replaces `:show`, and each phase names the view it shows (`:show :score`); the substitute clefs of a transposition are
  a view the transposing phase declares (the page's checkbox gone; a view selector to look at them between phases).
  The views keep `:show`'s keys, to be written later with #380's lenses. `:id` is a keyword (`:sight/chorale-old-clefs`).

- **Study 71: the weights deck** (#353). `tools/deck-weights.mjs` (seed 627) draws pairs of the engine as it stands
  against the same engine with one feature's weight off: the 7ths (#606, `UNDER_SEVENTHS`), the bass's moves (#604,
  `UNDER_MOVES`) and the eighths' faults (`eighthsOf`'s `minorWeight` and `bassWeight`). Both sides use the same
  randomness, so what differs comes from that weight and what it drags along. Each pair carries what changed: the key
  path, the figures, the voices and quarters, and the counts of chromatic notes, leaps, suspensions, 7ths and 6/4s.
  The page outlines the notes that differ, can play only the passage where the sides differ or a single voice (the one
  that changes most, or any), and records what was heard with each answer. On reveal it names the weight and what it
  changed. `blind.mjs`: `differs`, `excerptOf`, `voiceOf`, `mostChanged`, with kernel tests.
- **Study 63 · the bridge: the bass's shape over the whole phrase (`UNDER_SHAPE`, step 2; #353)**. Sixteen draws from
  the lattice, one kept by a cost on the whole line (sampling-importance-resampling; `shapeOf`): the last note the
  phrase's highest, the highest note in the last third, highest in the first third and lowest in the last, a step
  followed by a step the same way. Matched by the draws on the tuning chorales to Bach's rates, jointly with
  `UNDER_MOVES` (re-matched: the onward weight alone made the bass step more than his), not past them. Held-out
  phrases, the bridge's draws, #623 → now (his): the last note the highest 22 → 11 % (8), in V–I closes 26 → 11 % (2);
  the highest note in the last third now 16 % (11); a step after a step the same way 21.6 → 35.4 % (33.5). Still over:
  the V before the close the phrase's highest 31 % against his 8. Screen 81.6 / 80.6 → 77.1 / 80.0 % (seeds
  300 / 1300, the mended seed). The Study 76 copy synced.
- **Study 71: the bass's versus deck can be heard whole** (#353). Each side of `deck-versus-bass.json` keeps its four
  voices (`whole`), merged into the deck as drawn (seed 626, the same bass lines, its date kept, so the answers already
  given still count); the page's "hear all four voices" box plays and draws both sides harmonized, and each answer
  records whether it was heard whole. `deck-continuo.mjs` keeps `whole` on the versus-bass set; a kernel test.
- **Study 82 · Cante: the experts' styles** (#617). Only after the blind filing, `cante2midi_meta.xml` (read from the
  cache, never stored here) sets each card beside its style, gathered in families of palos (`:families` in
  `cante.edn`): the families' modes, closes, line endings and thirds, and whether Bartók's order keeps the families
  together (neighbours sharing a family, against 10 000 random orders). On the 20 cantes it does not: 2 of 19, as
  random orders (2.31; p = 0.71). The page shows the styles only when asked.

- **Study 71: `deck-versus-bass.json`, a versus deck of the bass alone; `tools/versus-beats.mjs`. Study 76:
  `tools/chromatic.mjs`** (#353; step 2 for the deck, step 5 for the counts). The deck (`deck-continuo.mjs`, set
  `versus-bass`, seed 626): 30 phrases, each by main with #623's tilt at 0 and by main, the bass's line only, none heard
  in deck-heard, deck-versus or deck-solo; on the page's deck menu, with a kernel test. `versus-beats.mjs`: the on-beat
  2nds and 7ths of a versus deck by class (suspension, prepared, passing 7th, reached by step, free; in a 7th chord or
  not), both arms and Bach's, and which side the listener preferred. `chromatic.mjs`: the off-beat notes out of their
  quarter's scale, by class (into the next chord, in the next key, neither), raised or lowered, in a cross relation, or
  making a diminished 3rd in the line.
- **Study 63 · measures: the 7ths read as his, the bass's close and its end** (#353, measuring only). `sevenths-sounded.mjs`
  adds a third column, ours read by `chordOf` as Bach's are (a new 7th chord each): 0.85 a phrase on `main` against his
  1.05, where "sounded" (the asked 7th among the voices' notes) says 1.03 — the two readers of #353 were these two.
  `bass-close.mjs`: the last note by kind of close, the phrase's highest or lowest, reached by a rise (V–I: the I the top
  26 % against his 2 %). `bass-ends.mjs`: where the bridge ends off phrases.json's cadence key (15 % of draws): another
  key's I or V in 14 % (relative keys mostly, some a major 3rd away), another degree in 1.3 %.
- **Study 76: `tools/diminutions.mjs` and `tools/accented.mjs`** (#353). `diminutions.mjs`: what each off-beat note of
  alto, tenor and bass does, ours against Bach's (chord tone or not, by the bridge's chord and by the sounding one; how
  reached and left; passing, neighbour, anticipation, a non-chord tone by leap; rubs; two voices together), with the
  listener's marks by class. `accented.mjs`: the accented dissonances — a note on the beat, an eighth long, dissonant,
  left by step on the eighth to a consonance — by figure (held suspension, accented passing, accented neighbour,
  appoggiatura) and where (voice, strong or weak quarter, interval over the bass); and the final cadence's V7, its 7th
  on the beat or passing on the eighth.

- **Studies 71 and 76: `rng` mixes its seed** (#353). The Park–Miller generator started from a small seed gave a
  small first value (seed × 16807 / 2³¹), and neighbouring seeds nearly the same first draws, so a per-phrase seed,
  `rng(seed + i)`, opened every phrase alike (the bridge's first quarter on its lowest state). The seed is now mixed
  first (`mixSeed`, a 32-bit avalanche); the tests check the first value over seeds 0–999 is uniform and unrelated from
  one seed to the next. Figures drawn with a per-phrase seed (the screen, `line-shapes.mjs`, `lines-excess.mjs`,
  `failures.mjs`, `diminutions.mjs`) change and are re-run; the decks (one generator through the draw) and the bridge's
  exact expectations do not.

- **Study 63 · the bridge: the bass's height by where it is in the phrase (`UNDER_TILT`, step 2; #353, "a line as a
  line")**. `tilt` weighs the bass's height (octaves above C3) +1 in the phrase's first two thirds and −2 in its last,
  so the phrase's mean stays the bands'; matched jointly with the seven height bands and the moves on the tuning
  chorales (exact expectations) to Bach's, the bands and moves re-matched with it. On the held-out phrases (the
  bridge's draws) the bass now comes down to the cadence: by thirds from its phrase's mean +0.7 / +0.2 / −1.2
  semitones (his +1.0 / +0.8 / −2.3; without it −0.1 / 0.0 / +0.1); into an authentic close down a 5th 67 % (his 67 %;
  without it 54 %); its last note the phrase's lowest 48 % (his 51 %; 37 %) and highest 22 % (his 8 %; 33 %). The
  screen 79.2 / 84.9 → 78.9 / 81.9 % (seeds 300 / 1300). `tools/bass-contour.mjs` counts it. The Study 76 copy synced.
- **Study 81 · Exercises: chord symbols, transposing by changing the clef, levels** (#613, points 2, 4 and 5).
  `chords.mjs` reads and writes chord symbols (spelled by their intervals; `Cmaj7`/`CΔ7`, `Cm7b5`/`Cø`, `C°7`,
  `C7(b9)`, `C/E`…), both ways to a bass and its figures (`figures`, `fromFigures`), identifies chords from notes and
  derives a chorale's chords from its four voices; the studies' export writes them as `<harm>` above the staff
  (`chords` in `exportMei`, the copies synced). An exercise can show a melody with its symbols and expect the chords
  in any voicing (`:answer {:chords true}`; the judge counts a chord's note in any octave). A play phase can
  transpose (`:transpose "M2"`): `substitute` finds the clef each staff reads in and the octaves the reading is off,
  `transposeHint` says it with the key to think in, the page can show the score in those clefs. `levels.edn`: what
  each course reads (5th and 6th year of Repentización, Piano funcional, sight-reading for melodic instruments);
  `withLevel` fills the material, `beyondLevel` says what an exercise asks beyond it. Two new exercises: a chorale
  melody with its chord symbols (Piano funcional) and the outer voices played as written and a major 2nd up. The
  chorale in the old clefs moves to the 6th year (four voices and the tenor clef, as the table has it).
- **Study 71 · blind: the solo deck; Study 76: `tools/line-shapes.mjs`** (#353, the maintainer's criterion: each voice
  a line with musical sense of its own). `deck-solo` (seed 619): 30 trials, 10 a voice, the bass, the alto or the tenor
  alone, ours (main) against Bach's on one phrase, with their eighths, and 9 Bach–Bach controls one voice each — a line
  that has sense of its own stands without the others. `line-shapes.mjs` measures a line as a line, ours against his on
  the held-out phrases: runs in one direction and turns, where the highest and lowest notes fall and whether each is
  reached once, the range, leaps followed by a step back, and sequences of the line's own.
- **Study 82 · Cante: the thirds** (#617). Every note written b3 or 3, where it is sung (cents above the final, the
  singer's tuning taken out), over all the cantes: counted in bins and fitted by one normal curve and by two (BIC),
  drawn on the page. On the 20 cantes of cante2midi, two curves fit better than one (322 and 405 ¢, weights 0.65 :
  0.35; BIC 9295 against 9335): two thirds, the minor one sung high, not one neutral third.

- **Study 82 · Cante: a Bartók for cante** (#617). Each cante of cante2midi, read from the quantization benchmark's
  cache (never stored here), gets a card as Bartók filed his tunes: its lines, its final, the heights its lines end on
  above the final (named in the mode of E), the mode (one third, the other, or both), its close (b2 → 1, the full
  4 b3 b2 1), its range, parlando-rubato or tempo giusto, and from the f0 the singer's tuning, each height's
  intonation, the turns of the voice inside a note and the voice no note covers. The cards are filed in Bartók's order
  and summed up; every threshold in `cante.edn`; `cards.mjs` for Node. Tested on three cantes made with known answers.

- **@kairotic/rules 0.44.0: bach-4 1.20.0, `seconds` reads the wished chord** (#353; step 4). When figures are a wish
  (`figuresWeight`, the continuo), no figure is asked, so `seconds` refused the wished 6/5's 7th (its 5th over the
  bass) against its 6th as a bare second: 14 of 32 dropped held 7ths, all on a 6/5. A 2nd or 7th between two upper voices
  now passes when both are tones of the wished chord of four tones; any other second is refused as before. On 150
  held-out phrases (Study 76, `rng(300 + i)`): the held 7ths in an inner voice sounded 39 → 69 of 85–91 asked (his 58),
  all 7ths 0.73 → 0.97 a phrase (his 1.05); none dropped by `seconds` (`dropped-sevenths.mjs`: 46 → 22 dropped);
  failures unchanged (1 and 2 of 150 at two draws); bach-4 keeps 504 of Bach's phrases, as before.
- **Study 81 · Exercises: phases as states, events as keywords** (#613, #614). The page's events are maps of keywords
  (`{:event :phase/end :phase :play :index 1}`), as `strategies.edn`'s `:when` tests them; each phase brings its own
  data (its tempo, count-in, questions), read from the phase by its index, so an exercise can play twice at two
  tempos; the exercise's tests judge each performance at each play phase's tempo. `exercises/README.md`: the
  exercise as the linear case of #614's plan, `:show` and `:answer` as its two views (to be written with #380's
  lenses later).

- **Study 81 · Exercises: an exercise as data** (#613). An exercise is one EDN file: its premises in words, the
  instrument (`instruments.edn`), its material (consecutive phrases of a chorale from the corpus, drawn with a seed:
  meter, accidentals — as written for a transposing instrument —, length, shortest note), how it is shown (any clefs),
  what is expected to sound, the frame and the surface, its phases (read and answer; play at a tempo), its rubric, and
  its own tests: material tests over every seed and performances made by recipes, with how they must rank
  (`exercises/README.md`: how to write one from premises). `rubric.mjs`: the judge that does not wait (stops, jumps,
  the player's tempo followed; pulse, frame, surface, bar by bar); `mic.mjs`: one line heard through a microphone
  (YIN). Two exercises: a chorale in the old clefs reduced at the keyboard, and a chorale melody for clarinet in B♭.
  The studies' export (`studies/_shared/export.mjs` and its copies) writes clefs by shape and line (`"C1"`, `"C3"`,
  `"C4"`, `"F3"`, `"G8"`…), `"G"` and `"F"` as before.

- **Study 71 · blind: marks on the score** (#353). A click on a note of the roll marks its quarter and voice (its
  note circled; clicked again, unmarked), once the trial is revealed — or while listening, with "see the score while
  listening", which each answer records (`seen`) so those answers can be read apart; a playhead follows the side that
  sounds. Marks made on the score are kept as `via: "score"`, beside the ones made by ear (the X key) with their time.

- **Study 71 · blind: marks, reasons, and a versus deck** (#353). While a side plays, the listener marks the moment
  something sounds wrong (the X key, or the button), as often as wanted, on either side; S A T B names the last mark's
  voice, and a field asks "Why doesn't it sound like Bach?". Each mark is kept with the answer, with the quarter it was
  made in (`quarterAt`), and drawn on the rolls when the trial is revealed; they can be added after the answer until
  the next trial. `deck-versus` (seed 609): 30 pairs, each one phrase under Bach's soprano by both arms of `deck-heard`
  (`continuo-before` and `continuo`), with their eighths, no Bach and none of `deck-heard`'s phrases; the question is
  which sounds more like Bach, or no difference (`versusSessionOf`, `judgeVersus`, `versusScore`). New Study 76
  `tools/lines-excess.mjs`: bits a note under the judge of lines for alto, tenor and bass, ours against Bach's on the
  held-out phrases, and the pairs of consecutive moves (class and direction) ours makes more often than his.

- **Study 77 · haiku: Japanese sung, or spoken** (#536). Two pronunciations in `ja.edn`: `tokyo`, sung — the voice's
  default —, every vowel voiced, since each mora carries its note and a whispered vowel holds no pitch (desu sung
  de-su), g within a word nasal (bidakuon); and `tokyo-spoken`, extending it, i and u devoiced between voiceless
  consonants and u before a pause (de sɯ̥), for a recited gin or a song half spoken. `phonemes.mjs`'s `pronunciation`
  reads one with what it extends; Study 74's page chooses between them.
- **@kairotic/rules 0.43.0: the predicates** (#353). Pure tests over notes and a key, no world and no state, exported
  and listed by name in `PREDICATES` with the rules that call them: `isLeadingTone`, `leadingToneDoubled` (the sequence
  over ⑦ excepted, as an argument), `inKeyNote` (the soprano-in-key test among them) and `outerOctaves`. The voices'
  `scale`, `doubling`, `leading-tone-doubled`, `leading-tone` and `outer-octaves` now call them, so the bridge can refuse
  the same paths with the same definitions instead of a copy. Verdicts unchanged: `tests/rules.mjs` checks each
  predicate against the rule's test as it was on every case of its domain, and on 150 held-out phrases (Study 76,
  `rng(300 + i)`) `realize` returns the same notes and the same 8 failures. bach-4 is not bumped; the studies' copies
  are synced.

- **The bridge refuses what the voices refuse, through the catalogue's predicates** (#353; steps 2–3). Study 63's
  `underBridge` takes `outer` (`outerFromRules()` by default in the continuo mode, `null` to turn it off): the
  predicates `@kairotic/rules` 0.43.0 exports (`inKeyNote`, `leadingToneDoubled`, `outerOctaves`), the notes spelt by
  tonal.mjs' `degreeOf` — no test of the bridge's own. Refused exactly: a key that does not hold the soprano's note (where some key the unit may take holds it),
  the leading tone in the bass under a soprano that has it, and octaves with the soprano on two strong units in a row,
  the soprano held between. The last spans units the lattice did not see: on the units between, each state is kept
  once for every bass at the strong unit before that sounds the soprano's pitch class there, and once for none. Study
  63 now carries copies of rules.mjs and tonal.mjs, as Study 76 does. Held out, 150 phrases, two draws each (Study
  76's `failures.mjs`): failures 14 → 3 of 300 draws (the key 1, the leading tone doubled 4, the outer octaves 4 → 0;
  no new binding rule), every phrase realized within two draws (148 → 150), the run 16.1 → 18.6 minutes. The matches
  hold, by exact expectations on the tuning chorales: heights within 0.002, steps 38.7 / 3rds 24.9 / wider 23.5 %
  (Bach 40.1 / 25.3 / 23.8), the 7th classes 0.098 / 0.050 / 0.101 a phrase (0.10 / 0.05 / 0.10). The screen 79.6 /
  77.8 → 81.9 / 81.8 % (seeds 300 / 1300), within its noise; cadences 1.32 / 1.29 bits, his own 103 / 109 of 150
  (seeds 7933 / 7931). A kernel test. Study 76's copy synced.
- **Study 76 · `tools/failures.mjs`** (#353; measuring only): which rule ends a phrase the voices cannot realize — at
  the first unit no state reaches, over every state that reached the one before, the voice left with no note or the
  rule between the voices that refuses every tuple (the voices' `deadEnd()` counts every code of every voice from one
  state, so its reason is mostly "not a note of the key" or "a leap wider than the octave", not the binding one) —, and
  how many phrases realize within k draws. `realize`'s probe also sees a bass with no inner voices.

- **Study 71 · blind: deck-heard** (#353), fixed before it is heard: the three changes matched to Bach since the
  cadence deck (#601 the bass's height, #604 its moves, #606 the soprano's 7th) against the engine as it was for
  deck-cadence — the same code with their weights at 0, which realizes note for note as it did (checked on 12 phrases).
  `continuo-before` and `continuo`, 30 each (seed 606), 10 Bach–Bach and 4 engine–engine pairs a session (`controlsPer`);
  the page offers it and a session of 30 a variant. New Study 76 `tools/dropped-sevenths.mjs` (step 4, measuring only):
  of the held and weak passing 7ths the bridge asks and the voices drop, whether a live voicing could have kept them,
  and which of bach-4's costs chose the other.

- **The soprano's 7th and the strong passing 7th, at Bach's rates** (#353; step 3). Study 63's `under.mjs`: a new 7th
  where the soprano itself is the 7th is weighed by whether the soprano then falls a step (`sevSopRes`, `sevSopFree`);
  with `sevStepS`, moment-matched on the tuning chorales to Bach's 0.10 / 0.05 / 0.10 a phrase and on by default in
  the continuo mode (`UNDER_SEVENTHS`). New `tools/sevenths-sounded.mjs`: the 7ths asked and sounded by class, against
  his. Held out (150 phrases, through Study 76's `realize`): the soprano's unresolved 7ths 30 → 3 (Bach 9), resolved
  23 → 14 (20), the strong passing 7ths sounded 9 → 6 (6); all 7ths sounded 0.96 → 0.75 a phrase (Bach 1.05), the
  held ones the voices drop half of (33 of 65). The screen 79.6 / 77.8 % (seeds 300 / 1300; before, 77.6 / 78.4).
  Cadences 1.16 → 1.28 / 1.22 bits, his own 111 → 103 / 113 of 150 (seeds 7933 / 7932). Study 76's copy synced.
- **Study 77 · haiku: the decisions of 6 Dec** (#536). A line of a Japanese scale ends on a nuclear tone, now a hard
  rule (aoidos's `nuclear-end`; the haiku's melodies: in 4,388,385,324, min'yō 15,625,192,758, ritsu 11,916,718,030,
  ryūkyū 5,820,899,770). A Japanese scale may carry the wasan's ornaments (`ornaments`: a tone below a nuclear tone
  where the scale has no note, rising back to it — rule `ornament`, cost `ornament`). `holdLast`: a poem's last
  syllable held through the rests after it. The formula learns where the melody comes to rest (`last`). `WASAN` with
  all of it: its six Cs and Gs now sung, ending on the E below; the haiku in the wasan style ends with its last mora
  held, falling A–E. Sung pronunciation in `ja.edn`: g within a word the nasal ŋ (bidakuon), i and u devoiced between
  voiceless consonants and u before a pause (i̥ ɯ̥, new in Study 75's `ipa.edn`).
- **The bass's moves matched with its heights** (#353; step 2). Study 63's `under.mjs`: `UNDER_MOVES` (`mstep`,
  `third`, `wide`), moment-matched jointly with the height bands on the tuning chorales (exact expectations), on by
  default in the continuo mode; `UNDER_HEIGHT` re-matched with them. With the heights alone the bridge's 3rds had
  fallen to 19.4 % of moves; now 24.3 % (Bach 25.3), steps 39.3 (40.1), wider 23.6 (23.8), heights as before. Study
  76's screen (150 held out, seeds 300 / 1300): before #601 75.2 / 80.0 %, with #601 82.4 / 82.9, now 77.6 / 78.4; the
  bass's bits 3.80 → 3.69 / 3.65 a note (Bach 2.82). Cadences 1.23 → 1.16 bits under Bach's table, his own 109 → 111
  of 150 (seed 7933). Study 76's copy synced.
- **Study 76: `bachReadKeys`, and the screen's noise** (#353). `realize.mjs`'s `bachReadKeys(phrase, r)`: Bach's
  keys, quarter by quarter, as the bridge reads them in his own bass (`underBridge`'s `read`), in the form
  `realize`'s `keysGiven` takes — the oracle "his key plan given". `screen.mjs` notes its noise: about 5 points between
  two seeds on 150 held-out phrases, so its figures are given as ranges over two seeds.
- **Study 77 · haiku: the wasan's formula** (#536). A style may now carry a formula (Study 74's `learnFormula`, a cost
  `formula`): where a line's last five syllables go, by the line's part — the last line the final, the others
  cadences — and the reciting tone before them, learned from its corpus as the cost of each degree. The Nembutsu Wasan's,
  read as four lines a verse: recite on D; a cadence D D D B A; the final line on A, falling to E. With it the verses'
  log-likelihood −0.68 → −0.50 a choice, and learned from verses 1–4 it foretells 5–6 better (−0.65 → −0.53).
  `WASAN` refitted with it; Study 74's page offers the wasan style for Japanese (ritsu on A): the haiku recites on D and
  each line ends on A.
- **The bass's height, as often as Bach's** (#353; step 2, a strong bass line). Study 63's `under.mjs`: the bass's
  pitch in seven bands (`HEIGHT_BANDS`, MIDI ≤ 40 … ≥ 61), a weight each (`height0` … `height6`), moment-matched on the
  tuning chorales with the model's exact expectations and on by default in the continuo mode (`UNDER_HEIGHT`). The hard
  range (`UNDER_RANGE`) is unchanged, so a high bass stays possible and rare. Held out, through Study 76's `realize`
  (150 phrases): the bass above middle C 5.4 → 1.0 % of quarters (Bach 0.8), at E2 or below 9.3 → 1.9 % (Bach 1.3), the
  tenor under a minor 3rd above it 6.7 → 4.9 % (Bach 6.4), failures 13 → 6. Step 1 as it was: cadences 1.19 → 1.23 bits
  under Bach's table, his own 110 → 109 of 150 (seed 7933; 1.21 → 1.32 at 7932, within a draw). Bach's bass 2.47 → 2.41
  bits a note. The bass's 3rds 21.3 → 18.8 % (Bach 25.1). Study 76's copy synced.
- **Study 71 · blind: deck-cadence** (#353), fixed before it is heard: the cadence, step 1. `continuo` (the bridge as
  it stands), `continuo-table` (Bach's cadence table, UNDER_CADENCE), `cadence-given` (his bass and keys on the last
  two quarters, `bachCadenceAt`), 20 each, and 20 Bach–Bach pairs as an arm (`controlsPer`), 4 engine–engine; 84
  trials, the box on each. The screen first, 150 held-out phrases: 75.2%, 82.0%, 78.4% told.
- **@kairotic/rules 0.42.0: bach-4 1.19.0, the voices see one quarter on, and a 3rd or 7th left out costs** (#353).
  `figures`' `third` and `seventh`; `solveVoices`' `ahead` (a tuple costed with the cheapest live one after it). On 150
  held-out phrases, the same bridge draws: 3rds asked and not sounded 48 → 31 of 1112 (Bach's quarters lack one 0.1% of
  the time), 7ths 92 → 68 of 227 (most of the rest no voicing can sound: the bridge's), failures 6 either way, inner
  leaps 10.3% → 9.5%, 6% slower. `@kairotic/cac` 0.16.33 loads it.
- **Study 76 · one count of the cadences** (#353): `tools/cadences.mjs`, the bridge's own `cadenceLabel` /
  `cadenceContext` / `cadenceCost`, in bits. The heard decks' phrases: ours 2.37 bits a phrase under Bach's table, his
  1.17; Bach found 30 of 54 on his cadence, 23 of 37 on another he writes there, 18 of 19 on one he writes there under
  one time in twenty.
- **Opening the repository to the community.** CONTRIBUTING (setting up, the tests, the conventions, the DCO
  with a check on every pull request), a Code of Conduct (Contributor Covenant 2.1), SECURITY, a ROADMAP after
  0.3.0, *How Kairotic is built*, issue, pull request and Discussions templates; the README lists every official
  package and every dependency with its version and licence. Every source file carries its SPDX header, and
  `tests/spdx.mjs` fails on one that does not; `tests/licences.mjs` keeps the chorales corpus (CC BY-NC-SA) out
  of the app, the packages and the relay; the tables of counts taken from it (`@kairotic/rules`' `continuo.mjs`, the
  bass's and the diminutions' tables of Studies 63 and 76) are MPL-2.0 and listed with their source in THIRD_PARTY.md. Code by others keeps its own permissive licence (**THIRD_PARTY.md**, with
  the notices; `LICENSES/`): Basic Pitch's port in Study 73 (Apache-2.0), stftPitchShift compiled into `shift~`
  (the module's header now `MPL-2.0 AND MIT`), the editor bundle; a header other than MPL-2.0 must be listed there,
  and a package that publishes such code declares its licence (`@kairotic/spectral` 0.1.3 `MPL-2.0 AND MIT`,
  `@kairotic/app` with the editor's) — both checked; every package is published with `LICENSE` and THIRD_PARTY.md. The DCO check asks for a person as every commit's author, an AI
  assistant credited with `Assisted-by`.
- **Studies 1–23 and the deprecated packages removed.** The prototype's studies (1–8 in Spanish, 9–23 on
  `kairotic-components`) would not run today: they stay as a record in [the studies](docs/studies.md), and their
  code in the repository's history. `componentes/` and `components/` (`kairotic-componentes`,
  `kairotic-components`) are gone too, and both packages are unpublished from npm.

- **The 7ths the bridge asks, by how they can be prepared** (#353; step 3, the harmonic progression: it leaves the
  cadence's cost and the bass's own costs as they were). Study 63's `under.mjs`: a 7th struck anew is weighed by its
  pitch class in the quarter before — in the chord or the soprano (`sevHeld`), a step from one of them on a weak or a
  strong quarter (`sevStepW`, `sevStepS`, a passing 7th), neither (`sevFree`) —, each a weight of its own, 0 by
  default (nothing drawn changes). Counted on Bach's chords (1833 phrases not held out): held 69 %, passing on a weak
  quarter 23 %, on a strong 8 %, neither 0.3 %, 1.3 7ths a phrase; the bridge today 59 / 17 / 23 / 0 %, 1.9 a phrase.
  A first moment match on the tuning chorales (120 phrases, one draw each, still noisy) brings both passing classes to
  Bach's at about 0.4 and 1.2 nats, the held at about 0.4. Study 76's copy synced.
- **The cadence recount, in bits** (#353; step 1, measuring only: nothing in the engine changes). Study 63's
  `tools/cadence-measure.mjs`, by `cadenceLabel` / `cadenceContext` / `cadenceCost` and divided by ln 2: `bridge` draws
  one bass a held-out phrase and labels ours from the bridge's asked root; `deck <file> [out]` labels both sides of a
  Study 71 deck from the four notes that sound (functions.mjs' `chordOf`) and writes, per trial, each label, its bits
  and the class of ours (his own, another at least 5 % there, another under 5 %). The two counts disagreed by the
  phrases and by what is read, not by the unit: Bach's endings cost 0.92 bits on the first 150 held-out phrases, 1.39
  on deck-judged's 120 and 1.70 on its `bach-quarters` 30; ours, asked, 1.55 on deck-judged's phrases (his own 74 of
  120, under 5 % 7), sounded in the deck 2.44 (`continuo`) and 2.91 (`continuo-before`). Over Bach's own bass and
  chords our voices sound another final label 2–6 times in 40.
- **@kairotic/rules 0.41.0: bach-4 1.18.0, the last chord's 5th at Bach's rate** (#353). `figures`' `lastFifth`: the
  last chord's 5th left out pays it; with the 6th for it refused (1.17.0) the 5th was left out of 14% of the last
  chords, Bach's 5%; at 4, 6.5% on 150 held-out phrases, no more failures or leaps. `@kairotic/cac` 0.16.32 loads it.
- **Study 76 · continuo: the screen reads chords; why the voices drop a tone** (#353). Seven measures from the four
  quarters alone (6/4s, first inversions, 7th chords, no 3rd, last inverted, ends on the tonic, falls a 5th into the
  end): the screen tells Bach's 82.3% of 141 held-out pairs (72.3% without them), "no 3rd" weighing most.
  `tools/dropped.mjs` (realize's `probe`): of each 3rd and 7th asked and not sounded, whether a live voicing could have.
- **Study 71 · blind: "I know this chorale"** (#353): a box on each trial, saved with the answer; the score reads Bach
  found where the tune was known and where not.
- **Bach's cadence table in the bridge** (#353: the listener hears the cadence — Bach found 15 of 33 where ours ends
  on his cadence, 18 of 19 where on one he uses there under one time in twenty; and the soprano's last two degrees
  carry his choice). Study 63's `under.mjs`: `cadenceLabel` (the final root over the chorale's tonic, "+" when the
  bass falls a 5th into it — the chorale-rules thread's labels), `cadenceContext` (the soprano's last two degrees and
  the mode) and `cadenceCost` (−ln P(label | context) from a table of counts, backing off to the last degree, then the
  mode), shared for both threads to count by; `tools/under-tables.mjs` counts `cadences` over the chorales not held
  out; a `cadenceTable` weight at the last quarter, off by default, `UNDER_CADENCE` (0.6) the weight that draws his
  spread. Held out (150 phrases, one draw each): our cadences under his table 1.21 bits a phrase off, 0.96 at 0.6, 0.79
  at 1 (his own 0.92 — at 1 the likeliest is taken too often); under one in twenty 6, 5 and 3 of 150 (his 3); Bach's
  bass 2.471, 2.467, 2.474 bits a note; the bass's steps and 3rds unmoved. Study 76's copies synced.
- **@kairotic/rules 0.40.0: bach-4 1.17.0, the 5th never traded for a 6th** (#353). `final-figure`: the last chord
  the figure's tones only (its 5th may be left out, never traded); `figures`' `sixth`: a 6th over the bass where the
  figures ask none, on a struck unit, costs 3 (1 come to by step; over a held bass, Bach's 5–6, as before). Study 71's
  listener heard it ("the chords it chooses for the end, or a step where an inversion makes no sense"): where the bridge
  asks a 5/3 the voices sounded another chord. On 150 held-out phrases the last chords with a 6th for the 5th 22 of 139
  → 0, the strong quarters 15 of 157 → 5, the weak 10 of 273 → 7; failures 10 → 11; the screen 72.3% either way (none
  of its measures reads a chord). `@kairotic/cac` 0.16.31 loads it.
- **Study 77 · haiku: the voice sings Japanese** (#536, #467, step 6). How a mora sounds, as data: `ja.edn`'s
  `:phonemes` (Tokyo) — a mora's onset and vowel in Study 75's symbols, what changes before i and u (shi ɕi, chi tɕi,
  tsu tsɯ, fu ɸɯ, hi çi), dz and dʑ softened within a word, the moraic nasal taking the place of what follows (m n ŋ ɴ),
  a geminate's first half holding the next consonant (a stop's closure silent, `_`, new in `ipa.edn`), a long vowel
  held — read by `kairotic/phonemes.mjs`. Study 74's page now sings the haiku with Study 75's voice, each mora bringing
  its phonemes (`ɸɯ ɾɯ i ke ja · ka wa zɯ to bi ko mɯ · mi zɯ no o to`).
- **Before 0.3.0-alpha: a tutorial of live coding, the conventions, the ottava lens in the docs.** *Live coding: a patch
  as data* (track `patch-code`): the Live page, a chain evaluated again (names, `#_`), arguments that are boxes, voices
  and `:frame`. `docs/conventions.md` (en, es): the rules every box, package and study follows — Hz, counting from 0,
  distance then speed, names from clojure.core, orders as keywords, trees, one event per change, the code, the
  licences —, linked from the docs' index. `docs/mt.md`: the `ottava` lens and fixed lenses with hand corrections.

- **The eighths in minor go up by the melodic minor** (#353: the listener heard our eighths; in minor ours had ♭⑥ and
  ♭⑦ twice as often as Bach's, and `diminish`'s scale allowed ⑥ and ⑦ both ways whatever the line did). Study 63's
  `diminish.mjs`: an added note on minor's ⑥ or ⑦ is raised or natural as Bach's are by where the line goes next
  (`MELODIC_MINOR`, his eighths over the chorales not held out: going up a step ⑥ raised 93%, ⑦ 86%; down 8% and 10%;
  a ⑦ leapt from 62%), drawn at his rates. Held out, over Bach's quarters: going up, ⑥ raised 100% (Bach 94; before 50),
  ⑦ 89% (82; before 44); Study 76's `eighthFaults` finds the melodic minor broken in 1.8% of the eighths (Bach 1.2;
  before 4.0), with no draw picked among. Also `bassRub` (off, 1): a weight on an inner voice's added note dissonant
  with the bass — at 0.4 those come to 22.6% (Bach 22.0; now 28.5) but the eighths fall from 0.86 to 0.81 a quarter
  (Bach 0.93), so it stays off. Study 76's copy synced.
- **Study 76 · continuo: the eighths read at the eighth** (#353, bach-4's second level). `eighthFaults`: each added
  note off the beat in its local key, the melodic minor (⑥ and ⑦ up raised, no augmented 2nd), a dissonance reached
  and left by step, and how many are dissonant with the bass. `eighthsOf` now picks among 16 draws, each break of the
  melodic minor 1 bit a note and each eighth dissonant with the bass over Bach's share (21.8%) 0.5. On 150 held-out
  phrases: breaks 3.2% → 1.1% of the eighths (Bach 1.0%), dissonant with the bass 33% → 24% (Bach 25%), bits a note
  3.47 → 3.49. The listener had found Bach in minor by ours: more ♭⑥ and ♭⑦, half the eighths dissonant with the bass.
- **Study 71 · blind: deck-judged** (#353), fixed before it is heard: the eighths as heard so far against the judged
  ones, over our quarters and over Bach's own four voices in quarters (`bach-quarters`), 30 of each and 8 controls of
  each kind.
- **Study 77 · haiku: the wasan style** (#536). `WASAN` (`kairotic/wasan.mjs`): the Nembutsu Wasan's own hard rules
  (Study 74's style rules: up to five notes a syllable, a melisma by up to a 4th, the melody ending on A or the E below,
  reached by any interval) and the weights under which its six verses are most likely, fitted as the Greek style was,
  every eighth a choice in ritsu by pure fifths. Leaps dear (4.8) and a melisma dear (3.2), a note struck again free,
  no pull back to where the line has been: the reciting tone. The written note the cheapest 446 → 586 of 685 times;
  learned from verses 1–4 alone it fits 5–6, a fifth higher (157 → 205 of 230). Only the six Cs and Gs outside the
  mode are refused (10 beats; 22 with the engine's rules).
- **Study 77 · haiku: a corpus of Japanese chant** (#536). The six verses of the Nembutsu Wasan (Shinran's Jōdo
  Wasan in the Sō-fu style of Jōdo Shinshū), read note by note from the staff transcription in the *Shin Buddhist
  Service Book* (Orange County Buddhist Church, 2013, pp. 76–81) into `kairotic/wasan.mjs`
  (only the melodies and their reading; not the pages): 308 syllables, the kana's morae as the transcription divides
  them, a vowel held on a new note written apart (`ni-~i`), the silence after each phrase. Verses 1–4 lie in ritsu (yo)
  on A, 5–6 a fifth higher, all but six notes; every verse ends falling a fourth. Study 74's pitch notation reads an
  octave below (`a,2`: A3).
- **Study 74 · aoidos: a style's own hard rules** (#536). A style (or aoidos's spec) may now change the engine's hard
  rules, `rules: {id: {…}}` (`RULES`): their parameters — `melisma {notes, within}`, `final {degrees, approach}`,
  `start {degrees}` —, a rule `{off: true}`, gone, or `{soft: true}`, no longer a rule but a cost when broken,
  `rule-<id>`, weighing `RULE_WEIGHT` (8, as a rule weighs until a corpus says otherwise; `{soft: w}` for another).
  `style.mjs`'s fit starts such a weight at `RULE_WEIGHT`, so a corpus can learn how far it leaves a rule. Without
  rules, the engine's, unchanged (the Greek style's numbers the same). Study 77's aoidos test seeds the engine with its
  own option (`r`), as it meant to.
- **One count of the bass's moves** (#353, the review thread: the engine's bass had been given as stepping 40.5, 44.7,
  45.1 and 49.9% the same day — different denominators, different points of the pipeline). Study 63's `under.mjs`:
  `bassMovesOf(...basses)` — over the bass at the quarter (the bridge's draw, `realize`'s and `eighthsOf`'s alike: the
  eighths leave the quarters as they are), every move from a quarter to the next, the held ones too, in four classes by
  semitones (held 0, step 1–2, 3rd 3–4, wider 5+), counts and shares of all moves. `tools/under-measure.mjs` counts by
  it. Study 76's copy synced, for the screen and the matching to count by it too.
- **Study 71: where the bass goes, or how it moves — a deck fixed before it is heard** (#353, the review thread's
  skeleton arm, on #581's `bassAt`). Study 76: `realize` takes `bassAt`; `bachBassAt(phrase, "strong" | "weak")` gives
  Bach's bass on the strong quarters (the skeleton, the bridge filling the weak) or on the weak ones. The screen over
  150 held-out phrases sees no difference (AUC: the engine 0.80, skeleton 0.84, weak 0.80; the skeleton's bass steps
  as Bach's, 39.7% of its moves against his 39.1%, the engine's 49.9%). `deck-skeleton.json`, "fixed: 120 pairs ·
  where the bass goes, or how" on the page: `continuo`, `continuo-skeleton`, `continuo-weak`, `bach-bass`, 30 of each
  and 8 controls of each kind; one session of 120 answered pairs (40 a variant on the page).
- **Study 74 · aoidos: Bekku's rests in the page** (#536). aoidos keeps a reading's rests out of the melody's beats
  (`restAfter`); the page now puts them back in time — the sheet (24 slots for the haiku, each line a bar of eight),
  the tone and the voice's notes, the comes and the aulos, and the MEI export (a rest after each line's last mora) —, so
  the haiku keeps Bekku's metre: two morae a beat, four beats a line.
- **The bass given on some quarters, and the moves the listener hears as weights of their own** (#353: the fixed deck
  says it is the bass — `continuo` found 26 of 40, `bach-bass` 9 of 40 —; the review thread's two follow-ups). Study 63's
  `under.mjs`: `bassAt` ({quarter: MIDI}) fixes the bass a quarter must have, as `keysAt` fixes its key — Study 76's
  `continuo-skeleton` (Bach's bass on the strong quarters, the bridge filling the rest) can be drawn with it; features
  of their own for the bass's move by a step, a 3rd or past it (`mstep`, `third`, `wide`, held the baseline) and for
  parallel 3rds/6ths/10ths with the soprano (`par36`), all 0 unless set or learnt; `stats` keeps each step's cost once
  (about twice as fast). `tools/under-learn.mjs`: two worker threads, signed weights for the costs that are differences
  or signs (`beat`, `endCue`, `appliedRoot`) and for the new features, `LEARN_ONLY`, an L2 penalty centred on the
  weights set by ear. Matching the four features' rates to Bach's on the tuning set (two Newton steps on their
  expectations — the condition of the likelihood's optimum for a feature of its own) gives, held out, steps 36.6–39.3%
  (Bach 35.6; now 40.5), 3rds 27.4–29.8 (25.1; now 21.3), wider 22.4–22.7 (29.4; now 25.5), parallel 3rds/6ths/10ths
  14.3–15.7 (11.6; now 12.1), Bach's bass 2.46–2.47 bits a note: not yet right, so not the default. Study 76's copy
  synced.
- **The ottava lens: a very wide range on up to four staves** (discussion #380). `(lens :b3 :ottava)`: a treble staff
  an octave up (8va), the treble, the bass, a bass staff an octave down (8vb), in a brace, only those used (Liszt,
  Ligeti, Crumb). Each voice lives on the staff most of its notes suit best; a beat that needs `{:ledgers 2}` or more
  there is drawn on the staff that suits it, and an ottava staff only notes go to gets a silent voice (bars of space)
  so that it is there. `kairotic.mt` names the clefs `"G8va"`, `"G15ma"`, `"F8vb"`, `"F15mb"` (`mt/clef-parse`), writes
  their `clef.dis` / `dis.place`, braces any number of unnamed staves, and writes an empty `:silent` measure as
  `<mSpace>`; MEI import reads those clefs back.
- **A fixed lens with edits, and a MEI's layout as a fixed lens** (discussion #380). In a fixed lens, a note added
  later goes where the fixed notes of its beat went (it is not placed on its own); a note it fixed that an edit took
  out of its staff's range (three or more ledger lines there, fewer on another staff) is placed as if new and marked
  for review — `ln/review`, and `(lens-status :b3)` → "… · 1 note to review". `mei/<-mei+lens`: a MEI written through
  a lens gives that lens back; a MEI made elsewhere on two staves keeps its edition as a fixed lens (the grand staff in
  a brace, the closed score otherwise; each note's staff, its cross-staff notes and clef changes; the notes get their
  xml:id as `:id`), and opening one (Import MEI, a file dropped on the patch) sets it as the box's lens.
- **Study 76: `realize` takes the bridge's `weights`** (#353, #573: `realize(p, { weights: UNDER_HALFWAY })`). The screen over 150 held-out phrases, AUC: weights set by ear 0.80, `UNDER_HALFWAY` 0.82, learnt 0.90 — no difference for halfway, and the learnt draws easier to tell from Bach's.
- **The eighths' weights by likelihood, and why they stay as they are** (#353, the review thread: learn `diminish`'s
  weights as the bass's). Study 63's `diminish.mjs` takes `score` (Bach's lines): each voice walks his own, and at each
  quarter the share the engine gives the figure he wrote there (−ln summed, and how many of his figures were allowed:
  9050 of 9202 quarters in the tuning chorales); `reshare` is now an option. `tools/diminution-learn.mjs` fits
  `leapDissonance`, `together`, `reshare` and `temp` by it (tuning ≡ 1 mod 5, validation ≡ 2 mod 5): 0.836 → 0.826 bits
  a quarter held out of the fit, with `leapDissonance` 0.32 (now 0.1), `together` 1.2 / 0.48 (1.6 / 0.7), `reshare`
  unbounded. Drawn freely over Bach's quarters, those weights make the unjustified off-beat dissonances 1.6–1.95 per
  10 quarters (Bach 1.03; with the weights now 1.0–1.16), the listener's complaint of #548: fitted with every other
  voice Bach's, a rub his lines allow is one free draws make worse. The weights stay; with the learnt `together` alone
  the alto comes to 26.5–28.3% of its quarters diminished (26.3) but voices move together less (1.53–1.62 in 3rds/6ths,
  Bach 1.87). `tools/diminution-measure.mjs` takes `RESHARE`. Study 76's `togetherOf` and this tool's count are the same
  definition. Also tried, for the bass: a dearer change of key (`keys` 2) brings the keys a phrase to 1.17 but the
  bass's rising chromatic notes to 3.05 a 100 quarters (Bach 4.16) and his bass to 2.54 bits a note — fewer keys is
  fewer tonicizations; reading Bach's own bass the model finds 1.77 keys a phrase, ours 1.66. Not kept.
- **Study 71: sessions of 20 and 40 a variant** — the trials selector stopped at 8 a variant, so the fixed deck's 80 pairs (40 a variant) could not be asked in one session; a deck with fewer trials gives what it has.
- **Study 71: a deck fixed before it is heard** (#353, the review thread). `deck-fixed.json`, "fixed: 80 pairs · the
  engine against Bach's bass" on the page: the engine as it stands (#569, #570, #571) against Bach's own bass under
  our inner voices, 40 of each and 8 controls of each kind; one session of 80 answered pairs, analysed with the
  earlier ones (strategy, engine version and the screen's probability as covariates). Study 76's `eighthsOf` takes
  `typical` (the draw nearest that many bits a note): tried, no draw of ours comes under Bach's 3.06, so the fewest
  stays.
- **A screen before the ear; the upper voices as close as Bach's** (#353, the review thread's suggestions). Study 76:
  `screen.mjs` reads a four-part phrase as 21 measures (bits a note of each lower line under the judge of lines,
  eighths, rising chromatic notes by voice, the bass's leaps and steps, the outer voices' motion, voices moving
  together, clashes, held notes, spacing) and judges a pair — Bach's and the engine's over the same soprano — by a
  logistic model on their difference, fitted by chorale; `tools/screen.mjs` realizes the held-out phrases and fits
  it. On the engine before this change it told Bach's in 83% of 412 held-out pairs, and leaned most on the spacing:
  ours soprano–alto 6.7 semitones against his 5.3, alto–tenor 6.4 against 5.5. `@kairotic/rules` 0.39.0:
  `bach-spacing` (`BACH_SPACING`, counted by `tools/continuo.mjs`); `bach-4` 1.16.0 takes it at 8 — soprano–alto 5.4,
  alto–tenor 5.6; the screen, fitted again, tells Bach's in 72% (113 pairs), leaning now on the bass (bits a note
  3.75 against 2.79, steps 50% of its moves against 40%) and the alto (bits 3.41 against 2.95; rising chromatic notes
  1.1 against 2.4 a hundred quarters). On the 680 trials heard so far the screen does not follow the listener (AUC
  0.49; 0.55 with eighths): it measures the engine as it stands, the trials older ones. `togetherOf` now counts as
  Study 63's tools/diminution-measure.mjs does (a voice moves where it strikes a new pitch; Bach's 0.18 and 0.18 a
  quarter). `@kairotic/cac` 0.16.30 (its pin).
- **The bass's weights learnt from Bach's basses** (#353, the review thread: "learn the weights instead of setting
  them"). Study 63's `under.mjs`: every cost goes through `ac(weight, what it weighs)`, and with `learn: true` the
  bridge's `stats(bass)` gives, by forward and backward messages over its own lattice, what each weight weighs under a
  given bass (Bach's) and over every bass it allows — the exact gradient of −ln P(bass), a linear-chain CRF over the
  features it already has (checked against finite differences). `tools/under-learn.mjs`: AdaGrad on the tuning
  phrases (chorales ≡ 1 mod 5), validation on ≡ 2 mod 5 (2.75 → 2.43 bits a note in 24 steps, still falling). Learnt
  alone, Bach's held-out bass is likelier (2.47 → 2.24 bits a note) but the draws move away from him where the
  listener heard it: leaps past a 3rd 35.2% (Bach 29.4), parallel 10ths/6ths 9.5 (11.6), applied dominants inverted
  54.3 (66.0), 3/4's beat 2 held 18 (45) — maximum likelihood flattens the costs the model cannot explain. The
  continuo defaults are now halfway between the weights set by ear and the learnt ones: Bach's bass 2.33 bits a note;
  leaps 28.0%, parallel 10ths/6ths 11.5, applied dominants inverted 70.0 and resolved 64.4 (51.1; before 75.9),
  contrary 45.6 (43.7), 3/4's beat 2 held 33–34% (33.9, tuning set); Bach's last local key 60.7% (64.0). With it as
  the default, Study 76's `screen` told Bach's from ours in 2 of 8 phrases (its test asks 4). Study 76's copy synced.
- **Eighths that move together** (#353: the listener hears some eighths giving us away; Bach's voices move into the
  same off-beat eighth together twice as often as ours — each voice was diminished on its own). Study 63's
  `diminish.mjs`: a figure weighs `e^weight` more for each of its off-beat eighths that moves with a voice already
  written (Bach's soprano too) into the same eighth — the same way a 3rd or 6th apart (`together.parallel`, 1.6) or
  by contrary motion (`together.contrary`, 0.7). `tools/diminution-measure.mjs` counts pairs of voices moving
  together into an off-beat eighth (and takes `TOGETHER`). Over Bach's own quarters, 120 held-out phrases, three seeds,
  per 10 quarters: in 3rds or 6ths 1.75–2.0 (Bach 1.87; before 1.2), contrary 1.63–1.84 (1.73; 1.2–1.5); quarters
  diminished alto 29–30% (26.3), tenor 30–32% (30.1), bass 30–32.5% (32.4); unjustified off-beat dissonances 0.93–1.16
  (1.03), parallel 5ths and octaves 0. Study 76's copy synced.
- **Study 74 · aoidos: the page sings Japanese too** (#536). Bashō's haiku among the texts, read by Study 77's engine
  (`lang/ja.edn`, loaded with the page): the metres become the Japanese readings (Bekku's slots, the morae as they
  are), a third pitch system — a Japanese scale by Koizumi's tetrachords (in, yo, min'yō, ryūkyū; on any note; pure
  fifths or equal) — is chosen with it, the sheet writes each mora's pitch (H, L, ꜜ the kernel) where Greek's
  quantities go, and the report names the accent's rules as Japanese has them. Canon, aulos, the examiner and the MEI
  export work as for Greek (the pitches in cents); the voice sings Greek only for now (Japanese is a tone until Study
  77's step 6). The page's test: the haiku, 11,702,605,049 melodies in the in scale on E, every rule kept.
- **Minor's raised ⑥ as free as Bach's; how the eighths move together, measured** (#353, the structural thread's
  counts after #567). `@kairotic/rules` 0.38.0: `melodic-minor`'s `bach` — where the chord a voice moves to has no
  raised ⑦ (its pitch classes given), the raised ⑥ may be held, go up a minor 3rd to ①, up a semitone to the natural
  ⑦ or down to ⑤, as Bach's do there (247 cases; the raised ⑦ next in a fifth of them only); `bach-4` 1.15.0 takes
  it: chromatic tones not sounded 9 → 8 of 94. The leading tones still go to the tenor more than to the alto (rising a
  semitone, a hundred quarters: alto 1.4 against Bach's 2.7, tenor 1.6 against 1.7): a cost on the tenor taking one
  the alto does not moved nothing — where the alto could take it, it was refused (an augmented 2nd, a chromatic step,
  a passing tone not going on) or dearer by its leap. Study 76: `togetherOf` (pairs of voices moving together into an
  off-beat eighth, the same way in 3rds/6ths or in contrary motion) and Bach's rates (`BACH_EIGHTHS_TOGETHER`: 0.18
  and 0.18 a quarter); ours 0.12 and 0.13 — picking among `eighthsOf`'s draws by it moved nothing, each voice being
  diminished on its own. `@kairotic/cac` 0.16.29 (its pin).
- **Study 71: the engine as it stands, against Bach's bass** (#353). After two sessions on `deck-lines.json` the
  three strategies there could not be told apart (Bach found 8 of 15 with `continuo`, 10 of 15 one draw of the
  eighths, 10 of 16 the best of 8; the listener gave the same answer to a repeated trial 13 times in 19). So a larger
  deck of the engine now — #560's ends, #563's eighths by the judge, #567's chromatic tones — against Bach's own bass
  under our inner voices, 20 of each and 6 controls of each kind: `deck-now.json`, "the engine now · against Bach's
  bass" on the page.
- **The voices sound the chromatic tones the bridge asks** (#353, the structural thread: a fifth of the chords' chromatic
  tones were not sounded, Bach's tonicizations lost on the way to the voices). The voices already took the chord's
  pitch classes (`pcs`), not the figure; of the tones lost (Study 76's `realize` on 80 held-out phrases), half were
  allowed and lost to other costs (a V7 without its leading tone, the tenor's leap to it dearer than the missing tone),
  half refused by a hard rule later (minor's raised ⑥ that must rise, the next chord without its goal).
  `@kairotic/rules` 0.37.0: `figures`' `chromatic` (a tone out of the local key's scale — what the figure writes an
  accidental for, minor's leading tone too — is never left out, the 5th neither, and pays `chromatic` times);
  `bach-4` 1.14.0 takes 2: tones not sounded 15% → 10% (those left are the hard rules'), the inner voices' quarters
  3.12 → 3.15 bits a note. Studies' copies synced; `@kairotic/cac` 0.16.28 (its pin).
- **The judge of lines over the eighths, one draw as good as the best of eight** (#353: in Study 71 the best of 8
  whole realizations by the judge of lines passed as Bach's far more often — found 21 of 47 against one draw's 22 of
  32, p ≈ 0.03 — but is eight times slower, too slow for the cac box). Where the gain is: our quarters are already as
  likely as Bach's under the judge (alto and tenor 3.13 bits a note on 30 held-out phrases, Bach's 3.24); with their
  eighths ours cost 4.04 against his 3.36. So Study 76's `eighthsOf` now draws the eighths 8 times over the same
  quarters (a draw is ~3 ms) and keeps the one whose lines cost the fewest bits a note, plus 0.15 a bit for each eighth
  more or fewer than Bach's (`BACH_EIGHTHS_RATE`, a quarter: alto 0.28, tenor 0.29, bass 0.31) — bits a note alone
  pick the draws with fewest eighths. `draws: 1` gives one draw, as before. On Study 71's new deck: ours 3.25 bits a
  note and 0.83 eighths a quarter (Bach's 3.20 and 0.89), one draw of the eighths 3.73 and 0.45, the best of 8 whole
  realizations 3.19 and 0.57. `@kairotic/rules` 0.36.0: `bach-lines` (an inner voice's move in semitones after its
  two before, as often as Bach's: `continuo.mjs`' `lineCost`, `BACH_INNER_LINES`, counted by
  `tools/continuo.mjs`), in the catalogue; not in `bach-4`, whose quarters it barely moves (3.13 → 3.00 bits, the
  leaps fewer than Bach's). Study 71: `deck-lines.json` (`continuo`, `continuo-plain` with one draw of the eighths,
  `continuo-best` the best of 8 whole realizations; 10 each, 4 controls of each kind), "eighths by the judge of lines"
  on the page. `@kairotic/cac` 0.16.27 (its pin).
- **Hand corrections, and a lens fixed as an edition** (discussion #380). A lens's parameters carry its corrections by
  note `:id`: `{:at {"n12" "lower"}}` draws that note (or the chord it begins) on that staff whatever the lens decides —
  `(lens-at! :b3 "n12" "lower")`, each lens its own, the tree unchanged. `(fix-lens! :b3)` freezes what the lens does
  now: every note's staff in `:at`, every clef change in `:clefs`, the step of the history in `:fixed`; the tree's notes
  get `:id`s first if they have none. Edited afterwards, the notes it fixed keep their place and its clefs stay; notes
  added later are placed by the live lens, and `(lens-status :b3)` says "grand · fixed at step 42 · 3 notes not fixed".
  `ln/fix`, `ln/unfixed`.
- **Study 80 · answer: strategies as data** (#536, point 8). A strategy is an EDN map (`strategies.edn`): `:when`
  (tests on the fields of Study 78's events: a value, nil, `:any`, `[:< x]`, `[:between a b]`, `[:in …]`, nested maps
  going into the event's), `:do` (an engine and its arguments), `:weight`, `:priority`, `:repeat` and `:why` in words.
  `kairotic/choose.mjs`: the chooser takes the strategies that hold with the highest priority, picks by weight with a
  seeded random, never the same twice in a row unless it may, and `:otherwise` when none holds. `kairotic/answer.mjs`:
  small engines that stay in the scale the ear heard — `:ison` (the tonic and its fifth under the phrase), `:echo`,
  `:mirror` (by steps of the scale), `:close` (an open phrase brought home by step), `:line` (the next line of a
  melody of `listen.edn`, in the transposition played, with its words to sing), `:silence` — the door through which
  aoidos's imitation, continuo's realize and the voice will come. `answerer()` live and `duet()` at once give the
  same answers. Seven strategies to start with; the page answers Study 78's streams or a MIDI file, plays both, and
  says why each answer was chosen. The work's agent (point 7) will edit this file between phrases.
- **The grand staff: clef changes, and voices merged into chords** (discussion #380). A long passage in the other
  register — most of a staff's notes needing two or more ledger lines there and fewer on the other clef, for `{:long 2}`
  measures or more — changes that staff's clef (`<clef>` at the start of the bar, and back after it); a short one still
  crosses. In the closed score and the grand staff, where a staff holds more than two voices, those moving together in
  a measure become chords in the highest one's layer, the others silent there (`{:merge false}` keeps every layer).
  `kairotic.mt` writes a measure's `:clef` as a clef change; a MEI written through a lens that merged voices keeps the
  tree whole in its EDN (`:tree`), so it still reads back as the same tree.
- **Study 77 · haiku: Japanese scales by tetrachords** (#536). `systems/japanese.edn`, after Koizumi Fumio (1958): a
  tetrachord two nuclear tones a fourth apart and one inner tone, min'yō (a minor 3rd above the lower), miyako-bushi
  (a minor 2nd), ritsu (a major 2nd) and ryūkyū (a major 3rd); a scale two of them disjunct — min'yō, in
  (miyako-bushi), ritsu (Uehara's yo: 0 2 5 7 9 from its tonic, as Study 78 reads it), ryūkyū —; tuned by pure fifths by default (the fourth 498.04¢, the in's semitone the limma
  90.22¢, the ryūkyū's third the ditone 407.82¢) or equally. `kairotic/scales.mjs`: `tetrachordSystem(data, {scale,
  tonic, tuning})` answers what Study 74's `greekSystem` answers, its degrees as letters (the nuclear tones on 0, 3, 4
  and 7, where aoidos ends lines), spelled with their cents for the tree. The haiku on E: in 11,702,605,049 melodies,
  min'yō 43,417,725,583, ritsu (yo) 33,070,691,837, ryūkyū 15,550,569,631; the examiner imitates in them. The page sings
  Japanese in the in scale by default, with the tuning to choose. Tests: 17 / 17.
- **Study 74 · aoidos on Study 77's engine: melodies for the haiku** (#536, step 5). `aoidos({prosody, …})` and
  `plan(text, metre, E)` take any language the prosody engine reads (Greek's by default). The accent's costs and hard
  rules, and `judgeAccent`, read the kinds the language file gives instead of Greek's names: `:rise` (acute-rise),
  `:peak`, `:fall-within` (circumflex-fall, and its second note), `:fall-after` (after-accent; `:level-half` the same
  note half) and `:no-fall-before-next` (grave). `grc.edn`'s kinds now say exactly what the code did (the circumflex
  has no `:rise`; acute and circumflex `:fall-after`): Study 74's counts unchanged. Japanese: each mora's accent by
  Tokyo's pattern — `rise` where the word's pitch goes up, `kernel`, `rise-kernel` (oto) — with the acute's logic; and
  `downdrift` (`ja.edn`'s `:accent :intonation`, weight 1): a syllable above the highest note of the word before it in
  its line costs, since the pattern rises often and falls little while a Japanese phrase drifts down. A reading's
  rests (Bekku's) are kept out of the melody's beats, as `restAfter`. The haiku in E dorian: 2,121,853,395,932
  melodies (strict 381,792,700,827); the engine's (E3 F♯3 D3 D3 E3 · G3 A3 F♯3 G3 B3 C♯4 A3 · B3 D4 D4 D4 E4) keeps
  every hard rule and all 8 of its accent rules; forty of its melodies keep the accent more often than forty at random
  (185/320 against 121/320); the examiner finds imitation by motion (27,206 comes at 0.3, 259 at 0.6). Study 77's
  `melodyTree` writes a melody as a rhythm tree, each syllable on its notes (a melisma divided) and the rests in place;
  its page sings the text in a mode, the engine's melody or another.
- **Study 71: a deck of #560's ends and the judge of lines together** (`deck-both.json`, "ends by the soprano + best
  of 8"): `continuo` one draw (#560: the phrase ends where Bach's soprano points, the relative or home),
  `continuo-best` the best of 8 by the judge of lines, `continuo-ends-best` the ends fixed to Bach's keys, the best of
  8; 30 each, with eighths, 12 controls of each kind. On the best-of-8 deck, two sessions: one draw found 11 of 16, the
  best of 8 8 of 16.
- **Study 79 · wavescape: the tonal shape of every stretch of a piece** (#554). `kairotic/wavescape.mjs`, pure logic:
  notes (`{t dur midi}`: made here, a Bach chorale of the corpus one phrase after another, or a MIDI file) cut into
  segments (a beat, or half a second; longer by whole units past `:max`, 64), the pitch classes weighed by the time
  they sound, and for every stretch of every length the Fourier coefficients of the `fourier` box of @kairotic/theory
  (same sums, same phase), at once by prefix sums: n(n+1)/2 cells. Drawn in SVG as a triangle of diamonds, the hue the
  phase and the strength the magnitude, smoothed by a blur clipped to the triangle; the notes under it; f5 large, f3
  and f4 beside it (click to swap); pointing at a stretch reads it. Everything theoretical is in `tonal.edn`, edited
  beside it: the pitch-class space (`:edo`, `:names`), weighting, segments, the coefficients drawn, how strong a
  magnitude looks, and the prototypes that name a phase — sets in every transposition, or key profiles as
  `{:weights […]}` (Temperley's Kostka–Payne profiles for f5, which name the key the edition gives for 332 of the 370
  chorales, where bare scales name 58%; triads and augmented triads for f3; diminished and dominant sevenths for f4),
  with a `:tolerance` for phases that cannot be told apart (a minor key and the major a tone below it on f5). Tests:
  24 / 24.
- **The judge of lines** (Study 76, #353). The listener hears moves Bach would not make. At the eighths our lines keep
  the voice-leading rules as his do (parallels 0.2 against 0.3 per 100 quarters, dissonances neither note explains
  0.2 against 0.2), but under a model of his lines ours cost 4.2 bits a note against his 3.3. `line.mjs`: each inner
  and bass voice as moves (interval, length, beat), costed by how often Bach makes them after the two before
  (`line-tables.mjs`, counted by `studies/_shared/chorales/tools/lines.mjs` on the chorales but every fifth);
  `lineBits`. `realize.mjs`' `bestOf(phrase, make, {draws})`: of several draws with their eighths, the one whose lines
  cost the least. Study 71: `deck-best.json` (`continuo-ends` one draw, `continuo-ends-best` and `bach-bass-best` the
  best of 8; 30 each), chosen on the page as "best of 8 · with eighths". In it our lines cost 4.37 bits a note in one
  draw and 3.20 as the best of 8 (Bach's 3.2).
- **The phrase ends in the relative where Bach's does** (#353: "the engine often picks D minor when it's clearly F
  major"). Our bass used the relative key as often as Bach's (its tonic on downbeats, its dominant, phrases ending on
  it: 12.3 / 6.0 / 10.7% against 12.8 / 5.6 / 12.1% on the 150 held-out phrases) but not where he did: of the 62
  phrases he ends on the chorale's relative, ours ended there in 33 and stayed home in 24. Study 63's `under.mjs`:
  `relativeCue(soprano, strong, key)` — the soprano's downbeats and last note (twice) in the chorale's tonic triad
  less those in its relative's (−3…3), what tells a relative pair apart when the notes do not — and an `endCue` cost
  (2) at the last quarter: where the phrase ends (`endClass`: the tonic, the relative's, elsewhere) as Bach chooses it
  given that cue, against how often he ends there at all (`tools/under-tables.mjs` counts `endCue`). Held out: ends
  on the relative where Bach's do 41 of 62 (before 33), stays home 15 (24), the home end kept 137 of 148 (132); Bach's
  last local key 64.0% (61.3), his bass 2.47 bits a note (2.48). A cost on each chord's root by beat (strong, weak,
  the end) was tried and changed nothing. Reading Bach's own bass the model is in phrases.json's relative 6% of the
  quarters (15% in 3/4), mostly defensible readings (D7–Gm in B♭ read in G minor). Study 76's copies synced.
- **Study 77 · haiku: the inner rhythm as a tree** (#536, step 4). `kairotic/rhythm.mjs`: `rhythmOf(E, text, {metre,
  pitches})` writes what the engine times as the tree's own format — a `:voice`, one `:measure` a line, its meter the
  line's eighths (a short or a mora one) grouped by its feet, by the reading's beats or by the metre's `:groups`, and
  an `:rtm` whose shares are the units' lengths (rests negative, a group `[weight [shares]]`) and whose `:pitches` are
  its notes, each with its syllable (`:syl`, `:wordpos`; a long vowel's second mora sings on). The haiku in Bekku's
  slots: `8/8[2+2+2+2]` `[[2 [1 1]] [2 [1 1]] [2 [1 -1]] -2]`; Odyssey 1.1 `24/8[4+4+4+4+4+4]`; Seikilos's song
  `12/8[6+6]` with the stele's rhythm (`grc.edn`'s seikilos metre gains `:groups [6 6]`). One reciting note by
  default: the melody is aoidos's (step 5). The page shows the tree, to paste in a `tree` box. Tests: 12 / 12.
- **Study 77 · haiku: Japanese, the second language** (#536, step 3). `lang/ja.edn` and `kairotic/morae.mjs` (the
  engine's path for `:unit :mora`, chosen by `prosodyOf`): morae from Hepburn romaji with macrons or from kana (a
  218-entry table; っ doubles, ー lengthens), the moraic nasal (N), a geminate's first half (Q), a long vowel's second
  half (R); Tokyo's pitch accent from the lexicon (first mora low unless the kernel, high to the kernel, low after it;
  a particle high after a flat word, low after a kernel), each entry with its source and `:status` (tobikomu 3, mizu 0,
  oto 2 `:checked` in OJAD's word search; furuike and kawazu, not in it, 0 as OJAD's Suzuki-kun estimates them,
  `:predicted`; a word not in the lexicon gets no pitch), a mark in the
  text giving or overriding a kernel (`kawaꜜzu`, `kawazu⁰`); `:lines :counts` (haiku 5-7-5, tanka) with `form()`, and
  `:readings`: Bekku's eight slots a line, four beats of two, the rests at the end (the default), or the morae as they
  are. Bashō's «furu ike ya / kawazu tobikomu / mizu no oto» read 5-7-5 in romaji and in kana; in Bekku's slots
  `fu ru | i ke | ya · | · ·`, its pitches L H H H H / L H H L H H L / L H H L H. The page opens on it. Tests: 27 / 27;
  Greek's unchanged.
- **Study 71: the eighths and 3/4 decks drawn again on #553** (the bass moving with the tune: `follow`, the bass's move
  given the soprano's, as Bach's). The answers to the earlier draws are counted apart.
- **Study 78 · listen: hearing, summed up phrase by phrase** (#536, point 5). `kairotic/ear.mjs`, pure logic: notes
  in (`{t dur midi vel}`: made here, from a MIDI file — `kairotic/midi.mjs`, the sustain pedal held as it sounds — or
  a recording Basic Pitch transcribes, Study 73), and when a phrase is over an event out, as EDN: start, length, the
  rest before it, density, register, velocity and its trend, pulse (the usual gap between onsets and how even),
  contour and shape, the last note and its degree, closed or open (on the tonic or its fifth, by step, held), the key
  of the phrase and of the last three (Japanese *yo* and *in*, by the notes' durations in the scale, the tonic heard
  as final), and the line of a melody listened for (the haiku's three, by their intervals in any transposition,
  ending where a line ends); a `:key-change` event when the running key moves, sure enough. A phrase ends at a rest,
  at a breath after a long note, or when the next onset is long in coming whatever the pedal held. Every threshold is
  in `listen.edn`; nothing is learnt. Live (`note()` as each note ends, `at()` as time passes) and all at once
  (`hear()`) give the same events. Six streams made in `tests/streams.mjs`, one for each recording asked for in #536.
  Only phrase events, no running state (decided in #536).
- **A bass that moves with the tune** (#353: the listener finds our bass against the soprano — in the trials found
  ours moved contrary 63% of the time against Bach's 57, leapt past a 3rd 39 against 29, ran in parallel 3rds, 6ths and
  10ths 9 against 13). Study 63's `under.mjs`: a `follow` cost (0.7 with `continuo`), the bass's move in semitones
  given the soprano's as Bach makes it (`tools/under-tables.mjs` counts `follow`, the soprano's move −7…7 × the
  bass's −12…12), in place of continuo.mjs's five-class BACH_OUTER_PAIR where the soprano moves (that table kept where
  it holds; raising its weight made the bass more contrary, not less). A cost on the outer voices' interval sequence
  (10–10, 6–6) was tried and made all three worse: an interval mod 12 does not say how the bass got there.
  `tools/under-measure.mjs` counts leaps wider than a 3rd and parallel imperfect consonances with the soprano. On the
  150 held-out phrases: contrary 43.9% (Bach 43.7; before 46.9), leaps past a 3rd 25.3 (29.4; 32.2), parallel 3rds /
  6ths / 10ths 13.0 (11.6; 9.7); Bach's bass 2.48 bits a note (2.42). Study 76's copies synced.
- **The inner voices in a bar of three, and a deck of 3/4 phrases** (#353, the listener: ternary phrases told at once).
  `@kairotic/rules` 0.35.0: `continuo.mjs`' `beatOf3` (a quarter's beat in a bar of three, from the strong
  quarters), `BACH_DISSONANCE_BEAT3` and `BACH_INNER_MOVES_BEAT3` (counted), `beat3Cost` and `moveBeat3Cost` (the shift
  from the strong/weak rates to Bach's by beat); `bach-4` 1.13.0: `dissonance-map` and `bach-turns` read them in 3/4,
  nothing changes in 4/4. On 67 phrases in 3/4, with #549's bass: inner voices moving on beat 2 64% → 50% (Bach 49%);
  beat 2's chord changes 75% (81%), its bass moves 55% (67%), its dissonance 13% (23%). Study 71: `deck-ternary.json`
  (`continuo-ends` and `bach-bass` with eighths, 24 each, 3/4 only: the 18 held-out phrases first, then others, the
  tables counted on those too), chosen on the page as "3/4 · with eighths". `@kairotic/cac` 0.16.26 (its pin).
- **The bass in 3/4 by its beats** (#353: Study 71's listener found every 3/4 phrase at once — Bach holds the bass and
  its chord into beat 2 and moves on 3; our tables read strong and weak only). Study 63's `under.mjs`: `beatsOf(strong,
  meter)` gives each quarter its beat ("3:1" "3:2" "3:3" in a triple metre, read from the strong quarters when no
  `meter` is given; "2:s" "2:w" otherwise), and a `beat` cost (1, in both modes) weighs the bass and its chord kept,
  the bass kept under another chord, a step or a leap by the beat, against the same on a duple strong or weak quarter —
  nothing in 4/4. `tools/under-tables.mjs` counts the `beat` table; `tools/under-measure.mjs` prints the bass held,
  and held under the same chord, by beat (UNDER_METER=3/4 for one metre). On the 43 3/4 phrases of the tuning set,
  beat 2: held 36%, under the same chord 19–21% (Bach 34 and 16; before 18–20 and 7–9); beat 3: 16–17% (Bach 14.5);
  on the 19 held out, beat 2 overshoots (40–50% held, Bach 31). Study 76's copies synced.
- **No eighth leapt into a dissonance Bach would not write** (#353: the listener heard "voices moving into
  dissonances that aren't justified" — on the off-beat eighth, our anticipations, escape tones and leaps rubbed twice as
  often as Bach's). Study 63's `diminish.mjs`: a figure whose added note is not reached and left by step, and rubs
  against a voice sounding with it (`dissonantAgainst`: a 2nd, a 7th, the tritone, a 4th over the bass), weighs
  `leapDissonance` (0.1) of its count, and what it loses goes to the quarter's other figures (up to ×4), not to the
  quarter kept whole; a voice's new notes are weighed against the leaps already written in the others too (`leapsOf`).
  Over Bach's own quarters (120 held-out phrases, three seeds): such dissonances 1.0–1.16 per 10 quarters (Bach 1.03;
  before 2.0–2.4), anticipations / escape tones / leaps 31–40 / 21–32 / 16–28 (Bach 24 / 31 / 18; before 59–67 /
  37–44 / 44–54); quarters diminished alto 23–25% (26.3), tenor 26–28% (30.1), bass 31–34% (32.4).
  `tools/diminution-measure.mjs` counts them (and takes `leapDissonance`). Study 76's copies synced.
- **Study 77 · haiku: the prosody engine reads the language** (#536, step 2). `kairotic/prosody.mjs`:
  `prosodyOf(lang)` → `readText`, `wordSyllables`, `scan`, `timeOf`, `scansionText`, `METRES`, each rule of the file
  read by its kind (nuclei and what parts them, the consonants between, nature, position across words, correption,
  quantity, the laws, metres with their preferences, fills and line ends, merges). Study 74's `prosody.mjs` is now
  this engine on `lang/grc.edn`; the code it had is kept unchanged in `tests/reference/` and the engine is tested equal
  to it over 457 words, 119 lines and 833 scansions (aoidos's texts, Mesomedes, the Delphic paeans, chosen lines), every
  scansion timed both ways. Study 74's counts unchanged (Odyssey 1.1: 135,750,965,863,333,805 free,
  3,972,124,968,366,906 strict; Seikilos's rhythm). The page reads a text with the language as edited. `grc.edn` gains
  `:syllabify :fields` (what else a syllable says: `:mcl`, `:rough`); `:next-word-onset` becomes `:next-onset`.
- **Study 77 · haiku: a language as data** (#536, step 1). A language is one EDN file: `:unit` (syllable or mora),
  `:text`, `:syllabify` / `:morae`, `:weight`, `:accent` (type, source, and what each kind asks of a melody), `:lines`
  (metres, or counts such as 5-7-5, and their readings in time) and `:phonemes`; its rules are named kinds that
  `lang/schema.edn` lists, so the file holds no code. Ancient Greek is the first entry (`lang/grc.edn`), tested equal to
  Study 74's `prosody.mjs` (letters, classes, diphthongs, marks, punctuation, metres) and taking Study 75's
  pronunciations through `:include`. `language.mjs` loads, merges and checks a language; the page shows the file
  beside the schema and checks it as you type. Study 75's EDN reader now reads `\uXXXX` in strings; Study 74's
  `prosody.mjs` exports its tables for the test. No change in what either study does.
- **Study 75 · Bashō's *furu ike ya*** as a source: the haiku's seventeen morae written as Tokyo Japanese phonemes
  (#536), sung by the formant voice with its kana under the notes; the melody is a placeholder in the yō scale.
- **The help, made coherent** (from the thematic tree of Kairotic). `docs/reference.md` was written with only the
  classes whose help the core keeps: `tests/reference.mjs` now brings every official package into the work first, so
  controls, io, net, `render` and `shift~` are in it too. `knob` gets its help (inlets, outlets, a help patch;
  `@kairotic/controls` 0.2.4). The `dsp` and `faust` tracks, listed with no lesson, get their first ones: *Signals:
  making and listening* (a wave in a scope, an envelope, the microphone through `features~`, `chroma~`, `onset~` and
  `monitor`) and *A first Faust box* (a parameter from a knob, Faust's own elements as a patch, polyphony from a
  keyboard). `docs/mt.md` gains *Lenses and optics* (#380): `lens` and the paths of `optics/view`, `over`, `put`.
- **Study 75 · voice: a language as data, and singing after a performance** (#536). The voice's sounds (`lang/ipa.edn`)
  and Greek's two pronunciations (`lang/grc.edn`, the shape of a language's `:phonemes`: nuclei, letters, rough,
  assimilate) are read from EDN — no change in what it sings; notes may bring their phonemes instead of Greek text,
  so any language's engine can feed it: Japanese's sounds (ɯ, ɸ, ɕ, ts, dʑ, ɾ, j, w, the moraic nasal ɴ), affricates,
  geminates (ː) and a mora with no vowel. `hear.mjs`: a melody played → Basic Pitch → the 88-key follower → each note
  snapped to the onset heard for its pitch (runs of repeated notes in order) → the voice sings the written syllables
  in the player's time. On ideal posteriorgrams every note of Seikilos's song within 11 ms at ±30–50% rubato; with the
  model, tested in CI. In the page: a performance rendered here, or your own recording.
- **Study 71: the eighths deck drawn again on #534 and #539** (the bass by 3rds as Bach's; diminution figures in scale
  steps with his accidentals, parallels read either way up), with the Bach–Bach controls of #537. `continuo-ends` now
  fixes the ends to the keys the bridge itself reads in Bach's bass (`underBridge(...).read`, #538), where
  phrases.json's keys are fitted by scale: on a sample 28 of 30 phrases realized (about 30 of 38 before). Quarters with
  eighths in the deck, ours / Bach's: alto 20 / 28%, tenor 21 / 29%, bass 26 / 31% (16% before). With Bach's soprano
  line given, `diminish` over his own quarters gives alto 22%, tenor 23% (24% and 26% without it): the soprano's eighths
  narrow what the inner voices may do.
- **The eighths as often as Bach's: figures in scale steps** (#353, the ask of 30/11 14:45 — our voices diminished
  5–8 points less than Bach's even over his own quarters). Study 63's `diminish.mjs`: a figure is kept in scale steps
  over the quarter's note, read in the quarter's local key (`stepOf`, `midiOfStep`), so a passing note across a 3rd
  fills a major one or a minor alike; its accidentals as Bach wrote them (the raised ⑦, ♯4 before V: 9% of the
  figures' weight), the scale filter no longer refusing them; the tables (`tools/diminution-tables.mjs`) by voice,
  beat, mode and the next note in steps. New `falseRelation`: no added note against its own degree otherwise altered
  in another voice (F♯ against F). And `parallels` read its interval one way only, so a 5th with the lower line given
  first went unseen: either way now. Over Bach's own quarters, 120 held-out phrases, three seeds: alto 23–26% of the
  quarters diminished (Bach 26.3; before 22.3), tenor 27–31% (30.1; 25.8), bass 32–35% (32.4; 28.9); parallel 5ths
  and octaves 0 (before 13–24), false relations 0 (Bach 0). `tools/diminution-measure.mjs` counts them. Study 76's
  copies synced.
- **Study 71: Bach–Bach controls never nearly the same** (the listener, #353). Bach set some harmonizations twice note
  for note, and two sides alike gave the control away: in each deck two or three twins differed in 0–8% of the inner
  and bass notes (Bach against the engine: 67% at the median). `blind.mjs`' `apart` and `twinOf`: of Bach's
  harmonizations of the same tune, the one most apart from the phrase, none under 40%; the deck tool uses it. The two
  kept decks' Bach–Bach controls chosen again (52–100% apart; `controlsRedrawn`), their trials and engine–engine
  controls untouched, so the answers given still count. `VERSION` 2026-11-30-twins.
- **Where the bridge's phrases end: Bach's local keys** (#353, the ask in #528's heads-up — the bridge ended in
  Bach's first and last local keys in only 22 of 49 held-out phrases). Study 63's `under.mjs` gains `read(bass, r)`:
  the bridge's own reading of a given bass under the soprano (forward filtering, a path drawn back — a chord, a figure
  and a key a quarter), or null when no path holds it; and a `finish` cost, the phrase's last key against the
  chorale's as often as in Bach (`tools/under-tables.mjs` counts it), off by default: at 1 or 2 it brought nothing.
  `tools/under-measure.mjs` counts the phrases whose first, last and both keys are Bach's. On the 150 held-out phrases
  our draws end in Bach's first key 62.7%, his last 65.3%, both 49.3%; reading Bach's own bass the model finds 61.8,
  77.8 and 52.8 (every quarter 69.1%) — the ceiling: phrases.json's keys are fitted by scale, the bridge's by function,
  and most of the gap is that. For ends fixed in Study 76 (`continuo-ends`), the model's reading of Bach's bass
  (`read`) is the key it can meet. Study 76's copies synced.
- **The bass under Bach's soprano moves by 3rds as his** (#353: what gave the engine away in Study 71 since #530 —
  Bach's bass and our inner voices passed as his 5 times in 7, ours far less; our bass went by a 3rd half as often).
  Study 63's `under.mjs`: the same chord struck again costs `sameChord` only over the same bass (I to I6, IV to IV6 —
  where Bach's bass goes by a 3rd — no longer); and with `continuo` a leap's size is weighed among the leaps alone
  (−log P(size | a leap), the commonest — a 3rd — 0; `leap` 3), so it says which leap and not whether, as the moves'
  table (BACH_OUTER_PAIR) already does. On the 150 held-out phrases the bass's quarter-to-quarter moves are now Bach's:
  held 10.6% (Bach 9.9), steps 35.3 (35.6), 3rds 22.3 (25.1), wider 31.8 (29.4) — before: held 12.1, 3rds about 13,
  wider about 40; Bach's bass 2.42 bits a note (2.33: the likelihood prefers a looser leap weight, the ear Bach's
  3rds). `tools/under-measure.mjs` counts the 3rds. Study 76's copy synced.
- **Study 71: a deck with eighths on both sides** (#353, the second level). Study 76's `eighthsOf` writes the eighths
  over a realization with Study 63's `diminish` (each voice's figures as often as Bach's in that voice, on that beat,
  toward that next note; no parallels between any two lines), Bach's soprano line kept as he wrote it, and with
  `bach-bass` his bass line too. `deck-continuo.mjs`' set `eighths` (`continuo`, `continuo-ends`, `bach-bass`, 40
  each, and 12 controls of each kind) against Bach's phrases with his own eighths, every phrase kept: the 166 left out
  of the quarters' deck for a dissonance resolved only in the eighths are in it. Written to `deck-eighths.json`; the
  page chooses the deck (quarters · strategies, or with eighths; `?deck=`), each deck's answers counted apart.
  `blind.mjs`' `soundOf` plays lines, `bachOf(p, {eighths})`, `clipLine` (Bach's last note, written longer, a quarter
  as the frame's, so both sides last alike). Our inner voices diminish less than Bach's (alto 18% of their quarters
  against 27%, tenor 21% against 29%, bass 16% against 31% where it is ours: the bass moves by a 3rd half as often).
- **Fewer held and passing notes on weak quarters** (Study 71's listener, #353). In the trials where he found Bach, 20%
  of our chords had an inner voice dissonant against the bass against Bach's 11%, most on weak quarters (a note held
  into a dissonance 7.5% against 1.6%, a passing quarter 4.4% against 1.2%), two thirds over a triad asked: what Bach
  writes in eighths. `@kairotic/rules` 0.34.0: `SOFT_BETWEEN.figures` takes `weak` (on a weak quarter, a held or
  passing note off the chord asked pays that much); `bach-4` 1.12.0: `figures: {weak: 0.5}`. Over Bach's own bass and
  chords (the deck's phrases), our inner voices now dissonate on weak quarters 5.7% of the time, as his (8.7% before).
  `voice-exchange` 12 (two quarters' exchanges pass through a weak passing note, dearer now). Study 71's deck of
  strategies drawn again, on #529's bass too: chords dissonant against the bass 10.5–11.9% by strategy (Bach 11.8%).
  `@kairotic/cac` 0.16.25 (its pin).
- **Study 71: five answers and controls** (the listener's idea). In place of "I am sure": Bach is the first, the second,
  both, neither, or "I don't know" (kept, not counted). At least two trials a listening (12%) are controls: both sides
  Bach's — two of his harmonizations of one tune, the other brought to this key (280 of the deck's 434 phrases have
  one) — or both the engine's, two strategies on one soprano. The score: Bach found of the answers given, the engine
  passed as Bach (taken for him, or both), the controls apart. `blind.mjs`' `judgeAnswer`, `ANSWERS`, `sessionOf`'s
  `controls`; the deck 12 controls of each kind. Earlier answers are read as before.
- **The bass under Bach's soprano: secondary dominants inverted where the soprano leaves room** (#353). Study 63's
  `under.mjs`: a secondary dominant in root position costs `appliedRoot` (0.7) more, an inversion as much less (V6/5,
  vii°7 over the raised degree, where the soprano leaves the leading tone to the bass) — penalising the root alone made
  them fewer, not inverted. On the 150 held-out phrases: inverted 67.9% (45.7 before; Bach 66.0), 6.6 a 100 quarters
  (Bach 8.0), Bach's bass 2.33 bits a note. `diminish.mjs`'s `derives` also takes the chorale thread's form,
  `derives(frame, lines, t, voice)`. Study 76's copies of under.mjs, diminish.mjs and diminution-tables.mjs synced.
- **Study 71: strategies of generation in the blind test** (#353). The deck's variants are now ways of writing the
  phrase under Bach's soprano: `continuo` (the bass drawn as a bridge, every way to the end weighed, in the chorale's
  key: only 22 of 49 phrases tried ended in Bach's first and last local keys), `continuo-ends` (the same, its first and
  last quarters in Bach's keys), `left-to-right` (Bach's keys at the ends, the bass drawn quarter by quarter without
  looking ahead, the end seen only to keep a way to it open) and `bach-bass`, the control (Bach's bass, chords and local
  keys, our inner voices over them). 30 trials each. Study 63's `under.mjs`: `keysAt` (a quarter's local key given) and
  `draw(r, {lookahead})`, both off by default; Study 76's `realize`: `ends: "bach"`, `lookahead`, and `realizeOnBach`.
  `deck-continuo.mjs` takes the set (`strategies`, or `layers` for the earlier deck's). The page counts a session by
  the deck's variants.
- **Chords of two pitch classes as Bach's** (Study 76, from the listener's answers). Bach's two-pitch-class quarters are
  all a root and its 3rd (the 5th left out, 40% of them at the end), almost never on a unison; ours were bare 5ths and
  6ths without their 3rd too, half on a unison. `@kairotic/rules` 0.33.0: `complete`'s `bare` (those pay `bare` times
  as much); `bach-4` 1.11.0: `complete` weight 10, `bare` 3. The deck drawn again: two pitch classes 4.8% of our
  quarters (7.0% before; Bach 2.3%), unisons 11.1% (9.5%), the rest as before. Runs of unisons were rare (6 in the
  deck, Bach's 2), and the draws vary: two draws of a phrase differ on 91% of their quarters at temperature 1, 94% at
  0.5 — what still sounds "too correct" is the inner voices' steps (47% of their moves, Bach's 39%) and leaps (8%,
  his 11%), which temperature does not change. `@kairotic/cac` 0.16.24 (its pin).
- **Study 71's deck drawn again on #525's bass** (applied dominants inverted as Bach's: in the deck 47% of ours, 56% of his; 9.3 and 12.2 per 100 quarters).
- **The bass under Bach's soprano: secondary dominants inverted as his** (#353, after #523). Study 63's `under.mjs`,
  with `continuo`, reads which kind of chord a figure over a degree is from continuo.mjs's BACH_DEGREE_CHORD_KIND (in
  place of under-tables.mjs's), so a V/V over ② no longer borrows ii's likelihood. On the 150 held-out phrases our
  secondary dominants are inverted 45.7% of the time (17–38% before; Bach 66.0%), resolved 72.9%; Bach's bass 2.34
  bits a note, note for note 24.5%, ⑤–① ends 58.0% (Bach 57.3). `tools/under-measure.mjs` counts the inverted ones.
  Study 63's copy of continuo.mjs and Study 76's of under.mjs synced.
- **Fewer unisons between neighbouring voices** (Study 76; from the listener's surest answers). In the deck two
  neighbouring voices met on one note in 26% of our quarters against Bach's 9%, and 12% of our chords sounded two pitch
  classes against his 2%: what the listener heard as emptier chords. `@kairotic/rules` 0.32.0: `bach-4` 1.10.0 adds
  `unison` (between the voices, weight 25: each unison of neighbours pays) and doubles `voice-exchange` (8); a voice a
  semitone off a figured tone (its accidental not taken) now pays four times. The deck drawn again: unisons 9.5% (Bach
  9.0%), chords of two pitch classes 7.3% (2.1%), voice exchanges 3.6 per 100 chords (5.1), inner moves kept / step /
  3rd / 4th / wider 27 / 47 / 18 / 5 / 3% (Bach 30 / 40 / 19 / 7 / 5). `@kairotic/cac` 0.16.23 (its pin).
- **Judging Bach at two levels** (Study 76, #353). `@kairotic/rules` 0.31.0: `fourOverBass` / `fromOuter` take `licence(t,
  who, why)`: a dissonance, a passing or held note, or parallel 5ths or octaves that the quarters refuse is let through
  where the licence says a level below explains it (at its quarter, or the one before, where a rule looking back reports
  it). Study 76's `licenceOf(lines, satb)` gives it from a phrase's eighths — Study 63's `derives` (resolved on the
  eighth, passing, neighbour, anticipation, held) and the lines' own parallels (none between the eighths) — and `judge(p,
  {levels: 2})` reads a phrase so. Bach's phrases kept by `bach-4`: **508 of 2,272 read in quarters, 1,302 read with
  their eighths**; what is left is mostly his doubled leading tones, crossed voices and wide spacings. Also
  `continuo.mjs`' `kindOf` and `BACH_DEGREE_CHORD_KIND` (the chord over each degree by its kind, for the bass engine's
  applied dominants). Study 76 keeps copies of Study 63's `diminish.mjs` and `diminution-tables.mjs`.
  `@kairotic/cac` 0.16.22 (its pin).
- **The judge of a diminution, ties, and Bach's applied dominants read** (#353). Study 63's `diminish.mjs`:
  `derives(lines, q, voice, note)` says how the eighths around a quarter explain its note — resolved on its eighth,
  passing, neighbour, anticipation, held over and then left by step — or null, for a rule that reads the quarters
  (bach-4 at two levels): of Bach's dissonant quarters in the soprano, alto and tenor, his own eighths derive 61%
  (passing 110 of 121, escape 114/117, neighbour 64/68, anticipation 87/102; the suspensions resolved on the next
  quarter, 257 of 586, are not the eighths' to explain). And a note the frame repeats, kept whole, is tied over as
  often as Bach ties in that voice on that beat (diminution-tables.mjs's `ties`: the bass on a weak quarter 57%).
  `under.mjs` reads continuo.mjs's BACH_APPLIED (−log P(kind, inversion | the degree it leads to)), weight `applied`,
  off by default: on, it drew fewer secondary dominants and more of them in root position. Study 63's copy of
  continuo.mjs and Study 76's of under.mjs synced.
- **Study 71's deck without Bach's phrases that sound wrong in quarters.** A phrase whose quarters leave a dissonance
  unresolved — `bach-4` refuses it, read in quarters, on a dissonance rule: its resolution is in the eighths the deck does
  not play — is left out (166 of the 434 phrases kept out of the tables), so Bach is not taken for the imitation for lack
  of them. The deck lists them (`unresolved`) and `tools/deck-continuo.mjs … keep` puts them back, for when both sides have
  their eighths. The deck drawn again.
- **Bach's applied dominants, counted** (#353, for the bass engine's `applied` cost). `@kairotic/rules` 0.30.0:
  `continuo.mjs`' `appliedOf(chord, key)` reads a chord as a V, V7, vii°, vii°7 or viiø7 of a degree of the chorale's key
  other than its tonic, with a tone out of the scale: its target, kind and inversion. `BACH_APPLIED` counts them by mode
  (`"target|kind|inversion"`) on the calibration quarters — 1,885, 13 per 100 quarters: 46% in root position, 40% over
  their 3rd, 11% over their 7th — and `BACH_APPLIED_WRITTEN` the figures Bach wrote over them in the BCFB phrases.
  `@kairotic/cac` 0.16.21 (its pin).
- **The eighths over a frame of quarters, as Bach writes them** (#353; the florid idea of #342 for the chorales).
  Study 63's `diminish.mjs`: each voice's quarters diminished by a figure Bach uses — the onsets inside the quarter,
  their lengths and their pitches over its note —, drawn as often as he does it in that voice, on that beat, toward
  that next note (`diminution-tables.mjs`, counted by `tools/diminution-tables.mjs` on the chorales' `lines`, those
  numbered a multiple of 5 left out), never one that makes parallel 5ths or octaves with another voice or leaves the
  quarter's scale; the voices one after another (default the bass, the tenor, the alto), a voice given kept as it is
  (Bach's soprano). `tools/diminution-measure.mjs`, over Bach's own quarters in 400 held-out phrases: quarters
  diminished alto 23.0% (Bach 27.9), tenor 24.9 (31.0), bass 32.0 (36.2); the bass note to note steps 62.1% (68.9),
  leaps 32.0 (29.2); parallel 5ths or octaves 65 (Bach's quarters read plainly have about twice as many; his lines
  hide them by ties and eighths: 3). For Study 76's two levels: the quarters first, then these eighths.
- **The bass under Bach's soprano reads the chorale thread's position and cadence tables** (#353, after #515).
  Study 63's `under.mjs`, with `continuo`, takes its harmonic map from BACH_DEGREE_BY_POSITION (in place of
  under-tables.mjs's `position`) and its cadence from BACH_CADENCE_STEPS: each of the last three steps into the
  fermata weighed by its own pairs (degrees over the key of the quarter it goes to; a dissonant quarter "x"), cadence
  0.7 and the two before 0.5 (set on chorales ≡ 1 mod 5). On the 150 held-out phrases: Bach's bass 2.34 bits a note
  (2.38), note for note 25.9% (23.0), ⑤–① ends 60.0% (64.7; Bach 57.3). Study 76's copy synced.
- **The harmonic map and the cadence as steps, for the bass engine** (#353, in the shapes the structural thread asked).
  `@kairotic/rules` 0.29.0: `continuo.mjs`' `BACH_DEGREE_BY_POSITION` — counts of the chord over each degree by tenth of
  the phrase, in the quarter's local key — and `BACH_CADENCE_STEPS` — counts of every pair of quarters at each of the
  last three steps into the fermata (in major IV6/5 → V and V → I first). `@kairotic/cac` 0.16.20 (its pin).
- **The inner voices' turns, and where they dissonate in the phrase; Bach's four-quarter cadences** (Study 76; the
  listener hears Bach in the leading of the voices and in dissonance weighed against metre and the phrase's climax).
  `@kairotic/rules` 0.28.0: `continuo.mjs`' `BACH_INNER_TURNS` / `turnCost` (an inner voice's move after its two
  before, on that beat: 2.73 bits a move on the chorales kept out, 2.92 knowing nothing before), `BACH_DISSONANCE_MAP` /
  `dissonanceMapCost` (Bach's inner dissonances by beat and tenth of the phrase — his strong beats consonant at the start
  and the cadence, dissonant on a third of them in the middle — against the engine's own, `ENGINE_DISSONANCE_MAP`, a
  step of iterative scaling), and `BACH_CADENCES_4` (the last four quarters: ii6/5 or IV6/5 – V – I first). `bach-4`
  1.9.0 weighs `bach-turns` (1) and `dissonance-map` (2). Fixed: the tables' writer put a space into keys with a comma.
  On 30 phrases kept out the inner moves come to kept / step / 3rd 25/44/20 (Bach 28/41/19); the dissonances move
  little (15%, Bach 22%): what refuses them is the hard rules. Study 71's deck of whole phrases drawn again.
  `@kairotic/cac` 0.16.19 (its pin).
- **Study 74 · aoidos: Limenios's paean in the corpus, the Greek style fitted to the three** (#192). `corpus.mjs`
  reads DAGM no. 21 as the edition transcribes it (38 fragments, 367 notes), each Delphic paean with the Greek system
  it is read in (Athenaios the Hyperdorian, Limenios the Hyperlydian). Unseen, Limenios is explained by the style
  learned from Mesomedes and Athenaios (his note the cheapest 228 → 342 of 482 times); `GREEK` is fitted again to the
  three (1012 choices). Seikilos, held out, 22 → 26 of 48 beats (29 with the two-source style).
- **The bass under Bach's soprano: a harmonic map, secondary dominants that resolve** (#353: what the listener
  heard in Study 71's whole phrases — the functions most). Study 63's `under.mjs` weighs each quarter's chord over its
  degree by where it falls in the phrase (a tenth of it, as PROFILE): −log P(degree, figure | tenth) + log P(degree,
  figure), counted by `tools/under-tables.mjs` (`position`), so the position says only what the chord table does not;
  and a secondary dominant — an applied dominant in the chorale's key, whatever the local key — costs `resolve` (1.5)
  where it does not go to its chord (off with no-functions). `tools/under-measure.mjs` counts them. On the 150
  held-out phrases: secondary dominants 7.0 a 100 quarters (Bach 8.0), resolved 75.6% (no-functions 31.6%; Bach's
  51.1% by the same strict count); figures 5/3 52.8 (Bach 54.4), 6/3 21.1 (23.1); held 10.2% (9.9); ⑤–① ends 64.7%
  (57.3); Bach's bass 2.38 bits a note. Study 76's copies of under.mjs and under-tables.mjs synced.
- **The grand staff, and the MEI through a lens** (discussion #380, steps 4–5). `(lens :b3 :grand)`: a keyboard's
  grand staff, two staves in a brace, the upper voices at home above and the lower ones below; a voice keeps its
  identity (its layer, its stems) and crosses to the other staff only where its notes would need two or more ledger
  lines on their own and fewer there (`{:ledgers n}`), a whole beat at a time (a tuplet, a chord), so it does not jump
  note by note — MEI's cross-staff notes (`@staff`), which Verovio engraves. `kairotic.mt` writes a note's or a chord's
  `:cross` as `@staff`, and leaves unnamed (and braced, two of them) the staves of voices with `:staff-label false`:
  what a lens writes, never kept in a tree. `(mei :b3)` and Export MEI write the notation through the lens the box
  shows, the EDN keeping the tree as it is (`:lens {:spec … :order …}`): read back, the same tree as without a lens.
  To come: a clef change where a voice stays long in the other register, voices moving together merged into chords.
- **Study 74 · aoidos: the ison as a bass** (#192). `aoidos({pedal})`: the voice written over a held note, every
  strong beat a concord with it (the Greek concords in a tonos, any consonance in a church mode); `aulos()`'s
  practice `over` (the drone the final an octave below, the voice over it) and `bass` (`isonBass`: the voice and an
  ison written together, the ison changing only where a line begins, on a fixed note of the Greek system or the final,
  ending on the final, below the voice). The page: two more ways to sing with the aulos.
- **Lenses: how a tree is written on staves, as a choice** (discussion #380, steps 1–3). A tree holds only music;
  the staves, the order of the voices on them and the clefs are a lens's (`kairotic.lens`), a pure function tree →
  layout, and a tree box keeps only which lens it shows: `(lens :b3 :closed)`, `[:closed {:upper 1}]`, kept in the work
  as `[:lens id …]`. `:open` (the default): each voice on its own staff, from the highest to the lowest, its clef by
  its range — treble, bass, or the treble an octave down where it saves the ledger lines a tenor needs on both —,
  `{:order :tree}` keeping the tree's order. `:closed`: the upper voices on a treble staff, the lower ones on a bass
  staff (SA · TB). The `:staff` and `:clef` older trees carry (cac partimento's) are hints the open lens keeps. Under
  them, **optics** (`kairotic.optics`): paths into a tree — `:voices`, `[:voice "alto"]`, `[:measures 3 5]`, `:notes`,
  `[:id x]`, a predicate — to read a part (`view`) or change it in place (`over`, `put`, `over-attrs`), with the lens
  laws as tests: `(over t [[:voice "soprano"] [:measures 3 5]] #(mt/transpose 2 %))` moves those measures and nothing else.
- **Fuller chords and Bach's inner dissonances** (Study 76; the listener found Bach by his inner voices' dissonances
  and turns, and his fuller, well-led chords). Measured on the deck of whole phrases: Bach sounds three pitch classes or
  more on 97% of his quarters, ours on 74%; his chords dissonate against the bass on 21%, ours on 9%.
  `@kairotic/rules` 0.27.0: `bach-4` 1.8.0 adds `complete` (between the voices, weight 6: a chord of two pitch classes, or
  one, pays for each missing); `figuresWeight` no longer charges a voice off the chord that comes as Bach's dissonances
  come — held from the quarter before or reached by step, the hard rules seeing to its resolution — but still charges
  twice a note whose own degree, altered, is the tone asked (the figure's accidental not taken). Study 76 realizes at
  temperature 1, as `bach-4` was measured. On 30 phrases kept out: chords complete 76% → 88% (Bach 96%), dissonant
  8% → 14% (Bach 22%). Study 71's deck of whole phrases drawn again on them. `@kairotic/cac` 0.16.18 (its pin).
- **Study 71's deck: whole phrases** (Study 76). `tools/deck-continuo.mjs` draws a deck whose trials put Bach's phrase
  against one written under his soprano alone — the figured bass and its voices of Study 76 — on the phrases the tables
  were not counted on: 120 trials, 40 of each of `continuo`, `continuo-no-keys`, `continuo-no-functions` (40 of 43,
  46 and 45 phrases realized). The page names them ("the continuo") and shows their figures in the reveal. Measured:
  their inner voices move as Bach's within a few points, but dissonate against the bass half as often (9.2% of the
  chords, Bach 20.9%) and trade notes less (2.9 exchanges per 100 chords, Bach 5.0).
- **The inner voices go as Bach's over a figured bass** (Study 76, #353). `@kairotic/rules` 0.26.0: `continuo.mjs`'
  `BACH_INNER_ROLES` counts where Bach's alto and tenor go — each one's interval over the bass, given the chord before,
  this chord, the bass's move between them and its interval before (848 contexts, the chorales but every fifth) — and
  `roleCost` reads it (1.23 bits a role on the chorales kept out, against 1.64 knowing the chord alone: the 7th of a 6/5
  down to the 3rd as the bass rises to ①, a common tone kept, the leading tone up). `bach-4` 1.7.0 weighs its inner
  voices so (`SOFT_BETWEEN`'s `bach-roles`, 2): on 39 of Bach's phrases realized on his bass and figures, the roles'
  mean cost per move falls from 0.96 to 0.84 nats (his own: 0.86). The studies with a copy of `rules.mjs` keep one of
  `continuo.mjs` beside it. `@kairotic/cac` 0.16.17 (its pin).
- **A figured ♯ played as one** (Study 76; heard by the listener). `@kairotic/rules` 0.25.1: a bass note may give its
  chord's pitch classes (`pcs`), and `figuresWeight` then asks those: a tone of the chord left out (its 5th may be) or a
  voice off it pays, a voice a semitone off a tone asked (the ♯ of a raised 3rd not taken) twice. Study 76 passes
  `under.mjs`' chords as `pcsOf`. On 25 short phrases kept out, the quarters figured with an accidental whose voices
  played the note unaltered: 10 of 38 before, 1 after. `@kairotic/cac` 0.16.16 (its pin).
- **Study 74 sings with Study 75's voice; Seikilos in the Greek system** (#467, #192). Study 74's melodies are sung by
  the voice (its notes, syllables and pitches as the system has them — a Greek tonos's cents too —, Koine for
  Seikilos's stele, Attic for Homer), the comes or the aulos played with it; a plain tone still on choice. Study 75
  sings Seikilos's song in the Iastian diatonic of `greek.mjs`, in Aristoxenus's shade or in Archytas's (g and d' 37
  and 35 cents low), the cents shown under the notes (`tuning.mjs`).
- **Study 74 · aoidos: the Greek counterpoint** (#192). In a Greek tonos, `canonic()` (the canon and the heterophony)
  and the examiner (imitation-2 on a given dux, `imitationIn`) write the comes in the same system, by canon-2's rules
  with the Greek concords (unison, 4th, 5th, octave) and `GREEK_ON`: parallel concords, direct octaves, the same
  concord on consecutive strong beats and an entry on the unison allowed. Odyssey 1.1 in the Lydian: 2,215 strict
  canons at the octave below. The aulos in heterophony keeps within a 4th of the voice (a 3rd in a church mode) and
  near it by a soft cost (`apart`, 0.3 a degree): as the engine plays it, about four beats in five in unison.
- **Study 63's page: a bass under Bach's soprano** (#353). A new section draws Study 76's engine (`under.mjs`) under
  the soprano of a phrase the tables never saw (the chorales numbered a multiple of 5): our bass and Bach's under his
  soprano as a score (Verovio; `under-score.mjs` writes the MEI — a measure a quarter, our figures in Bach's
  abbreviations, Bach's from his four voices by continuo.mjs's `figureOf`, the notes spelt by each quarter's local key),
  the local keys ours and his, how many bits a note the model gives his bass and ours, and both played (with his four
  voices too); the tables (continuo.mjs's or under-tables.mjs's), the variant and the temperature to choose. Study 63
  keeps a copy of continuo.mjs (`tests/rules.mjs` checks it). `figureText` spells each chord's notes by its letters
  (G7 in G "♮7", not "♯7").
- **Study 76 · continuo** (discussion #353): Bach's soprano given, a figured bass written under it and the voices that
  play it, beside his. The bass and its local keys are Study 63's `under.mjs` on `continuo.mjs`' tables; the figures are
  written as Bach abbreviates them (`abbreviate`, after BCFB); the inner voices are `bach-4`'s with the chords asked as
  a wish (`figuresWeight` 8). On the phrases kept out of the tables: realize, compare against Bach (bass notes, pitch
  classes, chords, inner notes), his own figures under his phrase where his continuo part survives. Kernel tests in
  Node and the browser, a page test. Studies 71 and 76 in the studies' list.
- **Where the bar starts** (issue #106). **⌥⌘-click a note** of a quantized score (alt-ctrl-click) — or
  `(downbeat! :bN t)` — says that it starts a bar: its time as played is kept in `:quant` as `:downbeat`, one event of
  the history. Tracked (`:time :track`), the beats are found again with it on a downbeat, and a kept map (`track!`) is
  found again too; with time already in beats, the quantizer now moves the bars so that it starts one (what comes
  before is a pickup). `(downbeat! :bN nil)` forgets it. The most common error on played material, the whole rhythm
  shifted by a beat or two, is now one click. Measured (`bench.mjs --asap --opts "{:downbeat :first}"`): one downbeat
  given lifts ASAP's downbeat F from 41.0 to 49.5 %; on Weimar, where the beat is mostly found at half the tempo, it
  does not help. A freqt's buffer now keeps the quantizer's newer options too (`:downbeat`, `:ref-bpm`, `:repeat`,
  `:describe`): `(quant :b1 {:describe true})` was dropped before.
- **The bass under Bach's soprano: his soprano's dissonances, his tables in plain −log** (#353, after #491 and #499).
  Study 63's `under.mjs` reads continuo.mjs's BACH_DISSONANCES: the soprano may be a suspension (held into the quarter,
  down a step after, resolved over the same bass or its octave, figured 4 3, 9 8, 7 6), a passing or neighbour note
  (over the chord before or a 4/2) or a note held over a moving bass (into a 4/2 or a 7) — each at −log of how often,
  of the soprano's quarters of that motion on that beat (under-tables.mjs's `sopMotion`), Bach makes it that
  dissonance; `chords[t].dissonance` says which. A tritone or a 7th in the bass is no longer refused, only as rare as
  Bach's. The weights for continuo.mjs's tables set again on its plain −log (chorales ≡ 1 mod 5). On the 150 held-out
  phrases: Bach's bass 2.37 bits a note, 6 phrases outside the model (13 before), note for note 22.3%, leaps 55.1%
  (Bach 54.5), ⑤–① ends 60.7% (57.3).
- **Study 73 · polyphony: following by the 88 keys** (#137, #308). kairotic.follow's dtw follower, ported as it is
  (`follow.mjs`), fed every 50 ms with Basic Pitch's posteriorgram as 88 keys or folded into a chroma. Sixteen chords
  of C and G in every register played with rubato: by the keys each chord is found within tens of ms (on ideal
  posteriorgrams a median of 6–14 ms, none skipped); a chroma hears runs of one chord and skips 10 of 15. On the
  cadence, every chord another, both follow alike. In the page, and tested in CI with the model itself.
- **The figures as a wish** (Study 76's step 2, #353). `@kairotic/rules` 0.25.0: `fourOverBass` and `fromOuter` take
  `figuresWeight`: each bass unit's chord is asked, not ordered — a realization that leaves out a tone of it, or sounds a
  tone not of it, pays the weight for each (`SOFT_BETWEEN`'s `figures`). Bach's soprano, bass and chords given to
  `bach-4` on 60 short phrases: as orders 30 can be realized (his inner notes 56%, his chords 86%), as a wish 59
  (weight 8: his inner notes 47%, his chords 68%; with no figures 32% and 38%). `@kairotic/cac` 0.16.15 (its pin).
- **The continuo tables as a plain −log** (#353, the structural thread's suggestion). `@kairotic/rules` 0.24.1: every table
  of `continuo.mjs` is −log of its frequency, no longer shifted so that each row's lowest is 0 — a shift a row of its own
  that skewed the choice between degrees in Study 63's bass under a soprano, and made its `logProb` inexact. Measured
  there (150 held-out phrases): Bach's bass 2.36 bits a note (2.37), its pitch class 38.2% (37.8%), the motion with the
  soprano closer to his; the leaps 58.7% (55.4%, Bach 54.5%), the engine's weights set on the old scale.
  `@kairotic/cac` 0.16.14 (its pin).
- **Study 75 · voice, less of a machine** (#467): its pitch and loudness waver from cycle to cycle (jitter, shimmer),
  its vibrato comes in as a note is held (`VD` in the curves), a singer's formant near 3 kHz (`ring`), and the nasals
  open the nose: a pole at 270 Hz and a zero at each nasal's antiformant (`FNZ` in the table: μ 1000, ν 1500, ŋ 2500 Hz),
  cancelling elsewhere. Jitter and the singer's formant on the page; the antiformant checked by its spectrum in CI.
- **Study 74 · aoidos written in the Greek system** (#192). `aoidos({system, final})`: a melody in a tonos of
  `greek.mjs`, its degrees counted by place from its final (`fromFinal`), the accent's rises and falls judged by pitch,
  a melisma by its size, the sound in cents; `style.mjs` reads the corpus there (`codesInSystem`). Mesomedes in the
  Lydian and Athenaios in the Hyperdorian lose their refusals of the chromatic genus; `GREEK` is fitted again to both
  (530 choices; the written note the cheapest 221 → 345 times); Seikilos, in the Iastian (final e), not in the fit,
  22 → 29 of 48 beats. The page: a Greek tonos, its genus and tuning, its final; the canon, the heterophony and the
  examiner wait for the Greek counterpoint. The aulos's drone and ison stay inside the system's two octaves.
- **Study 74 · aoidos: the Greek pitch system** (#192). `greek.mjs`: `greekSystem({tonos, genera, synemmenon, shade})`
  — the Immutable System in any of the fifteen tonoi, its genera in Aristoxenus's or Archytas's shade, notes named and
  counted by their place; the Greek concords (unison, 4th, 5th, octave) and moves judged by size; the same answers as
  `keySystem` (deg, codesIn, cents, midi, quality, melodicError…) so that aoidos can be written in it next. Tested
  against the signs of Mesomedes (Lydian) and Seikilos (Iastian).
- **Study 74 · aoidos: the Delphic paean of Athenaios in the corpus** (#192). `corpus.mjs` reads DAGM no. 20 as the
  edition transcribes it, a note as its pitch, checked against the stone's signs: 16 fragments, 273 notes, the
  melismas the stone writes as a doubled vowel; `runsOf` gives each fragment alone and `aoidos({open})` leaves a
  fragment's start and end free. The hard rules refuse 28 notes (22 the chromatic genus); the Greek style, learned from
  Mesomedes alone, makes the paean's notes more likely (the cheapest 144 → 187 of 317 times). Only the melodies and the
  readings are kept, with their references.
- **Chords that sing a syllable, and chords through the MEI and back** (#192, #217). A chord sings its syllable as a
  note does: on its attributes (`[:chord {:dur 1 :syl "Ἄν" :wordpos :i} …]`), written as the `<verse>` of the
  `<chord>` (not of one of its notes) and read back from it — or from one of its notes, in a MEI from elsewhere. A
  melisma goes on over chords too (the next chord struck with no syllable, a tied chord's piece no new one), so the
  extender is derived before them. Tested: a chord tied across the bar line, with and without text, tree → MEI → tree
  and MEI → tree → MEI (there was no test of chords through the MEI before). **Fixed:** a chord read from a MEI came
  back with no notes (each note was read as a layer, its children: none); now its notes, their `<accid>`s too.
- **Bach's dissonant quarters, read** (Study 76, for the bass engine of #487). `@kairotic/rules` 0.24.0's `continuo.mjs`:
  `dissonanceOf(phrase, t)` reads a quarter that is no chord as a chord and the one voice not of it, by how that voice
  moves (`motionOf`: a suspension, up or down, a note held over a moving bass, a passing or neighbour note, an
  appoggiatura, an escape, an anticipation); `BACH_DISSONANCES` counts each by voice, motion, interval and beat. Of
  Bach's 17,941 quarters 1,719 are no chord: the alto's 958, the tenor's 438, the soprano's 174 (in 159 phrases — the
  ones a bass under his soprano cannot yet follow: a 4–3 on a strong beat the commonest), the bass's 147.
  `@kairotic/cac` 0.16.13 (its pin).
- **The bass under Bach's soprano reads the chorale thread's tables** (#353, after #485). Study 63's `under.mjs`
  takes `continuo` (@kairotic/rules' continuo.mjs, or its tables): BACH_DEGREE_CHORD for the chord over a degree and
  the degree, BACH_OUTER_VERTICAL, BACH_OUTER_PAIR for the two voices' moves together (in place of the motion, the
  held bass and the step), BACH_CADENCES for the fermata's two quarters; which chord a figure is, a leap's size and the
  key a phrase begins in stay under-tables.mjs's. On the 150 held-out phrases (`UNDER_COSTS=continuo
  tools/under-measure.mjs`): Bach's bass 2.37 bits a note (2.39 with under-tables.mjs alone), note for note 22.6%
  (21.7), leaps 55.4% (62.1; Bach 54.5), ⑤–① ends 60.0% (Bach 57.3); held 12.1% (Bach 9.9).
- **Bach's own figures, and the chorales read as a figured bass** (Study 76 · continuo, #353). `studies/_shared/chorales/figures.json`:
  the figures of Bach's continuo parts for 562 of the corpus's phrases (93 chorales), from the Bach Chorales Figured Bass
  dataset (Ju et al., ISMIR 2020, after the NBA; CC BY 4.0), each phrase found in its chorale by its soprano and its bass
  (`tools/bcfb.mjs`). `@kairotic/rules` 0.23.0's `continuo.mjs`: a quarter's chord over the bass (`chordOf`) and the figure
  Bach would write for it (`figureOf`: 85% of his figures over a struck bass, the restated 5s and 8s aside; the rest
  mostly what he left unfigured), and the tables counted from the chorales but every fifth (kept out to measure against;
  `tools/continuo.mjs`): the soprano over the bass (`BACH_OUTER_VERTICAL`), their moves together (`BACH_OUTER_PAIR`), the
  chord over each degree of the bass in the key the quarter is in (`BACH_DEGREE_CHORD`, major and minor), the cadences
  (`BACH_CADENCES`). `@kairotic/cac` 0.16.12 (its pin).
- **A bass under Bach's soprano: the engine of Study 76 · continuo** (#353). Study 63's `under.mjs`: the bridge of the
  outer voices with the soprano given at every quarter — each quarter's state (local key, bass note, chord over it),
  drawn exactly (backward messages) — `bassUnder({soprano, key, strong, fermata, costs, weights, variant})` →
  `{bass, figures, chords, keys}` a quarter, and `underBridge(…).logProb(bass)`, the probability of a given bass, every
  chord and key under it summed. Hard: the soprano a chord tone, the bass in its range and below it, no tritone, 7th
  or augmented 2nd leaps nor wider than the octave, no parallel or direct 5ths and octaves between the outer voices.
  Soft, −log of how often Bach does it (`under-tables.mjs`, counted by `tools/under-tables.mjs` in each quarter's own
  key, the chorales numbered a multiple of 5 left out — the chorale thread's tables replace them through `costs`):
  the chord over its bass degree by mode, the soprano over the bass, their relative motion, the bass's move, held on
  strong or weak beats, the cadence's bass and chord, the key it begins in; the functions in the local keys; the
  local keys moving as Bach's (`KEY_MOVES`); the economy of the bass's figures. Variants `all`, `no-functions`,
  `no-keys`, `no-economy`. `figureText` writes the figures against the key signature (♯, ♭, ♮; not yet Bach's
  abbreviations). `tools/under-measure.mjs`, on 150 held-out phrases: Bach's bass note for note 21.7% (its pitch class
  36.5%), Bach's bass 2.39 bits a note under the model (no-keys 2.85); figures 5/3 61.5% (Bach 54.4), 6/3 15.9 (23.1),
  7 8.4 (5.1), 6/5 7.4 (5.1); held 7.7% (9.9), steps 30.2% (35.6), leaps 62.1% (54.5); ⑤–① ends 54.7% (57.3; no-keys
  38.0).
- **The motive layer, step 3: compression in the core.** `kairotic.compress` is Study 66's shortest description of a piece
  (figures, motifs and repeats as rules, minimum description length, always written out again the same notes), and
  `kairotic.bits` the measure of `@kairotic/rules`' `bits.mjs`, so that a description is counted in bits as a listener
  hears it (`code-length`). Describing a tree (`:describe true`, `motif/annotate`) now writes on its root, in the
  analysis layer, `:compression {:bits :raw :ratio :rules}`: how much of what is written its own formulas say — a
  diagnosis, not a preference. Bach's C major prelude: its five-note broken chord used in 32 bars, 16 % of the bits;
  folk melodies 65 to 98 %. Tests: Study 66's, ported (`tests/cljs/compress.cljs`).
- **Lyrics in the app's MEI ↔ tree, drawn under the notes** (#192). `mt/->mei` writes a tree's syllables (the lyrics
  layer: `:syl`, `:wordpos`, `:con`, `:verses`) as MEI's `<verse n><syl wordpos con>` on the note that begins each one
  — the hyphen and the extender derived where `:con` is not written (`mt/with-cons`) — so Verovio engraves them under
  the notes in a tree box's score. `kairotic.mei/<-mei` reads them back (a MEI from elsewhere, or a study's export, too;
  the line of cents is not taken for a verse), leaving out each `:con` that is the derived one
  (`mt/without-derived-cons`): tree → MEI → tree gives the tree, MEI → tree → MEI the MEI; the extMeta keeps nothing of
  them. The layer is shown by default: a box hides it with its **lyrics** chip, the code window's **Lyrics** button or
  `(show-layers :b3)` (and shows it with `(show-layers :b3 :lyrics)`); its `:shows` keeps the layers turned from their
  default, so works saved before keep their layers.
- **Study 75 · voice** (discussion #467): a sung line made of parts that can be read, instead of a neural voice.
  Syllables (Seikilos's song, or an MEI from Study 74 with its text under the notes) → phonemes in a chosen
  pronunciation (Attic or Koine) → each phoneme's targets from a table shown and edited as EDN → curves every 5 ms
  (consonants before the beat, stops as closure, burst and aspiration, formant glides, F1 raised over a high pitch) →
  two faust~ following them: the voice (a glottal source through four Klatt resonators) and the noise (aspiration
  through the same formants, frication, bursts). Kernel tests in Node; the two faust~ checked by their spectra in CI.
- **Study 74 · aoidos: the singer with an aulos** (#192). `aulos()`: in heterophony the aulos plays the melody at once
  with its own deviations, within a 3rd of the voice (`canonic()` with the comes entering at once — a rule of its own
  reads the voice's note at the same beat —, imitation 0.6), the two counted together; as a drone, the final an octave
  below; as an ison, each line held on the note it ends on. The page: three ways to sing with the aulos, heard as a
  reed. Fixed: in canon the Greek style was passed to the canon's engine as one of its own styles.

- **The lyrics layer, and the cents on a line of their own** (#192). `kairotic.mt`'s schema has a layer `:lyrics`:
  the text a voice sings, on its notes — `:syl` (the syllable a note begins, verse 1; the notes after it with none
  sing it on), `:wordpos` (`:i`, `:m`, `:t`), `:con` (where not derived), `:verses` (the verses after the first) —
  read by `(schema :tree)`, `without-layers` and `with-layers` like the others (`mt/lyrics-keys`). A note's cents off its name, which `mt/->mei` writes under it, are now a verse of
  their own (`type="cents"`) on the line after its staff's lyrics, so they will not take a verse of the text.
- **Study 71's deck with a sixth variant, `no-keys`** (#477: the bridges without tonicizations, every unit in the
  chorale's key): 240 trials, `bach-4` filling 40 of 53 `no-keys` phrases tried (the others 40 of 42–45). The deck
  carries when it was `drawn`, and each answer the deck it answered: the scores count the answers to this deck only,
  those to earlier ones kept and said, not counted (a deck drawn again is other bridges).

- **Study 74 · aoidos: a Greek style learned from Mesomedes** (#192). `corpus.mjs`: Mesomedes's hymns with music (DAGM
  nos. 24, 25, 27, 28), sign by sign with their chronoi, the notes the editors supply and the lines only N carries
  marked. `style.mjs`: the engine's choice as a softmax of −cost over the notes its hard rules allow, the weights fitted
  so that what Mesomedes wrote is most likely (a conditional logit with a pull towards the engine's own weights).
  `GREEK` (`aoidos({style: "greek"})`): leaps dear, a note struck again free (up to eight times), a melisma dear, no
  turn asked after a 4th or a 5th (`turnAfterSmallLeap`). Seikilos, held out, becomes more likely. The engine takes a
  given rhythm (`time`) and altered notes (`chromatic`). Tests: `tests/style.html`; the page: a style to choose.
- **The chorale test's sixth variant, `no-keys`** (#353). Study 63's `outer.mjs` draws bridges without a path of keys
  — every unit in the chorale's key, the rest as `all` — so the blind test can hear how much the tonicizations do.
  `tools/bridges.mjs` can draw one variant by itself (its last argument) and `tools/merge.mjs` puts it in place in
  `bridges.json`.
- **Study 74 · aoidos exports its text under the notes** (#192). `export!` sends the dux with its syllables: each
  syllable's text on the first note of its melisma, its `wordpos` from its word (`i`, `m`, `t`; none for a word of one
  syllable), through the kernel's `lyricNotesOf`; the app's MEI has them as `<verse><syl>` (the text and the
  scansion stay in the extMeta). Tested in the kernel's tests (Odyssey 1.1: ἄν-δρα μοι ἔν-νε-πε Μοῦ-σα) and the page's.
- **The studies' export writes lyrics** (#192, #319). In `studies/_shared/export.mjs` (and its copies beside every
  study's kernel) a note may carry the syllable it begins — `{name, units, syl, wordpos, con}` — and the syllables of
  the verses after the first, `verses: [{syl, wordpos, con} …]` (a strophe and its antistrophe); `exportMei` writes
  them as MEI's `<verse n><syl wordpos con>` on the note, on its first piece when it is cut at a bar line and tied.
  The notes after it with no syllable of that verse sing it on (a melisma); `con`, when not given, is a hyphen (`d`)
  after a word's first or middle syllable, an extender (`u`) after its last one (or a word of one) when a melisma
  follows. Tested in `tests/export.mjs`: syllables, melismas, a word over three notes, a tie, two verses.
- **The blind test's deck drawn on bridges that tonicize** (Study 71; `@kairotic/rules` 0.22.1, `bach-4` 1.6.1;
  `@kairotic/cac` 0.16.11; discussion #353, #466). The bridges now carry their keys (a key a unit) and tonicize ii, V,
  vi and IV as Bach does; `fill` reads them, so the inner voices may take a tonicization's leading tone. `bach-4` fills
  89–98% of the bridges tried (before 55–58%). With the keys the inner voices kept fewer dissonances (15.7% of the
  chords, Bach 21.8%): `bach-vertical` weighs 1 (was 1.5) — now 19.4%.

- **The chorale test's bridges tonicize, and say their keys** (#353). Study 63's `outer.mjs` draws for each bridge a
  path of keys (`keyPathFor`), one a unit, on Bach's own moves between keys (`KEY_MOVES`: phrases.json's keys, each
  against the chorale's — in major ii, V, vi and IV, in minor iv, III, VII and v), from the key his phrase begins in to
  the one it ends in, a move four times as likely as there (`KEY_RATE`: the corpus's keys, read by scales over spans,
  miss his quick tonicizations); the outer voices go through it (`unitKeys`): each unit's notes in its key, a
  succession read in the keys of its two units, a key entered on its dominant with its leading tone in the soprano or
  the bass. In minor, the outer voices' ⑥–⑦ go up raised and come down natural, a natural ⑦ next to ① dearer — as
  Bach writes them. In major, per 100 chords, a leading tone rising in the soprano 1.4 (Bach 1.1) and in the bass 2.3
  (Bach 3.7; before 1.2, toward V alone), toward ii, V and vi. Every bridge carries its `keys`, and Study 71's fill reads
  them: with them bach-4 fills 87% of single draws (without, 50%). `bridges.json` drawn again.
- **Study 71 reads its variants from the bridges** (discussion #353): the deck, the listenings, the scores and the page
  take the variants `bridges.json` has (`variantsOf`: Study 63's known ones in their order, any new one after them), so
  a layer Study 63 turns off — `no-keys`, the bridges without tonicizations — is compared as the others with nothing
  changed here; `deck.json` keeps its `variants`.
- **Study 74 · aoidos: melismas, and Seikilos's rhythm** (#192). The melody is written a beat at a time (`solveVoices`
  with one voice, its memo keyed by what the rules read: the syllable's notes, the pitch sounding and the one before,
  how often it was struck): a syllable may take up to three notes (`melisma`, by step or a 3rd), the accent judged on
  each syllable's notes (a circumflex on one note costs half). `prosody.mjs`'s metre `seikilos` — twelve chronoi a
  line, the last syllable and then the longs from the end lengthened — gives the stele's rhythm syllable by syllable;
  the stele's melody keeps every hard rule of the engine. In canon melismas open the entry two beats later (Odyssey 1.1,
  strict: 1,934,946); a new syllable strikes a new pitch there. The page: notes a syllable, the metre, the stele's melody.

- **Study 74 · aoidos: Seikilos's own melody against the rules** (#192). `seikilos.mjs`: the song as the stele has it
  (Pöhlmann and West, DAGM no. 23), sign by sign with its chronoi. Its rhythm is the quantities `prosody.mjs` reads
  (every long syllable 2 or 3 chronoi, every short one 1, each line twelve) once a stop and a liquid across words count
  as common (ὁ χρόνος); its melody keeps the accent rules 4/5 (rise to the acute), 9/10 (the word's highest), 3/4 (the
  circumflex falling), 5/6 (a fall after the accent), 4/6 (no fall after a grave). Tests: `tests/seikilos.html`.

- **Only the code** (discussion #407): ‹ under the splitter's › (or Ctrl/⌘+Shift+L) hides the patch, and the Live view
  takes the whole work; the patch is not drawn meanwhile (the sound, the history and the REPL go on) and › brings it
  back. **⇆ work** shows beside the code the work as data as it is now. The views of the Code tab are now **Work**,
  **Live** and **EDN** (were Calls, Live, Data). `(code-only true)`, `(live-mirror true)`.
- **The Code tab writes the work as data** (discussion #407, plan step 5): **[:=> data]** writes the boxes and lines
  as chains of box vectors — `(=> {:b1 [:osc- 220]} {:b2 [:gain- 0.2]} [:_ :_] {:b3 [:dac- 1 2]})`, each box by its id
  the first time, `[:to o box i]` for other ports, the boxes alone after — and `(places {…})`; applied, the same work.
  A box's text a vector would not write again exactly stays a string. Applying code builds each chain or voices value
  it gives (plain: no records of what live code made); `(code-style! :data)`.
- **Faust as data: names, feedback, voices** (discussions #407, #115): in `[:faust- …]`, `{:lfo [:os.osc 5]}` defines
  `lfo` once and `:lfo` is it after; `[:rec a b]` is `a ~ b`; a first map `{:nvoices 8 :effect …}` makes it polyphonic,
  with `:freq`, `:gain` and `:gate` each voice's own and `:effect` applied to their sum — played by a `player`.
- **Patterns as data** (discussion #407): a box that keeps a source takes it as its last argument — a map for a `pbind`
  (`[:pbind 7 {:degree [0 2 4] :dur #pat/euclid [3 8]}]`), a string for a code box —, written only if it changed; the
  `#pat/…` generators are read in live code as tagged literals, printed as written; a `player` takes a nested pattern
  on its right inlet and, as a `keyboard`, leaves its Hz and voice ids together to the next box of a chain.
- **Faust as data** (discussions #407, #115): `[:faust- …]` is a `faust~` box whose `process` the same grammar writes —
  `[:faust- [:os.osc (=> [:os.osc 5] [:* 10] [:+ 440])] [:* 0.1]]` is `process = os.osc((os.osc(5) : *(10) : +(440))) :
  *(0.1);` —: a box is a function with its first arguments given, a chain `:` (`<:` before a vector, `:>` after it), a
  vector `,`, `:_` and `:!` Faust's wires, a string Faust code as it is. Evaluated again, the code is written only if it
  changed. `(faust-code …)` gives it.
- **Arguments that are boxes** (discussion #407): in a patch as data an argument can be a box, a chain or a named box,
  made and wired to the inlet that argument sets — `[:osc- (=> [:metro 250] [:counter 1 72 60] [:mtof])]` —, the one
  after the left as in Pd and Max unless the class says another (`osc~`, `phasor~`, `sig~`: the left one).
- **A patch as data is a value** (discussion #407): `=>` is a pure function that writes `[:=> …]` and changes nothing;
  the Live view (and ⇧+Enter in the Code tab) plays each form whose value is a chain or voices, and `(play value …)`
  plays it anywhere, starting the engine if it is not running. So chains nest — `(=> [:mtof] (=> [:ftom] [:mtof 3]))` —
  and are kept, made by functions and joined as any data; voices are just a map, `{:frame {…} :lead (=> …)}`, and
  `(play {})` stops them all.
- **Live code as data** (discussion #407): a patch written as plain EDN, which Clojure's reader and any editor read,
  played with one function, `=>`: `(=> {:osc [:osc- 220]} [:gain- 0.2] [:_ :_] [:dac- 1 2])`. A box is a vector of its
  class and arguments, as hiccup writes a tag, a class with `~` written with `-` (`[:osc- 220]` is `osc~ 220`); `=>` in
  series, a vector that is not a box in parallel, `:_` a wire (Faust's `:`, `,`, `<:`); a map names a box; `#_` leaves a
  box out. **Voices**: `(=> {:frame {:out [:dac- 1 2]} :lead [:=> … :out]})`, each chain known by its key as `d1` in
  Tidal, a voice taken out of the map stopped, `:frame` the ins and outs every voice uses (or a line's `inlet~` and
  `outlet~`). A chain owns the boxes and wires it made: evaluated again, only what changed changes. The forms written
  as lists (`(osc~ 220)`, #451) are gone: one grammar, data. `->` and `doto` are Clojure's own again.
- **One clock for every box that keeps time: `transport`** (discussion #450, piece 3; `@kairotic/net` 0.2.0,
  `@kairotic/patterns` 0.3.2). Where `pulse` counts the room's beat, `transport` says where it is — `[:sync t0 bpm]`,
  the audio-clock time of beat 0 and the tempo — and a `player` that gets it plays on that grid: it joins on the next
  beat (or multiple of its quant) from the beginning of its pattern, follows every change of tempo without a jump
  (the next tick moves), and joins again after a jump; stopped by hand it waits for `start`, `[:sync]` lets it go. So
  a pattern, a canon from `comes` (piece 2) and the players of every page in a room play on one beat. A beat on
  `transport`'s right makes it follow a performer instead: `follow`'s written beat or `phase`'s `{:phase :n :pulse}`
  (its cycle unwrapped), the tempo fitted to the last `smooth` (4) beats heard; `:room` goes back to the room.
- **The bridges' dissonances as rare as Bach's, his melodic minor's raised ⑥ as seldom** (`@kairotic/rules` 0.22.0,
  `bach-4` 1.6.0; `@kairotic/cac` 0.16.10; Study 71). Heard by @bonuoq: dissonances that did not seem justified. The
  inner voices dissonated against the bass twice as often as Bach's, with seven times his semitone clashes (a ♭9, a
  major 7th) — mostly notes held into a dissonance and neighbours. Two of the species' rewards (`passing`,
  `suspension-life`: "the life of second and fourth species") are off in `bach-4`, and a voice weighs what it sounds
  against the bass by Bach's own frequencies (`bach-vertical`, 1.5: −log of how often his alto and tenor sound each
  interval, `BACH_INNER_VERTICAL`), its moves weighed more (`bach-motion` 4) so it does not leap to keep consonant,
  the voice exchange more (4). In minor, the raised ⑥ in an inner voice costs (`raised-sixth`, 2), more where it does
  not go on up. In the deck: chords with a dissonance 18.1% (Bach 21.8%, before 37.7%), semitone clashes 1.7 per 100
  chords (Bach 1.7, before 9.8). Study 71's `fill` reads a bridge's `keys` (a key a unit) where it has them, so its
  inner voices may take a tonicization's leading tone, as Bach's do. Bach's phrases judged as before (504).
- **Study 74 · aoidos** (discussion #192): a poem sung syllable by syllable. `prosody.mjs` reads polytonic Greek —
  syllables, quantity (by nature, by position, doubtful; the laws of the accent; epic correption), accents — and scans
  a line (hexameter, pentameter, iambic, free; synizesis), the scansion its time (a short a beat, a long two, held).
  `aoidos.mjs`: the melody as one voice of `@kairotic/rules` (`solve()`), the accent as costs (rise to the acute, the
  accent the word's highest, the circumflex falling, a fall after the accent; `strict` makes the peak and the
  circumflex hard), an examiner that tries a melody as the dux of `cac imitation`, and `canonic()`: the dux written
  with its comes on `canon-2`, the singer choosing among the comes's futuribles (Odyssey 1.1 in strict canon at the
  octave below a foot later: 4,285 canons).
- **The rules as the judge of a pattern** (discussion #450, piece 2; `@kairotic/cac` 0.16.10). A pattern on `comes`'s left
  inlet (a `pbind`, a `pattern` box) gives a pattern on a new outlet 5, for a `player`: each note with a pitch is the
  dux's note asked for, kept or corrected to the nearest one that keeps the rules and leaves a future (the same `play`
  as a note played into the box), sounding with the comes's beside it — a chord `[dux comes]` in `:freq`, and what was
  done in `:counter {:dux :comes :asked :corrected :reason}`. Rests and events without a pitch pass as they are; a
  finished canon begins another; the chance (temperature, seed) the box's, so every tab makes the same stream. With
  `imitation` below 1 the comes is free counterpoint over the pattern's line. `api/make-pattern` for components.

- **Quantize → describe → annotate** (step 2 of the motive layer; #108). With `:describe true`, the quantizer writes on
  what it wrote its motives: `kairotic.motif/motives` finds spans of 3 to 5 notes that come back repeated, transposed,
  in sequence or inverted (with their rhythm, augmented or diminished), in the same voice or another (an imitation),
  the one covering most notes first; `annotate` writes `:motif` (the label) and `:motif.rel` (how a return is related
  to the statement) on their first notes, two new keys of the analysis layer (#382). The score draws them above the
  notes. `api/motif-annotate` for components. Docs: `docs/mt.md`.
- **The chorale test's outer voices move as Bach's; every bridge fillable** (#353). Study 63's `outer.mjs` costs each
  voice's move by how often Bach's soprano and bass make it (`BACH_OUTER_MOTION`: −log of the frequency of a move of
  0…13 semitones in the corpus, times the temperature, so the draw moves as often as he does), in place of the fixed
  step/leap/repeat costs. Over the corpus (`all`): the soprano keeps its note 18% of the time (was 2%; Bach 22%), the
  bass leaps a 3rd or more 48% (was 24%; Bach 53%), oblique motion 18% (was 3%; Bach 25%); similar motion no dearer
  than contrary, the tessitura looser. `bridgesFor`'s `accept` draws a bridge again until it says yes, and
  `tools/bridges.mjs` asks whether bach-4 can fill the inner voices (fromOuter's count above 0) — `fillable` on every
  bridge (20,155 of 22,690, 89%; was 55–58%), false where ten
  draws could not; the tool runs in shards (`tools/merge.mjs`). `bridges.json` drawn again.
- **Live code as forms** (discussion #407): a box is the form it reads as — `(osc~ 220)` is the box `osc~ 220`, `(map
  inc)` the box `map inc` —, so live code needs no `box`, quotes or ids: `(-> :osc (gain~ 0.2) [_ _] (dac~ 1 2))`. The
  grammar of Faust's `:`, `,` and `<:`: `->` in series, a vector in parallel (a split after one wire, wire by wire
  after as many), `_` a wire that goes on, a box after several wires taking them on its inlets 0, 1…; `(def osc (osc~
  220))` a box by a name; `~expr` a value computed now. A chain owns the boxes it made, as it owns its wires: evaluated
  again, each form takes the box it made with the same class, so a number changed is one text, a box put in the only
  new one, a box taken out deleted. At the top level a command or Clojure function is code; inside a chain every list
  is a box. The Live view's example is written so; the whole tab can be too (`run-form`, `forms-code?`).
- **Study 73 · polyphony** (discussions #137, #308): the first ONNX model run in the page — Spotify's Basic Pitch
  (Apache-2.0, code and weights), from jsDelivr, checked by its SHA-256 and kept in Cache Storage, through ONNX Runtime
  Web 1.20.1 in a worker (`onnx.mjs`: a session from a URL, a run with arrays, the API #137 proposes). Its windows and
  its way of reading notes ported to plain JS (`basicpitch.mjs`, under Basic Pitch's own licence); the notes read again
  as the thresholds move, without running the model again. On a cadence rendered in the page the notes are scored
  against what was written, and each chord heard against itself with a note an octave off: the 88 keys tell them
  apart, a chroma cannot — what the followers of #308 would gain. Not in the app yet (after 0.3.0-alpha).
- **`kairotic.motif`: one motive module for the whole system** (discussion: one motive layer; issues #108, #309). Study
  60's motives move into the core: notes from a melody or from notes as played, Conklin's viewpoints, the exact
  relations (repetition, transposition, sequence, inversion, retrograde, with the rhythm kept, augmented, diminished or
  another), a kinship by weighted edit distance, `find-in`, `discover`, the memory of the work and the sweet spot. For
  played time, rhythms are compared by their onsets within a tolerance. `returns` groups a rhythm played several
  times: the quantizer's repetition (#108) is now that case of it. In the API as `api/motif-notes`, `api/motif-relate`,
  `api/motif-find` and `api/motif-discover`. Tests: Study 60's, ported (`tests/cljs/motif.cljs`).
- **The blind test's bridges between two of Bach's chords, their inner voices moving as his** (`@kairotic/rules`
  0.21.0, `bach-4` 1.5.0; `@kairotic/cac` 0.16.9; Study 71). A bridge now begins and ends on Bach's chords whole: the
  alto and the tenor given there (`fromOuter`'s `inner`, `fourOverBass`'s `given.alto` / `given.tenor`, where a unit has
  a note) — before, only 31 of 200 began on his chord. `bach-4`'s voices weigh each move by how often Bach's alto and
  tenor make it (`bach-motion`, weight 2: −log of its frequency in the chorales, `BACH_INNER_MOTION`), so the voice that
  takes each chord tone is the one whose line it suits: in the deck the inner voices keep a note, step, leap a 3rd, a
  4th or wider 30.9 / 40.9 / 13.9 / 9.3 / 4.9% of the time, Bach's 30.0 / 40.5 / 18.2 / 7.6 / 3.7% (before: 20 / 41 /
  14 / 12 / 13). And a **voice exchange** costs less (`voice-exchange`, weight 2, `bach-4` 1.5.0): an inner voice and
  another trading their notes in contrary motion, over one unit (a 3rd or 6th each way) or two (a passing note
  between) — the chord kept and each line moving where one voice alone would leap, a shortcut of four-part writing;
  the bridges do it about as often as Bach (with an inner voice, 9 chords in 100). A kept note is struck again, as Bach mostly does, unless it is held into a dissonance. The deck drawn
  again: `bach-4` fills 55–58% of the bridges tried. Bach's phrases judged as before (504).
- **A tree as the events of a pattern** (discussion #450, piece 1; `@kairotic/patterns` 0.3.1). `:tree` in a pbind is a
  musical tree whose notes are its events (`:midinote :sustain :dur :voice :amp`, in time order, `:dur` the time to the
  next onset — 0 for notes that start together —, a silence first when it does not begin at 0), every other key going
  on over them note by note: `{:tree … :dur #pat/euclid [3 8]}` its pitches on a tresillo, `{:tree {:of … :voices
  [0]}}` some of its voices. A tree on a pbind's inlet (a tree box, `cac partimento`, `comes`, a transcription)
  becomes its `:tree`; `(ptree t)` in a `pattern` box. The way back of `render` (#93): what cac writes can now be
  played by a `player` and varied with the generators.

- **A rhythm that comes back is written the same way** (issue #108, point 2). The quantizer finds the spans whose onsets
  fall at the same places, prefers for all of them the division of their mean (`:rep` 1 for another; `:repeat` the
  tolerance, 0.08 of the span; `:repeat false` for none), and so writes a repeated rhythm alike each time. On the
  benchmark, onsets gain up to 2 points and durations up to 7 (Essen rough 57.9 → 64.7 %); Weimar 66.6 → 67.2 %.
- **Study 72 · reveal** (discussion #407): a live-coding set is only code while it is played; at the end it reveals
  its patch, drawn by its flow (`layout.mjs`: a layered drawing after Sugiyama — rows after what feeds them, the order
  uncrossing the wires, each box under what feeds it; the app's example work in seven rows with no crossing), and its
  history on a time axis, every change a tick and every segment a row. The set can be played again from any point, at
  ×1–×64, as it was, with its silences shortened or a step each change, and from another branch. A short set is built
  in; a `.kairotic` exported from the app opens too.
- **Study 71 · blind: the chorale test** (discussions #353, #399). A phrase of Bach's and a bridge — Study 63's outer
  voices from its first chord to its last, the alto and the tenor by `fromOuter` (`bach-4`) — heard one after the
  other: which is Bach? Five variants of the bridges (`all`, `no-functions`, `no-tension`, `no-economy`, `arch`); a
  deck of 200 trials drawn once (`studies/_shared/chorales/deck.json`, `tools/deck.mjs`), the same for every listener;
  the scores by variant with their 95% interval and an exact binomial p against chance; answers kept in the browser,
  exported and pooled. `bach-4` fills 63–82% of the bridges tried (`arch` the most); the rest it cannot, most often for
  a leap wider than the octave or a weak-unit dissonance not passing by step.
- **A voice no longer meets the bass a semitone under it** (`@kairotic/rules` 0.20.1, `bach-4` 1.3.1;
  `@kairotic/cac` 0.16.8). `from-bass`'s `unison: "any"` took the bass's letter lowered (D over D♯) for a unison; it is
  below the bass. Bach's phrases are kept as before (504).

- **The tonal functions in Bach's local keys, as a cost; and a plagal ending** (`@kairotic/rules` 0.20.0, `bach-4`
  1.3.0; `@kairotic/cac` 0.16.7; discussion #353). `functions` reads each unit in its own key (`local`: the bass
  note's — the corpus's `keys`), two units in different keys kept where either key reads them well, and lets a passing
  chord pass (`passing`: an inverted chord over a bass going on by step, V – IV6 over ⑤–⑥). Read so, Bach breaks the
  grammar in 78 of his 2,272 phrases (136 in the chorale's key): in `bach-4` it is a cost (`SOFT_BETWEEN`'s
  `functions`, weight 2), no longer a refusal, and `bach-4` keeps **504** of his phrases (494). A style's soft rules
  between the voices take their weight by their id (`weights`). `chorale-4` as it was. Study 56's figuring (and its
  copies) knows a **plagal ending**: `ending: "plagal"`, the bass ④–①, IV a 5/3, the melody 5–8 (the tonic held),
  3–5 (⑥ to ⑤) or 8–3 (④ to ③).

- **The chorale test's tension: Bach's profile, the arch a variant** (#399, #353). Study 63's `outer.mjs` draws the
  implied harmony's tension toward the corpus's profile (`PROFILE`, `profileOf`: Bach's mean tension by tenth of a phrase,
  read in the cadence's key — 5.9 6.7 6.6 6.9 6.5 6.7 6.9 6.6 6.0 0.6, a plateau released at the cadence), the same
  for every phrase, so none of a phrase's own curve leaks into its bridge; the generic arch (rising two thirds of the
  way, released into B) is kept as a variant, `arch` (`target: "arch"`), for the blind test to compare.
  `studies/_shared/chorales/bridges.json` drawn again: five variants per phrase.
- **A chain owns the lines it wrote** (#432, discussion #407). A chain (`->`, `doto`) evaluated from the Code tab
  (a form, or a block of calls that make the patch) takes away, when evaluated again, the lines it wrote before and no
  longer writes, in the same event: put a box into `(-> :osc (to :amp …) (to :out …))` and the old line goes. A chain is
  known by the box it starts from; lines made otherwise stay; what each chain wrote is kept in this browser for each
  work (`build-forms`, `owned-lines`).
- **The Code tab writes the work in chains by default** (#433, discussion #407): lines that follow each other as
  `(-> :b1 (to :b2) (to :b3))` and `(doto …)`, a `connect` for a line alone; **-> chains** off writes a `connect` for
  each line. Links, the clipboard, Claude and the agents keep reading and writing the work flat. The tutorial *From
  patch to code* and the guide say so.
- **Bach's 7ths, and his notes spelt in their keys** (`@kairotic/rules` 0.19.0, `bach-4` 1.2.0; `@kairotic/cac` 0.16.6).
  `bach-4` keeps 494 of Bach's 2,272 phrases as he wrote them (1.1.0: 426). `dissonance`'s `bachSevenths`: a 7th held
  while the bass moves under it into a consonance (ii7 → I6, vi7 over the bass rising a step), up by step where the bass
  takes the note it would have gone down to (V7 → I6, V4/3 → I6), free where the bass takes the 7th itself. And a
  note given with a key — a bass note's `key`, `fromNotes`'s `code(m, t)`, the soprano given — is spelt in it
  (`degreeIn` in `tonal.mjs`): F in A minor where the chorale is in G, not E♯, which read a 6th as a 7th.
  The corpus keeps **Bach's own spelling**: `names` beside `satb` (`"F#4"`, `"Bb3"`, as Sapp's edition writes them),
  and a name in each note of `lines`; the engine reads a note as it is spelt — a bass or soprano note's `name`,
  `fromNotes`'s `code("F#4")` — (486 phrases kept spelling the MIDI numbers in their keys, 494 as Bach spelt them).
  `chorale-4` and the book's studies as they were.
- **The chorales' phrases in their keys** (#301, #399). Every phrase of `studies/_shared/chorales/phrases.json` has
  `keys`: the key each quarter is in, read from the four voices (`localKeys` in `tools/kern.mjs`: among the chorale's
  key and its neighbours, the path whose scales hold most of the notes, a change of key costing as one note out; in
  minor the natural ⑦ is the relative major's). 0.45 changes a phrase; nearly half the phrases (1,058) end in another key than the
  chorale's. Judged in them, Bach's inner voices are kept by `bach-4` in 426 of 2,272 phrases (in the chorale's key:
  234) — `tests/chorales.mjs` gives the bass's notes their keys, as `fromOuter` takes them.
- **The chorale test's outer voices, for the whole corpus; the functions read in local keys** (`@kairotic/rules`
  0.18.0: `localFunctions`, `relatedKeys`, `grammarErrors`' `passing`; Study 63 · bridges; #399 / #353).
  - **Against Bach:** his 2,272 phrases read in the home key alone break the grammar in 491 phrases (an applied
    dominant read in the wrong key, a passing V – IV6); read in local keys — each chord in one of the keys related to
    the chorale's or in the cadence's, a change of key costing — with passing chords (an inverted chord over a bass
    by step), in 161 (7 %). `localFunctions` gives each chord its key, its function and the errors left.
  - **Study 63's outer voices:** a succession is grammatical where it is so in one of those keys; the tension read
    in the cadence's key. Bach's own outer voices break the local grammar 0.09 times a phrase, the bridges with all
    their layers 0.07 (150 phrases).
  - **`studies/_shared/chorales/bridges.json`:** for every phrase, two draws of each variant (all layers, each
    off), as `fromOuter` reads them (CC BY-NC-SA, as `phrases.json`).
- **`bach-4` learns from Bach** (`@kairotic/rules` 0.17.0, `bach-4` 1.1.0; `@kairotic/cac` 0.16.5). Judged on the
  corpus, Bach's own inner voices: 234 of his 2,272 phrases kept as he wrote them (1.0.0: 112). The voices' ranges as
  his, the same in every key (a style's `ranges`, in MIDI: soprano A3–A5, alto E3–D5, tenor C3–A4); a passing tone
  against a bass that moves too (`dissonance`'s `overStruck`), a neighbour note (`neighbour`), a note held into a
  dissonance as the bass moves under it on a weak unit, down by step after (`weakHeld`); direct 5ths and octaves free
  in the inner voices (`parallels` `direct: "outer"`). `chorale-4`, the book's, is as it was.
- **The `paths` box: an open form in the app** (`@kairotic/analysis` 0.9.0; discussion #212, Study 70). A work of
  fragments and rules of succession, `[:open {:start :any :end {:repeat 3}} [:frag {:id :A :next … :not … :near n
  :then {:tempo :dyn :touch}} …notes…] …]`, from a tree box; the performer chooses the path. Chosen by hand
  (`[:choose :A]`, `:next`), played by the box itself (`:play`: a fragment at random, the next when it ends), or
  followed (`:start`, with `pitch~` and `onset~` or MIDI notes): every fragment that can come next a hypothesis, its
  opening aligned with what is heard, the one it is sure of taken — the follower decides the form. Out: the fragment
  chosen, it as a tree to play with the indications the one before left (into `mt play`), what can come next, and at
  `:stop` the performance read again whole and kept. The kernel, `kairotic.paths` (on `kairotic.mt`), through the API
  (`paths-…`).
- **The work's code in chains** (discussions #407, #380, #399). The Code tab can write the lines of the work as
  chains (**-> chains**, remembered in this browser): lines that follow each other in the work's order as
  `(-> :b1 (to :b2) (to 1 :b3 0))`, lines in a row from one box as `(doto :b1 (to :b2) (to :b3))`, a line alone as a
  `connect`, and names in place of ids. Applied, it gives back the same lines in the same order (the order messages
  fan out in), so it changes nothing: a second writing of the same patch, its structure easier to read
  (`lines->chains`, `(patch->code p :chains)`, `(chains! true)`).
- **Live coding: chains that can be evaluated again** (discussion #407). `to` takes a name for the box it makes,
  `(-> (box :osc "osc~ 220") (to :amp "gain~ 0.2") (to :out "dac~ 1 2"))`: the first time the boxes are made below
  each other; evaluated again only what changed changes (nothing, or one text), a named box moved by hand stays where
  it is, and a line already there is not made twice. `(to a o :amp "text" i)` for other ports. The Live view's example
  uses it.
- **Bach's chorales, phrase by phrase** (#301, #399). `studies/_shared/chorales/phrases.json`: 2,272 phrases from the
  370 chorales, cut at the fermatas, in the engine's format (`satb` a quarter at a time, `held`, `strong`, the ends
  `A` and `B`, the key and the cadence, each voice's `lines` with its eighths) — what Study 63's `bridges.mjs` and
  `fromOuter` read. Cut from Craig Sapp's Humdrum edition by `tools/kern.mjs`; the data is **CC BY-NC-SA 4.0**, after
  Sapp's edition, not MPL-2.0 (the folder's `LICENSE.md`). `tests/chorales.mjs`: the corpus whole, BWV 269's first
  phrase, and Bach's own inner voices judged by `bach-4` — it keeps 112 of the 2,272 as he wrote them; the others
  break first on the ranges, a dissonance over a held bass, direct 5ths and octaves, the 7th's resolution: what the
  rules are to learn from him.
- **Bach's chorales: `bach-4`, neighbouring voices meeting on one note** (`@kairotic/rules` 0.16.0; `@kairotic/cac`
  0.16.4). A style for the chorales (the corpus, the bridges filled from A to B): `chorale-4`, and two neighbouring
  voices may meet on the unison — the tenor and the bass, the alto and the tenor, the soprano and the alto —, a
  doubling: what binds a doubled note binds it (the parallels, the doublings; an augmented unison stays a false
  relation). The rule `order` takes `unison`, `from-bass` its `unison: "any"`. Bach's own alto and tenor in BWV 269's
  first phrase (the tenor on the bass's G) are by `bach-4`'s rules, not by `chorale-4`'s. `fromOuter` writes in
  `bach-4` by default. `chorale-4` (the book's, Studies 62, 65 and 69) is as it was.
- **Tonal functions in four parts, and the inner voices between a soprano and a bass given** (`@kairotic/rules`
  0.15.0, `chorale-4` 1.4.0; `@kairotic/cac` 0.16.3; discussions #353, #399, #321). The rule `functions` reads the
  chord on each strong unit as `functions.mjs` does — T, S, D or an applied dominant — and keeps the grammar into it,
  from the unit before or from the strong one before: never D → S, an applied dominant into its target (on a weak unit
  too). The weak units between are the prolongation's (the RO's 6/3 on ⑥ going up, a passing chord), as GTTM's
  prolongational reduction reads them; an augmented 6th prepares the dominant (S); a chain of 6/3s and 7–6s over a
  bass by step (the Lamento) is a line; a figured 7th chord is read whole (a diminished 7th without its 5th is still
  one). Every prototype of Studies 62, 65 and 69 keeps the grammar: the same counts with the rule. `fromOuter` (and
  `fromNotes`'s `soprano`): a soprano given with the bass, the alto and the tenor written between, the chords free —
  the step for the chorales (A to B: a bridge's outer voices, filled in four parts). Bach's *Aus meines Herzens
  Grunde* (BWV 269), its first phrase's soprano and bass: 14,267,964 inner voices (15,105,996 without the functions),
  the grammar kept in every one drawn.
- **Voice leading in the new harmonies and the morphs; MEI from Studies 63 and 67.**
  - **Study 67:** a new harmony is now an exact bridge over chords, span by span between the chords kept (the
    chords reached by every voice's step, a beam of the cheapest, the backward weights exact over it): triads or
    sevenths (a 7th going down by step), the five voices in order — none lost on another's pitch —, no upper voice
    leaping more than a 4th nor the bass more than a 5th, into the chord kept next too, no parallel 5ths or octaves
    between any two voices, the same chord again a little dearer. Where no new way keeps them Bach's chords stay
    (`rows.kept`). From the frame: about 16 chords new, the tension curve's correlation with Bach's 0.92 (0.61 without
    the shape). Before, the voices met (unisons), and leapt into the chords kept.
  - **Study 63:** `leapCost` — a leap beyond a 3rd costs `smooth · (semitones − 4) / 3`, a unit's cost (the bridge
    exact); "Smooth" (2) on the page for the variation and the morph: a morph's mean interval 2.67 → 2.19 semitones.
  - **MEI:** Study 67 exports the new prelude (a staff for each of the figure's voices, in 16ths), its chords and any
    level (a staff a voice); Study 63 the variation and the morph (`meiOfPhrase`).
- **C7 is V of ④, not the tonic** (`functions.mjs`, `@kairotic/rules` 0.14.0). A dominant 7th on the tonic now
  reads as an applied dominant whose target is ④ (a major 7th on the tonic is still the tonic): it must go to F. In
  Study 67 BWV 846's frame keeps the coda's plagal close, C – … – C/G – C7 – F/C – C, where it ended C7 → C.
- **Live coding, names** (discussion #407). `(box :osc "osc~ 220")` makes the box live code calls `:osc`; evaluated
  again it is the same box, its text (and place, if given) changed as one event if they changed, so a block can be
  evaluated again and again. The box keeps its `:bN` id for the system: the name is one more thing it keeps (`:name`,
  a `[:name id :osc]` event, one box per name), shown beside its id, written as `(name-box :b7 :osc)`, and every
  command takes it in place of the id (`rid`: events name boxes by their ids in the history).
- **Study 70 · open form: the performer chooses the path, the follower decides the form** (discussion #212). A work of
  fragments and rules of succession (`next`, `not`, `near` a rhythm at most n swaps away; `then` how the next is
  played; ending when a fragment comes a third time), in *Klavierstück XI*'s manner: "Eleven cells", ten rhythm cells
  over a twelve-tone row, 8.4 million performances of at most eight fragments. Followed live, each fragment that may
  come a hypothesis aligned with what is heard (after 2 notes, the median); read again whole once the performance is
  over (under 1 % of fragments off with slips). The performances kept as a tree of branches; the work as EDN,
  `[:open … [:frag …] …]`.
- **Live coding in the Code tab, step 2: a short syntax and a page of your own** (discussion #407). **`to`** makes a
  box below another, fed by it, as one event, and returns its id: `(-> (box "osc~ 220") (to "gain~ 0.2") (to "dac~ 1 2"))`
  (`(to a o "text" i)` for other ports, `(to :b3 :b9)` to connect only); a chain (`->`, `doto`) of calls that make the
  patch evaluated from the tab is one event (`as-one-event!`). **Live**, a third view of the Code tab beside Calls and
  Data: your own code, never written over by the work, kept in this browser for each work; ⇧+Enter evaluates the form
  at the cursor, Ctrl/⌘+Enter the block (the lines between empty ones), and what was evaluated flashes.
- **Study 63 · bridges: the outer voices of a chorale phrase, from A to B** (`outer.mjs`; the chorale test, #399 /
  #353). A bridge whose states are pairs (soprano, bass), exact for every cost one unit back: the rules (consonant,
  no parallel or direct 5ths and octaves, no augmented or diminished melodic interval, an altered note going on the
  way it was bent, the ends pinned, the cadence's bass ⑤–① or ⑦–① and its soprano by step), the line (steps cheap,
  a new chord each unit, each voice near its register), and three layers, each on or off: **functions** (the implied
  harmony's grammar, `functions.mjs`), **tension** (`tension.mjs`, an arch rising to two thirds of the phrase and
  released into B) and **economy** (`bits.mjs`, the voices' motion as words). On two invented test phrases (20 draws):
  without functions the grammar breaks 0.70 / 0.95 times a phrase, with them never; the arch correlates 0.27 / 0.31
  without tension, 0.64 / 0.55 with it; fewer different motions with economy. `bridgesFor` gives the engine's format
  for every variant (all layers, each off); `tools/bridges.mjs` writes them for the corpus once it is in
  `studies/_shared/chorales/`.
- **One clock for a room** (discussion #382, idea 8, phase 1). In a shared room with a relay, the time things are made
  at — each transaction's `:t`, each segment's (where the newest point of the history comes from), each change of a
  jam in Perform and its live messages — is the room's shared time: the relay's clock as each page reads it on
  `/signal` (`talk.cljs`), so every page sees the same front and the same order in a jam whatever its own clock says.
  Elsewhere, and before the relay first answers, it is the machine's clock as before. `(work-now)`, `(work-clock)`.
  Phase 2, a transactor on `/signal`, is proposed in #382 for after 0.3.0.

- **Tension: `tension.mjs`** (`@kairotic/rules` 0.14.0; discussions #399, #321). Lerdahl's *Tonal Pitch Space*: a
  chord's basic space in a region, the chord distance δ = i + j + k (I → V 5, I → ii 8, as his tables), an applied
  dominant's region its target's key, surface tension (an inversion, a 7th, a foreign note), and sequential, global
  and hierarchical tension. In Study 67:
  - **BWV 846's tension**, hierarchically from its reduction (each chord's δ from the chord it prolongs, the frame's
    from the tonic): 0 where it begins and ends, tighter in the tonicization of G and over the dominant pedal, drawn
    on the page under the chords.
  - **A new harmony keeps Bach's tension shape** (`rewrite`'s `shape`, 3 on the page: each new chord as far from the
    tonic as his at that bar): its tension curve correlates 0.74 with his from the frame, 0.50 without.
  - `reduceNotes` takes an `extra` cost (the tension a step takes away, `tensionCost`); on BWV 846 it changes no
    level — the functions and the ornaments already decide them.
- **The soprano does not double the bass's line at the octave** (`@kairotic/rules` 0.14.0, `chorale-4` 1.3.0;
  `@kairotic/cac` 0.16.2). In Fifth Down Fourth Up the engine still wrote the soprano F–E–D held over each weak unit
  above F–B–E–A–D: an octave with the bass on every strong unit, both moving down — a sequence's parallels, a chord of
  its own between and the bass leaping, which the rules allowed (the book writes them in ex. 7.12b; Bach's chorales,
  in 1 of their 24 circle-of-fifths stretches). The rule `outer-octaves`: no octave between the soprano and the bass
  on two strong units in a row, the soprano held between them and moving the bass's way. The sequence's other
  parallels (between inner voices, 5ths between the outer ones) stay allowed. Study 65's counts: Fifth Down Fourth Up
  5,621, with 5/3s 139,158, in minor 3,753, Third Down Second Up 992 and in minor 19,238; Study 69's Chain of
  Dominants in minor 530. The parity with Study 62's kernel is kept (none of its phrases has such octaves).
- **Datalog: DataScript comes with the REPL or the Code tab**, opened (a focus or a click there), so the first query
  finds it. The tests workflow, run by hand, takes *bench* (`KAIROTIC_BENCH=1`: the index with 2000 and 5000
  events); the numbers are in the guide (2000 events: 360–700 ms the first query, 20–30 ms again; 5000: about 1 s).

- **The tonal functions in two voices: Studies 61 and 63** (`@kairotic/rules` 0.13.0: `impliedChord`; discussion
  #399). Two voices imply their chord (a 3rd or a 5th over the bass its root, a 6th the bass its 3rd, a 4th the
  cadential 6/4), so the grammar of `functions.mjs` reads a partimento's phrase too:
  - **Study 61 · reduction:** `reduce(…, {functional: true})` (on in the page) — no level may break the grammar where
    the surface did not (`functionalJudge`, any notes: `reduceNotes`' `functional`), never given up even where
    nothing else is left. A chain of 6/3s over a bass moving by step (a fauxbourdon, a 7–6 chain resolved) is a line,
    not a succession of functions: the 7–6 chain reads as before; the rising sequence keeps its direction (without
    them the economy reached D → S).
  - **Study 63 · bridges:** `functionalCost` — each unit's implied chord, a succession the grammar refuses costing
    `functional` more (6 on the page, for the variation and the morph): a unit's cost, so the bridge stays exact. A
    morph broke the grammar 0.95 times a line with the economy alone, 0.05 with the functions.
  - Study 64 (florid) keeps the copies but not the rule: its counterpoint is modal, Fux's, where these functions do
    not hold.
- **Tonal functions the economy may not take away: `functions.mjs`** (`@kairotic/rules` 0.13.0; discussions #399,
  #321). What a chord does in a key (T, S, D, an applied dominant and its target; the cadential 6/4 a dominant, a
  diminished 7th the dominant's where it holds the leading tone) and the grammar of a tonal phrase: never D → S,
  every applied dominant resolved, the end on the tonic. Study 67 reads it as its reduction's judge, strictly
  (`reduceNotes`' new `strict`: where no legal step is left, the frame): BWV 846's frame becomes C – Am/C – D7 – C♯°7 –
  Dm/F – G7 – C – Fmaj7 – F♯°7 – G7 – C/G – C7 – C, every level a tonal phrase, where the economy alone reached
  G7 → F/C (a retrogression) and left D7 without its G. The rewrite keeps the grammar too, span by span between the
  chords kept. The page marks each chord's function, and with the functions off shows in red the levels that break
  them.
- **Study 69 · chromatic: IJzerman's chapter 8** (`@kairotic/rules` 0.13.0, `@kairotic/cac` 0.16.1). Twelve phrases on
  the engine — the **Fonte** (ii then I a step down; inverted; with diminished 7ths), the **chromatic Monte** (ii, IV,
  V, vi tonicized; in minor III, iv, V), **tonicizations in Descending Thirds**, the **Lamento** in three and four
  parts, the **Morte** (IV tonicized, then the augmented 6th — in major on the molldur ⑥) and the **Chain of
  Dominants** — each a unit in a key of its own where a degree is tonicized, the book's prototypes (ex. 8.8, 8.17,
  8.22, 8.27, 8.33, 8.42) checked among the realizations counted. What the engine finds is what the book says: in four
  parts every Lamento has a voice that leaps a 4th or more (1,298 of 1,298), in three none does; in the chain every
  leading tone goes down a chromatic half step into the next 7th. What the engine learnt:
  - **a 7th by chromatic step**: the dominant's 7th held, or come to by step — a chromatic one too (A to A♭ into the
    molldur's diminished 7th, a leading tone down into the next dominant's 7th);
  - **a 7th held into a weak unit** (the alto's suspensions in Fifth Down Fourth Up, ex. 7.12a: "inevitably on the
    weak beat"), resolving down as every 7th;
  - **in a sequence ⑦ is a degree as the others**: its bass doubled where the 7th chord is incomplete (ex. 7.12a–b);
  - **the 6/4 in two steps**, a 5/4 asked between (the 6 to the 5, the 4 held);
  - **structural parallels between the upper voices** (chorale-4 1.2.0): the same 5th or octave on two strong units in
    a row with only ornaments between, as each voice's with the bass already was. The sequence's — a chord of its own
    between, the bass leaping — stay allowed: Bach writes them (in 21 of the 24 circle-of-fifths stretches of the 371
    chorales, 8 of them between soprano and bass), and so does the book (ex. 7.12a–b);
  - **the memo reads back to where a held note began**: it read three units back, and two states it took for one could
    have different futures (a soprano held three units). Three of Study 62's counts were its memo's — RO down 8,390
    (not 8,450), in minor 142,905 (not 143,615), Bach's 131,519 (not 132,347) —, checked against every realization
    enumerated without a memo.
  Study 65's Fifth Down Fourth Up now has the book's bars (① | ④ ⑦ | ③ ⑥ | ② ⑤ | ①), and its counts what the engine
  now allows: Fifth Down Fourth Up 6,336, with 5/3s 239,000, Third Down Second Up 998, the Tied Bass 27,685,639 and in
  minor 12,635,133.
- **Live coding in the Code tab, step 1: changes instead of a whole patch** (discussion #407). Ctrl/⌘+Enter applies
  the tab by the difference with the patch on screen: one event of the history with the boxes, lines, texts and data
  that changed (a `[:batch …]`), instead of a `:load` of the whole patch, so the history stays granular and mergeable
  and what stays the same stays as it was (a `:load` only if the changes could not rebuild the patch exactly).
  **⇧+Enter** evaluates the selection, or the form at the cursor, alone: calls that make the patch change it by the
  difference (a box written again as it was keeps its data, presentation…), anything else (`(play)`, `(send! …)`,
  a `def`) is a line of the REPL; the tab is written again from the patch if nothing else in it was unapplied.
  `patch-diff` (`kairotic.release`) now also writes pinned lines, layers, marks and projections, so a release keeps
  them too.
- **Querying the history with Datalog** (discussion #382, idea 7). `(q '[:find …])` and `(pull pattern eid)` /
  `(entity eid)`, answered by DataScript itself (`datascript@1.8.1`, its npm build from jsDelivr, loaded with the
  first query; EPL-1.0): `(q query)` where you are, `(q query db)`, `(q query db pos)` at any point of any branch,
  `(q query (with …))` over a try; more arguments are the inputs of its `:in`. The history stays the source of truth:
  DataScript gets an index made from it, one per value of the history, when a query first asks for it, kept while
  that value serves and grown with the new events when the history goes on along the same path (only what is new is
  read); nothing is written back. The index holds the transactions (`:tx/via :tx/box :tx/why :tx/kind :tx/op :tx/seq
  :tx/t :tx/author :tx/pos`), the facts of each (`:fact/tx :fact/e :fact/a :fact/v :fact/added`) and the work at the
  point (`:box/…`, `:line/…`), with the schema made from `(schema :history)`. Through DataScript's JS API keywords
  travel as their text and vectors as EDN, and q writes the query and decodes the results the same way. Claude's
  `work_history` tool takes a Datalog query too. Nothing changes in the interface and nothing loads with the page.

- **Study 66 · compression: the uses heard, and the description as a tree** (discussion #399). The same rules, their
  uses coded the way a listener learns them (`bits.mjs`): which rule comes is a word of a lexicon (the first time an
  escape and its number), a figure's pitches each voice's step from the same voice of its last use, a motif's start
  its step from the last; a lexicon for each context. BWV 846 comes to 864 bits, 16.1 % of its notes (28.7 % at fixed
  prices), BWV 999 22.0 %, the cello preludes about 49 %. **One coder for both sides** (`coder`, `sayRows`): Study 67
  says its levels with it, so its surface and Study 66's heard figure pitches are the same measure; its frame 270
  bits against the surface's 591, with the derivation back (a step never heard said by its parts) 1025. **The harmony
  where no figure is** (`harmonySpans`, `sonorityOf`): a chord a bar, the bars no figure covers read from their notes
  (weighed by how long they sound; an anticipation of the next chord and the lightest passing notes left out), so BWV
  846's cadence over the tonic pedal, C7 – F/C – G7 – C, is in Study 66's harmony and in Study 67's levels (its frame
  now C – Am/C – D7 – Dm/F – G7 – G7 – F/C – C). And **`:use` takes `:voices`** too (each voice's
  step from the same voice of the fragment's use before): `treeOf(c, {voices: true})` writes BWV 846 as 32 uses of one
  figure, `[:use {:ref :F1 :voices [0 -2 2 2 1]}]`… And the description written as a tree (`treeOf`): the rules in `:defs`, each use a
  `[:use {:ref :F1 :pitches [...]}]` — **`:use` takes `:pitches`** in `kairotic.mt` (`repitch`: a fragment's distinct
  pitches, in the order they first come, become these: a figure said again over another chord). The page shows both
  codings and the tree to copy; read back, every tree is the piece again.
- **Study 68 · mixture: a piece said bar by bar the cheaper of two ways** (discussion #399). The surface way (a
  figure and its pitches, Study 66's) or the genetic way (the bar's sonority, its notes as chord tones or ornaments,
  Studies 61 and 67's), in one measure (`bits.mjs`), a word saying which, both ways learning every bar. Lossless; the
  mixture never worse than the better way, better than both in the cello preludes (BWV 1009: 4483 as figures, 5375
  genetically, 4237 mixed). Which way each bar took is the piece's signature: BWV 846 3 % genetic, 999 9 %, the cello's
  1007 27 % and 1009 28 %.
- **Study 67 · prelude: the second level of a prelude's description** (discussions #399, #321). Study 66's figure
  leaves BWV 846's harmony: read as five voices (a voice keeping its pitch holds its note), it is reduced by Study
  61's grammar (`reduceNotes`: any notes, any number of voices, a `keep` for the frame's retention) to its frame, C –
  Am/C – D7 – Dm/F – G7 – G7 (the pedal) – C/G – C7 – C. Each level said in bits (`bits.mjs`): the frame's voices 282
  bits against the surface's 442, but with the derivation back to the surface 532 — the reduction explains the
  harmony more than it compresses it. And the way back: a new harmony drawn from a level's frame (triads, the steps
  already said preferred), Study 66's figure on it, a new prelude, played on the page.
- **One measure of a description: `bits.mjs`** (`@kairotic/rules` 0.13.0 — the release `rules-v0.12.0` was made before it came in; discussions #342, #399). The length of a
  piece, a line or an analysis said as words — a cell of a florid line, a step of a reduction, a bar's figure — each
  costing the bits a listener learning it as it goes needs: a word heard before cheap, its inversion half as good, a
  new one dear (`lexicon`, `lengthOf`; `economyOf`, an engine's discount for a word heard before). Studies 64
  (florid) and 61 (reduction) now use it instead of their own copies of the formula (the same numbers), and:
  - **Study 63 · bridges: the economy of a way.** A bar's figure (its shape from its first note) is a word, and the
    bridge's forward draw prefers a figure the line has already said: a morph from the C major incipit to the 7–6
    chain goes from 61.9 bits in 7.8 different figures to 46.8 in 5.2 (20 draws each), every note legal; economy 0
    draws exactly as before. The page has an Economy field for the variation and the morph (3) and says each line's
    figures in bits.
  - The studies keep a copy of `bits.mjs`, checked equal to the package's (`tests/rules.mjs`).
- **`cac judge` with a canon's style: two voices judged by the canon's rules** (`@kairotic/rules` 0.12.0,
  `@kairotic/cac` 0.16.0; discussion #353). `[:style :canon-2]` (or a style that extends it) and a tree of two voices:
  each voice's line and what is between them (parallels, dissonances and their suspensions, the imitation), unit by
  unit — the reasons on outlet 1, each with its unit and its voice (the dux, the comes or both), and the voices written
  again with `:why` on the notes that break a rule (their analysis layer). The dux is the voice that enters first (the
  lower if together, or `[:dux :upper]`); k and d are read from their entries (or `[:k -4]`, `[:d 2]`); a canon if the
  comes enters later, free counterpoint if they enter together (or `[:imitation 0.6]`). With another style the two
  voices are judged over their bass, as before. `canon.mjs`'s `judgeTwo`: the canons the engine draws are judged by
  the rules, and a first species written badly shows its parallel 5ths and its leaps.
- **Study 66 · compression** (discussion #399): the shortest description of a piece — figures (a pattern of a few
  pitches with its rhythm, over other pitches), motifs (the same intervals elsewhere) and repeats, counted in bits
  (MDL), taken greedily and checked lossless. Bach's preludes from the Mutopia Project's public-domain typesets: BWV 846
  is one figure over 32 chords (28.7 %), and what is left is its harmony; BWV 999 39.9 %; the cello suites' preludes
  BWV 1007 and 1009 a little more than half.
- **Study 61 · reduction: the briefest reading** (discussion #342). The analysis now weighs what its derivation takes
  to say, as Study 64's florid lines do: each step is a word — its operation and, for each note it explains, the
  ornament, the voice and the step from its parent, wherever it stands — and is discounted by `economy · (bits − bits of a new word) / 4`, the bits of
  that word given the words already said (a word said before cheap, its inversion half as good, a new one dear). An
  unsplit now offers every way to explain its notes (`unsplits`), so where a note could be read two ways the
  analysis can prefer the way it has used. **Measured:** the three incipits read exactly as before; a rising sequence
  (`D3 E3 F3 G3 G2 C3` under `B4 A4 C5 B4 D5 C5 E5 D5 D5 B4 C5`, a new phrase in the list) is read with one figure at
  all four links, the step below an incomplete neighbour, where without economy the last link was an anticipation:
  28.0 bits in 4 different steps become 21.5 in 3, every level passing the rules. The page has an Economy field
  (3) and says the derivation's length. The copies in Studies 63 and 64 follow.
- **The history as a value, and its facts** (discussion #382, ideas 2 and 3). `(db)`: the history of the line on
  screen as a value that does not change while the history grows; `as-of`, `with`, `tx-at`, `tx-log` take it as their
  first argument (`db-norm`, `db-patch`, `db-segments` read it). `(datoms)`: the facts of the history as Datomic's
  datoms — `{:e :a :v :added}` with each one's transaction, an entity a box by its path (`[:b5 :b2]` inside a
  sub-patch), a patch for its lines, a layer, a mark or a projection —, read from the work before and after every event
  (`patch-datoms`), so every event has them whatever its form; `(history-of :b3)`. Claude (the Claude tab, agent boxes)
  gets a `work_history` tool: the last transactions, or a box's facts, from the value the history had when the request
  began. `text!` no longer resets the engine's state of a box while trying (`with`, `build`).

- **The schema as data, and one excision** (discussion #382, ideas 5 and 6). `kairotic.mt/attr-schema`: each
  attribute of a tree with its layer (`:performance`, `:analysis`) and, where it matters, the nodes it belongs to on
  (`:on`, as a note's `:id`); `performative-keys`, `analysis-keys` and the layers are read from it (`mt/layer-of`,
  `mt/layer-keys`), and so is what `quantize` carries of an analysis. `event-schema` (the page): each event of the
  history with what it changes (`:work`, `:layout`, `:mark`), read by a take's summary and `tx-at`. `(schema)`,
  `(schema :tree)`, `(schema :events)` in the REPL. `forget-points` is now `excise!`: the one way anything leaves a
  history; the change that replaces the points says `:via :excise`, each event keeps its transaction (they no longer
  shift when points are forgotten), and each segment changed keeps a record (`:excised`, saved, carried by files,
  anonymized with them; `(excisions)`).

- **`phase` keeps time between onsets** (`@kairotic/rhythm` 0.8.0; discussion #204). Without a clock, from the last
  onset judged the box sends itself a beat each pulse it found (`:later`, with ▶): the phase walks on, so a
  `necklace` after it plays in the gaps of what the performer plays. The next onset takes over (a new generation
  forgets the beats planned), early or late, and nothing is said twice; a whole cycle without onsets and it waits.
  On the right a kept beat is `{:phase :n :pulse :kept true}`. The help's example shows it with the metro taken away.
- **An agent's offers tried before they are offered, and kept when a work is opened from a file**
  (`@kairotic/rules` 0.11.1, `@kairotic/cac` 0.15.1). Asked for a 16-bar partimento in A major, an agent offered two
  basses with no realization and a third whose `cac partimento 3 A major` gave nothing; opened on Pages, its offers
  were empty. Now:
  - **The page tries what flows in an offer** before offering it: each tree box's tree is sent, apart, to the box of a
    package's class it goes to (a bass to `cac partimento`), and a box that answers ✗ sends the offer back to Claude
    with why — one of its three tries. Claude is told so, and to try it first with `apply_class`.
  - **`cac partimento` says where a bass dies**: *no realization over this bass — nothing can go on at note 22 (e3,
    5/3): the 7th of the chord goes down by step; …* (`rules.mjs`: `fromNotes().deadEnd()`, going forward through the
    states the rules allow until a unit none reaches, and the reasons that refused its candidates).
  - **A mode after the key is the key's**: `cac partimento 3 A major`, `d dorian` (the second word filled the style's
    place, and the box gave nothing).
  - **A local work opened from a file keeps its agents' offers**: its points get new ids, and now so does every id in
    its events — the point an agent (or a `patch @name`) is pinned to, its offers, the point it built.
- **Study 64 · florid: coherence, read both ways** (discussion #342). A line's derivation — its cells, each a rhythm
  and a shape relative to the frame, so a figure in sequence is the same cell — has a length: the bits a listener
  learning the piece as it goes needs for it (`derivationLength`, `lexicon`: a cell heard before is cheap, its
  inversion half as good, a new one dear). Read: Fux's own examples take 2.85 bits a half bar and about five distinct
  cells a line (`measure`'s coherence). Drawn: `florid({economy})` weighs it as a cost, the derivation's length beside
  every other preference; with his economy (`FUX_ECONOMY`, 3) and his costs refitted with it, the engine's lines over
  his canti firmi take 2.8 bits and 5.3 cells (3.7 and 7.5 without), as near his figures as before. The page's
  *Economy*, and each line's coherence in its facts.
- **`cac imitation`: a dux with rests, and a long dux counted within a limit** (`@kairotic/rules` 0.11.0,
  `@kairotic/cac` 0.15.0). The dux may rest (the gaps between its notes, read from the start; they were lost, and what
  came after them shifted): a canon's comes rests where the dux rested, a near or free one need not, and the dux is
  written again with its rests. A long dux is counted within the box's limit, as `cac partimento`'s bass is
  (`imitation`'s `countWithin`); past it, a comes is found by search, and the page does not freeze. Fux's cantus
  firmus as a dux, a near imitation a 5th below: 375 comes, pinned.
- **`cac imitation`: a melody in, the comes added** (`@kairotic/rules` 0.10.0, `@kairotic/cac` 0.14.0; discussion
  #353). The tree's highest voice is the dux, given note by note (its unit its shortest note); the comes is found
  against it by the comes's engine on the one engine (`canon.mjs`'s `imitation`, the style `imitation-2`: `canon-2`
  with the dux's own rules off and `given`), weighed by the soft rules every engine weighs a line with. `[:k -7]` steps
  away, `[:d 2]` units later, `[:imitation 1]` a canon (0.6 near, 0.3 by motion, 0 free counterpoint), `[:species 4]`,
  `[:invert 12]`, in the tree's key or `[:key "d dorian"]` with its musica ficta; a bang another comes, `:any` any,
  counted (outlet 1). Frère Jacques two bars later at the octave below: exactly one comes, the round itself; two
  units later, none — the box says so.
- **Claude knows the official packages' classes before the work has them.** Its catalog listed only the classes the
  work had loaded, so an agent asked for a partimento did not see `cac`, and `class_help` answered *no class* to `cac
  partimento` (a box's text, not a class). Now the catalog adds every official package's classes the work does not
  have yet (with the first sentence of their help: a box of one brings its package), and `class_help` takes the class
  out of a box's text and gives its help's text when the class is not loaded.
- **The menu ☰ beside the logo, and a dialog for what it opens.** The menu's button is larger, the first thing of the
  header at the top left. What it opens that is a place of its own opens in the app's dialog, over the app as Sessions
  does (Close, Esc or a click on the shade back to the work): **Share/Export** and **Feedback** (no longer a tab);
  the global preferences will go there too. Help pages (keys and gestures, the documentation) stay in the Help tab.

- **Room on screen, and the layers each box's own.** The layers of a tree (its analysis — the figures under the bass,
  degrees, keys —, what belongs to playing it) are shown or hidden **box by box**, in its score and its code window
  alike: the **analysis** chip in a tree box's header (when its tree has one), the Performed/Analysis buttons of the
  code window, or `(show-layers :b3 :analysis)`; kept in the work (and in links, releases). Hidden by default; no
  global switch any more. A **menu ☰** at the top right holds what took room all the time: Sessions, Share/Export, the
  work as a file (and a release), Keys and gestures, Feedback (its tab is gone from the side panel), the documentation
  and the edition. The fixed line of keys under the patch's header is a page of the Help tab now, **Keys and gestures**
  (`docs/keys.md`, in Spanish too), opened by the **?** beside Annotate. A lesson's text folds (**▾**) to its head and
  stays folded from step to step and lesson to lesson.

- **Following frame by frame** (discussion #308; `@kairotic/analysis` 0.8.8): `follow dtw` — online dynamic time
  warping, in the manner of Dixon's MATCH: the score turned into what it should sound like, a frame every 50 ms (each
  event as long as the work's last take played it, or as written; each frame its profile — learned, `:listen` or its
  pitch class — and its pitch), and what is heard every 50 ms aligned with it along the cheapest path in a band
  around where the performer was. No notes are detected: good with rubato and with sounds that are not notes; it
  never goes back. `fl/reference`, `fl/dtw-start`, `fl/dtw-step`. A descriptor's distance uses its spread when it has
  one (a tenth of its value only when it has none).
- **The figures in the score.** A note's `:fig` (`"6/5"`, the analysis layer's or the bass's own) is written under it
  as figured bass (`<harm><fb>`), and Verovio shows it: the chords `cac partimento` made, or a bass's figures, under
  the bass of a tree box's score. The score obeys the layers as the code window does: with **Analysis** off its
  figures are hidden. And back: a MEI's figured bass is read into the tree's analysis layer (`:fig` on the note, by
  `@startid` as Kairotic writes it, or by `@tstamp` and `@staff` as the studies' exports and other programs do).
  Quantizing a tree in free time keeps what an analysis wrote on its notes (`:fig`, `:deg`, `:local`, `:why`,
  `:harmony`).
- **The history as a database, in Datomic's terms** (discussion #382, ideas 1 and 4). Every event keeps its
  **transaction** beside it (`:meta`, parallel to a segment's `:events`): when it was made (`:t`) and where from
  (`:via` — `:gesture`, `:repl`, `:claude`, `:agent` with its `:box` and request as `:why`, `:merge`, `:take` from
  Perform, `:with`); who made it stays the segment's. Saved with the history, carried by `.kairotic` files, told in
  the history's tooltips; segments written before have none. `(with "…")` / `(with [events])` tries a change without
  making it, as `d/with`: `{:db-before :db-after :tx-data}`, at a point of the past or on a patch too, and
  `(transact! r)` makes it from where it was tried. `(as-of pos)`, `(tx-at pos)` (with `:kind` — `:work`, `:layout`,
  `:mark` —, read from the event, issue #5) and `(tx-log)`, the transactions to here as a seq. `build` is a `with` on
  an empty patch; a try no longer resets the engine's state of the work's boxes with the same ids.

- **One tonal layer for both worlds** (`@kairotic/rules` 0.9.0; discussion #353, step 5). `keySystem(key)`: a key of
  `tonal.mjs` — major, minor, a church mode with its musica ficta — as a system the comes sings in (a pitch a degree
  and an alteration, intervals by their real size). The canon in a key (`canonVoices({key})`) reads the partimento's
  ficta (rule `ficta`: a raised note up by step, the cadence's leading tone raised where the mode raises it, the
  final's raised 3rd only at the end): a D dorian canon cadences through C♯; without the ficta a church mode counts as
  on the white keys, canon by canon. And the comes's invertible counterpoint in the partimento's world: rule
  `invertible` (`{at: 8 | 10 | 12}`), a voice over a bass that stands inversion — in the app through a style
  (`@kairotic/cac` 0.13.0): `cac partimento [:voices 2]` then `[:style {:extends :partimento-1 :rules [[:invertible {:at 8}]]}]`.
- **The comes on the one engine** (`@kairotic/rules` 0.8.0; discussion #353, step 5). `systems.mjs`: the comes's
  systems as data (a tuning, a scale's steps, each interval's quality by its real size), the same as
  `counterpoint.mjs`'s. `canon.mjs`: two free voices on a system — the dux and the comes, a canon, an imitation or free
  counterpoint, species and suspensions, the comes inverted or augmented, the counterpoint asked to stand inversion —
  on `solveVoices`, its rules entries of the catalogue (`CANON_VOICE`, `CANON_BETWEEN`) and the style `canon-2` naming
  them. The same counts as `counterpoint.canon` in 40 random canons over the four systems (`tests/rules.mjs`); a memo
  key of its own (`solveVoices({key})`). Its style is one of the styles in EDN (`canon-2`, `:engine "canon"`): extended,
  reparametrized, a rule removed, checked against the canon's catalogue. Next: its engine and soft rules, and one
  tonal layer for both worlds.
- **Study 65 · circle: beyond the Rule of the Octave** (IJzerman, chapter 7; `@kairotic/rules` 0.7.0, `@kairotic/cac`
  0.12.0). The **diminished 7th family** (7/5/3 on ⑦♯, 6/5/3 on ②, 6/4/3 on ④, 6/4/2 on ⑥; in major with the lowered
  ⑥) joins the dominant's as semi-consonances: free to enter, its 7th down a half step, a tritone in it free where it
  is the chord's 7th or held while the bass moves on (style `chorale-4` 1.1.0; nothing counted before changes). A
  unit may be part of a `sequence` (a diminished triad taken for the pattern's sake, its tritone going on by step the
  way it leans) and of minor's `natural` scale (⑥ and ⑦ not raised, a 7th on the natural ⑦ diatonic); a chroma may be
  required (`[degree alteration true]`). The study: thirteen phrases — vii° in minor and major, the Meyer, Fifth Down
  Fourth Up (7ths or 5/3s, major and minor), Third Down Second Up, the Tied Bass in four parts, Descending Thirds (the
  Neapolitan ②♭ in minor), the modulating Folia —, each prototype's properties checked in every realization drawn
  (kernel 36/36, page 8/8). Studies on `@kairotic/rules` keep a copy of it, checked equal in `tests/rules.mjs`.

- **Styles in EDN** (`@kairotic/rules` 0.6.0, `@kairotic/cac` 0.11.0; step 4 of discussion #353). A style is data, and
  every part of it inherits: its rules, those between the voices, its voices' own style, its weights — a rule named
  again takes its new parameters, `[:rule false]` removes it. `:extends` takes a name or `[name version]` (the same major
  version, its minor at least). A style says how many parts it writes; `checkStyle` names a rule the catalogue does
  not have, `defineStyle` makes one nameable. In the app, `cac partimento [:style :partimento-2]` (three parts) or a
  style written in EDN, `[:style {:style :free-sevenths :extends [:chorale-4 "1.0.0"] :between [[:seventh {:free true}]]}]`;
  `:styles` lists them; the box shows the style it writes in.

- **The probabilistic follower** (discussion #308; `@kairotic/analysis` 0.8.7): `follow hmm` — a hidden Markov model
  over the events of the score, in the manner of Antescofo: a probability for every event the performer may be at,
  moved by each sound heard (on to the next events, each skipped one less likely, weighed by how the sound fits —
  pitch, octave errors, what is heard against the profile — and by when it comes against when each was expected at
  the performer's tempo), or staying (a wrong note). A doubtful sound lowers a probability instead of losing the place;
  a wrong step is undone when the next sounds point back (its wires to go on again). Wires, ticks, takes and
  corrections as before. `(fl/start evs {:model :hmm})`.
- **`cac` does not freeze the page** (`@kairotic/rules` 0.5.1, `@kairotic/cac` 0.10.1). The exact count runs in the
  page, and a long bass without figures in four parts takes minutes (16 bars of half notes in A major: about a minute;
  of whole notes, more than eight) — an agent asked for a 16-bar partimento hung the page that way. Now `cac
  partimento` counts for 1.5 s at most; past it, it says *too many to count here* and finds a realization by
  **search** — depth first, the candidates in the engine's order (a softmax of the soft rules' cost, drawn), back from
  dead ends, the dead states remembered on the memo's window — within 2.5 s, or says it found none in time. `cac judge`
  no longer counts at all. In `rules.mjs`: `within(ms, f)` and `TooLong` (a deadline every count checks; what it
  counted stays in its memo), `search` on `solve` and `solveVoices`, `fan(W, false)` (without the futures), and
  `fromNotes`'s `countWithin` and `search`.
- **The modes in three and four parts: Fux's style** (`@kairotic/rules` 0.5.0, `@kairotic/cac` 0.10.1; discussion #353).
  Styles `modal-1`, `modal-2` and `modal-4`, the default for a church mode's bass (`cac partimento d dorian`; no Rule
  of the Octave filled in there, the style chooses between a 5/3 and a 6/3 itself): every chord a consonant 5/3 or 6/3 (a 5/3 only where its 5th is perfect; the bass falling by step to the last note under a
  6/3; the last chord without a 6th — rule `modal`), and what his practice lets in where the galant style does not:
  a unison with the bass, a note held longer, the voices crossing, direct 5ths and octaves among three or four, a leap
  not always turned, a chromatic step over a held bass, the top voice ending on the 5th. Read against Fux's 27
  examples note against note in three and four parts (Gotham's encoding, CC0, in `tests/assets/fux`), the modal
  styles accept 26 (the one left: a voice crossing under the bass), the galant ones almost none. And the ficta as he
  writes it: the final's raised 3rd in any chord on the final (his phrygian starts on E major), a lowered note free to
  go up (his B♭ to C), the aeolian's F♯ on up to G♯ — in both engines.
- **Safe mode: a page that froze starts the next one safe.** Code of a work (a component, a script, a package's
  kernel) can keep the page busy until nothing answers, and a frozen page cannot say so — the next one can. Each
  gesture or line of the REPL, opening a work, ▶ and an agent's content arriving open a window of a few seconds in the
  tab's session storage (what, in which work), erased when it closes or when the page is closed or reloaded normally.
  A page that froze inside one never erases it, so after reloading the tab Kairotic starts in **safe mode**: the
  engine held (no message, no task, no ▶) and no code of the work or of the packages runs, with a notice saying what
  froze it — open the work, take the cause away (choose another offer of an agent, delete a box), and *Leave safe
  mode* (a reload). `(safe-mode!)` enters it by hand. Other tabs are not affected.
- **`phase` without a clock** (`@kairotic/rhythm` 0.7.0; discussion #204). With nothing on its right inlet, `phase`
  finds the pulse from the onsets themselves: of the last intervals between them, the longest pulse they fill as
  whole numbers of it (the fit plus a small price for each pulse, so the simplest grid wins, after Sethares'
  periodicity), each interval rounded on its own from the last onset back, so that a tempo that moves is followed.
  It says the phase at each onset, of the pulse that onset is on — the first from five onsets, and only when one
  rotation of the reference is nearer than every other —, and the pulse found (`:pulse`, in seconds, also with a
  clock) on the right. Tested on the son clave and the bembé with loose hands, missing and extra onsets, and an
  accelerando from 200 to 160 ms.
- **`cac partimento`: notes without figures, and the score as a choir writes it** (`@kairotic/rules` 0.4.0,
  `@kairotic/cac` 0.10.0). A note of the bass without figures took any chord the rules allowed (a 4/3/2 on ⑤ between
  figured notes); it now takes the one a partimento player would — the Rule of the Octave's where the bass moves by step
  through it, a 5/3 where it leaps (a 6/3 on ⑦) and at the start and the end (`fromNotes({fill})`, `octaveDefault`;
  `cac judge` still reads the chords the voices make). The help's RO counts 3,610 again, Study 62's. The voices come
  out in the tree's order, soprano, alto, tenor, bass (a tree in free time was quantized with its voices sorted by
  name: alto, bass, soprano, tenor), in open score with the tenor in the treble clef an octave down; `[:staves 2]`
  writes them in short score, soprano and alto on a treble staff, tenor and bass on a bass staff. In any tree a voice's
  `:clef` ("G", "F", "G8", "C3", "C4") sets its staff's clef, and quantizing keeps a voice's `:staff` and `:clef`.

- **Where to rehearse more** (discussion #308, step 5): `(confidence :bN)` — how sure a follower can be at each note,
  weakest first: a note is easy to find when it sounds unlike its neighbours (by its learned profile, or its
  notation) and, once rehearsed, when the takes found it. Once a tree has been learned (`(learn! :bN)`), its
  continuum shows a mark under each note, red to green. `kairotic.follow/confidence`.
- **Study 64 · florid: the frame measured** (discussion #342). Fux's frames (the notes on his half bars' downbeats)
  hold a note over the bar or move by a third far more often than the engine's (held 28%, thirds 31%; the engine 10%
  and 15%): the room his passing notes need. The frame's bridge takes a cost by interval (`costs.frame`, through
  `bridgeVoice`'s `extra(t, c, U)`, which now sees the line before), measured and fitted with the rest: `FUX_COSTS`,
  on seeds the fit did not see, from 0.53 to 0.15 of his figures, 0.61 to 0.11 of his bars' rhythms and 0.40 to 0.16
  of his frames' moves (total variation).
- **Several voices on one engine: `cac partimento` and `cac judge` on `@kairotic/rules`** (`@kairotic/rules` 0.3.0,
  `@kairotic/cac` 0.9.0; step 3 of discussion #353). The core takes several voices (`solveVoices`: each voice a style of
  one voice over the bass, tuples of their candidates, rules between them, the exact count memoized on every voice's
  last units, the engine, a uniform draw, a judgement) and the catalogue rules between the voices (`BETWEEN`: `order`,
  `imitation`, `exchange`, `apart`, `seconds`, `six-four`, `parallels-upper`, `false-relation`, `chord`, `doubling`,
  `seventh`, `leading-tone-doubled`, `resolution`, `dominant-major`; soft, `doubling`), each with its parameters (three
  parts or four). Two styles order them as `partimento.mjs` did: `partimento-2` (two upper voices, `partsOverBass`) and
  `chorale-4` (three, `fourOverBass`); `fromNotes` takes a bass given as notes, as the cac box does. Every count the same
  — the 38 phrases of Studies 54, 57, 59 and 62 (up to 839,310 realizations), the same reasons tuple by tuple, the same
  engine, judgement and chords made (`tests/rules.mjs`) —, and the cac box now loads `rules.mjs`. Next: styles in EDN
  (`[:style …]` in `cac`), then `comes`.

- **Study 64 · florid: Fux's own, measured** (discussion #342, step 3). Fux's twelve two-part florid examples
  (*Gradus ad Parnassum*, figures 82–88; Mark Gotham's `**kern` encoding, CC0, in `studies/64-florid/corpus/fux`)
  read back into the catalogue (`fromKern`, `loadFux`; a note struck again told from one tied): half bars held over
  the bar (his syncopations), passing notes, skips, a run now and then; quarters and halves, the dotted rhythms never;
  every tie to an equal or shorter value. Fux's six canti firmi join the study in their modes, and `FUX_COSTS`, the
  costs fitted to him (`corpus/fit.mjs`), bring the engine's lines over them from 0.53 to 0.18 of his figures and from
  0.61 to 0.05 of his bars' rhythms (total variation); the page's *Costs*. The figures keep the spelling of the frame's
  notes (a cadence's C♯ stays C♯); the MEI export writes a mode's signature (D dorian none, G dorian one flat).
- **The church modes, with their musica ficta** (`@kairotic/cac` 0.8.0, `@kairotic/rules` 0.2.0; discussions #342,
  #353). A key may be a church mode — `{tonic: "D", mode: "dorian"}`, `"d dorian"` in `cac partimento` — ionian,
  dorian, phrygian, lydian, mixolydian, aeolian, on any tonic, with the ficta Fux writes in the *Gradus*'s examples
  (counted in Mark Gotham's encoding): dorian C♯ B♭ and F♯, phrygian G♯, lydian B♭, mixolydian F♯, aeolian G♯ F♯. A
  raised note leads up by step, a lowered one goes down, at the last cadence the leading tone is raised where the mode
  raises it, and the final's raised 3rd (dorian F♯, phrygian G♯) sounds only in the last chord. Major and minor are unchanged (every count the same); both engines count the modes alike
  (`tests/rules.mjs`: 80 cases, counts and reasons).
- **Study 64 · florid: measured** (discussion #342, step 3). `measure.mjs` reads a florid line back into what the
  engine draws — its frame (given, or found by Study 61's reduction), each half bar's cell and figure, its ties —
  counts them over a corpus, and turns the counts into costs (`costsOf`, a first guess), then fits them (`fitCosts`:
  rounds of drawing, measuring, and moving each cost by the log of the two shares' ratio — how often a figure is heard
  is not how much it is preferred, where the frame leaves it more or less room). `florid({costs})` and
  `elaborate({costs})` take them. Read back, every half bar of the engine's own lines is found as drawn (93% with the
  reduced frame); fitted to a corpus drawn with other costs, the engine's figures come from 0.48 to 0.08 of it (total
  variation). Next: Fux's own fifth-species examples as the corpus.
- **Study 64 · florid: ties as Fux writes them** (discussion #342). A note is never tied to a longer one, nor is an
  eighth tied: the first of a tied pair as long as the second or longer (a half note to a half, a dotted quarter or a
  quarter; never a quarter to a half). A hard rule of the rhythm's bridge, which draws no rhythm that would force it
  (`tieOk`); 23 of the 42 ties of the 18 test lines broke it before, mostly anticipations. A suspension is prepared by
  a half note held over the bar (the neighbour in eighths tied into it is gone); the anticipation is a quarter; a
  double neighbour in eighths (*groppo*) takes the place of the neighbour in eighths that came back tied.
- **One Claude for every box, step 1: the craft as tools, and offers** (discussion #351). While Claude makes a
  patch — an agent's content, the Claude tab's — it can read any box of the patch on screen in one common shape
  (`describe_box`: class, text, ports, connections, and for a tree its key, meter, voices as lines of the melody
  shorthand with their range, and the analysis on its root and notes) and apply any class to a box apart, as a box of
  that class would receive it (`apply_class`: `cac judge`, `cac partimento`, `comes`…; its tasks run, a package
  fetched if the work has none, nothing goes into the work): every class is a tool. From the page, `(describe-box
  :bN)`, `(describe-tree t)`, `(apply-class "cac judge" :bN)` and `(run-class text msgs)`. An agent is told the boxes
  beside it and what reaches its inlets. **Offers:** `agent 3 "…"` answers each request with three contents (up to
  five), each told of the earlier ones, three sibling points of its line; it plays the first, and `(choose-offer :bN
  2)` or the Agents section of the Claude panel chooses another; the next request goes on from the one chosen.
- **`@kairotic/rules` 0.1.0: one constraint engine, step 2 of #353.** A package of its own, no classes: the core
  (`solve()`: hard rules that refuse with a reason, soft rules that cost, the exact count on a window as wide as the rules
  look back, the engine, a uniform draw, a judgement, `why` a note is refused), the catalogue's first general rules —
  those of a voice over a given bass — and styles named, versioned and inheriting (`resolveStyle`, `:extends`). The style
  `partimento-1` reproduces `partimento.mjs`'s voice over a bass to the number: 288 counts of Study 51's schemata, every
  voice of Studies 54, 57, 59 and 62, the reasons and the engine's choices (`tests/rules.mjs`, in CI).
- **Study 53's soft rules: the package's** (`soft.mjs` of `@kairotic/cac`). Its copy had stayed behind; it now weighs
  as every engine does, and `tests/counterpoint.mjs` checks it with the others. Studies 38–42 keep their own kernels,
  frozen as the record of each step.
- **Study 64 · florid: rhythm and melody of their own** (discussion #342). The rhythm is now chosen first, a cell a
  half bar — a half note, two quarters, a dotted quarter and an eighth, a quarter and two eighths (eighths in pairs,
  on the weak quarter, as Fux writes them) — drawn by a bridge over the bars with GTTM's preferences: the downbeat's
  note the longest (MPR 5), a bar like the one before it once but not a third time (parallelism, MPR 1), the bar's
  second half the busier, and an arc of activity over the phrase. The figures are then chosen for their cells with
  the melody's coherence on the surface: every engine's soft rules on the florid line itself, a direction that goes
  on, a figure in sequence. `CELLS`, `RHYTHM` (the weights); `elaborate` returns the `rhythm`; the page draws it.
- **Rules: an inventory, toward one engine** (`docs/rules.md`; discussion #353, step 1). Every rule the constraint
  engines hold today (`counterpoint.mjs`, `partimento.mjs`, `soft.mjs`, Studies 61–64), gathered into some twenty
  general, parametrized rules by context (note, line, vertical, pair, chord, progression, given, edge) with their
  lookback — the catalogue of a package of its own, `@kairotic/rules`, with styles in EDN (named, versioned,
  inheriting), local search beyond about 10 s, and room for learning.
- **Rehearsal: the score learns how it sounds** (discussion #308, steps 2–4; `@kairotic/analysis` 0.8.6). Each note
  has a profile — from the notation (its pitch class as a chroma), or learned with `(learn! :bN)` from the takes that
  kept what each note sounded like: each descriptor's mean, spread, and weight (how well it tells the note from its
  neighbours, for how little it varies). `follow` with descriptors matches notes by pitch and by how near what it
  hears is to their profile, and finds a sound **without a pitch** (a multiphonic, a noise: an onset and no pitch)
  by its profile alone. Profiles are kept on the tree's root (`:profiles`, a performative key: hidden in the code
  window); `(unlearn! :bN)` forgets them. `kairotic.follow`: `default-profile`, `learn`, `obs-dist`, `hear` with
  what is heard.
- **Study 64 · florid: florid counterpoint over a cantus firmus, every note justified by a derivation** (discussion
  #342, step 3 of #321's road). A frame (second and fourth species, the kernel's strict line and the species' leaps:
  no tritone, no 6th but the minor one going up) drawn by a bridge over the kernel, each half bar
  elaborated into four eighths by a figure of a catalogue (transitus, tirata, circulatio, anticipatio, escape tone,
  cambiata, chord skip, a suspension prepared with a neighbour or resolved later), the dissonance each brings
  justified by the frame. Reduced back by Study 61's grammar on the eighths' grid, the frame's downbeats return. Study 61's `meter` now weighs the units inside the bar (GTTM: the half bar, the quarters, the eighths; with
  two units a bar nothing changes), and `reduce` takes a `judge` for a level read on another grid.
- **7ths prepared** (`@kairotic/cac` 0.7.1). In four parts the 7th of a chord that is not the dominant's — ii6/5 on
  ④, ii7 — is prepared: the same note, in the same voice, in the chord before. The dominant's family stays a
  semi-consonance (IJzerman 6.4–6.6: no preparation needed), but its 7th is held or comes by step — a passing or
  neighbour tone (ex. 6.23, 6.32) —, never by leap, except where nothing comes before it (`four({freeSevenths: true})`
  lifts it). The four-part RO up counts 3,610 (it was 13,925), down 8,450; the book's realizations are still among them,
  and `cac partimento` / `cac judge` follow the same rules.
- **Study 63 · bridges: the most natural legal way from A to B** (discussion #341, step 2 of #321's road). The
  futuribles' exact count turned into a Schrödinger bridge: each way weighs exp(−cost / temperature) by the soft
  rules of every engine, the hard rules refuse, the ends are pinned; backward messages in the log domain on the
  kernel's window, the forward draw by the product, so a bridge draws only legal lines and never gets stuck. Used
  three ways: Study 61's *vary from a level* through its waypoints (no backtracking), a morph between two phrases
  (A's beginning, B's end, the way between), and a bridge between two rhythms by swaps weighed by the metre.
- **Help from the menu of classes**: each class the field of a box offers has a **?** that opens its help; F1, or
  Ctrl/⌘ + ?, in the field opens the help of the class chosen, or else the one written, or else the first offered.
  The field stays open, with what was typed.
- **Voice leading at the level of the structure** (`@kairotic/cac` 0.7.0; Study 61, #321, step 1 of the road
  there). `partimento.mjs` refuses **parallel 5ths and octaves hidden by the diminution**: the same perfect interval
  on two strong units in a row, both voices moved the same way, with only ornaments between them (steps or
  dissonances). A consonant leap between them breaks them, in the upper voice or in the bass, as the treatises allow
  and IJzerman's prototypes show (the 5–8 of the Monte Romanesca, the leaping Romanesca's octaves); `structural: false`
  turns the rule into a soft cost (`structural-parallels`). And **compound melody**: a skip inside the chord (the
  bass held, both notes consonant with it) is one voice unfolding two, its leap costing `chord-skip` (half) less and
  asking no compensation. Every book prototype and pinned count of Studies 51–62 holds; Study 61's levels, checked
  by the same voice, now have the rule too.
- **`cac`: operations on a tree that follow rules** (`@kairotic/cac` 0.6.0; discussion #323). Beside `mt`'s mechanical
  operations, `cac partimento` takes a tree whose lowest voice is a bass (its notes' `:fig` figures and `:local` keys, if
  it has them) and writes the voices above it, 2–4 parts, by the engine of Studies 51–62, counting the realizations
  (a bang another, `:any` any valid one); `cac judge` says whether voices keep the rules, where and why not.
  `partimento.mjs` reads a bass of MIDI notes (`overBass`, `degreeOf`, `guessKey`). **Layers of a tree**: over the
  written tree, `:performance` (#308) and now `:analysis` (`:fig :deg :local :why :harmony`), each shown or hidden in a
  tree box's code window — **Performed** and **Analysis** in its bar, instead of All — and kept when the written tree
  is edited (`mt/without-layers`, `mt/with-layers`). `api/tree-events`, `api/tree-attrs`, `api/tree?`.
- **Study 61: a suspension reduced as one** (discussion #321). The dissonance on the strong unit is the moment that
  matters; what it delays is the consonance. A new operation, `unsuspend`: a note held over the beat, dissonant, going
  down a step while the rest is held — reduced, its resolution sounds on the beat with the bass it was delayed from
  (read forwards: `suspend`). The 7–6 chain's first pass brings its five resolutions onto their beats: parallel 6ths
  on the strong units. A level below the surface is now checked on the phrase's own metrical grid (every rule but how
  long a note may be held), so a strong unit stays strong.
- **A note held is written as long as it lasts** (`@kairotic/cac` 0.5.1). Every engine reads the same note again
  as the note held; what the studies and the `comes` box write for a score now says so too: one note with its whole
  duration, tied only over the bar line, so a score draws the tie. The `comes` box's tree (outlet 4) merges the
  beats of a held note in each measure (it wrote tied half notes); Studies 38, 39 and 40 export a repeated note as
  held (they struck it again, unlike 41–43, 50–60). **Study 61** exports a level, or a variation, as MEI for the
  app: the outer lines of each level's slices, a note held across slices one note (the 7–6 chain's suspensions as
  half notes tied over the bar lines). **Study 62** exports its four parts as MEI too (soprano, alto, tenor, bass, the chords under the bass, the keys
  over it), under the same rule.
- **`click~ downbeat`, and help patches that start by themselves** (`@kairotic/synth` 0.4.1). With the word
  `downbeat`, a number ticks only when it is 0: a lower `click~ 500 0 0.06 downbeat` after a `counter 0 15`, a
  `phase` or any cycle's position marks where the cycle begins, to hear whether two clocks agree. The help patches of
  `click~`, `phase` and `necklace` step by step start their metro with a `loadbang` (▶ is enough) and sound that
  lower click where the cycle begins — in `phase`'s, where the follower believes the clave begins.

- **What each note sounded like, in the take** (discussion #308, step 1; `@kairotic/analysis` 0.8.5): `follow rms
  centroid chroma` has an inlet for each descriptor written after its numbers (from `features~`, `chroma~`); while a
  note of the tree sounds, their values are averaged, and at `stop` the take keeps them per note as its `:profile`
  (`{"n3" {:rms 0.21 :centroid 1840 :chroma [...]}}`) — the measured fingerprint a rehearsal mode will learn from. A
  take shown on the continuum gives its strokes the weight of how loud each note was heard (`:loudness`, `:rms` or
  `:energy`).
- **Study 61: a level plays as it is drawn** (fix): the player put a level's bass on the bars' starts only, but a
  slice of a reduced level may begin on a weak unit (in the 7–6 chain's first level B3 enters on unit 3), so the bass
  sounded a unit late. Each level now plays its slices' own notes (`eventsOf`), and the phrase and the variation
  their notes as written.
- **Study 61: a level is a pass over the whole phrase** (discussion #321). The reduction took one step a level, the
  cheapest anywhere, so it went bar by bar; now each level is a pass, as GTTM's time-span reduction goes down the
  metrical grid: every step that can be taken is, cheapest first, judged against the level below (a parent kept is
  not taken in the same pass, a sonority spread waits for the next), on the metrical stratum reached (the weak units,
  then the bars by their weight; a dissonance wherever it stands). The 7–6 chain loses five suspensions in its first
  pass; the page groups the steps by pass and marks on each level the slices the next pass takes.
- **Study 62 · four: harmony in four parts** (IJzerman, chapter 6; `@kairotic/cac` 0.5.0). `partimento.mjs` has
  `four()`: soprano, alto and tenor over a given bass, counted exactly and written by the engine. The inner voices fill
  the chords (a common tone held long, no turning after a leap); no crossing, an octave at most between neighbours, no
  parallels between any two voices; the bass doubled as a rule, never the leading tone, a dissonance or a chord's 7th;
  the dominant's 7th chord and its family (7, 6/5, 6/4/3, 4/2) as semi-consonances, their 7th going down, the leading
  tone up (an inner voice may fall to ⑤), the deceptive ⑥ doubling its 3rd; the augmented 6th chords, a unit's
  chromatic tones (`chroma`). As data: `CHORDS4`, `RULE_OF_THE_OCTAVE4` (`octaveChord4`). The book's realizations of
  the four-part RO (ex. 6.37, 6.39, 6.42) and of the cadences (perfect, tenor, alto, discant, Galant: ex. 6.13, 6.16)
  are among the ones counted; its «wrong!» Galant cadence is refused for its parallel 5ths.
- **The studies export what they make, for the app** (discussion #319, step 2). One module, `studies/_shared/export.mjs`
  (each study keeps a copy, checked equal by `tests/export.mjs`), writes MEI that the app opens as a tree box: voices
  labelled, notes cut at the bar lines and tied, accidentals for their bar, an upbeat, figures under the bass
  (`<harm><fb>`), keys reached over the staff, double bars between sections, and in `<extMeta type="kairotic">` what
  each study knows that MEI has no place for. An **Export MEI** button in Studies 51 (the schema, its figures), 54, 57
  and 59 (three voices, the chords, the keys), 56 (the melody, its middle voice, the chords and intervals found), the
  canons 38–43 (the dux and the comes, mode, interval, delay; a system without staff names said so) and 50 (a canon
  at any speed whose lattice is binary; thirds need tuplets, not yet). On claude.ai it is saved as `.mei.txt`.
  Studies 58 and 60 now write through it too.
- **`click~`: hear the clock you play along with** (`@kairotic/synth` 0.4.0). A metronome's click: each bang a short
  tick, every `accent` bangs one accented (a fifth higher, louder); a number is a tick, accented when it is 0 (a
  counter's cycle). The help of `phase` and of `necklace` step by step now let you hear their metro, the beats
  accented — following or playing along with a clock you cannot hear was all but impossible.

- **Following, seen on the continuum** (discussions #204, #308; `@kairotic/analysis` 0.8.4): while a `follow` box
  follows a tree, that tree's continuum shows the notes found, the ones skipped, where the performer is (its note and
  a line through it) and the wires that went on. **"I am here"**: a click on a note of the continuum (or `(here! :bN
  note)`, `[:here id]` to the box) tells the follower where the performer is — ahead, as if heard there; back, from
  there again, its wires going on again: the correction a rehearsal needs. `kairotic.follow`: `here`, `view`.
- **`phase`: where a performer is in a cycle** (`@kairotic/rhythm` 0.6.0; discussion #204). A timeline follower, onsets
  only: a pulse clock (a metro, the room's `pulse`) gives the grid, onsets (`onset~`, taps) fall on its nearest pulse,
  and at each pulse the last pulses heard are compared with every rotation of the reference (Toussaint's swap distance,
  plus two for each onset one has and the other has not): the nearest is the phase. The pulse just begun is not judged
  (its onset may come late, as onset~ hears it); ties and near ties go to the phase the walk expects, so missing or
  extra onsets do not throw it. Into a necklace's clock inlet, its hand follows the performer.

- **A menu of classes while a box is written**: the field of a box offers the classes that match the first word
  typed — the core's, the work's own components, the classes of the official packages (in the work or not yet:
  writing one brings its package) and the functions of clojure.core —, each with where it comes from and the first
  sentence of its doc. ↑ ↓ choose, Tab or Enter take one, a click too; once the class is written it shows what it
  takes (its usage). `hlp/suggest` and `hlp/about` give the same from code.
- **`morph` and `vary`: rhythms that move by a measured amount** (`@kairotic/rhythm` 0.5.0; discussions #206, #207,
  #321). `morph` turns one rhythm into another swap by swap: a ratio 0…1 is a point on the fewest swaps from the left
  rhythm to the target — always a real rhythm —, and the way goes out as data (`[:swap from to]`, `[:remove i]`,
  `[:add j]`; onsets paired in order, as the directed swap distance pairs them, taking turns). `vary` is "again, but
  different", seeded: exactly d swaps away (each swap an onset one pulse further from home), or with `depth` the onsets
  on the strong pulses kept down to metrical level d and the rest drawn again (the same skeleton, a new surface:
  #321's "vary from depth k", metre as the grammar); `downbeat` keeps the first pulse. The steps they make are the
  operations `swap` counts: one grammar read both ways.


- **The written tree and the performed one** (discussion #308): `mt/descriptive` leaves out what belongs to performing a
  tree — real times and velocities (`:tstamp.real :dur.real :vel`), wires, takes, the continuum, the ids notes have
  only for takes — and `mt/with-performative` puts back into the whole tree a written tree edited from it, each node
  keeping what it had (an edit of its attributes, or a node replaced by one of its kind). A tree box's code window
  shows it as written (**All** shows everything); `(code :bN text)` with nothing of performing it keeps what the
  tree had. `(mei :bN :written)`, `(export-mei! :bN :written)`: MEI with only what is written, for notation programs.
- **Study 61 · reduction: a phrase analysed into levels, and varied from any of them** (discussion #321). One grammar
  read both ways: the proto-voice model's operations (Finkensiep & Rohrmeier 2021, after DCMLab/protovoices-haskell)
  read backwards reduce a phrase of Study 58's slice by slice to its frame (unsplit: a slice of ornaments taken
  away; unspread: two slices heard as one sonority), and read forwards they are the derivation that composes it. Each
  step chosen by one policy: the ornaments' cost, GTTM's metrical weight and cadential retention, dissonance, the
  soft rules of every engine (`soft.mjs`) and the hard rules of every phrase (`partimento.mjs`, a level checked note
  against note). The 7–6 chain shows its parallel 6ths; *vary from level k* keeps the melody's notes that survive at
  k and writes the rest again with the engine of Studies 56–60, under the same rules.
- **A canon loops from its end** (fix): a sequence lasted only until its last child placed in turn, not until a child
  placed `:at` a time ended — a canon's comes (`[:voice [:seq {:at 2} …]]`) — so `mt/duration` of a canon was the
  dux's, and `mt play loop` started again while the comes still sounded. A sequence now lasts until its last child
  ends; and a loop never starts again before the last thing mt play sends (its final silence).
- **«Any valid one»** in Studies 51, 54, 57 and 59: the button that was «Draw uniformly» — any realization that
  keeps the hard rules, each as likely, without the engine's soft rules.
- **Wires in fixed time, and rests that carry them** (discussion #217; `@kairotic/analysis` 0.8.3): `mt play` sends
  what the wires of notes and rests send on a fifth outlet, at their written time — the same patch of electronics,
  driven live by `follow` or in fixed time by `mt play` (rehearsing without the performer, a virtual performer, fixed
  electronics). A rest can carry wires, `[:rest {:dur 4 :wire {:send :drone}}]`: an event of the electronics alone,
  silent (`mt/events` gives it as `:kind :event`), which `follow` sends led at its time and the continuum draws on its
  lane; with fragments and `[:param …]` ramps, a score of electronics. MEI keeps them (extMeta: it writes rests in a
  row as one).
- **The leading tone goes up to the tonic, over the whole phrase** (IJzerman 2–3; `@kairotic/cac` 0.4.1). A soft rule in
  `partimento.mjs` (`leading-tone`, weight 1.5): not only at the cadence — where it is a hard rule — but wherever the
  leading tone sounds, it costs to leave it otherwise than up to ①; full where it functions (its bass a dominant, or
  going to ①), half in a sequence. Its exceptions cost nothing: a middle voice down to ⑤ over ① (the tonic chord
  completed, as Bach's inner voices do), down a scale by step, a suspension resolving down, the dominant going on
  (the bass on ⑤ still), a change of key, held. **Study 56**'s cadence lets the middle voice go down to ⑤, the leading
  tone read in each unit's key. Measured: where it functions the engine now resolves it (or has a reason not to)
  about 70% of the time, 60% without the rule; the rest refused by hard rules (octaves, a leap that must turn).
- **Study 60 · development: motives, their derivation measured, and a form** (discussion #309). On Study 58's
  incipit: the motive found (the span that recurs most) or marked; Claude asked to develop it and to say how; the
  page measures it (`motif.mjs`: exact transformations by name, else a kinship by weighted edit distance over
  intervals, contour and rhythm) and says whether it is there; a form (period, sentence, small ternary) gives each
  phrase its role; continuations ranked by cost, kinship's sweet spot, the memory of the work and the form's asks;
  the engine develops by beginning phrases with the motive transformed. Study 58's `incipit.mjs` gains a prompt
  option for `continueWith`, a kept `derivation`, and an engine melody begun from given notes.
- **Study 59 · galant: the Galant schemata** (IJzerman, chapter 5; `@kairotic/cac` 0.4.0). `partimento.mjs` has the
  leaping Romanesca, the Quiescenza, the Prinner (and the modulating Prinner), the Monte Romanesca, the Fenaroli and
  the Folia as data (`GALANT`, `galantBass`), the book's prototypes among their realizations, and what they need: a
  **pedal** (the bass held under chords of its own, dissonances coming and going by step; the 7/4), an upper voice
  held long, a **canon with the bass** (`parts`' `imitate`), `hold` per voice, a schema that is not a close
  (`end: false`), a chromatic step where the key changes, the diminished 4th in minor. **Study 56** has chapter 4's
  rules on by default, writes its middle voice with the bass's keys and those rules, finds the Galant schemata by
  their basses, and offers four of them to play over.

- **Wires on their notes** (`@kairotic/analysis` 0.8.2): a wire is written on its note, `[:note {… :wire {:send :swell
  :kind :elastic :tol 0.5 :leader :electronics}}]` (several in a vector), instead of a list on the continuum that
  pointed at note ids: it moves with its note when the tree is edited, and needs no ids. `:cue` is gone (a rigid
  wire, `{:send x}`, says it). `(wire! :bN note send {…})` writes it there (a melody string that holds the note is
  written out), `(unwire! :bN note [send])`, `(wires :bN)`. The follow help patch shows a rigid and an elastic wire.
- **Wires** (discussions #217, #204; `@kairotic/analysis` 0.8.1): `(wire! :bN note send {:kind :rigid|:elastic :tol s
  :leader :performer|:electronics})`, `(unwire! :bN id)`, `(wires :bN)` — a note joined to the electronics, kept on
  the tree's continuum (history, MEI) and drawn on it (rigid solid, elastic dashed with its tolerance, led by the
  electronics a diamond). The `follow` box sends what each wire sends: rigid on its note or caught up once at the
  next, elastic on its note in time or on its own at the expected time plus its tolerance (the box wakes itself up
  for it), led at the expected time. A note's own `:cue` is a rigid wire. `kairotic.follow`: `wires`, `tick`,
  `next-due` (Study 52's Follower, now on the performer's tempo).
- **Study 58 · incipit: phrases that modulate** (after trying it), as Study 57 does (IJzerman, chapter 4). A bass note
  may carry a key of its own (`keys: "C C G G G"`, or `key` for a whole phrase), read there — its degree, a dominant,
  the cadence it closes —, with chapter 4's semi-consonances; Claude is taught the Rule of the Octave, its
  pentachords and tetrachords as the ways between keys, and modulates when asked; the score names the key reached.
  `figuring.mjs` (Study 56) learns a key for each note, unchanged without one.
- **Rhythm and patterns meet** (discussion #252; `@kairotic/patterns` 0.3.0, `@kairotic/rhythm` 0.4.0). A `pbind` takes
  rhythms as generators — `#pat/euclid [k n rotation pulse]`, `#pat/pulses [1 0 0 1 …]`, `#pat/necklace "x..x..x."`,
  `#pat/chance [k n]` (drawn again each pass, with the key's seed). In `:dur` a rhythm gives the lengths between its
  onsets (a pulse as in a necklace's bar, or the one given), so the other keys go on note by note — talea and color,
  as a necklace writes them; in another key (`:pulse`) the pulses one by one, and `:pulse 0` is a silence (a step
  sequencer). `necklace` plays step by step: a bang on its new right inlet moves a hand (drawn) to the next pulse
  and, on an onset, sends a bang out of its new outlet 4 — into a `player`'s left inlet, one event of a pattern a
  step; a number moves the hand there, `:reset` begins again. Help (a step for each), READMEs, assistant, tests
  (`tests/cljs/patterns.cljs`, `tests/theory.mjs`).

- **Study 58 · incipit: a phrase taken on by Claude, phrase by phrase** (discussion #296). A bass and a melody given;
  at a point of the piece Claude offers a few continuations, each a whole phrase with its plan (IJzerman's schemata
  and cadences), checked by `partimento.mjs`'s two-part rules joined to the phrase before it; a failing one goes back
  to Claude with its errors, the soft rules rank the ones that pass, and the person chooses which go on. The phrases
  make a tree of branches; any chosen point can be taken on again, by Claude or by hand (the engine writes a melody
  for a bass given). Kernel `kairotic/incipit.mjs`, the page in ClojureScript, tested with a scripted Claude.
- **Study 57 · octave: the Rule of the Octave, and modulation** (IJzerman, chapter 4; `@kairotic/cac` 0.3.0).
  `partimento.mjs` takes **a key for each bass note**: a note is now a degree in the letters of the key of the whole
  and an alteration (−1, 0, +1) — its code `3·degree + alteration + 1` (`codeOf3`, `codeDegree`, `codeAlter`;
  `codeOf` reads any note within a semitone of the key) —, and what it is is read in the key of its unit
  (`localOf`, `localNote`). One key for the whole counts exactly as before (Studies 51, 54, 56 unchanged). **Chapter
  4's rules** (`ro`): the augmented 4th and the diminished 5th over the bass as semi-consonances (unprepared,
  resolved), a note of the chord before over a passing bass (the descending ④'s 4/2), in minor the leading tone in
  the 6/3 on ② going to ①. `RULE_OF_THE_OCTAVE` and `octaveChord` as data, the 6/5 among the `CHORDS`; `parts` takes a
  bass as it is (`spec.bass`). Study 57 realizes the complete RO (the book's prototypes among the realizations), its
  pentachords and tetrachords, and Bach's and Beethoven's modulating sequences, with the keys boxed.

- **follow** (`@kairotic/analysis` 0.8.0, discussion #204): a performer followed through a tree — Hz from `pitch~`,
  onsets from `onset~`, the tree from a tree box; out the written beat where they are, `[:note id]`, the `:cue` of the
  notes that have one (on the note, or caught up once if passed over), and at `stop` the take, which the tree box keeps
  only for you by default (`[:take … :work]` in the tree). Matching by pitch (an octave off still counts) and by
  expected time at the performer's tempo; wrong notes pass, skipped notes are skipped. `kairotic.follow` (pure, in the
  API as `api/follow-…`); `mei/with-note-ids`: a tree written without ids names its notes as takes point at them.
- **A tree box as a continuum** (discussion #217, Study 52 in the app): `(view :bN :continuum)` or ⇄ — between a
  roll and a score, time (as it sounded → as written), pitch (Hz → keys → staff) and glyph (stroke → head → value)
  each at a resolution that changes over the piece; `(continuum! :bN :dissolve)` and the other presets
  (`:written :proportional :tempered :graphic :mixed :crystallize`) or `{:res …}`, kept on the tree's root (history,
  MEI). Clef and key signature by Verovio, placed on the drawn staff. `kairotic.continuum` (events, project, svg).
- **Takes in the app** (discussion #289): `(keep-take! :bN take)` keeps a performance only for you by default, in
  this browser beside the work (as Learn's mappings), or `:work` in the tree; `(takes :bN)`, `(forget-take! :bN id)`,
  `(continuum! :bN {:take id})` shows one.
- **How strictly a line moves** (`@kairotic/cac` 0.2.2, `partimento.mjs`'s `line`; Study 56): beyond the two-part
  rules, a voice may be held to more of counterpoint's melodic ones — *moderate*, a leap of a 5th or more turns back
  by step; *strict*, leaps up to a 5th or the octave, turned back by step from a 4th, never two the same way. `parts`
  takes one for both upper voices or one each. Off by default (*free*: the counts of Studies 51 and 54 unchanged);
  Study 56's melody is moderate, its middle voice strict, and the number of melodies falls by one or two orders.
- **Takes** (discussion #289): several performances of one tree, on its root as `:takes [{:id :name :made :audio
  :when {note-id [onset dur]}}]` — note times only, with an optional reference to the audio; curves are derived.
  `kairotic.mei` writes them to MEI's performance module (`<performance>`/`<recording>`/`<when absolute
  data="#note">`, before `<body>`) and keeps them exactly in its EDN; a MEI from elsewhere with a performance is
  read into takes (the notes they point at get their `xml:id` as `:id`). `tree->line` takes `{:take id}`;
  `add-take`, `remove-take`, `take-of-line`, `promote-take` (a take as the line's own time) and `ensure-ids` (an
  `:id` for every note that begins a sound). The app's takes, kept "only for me" by default as Learn does, come with
  the continuum view.

- **Study 56 · figuring: a voice that allows a third, and the phrase closed by a cadence** (after trying it). Written
  for three, the melody and its figures are chosen in three parts: a note only where a middle voice can still be
  written under it to the end, and at each unit the likeliest chord such a voice can make with the chords before it,
  so a middle voice can always be written from the figures. The phrase ends with a perfect or imperfect cadence where
  the bass closes on ①; a deceptive or a half one only when chosen, the end of the bass made to fit. In three parts the
  cadence is a cadence: the last chord a 5/3 (never a 6), and from the dominant the leading tone goes up to the
  tonic and the 7th (④) down to ③, in either upper voice.

- **Saving files on claude.ai.** A page there may not start a download; the app now offers its files through the
  artifact's `downloads` capability, and the viewer confirms each one. A work exported as a file is saved as
  `.kairotic.zip` there (claude.ai allows zip, not .kairotic; it is a zip, and Open a file takes it as it is), so a work
  goes from the artifact to Kairotic Pages with its whole history, lines and sounds. The log of your requests to
  Claude is saved as `.jsonl.txt`; a recorded sound (.wav) cannot be saved on claude.ai, and it says so.

- **A long agent request no longer makes a wide box.** The box shows the start of its request (the whole of it on
  hover, in its help and in the Agents section).
- **adc~ on claude.ai says why it cannot listen.** A page on claude.ai may not use the microphone whatever the
  browser allows; instead of the browser's error, adc~ now says so and points to Kairotic Pages (where the same work
  listens: Share/Export carries it) or to recorded sound in a sample box.
- **Study 56 · figuring: the partimento turned round.** A bass without figures, a melody improvised over it on the
  keyboard, and the figures found as it goes — the rule of the octave, the melody's own dissonances, the dominant —
  with the schemata the two lines make, the cadences the bass offers counted ahead, and a middle voice written from
  the figures under the three-part rules (or where and why none can be). The melody is held to `partimento.mjs`'s
  two-part rules: a note played is taken, or corrected to the nearest that can be, and why.

- **MEI in the app** (discussion #217, phase 1 after Study 55). The kernel of Study 55 is a module of the core,
  `kairotic.mei`: a tree as MEI (mt/->mei's notation, `@tstamp.real`, `@dur.real` and `@vel` where a note has them,
  and one `<extMeta type="kairotic">` with the rest as EDN) and MEI as a tree, now with several voices, keys and meters
  written as `<keySig>`/`<meterSig>` elements, and MusicXML through Verovio. In the app: `(mei :bN)` and
  `(export-mei! :bN)` (a tree in free time is quantized first), `(import-mei!)` / `(import-mei! :bN)`, and a .mei or
  MusicXML file dropped on the patch becomes a tree box. **Quantize keeps where the notes really sounded**: each note's
  first piece has `:tstamp.real` and `:dur.real` (seconds, at the material's tempo; `[:real false]` leaves them out),
  and `(unquantize! :bN)` puts the notes back there (the roll's own edits keep the written times). Tests:
  `tests/cljs/mei.cljs`, and the tree box's MEI in `tests/views.mjs`.

- **A 6/4 resolves as a double appoggiatura** (`@kairotic/cac` 0.2.1, `partimento.mjs`; Study 54): over a held
  bass the 6/4 goes to the 5/3 with each voice down a step, the 6th to the 5th and the 4th to the 3rd, without the
  voices exchanging them. The Galant cadence takes the book's 6/(3) on ④ (ex. 3.21: a sixth chord with its bass
  doubled, chord `6`), which its prototype needs; its count rises again (the stepwise Romanesca: 2,246).

- **`@kairotic/rhythm` 0.3.0: more generators, and how far apart two rhythms are** (discussion #252). `chance k n
  [seed]` draws k onsets among n pulses, each bang another rhythm, the same seed the same rhythms in the same order;
  `homometric` gives the other rhythms with the same interval vector (not the same necklace turned or mirrored: the
  two flat rhythms of four in twelve), as a list of pulses; `swap` is Toussaint's swap distance between two rhythms —
  in the bar, around the circle, as necklaces at the best rotation, directed when they hold different numbers of
  onsets — with the Hamming distance beside it. All speak pulses, as `euclid` and `necklace` do.

- **`@kairotic/cac` 0.2.0: `partimento.mjs`**, the hard rules of tonal counterpoint over a given bass, shared:
  one voice (`schemata`, the two-part rules of Study 51) and two (`parts`, the three-part rules of Study 54), with
  the book's schemata, cadences and prototypes as data, beside `soft.mjs`, which weighs what they allow. Studies 51
  and 54 publish copies of it (their `schemata.mjs` and `parts.mjs` re-export it), and `tests/counterpoint.mjs`
  checks that the copies are the package's. Two parts get the minor-mode rules of three: over a dominant ⑦ is
  raised, a raised ⑥ goes on up to the raised ⑦, and a 7th may put off its resolution by one chord.

- **Study 54 · parts, the rules of three voices**: the 3rd of a chord is not doubled, nor the leading tone, and no
  false relation sounds between the upper voices; in minor the chord on the dominant is major (⑦ raised over a ⑤
  going to ① or ⑥, while a ⑤ passed in a sequence keeps the natural minor), and a raised ⑥ goes on up to the raised
  ⑦. A 7th may put off its resolution by one chord — the 7th of ② held into the 4th of the 6/4 or 5/4 over ⑤ —, so
  the Fifth Down Fourth Up closes with a compound or deceptive cadence too.

- **An agent's panel.** The presented controls of an agent's content show on the agent box itself, as those of a
  `patch` box do (Study 11): an instrument Claude built is played from outside without opening it. Claude is told
  to present the controls it builds; presenting or hiding them by hand in its content changes the panel too.
- **Study 55 · MEI** (discussion #217, its second study): the continuum of Study 52 deterministic and coherent
  between the tree and MEI. A line becomes a canonical tree of `kairotic.mt` (a note per measure it sounds in, tied
  on; free notes in Hz; the real times, loudness and glissando on its first piece; the resolutions, wires and
  electronics on the voice); its MEI is the app's `mt/->mei` with `@tstamp.real`, `@dur.real` and `@vel`, and one
  `<extMeta type="kairotic">` with the rest as EDN by `xml:id`. Tree → MEI → tree and MEI → tree → MEI are
  fixpoints (byte for byte) and the line comes back exactly; a MEI written elsewhere reads as its notation. Kernel
  `studies/55-mei/kairotic/meitree.cljs` (tested in the browser on the app's modules) and a page; Study 52's kernel
  takes a written name for a note's staff step (`spellName`).

- **`state`, `transition`, `instruction` and `region` leave the core** (breaking). They came from Study 1 — the
  temporal, conditional, opportune changes of state a work would be made of — but never had a behaviour: boxes with
  ports that did nothing. A layer of form (states, transitions with time windows and conditions, instructions for
  the performers, regions) is a discussion of its own, and will come back as a package once a study shows it.

- **The Agents section of the Claude panel** (issue #275). Every agent box of the work, through its embedded
  patches: its request, whether it is building, built or failed, who asked, whether its content was changed by hand,
  what Claude said it does, its line, and the log of its builds (each try sent back to Claude, the build, the error),
  which no longer goes to the REPL. Buttons open its line, build it again (`(rebuild-agent :bN)`: the same request,
  another answer, a new point of its line) and ask it for something else.

- **Agents you can read from outside** (issue #275). Claude now says what it built: a paragraph and a line per inlet
  and outlet (an ```agent block before the patch code), kept in the box's recipe. **?** on an agent box shows that
  agent's own description and ports before the page of the class, `(agent-info :bN)` returns them, and its ports say
  it on hover — and the ports of every class now say on hover what their help says of them. `agent-core`, put
  inside every agent by the engine, is internal: out of the class lists, Claude's catalog, the Help tab and the
  patch checks.

- **`@kairotic/rhythm` 0.2.0: making a rhythm apart from being one** (discussion #252). Pulses — ones and zeros — are
  the common tongue of the rhythm boxes, as Hz are of pitch. `euclid k n [rotation]` is now a generator with no view:
  a bang sends the pulses of a Euclidean rhythm. `necklace` is the rhythm box: it holds them, draws them, is their
  editor, measures them and writes them as a musical tree with pitches (the outlets, the right inlet, `bars` and
  `[:meter …]` `euclid` had are its own now): `euclid → necklace → tree`. Its measures gain the **Fourier
  coefficients** (`:fourier`, `:phases`, after Amiot and Milne: |f1| near 0 balanced, |f_k| largest when maximally
  even, the others periodicities), drawn as bars with the word `fourier`. Breaking for patches that took a tree from
  `euclid`: put a `necklace` between them.
- **The `agent` box** (issue #269, after Study 53 and discussion #256). Its request is its text,
  `agent "harmonize this melody in four parts"`, and Claude builds its content with the classes the work knows,
  checked as the Claude tab checks a patch, with up to three tries (a patch that fails goes back with its errors).
  The content is a line of its own (`agent b3`): double-click opens it in its tab, each build is one more point
  of it, and once built it plays with no call to Claude. Its ports are the content's and one more of each, last:
  a message to the last inlet (a string or `[:ask "…"]`) is a new request, so a patch can ask it
  asynchronously, and the last outlet says `:building`, `:built` or `[:error "…"]`. Whoever asks pays: who writes
  the text, or whose patch sends the message (never a jam's). One build at a time per box, and a request equal to
  the one that built it is not sent again. `(ask-agent :bN ["…"])`, `(agent-info :bN)`.

- **`@kairotic/cac` 0.1.1 and `@kairotic/rhythm` 0.1.1**, the first versions published through their trusted
  publisher (0.1.0 went to npm by hand). `publish-packages.yml` no longer fails on a tag whose version is already on
  npm: it says so and ends green.

- **`@kairotic/cac`: composition assisted by computer.** The engines that write music with you leave the views:
  `comes` moves from `@kairotic/theory` (0.14.0: `pcclock`, `fourier`, `tonnetz`) to the new `@kairotic/cac` 0.1.0,
  with the kernels every engine shares — `counterpoint.mjs`, `mirror.mjs`, `soft.mjs` (the page's copy now under
  `kairotic/packages/cac/`). Writing `comes` brings the new package; works that already carry theory with `comes`
  inside keep their copy. The place for the next engines of discussion #172 (the futuribles, partimento, the
  realization of schemata). `tests/counterpoint.mjs` reads the kernels there.

- **`@kairotic/rhythm`, a package for rhythm as geometry** (discussion #252): `euclid` moves there from
  `@kairotic/theory` (0.13.0 without it; writing `euclid` brings the new package), beside `necklace`. A package
  travels as one component box, and `@kairotic/theory` with both would have passed the 100 000 characters a code
  box keeps (its source was cut and did not compile): that limit is now 250 000.

- **`necklace`: a cyclic rhythm and its geometry** (discussion #252, `@kairotic/rhythm` 0.1.0). k onsets among n
  pulses around a circle — the object of `pcclock`, now for time —, measured as Toussaint does: the interval vector,
  evenness as the sum of chords (Block and Douthett; the rumba less even than the bossa nova, where arcs see them
  equal), `:even` against the Euclidean rhythm, deep (the bembé, as the diatonic scale), flat, axes of mirror
  symmetry (drawn), the longest gap, rhythmic oddity and the rotation of E(k,n) it is. It takes pulses (`euclid`'s
  right outlet), intervals (`[3 3 2]`), box notation (`"x..x..x."`), an `:rtm` map or a tree; pressing a pulse adds
  or takes away an onset, `:complement`, `[:rotate 1]`, `[:n 12]`. Its outlets 0–2 are `euclid`'s (tree, `:rtm`
  map, pulses) and its right inlet takes pitches the same way; the measures go out on outlet 3. Help, README,
  assistant, tests in `tests/theory.mjs`.
- **One way to weigh decisions: `@kairotic/theory`'s `soft.mjs`** (0.13.0). The soft rules of Studies 38–42 —
  what a candidate costs by the shape of its line and by the vertical it makes, each rule by its id and weight, and
  the engine's softmax of −cost / temperature — are now one module, exported once for every engine: the comes box
  weighs with it (adding its own two rules, the mode and the imitation; its fans and its canons are the same as
  before, note for note and cost for cost), and the studies' engines and the agents Claude builds use it. The tests
  check that the comes box's weights are the module's and that Studies 50 and 51 weigh as it does.
- **Study 54 · parts**: a given bass realized in three parts — a schema of chapter 2 of IJzerman's book
  (Fauxbourdon, Monte, 7–6 Fauxbourdon, stepwise Romanesca, Fifth Down Fourth Up, Tied Bass) closed by a cadence of
  chapter 3 (simple, compound 6/4 or 5/4, Galant, deceptive, half). Each upper voice under Study 51's rules against
  the bass, the upper voices under their own (the 4th a consonance there), the chords as which intervals sound;
  counted exactly, drawn uniformly or by the engine. Kernel `studies/54-parts/kairotic/parts.mjs` with its tests
  (Node and browser) and a page.

- **Study 53 · harmonize** (discussion #256, its first study): an `agent` box — given a melody and a request, Claude
  builds a harmonizer inside it as a sub-patch that can be opened, edited and run again without Claude (the request
  and the melody kept as its recipe). It builds with the study's boxes and writes a `code` box or a class of its own in
  `:defs` (an Alberti bass) for what none of them does; a failing patch goes back to Claude with its error. `bass` is
  Study 51 turned upside down (the melody given, the bass written under it by the same rules, plus ① to begin, ⑤–① and
  half cadences, its futures counted, the engine with three soft rules of style); `inner` realizes the figures in four
  parts by the rule of the octave, with the cadential 6/4, without parallels. Kernels
  `studies/53-harmonize/kairotic/harmonize.mjs` and `agent.mjs` with their tests (Node and browser), the page in
  ClojureScript tested with a scripted Claude.

- **Study 52 · continuum: the start of the staff by Verovio.** The treble clef, the key signature (two sharps in D)
  and the meter are engraved by Verovio and scaled onto the staff, where the clef used to float off it; the meter
  shows as much as time is metric at the start. Without Verovio the key signature is drawn by the page.

- **One box, `comes`, for the canon and its mirrors** (`@kairotic/theory` 0.12.0; breaking, for 0.3.0). As Study 50
  found, the comes is a reader of the dux at a **speed**: `comes` reads it at 1 (a canon), `comes 0.5` twice as
  slow (an augmentation), `comes -1` backwards (a crab, written from both ends to the middle, or played live beat by
  beat as Study 46 plays it); `inverted` turns it upside down (an inversion, or with −1 a table canon). The box
  `cancrizans` is gone, with no alias: its engine is the backwards half of `comes`. The words `inversion`,
  `augmentation` and `table` and the messages `[:transform …]` and `[:table …]` give way to `speed`, `inverted`,
  `[:speed -1]` and `[:inverted true]`; the numbers in the box's text begin with the speed
  (`comes [system] [mode] [speed 1] [k -7] [d 3] …`), and `bars 0` is the relation's own length (8 forwards, 6
  backwards). Five outlets for every speed: the Hz of both voices, their voice ids, the futuribles, where the work
  is, and the finished work as a musical tree for a `tree` box (forwards too, now) — backwards the patterns for
  `pbind` are gone: the help plays the crab from its tree with `mt play`. Its help has the canon, live, the crab and
  the crab live as four steps; the assistant knows it.

- **`euclid`: rhythm as geometry begins** (discussion #252, `@kairotic/theory` 0.11.0). A Euclidean rhythm by
  Bjorklund's algorithm, after Toussaint: `euclid 3 8` the tresillo, `5 8` the cinquillo, `5 16` a rotation of the
  bossa nova, `7 12` the bembé. Drawn as a necklace (the pulses around a circle, the onsets a polygon); pressing a
  pulse makes the rhythm start there. Rhythm apart from pitch: it sends a musical tree for a `tree` box — a bar of
  n pulses (4/4 for 8 or 16, 12/8 for 12, n/8 up to 12, else n/16, or `[:meter …]`) with an `:rtm` whose shares are
  the intervals between onsets —, the `:rtm` map alone (outlet 1), to merge with any map of pitches elsewhere, and
  the pulses as ones and zeros (outlet 2). Its right inlet (cold) gives the pitches the notes take in turn, starting
  again when they run out (talea and color; with `bars` the color goes on from bar to bar): a keyboard's keys in
  Hz (MIDI with `midi`), a melody string, a map with `:pitches` or `:pitch`, a pattern of `comes` or `cancrizans`.
  `[:k 5]`, `[:n 16]`, `[:rotation 2]`, `[:bars 4]`, `[:meter "3/4"]` (or a map) change it. Help with a lesson,
  the assistant knows it, tests in `tests/theory.mjs`.
- **The claude.ai artifact as a thin shell.** `site/build.mjs` makes a third edition, `_app/`, published to npm as
  `@kairotic/app` (tag `app-vX.Y.Z`, version in `app/package.json`): the app as built for claude.ai plus
  `sources.mjs`, every file the page fetches (index.html, the `.cljs`) as strings. The artifact becomes
  `site/shell.html`, which imports `@kairotic/app@latest` from jsDelivr, pins the version it gets, sets a `<base>` at
  the package (so the app's `.mjs`, CodeMirror, the packages and the ring~ worklet come from there) and answers the
  app's `fetch` from `sources.mjs` — a page on claude.ai may import modules from jsDelivr but not fetch files there.
  The app is unchanged, and the artifact no longer needs republishing when it changes. Tested on claude.ai with the
  package simulated by the artifact's own files.

- **Study 52 · continuum** (discussion #217, its first study): one line of events drawn at a resolution per axis —
  time (proportional → metric), pitch (Hz → a semitone grid → the staff, spelled in the key), glyph (a stroke → a
  head with a duration line → a note value) — each changing over time, so a phrase can begin written and dissolve
  into proportional notation and strokes over the same data. Live electronics wired to its notes: rigid (on the
  note; a note left out caught up at the next) or elastic (expected from the performer's last note; the performer
  leads and the electronics wait up to a tolerance, or the electronics lead and the performer follows). One
  follower decides offline (simulated performers) and live (a key per note); the electronics are a faust~. Kernel
  `studies/52-continuum/kairotic/continuum.mjs` with its tests (Node and browser) and a page in ClojureScript.

- **Study 51 · schemata**: a given bass realized in two parts, as a partimento is — the schemata of chapter 1 of
  Job IJzerman's *Harmony, Counterpoint, Partimento* as data (parallel 3rds and 6ths, 3–6, Third Down Second Up,
  7–6, 2–3, Fifth Down Fourth Up 7–3, Tied Bass 2–6), in any key. The upper voice is written unit by unit under the
  rules of two-part realization (suspensions prepared and resolved, passing tones, melodic minor); the realizations
  are counted exactly with the figures and without them, the book's prototypes are realizations of their schemata
  and close as the book names it, and the page lets the voice be written by hand, each next note with its futures.
  Kernel `studies/51-schemata/kairotic/schemata.mjs` with its tests (Node and browser) and a page.
- **The soft rules in JavaScript** (`kairotic/soft.mjs` in Studies 50 and 51): the melodic contour after Bach and
  the motion between the voices of Studies 38–42, ported from canon.cljs with the same weights, and their engine (a
  softmax of −cost / temperature). Drawn uniformly, a work leaps because most works do; the engine draws the
  stepwise ones. Study 51 chooses note by note and shows each next note's cost; Study 50 weighs whole works (a crab
  is not written forwards). A hemiola leaps by its nature: none of its 7,794 works has more than 4 steps in 9 moves.
- **Study 51 counts figurings**: realizations with the same figures on the strong units are the same music (an
  octave away, the bar divided otherwise). With the book's figures each schema has one figuring; without them, from
  1,102 (Fifth Down Fourth Up) to millions. "Another figuring" draws one among them, realized by the engine.

- **Study 50 · lines** (discussion #248): counterpoint between two timed lines, whatever their relation in time.
  The comes is a reader of the dux at a signed speed p/q; the lines are spelled on the finest lattice both fall on
  and Study 42's rules are asked unit by unit. A canon, an inversion, an augmentation, a crab and a table canon
  count exactly as Studies 41–43 counted them; the order of writing follows from the relation (forwards, from both
  ends, or — for a crab in augmentation — from both ends meeting off the middle). New: hemiola (⅔), sesquialtera
  (3/2), diminution (2, which needs a free last note of the comes), crab in augmentation (−½), crab in hemiola (−⅔,
  only at the unison). Kernel `studies/50-lines/kairotic/lines.mjs` with its tests (Node and browser) and a page.

- **A local work begins empty.** Starting locally no longer opens the example work: the patch and the history are
  empty, the first gesture is the root, and the history pane offers "Start with the example work" (as an empty solo
  work or room already did).

- **Docs, tutorials and the assistant follow the last changes.** The guide (EN/ES) and *Musical trees* (`docs/mt`)
  present `quantize` beside `quantize!`; *Writing a component* documents `:about` and `:args` in `:help`; the READMEs
  of `@kairotic/theory` (pitches in Hz, `midi`, `:clear`) and `@kairotic/analysis` (`transcribe` → `quantize`). The
  tutorials send trees to tree boxes instead of a freqt shown as a score (*A motif and its transformations*, *Names
  and keys* in *One, two, tree*, and *A work as a tree*, where the tree box is its own score and the dashed line of
  edits is gone), mention `quantize` for a freqt's drawing, and write `pcclock midi`, `fourier midi`, `tonnetz midi`
  in *Harmony as geometry* — in their Markdown sources this time (the catalog is built from them: the change of
  #242 to the catalog alone would have been lost at the next build). The in-app assistant knows `quantize`, that
  trees go to tree boxes, the Hz/`midi` convention, `comes` and `cancrizans`, and that orders are keywords.

- **`mt` speaks as the heads do.** `mt canon d 2 k P5 speed 0.5 inversion`: the comes d beats later, k away
  (semitones or an interval name, as `mt transpose`), at a speed — 0.5 twice as slow (an augmentation canon), 2
  twice as fast, −1 backwards (a crab) — and upside down; `mt canon 2 7` stays. `mt play speed 0.5` (or `msg :speed
  -1`, the tree backwards) plays at a speed: the reader of a tree on its own clock, as a reader on a ring follows
  its head; a `reader` moved by positions reads the tree box instead (what sounds where it is, Hz and ids, an empty
  list where nothing does). There is no writer of trees: writing in time into measures is quantizing, which
  `record` / `transcribe` → `freqt` → `quantize!` do in view. Tests in `tests/cljs/mt.cljs`.

- **`quantize`: free time written in measures, as a box.** What `transcribe` or a drawing left in a `freqt` (its
  second outlet on the right inlet), or a tree in free time on the left (a measured one is made free first), becomes
  a measured tree — measures, tuplets, ties, grace notes, voices — for a `tree` box. It is manual: options come as
  messages and are kept (`[:meter "3/4"]`, `[:meters …]`, `[:divs [1 2 3 4]]`, `[:merge []]`, `[:legato 0.25]`,
  `[:chord 0.04]`, `[:voices 1]`, `[:grace false]`, `[:key "eb"]`, `[:tempo 72]`, `[:time :track]`, a map of
  them, `[:meter nil]`, `:reset`), and only a bang quantizes and sends — a tree into a tree box is an event of the
  work's history. Its second outlet says what it found (`{:bars :meter :tempo :notes :voices}`). It is the same
  quantization a `freqt` shown as a score uses, which stays as a preview. Help patch (a phrase played freely, in
  4/4 and in 3/4; then from your voice through `transcribe`), and `transcribe`'s help points to it. Tests in
  `tests/views.mjs`.

- **Pitches in Hz, MIDI with `midi`; trees into `tree` boxes** (breaking; `@kairotic/theory` 0.10.0).
  - `pcclock`, `fourier` and `tonnetz` take Hz by default, as `keyboard`, `midiin`, `player` and `pitch~` send them
    (0 Hz, a silence, is nothing), and MIDI (or 0…11) with the word `midi` — as `comes`, `cancrizans` and `realize~`
    already did. A chroma (12 values between 0 and 1) is taken as it is. Their help patches, which send MIDI
    messages, now write `pcclock midi`, `fourier midi`, `tonnetz midi`; so does the tutorial on pitch-class sets.
  - Boxes that give music as a tree send it to a `tree` box in their help patches, which shows it as a score: the
    help of `tree` (through `mt transpose 7` into a second tree), of `mt`, and of `cancrizans` (its outlet 4).
    `freqt` stays for what has no musical form yet — strokes of frequency over time (`transcribe`, `record`, drawing),
    `render`'s time maps — and its own help still shows it as the viewer of a tree.
  - `cancrizans live` sends its score twice a crab — at the middle what is left to read, and the whole crab at the
    end — instead of at every beat read, since a tree written into a tree box is an event of the work's history.

- **A faust~ in a loop of a ring~ runs inside it** (Study 49 in the app). `reader~ → faust~ → writer~`, all on one
  ring~: the engine sees the loop (every tick, after the nodes are fed) and sends the faust~'s compiled bytes to the
  ring's node, where they run one sample at a time in the writer's slot, hearing those readers; the line from the
  faust~ to the writer~ is taken away, so nothing arrives twice. The loop is exact at any d (a string, a comb). The
  faust~ keeps its own node for whatever else it feeds, and its parameters (messages, sliders) reach its copy in
  the ring. Not a polyphonic faust~. Tests: `tests/ringcore.mjs` (+3) and `tests/ringaudio.mjs` (folded, the level,
  a parameter, unfolded).

- **Help pages for boxes with many options.** A help entry can now carry `:about`, an introduction in short paragraphs
  (bold, `code`), shown first, with the box's whole description folded below it ("Everything it does"), and `:args`,
  what each argument does, as a third column of the Arguments table (and in the reference). `comes` and `cancrizans`
  use them: what the box is, the two ways to play, the system and its mode, how the comes imitates, what comes out;
  each argument explained; their messages ordered (playing, then changing the canon, then chance) and complete.

- **`comes` and `cancrizans`: the system and its mode, named as such** (`@kairotic/theory` 0.9.2). The box's words
  were `[mode] [system]`, and a system written in the place of the mode (`comes pentatonic`) was quietly taken as a
  system — so `mode` did not always name a mode, and a mode the system does not have (`comes pentatonic dorian`)
  was quietly replaced by its first one. Now the words name the system and one of its modes in any order (`comes
  dorian`, `comes pentatonic penta-A`, `comes penta-A pentatonic`), the usage reads `[system] [mode]`, a mode the
  system does not have is said (`dorian is not a mode of pentatonic (penta-C, penta-A, penta-D): penta-C`, in the box
  and as `:note` in its report), the reports carry `:system` and `:mode`, and a key outside the scale is "not a note
  of the system (pentatonic)" rather than "of the mode" (a mode is a final, a tenor and a range over the system's
  scale, not a scale of its own).

- **Orders are keywords only.** Since `msg` is read as Clojure (#197) a word without its colon is a name, and an
  order was still also matched as a string in 14 boxes (`#{:clear "clear"}`): a string that came as data was taken
  for an order — `serial` could not send the line `"open"` or `"close"` to a board, `edn` could not hold `"clear"`,
  `fetch` took `"get"` or `"refresh"`. Now only the keyword is the order, and a string is always data: `comes`
  (`:end :reset :back :engine :hold`), `cancrizans` (`:reset :back :engine`), `pcclock`, `fourier`, `tonnetz`, `midiin`,
  `midiout`, `edn`, `fetch` (`:clear`, `:bang`, `:refresh`, `[:get …]`, `[:fetch …]`), `serial` (`:open :close`),
  `pulse` (`:start :stop`, `[:bpm n]`), `scale` and `realize~` (`:learn`, `[:learn :off]`), `faust~` (`[:gain v]`),
  and the core's `:clear`/`:flush` of transducer boxes and the `:clear` of a sub-patch's state. `tests/keywords.mjs`
  (in CI) checks that no component matches an order as a string again; data sets (a tree's `:every`, a pattern's
  rests, a page's mode in its URL) stay. Packages: `@kairotic/analysis` 0.7.5, `controls` 0.2.3, `data` 0.1.4, `io`
  0.2.4, `net` 0.1.3, `theory` 0.9.1.

- **Study 49 · insert**: a Faust DSP in the feedback of a ring of sound, inside the same node. The page compiles the
  code (faustwasm) and sends its WebAssembly module to the worklet that holds the span; there it is instantiated
  (its math imports, its memory laid out as faustwasm lays it) and runs one sample at a time (`compute(1)`) between
  what a reader sends, times feed, and what the writer writes — so the loop is exact at any d. A plucked string is a
  ring whose d is its period; `outside` makes the feedback wait a block, as through other boxes. Presets: tape echo,
  dub, spiral, string, comb. `studies/49-insert/` (core `insertcore.mjs` with `tests/core.mjs`, 6, also in Node;
  `tests/page.html` with real Faust). The studies' runner waits up to 120 s for a page.

- **Every reader reads alike** (breaking). `reader` and `reader~` take a position in the units of their buffer —
  the X axis of a canvas (Y with `y`), the time of a freqt, the seconds of a sample, a ring or a ring~ — or, with
  `norm`, from 0 to 1; along a stroke (`path`) it is always 0…1. Before, `reader~` read a canvas, freqt or sample
  only from 0 to 1: a `phasor~` straight into a `reader~` is now `reader~ norm`. The words of a head on a ring
  (`d`, `speed`, `jump`) are the same for both; the help patches, the guides and the tests say `reader~ norm` where
  a phasor~ drives it.

- **`comes` and `cancrizans live` sound as a keyboard or a player does** (breaking; `@kairotic/theory` 0.9.0). Both
  voices go out together on the left — the dux as played or corrected, and the comes (or your note and the box's
  answer) — after their voice ids on the second outlet, so one `synth~` (0→0, 1→1) or a polyphonic `faust~` plays
  them, as with `keyboard`, `midiin` and `player`. A voice's id is where its note was struck: a note held over the
  beat keeps it and goes on sounding, a note struck again (even the same) is struck again. Before, `comes` sent the
  comes on 0 and the dux on 1, each a list of Hz without ids (two `synth~` were needed, and one alone played only
  the last line it got); `cancrizans live` sent only its own answer, and the score to read as a pattern on 1 (now the
  tree on outlet 4 only). Both also take a player's event (`:hz`, a list) as a note, beside `:freq` (midiin, oscin).
  The help patches play both voices on one `synth~`. Text: `:clear` with its colon in the help of `pcclock`,
  `fourier`, `midiin` and `midiout` (`@kairotic/io` 0.2.3).

- **ring~, writer~, and reader~ on a ring~** (the heads with sound in the app; Study 48's core). `ring~ [seconds]`
  keeps the last seconds of the sound on its left (with nothing there its own head does not write). One
  AudioWorklet node per ring~ (`core/kairotic/ringcore.mjs`) holds the buffer and up to 8 heads: the `writer~` and
  `reader~` boxes on its right outlet take a slot there, so they share the buffer and a feedback inside the ring is
  exact. `reader~` on a ring~ follows its head without a position signal (`reader~ d 1 speed 0.5`; `msg :d`,
  `:speed`, `:jump`, `:gain`; a new d glides or seeks with a crossfade) or reads at a position signal (seconds,
  `norm` for 0…1). `writer~ [ovr|mix [keep]] [jump s] [norm]` (sound · buffer · position) writes as a tape head, at
  a position signal or at the ring's head; `:rec t` / `:ovr t`, `:stop`. Tests: `tests/ringcore.mjs` (the core sample by
  sample, in Node and from the app's tests) and `tests/ringaudio.mjs` (in the app, with sound). Readers and `norm`:
  `reader norm` on a canvas or freqt reads 0…1 along its axis (reader~ always read them so); `norm`, `d`, `speed`,
  `jump` are never taken for a stroke's name (`reader~ path norm`) nor, in reader~, for a count of voices.

- **ring, writer, and reader on a ring** (the heads of Study 47 in the app, messages first; discussion "Heads on a
  span of time"). `ring [seconds]` keeps the messages of the last seconds, each at its time (from its first
  message); its write head goes round as a tape head, so what is older than one turn is gone; `:clear`, `[:data]`.
  Its right outlet is the buffer, and says `:start` when its time starts. A `reader` on it is a head of its own,
  two ways: it **follows** (`reader d 1`, `msg :d 1`; then `speed`: first the distance, then the speed — a canon, a
  delay, an augmentation, backwards), moving on the engine's clock and sending each value at the instant it meets
  it; or it is **moved** by numbers on its left (a ramp, a counter; `norm` for 0…1), sending what it crosses either
  way, a move larger than its `jump` a seek. A `writer` (what to write · the ring's buffer · a position) writes where
  it is, from any source — without a position, where the ring's head is —, erasing what it passes (`ovr`, silence
  too) or leaving it (`mix`); `:rec t` / `:ovr t` send it to t at speed 1. A reader into a writer on the same ring is
  feedback: a round. The model is `core/kairotic/span.cljs` (pure); the boxes are `core/kairotic/ring.cljs` and the
  reader in `components.cljs`. Tests: `tests/cljs/ring.cljs` (a small engine runs the heads in time) and
  `tests/ring.mjs` (in the app, with ▶).
- **`cancrizans` as a score, and the `html` box shows lists as tables** (`@kairotic/theory` 0.8.0). A fifth outlet
  sends the crab as a musical tree, for a `freqt` shown as a score: when the work closes, both voices; live, from the
  middle what is left of your line to read (the beats already read as rests, so the bar stays where it was), and at
  the end the whole crab. The `html` box shows a list of maps in a hole as a table (a row each, a column per key), and
  keeps anything else that reaches it — a number, a list — as the value `:in` (`:$in`): the futuribles of `comes` or
  `cancrizans` straight into a table. The help of `cancrizans live` shows both: an `html` with the beat, the phase, the
  ways left and the futuribles (with `:end`, what the box will answer), and the score to read. The score to read was
  checked: it is the rest of your line, the first note the last end of your line the box wrote (with an odd number of
  beats the middle note is shared, the box playing it with you an octave below); the help now says so.

- **`comes` and `cancrizans`: the help with keywords, and two voices heard** (`@kairotic/theory` 0.7.1). The help
  of `cancrizans` still sent `msg engine`, which since `msg` is read as Clojure is a name and does nothing: now
  `msg :engine`, and the orders written with their colon in both boxes' help, `:doc` and README (`:engine`,
  `:back`, `:reset`, `:hold`, `:end`). In the example the dux and the comes each have their own `synth~` (with one
  the second player's note took the place of the first's, and only one voice was heard), and in the live step your
  keyboard sounds on a `synth~` of its own beside the box's answers.

- **Study 48 · heads~**: Study 47's heads with sound. A span of samples (a ring~, or a fixed work) and heads, each a
  head of its own: writers are tape heads — they write what they listen to (the input, or a reader times its feed)
  on every sample they pass, silence too, replacing (`ovr`) or keeping what was there times `keep` (`mix`); readers
  sound where they are, following a writer (d, then speed: pitch as well as time), on a clock, a signal or by hand,
  a new d gliding or, beyond the jump, seeking with a crossfade. `:rec t` / `:ovr t`. Presets: canon, canon in
  three, augmentation (an octave down), reverse delay, a palindrome in sound from both ends, scrubbing by hand, a
  writer on a signal (wow), a round (feedback), an eraser. The core (`studies/48-heads-audio/kairotic/headscore.mjs`,
  JS, in an AudioWorklet) has `tests/core.mjs` (23, also in Node); the page is ClojureScript, with `tests/page.html`.
- **Systems in `comes` and `cancrizans`** (`@kairotic/theory` 0.7.0, Study 42 in the app): the scale, its tuning
  and its rules as data. `comes pentatonic`, `cancrizans septimal31`, `comes penta-A pentatonic`, or on the way
  `[:system :meantone]` or an EDN map `[:system {…}]`: the modes, the distances at which the comes may imitate (an
  octave below is the system's period) and the tuning come with the system. A key is taken as the nearest note of
  the system (within a quarter of a tone or so), and the notes out are tuned (Hz, or MIDI with a fraction). Fixed:
  `cancrizans` lost the mode written in its text (`cancrizans hypodorian` played dorian).

- **Study 47 · heads**: canons and rings as one model — a span of time (a ring, or a fixed work) and heads that
  write and read it, each a head of its own. Writers write where they are (replacing, or mixing); readers send what
  they cross, either way, with a jump that is a seek; a head's position comes from a clock (start and speed), a hand,
  a signal (a clock moved by a slow wave), or following a writer (first the distance, then the speed). A writer
  writes what it listens to — the keys, or what a reader sends (feedback) —; still, it replaces what was written where
  it is (a chord stays); a move larger than its jump is a seek; `:rec t` / `:ovr t` send it to t at speed 1. Presets:
  canon, canon in three, augmentation, reverse delay, a palindrome written from both ends, a reader by hand, a writer
  on a signal, a round. The model is pure ClojureScript
  (`studies/47-heads/kairotic/heads.cljs`), with `tests/heads.cljs` and `tests/page.html`.
- **`comes`: a temperature and a seed** (`@kairotic/theory` 0.6.0), as `cancrizans live` has: `temp` (`[:temp 1.5]`)
  draws the comes among its candidates when the imitation is below 1, and in `engine` the dux among the futuribles
  (by their score), with the box's own seed (`seed`, `[:seed 7]`; reset starts the same game again). At 0, the
  default, nothing changes: the comes is the one the futuribles say (`:comes`).

- **`cancrizans live`** (`@kairotic/theory` 0.5.0, Study 46 in the app): the crab played beat by beat. In the
  first half your note (or the nearest that can close the crab) and, at the same beat, the box's answer — the end
  of your own line, written ahead, the notes that leave more futures first; a cue two beats before the middle; at
  the middle the rest of your line goes out as the score to read (a pattern), and in the second half the box plays
  your first half backwards while you read it, a note not read as written said as a deviation. Its futuribles
  (outlet 2) say for each note what the box will answer at the end of your line (`:end`): at temperature 0 (the
  default) exactly that; with `temp` (or `[:temp 2]`) the box draws among its answers, and among your notes when it
  plays for you, with its own seed (`seed`, `[:seed 7]`; reset starts the same game again). A `loadbang` counts the futures before the first note (the help shows it). On a pulse (the new
  right inlet) the beat goes on and the box plays for you when you do not; without one, a note is a beat. Study 46
  plays on Study 43's kernels as they are now (a test keeps them so).

- **Study 46 in ClojureScript**, as the other studies: the game (`studies/46-crab-live/kairotic/live.cljs`, pure: a
  game is a map, each move returns the next) and the page (inline, as in Study 43) are ClojureScript; Study 43's
  kernel (`kernel.mjs`, `mirror.mjs`) and the sound stay JS, as in Studies 38–43. Tests: `tests/live.cljs` (18)
  and `tests/page.html`.

- **Study 46 · crab live**: a crab canon played live, on Study 43's kernel. In the first half you choose your note
  among the ones that can still close the crab, and the engine answers at the same beat with the end of your own line
  (written ahead on the score); at the middle the rest of your line comes out as a score to read, and in the second
  half the engine plays your first half backwards. In 2/2 or 3/2 (the crabs counted without blocking the page). By turns or on a pulse (the engine plays your note if you don't);
  crab or table canon; no score following yet. The game is pure (`studies/46-crab-live/kairotic/live.mjs`): 18 tests
  (also in Node) and 25 on the page.

- **`comes` inverted or augmented, and `cancrizans`** (`@kairotic/theory` 0.4.0, Study 43): `comes inversion` plays
  the comes upside down about an axis (`[:axis 62]`, the final by default) and `comes augmentation` twice as slow
  (a strict canon, six bars at most: its futures still counted); `[:transform …]` changes it on the way. The new
  box **`cancrizans`** writes a crab canon (with `table`, a table canon: a musical ambigram) by turns from both ends
  to the middle — the note at the start, then the one at the end —, its futuribles the ways to close the work, and
  sends both voices as patterns when it closes. `counterpoint.mjs` carries Study 43's kernel (the systems, the comes
  inverted or augmented); `mirror.mjs` is Study 43's mirror kernel. Study 43's kernel learns the comes's
  transformation (`spec.transform`), checked against the mirror kernel.
- **Study 45 · ring~**: Study 44's ring for sound. A circular buffer of audio in an AudioWorklet keeps the last
  seconds; the read head is d behind the write head, and the study compares how it moves when d changes: **tape**
  (glides at a rate: the pitch changes, and above 1 the head goes backwards), **seek** (jumps with a crossfade) and
  **both** (glides small changes, jumps large ones). Also **freeze** (a looper), feedback, mix, cubic or linear
  interpolation. Sources: a phrase that loops, the keys, the microphone. The DSP is a pure module
  (`studies/45-ring-audio/kairotic/ringcore.mjs`) with 21 sample-by-sample tests (`tests/core.html`, and in Node);
  `tests/page.html` runs the page with real sound.

- **`print` with a label, and `format`.** `print out0` writes `out0: 60` in the REPL (everything after `print` is
  its label; without one, `print: 60`), so two prints say which is which — the help patch of `dispatch` now says by
  which outlet each note went. The REPL writes a string as it is and anything else as EDN, the same with the engine
  running or not (it used to quote strings only while it ran). **`format`** joins the Clojure boxes, as
  `clojure.core/format` (Java's printf) for what a patch needs: `%s`, `%d`, `%.2f`/`%f`, `%e`, `%x`, `%%`, `%n`,
  widths (`%5.1f`, `%-8s`, `%03d`); `format "%.1f Hz"` takes the message, `apply format "%s Hz · %.1f dB"` a list,
  and `partial format "…"` travels as a function. Help patch of `print`, guide (EN/ES), tests.

- **Study 44 · ring**: a circular buffer of messages in time, for a delay that changes while it plays. It keeps the
  last seconds from its first message (or `:clear`) and forgets what is older. Three readings side by side, to choose
  the `ring` box's: **pipe** (each message d after it came in, with the d it had then), **tape** (a read head d behind
  sends what it crosses, either way; a jump of d is a seek) and **tap** (what was there d ago, held or interpolated).
  Model `studies/44-ring/kairotic/ring.cljs` (pure), page with keys, a gliding value, the ring drawn with its two heads,
  sound as a canon; tests `tests/model.html` and `tests/page.html`.

- **Study 43 · mirrors** (#172, #192): canons by transformation, the transformation as data — canon, inversion
  about an axis, augmentation, crab (retrograde) and table canon (retrograde inversion, a musical ambigram). A crab or
  a table canon is written from both ends to the middle, and its futuribles are the ways to close it there. A
  generic kernel (`mirror.mjs`) asks Study 42's rules at every time whose window of notes is known, in any order of
  writing, and counts exactly over the notes that still bear on a time not asked; forwards it counts what Study 42
  counts. The page writes a crab's step in two clicks (the note at the start, then the one at the end) and turns the
  page: mirrored for a crab, upside down for a table canon.

- **Study 42: the canon in the system.** A system says at which distances the comes may imitate and to which
  inversions the counterpoint may be asked to stand (`:canon {:at [-7 7 0 -4 4 -3 3] :invertible [8 10 12]}`); the
  page offers those. The septimal system imitates at the harmonic seventh too; the pentatonic inverts at the period
  and two steps more.
- **Orders written with their colon everywhere.** After `msg` began to be read as Clojure (#197), the help tables
  wrote the orders as keywords, but the descriptions of inlets, the `:doc` of boxes, the guide and the tutorials still
  wrote some bare (`0 or stop`, `reset: back to the minimum`, `rec starts, stop ends`, click `start`), which `msg stop`
  no longer does. Now `:stop`, `:start`, `:reset`, `:rec t`, `:ovr t`, `:clear`, `:learn :off`, `:depth n`,
  `:seek p`, `:open`/`:close`, `:bpm n`, `comes`' `:hold` `:end` `:engine` `:back`, and `draw`'s
  `:circle … :accent :hit …`. Text only; the packages whose help changed are bumped so the page shows it:
  `@kairotic/analysis` 0.7.4, `controls` 0.2.2, `data` 0.1.3, `io` 0.2.2, `net` 0.1.2, `theory` 0.3.1.
- **`dispatch`: a message to one of several outlets.** `dispatch n` has n outlets, numbered from 0 as every port is;
  the right inlet chooses the way: a number k (outlet k), `nil` or `false` (closed), `true` (outlet 0: `dispatch 1` is a
  gate), or a function that chooses for each message — a map (`{60 0 64 1}`), a keyword (`:to`, the way written in
  the event), a name or a form (`even?`, `(comp …)`) — where `nil` lets the message through nowhere; a set lets its
  members through outlet 0. It covers Max's gate, spigot and route in one box. The selector can be written after n
  (`dispatch 2 {60 0 64 1}`). Help patch, guide (EN/ES), tests in `tests/cljs/corefns.cljs`.

- **A `msg` is read as Clojure** (breaking). What a `msg` box sends is what is written in it, as EDN:
  - **keywords with their colon**: `msg :stop`, `msg :rec 4`, `msg :circle 40 40 10 :accent :hit :sun`;
  - **any other word is a name** (a symbol): `msg inc` is the function `inc` where a box takes one (into the inlet of
    `inc` in `map inc`, it changes the function); free text stays a name with its whole text — a note `e4`, a ratio
    `6/5`, `+7`, a URL, `github:…`, an OSC address — and the boxes that read such text (`sample`, `fetch`, `shift~`,
    `oscout`, `presets`, notes and intervals) take names too;
  - `true`, `false`, `nil`, text between quotes as a string, and **EDN forms** read whole: `msg [0 4 7]`,
    `msg {:freq 440} 3`, `msg #{60 64}`, `msg (comp inc (partial * 2))`.
  A word without its colon is no longer a keyword: `msg stop` does not stop a `metro`, `msg :stop` does. There is no
  conversion of older works: the help patches, tutorials, examples of the packages, the guide and the tests are
  written anew with keywords (`msg :stop`, `msg :start`, `msg :rec 4`, `msg :open`…), and the help tables of the boxes
  write the orders they understand as keywords (`:clear`, `:learn :off`, `:seek 8`, `comes`' `:engine` `:end`). Names travel through the db and
  the room tagged, as keywords do (`enc`/`dec*`). Packages: `@kairotic/analysis` 0.7.3, `controls` 0.2.1, `data`
  0.1.2, `io` 0.2.1, `net` 0.1.1, `patterns` 0.2.1, `spectral` 0.1.2. Tests: `tests/cljs/msg.cljs`, `tests/corefns.mjs`.

- **Study 42 · systems** (#172, #192): the system as data. Study 41's kernel takes `spec.system`: a tuning (degrees
  in cents up to the period, as Scala lists them, and the reference in Hz), the steps of a scale in it, the quality
  of each class of vertical (a list by real size in cents when that decides), the melodic moves, the leaps, the
  suspensions, the cadences, and the modes. The diatonic system of Studies 38–41 is one of them (`DIATONIC`) and counts
  the same canons; quarter-comma meantone, a septimal scale in 31-TET (the 7:4 a consonance) and the pentatonic are
  the others. The page edits the system in EDN under the canon; the sound takes fractional MIDI.


- **`comes` live, with ties** (`@kairotic/theory` 0.3.0, #172, #192): the box plays on Study 41's kernel — notes
  held over the beat, suspensions, fourth species (`fourth`: the dux a cantus firmus, the comes syncopated). Two ways
  to play it:
  - **by turns** (as before): one note is one beat; the same note again, or `hold`, is a tie;
  - **live** (`live`): a pulse on the new right inlet is a beat, and a note lasts until the next one is struck (a note
    struck just after a pulse counts for it). A note of three pulses in 2/2 turns the canon to 3/2; one longer than a
    bar ends the section, and the next note begins a new canon. Both kernels are counted beforehand.

  `[:k -4]`, `[:d 2]`, `[:imitation 0.5]`, `[:mode :hypodorian]`, `[:beats 3]`, `[:species 4]` change the canon on
  the way: by turns at once, live at the next section. The comes goes out only when it changes (a note held is not
  struck again). `end` ends the section from outside, and `nocues` turns the two cues off: `comes` only reacts, and
  what is more — the mode heard, modulations, the meter, phrases — is for boxes of analysis, which tell it with
  messages. The Study 41 kernel takes `maxHold` (the beats a note may be held; 2 by default, a bar in the box).

- **Study 41 · suspensions** (discussions #172 and #192): ties and fourth species, on Study 40. In a voice the same
  pitch on the next beat is the note held over the beat (two beats at most, drawn ‿ and heard held), and a dissonance
  may fall on a strong beat as a suspension: prepared by a consonance, held by one voice while the other moves,
  resolved a step down to a consonance (hard rules `:suspension`, `:suspension-kinds` — 7-6, 4-3, 9-8 above, 2-3
  below —; soft `:tie` and `:suspension-life`). The melodic rules and costs look at the notes struck. Species **4th:
  syncopation** (`:syncopation`) is Fux's fourth species: the dux is the cantus firmus, a note a bar (chosen on the
  strong beat, held for the bar), and the comes is syncopated, holding its notes over the strong beats; in a strict
  canon it is the cantus firmus half a bar later, breaking off into its cadence. Such canons are few (101 an octave
  below a beat later, 700 an octave above); 0.8 of imitation opens them to 3611.
  Tests: kernel 27 (also in Node), model 19, page 44.

- **`comes`, counterpoint live** (`@kairotic/theory` 0.2.0, discussion #172): Study 40 as a box. You play the dux,
  one note a beat (Hz from a `keyboard` or `midiin`, `[:midi 62]`, or with `midi` MIDI numbers), and the comes
  answers on the left, as a list of Hz for a `synth~` or a `midiout`. A note that breaks a rule of the style, or
  from which the canon could not be finished, is corrected to the nearest one that can be played (a black key
  too; one out of the range taken by octaves into it; between two as near, the more plausible by the soft rules),
  and the box says why. Outlets: the comes, the dux as played or corrected, the **futuribles** (the next notes, the
  most plausible first, with their futures counted exactly and the comes each would bring) and where the canon is
  (bar, beat, the correction and its reason, the divergence, the obligations). Arguments: `comes [mode] [k -7]
  [d 3] [beats 2] [imitation 1] [bars 8] [upbeat 0] [midi]`; `engine` (or bang) lets it choose the next pair, `back`
  takes one back, `reset` starts again, and after the last bar a new canon begins. The counterpoint is in
  `counterpoint.mjs` beside the component (Study 40's kernel as it is, its soft rules in JavaScript), loaded the
  first time and counted in a task. Tests: `tests/counterpoint.mjs` (20, in Node, in the tests workflow) and the
  box in `tests/theory.mjs`.

- **Studies 39 and 40: no final cadence from a 7th to a 5th** (hard rule `:cadence`, in both kernels and rule sets,
  with why? and "try without it" like any other). Study 39's default canon goes from 445443 canons to 442780; Study
  38's kernel (a copy of Study 39's) has it too, without effect in first species.
- **Studies 39 and 40: an upbeat.** The dux may begin after a rest (2/2 or 3/2) or two (3/2), on a weak beat:
  **Upbeat** in the canon's toolbar. The meter counts the rests (a beat is strong when `(t + phase) % b` is 0, in the
  kernels as `phase`), the score draws them before the first note, the sound waits for them, and the bars keep their
  number (8 bars of 2/2 after a rest: 14 notes).

- **Study 40 · imitation** (discussion #172): from a canon to free counterpoint. The comes is chosen note by note,
  and how much it imitates the dux is a degree: 1 a canon (hard); 0.9–0.5 near notes, within a 3rd of the dux's
  (hard) and each step away costing more the nearer to 1 (soft `:imitation`); 0.4–0.2 only the motion (going the
  other way costs); below 0.2 free. You choose the dux; the engine chooses the comes, the cheapest by its own line
  (its costs as `comes/…`), the verticals and the imitation, and you can change it (dashed squares beside the last
  comes, or the table under Here): a branch like any choice. A diamond marks where a canon would put the comes.
  Both voices end together. A new kernel (`studies/40-imitation/kairotic/kernel.mjs`) checks pairs and counts the
  futures exactly over pairs (at 1 the same as Study 39). Tests: kernel 17 (also in Node), model 19, page 39.

- **Studies 38 and 39: the modes, and contrary motion weighing more.** Eight modes on the white keys, authentic
  and plagal (hypodorian, hypoionian, hypomixolydian, hypoaeolian): each has its final, its **tenor** (the
  reciting tone: A in dorian, F in hypodorian, D in mixolydian, C in hypomixolydian…) and its **ambitus** — the
  authentic from the final to its octave, the plagal from the 4th below to the 5th above, with a step of licence
  beyond each end — which is now the dux's range. A plagal dux may also start on the 4th below the final. A soft
  rule, `:modal`, makes the final and the tenor cost less (one and a half times on a strong beat in Study 39).
  Contrary motion weighs more by default (`:motion` 2.5, was 1). The kernel takes the start notes from the model
  (`starts`).
  When more than one inversion is asked for, a selector beside **▶ Inverted** chooses which one is played.

- **Studies 38 and 39: counting without blocking, and a sound to hear the counterpoint.** Study 38 now uses
  Study 39's kernel in plain JavaScript for its hard rules and its count (every beat strong), so changes no longer
  block the page. In both, the futures are counted a few milliseconds at a time (`countAsync` in the kernel): the
  page dims the score and says how far it is ("counting the futures… 37% · 12400 points") and draws when done;
  **why?** counts each rule the same way. The sound is sustained and legato, an **organ** (a principal for the dux,
  a flute for the comes) or two **voices** (a sawtooth through the formants of a vowel, with a slow vibrato), in a
  small room, at a **tempo** set in the toolbar; a repeated note is struck again. Tests: the kernel's (29, also in
  Node) include the count without blocking (the same number, progress growing, cancellable); the page tests wait
  for the count.

- **Study 39 · meter** (discussion #172): dissonance and meter in Study 38's canon. First species is a note per bar;
  second species two (2/2) or three (3/2), a note per beat. Strong beats are consonant; on a weak beat a dissonance
  passes if both voices come to it and leave it by step (passing or neighbour, P / N on the score), never two in a
  row; no 5ths or octaves on consecutive strong beats. The comes's delay is in beats, so an odd delay puts it on the
  other beats. A passing dissonance costs less. The hard rules and the exact count are a small kernel in plain
  JavaScript (`studies/39-meter/kairotic/kernel.mjs`), the rest ClojureScript as in Study 38: 496320 canons of 8
  bars of 2/2 counted in about 0.15 s. Found: in a canon both voices move on every beat, so dissonance is rare (4
  of 30 canons by the engine) — a voice that holds while the other moves (fourth species) is the next step. Tests:
  `tests/kernel.html` (22 checks, also in Node; its counts checked against a Python port), `tests/model.html` (20),
  `tests/page.html` (30).

- **Study 38 · futuribles: why?** A note can be closed in two ways: a hard rule forbids it, or it is allowed but no
  canon finishes after it. **why?** (beside a note not allowed, a note with no future, or a point with none) counts
  the futures again with each hard rule turned off, one at a time and one per tick so the page stays alive, and
  shows what each would open — "→ 15 canons" — the one that opens the most, or that no rule alone does (several
  close it together). **try without it** turns that rule off. `fu/why` and `fu/why-rule` in the model. Tests: 8 more
  checks in `tests/model.html`, 6 more in `tests/page.html` (a mixolydian canon at the octave below, invertible at
  the 10th and strict about direct octaves, where starting on the final has no future until `:direct-octaves` is off).
- **Study 38: an octave or a unison by direct motion is allowed when the upper voice moves by step** (as in Bach;
  `:strict-direct`, off by default, forbids it as Fux does), and **the voices may be further apart**: up to a 12th by
  default, set in the canon's toolbar (a 10th, a 12th, two octaves; `:spacing` in the canon's data).

- **Probes on wires** (discussion #183, first idea). To see what travels along a wire without wiring a `print` in:
  ⌥/Alt+click a wire, or `(probe :b1 0 :b2 0)`. The wire is drawn dashed and a label at its middle shows the last
  value that went along it (shortened), flashing when one passes, with the rate when they come often (`440 · 12/s`).
  Again takes it away; `(unprobe-all!)` takes them all.
  - Probes are this tab's, like the selection: no event of the history, nothing in the code of the work, and two
    people in a room each watch their own. A wire that is deleted (or undone) loses its probe.
  - The engine watches the outlet a wire leaves from (`kairotic.engine/probes`, `probe-seen`): `deliver!`, `emit!`
    and `emit-to!` note what leaves a watched outlet, and do nothing more when there are no probes.
  - Not yet: wires out of a sub-patch box (their messages leave from a box inside it) and signal wires.
  - Tests: `tests/probes.mjs`.
- **Help patches without boxes over one another** (issue #166, 2). A box's real size is only known once it is drawn
  (a `faust~` with the sliders its code compiles to, a score with its notation), so boxes placed by hand in help
  patches ended up under others.
  - A new test block opens every help patch, step by step, waits until its code boxes are compiled and its scores
    drawn, and fails when boxes cover one another (`tests/helplayout.mjs`, in an app of its own, beside the others).
    It found seven: `draw`, `form~`, `freqt` (step 4), `gendy~` (steps 2–4), `mt` (steps 1 and 3), `player` (steps 2
    and 3) and `realize~`, whose boxes are moved now.
  - `(overlaps)` lists the boxes on screen that cover each other, at the size they are drawn, and `(tidy)` moves
    boxes down until none does, in their own columns and order, as one event; `(layout-settled?)` says whether
    every box has its size yet.
  - A test block's suite can have a time limit of its own (`tests/browser.mjs`).
- **Study 38 · futuribles: a contour after Bach** (discussion #172). The engine repeated notes and chained the same
  figures. Leaps are no longer penalised for being leaps (a 3rd costs 0.2, an octave 0.8): they are compensated by
  contrary motion — a hard rule now asks only that a 4th or a 5th turn back (a 6th or an octave by step), and soft
  rules make going on the same way after a leap, or turning back by leap rather than by step, cost. What costs is a
  line that stays still (a repeated note: 6), hovers over the same notes, goes straight back, runs one way, stays
  inside a 5th, or repeats its last two or three moves mechanically; a two-move figure used earlier costs less (the
  memory of the work), and the same vertical every other note (3 6 3 6) costs too. The engine now looks ahead: each
  note is weighed with the cheapest way the line can go on for the next notes (0 to 3, 2 by default), so a cheap note
  leading into a corridor of forced repetitions is avoided. Over 24 seeds of the default canon: 1% repeated notes
  (4.4% before), 38% leaps, 22 different canons, about 30 ms each in Scittle. Tests: 61 checks in `tests/model.html`.
  The unison is treated as the octave: neither is reached by direct motion (a hard rule, also under inversion; a 5th
  reached so still only costs), and the comes does not enter on the unison.
- **Functions as values through the wires** (issue #177). A function travels as its form, EDN data:
  - `comp`, `partial`, `juxt`, `complement`, `fnil`, `constantly`, `every-pred` and `some-fn` are boxes that send one
    on a bang (`comp inc (partial * 2)` sends `(comp inc (partial * 2))`); their inlets replace the arguments, `^:hot`
    sends at once, and with `%` they take the function that arrives (`comp % inc`).
  - Wherever a function box takes an argument, a name or such a form is that function: sent into the inlet of `inc` in
    `map inc` (or of `odd?` in `xf/filter odd?`, `:freq` in `sort-by :freq`) it changes the function live. Forms can be
    written in a box and nest: `map (partial * 2)`, `map (juxt inc dec)`.
  - Safe in a shared room: only the pure function boxes and `+ - * /` are ever made from a form, rebuilt in each
    browser; a name it does not know, or a call in place of a function (`(inc 1)`), is not sent and is said in the REPL.
    Keywords stay keywords (`:inc` is a key); a name is a function (`msg inc`, above).
  - The arguments of these boxes are now kept as written and become functions when the box calls them
    (`kairotic.corefns/as-fn`); boxes written before work as they did.
  Docs: `docs/guide.md`, `docs/guide.es.md`. Tests: `tests/cljs/corefns.cljs` (20 more checks).

- **The Code tab and the patch, seen together** (issue #165).
  - **Long lines folded**: a line over 160 characters (the source of a code box, a package copied into a work, a
    buffer kept as data) is folded after its first 48 characters with `⋯ 26 000 characters`. A click, or the fold
    gutter, shows it, and a line unfolded stays so while the tab is open, also when the code is written again.
  - **The selected boxes marked**: selecting boxes in the patch marks their lines in the Code tab (their `box`, their
    lines, their data…) and scrolls to them.
  - **The cursor selects a box**: the cursor on a line of a box (a click, the arrows) selects it in the patch, and
    the two boxes of a `connect`.
  - The editor bundle (`core/vendor/codemirror/entry.mjs`) gains `foldLong`, `highlight`, `showLine` and the
    `onLine` / `onUnfold` callbacks. Tests: `tests/codetab.mjs` (13 checks).
- **Copy, cut, paste and duplicate boxes** (issue #164). ⌘/Ctrl+C copies the selected boxes, ⌘/Ctrl+X cuts them,
  ⌘/Ctrl+V pastes them where the pointer is (keeping their layout), ⌘/Ctrl+D duplicates them a little below and to
  the right; `(duplicate :b3 :b4)` from code.
  - The clipboard holds their code, as the Code tab writes it (so it can go in a message, an issue or a document),
    and on its last line the same boxes as data (`;; kairotic-paste {…}`). Pasting reads that line as EDN, which
    runs nothing, and passes it through the same checks as what comes from a room; text without it is not pasted.
  - Pasted boxes get the next free ids (`:bN` stay as they are: no long unique ids), with their data, views and
    sizes; their lines among themselves follow the new ids, and a line to a box that was not copied is kept when
    that box is in the patch. A paste, a cut or a duplicate is one event of the history.
  - While something is being written or selected (a field, an editor, text on the page, a field of an `html` box),
    the keys do what they always did.
  - Tests: `tests/clipboard.mjs` (23 checks).
- **Clojure boxes: `%` is the left inlet, data as functions, `^:hot` and `xf/` transducers.** The text of a box of
  `clojure.core` reads as Clojure, its inlets as Max:
  - **`%` is always the left inlet**, the only hot one, wherever it is written; it no longer has an inlet of its own,
    so the inlets on the right are the other arguments in the order they are written (`vector % 0 0` is a pack,
    `hash-map :freq % :amp 0.5` makes an event, and its keys can be changed too). Boxes without `%` are unchanged.
  - **Keywords, sets and maps written first are functions**, the message first, as in Clojure: `:freq` (a field of
    an event, `:freq 220` with a default), `#{60 64 67}` (a filter), `{60 :c 64 :e}` (a table). `nil` sends nothing.
  - **`^:hot`** before the class makes every inlet hot (`pak`): a new argument sends at once with the last message.
  - **`xf/`** before a function makes its transducer a box with memory over the stream of messages:
    `xf/partition-all 4` collects, `xf/partition 4 1` is a sliding window, `xf/dedupe` (change), `xf/take 1`
    (onebang), `xf/filter`, `xf/map`, `xf/mapcat`…; `flush` completes it, `clear` starts again.
  - **The help links to Clojure's documentation**: each of these boxes carries `:ref` links (clojuredocs.org, and
    clojure.org for transducers, data structures and metadata), shown in the Help tab and the class reference; a
    component can carry its own in `:help`.
  - The class of a box may now start with `^:flags` and be a whole map or set (`kairotic.components/klass`).
  Docs: `docs/guide.md` and `docs/guide.es.md`. Tests: `tests/cljs/corefns.cljs` (42 more checks).

- **The patch and the panel on the right have heights of their own** (issue #166, 1). They were two columns of
  one grid row, so a long step of a lesson made the row taller and stretched the panel on the right with it, pushing
  its lower controls (Run, the Room's microphone…) below the window until the page was scrolled. Now both take a
  height from the window (`--work-h`: between 460 and 660 px, the window less 120); the lesson strip takes at most
  45 % of the patch pane and its explanation scrolls inside it, the patch keeps the rest, and a long tab on the right
  scrolls inside the panel. Embeds are unchanged. Tests: 5 more checks in `tests/layout.mjs`.

- **Study 38 · futuribles** (discussion #172): the possible futures of a work beside its history. The history keeps
  only choices; the futuribles are never stored, a pure function of a point of it and a rule set as data, and a
  choice is the only bridge between them. First domain: a canon at a diatonic interval and a delay, first species
  (hard rules with their reasons, soft costs with the memory of the work and novelty), invertible counterpoint at
  the octave, 10th or 12th as a transform checked by the same rules, obligations (leap recovery, the final). The
  ways to finish from any point are counted exactly, memoized on the window the hard rules look at; their log₂ is
  the divergence, drawn under the score beside the fan of futuribles. The engine chooses only among notes with a
  future, seeded, with a temperature that can follow the divergence (after Copycat). Tests: `tests/model.html`
  (49 checks) and `tests/page.html` (25 checks, the page driven as a person would).

- **The line of the REPL on the patch is a code editor** (issue #163). The line opened with `(` on the patch (or the
  field of a new box once what is written starts with `(`) becomes, as soon as the code editor is loaded, the same
  editor as the REPL at the bottom: completion of Kairotic's commands and of `clojure.core`, brackets closed and
  matched (a new line starts as `()` with the cursor inside), Enter runs it once its brackets are balanced
  (Shift+Enter: a new line), ↑ ↓ the REPL's history, Esc closes it; what it gave shows below it. Until the editor is
  loaded, or without it, the plain field is the line, as before. A box's id written by clicking it is now inserted
  as typed, so the Clojure editors keep the space after it (before a closing bracket too). `box`, `connect`,
  `disconnect`, `move` and `text!` now have a doc string, so the REPL, the Code tab and this line complete them
  (only commands with one are offered). Tests: `tests/ids.mjs` (30 checks).

- **Box ids, seen and written by clicking** (issue #163).
  - Every box shows its id (`b7`) over its top right corner when it is hovered or selected; **I** shows them all
    (`(show-ids! true)`, remembered in the tab).
  - **`(`** on the patch opens a line of the REPL there, in the field of a new box, which also becomes one when
    what is written in it starts with `(`. Enter runs it and shows what it gave under the field (the REPL prints
    it as usual), and the line stays open for the next one; ↑ ↓ go through the REPL's history; Esc closes it.
  - **A click on a box writes its id** where a line of code waits for one — the REPL, the Code tab, that line, the
    Room tab's message (`@b7`) — as a click on a cell does in a spreadsheet formula. It waits for one after a space,
    `(` `[` `{`, or the `:` / `@` already typed; the patch then shows a copy pointer and marks the box under it, the
    line keeps the focus, and the box is not selected nor moved. Otherwise a click on a box does what it always did.
  - Tests: `tests/ids.mjs` (26 checks).

- **Which box is on top** (issue #166, 3). Boxes were drawn in the order of their ids as text, so `:b10`–`:b19`
  went under `:b2`; now they are stacked by the number of their id (the newest on top), and **a box dragged comes to
  the front**, so that what is moved is never hidden. That order belongs to the tab, as the selection does: it is not
  part of the work, its history or its code. `move-by` (and dragging several boxes) is now one event of the history.
  - What a box draws over itself while it plays — a number's value, a flash, a control's own view, a `faust~`'s
    sliders, a panel — is now drawn inside the box (`g.live`), so a box on top covers it too; reading cursors are
    still drawn over everything.
  - Tests: `tests/zorder.mjs` (14 checks).

- **Analysis boxes after ■ ▶** (`@kairotic/analysis` 0.7.2): `features~`, `chroma~`, `onset~` and `spectrum~`
  did not check that their box was still there, and their taps were never disconnected, so after ■ ▶ (or when
  their node was rebuilt) the old tap went on handing the box silence, alternating with the new one. With
  `realize~` this read as a silence half the time: its `gain` sat at −80 until `learn` happened to start it
  afresh. They now check, and `api/untap` stops a tap and disconnects it (`pitch~`, `snapshot~`, `scope~` too).
- **`realize~` listening, steadier**: a correction it cannot play (darker than the `faust~`'s darkest setting, a
  gain beyond its slider) no longer grows; what it corrected fades unless it is still needed; and the attack of a
  sound (its first quarter second) is not corrected.
- **`realize~` keeps up with a live sound** (`@kairotic/analysis` 0.7.1, `@kairotic/faust-units` 0.1.5): the
  search for the nearest settings ran in the box's interpreted logic, about 300 settings for every frame, and with
  a microphone (some 150 values a second) it could not keep up — the faust~ stayed where it was. It is now the
  bank's own query (`index` in `notation.mjs`, plain loops over typed arrays, a few microseconds). Learning is
  about three times quicker (only the descriptors it needs, YIN on four windows), and it gives the page a moment with a message to itself, not a timer, so it does not crawl in a tab that is not in front (the recipe of a `faust~` too). The pitch is sent even when the
  level is low, and below −60 dB (not −50) counts as silence.
- **`realize~` listens to what it plays** (discussion #114; `@kairotic/analysis` 0.7.0): three more inlets take
  `features~` of the `faust~`'s sound (rms, centroid, flatness), and a correction grows where what is heard
  falls short of what is written — the passes of Study 37, while it sounds. Tests: 2 more checks in
  `tests/realize.mjs`.
- **`realize~`: descriptors as a score, in the app** (discussion #114, Study 37; `@kairotic/analysis` 0.6.0,
  `@kairotic/faust-units` 0.1.4). A box before a `faust~` that plays it from loudness, brightness, noisiness and
  pitch — `features~` and `pitch~` of another sound, or curves drawn — setting its `pitch`/`freq` and `gain`
  sliders directly and its other sliders to the settings of that `faust~` that sound nearest. It learns the
  `faust~` its outlet reaches (a few hundred steady settings played offline and heard, in the page a moment at a
  time) on the first values or `learn`; its right outlet says how far the `faust~` is from what is written. The
  task a box asks for now knows what its outlets reach (`:wired`). Tests: `tests/realize.mjs` (15 checks).
- **A number keeps its value in its text, like a knob** (issue #146). Let go after a drag, or typed (double-click), a
  `number` box rewrites its text with its new value (`number 523.25`), one event of the history, as a knob does on
  release: the value travels with the work and going back in the history brings back the number it had (and sends
  it). A click without dragging still sends it again. It declares `:args [[:initial 0]]` and `:persist`, so presets
  see it as a control too: a preset recalls its number and a morph moves it. Tests: `tests/cljs/number.cljs` (8
  checks), 4 more in `tests/numinput.mjs`.
- **Study 37 · notation** (discussion #114): descriptors as a score — pitch, loudness, brightness and noisiness
  drawn as four lanes over time (or read from a sound file as `features~` and `pitch~` hear it) and realised by a
  `faust~`: `pitch` and `gain` follow their lanes, the other sliders are chosen frame by frame from a bank of the
  voice's own steady settings, and it listens to what it played and corrects itself (three passes). Off by 0.3 dB,
  2.2 semitones of brightness and 0.014 of noisiness on average, against 5.0 dB, 7.3 semitones and 0.022 held
  still; the frames that ask for what the voice cannot do are shaded. Tests: `tests/notation.html` (CI, real
  faustwasm) and `tests/realize.mjs` (Node).
- **A work as a file: `.kairotic`** (discussion #149). The first thing in Share/Export, and *Download this work* in
  the session manager: the whole work — every line, its whole history, the sounds recorded — or a release of it
  (one line, one point per keyframe), optionally **anonymous** (authors and sessions as p1, s1…, no names, no
  origin). **Open a file…** in the session manager makes a new work of one: solo, or local without a database;
  segments made in a local work get ids of their own, so they are saved from then on. `(export-work)`,
  `(export-work {:release true :anonymous true})`, `(open-work-file!)`.
  - The file is a zip of EDN — `manifest.edn` (`:format 1`), `work.edn`, `lines.edn`, `history.edn`, `people.edn` —
    and `sounds/<hash>.wav`, 32-bit float, so the samples come back exactly (their hash is their key). Samples
    loaded from a URL stay references. A file of a newer format says so instead of opening half.
  - `kairotic/kfile.mjs`: the zip (stored and deflated entries with the browser's `CompressionStream`, CRC
    checked) and the WAV, plain JavaScript, no dependency.
  - Tests: `tests/workfile.mjs` (22 checks).
- **An html box: small interfaces written as hiccup** (issue #146). `html` draws a little HTML document in the
  patch — sliders, number and text fields, menus, checkboxes, buttons, text and tables, laid out with flex or grid —
  written as hiccup in EDN (`[:div.row [:input {:type "range" :name :freq :out 0}] [:output :$freq]]`). An element
  with `:out o` sends what it gives out of outlet o (the box has as many outlets as its view asks for); one with
  `:name n` keeps it as a value, shown wherever the hole `:$n` is. A map `{:freq 220}` on its inlet sets values as a
  number sets a knob: the elements named so show it (a slider within its range) and those with `:out` send it on; a
  bang sends again what they hold.
  - **Safe in a shared room**, like a tree box: the view is data, kept and drawn only after an allowlist of tags,
    attributes and style properties (no scripts, links, images, positions or `on*` attributes; palette colours
    `:ink :accent …` follow the theme), and built with the DOM in a shadow root, never with `innerHTML`.
  - HTML can be pasted as its view (`{ }` in its header, or `(code :bN "<div>…</div>")`): read by the browser,
    `data-out` / `data-send` become `:out` / `:send`, `$freq` in a text becomes a hole, and only the hiccup is kept.
  - **Like a knob**: a slider sends while it moves (to a jam too); let go — or a menu chosen, a text entered — the
    value of a named element is kept in the box's data, `(values! :bN {:freq 440})`, one event of the history, so it
    travels with the work and going back in the history brings back the value it had. A button (no name) only
    sends, `(send! :bN [:ui outlet value name])` in the REPL. Its element is kept between redraws, so what is typed
    keeps its focus; keys typed in it are its own (a space is not ▶). `(resize :bN w h)` gives it a size.
  - In the core (`core/kairotic/hiccup.cljs`, page `app/page/19-html.cljs`). Tests: `tests/cljs/hiccup.cljs` (62
    checks) and `tests/html.mjs` (41).

- **Lines, what was left** (discussion #117):
  - **One line when the work leaves** (decision 8): a link (Share/Export, Release/Perform) and a release carry one
    line. Every `patch @name` becomes an embedded patch holding its line as it plays there, quiet as it played
    (without its `adc~`/`dac~`), and so on inside it. At each keyframe of a release, the lines are as that snapshot
    kept them, and its marks lose their `:fronts`.
  - **From a box to a line and back** (decision 2): `(extract-line :b3 "name")` makes a new line of an embedded patch,
    with the history it had inside the box, and the box uses it. `(inline-ref :b3)` copies the line a
    `patch @name` uses into the box, detached from it. The inspector of a patch box has buttons for these, and for
    pin / follow / open.
  - **A line's tab while the line that plays uses it**: the tab shows it where it plays (its first instance), and
    what you play there goes to every instance that follows it; the transport says ×N.
  - Tests: 13 more checks in `tests/lines.mjs` (78).
- **A recipe from a sound, in the app** (discussion #114, Study 35): **Recipe** in the bar of a `faust~`'s
  window finds the values of its sliders that sound closest to the sound of a sample box of the patch, or of a
  sound file, and writes them in the code — edited, not applied, so Ctrl/⌘+Enter applies them as one event and
  the box shows them among its parameters. It runs in the page a moment at a time (the patch keeps playing),
  *quick* or *careful*, and **Stop** stops it; **▶ sound** and **▶ found** play the two. The search moves into
  `@kairotic/faust-units` 0.1.3 (`recipe.mjs`, with `render.mjs`, `listen.mjs` and `cmaes.mjs`): a recording at
  any sample rate, level and number of channels, with silence before it, is brought to what the search hears.
  Tests: `tests/faustrecipe.mjs` (13 checks).
- **A line inside another: `patch @name`** (discussion #117, phase 2). A `patch` box whose word is `@name` uses the
  line called *name* as a sub-patch (spaces written `-`), its `inlet` / `outlet` boxes as ports; a plain word stays
  the label of an embedded patch, so no existing work changes meaning. Double-click (or `(open-ref :b3)`) opens the
  line in its tab.
  - It **follows** the line (↻, its newest point) or is **pinned** (`(pin-ref :b3)`, ⌖ and the moment; the pin is in
    the patch's code; `(follow-ref :b3)` follows again). A line cannot contain itself nor a line that uses it.
  - Decision 4: Perform keeps the lines followed where they were when it started. Decision 5: a snapshot keeps where
    the lines followed are (`:fronts` in its mark), and a point after it, away from the newest one, plays them so.
  - Decision 7: inside a line used so, `adc~` and `dac~` are left out (they play when the line plays alone); the box
    warns (⚠) when its line has `dac~` without `outlet~`, or `adc~` without `inlet~`.
  - Renaming a line rewrites the boxes on screen that use it, and keeps the old name as an alias for the others.
  - The engine reads the lines through a hook (`eng/line-resolver`), and makes its flat patch again whenever a
    line changes. `engine-patch` is the same object while nothing changes (the engine flattened it every tick while
    another line played).
  - Tests: 23 more checks in `tests/lines.mjs` (65).
- **The engine plays the line where ▶ was pressed** (discussion #117, decision 6): changing tabs no longer stops
  it. Its tab shows ▶ and the transport says *playing* plus the line's name when another tab is on screen. The
  line on screen still runs its messages, beside the one that plays, its boxes known to the engine under the prefix
  of their line (`:@<line>.b1`), so the ids of two lines never meet, and without its audio boxes: only the line that
  plays sounds. ▶ on that tab makes it the one that plays; ■ stops. With the engine stopped, changing lines is as
  before. Tests: 11 more checks in `tests/lines.mjs`.
- **Lines** (discussion #117, phase 1): a work can have several independent histories, each a tab above the
  patch — the main line (★) is the work as it always was, the others studies, sketches, parts, each with its own
  patch, branches, merges and snapshots. **+** or `(new-line "sketch")` makes one; a click on a tab or
  `(go-line "sketch")` puts it on screen, back at the point where it was left; double-click renames it
  (`(rename-line …)`), **×** archives it (`(restore-line …)` brings it back); `(work-lines)` lists them.
  - Kept with the work: each segment of the history carries its line (none for the main line, so works
    without lines are as they were), and the names live in `<work>/lines`. Copying a work to a room or to solo
    takes its lines; deleting it deletes them.
  - The line on screen is what everything works on: the patch, the engine (it stopped when the line changed,
    until the entry above), Perform and its jams (a jam is offered only to whoever is on its line),
    Share/Export, Release, Claude. Lines do not change in Perform, a lesson or the scratch patch.
  - In a room, presence says which line each person is on: the others' positions are drawn on their line,
    the people list says where the others are, and following someone onto another line opens its tab.
  - An official package asked for by one line while another is on screen goes into its own line when that one
    is back, not into the one on screen.
  - The status bar counts the patch's connections as *wires* (a *line* is now a history).
  - Tests: `tests/lines.mjs` (31 checks: names, switching, tabs, Perform, arriving segments, a solo work
    opened again, a copy to a room).
- **Study 33 · lines** (discussion #117): a work as a project of several independent history lines, each a tab
  above the patcher, each usable from any other line as `patch @name` — following the line (its newest point) or
  pinned to a point of its history. Nesting, cycles refused, extract an embedded `patch` to a line with its
  history, inline a reference back, rename (users rewritten, the old name kept as an alias), release (every line
  reached, each at the point it uses, all pinned), export and import a line. A pure model
  (`studies/33-lines/kairotic/lines.cljs`) with its tests (`tests/model.html`); not in the app yet.
- **Onsets and the cante** (issue #106): `fetch-cante2midi.mjs` also reads cante2midi's Bark band energies, and
  `bench.mjs --cante --onsets` runs `onset~`'s logic on them into `transcribe`. On these recordings onsets do not
  help the contour (`onset~` fires on consonants and the guitar: 18 % precision); for voice, the contour alone is
  best. `transcribe` no longer cuts at an onset while the contour is moving between two notes.
- **The quantizer weighs the error of played notes in seconds** (`:ref-bpm`, 100 by default; issue #106). With
  played time (`:time :track` or a time map), the error of a note was measured in beats, so at fast tempos what a
  player is off by in milliseconds counted double and became finer divisions. Now, faster than ref-bpm, it weighs
  less in proportion (down to a third). On 40 solos of the Weimar Jazz Database, through their annotated beats:
  notes in their written place 58.2 → 66.6 % (another sample of 60: 59.3 → 66.0 %). Nothing changes without played
  time. `:ref-bpm nil` measures in beats as before.
- **Patching, the same in every patcher**: wires are curves (in the patch and in the patch of a `faust~`); an outlet
  within reach of the pointer lights up and the pointer becomes a cross, and pressing there starts a wire; the inlet a
  wire would land on lights up, and a wire dropped just above an inlet lands on it. The patch of a `faust~` takes the
  patch's measures and look (boxes, ports, wires). `@kairotic/faust-units` 0.1.1.
- **`transcribe` segments the contour** (issue #106, measured on cante2midi). In notes mode it no longer starts a
  note each time the pitch moves 0.6 of a semitone: each voiced stretch is read as a contour (every 10 ms, a median
  of 100 ms), and a new note begins only where the contour, a semitone away from the note, has held still for 70 ms;
  each note is written at its median pitch, when the voice stops. Slides, vibrato and ornaments that pass no longer
  start notes; an onset on the right still does. The shortest note is now 80 ms. On the 20 cantes of cante2midi,
  from the same f0: onsets 35.5 → 55.9 %, with pitch 23.0 → 36.6 %, with offsets 12.8 → 26.8 % (the authors'
  automatic transcription: 59.7, 40.6, 26.3 %).
- **The Weimar Jazz Database in the benchmark** (`bench.mjs --weimar`): the beats found in 40 jazz solos, and the
  quantizer alone through their annotated beats against the written place of each note.
- **A `faust~` as a patch** (discussion #115, Study 31): its code opens beside its box with a patch of Faust's own
  elements on the left, kept in sync with the code both ways; applying is still one event, and the parameters stay
  in the box in the patch, in sight (the window opens beside the box). The boxes and the reading of code are a new
  package, `@kairotic/faust-units` 0.1.0, which carries modules for the page (`assets/`) and no box classes:
  `library/module-packages` pins it, and `packages/build.mjs` builds a package without `src/`.
- **The form of what is heard or played** (issue #120). A new core module, `kairotic.structure`: the
  self-similarity matrix of frames (Foote 1999), the novelty of each frame by a checkerboard kernel (Foote 2000),
  the beat spectrum and its periods (Foote & Uchihashi 2001), segment boundaries, and notes as frames (pitch
  classes, onset strength) for a take or a tree. In the API for any component (`api/ssm`, `api/novelty`,
  `api/novelty-at`, `api/beat-spectrum`, `api/periods`, `api/boundaries`, `api/note-frames`).
  `@kairotic/analysis` 0.5.0:
  - **`form~ [seconds] [step] [kernel]`**: a self-similarity matrix over the last seconds of what arrives (a
    chroma, an mfcc, onset~'s envelope), drawn; the novelty of each frame, a bang and a `[:segment …]` where a
    segment begins, and the period that repeats.
  - `onset~` is adaptive: `[:threshold x]` and `[:ms y]` change it while it listens, and a `[:segment …]` makes it
    forget the usual change of the section before.
  - Measured on the quantization benchmark (40 ASAP performances), the SSM gave the beat tracker nothing: as a
    term of the analysis by synthesis (bar and phase) the scores stayed within noise or fell, and tracking each
    segment apart fell (any-level F 0.684 against 0.714). The tracker is unchanged; the component is there for
    its own uses.
- **The logo** (`brand/`): the icon (k) — parentheses around a K whose stem is a timeline branching at the
  kairos point — and the logotype `(kairotic` + a branch + `)` in IBM Plex Mono, its first k drawn as that K.
  Outlined SVGs (logotype for light and dark, closed, wordmark, icon, small icon, app icon) and a guide
  ([brand/README.md](brand/README.md)). The app shows the logotype in its header, in the theme's colours, and
  the small icon as its favicon; the READMEs open with it.
- **The strength of each attack, from `onset~` to the quantizer** (issue #106, after the analysis of `onset~` in it).
  `@kairotic/analysis` 0.4.0:
  - `onset~` has a third outlet, the growth of the spectrum of every frame (the onset strength envelope).
  - `onset~` no longer takes a sound cut at once for an onset: the energy must not fall.
  - `transcribe` takes `onset~`'s strength on its right inlet, and writes each note with the weight of its attack:
    the stroke's `:look {:w}`, as an event's `:amp` is.
  - The quantizer reads that weight as the note's `:vel`, and `kairotic.tempo` weighs onsets by it (`:accent`, on by
    default; `:bass` weighs low notes, off). Options of the tracker go in `:track`.
  - The delay of `onset~` was measured: 6 ms median, one hop at most.
- **Real performances in the benchmark**: `tests/quantize-corpus/fetch-asap.mjs` samples 40 piano performances of
  ASAP (with annotated beats and downbeats) into the cache. `bench.mjs --asap` measures the beats found (F-measure
  at 70 ms, also at any metric level), the downbeats and the tempo. With velocities: beats 57.5 % (71.8 % at any
  level), downbeats 41 % (36 % without them).
- **Played time** (issue #106). `kairotic.tempo` finds the beats of notes played freely (in seconds, or at a
  tempo nobody chose: `transcribe` writes at 60 bpm): the tempo from the intervals between onsets, the beats by a
  dynamic programme that follows rubato (after Ellis 2007), and, by analysis by synthesis, what each beat is
  worth and where the bar starts (each candidate quantized, the cheapest kept). The quantizer takes it as an
  option: `:time :track` (found each time) or a time map `[[time beat] …]` (kept), and writes the tempo found into
  the tree; `:downbeat t` fixes the bar by hand. REPL: `(track! :bN)` finds the map of a freqt or a free tree box
  and keeps it in its `:quant` (`(track! :bN nil)` forgets it). The benchmark gains `--timed` (pieces played in
  seconds, at 60–150 bpm, steady, with rubato or free) and two columns, tempo found and tempo at another level.
- **Meters that change, given** (issue #107): `{:meters ["3/4" "3/4" "5/8[2+3]"]}` gives each bar its meter, the
  last going on (`qz/bars`); the score says each meter where it changes, and alt-click works in any bar.
- **Grace notes as they are played**: a very short note just before a longer one (`:grace-dur`, 0.1 beat) is
  written as its grace note instead of asking for a fine division of the beat. On the benchmark, SymbTr played
  exactly goes from 82 % to 97 % perfect, and its çarpmas are found 94 % of the time.
- **Coherence across beats in the quantizer** (issue #108). Each span keeps its few cheapest divisions and the
  plan of a bar chooses among them with its neighbours in view: changing kind of division (binary, triplet,
  quintuplet…, by the points the notes use) between neighbouring regions costs `:coh` (0.5 by default; `0`
  decides each beat on its own), and a bar starts from the kind the one before ended with. Notes played a little
  early or late no longer become tuplets as often: on the benchmark (#105), invented tuplets fall by 80 % in
  Essen played loosely, 75 % in SymbTr played exactly, with onsets and durations up at every level.
  `qz/family`; tests in `tests/cljs/quantize.cljs`.
- **A tree's roll follows its meter changes.** The roll of a tree whose measures change meter drew every bar in
  the meter of the first one, so its barlines drifted away from the score. Its grid now lists the bars one by one
  (`:bars [{:s :L :groups}]` in the canvas grid, drawn by `cv/bar-lines`, going on in the last meter past the
  end), each with its groups; its step is the smallest unit of them. A tree with a `:grid` of its own keeps it.
- **A benchmark for the quantizer** (issue #105). `kairotic.qbench` (`tests/cljs/qbench.cljs`) performs
  measured trees (onsets moved, notes shortened, a drifting beat, seeded, at four levels: exact, tight, loose,
  rough), quantizes them back and compares them with what was written: onsets, precision, durations, spelling,
  tuplets added or lost, grace notes. Kairotic's own corpus (twenty small cases) runs with the unit tests, with
  thresholds. `tests/quantize-corpus/fetch.mjs` samples 200 pieces from the Essen Folksong Collection and SymbTr
  (Turkish makam, microtones and aksak meters) into a git-ignored cache (their licenses do not allow
  redistribution), and `tests/quantize-corpus/bench.mjs` prints the table. First results and what they say in
  `tests/quantize-corpus/README.md`.
- **A tree box has two views, score and roll**: a new tree box is a score; ⇄ shows its **roll** (the piano
  roll of frequency over time that was its canvas view; `(view :bN :roll)`). Its text is no longer a view:
  **{ }** in its header (or a double-click on its right half, or `(source :bN)`) opens it in the code window,
  where Ctrl+Enter applies it as edits of the nodes that changed. Works that showed a tree as code open it
  as a score, and as a canvas, as a roll; `(view :bN :canvas)` still works. Classes can name their views
  apart from how they are drawn (`:view-as`, `:view-aliases`, `comp/drawn-as`; `view-of` in the REPL), and a
  class with a `:language` keeps its text in the code window whatever its display. The tutorial
  "One, two, tree" now reads: one box, two views, tree.
- **Tutorial «Patterns: play them, draw them»** (composition, 3): a `pbind` played by a `player` (by its 
  clock, by steps, at a position going either way), its generators and seed, `:amp` and rests, `#pat/hold` 
  harmony; `render` into a `freqt`, `keep!`, a canvas time map (backwards, held, a canon by augmentation), 
  the score; and the `pattern` code box. Tested as a lesson in tests/present.mjs.
- **Lessons with package classes**: the packages a lesson needs are compiled before it is built, and their 
  classes registered as soon as their component box is written, so the gestures after it (the `code` of a 
  `pbind`) find them. Before, the source of a box of a package class written in the same lesson was lost.
- **Tutorial "One, two, tree | Uno, dos, tree"** (Notation and theory): every way Kairotic understands
  notation and time, in thirteen steps — one `tree` box seen as code, score and canvas; measured time
  (meters with groups, tuplets, ties, grace notes, chords, `:rtm`) and free time (`:at`, drawing, grid and
  tuning); the score as a quantized reading (alt-click, `divisions`, `division!`, `quant`), written with
  `quantize!`; the `freqt` as a raw buffer and `to-tree!`; names and keys (`#`, shift-alt-click,
  `mt transpose M3`); `:cents`, quarter tones and `:gliss`; and listening with `mt play`. Test:
  `oneTwoTreeTutorial` in `tests/present.mjs`.
- **Spelling**: a key is estimated only when the notes fit one clearly (`sp/estimate-sig`, a correlation of
  0.5 or more), so an unnamed chromatic line is spelled near C, up in sharps and down in flats (it was read
  as C# minor, with B#). **Transposing moves keys**: `mt/transpose` by an interval moves every `:key` of
  the tree with its notes (`sp/transpose-key`, `sp/key-name`), so `{:key "eb"}` up a major third is
  `{:key "g"}`.
- **`@kairotic/patterns` 0.2.0: `render [from] [to] [tex key] [tone key]`** (discussion #93): a stretch of a
  pattern drawn into a `freqt`, as a musical tree — shown live, kept with its recipe by `keep!`, quantized as
  a score. A canvas on its right inlet is a **time map** (x the beats of the drawing, y those of the
  pattern): steeper is faster, down plays backwards with each note entered from its end, flat holds, a
  vertical step cuts, several strokes are layers. Each note's `:amp` is its weight, `:pan` a vertical
  gradient, and the keys named after `tex` / `tone` textures and colours.
- **How a stroke looks**: a `canvas` or `freqt` stroke can carry `:look {:w :pan :tex :tone}` — weight,
  vertical gradient to the paper, `:dash`/`:dot`, `:kairos`/`:ink`/`:soft` — kept in the history, in its
  source and in links (`(stroke :b1 :t1 pts {:w 2 :tex :dash})`); a tree note's `:look` reaches its stroke.
- **One box for freqt, tree and score** (discussion #92). A `tree` box is seen as code, as a score or as a
  **canvas** (⇄ cycles code → score → canvas): `kairotic.treecanvas` draws its notes as strokes of frequency
  over time and turns what is drawn into edits of the tree. Free time: drawing adds a note with `:at`,
  dragging and stretching move and lengthen it, erasing removes it (a tree written otherwise takes the
  free form `[:voice [:par notes]]` the first time a note's time changes). Measures: a change of pitch is
  written in the note (even in a melody string); a change of time re-quantizes the bars it touches; an
  erased note leaves a rest; ⌥ (a drag, or freehand drawing) takes a note to a free voice, which the score
  quantizes on its own staff (`qz/measure-free-voices`). Grid and tuning are the root's `:grid` and
  `:tuning` (12-tet by default, `false` continuous). Its second outlet is its notes as a buffer for a
  `reader~`. A free tree's score keeps its divisions and names in the root's `:quant` (alt-click,
  shift-alt-click, `quant`, `division!`, `enharmonic!` work on tree boxes too). REPL: `(quantize! :bN)`,
  `(unquantize! :bN)`, `(to-tree! :bN)` (a freqt's strokes as a new tree box). The freqt stays the raw
  buffer (recordings, `transcribe`). Tests: `tests/cljs/treecanvas.cljs`, checks in `tests/views.mjs`.
- **`@kairotic/spectral` 0.1.0: `shift~`, pitch shifting in real time.** The signal transposed by every
  factor written after it at once (one interval or a whole chord), one frame (1024 samples) late: ratios
  (`1.5`, `3/2`), semitones with a sign (`+7`) or cents (`386c`); `[:semitones …]`, `[:cents …]`,
  `[:transpose st]` (a glide without retyping the chord), `[:formants q t]`, `[:rms 1]`, `[:dry x]`. Made
  with stftPitchShift 2.0 by Jürgen Hock (MIT), compiled to WebAssembly with wasi-sdk
  (`packages/spectral/native`, moved from Study 28), about 5% of a core with a three-note chord. The
  WebAssembly travels in `dist/shift.mjs`, not in the component's source, so it does not weigh on the
  history of a work. Packages can now carry such files in `assets/` (copied into `dist/` and into the
  page's own copy), loaded with the new **`api/import-module`** (npm at the package's version, then the
  page's copy); the package build checks that a source names its own version. Studies 28 (offline, a
  buffer with its recipe) and 29 (real time) tried it first; Pages now serves the studies at
  `studies/<folder>/`. Tests: `tests/spectral.mjs`.
- **How pitches are written** (issue #88). A new core module, `kairotic.spell`: names with one or two
  alterations (`"f##3"`, `"fx3"`, `"ebb2"`, also in `sc/pitch`), the line of fifths, intervals (`"M3"`,
  `"-P5"`, `"A4"`), keys (`"eb"`, `"c#m"`, `"d dorian"`, a signature, `:none`) and key estimation (Temperley's
  profiles). Written names are kept (`->mei` writes them; `mt/pitches` gives them back; `set-midi` keeps a
  flat a flat); `mt/transpose` takes intervals and moves names by them (a number of semitones becomes the
  interval it is usually written as) and `mt/invert` mirrors names on the line of fifths; `mt transpose M3`.
  `:key` on the tree, a section, a voice or a measure: key signatures and their changes, accidentals that
  last the bar, courtesy accidentals, `accid.ges` for the sounding ones; `:key :none` / `:accidentals
  :every` write every accidental. Notes without a name (numbers, Hz, a freqt's strokes) are named by
  `mt/spell` (a Viterbi on the line of fifths: near the key, chromatic lines rising in sharps and falling in
  flats, chords in thirds), used by ->mei and the quantizer. By hand: `#` on a selected note of a tree's
  score cycles its spelling; shift-alt-click a note of a freqt's score (`(enharmonic! :bN t midi [name])`,
  kept in `:quant :spell`); `(quant :bN {:key "eb"})`. `:cents` on a named note is now a deviation in cents
  (it was added as semitones). Tests: `tests/cljs/spell.cljs`.
- **Quantization, stages 4–6** (issue #86). **Voices**: overlapping strokes (or notes of a tree without
  measures) are separated into voices by pitch proximity (`:voices`, 2 by default; chords stay together, two
  lines that meet go one to each), quantized on the same points and written as layers of one staff (`:staff`
  on a `:voice`: voices that share it are its layers; an empty second layer is not written); a note held
  through another voice's triplet is not written in the triplet. **Nested divisions**: a beat in halves (a
  dotted beat in its eighths) with a division each — an eighth and a triplet of sixteenths (`:nest`).
  **Microtones and glissandi** in `mt/->mei`: quarter-tone accidentals (`1qs`, `3qs`) for pitches half-way
  between semitones; a note that bends (`:gliss`) into the next one is a `<gliss>` line, else a text.
  **Choosing another division**: alt-click a note of a freqt's score divides its beat the next way
  (`qz/choices`, `qz/next-choice`; `:fix {beat choice}` with n, `[n1 n2]` or `[:merge n]`); the choices and
  options are kept in the buffer as `:quant` (a `[:quantize {…}]` event, in its text, its diff and the
  merge of branches). REPL: `(quant :bN [opts])`, `(divisions :bN t)`, `(division! :bN t [choice])`.
- **Quantization: a freqt's score in real measures** (issue #86, stages 1–3). A `freqt` shown as a score is
  no longer rounded to a sixteenth grid: `kairotic.quantize` turns its strokes into a measured tree that
  `mt/->mei` writes. The meter comes from the bar grid (`[1.5 1.5]` → 6/8, `[1.5 1.5 1]` → 8/8 [3+3+2]);
  each beat (or group) takes the division that costs least — distance of the notes to its points, depth of
  the points it uses, being a tuplet, notes lost — and two beats can make a half-note triplet; small gaps
  before the next note are legato, a note too short for any point is a grace note, ties cross barlines and
  leave tuplets. The same for trees without measures (each voice on its staff). `(quantize :bN [opts])`
  gives the tree (`:meter :divs :merge :grace :legato :chord :w`); `(as-tree :bN)` still reads the strokes
  exactly. The header says *quantized*.
- **Metric spelling in `mt/->mei`** (`mt/metric-split`): outside tuplets a value is cut where the beats must
  be seen (a quarter off the beat over the middle of 4/4 → two tied eighths; quarter–half–quarter and
  eighth–quarter–eighth syncopations stay), a rest that fills its bar is a bar rest, and a dotted whole and a
  breve are written as such. Notes take **`:tie true`** (one sound with the next note of the same pitch,
  tied across a barline or into a tuplet; `mt/events` joins them) and **`:grace true`** (a grace note, no
  time). Tests: `tests/cljs/quantize.cljs`, more in `tests/cljs/mt.cljs`.
- **Loudness and silences in patterns**: an event with `:amp` (0…1) makes the player send `[:gain amp]` on
  its Hz outlet just before its notes; **`@kairotic/synth` 0.3.0**: `synth~` takes `[:gain v]` (also `:amp`,
  `:vel`) as the level of the notes that start after it, as a polyphonic `faust~` already did. `nil` is a
  silence too, as `:rest` is, in `:degree`, `:note` or `:freq` (`[0 nil 4]`).
- **`@kairotic/patterns` 0.1.0: patterns after SuperCollider's and Overtone's** (discussion #84). A pattern is
  a lazy, perhaps endless, sequence of event maps; what travels (history, rooms, links) is its source and a
  seed, and each tab makes the events, so everyone hears the same. `pbind [seed] [repeat] [loop]` is a code
  box in EDN — constants, vectors (the shorter ones start again until the longest ends) and generators
  `#pat/seq` `#pat/choose` `#pat/shuffle` `#pat/white` `#pat/walk` `#pat/series` `#pat/hold [beats […]]`
  `#pat/chord`, each key with a seed of its own — safe in a room; a map on its inlet replaces it,
  `[:set k v]` one key. `pattern [seed]` is the same as Clojure code (pbind, pwhite, pchoose… and seeded
  `rand`), trusted like a script. `player [bpm] [quant]` plays one on `start`/`stop` (its own clock, quant to
  meet other players, `[:bpm x]` without a jump), one step per bang, or at a position in beats (a number,
  from a ramp: every event a span that sounds while the position is inside it, entered at its onset going
  forwards and at its end going backwards, `:dir :back`; `seek p`, or a step far larger than the ones before
  it, jumps; `edges`, `spread`): Hz and voice ids for
  synth~ or a polyphonic faust~, the whole event, the beat. A new pattern while it plays goes on from the
  same beat. Pitch: `:freq`, `:note`, or `:degree` with `:scale` `:root` `:octave`. The machinery is in the
  core (`kairotic.patterns`, through `api/…`: `api/pattern-events`, `api/event-hz`, `api/compiled`,
  `api/code-model`…). Tests: `tests/cljs/patterns.cljs`, `tests/patterns.mjs`.
- **Data boxes of any class**: a component with `:sends (fn [box] value)` is sent by the page when its text or
  data changes, as a tree box sends its tree (how pbind and pattern send their patterns).
- **Polyphonic `faust~`**: a source that declares `declare options "[nvoices:8]";` (the Faust
  convention) is compiled as voices played by faustwasm's own allocator, in one AudioWorklet, with an
  optional `effect = …;` from the same source applied to their sum. As `synth~`: Hz on the left and
  voice ids on a second inlet (a `keyboard`, a `reader`, `mt play`), one note per id — a new id starts
  it, one that is gone releases it, one whose pitch changes plays it again; a number plays one voice,
  `[:gain v]` sets the velocity of the next notes, `:stop` releases them all, and any other `[:name v]`
  goes to every voice (or to the effect). Notes are sent as MIDI pitches with decimals, which the
  allocator turns into Hz without rounding: any tuning sounds as written. `freq`, `gain` and `gate`
  leave the box's sliders (the voices set them). A source without `nvoices` is mono, as before. The
  help of `faust~` has four more steps (a keyboard, a score in several voices, a just triad, an
  effect), and Claude knows how to write one. Tests: `tests/faustpoly.mjs`.

- **`@kairotic/synth` 0.2.0: `gendy~ [freq x-step y-min y-max y-step breakpoints]`**, a dynamic
  stochastic oscillator after Xenakis's GENDY (and GendyJS by Andrew Bernstein, MIT): each breakpoint
  keeps its own amplitude and duration, both walking between mirror barriers cycle after cycle. A
  number sets freq, `[:x-step 40]` one parameter, a list of six all of them; a signal on its inlet adds
  to the frequency (FM). Quiet by default (±0.15, 220 Hz), with a one-pole DC blocker; changing its
  breakpoints keeps the wave (no click) and a new text updates it without rebuilding the node. Its help
  patch has four steps (the two walks, breakpoints, FM). Tests: `tests/gendy.mjs`. The new version is
  served by the page until the tag `synth-v0.2.0` publishes it on npm.

- **Components off the patch** (issue #8): a `component` box defines a class and has no inlets nor
  outlets, so the patch no longer draws it (nor selects, frames or anchors marks to it). The
  **Components** tab keeps the work's definitions — the class each defines, whether it compiles (and
  why not), where it is (sub-patches too) — with **New component**, **Edit** (its code in the code
  window), **Publish** and ×; a click on a row chooses it, and the Claude tab's "change the selected
  component" changes the one chosen (or the one open in the code window). Writing `component` in a new
  box makes a definition there; `(new-component!)` from the REPL. It is still a box of the work: its
  history, its code (`(box :bN "component" 0 0)`, `(code :bN …)`), links and embeds are unchanged, so
  older works open as they were, without the column of definitions on their paper.
- **Tasks**: a component can ask the world for something (a URL, an API) without leaving its pure logic.
  It declares `:tasks {:get (fn [x box] promise)}`, asks with the effect `[:get x]`, and the engine gives
  the outcome back on inlet `:task` (`{:task :get :arg x :value v}` or `:error`), with or without ▶. The
  effect `[:keep d]` keeps it as the data of the box, as a gesture of the history (`(keep! :bN d)`): the
  same for everyone in a room, and going back does not ask again; in a jam, only whoever played the
  message keeps it. `api/http-get` and `api/url-of` help the tasks; the in-app Claude knows the pattern.
- **`@kairotic/data` 0.1.0**: `fetch [json|text|edn] [live]` (what is at a URL, kept in the work) and
  `edn [w h]` (any value as a tree to open and pick from, after Portal).
- The whole data of a box written while its class is still loading (a package) is no longer lost.

## 0.2.0-alpha — 2026-10-23

The second cycle: the app learns to draw and to write on itself. After four new studies (24–27:
draw, overlay, layers, geometry), a patch has **layers** with annotations anchored to its boxes and
projections of their views; components get a richer **shapes** vocabulary, parts you can press and a
generic **`draw`** box; music theory becomes geometry in **`@kairotic/theory`**; listening grows
(`monitor`, recording from a point, overwriting a take); and each community can run **its own relay**.

### Highlights

- **Annotations and layers**: **Annotate** draws lines, arrows and texts on a layer, each point anchored
  to the box nearest it (it follows the box; a deleted box leaves its marks on the paper). Layers go over
  or under the boxes, in the patch view and/or the presentation. Marks can be moved, whole or by one
  end. `(mark …)`, `(move-mark …)`, `(unmark …)`, `(layer …)`, `(project …)`: one event each, part of the
  code and of links.
- **Projections**: `(project :b9 :viz [x y w h])` draws a box's view again, at another size, on a layer
  — a `monitor` or a `tonnetz` large behind the presentation.
- **Shapes**: `:curve`, `:group` (moved, turned, scaled), `:opacity` and `:hit` (a part of a view that can
  be pressed: the component's `:gesture` gets `:hit`).
- **`draw [w h]`**: a view made of the shapes that arrive as messages (also written as a msg: `circle 40
  40 10 accent hit sun`), with named shapes to move and shapes that send their `:hit` when pressed.
- **`@kairotic/theory` 0.1.0**: `pcclock`, `fourier`, `tonnetz`.
- **`@kairotic/analysis` 0.3.0**: `monitor`; `transcribe` records from a point and over a take.
- **Relays**: choose, test and share the relay from the session manager; `npx @kairotic/relay`.
- **Storage**: the browser's copy of the graph in IndexedDB (no more `localStorage max!`).
- **Before the release**: help patches with several steps, a rest of a score becomes a note again, parts
  of a view easier to press, boxes never see-through, nothing moved by mistake in presentation.

### All the changes

- **Help**: a help patch can have several steps, one use each (`:steps` in the help of a class): it
  opens as a lesson, ◀ ▶ travel between them, and the Help tab lists them (a click opens that step).
  `freqt` gets its help patch (drawing and playing it, a tuning and a grid, as a score, the viewer of a
  tree); `canvas` (an automation, a path) and `mt` (a canon, playing it) more uses. The Help tab no
  longer shows the history of the prototype (the studies and the glossary of old names stay in the
  repository), nor mentions of the studies in its pages. Two new tutorials: *Harmony as geometry*
  (`pcclock`, `fourier`, `tonnetz`) and *Annotations and layers* (marks, layers, `draw`).
- **Score**: a rest can be selected and becomes a note again — Enter (the pitch of the note before
  it in its staff), ↑ ↓ (a step above or below that one), a…g (the nearest note of that name); on a
  note, a…g changes its pitch to the nearest one of that name.
- **Patch**: boxes are always opaque (a selected box and a msg mixed their tint with the box colour), so
  wires never show through them.
- **Presentation**: a plain drag no longer moves a box — so a `freqt`, a `canvas` or a knob is not moved
  by its header or its grip while playing; ⌥/Alt+drag moves it.
- **Parts of a view** (`:hit`): a press near a small part finds it (the nearest within 10 px,
  `shp/hit-near`), the part under the pointer is highlighted (`shp/only-hit`), and the pointer is the
  same hand over every played view (no resize arrows on `draw`, `tonnetz`, `pcclock`, `fourier`, knobs
  or numbers).

- **Layers** (Study 26): a patch can have `:layers` (`{:z :over|:under :show #{:patch :present}}`),
  `:marks` (`{:layer :kind :line|:arrow|:text :pts|:at …}`, points `[:bN dx dy]` or `[:patch x y]`) and
  `:projections` (`{:bN {:layer :rect [x y w h]}}`), changed by the events `[:layer id l]`,
  `[:annot id m]` and `[:project id p]` (nil removes). Deleting a box moves its marks' points onto the
  paper and drops its projection; merging keeps each mark, layer and projection as its own unit. In the
  presentation a mark follows where its boxes are presented (and is not drawn if one of them is not).
  The **Annotate** bar: Draw, Arrow, Text, Move, Erase, the layer, over/under, patch/presentation;
  `(annotate :arrow)` · `(annotate false)`. **Move** drags a mark — each point keeps its anchor, so one
  anchored to a box still follows it — or one end of a line or an arrow, anchored again to the box
  nearest where it is let go; `(move-mark :a1 dx dy)`. Tests: `tests/layers.mjs`.
- **`kairotic.shapes`**: `[:curve {:points …}]`, `[:group {:x :y :rotate :scale} [shapes]]` (4 deep),
  `:opacity` on groups too, and `:hit` on any shape; `shp/hit-at` finds the shape pressed from the
  shapes themselves (on top wins; inside groups, turned or scaled). The `:gesture` of a component gets
  `:hit`. Tests: `tests/theory.mjs`.
- **`draw [w h]`** (core): a shape adds, a list of shapes replaces, `[:set k shape]` adds or replaces the
  one called k, `[:unset k]`, `clear`; positional shapes for msg boxes (`circle cx cy r`, `rect`, `line`,
  `arc`, `text x y "…"`, with a colour and `hit name`); a shape with `:hit k`, pressed, sends k.
- **`@kairotic/theory` 0.1.0** (Study 27): `pcclock [notes]` (the set, the sets before it, axes of
  symmetry; prime form, interval vector, the class pressed), `fourier [notes]` (six coefficients with
  their trails; magnitudes and phases), `tonnetz [notes]` (lit nodes, triads, the path of the harmony on
  the nearest copy of the lattice; the triad, the class pressed). Lists of pitches, notes one by one, or a
  chroma. The first version is published by hand; then `theory-vX.Y.Z` tags publish it.
- **Studies 24–27** in `studies/`: draw (thi.ng/geom and WebGL), overlay (marks on Verovio, monitor),
  layers (marks, projections, a WebGL background), geometry (theory views and the new shapes).
- **Choosing the relay (Pages)**: in the session manager, **Relay** shows the relays the page syncs
  through and whether each answers (connected, connecting, waiting for it); a relay can be tested
  (`wss://host/gun`, also written as `https://host` or `host`), used, removed, and the page can go back
  to the site's relays or work without one. Choosing reloads the page with `?peer=…`. While the relays
  are not the site's, the address keeps `?peer=…` and each room has **Copy link**, which carries it: whoever
  opens it syncs through the same relay and finds the room.
- **`@kairotic/relay`**: the relay as an npm package, `npx @kairotic/relay [--port 8765] [--data ./radata]`
  (`--help`), so each community can run its own; with a Dockerfile, `relay/fly.toml`, `render.yaml` and a
  workflow that publishes it on a tag `relay-vX.Y.Z` (the first version by hand).
  0.1.1 is the same code as 0.1.0, published by that workflow (trusted publishing, with provenance).
- **Pages: the browser's copy of the graph in IndexedDB** (GUN's RAD, `site/vendor/gun/lib/`), not
  in localStorage. GUN's localStorage adapter kept everything the browser had seen — its works and the
  rooms a relay sent — as one JSON of at most 5 MB; once full, every save failed with
  `localStorage max!` (the intermittent failures of the tests). What an earlier version left there is
  brought over the first time the page opens (merged by its states: what a relay has that is newer
  stays), and leaves localStorage a minute later or more (other GUN apps of the same origin keep theirs).
  Read from IndexedDB, a large document can arrive in parts: a read waits for the whole of it (json and
  del), and subscriptions skip the parts.
- **`?peer=off`**: no relay at all, remembered like any other choice (`?peer=none` still goes back to the
  site's relays). The browser tests open the app this way, so they no longer write to, or depend on, the
  public relay. Tests: `tests/browser.mjs` (storage).
- **`monitor [seconds] [name …]`** (`@kairotic/analysis` 0.3.0): draws whatever arrives over the last
  seconds (6 by default), one lane per inlet — one per name written after the seconds (`monitor 6 rms
  centroid chroma` has 3 inlets), or one. A number is a line in the range it has had in the window, a
  list of numbers a strip of cells with one row per element (chroma, mfcc), anything else (a bang, a
  word) a mark. Time is that of the messages: the right edge is the last one. Lines keep about 150 points
  in the window, strips 48 columns, marks the last 64; a clock that goes back (the engine started again)
  starts it over. Tests: `tests/analysis.mjs`.
- **Shapes: `:opacity`** (0…1) on any shape of a component's view (`kairotic.shapes`), for the cells
  of `monitor`.
- **Overwrite (punch-in/out)**: `ovr t` — `msg ovr 4`, or `[:ovr 4]`; `ovr` alone from 0 — on a
  `sample`, a `record` or a `transcribe` replaces only what the take covers, from t to where it stops,
  and keeps what came after it (`rec t` still replaces everything after t). A sample joins its first t
  seconds, the take and the rest of its sound after the take; a record or transcribe cuts, at each
  write, what the take covered since the last one, with the new edit `[:cut t1 t2]`: strokes inside are
  erased, those that cross an edge end or begin there, one that spans the window is split in two (the
  part after it a new stroke). `[:cut t]` keeps meaning everything from t on. `@kairotic/analysis` 0.2.2.
- **Recording from a point (punch-in)**: `rec t` — `msg rec 4`, or `[:rec 4]` — on a `sample`, a
  `record` or a `transcribe` keeps what was there before t and records from t on, replacing what came
  after; plain `rec` still starts from 0 and clears. t is in seconds (beats for transcribe). A sample
  joins its first t seconds (silence if it was shorter) with the take, in as many channels as it had; a
  canvas or freqt gets the new edit `[:cut t]`, which erases the strokes that begin at t or later and
  ends at t those that cross it (the point at t interpolated on the scale of the axis), in the same event
  as the first strokes of the take. Strokes of a `record` take from t have ids of their own, so they do
  not replace kept ones; its Y axis is left as it was. `@kairotic/analysis` 0.2.1. Tests:
  `tests/cljs/record.cljs`, `tests/record.mjs`, `tests/sounds.mjs`, `tests/analysis.mjs`.
- **`record [lo hi] [log] [tolerance]`**, a new core class: any stream of numbers into a canvas (or a
  freqt) as strokes over time — a knob, `snapshot~ 50 rms`, a descriptor of `features~`, a position.
  `rec` starts a take from 0 (its first write clears the buffer), `stop` ends it, a bang on the right
  ends a stroke. A value holds until the next one (a staircase: senders like snapshot~ send only what
  changed), simplified within `tolerance` (1% of the range without it). Time in seconds from rec; the
  axes of a canvas follow the take (Y fixed with lo hi). At most one write every 2 seconds, each one
  event of the history. Read back with `reader~` as an automation. Tests: `tests/cljs/record.cljs`,
  `tests/record.mjs`.
- **`transcribe`** (step 4 of audio input; `@kairotic/analysis` 0.2.0): writes what `pitch~` hears into
  a `freqt`. `rec` starts a take from 0 (its first write clears the freqt), `stop` writes what is left;
  in `notes` mode each note is a flat stroke at the pitch it holds longest (the freqt's tuning or score view
  rounds it, so microtones stay), a new one when the pitch moves more than 0.6 of a semitone or an
  `onset~` bang arrives on the right; in `glide` mode a stroke follows the pitch (points every 10 cents,
  64 at most). Times are beats at bpm (60 by default: one beat a second); notes shorter than ms (60) are
  left out. It writes at most every 2 seconds, each write one `[:batch …]` event of the history. Tests:
  `tests/analysis.mjs`.
- **A sound loaded in an earlier session keeps its length and picture**: read back from this browser's
  store, it was not described again, so `(load-sound! :bN url)` wrote only `{:audio … :url …}` and the
  box drew no waveform. Now it learns its sample rate, length, channels and peaks as when it was stored.
- **`github:` without `@ref` finds the file**: jsDelivr then serves the latest semver tag of the
  repository, not its default branch, so a file added after that tag was not found (in this repository
  the only such tag is `v0.1.0-alpha`). Now it looks at `@main`, then `@master`, then that tag; a
  file jsDelivr does not have comes without the CORS header, so any failure tries the next place. Why a
  sound could not be loaded is said in words — not found (and where it looked), refused by the site
  (CORS) or unreachable, not a sound — instead of always suggesting CORS.
- **`msg` sends strings**: text between quotes is a string — `msg "https://…"`, `msg "two words"`,
  `msg url "github:…" 3` — with `\"` and `\\` inside; numbers and words are as before (`msg stop` is
  still `:stop`). Until now every word was a keyword, so a box that takes text got `:"…"` with its quotes.
  Tests: `tests/cljs/msg.cljs`.
- **A `msg` with a URL loads a sample**: `msg https://…`, `msg "https://…"` and `msg url github:…` now
  work (a msg sends its words as keywords, which the sample ignored). A word or string the sample does
  not understand is said in the REPL instead of doing nothing.
- **Sources of sounds that work without CORS problems**: a sample's URL can be
  `github:owner/repo@ref/path.wav` — any file of a public GitHub repository, served by jsDelivr (the
  banks of Dirt-Samples, a repository of your own sounds) — or `freesound:id`, the preview of a
  Freesound sound fetched with the API key of whoever opens the work: each person their own,
  `(freesound-key! "…")`, kept only in their browser and never in a work, a link or a room. A Freesound
  sound keeps its credit (name, author, licence, page) beside its description and shows it in the box;
  `(credits)` lists the credits of the work; `(sounds "kick" {:max 2 :license "cc0"})` searches
  Freesound and prints the line that loads each result. Without a key the box says it needs one. Tests:
  `tests/cljs/sounds.cljs`, `tests/sounds.mjs`.
- **Presentation is for playing** (issue #57): in Present and in Release/Perform embeds a double-click
  creates no box, no wires can be drawn, and nothing is selected with the mouse (no frame, ⇧+click,
  ⌘/Ctrl+click, ⌘/Ctrl+A; a click on a box does not select it, so Delete removes nothing). Switching to
  presentation clears the selection. In the editor's Present a box can still be dragged to a new place,
  one at a time; in a Release/Perform embed it stays. Tests: `tests/present.mjs`, `tests/embed.mjs`.
- **Share/Export** is the new name of the Embed button and its panel: a link to share the patch, or
  an iframe to put it in another page. The class names and the commands stay (`embed-link`, `?embed`).
- **Links after `#`** (issue #55): every link Kairotic makes (Embed, `(embed-link)`, `ask-link`, the
  links of the Claude log and of Feedback) carries its parameters after `#` — `…/kairotic/#code=…&present`
  — so a long patch is no longer refused by the server (414: the request line too long). The page reads
  the same parameters after `?` or `#` (after `#` wins), the Pages boot too (`#embed`, `#present`: no
  relay), and a new link pasted in the same tab opens it. `?` links keep working.
  Tests: `tests/embed.mjs` (a link after `#` with a patch of about 20 KB).
- **Samples from URLs**: a `sample` can hold a sound from a URL — `(load-sound! :bN "https://…")`, a
  string (or `[:url "…"]`) on its left, or `(sample! :bN {:url "…"})` in the work's code, links and
  rooms. Every browser that opens the work fetches it by itself when the box is drawn (or a `reader~`
  needs it), decodes it at the engine's rate and keeps it in IndexedDB under a key made from the URL, so
  shared sessions and tests have the same sounds everywhere without sending audio through the history.
  A description that is only a URL learns its length and peaks once loaded; the box says "loading…" or
  "could not load its URL". Accepted: http(s), paths of the page (`sounds/voice.ogg`), `data:` and
  `blob:`; never `javascript:`. A test sound, `tests/assets/a440.wav` (CC0), is served with the tests.
  Tests: `tests/cljs/sounds.cljs`, `tests/sounds.mjs`.
- **Embed: Release/Perform** (issue #50), in place of *Presentation, fullscreen*: its link always
  carries a release of the patch (its presets boxes keeping their presets, as `(release)` makes it; also
  from a tutorial or a help patch) and always opens in Perform, so what is played or changed in the
  frame is a take, never the work. The link work is named «Link · release». `?present` stays its
  address, so links made before open the same way; `(embed-link :release)` (or `:perform`, `:present`).
  Tests: `tests/embed.mjs`, and a check in `tests/release.mjs`.
- **`@kairotic/analysis` 0.1.1**, the first version published from GitHub with trusted publishing
  (0.1.0 was published by hand): the same components. Works pin 0.1.1; the publishing workflow now
  answers to `analysis-v*` tags.
- **`@kairotic/analysis`**, a new official package (step 3 of audio input): from any signal into
  messages and pictures. `pitch~ [lo hi] [threshold]` — YIN in its own AudioWorklet, every 1024
  samples: Hz on the left (0 once when it stops hearing a pitch), clarity on the right, a view with the
  note and its cents. `onset~ [threshold] [ms]` — a bang at each attack and its strength, from the
  growth of the spectrum against the median of the last frames. `chroma~ [ms]` — 12 values from C to B
  and the strongest class as a word, with 12 bars. `features~ [ms] [descriptor …]` — one outlet per
  descriptor (rms, energy, zcr, loudness, centroid, spread, flatness, rolloff, kurtosis, skewness,
  slope, crest, sharpness, perceptualSpread, mfcc, chroma; centroid, spread and rolloff in Hz).
  `spectrum~ [lo hi]` — the spectrum drawn on a log scale. Every box sends only what changed. The
  descriptors are [Meyda](https://meyda.js.org)'s (MIT), loaded from jsDelivr the first time one is
  used; all the boxes use frames of 2048 (Meyda keeps filter banks for one size). The API learns
  `api/load-script` (a classic script, once per page; `npm:` through jsDelivr) and `api/hz->midi`,
  `api/midi->hz`, `api/midi-name`, `api/pitch-class`. Essentia.js stays out (AGPL): a separate package
  later, if wanted. Tests: `tests/analysis.mjs`.
- **Recording buffers** (step 2 of audio input, after `adc~`): a new core class, `sample [seconds]`,
  records what reaches its left inlet on `rec` until `stop` (or until it has `seconds`, 60 by default;
  ■ keeps what was heard), `clear` empties it and a bang sends its length in seconds, as does every new
  recording. Its right outlet is a buffer like a canvas's: a `reader~` plays it at the position of a
  `phasor~` (0 its start, 1 its end), so speed, direction and scrubbing are a matter of the position
  signal; the new `!/` (and `!-`), arithmetic the other way round, turns its length into Hz. The sound
  stays in this browser (IndexedDB) under the hash of its samples; the history and the work's code keep
  only its description, `(sample! :bN {:audio hash :sr :frames :channels :peaks})`, enough to draw
  it anywhere and to say when its sound is not there. `(load-sound! :bN)` decodes a file into it,
  `(save-sound :bN)` saves it as WAV. The native loops live in `core/kairotic/sounds.mjs`; the tap of
  the API learns `:active` and `:flush`, and `api/effect!` lets an audio node ask the page for an effect
  of its box. Tests: `tests/cljs/sounds.cljs`, `tests/sounds.mjs`.
- **Release, presets that travel, and points of the history forgotten** ([#45](https://github.com/bonuoq/kairotic/issues/45)):
  - A `presets` box can keep its presets in its data — `(store-presets! :bN)` copies the keyframes it
    uses, only what changes between them; `(presets! :bN […])` sets them. A box that keeps presets uses
    them instead of the history, and they are part of the patch: its code, `?code=` links and embeds.
  - **Release…** in the history bar (`(release)`) makes a new work (solo, or local without an account)
    with a compact history: one point per keyframe, labels kept, each written as the changes from the one
    before in one `[:batch …]`, then the work as it is, every presets box keeping its presets. The original
    work is not touched.
  - In a solo or local work, ⇧+click points of the history and **Forget…** them, after a warning: the
    moments after them stay exactly as they are (runs of points become one change), the work at those
    moments is lost. Tips of branches and branch points cannot be forgotten; rooms use a release instead.
    REPL: `(forget-points [["id" k] …])`.
  - New history event `[:data :bN d]`, the whole data of a box (merges treat it as the whole box), and
    `kairotic.release/patch-diff`, the events that turn one patch into another. Tests:
    `tests/cljs/release.cljs`, `tests/release.mjs`.
- **Sound from outside, and back into messages** (step 1 of audio input, recording buffers and the
  `@kairotic/analysis` package): three core classes in a new module, `core/kairotic/input.cljs`.
  `adc~ [channel …]` is the audio input — the microphone or the sound card, one outlet per channel
  (`adc~ 1` by default) —; at ▶ it asks for the microphone once and takes its sound as it is, without
  the echo cancellation, noise suppression and automatic gain made for calls; every `adc~` shares one
  stream, closed a moment after the last one stops. `snapshot~ [ms] [rms|peak|db]` turns a signal into
  numbers every ms: its value, or its level; it sends only what changed and has a small meter of its
  own. `scope~ [ms] [zoom]` is an oscilloscope in the patch, steady on a rising zero crossing; dragging
  over it zooms and changes the time, written in its text on release. Underneath, the **API** (still
  version 1: only additions) opens the way back from the sound: `api/report!` lets an audio node give
  its own box what it finds, which the box's `:receive` gets on inlet `:audio`; `api/tap` is a worklet
  that hands a signal to the page every hop samples as frames, a summary (last, rms, peak) or a trace
  (min and max per column), with the loops over samples in the worklet; `api/retap`, `api/db`. Docs:
  guide · guía, writing a component · escribir un componente. Tests: `tests/cljs/input.cljs`,
  `tests/audioin.mjs` (the test browser runs with a fake microphone).
- **The panel on the right can be hidden and resized** ([#40](https://github.com/bonuoq/kairotic/issues/40)):
  **»** in its header (or **›** on the bar beside it) hides it and the patch takes the room; **‹** brings
  it back, and so does asking for a tab (? or F1 on a box, `(docs …)`, a tutorial, the Code tab). Drag
  the bar between patch and panel to set its width (a double-click on it hides or shows it). Kept in this
  browser, not in the work. REPL: `(side-panel false)`, `(side-panel true)`, `(side-panel 480)`,
  `(side-panel :auto)`.
- **Canvas, freqt and score boxes can be resized** ([#40](https://github.com/bonuoq/kairotic/issues/40)):
  drag their bottom-right corner; the size stays in the work as one event, `[:size :bN w h]` (a change of
  layout for Perform, its own unit for merges), and the work's code writes `(resize :bN w h)`. A score
  reflows its notation to the width and keeps the height of the notation. A double-click on the corner,
  or `(resize :bN)`, brings back the default size. Tests: `tests/layout.mjs`.
- **Present the selection** ([#42](https://github.com/bonuoq/kairotic/issues/42)): pressing **Present**
  with boxes selected that are not in the presentation yet asks whether to present them; *Present the
  selection* puts them in it where they are in the patch, as one event of the history. REPL:
  `(present-in-place :b3 :b4)`. Tests: `tests/present.mjs`.
- **Tutorial: Presets — recall, morph, generate** (`(tutorial "presets")`, composition track), with the
  FM synthesizer of [#42](https://github.com/bonuoq/kairotic/issues/42): three keyframes (calm, pulse,
  storm), a `presets` box played by `msg 1 2 3`, a knob that morphs, `keep`, a bang that generates, and
  the controls presented as a panel.
- **Presets from the keyframes of the history** ([#35](https://github.com/bonuoq/kairotic/issues/35)):
  every keyframe (◆ snapshot, or take kept from Perform) is a preset of the work — the text of each
  box then, sub-patches included: its arguments and the values its controls keep (a knob, `adsr~`,
  `space~`). The new core class `presets` plays them: a number or a label on the left **recalls** a
  keyframe, as one event of the history (boxes added or removed since, lines and buffers are not
  touched); a position on the right **morphs** — `1.5` is halfway from the first to the second — moving
  the controls as messages, as a drag does (log knobs geometrically, envelopes element by element, the
  knob that drives it left alone), until `keep` writes them; a **bang** (or `[:generate seed]`)
  **generates** a new preset: what is the same in every keyframe stays, numbers that change take a
  value within their range, words that change are one of theirs. Its outlet sends the values of the
  controls it set. `presets intro verse` uses only those snapshots. REPL: `(keyframes)`, `(recall 2)`,
  `(morph 1 2 0.5)`, `(morph :keep)`, `(generate 42)`. A new history event, `[:batch [ev …]]`, writes
  several changes as one (merges and takes understand it). Docs: guide · guía. Tests:
  `tests/cljs/presets.cljs`, `tests/presets.mjs`.
- **Type the value of a numeric control** ([#32](https://github.com/bonuoq/kairotic/issues/32)): a
  double-click on a `number` box, on a knob — or any component whose `:gesture` gives numbers (a keyboard
  gives notes, so it plays as before) —, on a slider of a code box such as `faust~` or on the value
  written beside it, or on such a control presented in the panel of a sub-patch, opens a small field
  with its value. Enter (or leaving the field) applies the number as the same gesture a drag leaves in
  the history: a knob is rewritten with it in its text, after its own `:receive` has kept it within its
  range; a slider keeps it within its min and max; a number box sends it. Esc closes the field with no
  change (on a slider it also undoes the jump of the first click). Accepted: `440`, `-3.5`, `.25`, a
  decimal comma (`0,5`), `1e-3`, a ratio (`3/2`); anything else is refused and the field stays open.
  Tests: `tests/numinput.mjs`.
- **Recipes beside kept buffers** ([discussion #17](https://github.com/bonuoq/kairotic/discussions/17), after
  [Rastrum](https://github.com/smoge/Rastrum)): `(keep! :bN)` now keeps, beside the buffer it writes,
  the recipe that made it: the tree as it arrived, the boxes and lines upstream as code, and the box it
  came from, all in one event (`[:kept …]`). While the buffer is unchanged, a freqt shown as a score keeps showing the
  tree in measured notation and `as-tree` returns it; once the buffer changes the recipe is marked
  stale (the header says so). `(recipe :bN)` reads it, `(remake! :bN)` writes its tree back. The work's
  code writes recipes as `(recipe :bN {…})`; the Data view shows `:recipe` beside `:data`; merges treat
  a recipe as its own unit.
- **No more `score` class: a score is a view of a `freqt`** ([discussion #30](https://github.com/bonuoq/kairotic/discussions/30)):
  `score` and `freqt` were the same buffer with the same behaviour, so only `freqt` remains. It is drawn
  as a canvas or as a score (`(view :bN :score)`, ⇄ in its header) and has the third outlet, **edits**,
  for the tree it shows as a score. A box written `"score"` — in older works and histories, in code, or
  typed — is read as a `freqt` shown as a score (a score drawn as a canvas becomes a plain freqt), so
  nothing breaks. Help, docs, tutorials and Claude's guidance now use `freqt` + `(view … :score)`.
- **One box, several views of its data; any buffer as text** ([discussion #30](https://github.com/bonuoq/kairotic/discussions/30)):
  a class can offer `:views`, and each box keeps the one it shows — `(view :b2 :score)`, or **⇄** in its
  header. A `tree` box can be shown as a score in the same box, and its notes (↑ ↓ + − Delete) edit its
  own tree, with no edits wire; a `freqt` can be drawn as a score and a `score` as a canvas. A separate
  `score` box is still the viewer of a transformed tree (`tree → mt … → score`). Models can write and
  read their data as text (`:source`, `:read`, `:diff`): the buffer of a `canvas`, `freqt` or `score`
  opens as EDN in the code window (**{ }** in the header, a double-click on its right, or `(source :bN)`),
  and applying it (Ctrl+Enter, or `(code :bN "…")`) writes only what changed, as one event of the history.
  Text that cannot be read is refused, saying why, and stays in the window. Tests: `tests/cljs/views.cljs`,
  `tests/views.mjs`.
- **Grouped meters and metric weight** ([discussion #17](https://github.com/bonuoq/kairotic/discussions/17)):
  a measure groups its units with `:groups [2 3]` or `{:meter "5/8[2+3]"}` (inherited with the meter,
  checked to add up). Scores write grouped meters as 2+3/8 and now **beam** eighths and shorter notes
  by group, or by beat (dotted beats in 6/8, 9/8, 12/8); tuplets beam their own notes. Metric weight
  as composition data: `mt/meter-level`, Barlow's `mt/indispensability` (3/4 and 6/8 rank the same
  eighths differently), `mt/indispensability-at`, `mt/pulses`, and `mt/thin` / the box `mt thin 0.5`,
  which keeps the notes on the strongest positions of each measure. Docs: `docs/mt.md` · `docs/mt.es.md`.
- **Proportional rhythm in musical trees** ([discussion #17](https://github.com/bonuoq/kairotic/discussions/17),
  after [Rastrum](https://github.com/smoge/Rastrum)): `[:rtm {:shares [1 [1 [1 1 1]] -1 2] :pitches "c4 d4"}]`
  writes a rhythm as shares (negative: a rest; `[weight [shares]]` divides one) that fill their measure
  or their `:dur`. Note values and tuplets follow from shares and meter (three shares of a 3/4 bar are
  quarters, of a 4/4 bar a 3:2 of halves; common factors change nothing), nested tuplets included.
  Pitches are given apart and start again when they run out (talea and color); shares can be RTM text.
  `mt/cell-retrograde`, `mt/cell-rotate`, `mt/cell-at` and `mt/cell-replace-at` transform the shares
  (a cell can grow inside itself). Docs: `docs/mt.md` · `docs/mt.es.md`.
- **Fix an issue with Claude**: each open issue in the Feedback tab has a **Claude ↗** link that opens a new
  Claude chat (claude.ai/new) with a prompt written for that issue — review it, fix it on a branch with
  tests, open a pull request. You read the prompt and send it yourself.
- **Canvas, freqt and score answer and obey messages** ([#26](https://github.com/bonuoq/kairotic/issues/26)):
  on the left inlet, edits — `[:stroke pts]`, `[:note t "c4" dur]`, `[:move :t1 dx dy]`, `[:stretch :t1 k]`,
  `[:erase :t1]`, `[:clear]`, `[:axis :y lo hi :log]`, `[:grid-x 0.25 [4]]`, `[:tuning "19-tet"]`, or several
  in `[:batch [...]]` — change the buffer as one event of the history (`canvas-edit!`); questions —
  `[:read x]`, `[:read :y v]`, `[:strokes]`, `[:get :t1]`, `[:count]`, `[:end]`, `[:range]`, `[:data]` —
  are answered on the left outlet. Numbers and musical trees work as before.
- **`reader~` no longer freezes the page** (the patch of [discussion #22](https://github.com/bonuoq/kairotic/discussions/22)):
  its table of a canvas was sampled again after every change of the history (a knob released: about
  0.6 s per `reader~`, 2.4 s with four), because the canvas, rebuilt, was a new object. Buffers are now
  compared by value, tables are kept by what they depend on (several readers of one canvas share one),
  and sampling only asks the strokes that can pass at each point (≈30× faster). Profiling script:
  `tests/profile/d22.mjs`.
- **Calls / Data in the Code tab** ([#15](https://github.com/bonuoq/kairotic/discussions/15)): the EDN tab
  is gone; the Code tab shows the work as **Calls** (editable, as before) or as **Data**, the state the
  history produces as EDN, now in the code editor (read-only, with colours, folding and search) and
  pretty-printed: one box per line, `:text :x :y` first and `:data` last, `:b2` before `:b10`, long
  values broken over lines. The editor bundle takes a `readOnly` option for it.
- **Code editor** ([#8](https://github.com/bonuoq/kairotic/issues/8)): code boxes (`faust~`, `script`,
  `component`, `tree`) are compact in the patch — one row of their code, their status and their
  parameters — and their code opens with a double-click in a window you can move and resize. Inside is
  CodeMirror 6: line numbers, automatic indentation, matching and closing brackets, structural editing
  for Clojure (`@nextjournal/clojure-mode`), Faust highlighting, search and completion (Faust libraries,
  `api/…`, `clojure.core`, tree tags). Ctrl/⌘+Enter applies and keeps it open. The editor is one
  vendored module (`core/vendor/codemirror.mjs`, built by the `vendor` workflow), so Kairotic stays
  static; without it, a plain text area does the same.
  The **Code tab** and the **REPL** use the same editor: in the REPL, Enter evaluates once the brackets
  are closed (otherwise a new line; ⇧+Enter always), ↑ ↓ bring back earlier expressions.
- **Jams carry what is played** ([#11](https://github.com/bonuoq/kairotic/issues/11)): a knob turned,
  a number dragged or a `msg` clicked in a jam is played in the engines of the others too, not only
  drawn. And a control whose value stays in its text (`knob`) sends that value when the text changes
  from elsewhere — another tab of a room, a jam, or a moment of the history you travel to.
- **Functions of `clojure.core` as boxes** ([#12](https://github.com/bonuoq/kairotic/discussions/12)):
  `into [440]`, `map inc`, `get % :freq`, `conj % 440`, `str/upper-case`… are boxes by themselves. Their
  words are EDN arguments; the message goes last (or where `%` is); each argument has a cold inlet; a
  bang sends again. Only pure, finite functions (results of at most 4096 elements), so they are safe in
  rooms. Components can now read their arguments from the whole text with `:parse`, and classes can be
  supplied on demand (`comp/fallbacks`).
- **`keyboard`** in `@kairotic/controls`, from the Gallery ([#2](https://github.com/bonuoq/kairotic/discussions/2)):
  a virtual MIDI keyboard that plugs straight into `synth~` (Hz 0→0, voice ids 1→1) or `faust~` (Hz and
  `[:gain velocity]`), with a gate for `adsr~`. Press and release follow the mouse; ⇧ builds chords that
  stay, `hold` latches. Gestures are now asked once more on release (`:up true`), so what stays in the
  history is a release or the held chord, never a stuck note; ⇧ on the body of such a box reaches the
  gesture and the grip still selects.

- **`@kairotic/controls`**, a new official package: `knob` moves there (written against the Kairotic
  API) and comes into a work by itself when a box uses it, like `adsr~` or `pan~`. The app no longer
  uses the deprecated npm package `kairotic-components`; its sample components `fifth` and `drift` are
  not carried on (they stay in `components/` and on npm for the works of the studies). Single official
  components are gone: every official class now belongs to a package.

- **Inspector on ⌘/Ctrl+click** ([#4](https://github.com/bonuoq/kairotic/issues/4)): a plain click
  selects and moves a box; ⌘/Ctrl+click opens its inspector (arguments and text). Esc closes it.
- **Several boxes at once**: ⇧+click adds a box to the selection (or takes it out), a frame drawn
  from an empty place of the paper selects every box it touches (⇧ adds), ⌘/Ctrl+A selects all.
  The selection moves together (in the patch or in presentation) and Delete removes it. New REPL
  commands: `(move-by [:b1 :b2] dx dy)`, `(present-by [:b1 :b2] dx dy)`, and `(delete :b1 :b2 …)`
  takes several boxes.
- **Compose and Perform** ([#5](https://github.com/bonuoq/kairotic/issues/5)): **Perform** opens a
  take outside the history, from where you are, to rehearse, try and improvise; going back to Compose
  keeps it as a new point (a branch) or discards it. Ctrl+Z works inside the take. In a shared room,
  whoever performs from the same point plays one take together (a **jam**); the others get an
  invitation to join. Commands: `(perform)`, `(compose)`, `(compose :keep)`, `(compose :discard)`,
  `(jam "id")`.
- **Snapshot**: ◆ in the history, or `(snapshot "name")`, writes a keyframe with the work as it is
  now, in Compose or in Perform.

## 0.1.0-alpha — 2026-10-14

The first version of Kairotic as one app, after 23 studies ([docs/studies.md](docs/studies.md)).
From here on the app grows on itself: components, packages and features added to `app/` and `core/`.

### What it is

- A patcher of music where **patch and code are one work**: every gesture is a call, the Code tab
  and the REPL write what the patch draws, and the other way round.
- A **history** that is a tree of events: going back, branching, merging, simultaneous gestures,
  authorship per session; **solo works** and **shared rooms** (claude.ai, or GUN on Kairotic Pages).
- **Sound and time**: Web Audio boxes, Faust compiled in the browser (`faust~`), reading graphic
  buffers at audio rate (`phasor~` → `reader~`), a time queue on the audio clock; official packages
  (`@kairotic/synth`, `@kairotic/spatial`) and published components (`knob`, `fifth`, `drift`).
- **Graphic buffers**: `canvas` (two dimensions) and `freqt` (frequency over time, Scala tunings, bar
  grids), read by `reader`/`reader~`.
- **Music as data**: musical trees in EDN (`tree`, `mt`), drawn as notation (`score`, Verovio),
  transformed, played and edited from the score; the work as a tree of sections and voices.
- **Data that flows**: messages without ▶, data boxes that send themselves only toward what needs
  them, views that send their edits back, loops without time cut.
- **Components** with one contract (logic, view as data, gestures, audio, help), sub-patches,
  abstractions and panels; components defined inside the work; a presentation mode.
- **Learning**: a Help page for every class with a help patch, and bilingual tutorials that open as
  lessons in the history.
- **Claude in the work**: patches and components from a description, checked with the page's tools
  before they arrive; your own Claude account or API key; a log of requests in your browser, shareable
  in the [Gallery](https://github.com/bonuoq/kairotic/discussions/categories/gallery).
- **Embedding**: a patch, a tutorial step, a help patch or a fullscreen presentation inside Notion or
  any page; links carry the patch as data (`?code`, `?src`) or a description for Claude (`?ask`), never
  a key.

### Since the first build of 0.1.0-alpha

- The documentation inside the app, in the Help tab.
- A Feedback tab: bugs, ideas and questions written as GitHub issues.

### New in this version (since Study 23)

- One app in `app/` (the page split in `app/page/*.cljs`) built with `core/` into Pages and the
  claude.ai edition by `site/build.mjs`.
- `kairotic.links`: reading the code a link carries, as a module of its own.
- Tests (links, musical trees, data that flows) in the browser (`tests.html`) and in GitHub Actions.
- Documentation: an index, a guide, concepts, the studies, and a class reference generated from the help.
