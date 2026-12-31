# Class reference

*Made from the help of Kairotic 0.3.0-alpha (the Help tab shows the same, and the help of classes a work defines). Generated: do not edit by hand — `(reference-md)` in the REPL writes it.*

### !-

`!- n`

Arithmetic the other way round: argument - left inlet (!- 1 turns seconds into Hz); lists too.

**Inlets** 

0. a number or a list: subtracted from the right one
1. the minuend (stored)

**Outlets** 

0. the difference

See also: `-`

### !/

`!/ n`

Arithmetic the other way round: argument / left inlet (!/ 1 turns seconds into Hz); lists too.

**Inlets** 

0. a number or a list: what divides the right one (0 if it is 0)
1. the dividend (stored)

**Outlets** 

0. the quotient: !/ 1 gives 1 / the number

See also: `/`, `sample`

### *

`* n`

Arithmetic: left inlet * argument (or the last thing that came in on the right); lists too, and after a list a new argument sends at once.

**Inlets** 

0. a number or a list: times the right one
1. the factor (stored)

**Outlets** 

0. the product

See also: `+`, `/`

### +

`+ n`

Arithmetic: left inlet + argument (or the last thing that came in on the right); lists too, and after a list a new argument sends at once.

**Inlets** 

0. a number or a list: it adds the right one and sends the result
1. the number to add (stored, nothing is sent)

**Outlets** 

0. the sum

**Try:** After a number, the right inlet only stores: change it, then drag the left number to hear (read) the result. A fifth above is + 7. After a list (a chord: [60 64 67]) the right inlet adds at once.

```clojure
(box :b1 "number 60" 40 30)
(box :b2 "number 7" 130 30)
(box :b3 "+ 7" 40 90)
(box :b4 "print" 40 150)
(connect :b1 0 :b3 0)
(connect :b2 0 :b3 1)
(connect :b3 0 :b4 0)
```

See also: `-`, `*`, `/`

### -

`- n`

Arithmetic: left inlet - argument (or the last thing that came in on the right); lists too, and after a list a new argument sends at once.

**Inlets** 

0. a number or a list: minus the right one
1. the number to subtract (stored)

**Outlets** 

0. the difference

See also: `+`

### /

`/ n`

Arithmetic: left inlet / argument (or the last thing that came in on the right); lists too, and after a list a new argument sends at once.

**Inlets** 

0. a number or a list: divided by the right one (0 if it is 0)
1. the divisor (stored)

**Outlets** 

0. the quotient

See also: `*`, `!/`

### adc~

`adc~ [channel …]`

Audio input (the microphone or the sound card): one outlet per input channel, the ones written after it (adc~ 1 by default; adc~ 1 2 for stereo). At ▶ it asks for the microphone, and takes its sound as it is, without the echo cancellation, noise suppression and automatic gain made for speech. Every adc~ shares one stream. On claude.ai it cannot listen (the page may not use a microphone): Kairotic Pages can.

**Outlets** 

0. one signal per input channel: those written after it (1 by default)

**Try:** Press ▶ and allow the microphone: sing or clap and watch the scope and the level. It does not go to dac~, so it cannot feed back; send it through a gain~ to hear it (with headphones).

```clojure
(box :b1 "adc~ 1" 40 30)
(box :b2 "scope~ 20" 40 80)
(box :b3 "snapshot~ 50 db" 240 80)
(box :b4 "print" 240 140)
(connect :b1 0 :b2 0)
(connect :b1 0 :b3 0)
(connect :b3 0 :b4 0)
```

See also: `dac~`, `snapshot~`, `scope~`

### adsr~ · `@kairotic/synth`

`adsr~ [a d s r]`

An envelope that follows a gate, for the factor of a gain~. On the left a gate: a signal (reader~ … gate) or numbers (above 0 it attacks to that level, 0 releases); a bang plays attack and decay and then releases. A list [a d s r] changes its shape (a, d, r in ms; s, the sustain, from 0 to 1), and so does dragging over it: attack, decay and release sideways, sustain up and down (⇧ finer); on release the new shape is written in the box.

**Inlets** 

0. a gate (signal or numbers: above 0 attacks, 0 releases), a bang, or [a d s r]

**Outlets** 

0. the envelope signal, 0…peak

**Try:** Start the engine and click the bang: a plucked note. Drag over the envelope to make it longer.

```clojure
(box :b1 "bang" 40 30)
(box :b2 "adsr~ 10 300 0 400" 40 80)
(box :b3 "osc~ 440" 220 80)
(box :b4 "gain~ 0" 220 220)
(box :b5 "dac~" 220 270)
(connect :b1 0 :b2 0)
(connect :b2 0 :b4 1)
(connect :b3 0 :b4 0)
(connect :b4 0 :b5 0)
(connect :b4 0 :b5 1)
```

See also: `gain~`, `reader~`, `synth~`

### agent

`agent [offers] "request"`

Claude builds what you ask inside it (issue #269): write the request as its text, agent "harmonize this melody in four parts", and its content is made with the classes the work knows — the official packages carry the rules of counterpoint, rhythm and harmony — and checked before it arrives. The content is a patch you can open, read, edit and play without Claude: once built it makes no call, in releases, rooms and on phones. It lives in a line of its own (agent b3), so each build is one more point of that line and going back to ask for something else branches. Whoever asks pays, on their own Claude: who writes the text, or whose patch sends the message to its last inlet.

A box Claude builds inside, from the request in its text: agent "…". Its content is a patch you can open (⌘/Ctrl+↓), read, edit and play without Claude; a new request is a new text, or a message to its last inlet. agent 3 "…" offers three contents for each request, three branches of its line: it plays the first, and (choose-offer :b3 2) or the Agents section of the Claude panel chooses another.

**Inlets** 1: one per inlet / inlet~ box of its content, left to right · last: a request, a string or [:ask "…"] — the text changes to it and Claude builds again (one build at a time; a request equal to the one that built it is not sent again)

**Outlets** 1: one per outlet / outlet~ box of its content · last: what it is doing — :building, :built, [:error "…"]

**Messages and gestures**

- `its panel`: the controls of its content that are presented ((present :bN x y), or in presentation mode) show on the agent box itself, as on a patch box, played from outside; Claude presents the controls it builds
- `?`: on an agent box: what this one does and what each of its ports takes and sends, as Claude described it when it built it, before this page
- `⌘/Ctrl+↓ (selected) · (enter-line :bN)`: opens its content, in its line's tab; Esc or ⌘/Ctrl+↑ comes back
- `(ask-agent :bN) · (ask-agent :bN "…")`: builds it again from its text · with a new request
- `(agent-info :bN)`: what it was built from, its line, who asked, and whether its content was changed after
- `agent 3 "…"`: offers: three contents for each request (up to five), three branches of its line from the same point; it plays the first, the Agents section of the Claude panel shows them to choose (discussion #351)
- `(choose-offer :bN 2)`: plays its second offer; the next request goes on from the one chosen
- `the patch around it`: Claude is told the boxes beside the agent and what reaches its inlets, reads them (describe_box: a tree's voices as lines of notes, its key, meter and analysis) and applies the work's classes to them (apply_class: cac judge, cac partimento, comes…) while it writes

See also: `patch`, `comes`, `euclid`

### aoidos · `@kairotic/melopoeia`

`aoidos [grc|ja|de] [meter]`

A text sung (ἀοιδός, the singer): an Ancient Greek, Japanese or German text in (the box's first word: grc, the default, ja or de) — a string, the words of a message, or the tree of a text box —, its melody out as a tree (left), a note or a melisma a syllable, timed by the language's meter, each syllable under its note. The melody is Study 74's: written a beat at a time within hard rules (the ambitus, a start and an end on the final, the system's melodic intervals, a leap turned, a melisma by step) and weighed by the accent — the voice rises to an acute, the accented syllable holds its word's highest note, a circumflex falls, the voice falls after the accent — with the style learned from Mesomedes and the Delphic paeans. A syllable whose accent rules the melody does not keep has their why on its note (the analysis layer: a score after it marks it red). The most likely melody first; bang draws another (with its seed, the same again), :best the most likely again. The words: the meter (Greek: hexameter, pentameter, iambic-trimeter, iambic-dimeter, free, seikilos; Japanese: bekku, morae). Japanese's accent is Tokyo's pitch: the voice rises where the word's pitch rises, the kernel holds its word's highest note, the voice falls after it, and a phrase drifts down; it sings in Koizumi's scales of tetrachords (Study 77). German is read as a text box reads it — a quarter a syllable, the stressed syllables on the strong beats, an upbeat where the line asks — and sung in a major or minor key ([:key :G], the default; [:key :em]) in the style counted from the sopranos of Bach's chorales: their melodic weights, where a line's last syllables go, where a song starts and ends, a note a syllable. Its accent asks nothing of the pitch (in the chorales it is the meter's): [:stress] makes a stressed syllable lower than the notes on either side cost, with the weight the chorales give it ([:stress 0.8] another, [:stress 0] off); the syllables it would weigh have their why on their note. [:tonos :lydian] a Greek system (its genus: [:tonos :lydian :chromatic]), [:scale :in :E] a Japanese scale (in, yo, minyo, ryukyu; tuned by pure fifths, or [:scale :yo :D :equal]), [:mode :dorian :E] a church mode, [:final 0] the degree it ends on, [:melisma 1] the most notes a syllable (1 to 3, 2 by default). On the right {:count :system :accent :seed}: how many melodies the rules allow, how each accent rule is kept.

**Inlets** 

0. a text (a string, the words of a message, or a text box's tree); [:meter hexameter]; [:tonos :lydian]; [:scale :in :E]; [:mode :dorian :E]; [:key :G]; [:stress]; [:final 0]; [:melisma 1]; bang; :best; :clear

**Outlets** 

0. the melody as a tree: each syllable under its note, the accent rules it does not keep as its :why
1. {:count :system :accent :seed}, or [:error "…"]

**Messages and gestures**

- `a text`: sung: the most likely melody
- `bang`: another melody, drawn by the style (its seed on the right: the same seed, the same melody)
- `:best`: the most likely melody again
- `[:tonos :lydian] · [:tonos :hyperdorian :chromatic]`: a Greek system and its genus
- `[:scale :in :E] · [:scale :yo :D :equal]`: a Japanese scale (in, yo, minyo, ryukyu), its tonic, its tuning (pure fifths by default)
- `[:mode :dorian :E]`: a church mode and its tonic
- `[:key :G] · [:key :em]`: German: a major or minor key (G by default)
- `[:stress] · [:stress 0.8] · [:stress 0]`: German: a stressed syllable lower than the notes on either side costs — the chorales' weight, another, off (the default)
- `[:final 0] · [:melisma 1]`: the degree it ends on · the most notes a syllable

**Try:** Click the message: the first line of the Odyssey comes out sung in the Lydian tonos. Click the aoidos box (or send bang) for another melody; send [:melisma 1] for a note a syllable. Show the score's analysis: the syllables whose accent the melody does not keep are red.

```clojure
(box :b1 "msg \"ἄνδρα μοι ἔννεπε, μοῦσα, πολύτροπον, ὃς μάλα πολλὰ\"" 40 30)
(box :b2 "aoidos grc hexameter" 40 80)
(box :b3 "score" 40 140)
(box :b4 "print" 320 80)
(connect :b1 0 :b2 0)
(connect :b2 0 :b3 0)
(connect :b2 1 :b4 0)
```

See also: `text`, `prosody`, `score`, `sing~`

### bang

A button: when pressed (or on receiving anything) it sends a bang.

**Inlets** 

0. anything: it flashes and sends a bang

**Outlets** 

0. bang

**Messages and gestures**

- `click`: sends a bang

**Try:** Start the engine and click the bang: each click counts one more.

```clojure
(box :b1 "bang" 40 30)
(box :b2 "counter 1" 40 90)
(box :b3 "print" 40 150)
(connect :b1 0 :b2 0)
(connect :b2 0 :b3 0)
```

See also: `msg`, `loadbang`, `metro`

### buttons

`buttons [icons] :start :stop … [:bpm 90]`

Several messages in one box, a button each: pressed, a button sends its message, as a msg box does. buttons :start :stop :reset beside a player is its transport. Each word is a message, read as in a msg box; one of several words goes in brackets: buttons :start :stop [:bpm 90] [:bpm 140]. The orders :bang :start :stop :rec :reset carry their symbol; with icons first (buttons icons :start :stop), only the symbol. What comes in goes out as it is, its button flashing. With no words, :start and :stop.

**Inlets** 

0. anything: it goes out as it is, and the button with that message flashes

**Outlets** 

0. the message of the button pressed

**Messages and gestures**

- `buttons :start :stop`: each word is a message, a button each
- `buttons :start [:bpm 90]`: a message of several words, in brackets
- `buttons icons :start :stop`: only their symbols, for :bang :start :stop :rec :reset

**Try:** Start the engine and press :start: the pattern plays. The two tempi change it as it goes, and :stop silences it. Then write icons after buttons: only the symbols stay.

```clojure
(box :b1 "buttons :start :stop :reset [:bpm 90] [:bpm 140]" 40 30)
(box :b2 "pbind 1 loop" 200 90)
(code :b2 "{:note [:c4 :e4 :g4 :b4] :dur 0.5}")
(box :b3 "player" 40 140)
(box :b4 "synth~" 40 190)
(box :b5 "dac~" 40 240)
(connect :b1 0 :b3 0)
(connect :b2 0 :b3 1)
(connect :b3 1 :b4 0)
(connect :b3 0 :b4 1)
(connect :b4 0 :b5 0)
```

See also: `msg`, `bang`, `player`, `transport`

### cac · `@kairotic/cac`

`cac cadence|bass [authentic|authentic-6|plagal|half|phrygian|deceptive|any] [key] · cac figuration [level 2] [chorales|unbroken|in-turn|in-pairs|inner|melody] · cac figuration motive [varied|airy|running] · cac prelude [free] [airy|running|still] [key] · cac partimento|inner|judge|imitation [voices 4] [key] [temp 0.5] [seed 1] [unit 0] [staves] [style] [k -7] [d 2] [imitation 1] [species] [invert] ([:dux :upper] for cac judge with a canon's style)`

**mt changes a tree and does not question it; cac adds to it, or questions it, by the rules of a style.** Its operations take a tree as what is given and look ahead — the kernel of Studies 51–62 (IJzerman's *Harmony, Counterpoint, Partimento*).

**cac partimento** — a bass in, the voices above it out. Send it a tree: its lowest voice is the bass (its notes may carry figures, `:fig "6/5"`, and a key of their own, `:local "G major"`). In minor, ⑥ and ⑦ are raised only in the dominant, in a leading tone's chord, where a figure says so, and the ⑥ of iv and ii in a voice going up through it to the raised ⑦ — the tree's figure then says it. A note without figures takes the chord a partimento player would: the Rule of the Octave's where the bass moves by step through it, a 5/3 where it leaps (a 6/3 on ⑦), and at the start and the end. Out comes a tree for a `tree` box: soprano, alto and tenor over the bass (`[:voices 3]` or `2` for fewer), written on staves by the tree box's lens (the open score by default, the tenor in the treble clef an octave down; `[:staves 2]` asks the box for the closed score, soprano and alto on a treble staff, tenor and bass on a bass staff) — written by the engine — its soft rules prefer steps, the leading tone up, the bass doubled — among the realizations it counts exactly. A bang writes another one, `:any` any valid one, each as likely. **Where the bass rests, every voice rests** — an upbeat's silence, a rest between two notes, one at the end. The tree says at its root the style it was written in (`:style "partimento-2"`): `cac judge` reads it by the same rules. **A continuo**: `[:style :continuo-2]` hears the melody too (the voice named `melody`, or the highest), gives it back as it came and writes a keyboard's right hand under it, two voices, below its lowest note where it can; without a melody, the right hand alone. What it does not forbid, it warns of: a dissonance not prepared or not resolved, the melody's leading tone doubled, octaves or fifths in a row with it, its notes outside the chord — each on outlet 1 (`:warnings`, with its note and its why) and on its note in the tree (Analysis). The right hand above the melody is no fault (`:facts`).

**cac inner** — a melody and a bass in, the alto and the tenor between them out. Send it a tree: its highest voice is the melody, its lowest the bass (its figures, if it has them, are obeyed; in minor, ⑥ and ⑦ are raised only in the dominant, in a leading tone's chord, where a figure says so, and the ⑥ of iv and ii in a voice going up through it to the raised ⑦ — the tree's figure then says it); any voice between them is written anew. In the box, up to six ways, a row each: its alto (dark) and its tenor (grey) drawn as steps, what it is like (close or open, how many notes held, its widest leap), and what it costs beside the one the style recommends (★). They are chosen to differ from one another. Press a row and that one goes out: a tree box shows it as a ghost, with its why, until you keep it (✓ keep in its header). A bang sends the next, `:any` any other valid one. Where nothing fits, the box says at which note, why, and whether there is a way without the bass's figures; and a row offers a **continuo** instead (a keyboard's right hand, two voices, the melody free above it), with how many warnings it has: it goes out only when you press it (or `[:choose 0]`), and from then on a bang writes another. The melody comes out as it went in; the rules read it where each unit of the bass starts (`[:unit 1]` changes the unit). Where the bass rests, the alto and the tenor rest. Its style is `bach-4`, and the tree says so at its root (`:style "bach-4"`): `cac judge` reads it by the same rules.

**cac cadence** — a melody in, how its phrase may end. A row a type of cadence in the melody's key (authentic, authentic by step, plagal, half, phrygian half, deceptive): its three chords and what it costs beside the one recommended (★). Press a row and it goes out as the bass's last notes, figured, under the melody. `[:cadence :half]` (or `cac cadence half`) shows the ways of one type, `[:cadence {:type :authentic :key "G major"}]` in another key. One that does not fit is not changed for another: the box says which note of the melody prevents it. The phrase is a fragment, and may end open; `[:passage false]` says it is a whole piece, that ends on its tonic.

**cac bass** — a melody in, whole figured basses out. A row each, by where it comes from: the bridge (the commonest ways under each note), counterpoint, a schema of the partimenti, a figure, a prepared 7th (a mould); with its figures, its cost, and what it admits above it: `chorale`, an alto and a tenor by `cac inner`; `continuo`, a right hand by `cac partimento`. The first goes out at once and the others are added as they are found, some seconds later, while you go on working. The cadence may come from `cac cadence` (its tree into this box) or be written by hand, as the bass's last notes: those stay as they are. Or none: a melody alone takes the one recommended, and the title says so (★); `cac bass half` asks for a type, `[:cadence :any]` shows a bass for each type. Its tree goes on into `cac inner`. Both read a chord a quarter (`[:unit 2]`, a half), the notes between them as passing; a church mode is read as major or minor, and said.

**cac figuration** — a tree of voices over a figured bass in, the notes between their principal ones out: what `cac inner`, a continuo, `cac partimento` or `cac bass` wrote, or your own voices (two to four, the bass with its figures). The principal notes and the chords stay as they are. Six **levels**, a row each, with how many voices move on every quarter and on average: 0 the principal notes; 1 the 3rds filled; 2 (★, where it starts) as much as in Bach's chorales; 3 some voice always moves; 4 two or more; 5 with sixteenths. Below, **who moves**: a row a voice, a cell a quarter. The engine chooses who by the sharing in the last row (as in the chorales, in turn, in pairs, the inner voices…); you fix what you want, and the rest is done again around it. What is fixed is blue. Press a cell: it moves, then holds, then is free again. ⌥+press shows the figures it can carry, the likeliest first, and those a rule refuses, with why (they can be chosen too: the box warns of them, ⚠). Press a voice's name and it holds throughout, or is let go: the melody is held from the start. Press a measure's number and it stays as it is, whatever the level is next. `[:level [1 2 2 4]]` gives a level to each measure. The last note of the melody and of the bass is not moved unless you ask. Every note added says which figure it is (`:figure "passing"`, in the analysis layer), so the other cac boxes read the principal notes under it: `cac judge` judges those.

Its other manner is **by motives** (the title's row, `[:manner :motive]`, or `cac figuration motive`): the voices under the melody move with the melody's own motives, also upside down or from another degree, and with free links between them. The most said four have a row each, with the beats where they are said; a second voice's own shape, the countermotive, and the links have theirs. Press a motive and it is left out, or taken back; `[:kind :airy]` or `:running` says how much moves, and a bang draws another. The melody stays as it is; who moves, what is fixed and a measure kept work as by levels. A phrase ends at a rest.

In both manners the notes added are of the key the bass's note says, but for what its chord has from outside it.

**cac prelude** — a melody in, a chorale prelude in Bach's manner out, of the type of the Orgelbüchlein: the melody plain above, as you wrote it, and an alto, a tenor and a bass that move under it. It chooses its own harmony, so it takes a melody alone; to figure voices that you already have, `cac figuration`. A phrase ends at a rest; or press the note where one ends, in the strip above (`[:end 8]`). From the top, what it decided, each to be changed: the **key** (with how likely it is), the **close** of each phrase (its chords, its key, how often Bach closes so; a press gives the next, ⌥+press leaves it to the engine), who moves on each beat (blue, a figure that leads; grey, a motive; outlined, late), and the four **figures** that lead, each with its shape and on how many beats it is: a press changes it for another, ⌥+press takes it out. Under them, the **phrase** that they make: up to six of them in an order, by their numbers, that one voice says without a stop and that comes again on other notes (framed above, where it comes); a press gives another order, then none, and ⌥+press leaves it to the engine. Below, what is asked of all: figures that lead, or **free figuration** (`cac prelude free`, `[:lead :none]`); voices that are late; how much moves; the beat in four, three or six. A bang draws other notes over the same chords; `[:chords :another]` other chords, `[:plan :another]` another plan. The first answer to a whole chorale takes some seconds; another drawing, none. The melody goes at a chord a quarter, with eighths between; `[:unit 2]` for one written in halves, `[:length 2]` to have it twice as long.

**Styles.** The rules are a style's: `[:style :chorale-4]` (four parts, the default), `:partimento-2` (three), `:partimento-1` (two), `:modal-4`… — or one written in EDN that extends another and changes what it names:

`[:style {:style :free-sevenths :extends [:chorale-4 "1.0.0"] :between [[:seventh {:free true}]] :voice {:rules [[:leaps {:line :strict}]]} :weights {:doubling 2}}]` — the dominant's 7th may leap in, every voice moves by step (or a leap and back), the bass doubled more strongly preferred.

A rule named again takes its new parameters, `[:rule false]` removes it; `:voice` is each voice's own style, `:between` the rules between voices, `:weights` the soft rules' weights. Named (`:style :free-sevenths`), it can be named from then on, and extended. `:styles` lists those there are (outlet 1), with their versions; the catalogue of rules is in `docs/rules.md`.

**cac judge** — a tree of voices in, the lowest the bass: whether they keep the rules, and where and why they do not (parallel 5ths between the alto and the tenor, the 7th not going down…), and the chords they make. In four voices the highest is a melody given: how it leaps, begins and ends is not judged, but its parallel octaves and 5ths with the bass are. Its style is the one it is given (`[:style :chorale-4]`), else the one the tree says it was written in, else `chorale-4`; the box shows which, and so does outlet 1 (`:style`). Where a voice rests, the ones that sound are judged: nothing is compared across the silence, and a chord is not asked to be whole. The box says who is silent, and outlet 1 where (`:silent`, the bass's units from 1). An edited tree keeps its style until its `:style` is taken out; one left with fewer voices than its style writes is judged by the usual one. A tree in `continuo-2` is read as a continuo: the melody apart, the right hand and the bass by the rules, what the melody does against them as warnings, which do not take the ✓ away.

**What was given stays.** What it writes from a tree in measures is in the same measures, at its tempo, and the melody or the bass given keeps its name and its syllables (a continuo's melody is called `melody`; `cac prelude` writes no measures). A voice is also called by its part, `"soprano"` the highest and `"bass"` the lowest.

**What you press stays.** A row, a level, a note fixed, another realization: each press is a step of the history, kept in the box's data with the melody or bass it was chosen for. ⌘Z undoes it, ■ and closing the work keep it; another melody starts from its own ★. What comes by a line is heard, not written.

**The analysis layer.** The bass comes back with what the analysis found on its notes: the chord made over each (`:fig`), its degree (`:deg`), its key where the music is in another there (`:local`, the one the engine heard). What a chord has from outside its key, its figures say, as in a thoroughbass: `7/♮5` over D in C minor is D F A♮ C (`♯ ♭ ♮`, or `# b`; alone, the 3rd's; minor's leading tone over its dominant needs none). Every cac box reads them. A tree box's code window hides it, as it hides the performance; **Analysis** in its bar shows it, and an edit of the written notes keeps it.

Composition assisted by computer on a tree: operations that follow the rules of a style and look ahead, beside mt's mechanical ones (discussion #323; Studies 51–62). cac partimento: a bass in (a tree — its lowest voice; its notes' figures, :fig "6/5", if it has them; a note's key, :local "G major", if the music is in another there; what a chord has from outside its key its figure says, :fig "7/♮5"), the voices above it out, as a tree for a tree box: 4 parts by default (soprano, alto, tenor over the bass; [:voices 3] or 2), realized by the engine (its soft rules: steps rather than leaps, the leading tone up…) — a bang another one, :any any valid one, each as likely — and the realizations counted exactly (outlet 1). The bass written again carries the analysis: the chord made over each note (:fig), its degree (:deg), its key where it is read in another (:local) — the tree box's code window shows them with Analysis. The key: the box's words (cac partimento G, cac partimento e: lower case minor; cac partimento d dorian: a church mode, with its musica ficta), the tree's :key, or guessed from the bass. Its unit is the shortest note of the bass (or [:unit 2]); the even units are strong. Where the bass rests — before its first note, between two, after the last —, every voice rests. The tree says at its root the style it was written in (:style): cac judge reads it by that style unless it is given another. In [:style :continuo-2] it hears the melody too (the voice named melody, or the highest) and writes a keyboard's right hand under it, two voices, saying on outlet 1 what it warns of (:warnings [{:note :unit :voice :rule :why}]: dissonances, the leading tone doubled, octaves and fifths in a row with the melody, its notes outside the chord) and what is no fault (:facts: the right hand above the melody). cac inner: a tree of a melody and a bass in (its highest voice and its lowest; any between them is written anew), the alto and the tenor between them out: up to six alternatives, a row each in the box — its two lines drawn, what it is like, what it costs beside the one the style recommends (★) —, different from one another and not shades of one. A press on a row ([:choose 2], from 0) sends that one to a tree box, which shows it as a ghost with its why until it is kept; a bang the next, :any any valid one. The bass's figures are obeyed; where they leave no way, the box says at which note and why, and whether there is one without them, and offers a continuo in a row, sent only when it is chosen. The melody goes out as it came, and is judged where each unit of the bass starts; where the bass rests, the alto and the tenor rest. Its style is bach-4 ([:style :chorale-4], stricter, without Bach's habits), and the tree says so at its root (:style): cac judge reads it by that style unless it is given another. Outlet 1: the decision, {:chosen :by :why :alternatives [{:id :label :recommended :cost :claims :alto :tenor}] :count …}. cac cadence: a melody in, how its phrase may end: a row a type of cadence in its key ([:cadence :half] the ways of one, [:cadence {:type :authentic :key "G major"}] in another key), its chords, its cost beside the one recommended (★); the one chosen (a press, [:choose 1] or [:choose "plagal"]) out as the bass's last notes, figured, silent before, with :cadence {:type :key :id} and :passage at the root; what does not fit is said with the note that prevents it. [:passage false]: a whole piece, that ends on its tonic; else a fragment. cac bass: a melody in, whole figured basses out, a row each from the origins of Study 89 (the bridge, counterpoint, a schema, a figure, a prepared 7th), with what each admits above it (:chorale, cac inner's alto and tenor; :continuo); the first sent at once, the others added as they are found, in a Worker. The cadence: the bass's last notes in the tree (cac cadence's, or written by hand and kept as they are), the one of the box's words (cac bass half) or [:cadence …], else the one recommended; [:cadence :any] a bass for each type. A chord a quarter ([:unit 2] a half). Outlet 1: the decision, {:step :chosen :by :why :cadence :alternatives [{:id :label :recommended :cost :names :figs :chorale :continuo}] :refused}. cac figuration: voices over a figured bass in, the notes between their principal ones out, in six levels, who moves on each quarter chosen by the engine (Study 94's, in a Worker) and fixed by hand; each note added carries its :figure. With [:manner :motive], or cac figuration motive, the voices under the melody move with its own motives instead (Study 97's engine, counted in Bach's Orgelbüchlein): each motive can be left out, and a bang draws another. cac prelude: a melody in, a chorale prelude in Bach's manner out (Study 97's whole engine, of the type of the Orgelbüchlein): the melody plain above, and an alto, a tenor and a bass that move under it, with a plan of closes, figures that lead them and voices that are late, each to be changed in the box. cac judge: a tree of voices in, the lowest the bass: where they break the rules, and why (outlet 1), and the tree out with the chords over its bass and :why on the notes that break one. A note without figures takes the chord a partimento player would: the Rule of the Octave's where the bass moves by step through it, a 5/3 where it leaps (a 6/3 on ⑦) and at the start and the end. The voices come in the tree's order, soprano, alto, tenor and bass, and how they are written on staves is the tree box's lens (discussion #380): the open score by default, the tenor in the treble clef an octave down; [:staves 2] asks the box for the closed score (soprano and alto on a treble staff, tenor and bass on a bass staff: [:lens :closed] after the tree), [:staves 4] for the open one. A style chooses the rules: [:style :partimento-2] (or :chorale-4, :partimento-1, :modal-4…) by its name, or one written in EDN that extends another — [:style {:style :free-sevenths :extends [:chorale-4 "1.0.0"] :between [[:seventh {:free true}]]}]: a rule named again takes its new parameters, [:rule false] removes it, :voice the style of each voice ({:rules [[:leaps {:line :strict}]]}), :weights the soft rules' weights; a style with its name is defined, and may be named from then on. A style says how many parts it writes. :styles lists them (outlet 1). cac judge with a canon's style ([:style :canon-2], or one that extends it): two voices judged by the canon's rules — each voice's line, and what is between them (parallels, dissonances, suspensions, the imitation) —, unit by unit: the reasons (outlet 1, each with its unit and its voice, the dux, the comes or both) and the voices written again with :why on the notes that break a rule (their analysis layer); the dux the voice that enters first (the lower if together, or [:dux :upper]), k and d read from their entries (or [:k -4], [:d 2]), a canon if the comes enters later, free counterpoint if together (or [:imitation 0.6]). cac imitation: a melody in (a tree — its highest voice, the dux, its unit its shortest note), the comes added under it (or over it), as the comes's engine finds it against the dux given (@kairotic/rules's canon.mjs, the style imitation-2): [:k -7] steps away (−7 an octave below, −4 a 5th below, 7 an octave above), [:d 2] units later, [:imitation 1] a canon (0.6 near, 0.3 by motion, 0 free counterpoint), [:species 4], [:invert 12] (the counterpoint must stand inversion at the 12th); in the key of the tree or [:key "d dorian"], with its musica ficta; the comes found by the engine, a bang another, :any any, counted (outlet 1). [:voices 3], [:key "a minor"], [:temp 1], [:seed 7], [:unit 1], [:staves 2] change it.

**Arguments**

- `op`: cadence (a melody in, how it may end), bass (a melody in, figured basses out), partimento (a bass in, the upper voices out), inner (a melody and a bass in, the alto and the tenor between them out), figuration (voices over a figured bass in, the notes between out), prelude (a melody in, a chorale prelude out) or judge (voices in, the rules kept or not)
- `voices` (4): how many parts: 4 (soprano, alto, tenor, bass), 3 or 2; cac figuration: its level, 0 to 5
- `key`: the key: C, G, Eb… major, a lower-case letter minor (e, f#); else the tree's :key, else guessed from the bass
- `temp` (0.5): the engine's chance: 0 always its cheapest, higher more free
- `seed` (1): the seed of its chance
- `unit` (0): the beats a chord lasts: 0, the shortest note of the bass
- `staves`: none: the tree box's lens decides; 4: asks it for the open score (a staff for each voice, the tenor in the treble clef an octave down); 2: for the closed score, SA and TB ([:lens …] after the tree)
- `style`: the rules: a style's name (chorale-4, partimento-2, partimento-1, modal-4…); [:style {…}] one in EDN
- `k` (-7)
- `d` (2)
- `imitation` (1)
- `species`
- `invert`

**Inlets** 

0. a tree (the given: a bass, a melody and a bass, or voices to judge) · a bang: another realization · :any: any valid one · [:voices 3], [:key "a minor"], [:temp 1], [:seed 7], [:unit 2], [:staves 2], [:style …]: done again · :styles: the styles there are

**Outlets** 

0. the tree: the upper voices, then the bass with its analysis (:fig :deg :local)
1. what it counted, or why not: {:count :key …}; judging, {:ok :why :chords :style}; cac inner, the decision: {:chosen :by :why :alternatives [{:id :label :recommended :cost :claims :alto :tenor}] :count …}

**Messages and gestures**

- `bang`: another realization by the engine
- `:any`: any valid one, each as likely
- `[:choose 2]`: cac inner: that alternative, from 0 (or its :id), as a press on its row does
- `[:cadence :half]`: cac cadence, cac bass: that cadence (:authentic :authentic-6 :plagal :half :phrygian :deceptive), or {:type :half :key "G major"}; for cac bass also :any, a bass for each; nil, none asked
- `[:passage false]`: cac cadence, cac bass: the melody is a whole piece, and ends on its tonic; true, a fragment
- `[:level 3]`: cac figuration: how much moves, 0 to 5; [:level [1 2 2 4]], a level a measure
- `[:manner :motive]`: cac figuration: the voices move with the melody's own motives; :levels, by levels
- `[:kind :airy]`: cac figuration by motives: how much moves (:varied :airy :running)
- `[:motives [0 2]]`: cac figuration by motives: only these, from 0 (as the rows are); [] free links alone, nil all
- `[:end 8]`: cac prelude: a phrase ends at that beat (from 0), or no longer; [:ends [8 16]], all of them
- `[:close 1 "cm ii V"]`: cac prelude: how that phrase (from 0) closes, by its id (outlet 1 has them); [:close 1 nil], as the engine chooses
- `[:plan :another]`: cac prelude: another plan of closes; [:chords :another], other chords over the same plan; nil, the engine's own
- `[:lead :none]`: cac prelude: free figuration; :bach, figures lead as often as in Bach; :more
- `[:figures ["xxxx 1 -2 1 -2"]]`: cac prelude: the figures that lead: which sixteenths of the beat sound (x, -), and the steps from each note to the next, the last into the next beat; nil, the engine's
- `[:order [0 0 2 1]]`: cac prelude: the phrase that the figures make, by their places, from 0; :none, no phrase; nil, the engine's
- `[:late :none]`: cac prelude: voices that are late (suspensions and prepared 7ths): :none :bach :more
- `[:per 3]`: cac prelude: a beat in 3 or 6, or in 4
- `[:length 2]`: cac prelude: the melody's notes 2 or 4 times as long
- `[:sharing :in-turn]`: cac figuration: who moves (:chorales :unbroken :in-turn :in-pairs :inner :melody)
- `[:hold ["melody"]]`: cac figuration: the voices that keep their notes, by name; [:hold []] none
- `[:fix "bass" 2 :moves]`: cac figuration: that voice on that quarter (from 0) moves, :holds, or plays a figure by its id; nil, free again
- `[:bar 1 :frozen]`: cac figuration: that measure (from 1) stays as it is; :free, not any more
- `[:figures "bass" 2]`: cac figuration: what that voice can carry on that quarter, and what is refused, with why (outlet 1); [:figures nil], the levels again
- `[:voices 3]`: three parts (or 2, 4)
- `[:key "em"]`: another key: E major, em minor (e alone is a note, not a key)
- `[:temp 1]`: more chance in the engine
- `[:seed 7]`: its chance: the same seed, the same realization
- `[:staves 2]`: the tree box in closed score: soprano and alto on one staff, tenor and bass on another (its lens; the tree holds only the music)
- `[:style :partimento-2]`: another style: its rules, its parts
- `[:style {:extends :chorale-4 …}]`: a style in EDN, extending another
- `:styles`: the styles there are, with their versions (outlet 1)

**Try:** Click the bang beside the tree: its bass — the Rule of the Octave going up, its figures 6/4/3 on ②, 6/5 on ④ and ⑦ — goes into cac partimento, and the four parts come out as a score; print says how many there are. Click the bang over cac for another; open its code (double-click) and press Analysis to see the chords it made over the bass.

```clojure
(box :b1 "tree" 40 30)
(code :b1 "[:voice {:key \"C major\"} [:note {:pitch \"c3\" :dur 2}] [:note {:pitch \"d3\" :dur 2 :fig \"6/4/3\"}] [:note {:pitch \"e3\" :dur 2 :fig \"6/3\"}] [:note {:pitch \"f3\" :dur 2 :fig \"6/5\"}] [:note {:pitch \"g3\" :dur 2}] [:note {:pitch \"a3\" :dur 2 :fig \"6/3\"}] [:note {:pitch \"b3\" :dur 2 :fig \"6/5\"}] [:note {:pitch \"c4\" :dur 2}]]")
(box :b2 "cac partimento" 40 230)
(box :b3 "tree" 40 290)
(box :b4 "print" 260 230)
(box :b5 "bang" 480 30)
(box :b6 "bang" 260 190)
(connect :b5 0 :b1 0)
(connect :b1 0 :b2 0)
(connect :b6 0 :b2 0)
(connect :b2 0 :b3 0)
(connect :b2 1 :b4 0)
```

See also: `tree`, `mt`, `comes`

### canvas

`canvas [hz]`

Graphic buffer for any numeric data: strokes in a plane with axes of any range, linear or log ((axis :b1 :y -1 1)). Written `canvas hz`, its axes are time (beats from 0) and frequency (Hz on a log scale): it takes notes ([:note t "c4" dur], a number is Hz), tunings (Scala) and bar grids, and a quantize box reads it into a tree (#650; it was the freqt box). A number on the inlet (or a click) comes out on the left; edits on the inlet ([:stroke pts], [:erase :t1], [:clear], [:batch [...]]) change it, and questions ([:read x], [:strokes], [:get :t1], [:end], [:data]) are answered on the left. The right outlet is the buffer for a reader, which can read it along X or Y. A musical tree on the inlet is shown over it, measured.

**Inlets** 

0. a position (or a click): it comes out on the left · an edit ([:stroke [[x y] …]], [:erase :t1], [:clear], [:axis :y 0 1]… or [:batch [edits]]): it changes the buffer, as one event · a question ([:read x], [:strokes], [:get :t1], [:count], [:end], [:range], [:data]): the answer comes out on the left · a musical tree: shown over it

**Outlets** 

0. the position, or the answer to a question
1. the buffer, for a reader or reader~ (on their right inlet)

**Messages and gestures**

- `(axis :bN :x -1 1)`: range of an axis, :log for logarithmic
- `(stroke :bN [[x y] …])`: draws
- `the corner · (resize :bN 640 300)`: drag its bottom-right corner to resize it; a double-click there brings back its size
- `[:stroke [[0 0] [1 1]]] · [:stroke :t3 pts]`: a stroke by message (a new id, or that one)
- `[:move :t1 dx dy] · [:stretch :t1 k] · [:erase :t1] · [:clear]`: edit strokes by message
- `[:axis :x lo hi] · [:axis :y lo hi :log] · [:grid-y step]`: axes and grid by message
- `[:batch [[:clear] [:stroke pts] …]]`: several edits, one event of the history
- `[:read 0.5] · [:read :y 0.2] · [:strokes] · [:get :t1] · [:count] · [:range] · [:data]`: questions: the answer comes out on the left
- `{ } in the header (or ⌘/Ctrl+↓) · (source :bN)`: the buffer as EDN text, in the code window: edit it and apply (Ctrl+Enter); what changed is one event

**Try:** Press ▶: the reader goes along X and prints the height of the stroke. Draw another stroke and listen to the list grow.

```clojure
(box :b1 "canvas" 40 60)
(box :b2 "loadbang" 40 15)
(box :b3 "ramp 0 1 4 loop" 140 15)
(box :b4 "reader" 40 290)
(box :b5 "print" 40 340)
(connect :b2 0 :b3 0)
(connect :b3 0 :b4 0)
(connect :b1 1 :b4 1)
(connect :b4 0 :b5 0)
(axis :b1 :x 0 1)
(axis :b1 :y 0 1)
(stroke :b1 [[0 0.2] [0.5 0.9] [1 0.4]])
```

**An automation** — A reader~ goes along the canvas at audio rate: its value is a signal that can move a parameter, here the factor of a gain~ (a tremolo drawn by hand).

*Try:* Press ▶: the stroke becomes the volume of the oscillator every two seconds. Draw a zigzag and listen to it.

```clojure
(box :b6 "phasor~ 0.5" 300 15)
(box :b7 "reader~ norm" 300 290)
(box :b8 "osc~ 330" 420 290)
(box :b9 "gain~ 0" 420 340)
(box :b10 "dac~" 420 390)
(connect :b6 0 :b7 0)
(connect :b1 1 :b7 1)
(connect :b8 0 :b9 0)
(connect :b7 0 :b9 1)
(connect :b9 0 :b10 0)
(connect :b9 0 :b10 1)
```

**A path in two dimensions** — With reader path, the position (0…1) goes along a stroke, and both its X and Y come out: a trajectory, for space~ or for two parameters at once.

*Try:* Press ▶: print writes [x y] as the reader goes around the shape. Connect its outlet to a space~ (see its help) to move a sound along it.

```clojure
(clear :b1)
(axis :b1 :x -1 1)
(axis :b1 :y -1 1)
(stroke :b1 [[0 0.8] [0.7 0.4] [0.5 -0.6] [-0.6 -0.5] [-0.7 0.5] [0 0.8]])
(text! :b4 "reader path")
```

See also: `reader`, `reader~`, `canvas hz`

### canvas hz

`canvas hz`

A canvas whose axes are time (beats from 0) and frequency (Hz on a log scale): a drawing of notes, with tunings (Scala) and bar grids, that a quantize box writes in measures into a tree. It was the freqt box (#650).

**Inlets** 

0. a time (or a click): it comes out on the left · an edit ([:note t "c4" dur], [:stroke [[t hz] …]], [:erase :t1], [:clear], [:tuning "19-tet"], [:grid-x 0.25 [4]]… or [:batch [edits]]): it changes the buffer, as one event · a question ([:read t], [:strokes], [:get :t1], [:count], [:end], [:data]): the answer comes out on the left · a musical tree: shown over it

**Outlets** 

0. the time, or the answer to a question
1. the buffer, for a reader or reader~ (or for a quantize, to write it in measures)

**Messages and gestures**

- `(note :bN t "c4" dur)`: a note
- `(tuning :bN "31-tet" 261.63)`: a tuning
- `(grid-x :bN 0.25 "3+3+2")`: a bar grid
- `the corner · (resize :bN 640 300)`: drag its bottom-right corner to resize it; a double-click there brings back its size
- `[:note 0 "c4" 1] · [:note 1 329.63 0.5]`: a note by message (pitch as a name or in Hz)
- `[:move :t1 dt cents] · [:stretch :t1 k] · [:erase :t1] · [:clear]`: edit notes by message
- `[:tuning "19-tet" 261.63] · [:grid-x 0.25 [4]]`: tuning and grid by message
- `[:batch [[:clear] [:note 0 "c4" 1] …]]`: several edits, one event of the history
- `[:read 2] · [:strokes] · [:get :t1] · [:count] · [:end] · [:data]`: questions: the answer comes out on the left
- `(quantize :bN {:meter "6/8"})`: its strokes read in measures, in the meter of its bar grid (tuplets, ties): a tree, to keep or edit (options: :meter :divs :merge :nest :voices :grace :legato); a quantize box does it in the patch
- `(division! :bN t)`: the beat at t of that reading divided the next way (another division, in halves, with the next beat), kept in the buffer
- `(to-tree! :bN)`: a tree box beside it, with its strokes as notes: the drawing, now a tree
- `(quant :bN {:meter "6/8" :key "Eb"}) · [:quantize {…}]`: how it is quantized and in which key, kept in its buffer (one event); (quant :bN nil): the defaults. {:meters ["3/4" "5/8[2+3]"]}: a meter for each bar, the last going on
- `(track! :bN) · (quant :bN {:time :track})`: what was played freely (transcribe, at any tempo, with rubato) written on its beats: the tempo and the beats are found, and track! keeps them (the time map) so that the reading stays as it is; if the bar starts in the wrong place, (track! :bN {:downbeat t}) with the time of a note that starts a bar; (track! :bN nil) forgets them
- `(downbeat! :bN t)`: the note at t starts a bar: kept in the buffer as :downbeat (its time as played); the beats are found again with it on a downbeat, or the bars move to it (a pickup before); (downbeat! :bN nil) forgets it
- `(enharmonic! :bN t midi)`: another name for the note at t (c#4 → db4), kept in the buffer
- `(keep! :bN)`: writes the tree it shows into its buffer, with its recipe beside it (the tree and the boxes that made it)
- `(recipe :bN) · (remake! :bN)`: the recipe of a kept buffer · the tree written back, without the changes made since
- `{ } in the header (or ⌘/Ctrl+↓) · (source :bN)`: the buffer as EDN text, in the code window: edit it and apply (Ctrl+Enter); what changed is one event

**Try:** Press ▶: the reader~ plays the four beats again and again. Draw a stroke of your own, straight or curved: it sounds at the frequency it passes through.

```clojure
(box :b1 "canvas hz" 40 60)
(box :b2 "phasor~ 0.25" 40 15)
(box :b3 "reader~ norm 1 gate" 40 290)
(box :b4 "osc~" 40 340)
(box :b5 "gain~" 40 390)
(box :b6 "dac~" 40 440)
(connect :b2 0 :b3 0)
(connect :b1 1 :b3 1)
(connect :b3 0 :b4 0)
(connect :b3 1 :b5 1)
(connect :b4 0 :b5 0)
(connect :b5 0 :b6 0)
(connect :b5 0 :b6 1)
(melody :b1 "c4/1 e4/.5 d4/.5 g4/2" 0)
```

**A tuning and a grid** — A canvas hz can have a tuning (the lines of its Y axis: any equal division, just intonation, a Scala .scl) and a grid of time with its bars. Drawing snaps to both.

*Try:* Draw a few notes: they fall on the 19 degrees of the octave and on the half beats. Try (tuning :b1 "just-5") or (tuning :b1 nil) to draw freely again.

```clojure
(tuning :b1 "19-tet")
(grid-x :b1 0.5 [4])
```

**As a score** — A canvas hz is only a drawing: to read it as a score, a quantize box writes its strokes in measures (its second outlet on the quantize's right inlet, and a bang), into a tree box, as a ghost of it; a score box wired from the tree engraves it. Its tuning, grid and :quant say how it is read.

*Try:* Click the bang: the drawing comes to the tree as a ghost, and the score engraves it. ✓ keep in the tree's header writes it, as one event; then its notes are edited in its continuum.

```clojure
(tuning :b1 nil)
(box :b7 "bang" 500 15)
(box :b8 "quantize" 500 60)
(box :b9 "tree" 500 110)
(box :b10 "score" 500 240)
(connect :b1 1 :b8 1)
(connect :b7 0 :b8 0)
(connect :b8 0 :b9 0)
(connect :b9 0 :b10 0)
```

See also: `canvas`, `reader`, `tree`, `quantize`, `transcribe`

### chance · `@kairotic/rhythm`

`chance [k 3] [n 8] [seed 1]`

**A generator of pulses, as `euclid`, with chance instead of evenness**: each bang draws another rhythm of k onsets among n pulses. The draws are the seed's: the same seed gives the same rhythms in the same order — for everyone in a room, and again from the history —, and `:reset` starts them again. Into a `necklace`, its measures say how even or uneven chance came out.

A generator of pulses, as euclid, with chance instead of evenness: each bang draws another rhythm of k onsets among n pulses, sent as pulses (ones and zeros) for a necklace. The draws are the seed's — the same seed, the same rhythms in the same order, for everyone in a room and again from the history; :reset starts its draws again. [:k 5], [:n 16], [:seed 7] (or a map of them) change it and start again; a number is k.

**Arguments**

- `k` (3): how many onsets
- `n` (8): how many pulses
- `seed` (1): the seed of its chance: the same seed, the same rhythms

**Inlets** 

0. a bang: the next draw · :reset: its draws again from the first · a number: k · [:k 5], [:n 16], [:seed 7] (or a map of them): change it and start again

**Outlets** 

0. the pulses, ones and zeros, for a necklace

**Messages and gestures**

- `:bang`: the next rhythm
- `:reset`: the draws again from the first
- `[:seed 7]`: another seed (and start again)

**Try:** Click bang several times: five onsets in sixteen, a different rhythm each time — the necklace draws it and its measures say how even it is (:even, against E(5,16)). Click :reset and bang again: the same rhythms come back, in the same order.

```clojure
(box :b1 "msg :bang" 40 20)
(box :b2 "msg :reset" 120 20)
(box :b3 "chance 5 16 7" 40 70)
(box :b4 "necklace" 40 120)
(box :b5 "print" 40 390)
(connect :b1 0 :b3 0)
(connect :b2 0 :b3 0)
(connect :b3 0 :b4 0)
(connect :b4 3 :b5 0)
```

See also: `euclid`, `necklace`, `homometric`

### chroma~ · `@kairotic/analysis`

`chroma~ [ms]`

How much of each pitch class the signal on its left has, every ms (40 by default): a list of 12 values from C to B (0…1, the strongest 1) on the left, and the strongest class as a word (:c, :c#, … :b) on the right when it changes. Silence sends nothing. Chords, keys and drones become data for mt and the patch. Computed with Meyda.

**Inlets** 

0. the signal

**Outlets** 

0. 12 values, C to B, 0…1 (the strongest 1)
1. the strongest pitch class (:c … :b), when it changes

**Try:** Press ▶ and play a chord or a drone: the bars show its pitch classes; print writes the strongest.

```clojure
(box :b1 "adc~ 1" 40 30)
(box :b2 "chroma~" 40 90)
(box :b3 "print" 40 170)
(connect :b1 0 :b2 0)
(connect :b2 1 :b3 0)
```

See also: `pitch~`, `mt`, `features~`

### click~ · `@kairotic/synth`

`click~ [freq 1200] [accent 0] [decay 0.03] [downbeat]`

A metronome's click, to hear a clock while you play along with it: each bang a short tick (a sine of freq Hz that dies in decay seconds); every accent bangs (0: none) one is accented, a fifth higher and louder — click~ 1200 4 on a metro of sixteenths ticks them and marks the beats. A number is a tick too, accented when it is 0 (a counter's cycle); with downbeat only the 0 ticks — click~ 500 downbeat after a counter 0 15, or a phase, marks where a cycle begins, to hear whether two clocks agree. [:gain v] (0…1, 0.6 by default) its level; :reset counts the accents from the next bang.

**Arguments**

- `freq` (1200): the tick's pitch, in Hz
- `accent` (0): every how many bangs one is accented (0: none)
- `decay` (0.03): how long a tick lasts, in seconds
- `downbeat` (a flag): a number ticks only when it is 0: where a cycle begins

**Inlets** 

0. a bang: a tick · a number: a tick, accented when 0 · [:gain v]: its level (0…1) · :reset: count the accents from the next bang

**Outlets** 

0. the sound

**Try:** Press ▶ (the loadbang starts the metro): sixteenths at 120, the beats accented, and a lower click where each bar of sixteen begins (the counter's 0, through click~ downbeat). Put it beside any clock you play along with — a metro, the room's pulse, a necklace's onsets.

```clojure
(box :b4 "loadbang" 40 0)
(box :b1 "metro 125" 40 40)
(box :b2 "click~ 1200 4" 40 90)
(box :b3 "dac~" 40 190)
(box :b5 "counter 0 15" 180 90)
(box :b6 "click~ 500 0 0.06 downbeat" 180 140)
(connect :b4 0 :b1 0)
(connect :b1 0 :b2 0)
(connect :b2 0 :b3 0)
(connect :b2 0 :b3 1)
(connect :b1 0 :b5 0)
(connect :b5 0 :b6 0)
(connect :b6 0 :b3 0)
(connect :b6 0 :b3 1)
```

See also: `metro`, `pulse`, `phase`, `necklace`

### comes · `@kairotic/cac`

`comes [system] [mode] [speed 1] [k -7] [d 3] [beats 2] [imitation 1] [bars 0] [upbeat 0] [temp 0] [seed 1] [inverted] [fourth] [live] [nocues] [midi]`

**You play a line, the dux, and comes answers with a second voice, the comes, that reads it** — by the rules of 16th-century counterpoint. A note that breaks a rule, or from which the work could not be finished, is corrected to the nearest one that can be played, and the box says why.

**The comes is a reader of the dux at a speed.** `1` (the default) is a canon: the dux again, `d` beats later. `0.5` reads it twice as slow, an augmentation. `-1` reads it backwards: a **crab**, the two voices sounding at once so that the work reads the same from either end. `inverted` turns the comes upside down: an inversion, or with `-1` a **table canon**, one score read by two players from opposite sides of a table. `k` is how far away it reads: −7 an octave below.

**The speed decides how it is played.** Forwards (1, 0.5) you play the dux and the comes answers. By turns (the default) each note you send is a beat, and the same note again, or `:hold`, holds it over the beat. With **live** a pulse on the right inlet (a `metro`) gives the beats: a note lasts until you play the next, held three beats in 2/2 the canon turns to 3/2, longer than a bar the section ends. Backwards (−1) the work cannot start at the beginning — the comes's first note is the dux's last — so it is written **from both ends to the middle**: by turns a note at the start, then one at the end; **live**, you play and the box answers at the same beat with the end of your own line, and at the middle the rest of your line comes out as a score to read while the box plays your first half backwards.

**Where it plays: a system and one of its modes.** The **system** is the scale, its tuning and its rules: `diatonic` (the default), `meantone`, `septimal31`, `pentatonic`, or your own as EDN. The **mode** — `dorian` (the default), `hypodorian`, `ionian`, `aeolian`…; `penta-C`, `penta-A`, `penta-D` in the pentatonic — sets the final, the range and the notes to begin on. Write them in the box in any order: `comes hypodorian`, `comes pentatonic penta-A -1 inverted`.

**What comes out.** Both voices sounding as Hz with their voice ids — one `synth~`, connected 0→0 and 1→1, plays both —; the **futuribles**, the notes you can play next, each with the ways it leaves to finish the work, counted exactly; where the work is; and, when it is finished, the whole work as a musical tree for a `tree` box (and `mt play` to hear it again).

Counterpoint live: you play the dux and the comes answers (Studies 41–46, 50). The comes is a reader of the dux at a speed: 1 a canon (the default), 0.5 an augmentation (twice as slow, a strict canon), −1 a crab (the dux backwards); inverted turns it upside down about the final (or [:axis 62]): an inversion, or with −1 a table canon, the score read from across the table. k steps away (−7 an octave below) and, forwards, d beats late. Each note is checked against the rules of the style — the mode's range, its melodic intervals, consonance on the strong beats, a dissonance passing on a weak one or held as a suspension, no parallel 5ths or octaves… — and against the future: a note from which the work could not be finished is not allowed either, and is corrected to the nearest one that can (a black key too), the box saying why. Forwards (speed 1 or 0.5) you play the dux and the comes answers: by turns (the default) one note in is one beat, the same note again (or :hold) held over it; with live a pulse on the right inlet (a metro) is a beat, a note lasts until the next, a note of three pulses in 2/2 turns the canon to 3/2 and one longer than a bar ends the section (with nocues neither: other boxes decide, with [:beats 3] and :end). With imitation below 1 the comes is chosen by the soft rules: near the dux's notes (0.5–0.9), following its motion (0.2–0.4) or free; with fourth your line is a cantus firmus and the comes syncopated. Backwards (speed −1) the work is written from both ends to the middle: by turns a note at the start, then one at the end; live (Study 46) your note, and at the same beat the box's answer at the end of your own line, a cue two beats before the middle, and at the middle the rest of your line to read (outlet 4) while the box plays your first half backwards. The system (Study 42) is diatonic by default, or meantone, septimal31, pentatonic, or an EDN map; the mode one of its modes; the box's words name them in any order (comes hypodorian, comes pentatonic penta-A -1). Out: the Hz of both voices sounding after their voice ids (outlet 1), for one synth~; the futuribles (outlet 2), the notes that can come next with their futures counted exactly; where the work is (outlet 3); and the finished work as a musical tree (outlet 4), for a tree box. A pattern on its left inlet (a pbind, a pattern box) gives a pattern on outlet 5, for a player: each of its notes is the dux's note asked for, kept or corrected by the rules and the futures as a note played here is, sounding with the comes's (a chord [dux comes] in :freq, what was done in :counter), rests passing as they are, a finished canon beginning another (#450). [:speed -1], [:inverted true], [:k -4], [:d 2], [:mode …], [:system …], [:bars 5], [:imitation 0.5], [:beats 3], [:species 4], [:axis 62] change it; :engine, :back, :reset; [:temp 1.5], [:seed 7] its chance. Numbers are Hz (MIDI with midi); a list is the keys held; an event (:freq, or a player's :hz).

**Arguments**

- `system`: the scale, its tuning and its rules: diatonic (by default), meantone, septimal31 or pentatonic
- `mode`: one of the system's modes: dorian (by default), hypodorian, ionian, mixolydian, aeolian and their plagals; penta-C, penta-A, penta-D in the pentatonic
- `speed` (1): how the comes reads the dux: 1 a canon · 0.5 twice as slow (an augmentation) · −1 backwards (a crab)
- `k` (-7): how far away the comes reads it, in steps of the scale: −7 an octave below, −4 a 5th below, 0 at the unison
- `d` (3): forwards: how many beats after the dux the comes comes in
- `beats` (2): beats in a bar: 2 (2/2) or 3 (3/2)
- `imitation` (1): forwards: 1 a strict canon · 0.5–0.9 the comes near the dux's notes · 0.2–0.4 only following its motion · below, free
- `bars` (0): how long the work is, in bars: 0, the relation's own — 8 forwards, 6 backwards (a crab of more bars takes longer to count)
- `upbeat` (0): forwards: beats of rest before the first note (an anacrusis)
- `temp` (0): chance: at 0 always the most plausible; higher, the box draws among the candidates
- `seed` (1): the seed of its chance: the same seed, the same game
- `inverted` (a flag): the comes upside down, about the final (or [:axis 62]): an inversion, or with −1 a table canon
- `fourth` (a flag): forwards: fourth species, your line a cantus firmus (a note a bar) and the comes syncopated
- `live` (a flag): played on a pulse (the right inlet), or without one a note a beat, instead of by turns
- `nocues` (a flag): live, forwards: it does not turn to 3/2 or end the section by itself; other boxes decide, with [:beats 3] and :end
- `midi` (a flag): numbers in are MIDI notes (62), not Hz

**Inlets** 

0. a pattern (a pbind, a pattern box): a pattern out of outlet 5, its notes judged by the rules · the dux's next note (backwards: at the start, then at the end): Hz (a number, or the list of notes held, as a keyboard or midiin sends them), [:midi 62], or an event (:freq from midiin, or a player's :hz) · :hold (forwards, by turns) · :engine · :back · :reset · :end (forwards: the section ends) · [:speed -1], [:inverted true], [:k -4], [:d 2], [:imitation 0.5], [:mode :hypodorian], [:system :pentatonic], [:bars 5], [:beats 3], [:species 4], [:axis 62]: the work changed
1. live: the pulse (a bang from a metro or a pulse): a beat

**Outlets** 

0. the Hz of both voices sounding, as a keyboard or a player sends them — the dux as played (or corrected) and the comes
1. their voice ids, sent first (for a synth~'s right inlet): a note held keeps its id and goes on sounding
2. the futuribles: the notes that can come next, with their futures ({:midi :name :futures …}; backwards live, with :end, what the box will answer at the end of your line)
3. where the work is: forwards {:t :n :bar :beat :held :asked :played :corrected :reason :futures :obligations :section :meter …} or a cue {:cue :ternary|:end}; backwards {:step :steps :writing :beat :futures :dux :comes :closed …} or live {:t :phase :you :engine :ways …}, with the cue {:cue :middle :in 2}
4. the work as a musical tree, both voices (for a tree box, its score): when it is finished; backwards live also at the middle, what is left of your line to read
5. a pattern (from a pattern on the left inlet): its notes as the dux, kept or corrected by the rules, with the comes beside them — a chord [dux comes] in :freq, what was done in :counter — for a player

**Messages and gestures**

- `[:midi 62]`: a MIDI note as the next note (Hz, a keyboard's list or an event also)
- `:engine`: the box plays the next note itself (backwards live: a beat, with the box playing yours)
- `:hold`: forwards, by turns: the note held over the next beat (a tie)
- `:back`: the last note taken back
- `:reset`: a new work
- `:end`: forwards: the section ends, the next note begins a new canon
- `[:speed -1]`: another relation: −1 a crab, 0.5 an augmentation, 1 a canon (a new work)
- `[:inverted true]`: the comes upside down: an inversion, or backwards a table canon (a new work)
- `[:system :pentatonic]`: another system (or an EDN map {:tuning … :modes …})
- `[:mode :hypodorian]`: another mode of the system
- `[:k -4]`: the comes a 5th below
- `[:d 2]`: forwards: the comes two beats after the dux
- `[:imitation 0.5]`: forwards: less imitation, the comes near the dux's notes
- `[:bars 5]`: another length
- `[:beats 3]`: 3/2
- `[:species 4]`: fourth species (with [:beats 2])
- `[:axis 62]`: the axis of inverted, a MIDI note (the final by default)
- `[:temp 1.5]`: chance in the box's choices (0: the futuribles' choice)
- `[:seed 7]`: its chance: the same seed, the same game (:reset plays it again)

**Try:** Press ▶ and play D, E, F on the keyboard: the dux. From the fourth note on the comes answers an octave below, three beats later. Play a black key, or a note against the rules: the box takes the nearest one that can be played and prints why. Click :engine to let it go on alone: when the canon is finished the tree box shows it as a score.

```clojure
(box :b1 "keyboard 60 24" 40 30)
(box :b2 "comes" 40 130)
(box :b3 "synth~" 40 200)
(box :b5 "dac~" 40 260)
(box :b6 "print" 280 200)
(box :b7 "msg :engine" 220 100)
(box :b4 "tree" 40 320)
(connect :b1 0 :b2 0)
(connect :b7 0 :b2 0)
(connect :b2 0 :b3 0)
(connect :b2 1 :b3 1)
(connect :b3 0 :b5 0)
(connect :b3 0 :b5 1)
(connect :b2 3 :b6 0)
(connect :b2 4 :b4 0)
```

**Live, on a pulse** — With live, a metro gives the beats: hold a key and the note is held over them (a tie); hold it three beats in 2/2 and the canon turns to 3/2; longer than a bar, and the section ends: the next note begins a new canon. That is all comes reads of time: with nocues it leaves the meter and the sections to other boxes, which send [:beats 3] and :end.

*Try:* Press ▶, click 1 to start the pulse and play slowly: the comes answers on the beats. Hold a note three beats: the cue :ternary is printed.

```clojure
(box :b8 "metro 600" 380 100)
(box :b9 "msg 1" 380 70)
(box :b10 "comes live" 380 160)
(connect :b9 0 :b8 0)
(connect :b8 0 :b10 1)
(connect :b1 0 :b10 0)
(connect :b10 0 :b3 0)
(connect :b10 1 :b3 1)
(connect :b10 3 :b6 0)
```

**Backwards: a crab, from both ends to the middle** — With speed −1 the comes is the dux backwards, so the work is written from both ends: each step a note at the start, then one at the end, and the futuribles count the ways to close it in the middle. With inverted it is also upside down: a table canon. When it closes, the tree box shows it as a score — read the comes from the end and it is the dux — and mt play plays it, both voices on one synth~.

*Try:* Click :engine until the crab closes: the box writes it from both ends, and the tree box shows it. Press ▶ and click the bang of mt play: both voices on one synth~. Click [:inverted true] and :engine again: a table canon. Play notes on the keyboard into it instead (the note at the start, then the one at the end).

```clojure
(box :b20 "msg :engine" 720 30)
(box :b21 "comes -1" 720 80)
(box :b22 "tree" 720 140)
(box :b23 "mt play" 720 345)
(box :b24 "msg :bang" 830 345)
(box :b25 "synth~" 720 400)
(box :b26 "msg [:inverted true]" 840 30)
(connect :b20 0 :b21 0)
(connect :b26 0 :b21 0)
(connect :b21 4 :b22 0)
(connect :b22 0 :b23 0)
(connect :b24 0 :b23 0)
(connect :b23 0 :b25 0)
(connect :b23 1 :b25 1)
(connect :b25 0 :b5 0)
(connect :b25 0 :b5 1)
```

**Backwards, live** — With −1 live the crab is played beat by beat (Study 46): your note, and at the same beat the box's answer — the end of your own line, written ahead. Two beats before the middle a cue; at the middle the rest of your line comes out as the score to read (outlet 4, for a tree box), and the box plays your first half backwards while you read it. Both voices sound from it, on one synth~.

*Try:* Press ▶: the loadbang counts the futures. The html box shows where the crab is and its futuribles as a table — each note you can play, the ways it leaves to close the crab, and :end, what the box will answer at the end of your line. Play D on the keyboard: the box answers with D an octave below. Play on: at the middle the tree box shows what is left of your line to read; at the end, the whole crab.

```clojure
(box :b11 "keyboard 60 24" 520 470)
(box :b12 "comes -1 live" 520 590)
(box :b13 "synth~" 520 660)
(box :b15 "loadbang" 720 550)
(box :b16 "html" 860 470)
(resize :b16 300 230)
(code :b16 "[:div.col [:h4 \"beat \" :$t \" of \" :$n \" · \" :$phase] [:p.soft :$ways \" ways to close it\"] :$in]")
(box :b14 "tree" 860 730)
(connect :b15 0 :b12 0)
(connect :b12 2 :b16 0)
(connect :b12 3 :b16 0)
(connect :b12 4 :b14 0)
(connect :b11 0 :b12 0)
(connect :b12 0 :b13 0)
(connect :b12 1 :b13 1)
(connect :b13 0 :b5 0)
(connect :b13 0 :b5 1)
```

See also: `keyboard`, `midiin`, `metro`, `tree`, `mt`, `tonnetz`

### component

`component`

Defines a box class inside the work: its source is a map {:class :doc :io :receive …} with the same contract as any component.

**Messages and gestures**

- `source`: a map {:class "x" :doc … :io [1 1] :receive (fn [m] …)}: defines the class x in the work
- `New component (Components tab) · (new-component!)`: a new definition, from a template, open in the code window
- `Edit · × (Components tab)`: its code in the code window · removes it (one event of the history)
- `a click on its row`: chooses it: the Claude tab can then change it

See also: `script`, `faust~`

### control

`control kind [which] [channel]`

One control of a controller, out of the events that midiin, gamepad, motion, oscin or serial send (on their event outlet): its value, every time it moves. cc 74 [channel] a MIDI controller (0…1); note [n] a key (its loudness on, 0 off); bend the pitch of a glided note (Hz); pad lx · pad a · pad a3 a stick or button of a gamepad (by name, or a0 b3); tilt x · tilt y a phone's tilt (0…1); shake; osc /synth/cut the first number of an OSC address (* and ? allowed); serial pot · serial 0 a board's key, or the nth number of its lines. Into scale, to bring it to the range of what it moves — which is what learn makes.

**Inlets** 

0. the events of midiin, gamepad, motion, oscin or serial

**Outlets** 

0. the value of that one control, when it moves

**Try:** Press ▶ and move the modulation wheel (CC 1) of a MIDI keyboard: 200 to 2000, in tune with the ear.

```clojure
(box :b1 "midiin" 40 30)
(box :b2 "control cc 1" 40 80)
(box :b3 "scale 0 1 200 2000 log" 40 120)
(box :b4 "print" 40 160)
(connect :b1 2 :b2 0)
(connect :b2 0 :b3 0)
(connect :b3 0 :b4 0)
```

See also: `scale`, `midiin`, `gamepad`, `motion`, `oscin`

### counter

`counter step [max] [min]`

Each bang sends the value and advances one step; goes back to the minimum on reaching the maximum.

**Inlets** 

0. bang (or a number): sends the value and advances one step · :reset: back to the minimum
1. a number sets the next value

**Outlets** 

0. the value

See also: `metro`

### dac~

`dac~ [channel …]`

Audio output: each inlet is an output channel, the ones written after it (dac~ 1 2 by default; dac~ 1 2 3 4 … if the sound card has them).

**Inlets** 2: one inlet per output channel: those written after it (1 2 by default)

**Try:** Only the left channel sounds: connect the gain~ to the right inlet too. Then point at a wire into the dac~ and click its M, by the inlet: that wire is muted, or (mute [:b2 0 :b3 0]).

```clojure
(box :b1 "osc~ 330" 40 30)
(box :b2 "gain~ 0.2" 40 80)
(box :b3 "dac~ 1 2" 40 130)
(connect :b1 0 :b2 0)
(connect :b2 0 :b3 0)
```

See also: `gain~`, `pan~`, `space~`, `adc~`

### dispatch

`dispatch n [selector]  ·  right: k · nil · true · a function, keyword, map or set`

A message to one of several outlets, numbered from 0: dispatch n has n of them. The right inlet chooses the way: a number k is outlet k; nil or false closes it (nothing goes out); true is outlet 0, so dispatch 1 is a gate that opens and closes. A function chooses for each message — a name or a form (comp …, partial …), a keyword, a map ({60 0 64 1}): what it gives for the message is the outlet, nil lets nothing through — and a set lets its members through outlet 0. The selector can be written after n (dispatch 3 0, dispatch 2 {60 0 64 1}); a msg sends it as written (msg 1, msg nil, msg :freq). Named after the dispatch function of Clojure's multimethods, which looks at a value and chooses where it goes.

**Inlets** 

0. a message: goes out by the outlet the selector chooses (or by none)
1. the selector: k (outlet k, from 0) · nil or false (closed) · true (outlet 0) · a function, keyword or map that chooses for each message · a set (its members by outlet 0)

**Outlets** 

0. outlet 0
1. outlet 1 … (dispatch n has n)

**Messages and gestures**

- `msg 1`: every message by outlet 1
- `msg nil`: nothing goes out
- `msg {60 0 64 1}`: 60 by outlet 0, 64 by outlet 1, anything else by none
- `msg :to`: each message by the outlet its :to says ({:freq 440 :to 1})

**Try:** Click a selector on the right (0, 1, nil or the map) and then the notes on the left: each note goes out by the way chosen — the REPL says which, out0 or out1 — or by none. With the map, 60 and 64 choose their own way and 67 is held back.

```clojure
(box :b1 "msg 60" 40 30)
(box :b2 "msg 64" 100 30)
(box :b3 "msg 67" 160 30)
(box :b4 "msg 0" 260 30)
(box :b5 "msg 1" 320 30)
(box :b6 "msg nil" 380 30)
(box :b7 "msg {60 0 64 1}" 470 30)
(box :b8 "dispatch 2" 40 100)
(box :b9 "print out0" 40 170)
(box :b10 "print out1" 200 170)
(connect :b1 0 :b8 0)
(connect :b2 0 :b8 0)
(connect :b3 0 :b8 0)
(connect :b4 0 :b8 1)
(connect :b5 0 :b8 1)
(connect :b6 0 :b8 1)
(connect :b7 0 :b8 1)
(connect :b8 0 :b9 0)
(connect :b8 1 :b10 0)
```

See also: `msg`, `get`

Reference: [Multimethods: a dispatch function chooses](https://clojure.org/reference/multimethods) · [Truthiness: nil and false](https://clojure.org/guides/learn/flow#_truth) · [Maps, sets and keywords as functions](https://clojure.org/reference/data_structures)

### draw

`draw [width height]`

A view drawn from the messages that arrive: each shape of kairotic.shapes ([:circle {:cx 40 :cy 40 :r 10 :fill :accent}], [:line …], [:path {:points [[x y] …]}], [:text {:x :y} "…"], [:curve …], [:group {:x :y :rotate} [shapes]]) is added — or as a msg writes it: :circle 40 40 10 :accent, :rect x y w h, :line x1 y1 x2 y2, :arc cx cy r from to, :text x y "words", with a colour and :hit name; a list of shapes replaces them all; [:set k shape] (:set k :circle …) adds or replaces the shape called k (to move a cursor), [:unset k] removes it, :clear empties it. A shape with :hit k, pressed, sends k out.

**Inlets** 

0. a shape ([:circle {:cx 40 :cy 40 :r 10 :fill :accent}]) is added; a list of shapes replaces them all; [:set k shape] adds or replaces the one called k; [:unset k] removes it; clear

**Outlets** 

0. the :hit of a shape pressed (a shape with :hit k sends k)

**Messages and gestures**

- `[:circle {:cx :cy :r}]`: a circle (also :rect :line :arc :needle :path :curve :text and :group)
- `[[:line …] [:text …]]`: a list: replaces everything
- `[:set :cursor [:line …]]`: the shape called :cursor, added or moved
- `[:unset :cursor]`: removes it
- `:clear`: empties the view

**Try:** Click the three messages, then press the circles: print writes :sun or :moon. From code, any shape of kairotic.shapes: (send! :b4 [:curve {:points [[10 90] [80 20] [150 80] [230 30]] :stroke :accent}]). Shapes take the theme's colours (:ink :soft :accent :kairos :bg :grid) and :opacity.

```clojure
(box :b1 "msg :circle 60 55 22 :accent :hit :sun" 40 30)
(box :b2 "msg :circle 160 55 14 :kairos :hit :moon" 360 30)
(box :b3 "msg :set :label :text 20 100 \"press one of them\"" 40 70)
(box :b4 "draw 240 120" 40 120)
(box :b5 "print" 40 270)
(connect :b1 0 :b4 0)
(connect :b2 0 :b4 0)
(connect :b3 0 :b4 0)
(connect :b4 0 :b5 0)
```

See also: `monitor`, `pcclock`, `msg`

### edn · `@kairotic/data`

`edn [width height]`

Shows any value as a tree, like Portal: maps, vectors, sets and lists open and close (▸ ▾), each value coloured by its kind, a closed collection previewed on its line. Picking a line sends that part of the value (left) and its path (right): the path a fetch box takes as [:get …]. Dragging scrolls (or the bar on the right). :depth n opens it n levels down; bang sends the picked part again (the whole value if none); :clear empties it.

**Inlets** 

0. any value: a map, a vector, a set, a list, or a single value; :depth n · bang · :clear

**Outlets** 

0. the part picked
1. its path, for [:get …] of a fetch box

**Messages and gestures**

- `:depth 2`: opens it two levels down
- `bang`: sends the part picked again (the whole value if none)
- `:clear`: empties it

**Try:** Send it a fetch's answer and open the branches: pick a line and its path comes out on the right.

```clojure
(box :b1 "tree" 40 30)
(tree! :b1 [:voice [:measure {:meter [4 4]} "c4/1 e4 g4 c5"]])
(box :b2 "edn 320 220" 40 130)
(box :b3 "print" 400 130)
(connect :b1 0 :b2 0)
(connect :b2 0 :b3 0)
(connect :b2 1 :b3 0)
```

See also: `fetch`, `print`, `tree`

### euclid · `@kairotic/rhythm`

`euclid [k 3] [n 8] [rotation 0]`

**A Euclidean rhythm: k onsets spread as evenly as they can be over n pulses**, by Bjorklund's algorithm — Euclid's, for the greatest common divisor, on ones and zeros. Toussaint showed that it writes rhythms of the whole world: `euclid 3 8` is the tresillo (3-3-2), `euclid 5 8` the cinquillo, `euclid 5 16` a rotation of the bossa nova (`euclid 5 16 6` the bossa nova itself), `euclid 7 12` the bembé.

**A generator, almost a function**: it sends **pulses**, ones and zeros (`[1 0 0 1 0 0 1 0]`) — what every rhythm box takes, as Hz are what pitch boxes take. It has no view: a `necklace` after it shows the rhythm, lets you edit it, measures it and writes it as a musical tree with pitches (`euclid → necklace → tree`).

A Euclidean rhythm (Bjorklund's algorithm, after Toussaint), as pulses: k onsets spread as evenly as they can be over n pulses, from pulse rotation on — euclid 3 8 is the tresillo [1 0 0 1 0 0 1 0], euclid 5 8 the cinquillo, euclid 5 16 a rotation of the bossa nova (euclid 5 16 6 the bossa nova), euclid 7 12 the bembé. A generator with no view: a bang sends the pulses; [:k 5], [:n 16], [:rotation 2] (or a map of them) change them and send them when they are new, a number is k. Its numbers changed in the box (dragged with ⌥) send the new pulses too, once it had sent some. Pulses are what every rhythm box takes: a necklace after it shows, edits and measures the rhythm, and writes it as a musical tree with pitches (euclid → necklace → tree).

**Arguments**

- `k` (3): how many onsets
- `n` (8): how many pulses
- `rotation` (0): the pulse it starts on (a rotation of the necklace)

**Inlets** 

0. a bang: send the pulses · a number: k · [:k 5], [:n 16], [:rotation 2] (or a map of them): change them, and send them when they are new

**Outlets** 

0. the pulses, ones and zeros ([1 0 0 1 0 0 1 0]), for a necklace (or any box that takes a list)

**Messages and gestures**

- `:bang`: sends the pulses
- `[:k 5]`: five onsets (a number alone is k too)
- `[:n 16]`: sixteen pulses
- `[:rotation 6]`: starts on the seventh pulse

**Try:** Click bang: the tresillo, 3-3-2 — the necklace draws it, the tree box writes it as eighths in 4/4, and its measures go to the REPL. Click [:k 5]: the cinquillo; [:n 16]: five in sixteen; [:rotation 6]: the bossa nova, which the necklace names E(5,16) ↻6. Press pulses on the necklace to make it your own.

```clojure
(box :b1 "msg :bang" 40 20)
(box :b2 "msg [:k 5]" 120 20)
(box :b3 "msg [:n 16]" 210 20)
(box :b4 "msg [:rotation 6]" 310 20)
(box :b5 "euclid 3 8" 40 70)
(box :b6 "necklace" 40 120)
(box :b7 "tree" 280 120)
(box :b8 "print" 40 390)
(connect :b1 0 :b5 0)
(connect :b2 0 :b5 0)
(connect :b3 0 :b5 0)
(connect :b4 0 :b5 0)
(connect :b5 0 :b6 0)
(connect :b6 0 :b7 0)
(connect :b6 3 :b8 0)
```

See also: `necklace`, `tree`, `mt`

### faust~

`faust~`

Faust code box: compiled in the page and played as an AudioWorklet. Its audio ports are those of process; the left inlet also accepts parameters ([:freq 440], a list of Hz with gate). With declare options "[nvoices:8]" it is polyphonic: Hz on the left and voice ids on the right, as synth~ (a keyboard, a reader, mt play), and an effect = …; for all of them. A faust~ box rewritten as lab~ @name goes into that line, with its code and its history.

**Inlets** 

0. audio inputs of process (if any); the left one also takes parameters: [:freq 440]

**Outlets** 

0. audio outputs of process

**Messages and gestures**

- `(code :bN "process = …;")`: writes its source
- `{ } in the header, or ⌘/Ctrl+↓`: edit the code, beside its patch of Faust's own elements (Patch in the bar hides it); Ctrl+Enter applies. In the patch the box shows only the comment its code starts with, and its controls
- `Recipe (in the window's bar)`: the values of its sliders that sound closest to a sample box or a sound file, written in the code; Ctrl+Enter applies them
- `declare options "[nvoices:8]"`: polyphonic: Hz on the left, voice ids on the right (a second inlet), as synth~; each id a voice
- `[:gain 0.6] · :stop`: polyphonic: the velocity of the next notes · releases every voice
- `effect = …;`: polyphonic: applied once to the sum of the voices

**Try:** Press ▶. Then change 1200 in the code and apply with Ctrl+Enter: the filter opens.

```clojure
(box :b1 "faust~" 40 30)
(box :b2 "dac~" 40 200)
(connect :b1 0 :b2 0)
(connect :b1 0 :b2 1)
(code :b1 "import(\"stdfaust.lib\");\nf = hslider(\"freq\", 220, 50, 2000, 1);\nprocess = os.sawtooth(f) * 0.1 : fi.lowpass(2, 1200);")
```

**Polyphonic: a keyboard** — With declare options "[nvoices:8]" the source is a voice: its freq, gain and gate are set note by note by Faust's own allocator, for up to 8 notes at once (the oldest is taken when they run out). Hz on the left and voice ids on the right, as synth~; [:gain v] is the velocity of the next notes.

*Try:* Press ▶ and play a chord (⇧-click several keys): every key a voice. Touch lower on the keys to play louder. Its other controls (cutoff) are for every voice.

```clojure
(box :b3 "faust~" 300 30)
(code :b3 "import(\"stdfaust.lib\");\ndeclare options \"[nvoices:8]\";\nfreq = hslider(\"freq\", 440, 40, 4000, 0.01);\ngain = hslider(\"gain\", 0.8, 0, 1, 0.01);\ngate = button(\"gate\");\ncutoff = hslider(\"cutoff\", 2400, 200, 8000, 1);\nprocess = os.sawtooth(freq) * gain * en.adsr(0.01, 0.2, 0.6, 0.6, gate) * 0.12 : fi.lowpass(2, cutoff);")
(box :b4 "keyboard" 300 210)
(connect :b4 0 :b3 0)
(connect :b4 1 :b3 1)
(connect :b4 3 :b3 0)
(connect :b3 0 :b2 0)
(connect :b3 0 :b2 1)
```

**A score in several voices** — mt play sends the Hz of the notes sounding and their voice ids: each note of a chord, a voice of the faust~.

*Try:* Press ▶ and click msg :bang: the four chords in a loop; msg :stop ends it.

```clojure
(box :b5 "tree" 560 30)
(code :b5 "\"c4+e4+g4/2 d4+f4+a4/2 b3+d4+g4/2 c4+e4+g4+c5/2\"")
(box :b6 "msg :bang" 560 150)
(box :b7 "msg :stop" 640 150)
(box :b8 "mt play loop" 560 190)
(connect :b5 0 :b8 0)
(connect :b6 0 :b8 0)
(connect :b7 0 :b8 0)
(connect :b8 0 :b3 0)
(connect :b8 1 :b3 1)
```

**Any tuning** — The notes reach the voices as MIDI pitches with decimals, so any frequency sounds as written: here a just major triad (4:5:6), then the equal-tempered one.

*Try:* Press ▶ and click the first two messages in turn: the just third is 14 cents lower, and it does not beat.

```clojure
(box :b9 "msg 220 275 330" 560 260)
(box :b10 "msg 220 277.18 329.63" 700 260)
(box :b11 "msg :stop" 870 260)
(connect :b9 0 :b3 0)
(connect :b10 0 :b3 0)
(connect :b11 0 :b3 0)
```

**An effect for all the voices** — effect = …; in the same source is applied once, to the sum of the voices (here an echo); its controls are parameters of the box too.

*Try:* Press ▶ and play the keyboard again: every note echoes. Change ef.echo(1, 0.33, 0.45) and apply it (Ctrl+Enter).

```clojure
(code :b3 "import(\"stdfaust.lib\");\ndeclare options \"[nvoices:8]\";\nfreq = hslider(\"freq\", 440, 40, 4000, 0.01);\ngain = hslider(\"gain\", 0.8, 0, 1, 0.01);\ngate = button(\"gate\");\ncutoff = hslider(\"cutoff\", 2400, 200, 8000, 1);\nprocess = os.sawtooth(freq) * gain * en.adsr(0.01, 0.2, 0.6, 0.6, gate) * 0.12 : fi.lowpass(2, cutoff);\neffect = ef.echo(1, 0.33, 0.45);")
```

See also: `knob`, `component`, `script`

### features~ · `@kairotic/analysis`

`features~ [ms] [descriptor …]`

Descriptors of the signal on its left, every ms (20 by default), one outlet for each word written after it, in order: rms, energy, zcr, loudness, centroid and spread (in Hz), flatness, rolloff (Hz), kurtosis, skewness, slope, crest, sharpness, perceptualSpread, mfcc (13 values) and chroma (12). Without words: rms centroid flatness. Each outlet sends only what changed. Computed with Meyda.

**Inlets** 

0. the signal

**Outlets** 3: one outlet per descriptor written, in order (rms centroid flatness without words); centroid, spread and rolloff in Hz

**Try:** Press ▶ and allow the microphone: whisper and then hum — the centroid (brightness) falls.

```clojure
(box :b1 "adc~ 1" 40 30)
(box :b2 "features~ 50 rms centroid" 40 90)
(box :b3 "number" 40 150)
(box :b4 "number" 200 150)
(connect :b1 0 :b2 0)
(connect :b2 0 :b3 0)
(connect :b2 1 :b4 0)
```

See also: `pitch~`, `chroma~`, `snapshot~`

### fetch · `@kairotic/data`

`fetch [json|text|edn] [live]`

Brings in what is at a URL: JSON (read as EDN: keys that can be keywords become keywords), text or EDN. A URL (https://…, or github:owner/repo@ref/path through jsDelivr) asks for it; what arrives goes out on the left and is kept as the data of the box, in the history, so everyone in a room has the same and going back does not fetch again (a URL it already holds is sent again, not fetched: refresh fetches it again). With live it is only held in this tab, for answers that change. On the right: :loading, :ready or [:error "…"].

**Inlets** 

0. a URL (msg https://… · a string · [:fetch url]); refresh; bang; [:get key …]; clear

**Outlets** 

0. what it found (or the part a [:get …] asks for)
1. :loading, :ready or [:error "…"]

**Messages and gestures**

- `a URL`: brings it in (if it already keeps that URL, sends it again)
- `:refresh`: fetches its URL again
- `bang`: sends what it holds
- `:get :items 0 :name · [:get [:items 0 :name]]`: sends one part of it
- `:clear`: forgets it

**Try:** Click the message with the URL: the answer comes out on the left, into an edn box. Go back in the history: it is still there, without fetching.

```clojure
(box :b1 "msg github:bonuoq/kairotic@main/packages/data/package.json" 40 30)
(box :b2 "fetch" 40 80)
(box :b3 "edn 340 260" 40 150)
(box :b4 "print" 400 150)
(connect :b1 0 :b2 0)
(connect :b2 0 :b3 0)
(connect :b3 0 :b4 0)
```

See also: `edn`, `sample`, `print`

### fn

`fn expression`

One Clojure expression as a step, written in its text: fn #(mt/transpose 2 %), fn (fn [t cell] …), fn :pitch. It is applied to what comes in on the left, with what came last on the other inlets as its next arguments; the value it gives goes out and is shown under the box, and a bang sends it again. It has as many inlets as the expression takes (#(+ %1 %2) two). Changing the expression redoes it at once: the tree above it is sent again.

**Inlets** 1: the value the function is applied to (a bang applies it again) · the next arguments (as many inlets as the expression takes: #(+ %1 %2) or (fn [a b] …) two): after a collection on the left they send again at once; after a loose message they are kept until the next one

**Outlets** 

0. what the function gives

**Messages and gestures**

- `its text · fn #(mt/transpose 2 %) · fn (fn [t cell] [:seq t cell]) · fn :pitch`: the function, written after the class; a double-click edits it as any box's text, and ⌥-drag moves its numbers
- `(unfold! :b2) · Unfold into boxes in its inspector (⌘+click)`: a fn that is only a chain of mt transformations of one tree (#(->> % (mt/transpose 2) mt/retrograde)) becomes mt boxes, wired as it was: one transformation is a box, where it can be seen with a camera, dragged and warned about; fn is for combinations and functions of one's own

**Try:** ⌥-drag the 2 in the fn's text: what comes out of it is redone as you drag.

```clojure
(box :b1 "tree" 40 30)
(code :b1 "\"c4 d4 e4/2\"")
(box :b2 "fn #(mt/transpose 2 %)" 40 150)
(box :b3 "mt pitches" 40 230)
(box :b4 "print" 40 270)
(connect :b1 0 :b2 0)
(connect :b2 0 :b3 0)
(connect :b3 0 :b4 0)
```

See also: `script`, `mt`

### follow · `@kairotic/analysis`

`follow [ahead] [band] [hmm|dtw] [descriptor …]`

Follows a performer through a tree (discussion #204): a tree on the right (from a tree box), Hz on the left (from pitch~: 0 when it hears none) and onsets in the middle (from onset~: a note begins there even on the same pitch). start begins at the top of the tree, stop ends; [:here id] tells it where the performer is (a click on a note of the tree's continuum does). Each note heard is matched with a note of the tree a little ahead of where the performer was (with the word hmm, a probability is kept for every note instead, so that a doubtful sound does not lose the place and a wrong step is undone when the next sounds point elsewhere; with dtw it follows frame by frame, every 50 ms, what it hears against what the score should sound like — timed as the work's last take played it —, without detecting notes), by its pitch (an octave off still counts) and by when it was expected at the tempo the performer goes; wrong notes and ornaments are let pass, skipped notes are skipped. Out: the written beat where the performer is, [:note id], what each wire sends when it goes on — wires are written on their notes ([:note {… :wire {:send :swell :kind :elastic :tol 0.5}}], or (wire! :bN note :swell {…})): a rigid one on its note (or caught up once at the next note found if it was passed over), an elastic one on its note if the performer gets there in time and else on its own, at the time the note was expected plus its tolerance (or at that time whatever the performer does, if the electronics lead) —, and at stop the take — where each note was played, in seconds, and with descriptors named after its numbers (follow rms centroid chroma: one inlet each, from features~ or chroma~) what each note sounded like (their means while it sounded, :profile) — as [:take {…}]: into the tree box's inlet it is kept only for you (a message [:take … :work] keeps it in the tree), and its continuum can show it.

**Inlets** 3: Hz from pitch~ (0: silence); :start, :stop · onsets (from onset~): a new note even on the same pitch · the tree to follow (from a tree box) · with words after its numbers (follow rms centroid chroma), one inlet each: a descriptor (features~, chroma~), whose mean while each note sounds goes into the take as what it sounded like (:profile); notes are matched by them too (by the notation's chroma, or by what (learn! :bN) learned), and a sound without a pitch is found by them alone

**Outlets** 

0. the written beat where the performer is
1. [:note id]: the note found
2. what a wire sends when it goes on
3. at :stop, [:take {…}]: into the tree box, kept only for you

**Messages and gestures**

- `follow dtw`: frame by frame (online DTW, as Dixon's MATCH): every 50 ms what it hears — its descriptors, the pitch sounding — against what the score should sound like, each event as long as the work's last take played it (or as written); no notes detected, good with rubato and with sounds that are not notes; it never goes back (discussion #308)
- `follow hmm`: the probabilistic follower: a probability for every note instead of one bet, so that a doubtful sound does not lose the place and a wrong step is undone when the next sounds point back (discussion #308)
- `:start`: from the top of the tree
- `:stop`: ends, and sends the take
- `[:here "n3"] · (here! :bN 3) · a click on a note of the continuum`: the performer is there: ahead, as if heard; back, from there again (its wires go on again)

**Try:** Press ▶, (view :b1 :continuum), click :start and play or sing the tree: the continuum shows the notes found, the ones skipped and where you are, the wires that went on — click a note to tell it where you are —; its label shows the beat you are at, the print :swell when you reach the long G — even if you skip it, at the next note — and :fade at the E, or half a second after it was due if you stop before it. The wires are drawn rigid solid and elastic dashed. Click :stop: the take goes into the tree box, only for you; (continuum! :b1 {:take …}) — (takes :b1) gives its id — shows where you played each note.

```clojure
(box :b1 "tree" 420 30)
(tree! :b1 [:voice {:tempo 72} [:measure {:meter [4 4]} "c4/1 e4 g4 c5"] [:measure [:note {:pitch "g4" :dur 2 :wire {:send :swell}}] [:note {:pitch "e4" :dur 1 :wire {:send :fade :kind :elastic :tol 0.5}}] "c4/1"]])
(box :b2 "adc~ 1" 40 30)
(box :b3 "pitch~ 80 1000" 40 90)
(box :b4 "onset~" 240 90)
(box :b5 "msg :start" 40 150)
(box :b6 "msg :stop" 140 150)
(box :b7 "follow" 40 210)
(box :b8 "print" 200 270)
(connect :b2 0 :b3 0)
(connect :b2 0 :b4 0)
(connect :b3 0 :b7 0)
(connect :b4 0 :b7 1)
(connect :b1 0 :b7 2)
(connect :b5 0 :b7 0)
(connect :b6 0 :b7 0)
(connect :b7 2 :b8 0)
(connect :b7 3 :b1 0)
```

See also: `pitch~`, `onset~`, `tree`, `transcribe`

### form~ · `@kairotic/analysis`

`form~ [seconds] [step] [kernel]`

How alike the moments of what arrives are, over the last seconds (20): a self-similarity matrix, drawn, of one frame every step seconds (0.25) — the mean of the lists that arrived in it (a chroma~, a features~ mfcc), or, for a stream of numbers (onset~'s third outlet, an rms), the shape of its values. On the left the novelty of each frame (0…1: how much the music changes there, by a checkerboard of kernel seconds (2) on each side, so it comes kernel seconds late); a bang on the second outlet where a segment begins (a novelty peak high for the window, two kernels after the last at least), and, on the fourth, [:segment {:t :at :length :period}] for the segment it ends; on the third, the period that repeats most in the window, in seconds (the bar, the phrase), when it changes. [:seconds x], [:step x] and [:kernel x] change them, :clear forgets. Into onset~ (a [:segment …] makes it forget the usual change of the section before: adaptive onsets), a message box with [:threshold x], or a print. Self-similarity after Foote (1999, 2000, 2001); the same functions for a whole take or a tree are api/ssm, api/novelty, api/boundaries and api/note-frames.

**Inlets** 

0. lists of numbers (a chroma~, an mfcc), or numbers (onset~'s envelope, an rms); [:seconds x] [:step x] [:kernel x] change them; :clear forgets

**Outlets** 

0. the novelty of each frame, 0…1 (how much the music changes there; kernel seconds (2) late)
1. a bang where a segment begins
2. the period that repeats most, in seconds, when it changes
3. [:segment {:t :at :length :period}] for the segment that ends

**Try:** Press ▶ and play a section, then another (other chords, another register): the squares along the diagonal are the sections, a line marks where the second begins, print writes the segment, and onset~ starts the new section afresh.

```clojure
(box :b1 "adc~ 1" 40 30)
(box :b2 "chroma~" 40 90)
(box :b3 "onset~" 240 90)
(box :b4 "form~" 40 170)
(box :b5 "print" 280 300)
(connect :b1 0 :b2 0)
(connect :b1 0 :b3 0)
(connect :b2 0 :b4 0)
(connect :b4 3 :b3 0)
(connect :b4 3 :b5 0)
```

See also: `chroma~`, `onset~`, `monitor`

### fourier · `@kairotic/theory`

`fourier [notes] [midi]`

The six Fourier coefficients of what sounds, from its pitch classes: f1 chromatic, f2 dyadic, f3 triadic, f4 octatonic, f5 diatonic, f6 whole-tone — how close it is to dividing the octave evenly in 1…6 parts. A list of pitches (Hz, as a keyboard or midiin sends them; MIDI or 0…11 with midi) or of 12 weights (a chroma, from chroma~), or a number as a note (the last n notes count: 4); :clear empties it. Each coefficient is drawn as a point in its circle with its trail; their magnitudes (0…1) go out on the left, their phases (degrees) on the right.

**Inlets** 

0. a list of pitches (Hz, as a keyboard or midiin sends them; MIDI or 0…11 with midi), a list of 12 weights (a chroma, from chroma~), or a number: a note (the last n count: 4); :clear

**Outlets** 

0. the six magnitudes, 0…1
1. the six phases, in degrees

**Try:** The diatonic scale fills f5; the augmented triad, f3 and f6 at 1. With adc~ → chroma~ → fourier, sing or play and watch the trails.

```clojure
(box :b1 "msg 60 62 64 65 67 69 71" 40 30)
(box :b2 "msg 60 64 68" 240 30)
(box :b3 "fourier midi" 40 80)
(connect :b1 0 :b3 0)
(connect :b2 0 :b3 0)
```

See also: `pcclock`, `tonnetz`, `chroma~`

### ftom

Hz → MIDI pitch (lists too).

**Inlets** 

0. a frequency in Hz or a list of them

**Outlets** 

0. the MIDI pitch, with decimals for what falls between keys

See also: `mtof`

### gain~

`gain~ [factor]`

Gain: signal on the left, factor on the right — a number, or a signal (an envelope, a reader~) that then is the factor.

**Inlets** 

0. the signal
1. the factor: a number, or a signal (an envelope) that then is the factor

**Outlets** 

0. the signal times the factor

See also: `osc~`, `adsr~`, `dac~`

### gamepad

`gamepad [pad] [deadzone]`

A game controller while ▶ runs (press a button to wake it): each button pressed or let go is {:type :button :pad :button :name :value :gate}, a trigger that moves without crossing is the same without :gate, and a stick {:type :axis :pad :axis :name :value −1…1}, with its dead zone (deadzone, 0.12) taken out. With the standard mapping they have names: :a :b :x :y :lb :rb :lt :rt :back :start :ls :rs :up :down :left :right :home, and :lx :ly :rx :ry. pad (-1, all) keeps one. Out: every event, and [name value] for a route or a number box.

**Outlets** 

0. every event, as a map
1. [name value]: (:a 1), (:lx -0.4)…

**Try:** Press ▶, then any button of a controller to wake it: print shows the buttons and sticks by name.

```clojure
(box :b1 "gamepad" 40 30)
(box :b2 "print" 40 80)
(connect :b1 1 :b2 0)
```

See also: `motion`, `midiin`, `oscout`

### gendy~ · `@kairotic/synth`

`gendy~ [freq x-step y-min y-max y-step breakpoints]`

A dynamic stochastic oscillator, after Xenakis's GENDY (and GendyJS by Andrew Bernstein, MIT): a wave of breakpoints whose amplitudes and durations each take a random walk between mirror barriers, cycle after cycle, heard as a pitch that drifts and a timbre that changes. freq in Hz (a signal on the inlet adds to it: FM); x-step (0–100 %) how far each segment's duration may wander; y-min and y-max (−1…1) the barriers of the amplitudes, y-step how far they move each cycle; breakpoints (2–128) how many. A number sets freq; [:y-step 0.2] one of them; a list of six all of them.

**Inlets** 

0. a number: the frequency in Hz · [:x-step 30], [:y-step 0.2]…: one parameter · a list of six: all of them · a signal: added to the frequency, in Hz (FM)

**Outlets** 

0. the sound (about ±0.15 by default: y-min and y-max are its barriers)

**Messages and gestures**

- `220`: the frequency
- `[:x-step 40]`: how far the durations wander (0–100 %): the pitch drifts
- `[:y-step 0.2]`: how far the amplitudes move each cycle: the timbre changes faster
- `[:breakpoints 6]`: fewer breakpoints, a simpler wave (more of them, a richer one); changing it keeps the wave
- `[220 10 -0.15 0.15 0.05 16]`: freq x-step y-min y-max y-step breakpoints

**Try:** Press ▶: a buzz whose pitch and colour never settle. Write gendy~ 110 0 in the box: with no wander of the durations, the pitch holds and only the timbre moves.

```clojure
(box :b1 "gendy~ 110" 40 30)
(box :b2 "dac~" 40 90)
(box :b3 "scope~ 30" 160 90)
(connect :b1 0 :b2 0)
(connect :b1 0 :b2 1)
(connect :b1 0 :b3 0)
```

**The two walks** — x-step lets the durations wander (the pitch), y-step the amplitudes (the timbre). Two knobs send them by name.

*Try:* Press ▶ and turn x-step up: the pitch scatters into noise. Turn it down and y-step up: one pitch, a restless colour.

```clojure
(box :b4 "knob 0 100 10 x-step" 360 20)
(box :b5 "knob 0 0.3 0.05 y-step" 450 20)
(connect :b4 0 :b1 0)
(connect :b5 0 :b1 0)
```

**Breakpoints** — Few breakpoints make a simple wave, close to a triangle or a square; many, a richer and noisier one. Changing their number keeps the wave, with no click.

*Try:* Press ▶ and click both messages in turn, watching the scope.

```clojure
(box :b6 "msg :breakpoints 4" 360 120)
(box :b7 "msg :breakpoints 48" 500 120)
(connect :b6 0 :b1 0)
(connect :b7 0 :b1 0)
```

**A signal on the inlet: FM** — A signal connected to the inlet is added to the frequency, in Hz: a slow one makes a vibrato, a fast one frequency modulation.

*Try:* Press ▶: 5 Hz around 110 Hz. Change osc~ 5 to osc~ 80 for a rougher sound.

```clojure
(box :b8 "osc~ 5" 360 200)
(box :b9 "gain~ 300" 360 250)
(connect :b8 0 :b9 0)
(connect :b9 0 :b1 0)
```

See also: `osc~`, `synth~`, `faust~`

### grove

`grove @name`

A composition sub-patch with a line of its own, written grove @name (#117, #650): a piece of music worked on apart from the work, as lab~ @ is a piece of sound. Inside go trees, mt boxes, fn, quantize, judges and cameras (score, roll); its inlet and outlet boxes are its ports, and outside it shows only what is presented inside. A click on its @name enters it. A new one begins with a tree between an inlet and its one outlet (what comes out, checked: a tree that is not valid goes out all the same, with ⚠ and why; a reader~ wired from it plays it); more inlets and outlets are added inside, as boxes. A tree box rewritten as grove @name goes inside it, with its tree and its history. Lines nest within one domain: a lab~ @ cannot go inside it, nor a patch @ that holds one.

**Inlets** 

0. one per inlet box inside, left to right: what arrives goes where that inlet is wired inside

**Outlets** 

0. one per outlet box inside: a tree that is not valid goes out all the same, with ⚠ and why

**Messages and gestures**

- `a click on its @name · ⌘/Ctrl+↓ (selected) · (enter-line :bN)`: goes inside it, in its line's tab · Esc or ⌘/Ctrl+↑ comes back
- `(encapsulate "name" [:b1 :b2]) · ⌘/Ctrl+G`: puts the boxes into a grove @name of their own (trees, mt, score…), the wires that crossed now through its inlets and outlets
- `tree rewritten as grove @name`: the tree goes inside, with its history
- `(pin-ref :bN) · (follow-ref :bN)`: pins it to the point of its line it reads now · follows the line again

**Try:** A phrase and the same phrase a fifth up: change the 7, and the score is redone.

```clojure
(box :b1 "tree" 40 30)
(code :b1 "[:piece [:voice [:measure {:meter [3 4]} \"d4/1 f4 a4\"] [:measure \"g4/1 f4 a4\"]]]")
(box :b2 "mt transpose 7" 40 230)
(box :b3 "score" 40 280)
(connect :b1 0 :b2 0)
(connect :b2 0 :b3 0)
```

**Into a grove of its own** — The tree and its transformation are composing, so they go into a line of their own: (encapsulate "up" [:b1 :b2]). Outside there is one box, grove @up, wired to the score as before.

*Try:* Click @up to go in, change a note of the phrase, and come back: the score outside has changed with it.

```clojure
(encapsulate "up" [:b1 :b2])
```

See also: `tree`, `mt`, `score`, `lab~`, `patch`

### homometric · `@kairotic/rhythm`

`homometric`

**Homometric rhythms hold the same distances between onsets, as many times each** — the same interval vector — without being the same necklace turned or seen in a mirror. Toussaint takes the word from crystallography, where two different crystals can give the same pattern of distances. The two flat rhythms of four onsets in twelve (each distance once) are homometric; so is any half of the pulses of an even cycle with its complement: two drums, high and low congas, with the same intervals.

Given a rhythm as pulses, it searches every rhythm of as many onsets among as many pulses — any rhythm of 16 pulses, a moment for the largest — and sends the others it finds.

The other rhythms with the same interval vector (Toussaint, after crystallography): homometric rhythms hold the same distances between onsets, as many times each, without being the same necklace turned or in a mirror — the two flat rhythms of four onsets in twelve; any half of the pulses of an even cycle and its complement, two drums with the same intervals. Given pulses, it searches every rhythm of as many onsets among as many pulses (when they are at most 7 000: any rhythm of 16 pulses) and sends the others it finds, each from its first onset, as a list of pulses (left: for nth, or one by one to a necklace) and how many there are (right); none, an empty list. A bang searches again.

**Inlets** 

0. pulses: the rhythm whose homometric partners are searched · a bang: search again

**Outlets** 

0. the homometric rhythms, a list of pulses (empty when there are none): one by one with nth, to a necklace
1. how many there are

**Try:** Click the rhythm: x x . . x . x . . . . . has each distance once (a flat interval vector, <1 1 1 1 1 1>). homometric finds the only other necklace of four onsets in twelve that does too: x x . x . . . x . . . . — compare both necklaces' measures.

```clojure
(box :b1 "msg [1 1 0 0 1 0 1 0 0 0 0 0]" 40 20)
(box :b2 "homometric" 40 70)
(box :b3 "nth % 0" 40 120)
(box :b4 "necklace" 40 170)
(box :b5 "necklace" 280 170)
(box :b6 "print how-many" 180 120)
(connect :b1 0 :b2 0)
(connect :b1 0 :b5 0)
(connect :b2 0 :b3 0)
(connect :b3 0 :b4 0)
(connect :b2 1 :b6 0)
```

See also: `necklace`, `swap`, `chance`

### html

`html`

A small interface written as hiccup (HTML as EDN data): sliders, fields, menus, buttons and text, laid out like a page. An element with :out sends what it gives out of that outlet; one with :name keeps it as a value, shown by every hole :$name in the view, and when it is let go (a slider) or chosen (a menu, a text entered) the box keeps it in the work, as a knob keeps its value: (values! :bN {:freq 440}). A list of maps in a hole is shown as a table (a row each, a column for each key: the futuribles of comes or cancrizans), and anything else on the inlet that is not a map, a value or a bang (a number, a list) is the value :in, shown by :$in. A map on the inlet ({:freq 220}) sets values, as a number sets a knob: the elements named so show it (a slider within its range) and those with :out send it on; a bang sends again what they hold. What is not allowed (scripts, links, images, positions, unknown tags or attributes) is dropped, so it is safe in a shared room. Its view opens as text from { } (HTML can be pasted there too).

**Inlets** 

0. a map of values {:freq 220}, or one [:freq 220]: the elements named so and the holes :$freq show them, and the named elements with :out send them on (a slider within its range); a bang sends again what they hold

**Outlets** 

0. what each element with :out 0 gives
1. … :out 1, and so on: as many outlets as the view asks for

**Messages and gestures**

- `{:freq 220}`: sets values: the elements named so show them and send them on
- `[:freq 220]`: sets one value
- `bang`: sends again what every named element with :out holds
- `[{:name "D4" :futures 12} …]`: anything else is the value :in (:$in); a list of maps is shown as a table

**Try:** Move the slider: its value goes out of the left outlet and shows beside it; let it go and the box keeps it, as a knob does (back in the history, it moves back). { } in the header opens the view as text: change it and apply.

```clojure
(box :b1 "html" 40 30)
(box :b2 "print" 40 230)
(box :b3 "print" 200 230)
(connect :b1 0 :b2 0)
(connect :b1 1 :b3 0)
```

See also: `number`, `knob`, `msg`

### inlet

An inlet of the sub-patch it is in (inlets are numbered left to right). Passes on the messages that arrive at it.

**Outlets** 

0. what arrives at this inlet of the sub-patch

See also: `patch`, `outlet`, `inlet~`

### inlet~

An audio inlet of the sub-patch it is in (numbered left to right, together with the message inlets).

**Outlets** 

0. the signal that arrives at this inlet of the sub-patch

See also: `patch`, `outlet~`

### keyboard

`keyboard [lowest-midi-note 48] [number-of-keys 25] [hold]`

Virtual MIDI keyboard. Press a key to play it and let go to release it; dragging glides from key to key. ⇧-click toggles a note in a chord that stays after mouse up (⇧-drag adds every key it passes); a plain click starts over; the strip above the keys releases everything. With the word hold every note stays (a latch) until the strip is clicked. Where the key is touched sets the velocity: soft at the top, full at the bottom. Outlets: Hz (0, most recent note first), voice ids = the MIDI numbers (1), gate (2), [:gain velocity] (3). For synth~ connect 0→0 and 1→1; for faust~ connect 0 and 3 to its left inlet.

**Inlets** 

0. a MIDI number plays it alone; [:on n] adds a note and [:off n] removes it (both kept); [:hold [n …]] sets the held notes; :stop releases all; :bang sends again

**Outlets** 

0. list of the held notes in Hz, most recent first (synth~, faust~)
1. voice ids: the held MIDI numbers, sent before the Hz (right inlet of synth~)
2. gate: 1 while a note is held, 0 when none (adsr~)
3. [:gain velocity], 0.25–1, before the Hz (left inlet of faust~)

**Try:** keyboard → synth~ (0→0, 1→1) → dac~: press, hold, let go; ⇧-click several keys for a chord, ⇧-click one again to take it out, click the strip to release. With faust~: outlets 0 and 3 to its left inlet, and touch lower on the keys to play louder.

### knob

`knob [min max initial] [log] [name]`

Rotary knob: drag it up or down (⇧ for fine control). Sends its value between min and max; with log the travel is logarithmic (frequencies), and with a name it sends [:name value] (e.g. a faust~ parameter). A number sets it and sends it on; a bang sends it again.

**Inlets** 

0. a number: sets it (clipped to min…max) and sends it on; a bang: sends it again

**Outlets** 

0. its value, or [:name value] when it has a name (a faust~ parameter)

**Messages and gestures**

- `drag up / down`: changes it (⇧ for fine control); on release the value stays in the box's text as its initial value
- `knob 50 2000 220 log freq`: 50 to 2000, from 220, in equal ratios, sending [:freq v]

**Try:** Press ▶ and drag the knob: the pitch moves in equal steps, from 50 to 2000 Hz. Give it a name (knob 50 2000 220 log freq) to move a faust~ parameter.

```clojure
(box :b1 "knob 50 2000 220 log" 40 30)
(box :b2 "osc~" 40 120)
(box :b3 "gain~ 0.1" 40 160)
(box :b4 "dac~" 40 200)
(connect :b1 0 :b2 0)
(connect :b2 0 :b3 0)
(connect :b3 0 :b4 0)
(connect :b3 0 :b4 1)
```

See also: `scale`, `number`, `faust~`

### lab~

`lab~ @name`

A signal-processing sub-patch with a line of its own, written lab~ @name (#117, #650): a piece of sound worked on and refined apart from the work, as a tree is a piece of musical data. Inside go faust~, osc~, gendy~, ring~, analysers, controls and other lab~ @; its inlet~, inlet and outlet~ boxes are its ports, and outside it shows only what is presented inside. A click on its @name enters it. A new one begins with an inlet~, an inlet for messages and an outlet~; a faust~ box rewritten as lab~ @name goes inside it, with its code and history, between ports made from its code. The faust~ boxes wired to one another inside it sound as one Faust program (each keeps its code and its controls; a loop between them, or a polyphonic one, stays apart); their variants (⌥+click a slider) are heard as the lab sounds, and ⇧⌥ on a slider of another of them crosses the two. Selected, it is played by the keys as an instrument (a w s e d…, z x the octave): the notes enter by its inlet for messages, as [hz] and [], and go where that inlet is wired inside; a midiin wired to it plays it too. Lines nest within one domain: a grove @ cannot go inside it, nor a patch @ that holds one. Its M mutes what comes out of it, as a channel of a mixer: a click on it, or (mute :bN) and (unmute :bN), (mute "@name") for every box using that line; inside, it goes on sounding, and muted is kept in the work. Its S puts it in solo, for listening (not kept): the other lab~ @ go silent; (solo :bN), (unsolo), and the S on its tab.

**Inlets** 

0. one per inlet~ box inside (a signal), then one per inlet box (messages, and the notes the keys play)

**Outlets** 

0. one per outlet~ box inside: the signal that comes out of it, silent while its M is on

**Messages and gestures**

- `a click on its @name · ⌘/Ctrl+↓ (selected) · (enter-line :bN)`: goes inside it, in its line's tab · Esc or ⌘/Ctrl+↑ comes back
- `(encapsulate "name" [:b2]) · ⌘/Ctrl+G`: puts the boxes of sound into a lab~ @name of their own, the wires that crossed now through its inlet~ and outlet~
- `M · (mute :bN) · (unmute :bN)`: mutes what comes out of it, as a channel of a mixer; kept in the work. (mute "@name") for every box that uses that line
- `S · (solo :bN) · (unsolo)`: listens to it alone: the other lab~ @ go silent, the rest sounds on; not kept

**Try:** Press ▶: a tone through a low-pass written in Faust.

```clojure
(box :b1 "osc~ 220" 40 30)
(box :b2 "faust~" 40 80)
(code :b2 "import(\"stdfaust.lib\");\n// a soft low-pass\nprocess = fi.lowpass(2, 700);")
(box :b3 "gain~ 0.2" 40 200)
(box :b4 "dac~" 40 250)
(connect :b1 0 :b2 0)
(connect :b2 0 :b3 0)
(connect :b3 0 :b4 0)
(connect :b3 0 :b4 1)
```

**Into a lab of its own** — The filter is sound worked on apart, so it goes into a line of its own: (encapsulate "soft" [:b2]). Outside there is one box, lab~ @soft, a channel with its M and its S.

*Try:* Click its M: what comes out of it goes silent, and the box is at half light. Click @soft to go in: the inlet~, the faust~ and the outlet~.

```clojure
(encapsulate "soft" [:b2])
```

See also: `faust~`, `grove`, `patch`, `dac~`

### loadbang

Sends a bang when the engine starts (▶).

**Outlets** 

0. a bang when the engine starts (▶), and again each time its own bang (the circle in the box) is pressed

**Try:** Press ▶: the bang arrives at print, which writes it in the REPL. Press the circle in the loadbang to send it again.

```clojure
(box :b1 "loadbang" 40 30)
(box :b2 "print" 40 90)
(connect :b1 0 :b2 0)
```

See also: `bang`, `metro`

### metro

`metro ms`

Sends periodic bangs: 1 or bang starts it, 0 or :stop stops it.

**Inlets** 

0. bang, 1 or :start: starts · 0 or :stop: stops
1. the interval in ms

**Outlets** 

0. a bang every interval

**Try:** Start the engine, then 1 and 0: a pulse that counts from 0 to 7.

```clojure
(box :b1 "msg 1" 40 30)
(box :b2 "msg 0" 100 30)
(box :b3 "metro 250" 40 90)
(box :b4 "counter 1 8" 40 150)
(box :b5 "print" 40 210)
(connect :b1 0 :b3 0)
(connect :b2 0 :b3 0)
(connect :b3 0 :b4 0)
(connect :b4 0 :b5 0)
```

See also: `counter`, `ramp`, `loadbang`

### midiin

`midiin [channel] [range]`

MIDI from every input of the page (a keyboard, a controller, another program) as Kairotic events, while ▶ runs: a note is {:type :note :id :ch :note :freq :amp :gate}, a pitch bend moves the notes of its channel ({:type :glide :id :freq}), and controllers, pressure, program changes and the clock come as {:type :cc :ch :cc :value 0…1}, {:type :pressure …}, {:type :clock}…. Pitch travels as :freq in Hz: a bend, or an MPE controller (a channel per note; its bend range, RPN 0, is read), is only a different :freq. Out: the Hz of the notes sounding (with [:gain amp] just before a note starts) and their voice ids, as a keyboard or a player sends them, for synth~ or a polyphonic faust~; and every event. channel (0, all) keeps one; range (2) is the bend range of a controller that does not say its own. :clear (or :stop) lets every held note go. Chrome, Edge and Firefox ask once to use MIDI; Safari has no MIDI.

**Inlets** 

0. :clear (or :stop): every held note goes

**Outlets** 

0. the Hz of the notes sounding, most recent first ([:gain amp] before a note starts)
1. their voice ids (note + 128 per channel above the first)
2. every event, as a map

**Try:** Press ▶ and play a MIDI keyboard: synth~ plays it and print shows every event. Bend a note: it glides.

```clojure
(box :b1 "midiin" 40 30)
(box :b2 "synth~" 40 90)
(box :b3 "dac~" 40 140)
(box :b4 "print" 160 90)
(connect :b1 0 :b2 0)
(connect :b1 1 :b2 1)
(connect :b2 0 :b3 0)
(connect :b2 0 :b3 1)
(connect :b1 2 :b4 0)
```

See also: `midiout`, `keyboard`, `synth~`, `oscin`

### midiout

`midiout [mpe] [channel] [port] [range]`

Notes and events to a MIDI port, while ▶ runs. On the left, what sounds as a player, a keyboard or a reader send it — the Hz of the notes (after their voice ids on the right, and [:gain amp] for the next ones) —, or an event from midiin, oscin or a room ({:type :note :freq :amp :gate}, :glide, :cc…). With mpe, each note gets a channel of its own (2…16) and its exact frequency as a key plus a pitch bend of that channel (range 48 semitones): microtones, just intervals and glides reach the synthesizer without rounding; at ▶ it announces the zone and the range (the MPE configuration message). Without it, one channel (channel, 1) and the nearest key. port (1) is which output of the page. :clear (or :stop) ends every note.

**Inlets** 

0. the Hz of the notes sounding (a list), [:gain amp], an event map, or :clear (or :stop)
1. the voice ids of the Hz that follow

**Try:** Press ▶ and play the keyboard: the notes go to the first MIDI output of the page. With an MPE synthesizer, a canvas hz read by a reader~ glides there without steps.

```clojure
(box :b1 "keyboard" 40 30)
(box :b2 "midiout mpe" 40 120)
(connect :b1 0 :b2 0)
(connect :b1 1 :b2 1)
```

See also: `midiin`, `synth~`, `player`, `oscout`

### monitor · `@kairotic/analysis`

`monitor [seconds] [name …]`

Draws the messages that arrive over the last seconds (6 by default), one lane per inlet: a lane for each word written after the seconds, which names it (monitor 6 rms centroid chroma has 3 inlets), or one lane without words. A number is drawn as a line in the range it has had in the window, a list of numbers as a strip with one row per element (chroma, mfcc), anything else (a bang, a word) as a mark. Time is that of the messages: the right edge is the last one. Sends nothing.

**Inlets** 

0. anything, drawn in the first lane; with names (monitor 6 rms centroid chroma) one inlet per name, left to right

**Try:** Press ▶ and allow the microphone: speak, then sing a long note — the centroid falls, the chroma strip settles on one row, each syllable leaves a mark.

```clojure
(box :b1 "adc~ 1" 40 30)
(box :b2 "features~ 20 rms centroid" 40 90)
(box :b3 "chroma~" 260 90)
(box :b4 "onset~" 460 90)
(box :b5 "monitor 6 rms centroid chroma onset" 40 180)
(connect :b1 0 :b2 0)
(connect :b1 0 :b3 0)
(connect :b1 0 :b4 0)
(connect :b2 0 :b5 0)
(connect :b2 1 :b5 1)
(connect :b3 0 :b5 2)
(connect :b4 0 :b5 3)
```

See also: `features~`, `chroma~`, `onset~`, `print`

### morph · `@kairotic/rhythm`

`morph [ratio 0]`

**From one rhythm to another, swap by swap.** Toussaint's swap distance does not only say how far two rhythms are: it gives the way — the swaps, an onset exchanged with the silence beside it, that turn one into the other with the fewest moves. A ratio between 0 and 1 is a point on that way: the rhythm after that share of its swaps, always a real rhythm, never a blurred average. Move the ratio with a knob, a ramp or a line, and one rhythm becomes the other (discussion #206: merging two branches as a musical operation).

**The way is data too**: a list of steps, `[:swap from to]`, `[:remove i]`, `[:add j]` — the same operations a distance counts are the ones a morph makes (discussion #321: one grammar read both ways). The onsets are paired in order; with different numbers of onsets, as the directed swap distance pairs them: the ones of the first rhythm left over go first, those of the target appear last. The swaps take turns, one pulse each, so the rhythm changes evenly along the way.

From one rhythm to another, swap by swap (Toussaint's swap distance as a way, discussion #206). Pulses on the left (A, hot) and on the middle inlet (B, the target, cold), both of n pulses; a ratio 0…1 on the right (hot): the rhythm after that share of the swaps that turn A into B with the fewest moves — always a real rhythm. Onsets paired in order (with different numbers, as the directed swap distance pairs them: the ones of A left over go first, those of B appear last); the swaps take turns, a pulse each, so the rhythm changes evenly. Out: the pulses at the ratio (left) and the way as data (right): {:steps [[:swap from to] [:remove i] [:add j] …] :swaps :at :of}. A bang sends it again. The ratio can be the args' (morph 0.5).

**Arguments**

- `ratio` (0): where on the way it starts (0 the first rhythm, 1 the target)

**Inlets** 

0. pulses: the rhythm the way starts from · a number: the ratio · a bang: send it again
1. pulses: the target (cold)
2. the ratio, 0…1

**Outlets** 

0. the pulses at the ratio
1. the way: {:steps [[:swap from to] [:remove i] [:add j] …] :swaps :at :of}

**Try:** Click the four quarter notes (the target, on the right), then the son clave: the knob turns the son into the quarter notes, swap by swap — the necklace shows every rhythm on the way, and its measures say how the evenness grows.

```clojure
(box :b1 "msg [1 0 0 1 0 0 1 0 0 0 1 0 1 0 0 0]" 40 20)
(box :b2 "msg [1 0 0 0 1 0 0 0 1 0 0 0 1 0 0 0]" 360 20)
(box :b3 "knob 0 1" 640 20)
(box :b4 "morph" 40 110)
(box :b5 "necklace" 40 160)
(box :b6 "print way" 280 160)
(connect :b2 0 :b4 1)
(connect :b1 0 :b4 0)
(connect :b3 0 :b4 2)
(connect :b4 0 :b5 0)
(connect :b4 1 :b6 0)
```

See also: `vary`, `swap`, `necklace`

### motion

`motion [smooth] [shake]`

A phone's (or a tablet's) motion while ▶ runs: its tilt as x (left 0 … right 1) and y (towards you 0 … away 1), both 0.5 lying flat — smoothed, and sent only when it moves —; and a shake, when it is shaken harder than shake (14 m/s²), once with a pause after it. Out: [x y], the strength of each shake, and the events ({:type :tilt :x :y :alpha :beta :gamma}, {:type :shake :value}) for oscout or a room. smooth (0.3) is how much of the last value stays at each reading. iOS asks for permission at ▶. Open the work on the phone (Share/Export, Release/Perform) to play with it.

**Outlets** 

0. [x y], 0…1 each, when the tilt moves
1. the strength of a shake (m/s²)
2. every event, as a map

**Try:** Open this on a phone, press ▶, and tilt it.

```clojure
(box :b1 "motion" 40 30)
(box :b2 "print" 40 80)
(connect :b1 0 :b2 0)
```

See also: `gamepad`, `oscout`

### msg

`msg :stop · msg 0 8 4 · msg inc`

Message: when pressed it sends its content, read as in Clojure: numbers, keywords with their colon (:stop, :rec 4), names (any other word: inc, e4, 6/5, https://…), true false nil, text between quotes ("two words") as a string and EDN forms ([0 4 7], {:freq 440}); several make a list. A word without its colon is a name, not a keyword: msg stop does not stop a metro, msg :stop does.

**Inlets** 

0. anything (or a click): sends its content

**Outlets** 

0. its content, read as in Clojure: a number, a keyword with its colon (:stop), a name (inc, e4, https://…), true false nil, a string between quotes ("two words"), an EDN form ([0 4 7], {:freq 440}), or a list of them; empty, a bang

**Messages and gestures**

- `msg :stop`: a keyword: what boxes understand as an order (:stop, :rec 4, :clear)
- `msg inc`: a name: a function where a box takes one (map inc), or free text (e4, 6/5, a URL)
- `msg [0 4 7] {:freq 440}`: EDN forms, read whole

**Try:** Start the engine and click the two messages: two MIDI pitches become two frequencies.

```clojure
(box :b1 "msg 60" 40 30)
(box :b2 "msg 67" 110 30)
(box :b3 "mtof" 40 90)
(box :b4 "osc~ 261.63" 40 140)
(box :b5 "gain~ 0.3" 40 190)
(box :b6 "dac~" 40 240)
(connect :b1 0 :b3 0)
(connect :b2 0 :b3 0)
(connect :b3 0 :b4 0)
(connect :b4 0 :b5 0)
(connect :b5 0 :b6 0)
(connect :b5 0 :b6 1)
```

See also: `number`, `bang`, `buttons`

Reference: [EDN](https://github.com/edn-format/edn) · [Keywords and symbols](https://clojure.org/reference/data_structures#Keywords)

### mt

`mt <operation> [arguments]`

Operations on musical trees: a tree on the left comes out transformed. transpose n (semitones, or an interval: M3, -P5, A4) · invert [pivot] · retrograde · augment f · rotate k · canon delay [interval], or with the words of a reader on a ring: canon d 2 k P5 speed 0.5 inversion (the comes d beats later, k away, at a speed — 0.5 twice as slow, −1 backwards —, upside down) · thin amount (keeps the notes on the strongest positions of each measure: a share, 0.5, or how many, 3) · seq / par (joins the left tree with the one on the right: after it, or with it; voice by voice, every measure whole) · events · pitches · duration · play [loop] [speed s] (a bang plays the last tree: Hz and voice ids for synth~, parameters, marks, and on a fifth outlet what the wires of its notes and rests send, at their written time; at a speed, 0.5 twice as slow, −1 the tree backwards — msg :speed −1 —: the reader of a tree on its own clock, as a reader on a ring follows its head).

**Inlets** 1: a tree: it comes out transformed (for play: a tree to play, then bang, :stop) · for transpose, invert, augment, rotate, canon, thin: the amount · for seq, par: the tree to join · once a tree has come on the left, it makes it again at once

**Outlets** 

0. the result (for play: the Hz of the notes sounding, a list)

**Messages and gestures**

- `mt transpose 7`: seven semitones up
- `mt invert c4`: mirrored around c4
- `mt retrograde`: backwards
- `mt augment 2`: twice as long
- `mt rotate 1`: the first element goes to the end
- `mt canon 2 7`: against itself, 2 beats later, a fifth up
- `mt canon d 2 k P5 speed 0.5`: the same with the words of a reader on a ring: d beats later, k away (semitones or an interval), the comes at a speed — 0.5 twice as slow (an augmentation canon), −1 backwards (a crab) —, and inversion upside down
- `mt thin 0.5`: keeps half the notes of each measure, the ones on its strongest positions (metric weight)
- `mt seq · mt par`: the left tree followed by (or with) the right one, voice by voice, every measure whole; a tree on either inlet makes it again, and voices whose bars do not last alike show ⚠ and why on the box
- `mt events · mt pitches · mt duration`: the tree as data
- `mt play [loop]`: plays it: Hz (0) and voice ids (1) for synth~, parameters (2), dynamics and texts (3), and what the wires of its notes and rests send (4), at their written time — the same patch of electronics a follow box drives live, in fixed time
- `mt play speed 0.5 · msg :speed -1`: at a speed: twice as slow, or the tree backwards — the reader of a tree on its own clock (a reader moved by positions reads the tree box instead: what sounds where it is)

**Try:** Change the box text to mt retrograde, mt invert c4 or mt augment 2: the score follows. Move the number on the right inlet: the score follows at once.

```clojure
(box :b1 "bang" 40 20)
(box :b2 "tree" 40 60)
(code :b2 "\"c4/1 d4/.5 e4 g4/1 e4 f4/.5 e4 d4/2\"")
(box :b4 "number 7" 220 170)
(box :b3 "mt transpose 7" 40 170)
(box :b5 "tree" 40 220)
(connect :b1 0 :b2 0)
(connect :b2 0 :b3 0)
(connect :b4 0 :b3 1)
(connect :b3 0 :b5 0)
```

**Two voices: a canon** — mt canon d i puts the tree against itself, d beats later and i semitones away: two voices that the score shows as two staves.

*Try:* Click the bang. Change it to mt canon 1 -12 (an octave below, one beat later) or mt canon 4 0.

```clojure
(text! :b3 "mt canon 2 7")
(delete :b4)
```

**Playing it** — mt play reads a tree in time: the Hz of the notes that sound (left) and their voice ids (second) go to a synth~, which gives each voice its own note.

*Try:* Press ▶, click the first bang (the tree goes to mt play) and then msg :bang: the canon sounds in a loop; :stop ends it.

```clojure
(box :b6 "msg :bang" 500 170)
(box :b7 "msg :stop" 585 170)
(box :b8 "mt play loop" 500 220)
(box :b9 "synth~" 500 270)
(box :b10 "gain~ 0.3" 500 320)
(box :b11 "dac~" 500 370)
(connect :b3 0 :b8 0)
(connect :b6 0 :b8 0)
(connect :b7 0 :b8 0)
(connect :b8 0 :b9 0)
(connect :b8 1 :b9 1)
(connect :b9 0 :b10 0)
(connect :b10 0 :b11 0)
(connect :b10 0 :b11 1)
```

See also: `tree`, `canvas hz`, `synth~`

### mtof

MIDI pitch → Hz (lists too).

**Inlets** 

0. a MIDI pitch (60 = middle C) or a list of them

**Outlets** 

0. the frequency in Hz (or the list)

**Try:** Drag the number: 69 is A4, 440 Hz; every 12 steps the frequency doubles.

```clojure
(box :b1 "number 69" 40 30)
(box :b2 "mtof" 40 90)
(box :b3 "print" 40 150)
(connect :b1 0 :b2 0)
(connect :b2 0 :b3 0)
```

See also: `ftom`, `osc~`

### necklace · `@kairotic/rhythm`

`necklace [n 16] [bars 1] [midi] [fourier]`

**A rhythm that repeats is a necklace**: k onsets among n pulses around a circle, time clockwise from the top. Seen so it is the same object as a pitch-class set on `pcclock`, and Toussaint measures it with the same geometry. It is **the rhythm box**: generators (`euclid`) make pulses; the necklace holds them, draws them, is their editor — pressing a pulse adds or takes away an onset —, measures them and writes them as music.

**Its measures** go out on the right: the **interval vector** — how often each distance between onsets occurs (the son clave: `[0 1 2 2 0 3 2 0]`) —, its **evenness** — the sum of the chords between all pairs of onsets (Block and Douthett: arcs would score the six 4/4 claves the same) — and `:even`, that sum against the Euclidean rhythm's; **deep** when each distance occurs a different number of times (the bembé, as the diatonic scale), **flat** when each occurs once; its **axes** of mirror symmetry, drawn across the circle; its longest **gap**; rhythmic **oddity** (no two onsets halve the cycle); `:euclid`, the rotation of E(k,n) it is; and its **Fourier coefficients** (after Amiot and Milne): |f1| near 0 is a balanced rhythm, |f_k| is largest when k onsets are maximally even, and the others are its periodicities — with the word `fourier` they are drawn as bars.

**As music**: a musical tree for a `tree` box (a bar of n pulses with an `:rtm` whose shares are the intervals between onsets), its `:rtm` map alone, and its pulses. Its right inlet gives the notes their pitches in turn, starting again when they run out — *talea* and *color*: a keyboard's chord, a melody string, a map `{:pitches …}`, the pattern of `comes`; with `bars` the color goes on from bar to bar.

A cyclic rhythm on the circle and its geometry (Toussaint): k onsets among n pulses around a circle, time clockwise from the top — the same object as a pitch-class set on pcclock. A rhythm arrives as pulses (ones and zeros, as euclid's right outlet sends them), as intervals between onsets ([3 3 2]), as box notation ("x..x..x."), as an :rtm map ({:shares [3 3 2]}, euclid's middle outlet), a tree with an :rtm, or {:onsets [0 3 6] :n 8}; it is drawn as a polygon, with its axes of mirror symmetry. Pressing a pulse (or a number, its index) adds or takes away an onset. :complement swaps onsets and silences, [:rotate 1] starts it a pulse later, [:n 12] makes the circle longer or shorter, :clear empties it, [:bars 4] and [:meter "3/4"] as euclid, a bang sends it again. Out, as euclid: a musical tree (left: a bar of n pulses with an :rtm whose shares are the intervals between onsets), the :rtm map alone (1), the pulses (2); and its measures (3): {:n :k :onsets :intervals :ivec — how often each distance occurs —, :evenness — the sum of the chords between all pairs (Block and Douthett) —, :even — that sum against the Euclidean rhythm's, 1 as even as it —, :deep — each distance a different number of times —, :flat — each once —, :axes — of mirror symmetry, in pulses —, :gap — the longest interval —, :oddity — no two onsets halving the cycle —, :euclid — the rotation of E(k,n) it is, or nil —, :fourier and :phases — its Fourier coefficients f1 … f⌊n/2⌋, magnitudes 0…1 and phases in degrees: |f1| near 0 balanced, |f_k| largest when maximally even —}; with the word fourier the magnitudes are drawn too, a bar each. Its middle inlet (cold) takes the pitches the notes take in turn, as euclid's. It also plays it, step by step, as a step sequencer: each bang on the right inlet (a metro, the room's pulse, an onset~…) moves the hand to the next pulse and, on an onset, sends a bang out of outlet 4 (for a player's step, a sample…); a number moves the hand to that pulse (and plays it); :reset makes the next bang play the first pulse. Editing the rhythm while it plays changes what the hand finds.

**Arguments**

- `n` (16): how many pulses before a rhythm arrives (a rhythm brings its own)
- `bars` (1): how many bars the tree repeats it, the pitches going on
- `midi` (a flag): numbers on the right inlet are MIDI notes (62), not Hz
- `fourier` (a flag): its Fourier magnitudes drawn too, a bar each

**Inlets** 

0. a rhythm: pulses ([1 0 0 1 0 0 1 0], euclid's right outlet), intervals ([3 3 2]), box notation ("x..x..x."), an :rtm map ({:shares [3 3 2]}), a tree with an :rtm, or {:onsets [0 3 6] :n 8} · a number: that pulse added or taken away · :complement · [:rotate 1] · [:n 12] · [:bars 2] · [:meter "3/4"] · :clear · a bang sends it again
1. the pitches (cold), as euclid's: a list of Hz (MIDI with midi), a melody string, a map with :pitches or :pitch, a pattern {:note [...]} · :clear
2. the clock (as a step sequencer): a bang moves the hand to the next pulse and plays it — a bang out of outlet 4 on an onset · a number: the hand to that pulse · :reset: the next bang plays the first pulse

**Outlets** 

0. the rhythm as a musical tree, for a tree box (as euclid's)
1. the :rtm map alone, to merge with pitches
2. the pulses, ones and zeros
3. its measures: {:n :k :onsets :intervals :ivec :evenness :even :deep :flat :axes :gap :oddity :euclid :fourier :phases}
4. played step by step: a bang on each onset the hand reaches (for a player's left inlet: one event a step; a sample…)

**Messages and gestures**

- `"x..x..x...x.x..."`: the son clave, in box notation
- `[3 3 2]`: the tresillo, as intervals
- `:complement`: onsets and silences swapped
- `[:rotate 1]`: it starts a pulse later
- `[:n 12]`: a circle of twelve pulses (onsets past it are lost)

**Try:** Click the son, the rumba and the bossa nova (three of Toussaint's six 4/4 claves): each necklace, its axes, and its measures in the REPL — the son's interval vector [0 1 2 2 0 3 2 0], the rumba less even than the bossa nova, the bossa nova E(5,16) from pulse 6. Press pulses to make one of your own: the tree box follows.

```clojure
(box :b1 "msg \"x..x..x...x.x...\"" 40 20)
(box :b2 "msg \"x..x...x..x.x...\"" 220 20)
(box :b3 "msg \"x..x..x...x..x..\"" 400 20)
(box :b4 "necklace" 40 70)
(box :b5 "print" 40 340)
(box :b6 "tree" 280 70)
(connect :b1 0 :b4 0)
(connect :b2 0 :b4 0)
(connect :b3 0 :b4 0)
(connect :b4 3 :b5 0)
(connect :b4 0 :b6 0)
```

**Played step by step** — A necklace is also a step sequencer, the clock of Toussaint's article: each bang on its right inlet moves the hand to the next pulse, and on an onset a bang goes out of outlet 4. Into a player's left inlet, it plays one event of its pattern a step — the rhythm the necklace's, the pitches the pattern's. Press pulses while it plays: the hand finds what you changed at once.

*Try:* Click the son clave above, press ▶ (the loadbang starts the metro): the hand turns, and every onset it reaches plays the next note of the pbind. Press pulses on the necklace while it plays. The lower click is the counter's 0, where each turn of the hand begins.

```clojure
(box :b21 "loadbang" 400 290)
(box :b15 "metro 150" 520 290)
(box :b22 "counter 0 15" 400 440)
(box :b23 "click~ 500 0 0.06 downbeat" 400 490)
(box :b16 "player 120" 520 340)
(box :b17 "pbind 7 loop" 640 290)
(code :b17 "{:degree #pat/shuffle [0 2 4 7 9]}")
(box :b18 "synth~" 520 390)
(box :b19 "dac~" 520 440)
(box :b20 "click~ 1200 4" 400 390)
(connect :b15 0 :b4 2)
(connect :b4 4 :b16 0)
(connect :b17 0 :b16 1)
(connect :b16 0 :b18 0)
(connect :b16 1 :b18 1)
(connect :b18 0 :b19 0)
(connect :b18 0 :b19 1)
(connect :b21 0 :b15 0)
(connect :b15 0 :b22 0)
(connect :b22 0 :b23 0)
(connect :b23 0 :b19 0)
(connect :b23 0 :b19 1)
(connect :b15 0 :b20 0)
(connect :b20 0 :b19 0)
(connect :b20 0 :b19 1)
```

**Pitches: talea and color** — The right inlet gives the notes their pitches, in turn, starting again when they run out: four pitches over the five onsets of the son take four bars to meet the rhythm again, as the color and the talea of an isorhythmic motet. It is cold: what arrives there sounds the next time the box sends. A keyboard sends the keys held, in Hz; a melody string or a map {:pitches …} is kept as it is.

*Try:* Click {:pitches "c4 e4 g4 b4"}, then the son clave above, then [:bars 4]: C E G B over the onsets, the color going on from bar to bar. Press ▶ and click the bang of mt play to hear it.

```clojure
(box :b9 "msg {:pitches \"c4 e4 g4 b4\"}" 720 20)
(box :b10 "msg [:bars 4]" 580 20)
(box :b11 "mt play loop" 280 260)
(box :b12 "msg :bang" 400 262)
(box :b13 "synth~" 280 310)
(box :b14 "dac~" 280 360)
(connect :b9 0 :b4 1)
(connect :b10 0 :b4 0)
(connect :b6 0 :b11 0)
(connect :b12 0 :b11 0)
(connect :b11 0 :b13 0)
(connect :b11 1 :b13 1)
(connect :b13 0 :b14 0)
(connect :b13 0 :b14 1)
```

See also: `euclid`, `pcclock`, `fourier`, `tree`

### number

`number [initial]`

A draggable number; sends it when it changes or on receiving a bang. Let go (or typed), its value stays in its text, as a knob's does: it travels with the work, and going back in the history brings back the number it had.

**Inlets** 

0. a number sets it and sends it on; a bang sends it again

**Outlets** 

0. the number

**Messages and gestures**

- `drag`: up and down changes it (and sends it); let go, the number stays in its text, as a knob's does
- `double-click`: type a number (Enter sends it, Esc closes); so too knobs and the sliders of faust~

**Try:** Start the engine and drag the number: the oscillator follows. Let it go: its text keeps the new number (back in the history, it goes back).

```clojure
(box :b1 "number 440" 40 30)
(box :b2 "osc~ 440" 40 90)
(box :b3 "gain~ 0.3" 40 140)
(box :b4 "dac~" 40 190)
(connect :b1 0 :b2 0)
(connect :b2 0 :b3 0)
(connect :b3 0 :b4 0)
(connect :b3 0 :b4 1)
```

See also: `msg`, `knob`

### onset~ · `@kairotic/analysis`

`onset~ [threshold] [ms]`

The beginnings of sounds in the signal on its left — a note, a stroke, a syllable —: a bang on the left for each, and how strong it was (the growth of its spectrum, 0…1) on the second outlet; on the third, that growth for every frame (the onset strength envelope, for beat tracking: issue #106). threshold (3) is how far above the usual change of the last frames an onset must rise, while the energy does not fall (a sound cut at once is not an onset); ms (80) the least time between two. Every 512 samples (about 11 ms), on frames of 2048. An onset is reported with the frame it is first seen in: measured on sines, plucked tones and noise bursts that start at a known sample, 6 ms after it as a median (0.7 to 10.7 ms: one hop), and 11 ms for a new note over a held one. [:threshold x] and [:ms y] change them while it listens, and a [:segment …] from form~ makes it forget the usual change of the section before (so a quiet section after a loud one is not deaf). Into a counter, a metro that follows, a sample's rec, or the right inlet of transcribe (its strength, as the weight of the note).

**Inlets** 

0. the signal; [:threshold x] and [:ms y] change them while it listens; a [:segment …] from form~ forgets the usual change of the section before

**Outlets** 

0. a bang for each onset
1. its strength (the growth of the spectrum, 0…1)
2. the growth of every frame (the onset strength envelope)

**Try:** Press ▶ and clap: the counter counts the claps. Raise the threshold if it counts too much.

```clojure
(box :b1 "adc~ 1" 40 30)
(box :b2 "onset~" 40 90)
(box :b3 "counter 1" 40 150)
(box :b4 "number" 40 200)
(connect :b1 0 :b2 0)
(connect :b2 0 :b3 0)
(connect :b3 0 :b4 0)
```

See also: `pitch~`, `sample`, `counter`, `form~`

### oscin

`oscin [pattern]`

OSC in, through a relay's OSC bridge (npx @kairotic/relay --osc, on this machine), while ▶ runs: what SuperCollider, Max, Pd or TouchOSC send to the relay's port (57121) arrives here. The addresses oscout writes are events again (/kairotic/note id freq amp gate is {:type :note …}, /kairotic/glide, /kairotic/cc, /kairotic/tilt…); any other one is {:type :osc :address "/x" :args […] :from "host:port"}. pattern takes only the addresses that match it (OSC patterns: ? * [a-z] [!a] {note,glide}): oscin /synth/*/cutoff. Out: the event, and its values alone (the args of an OSC message; the Hz of a note) for a number box. [:relay "ws://…"] changes the bridge for the whole page.

**Inlets** 

0. [:relay "ws://…/osc"]

**Outlets** 

0. every message that matches, as an event
1. its values: the args of an OSC message, or the Hz of a note

**Try:** Run npx @kairotic/relay --osc, press ▶, and from SuperCollider: NetAddr("127.0.0.1", 57121).sendMsg("/kairotic/note", 1, 440, 0.5, 1).

```clojure
(box :b1 "oscin /kairotic/*" 40 30)
(box :b2 "print" 40 80)
(connect :b1 0 :b2 0)
```

See also: `oscout`, `midiin`

### oscout

`oscout [target]`

OSC out, through a relay's OSC bridge (npx @kairotic/relay --osc, on this machine): an event (from midiin, motion, gamepad, a room…) goes as /kairotic/note id freq amp gate, /kairotic/glide id freq, /kairotic/cc ch cc value, /kairotic/tilt x y, /kairotic/pad/<name> value [gate]…; a list that starts with an address goes as it is (/synth/freq 440, a message box). target is the name the relay was given for a destination (--osc-out sc=127.0.0.1:57120: sc), its first one if none. [:relay "ws://…"] changes the bridge for the whole page (ws://localhost:8765/osc). It sends with or without ▶.

**Inlets** 

0. an event map, a list (address args…), or [:relay "ws://…/osc"]

**Try:** Run npx @kairotic/relay --osc on this machine and click the message: SuperCollider (sclang, port 57120) receives /kairotic/hello 1 2.5.

```clojure
(box :b1 "msg /kairotic/hello 1 2.5" 40 30)
(box :b2 "oscout" 40 80)
(connect :b1 0 :b2 0)
```

See also: `oscin`, `midiout`

### osc~

`osc~ [hz]`

Sine oscillator. A number on the left changes its frequency; a signal on the left (from reader~, sig~…) is its frequency in Hz.

**Inlets** 

0. a number: the frequency in Hz · a signal: the frequency itself
1. —

**Outlets** 

0. a sine signal (quiet: 0.15)

**Try:** Start the engine and drag the number. Then put a phasor~ through a * into the left inlet: a signal instead of numbers.

```clojure
(box :b1 "number 440" 40 30)
(box :b2 "osc~ 440" 40 90)
(box :b3 "gain~ 0.3" 40 140)
(box :b4 "dac~" 40 190)
(connect :b1 0 :b2 0)
(connect :b2 0 :b3 0)
(connect :b3 0 :b4 0)
(connect :b3 0 :b4 1)
```

See also: `gain~`, `dac~`, `phasor~`, `mtof`

### outlet

An outlet of the sub-patch it is in (numbered left to right). Sends out of the sub-patch what arrives at it. A musical tree is checked as it passes (mt/errors): when it is not valid it goes out all the same, with ⚠ and why on the outlet and on the box outside; a reader~ wired from it plays it.

**Inlets** 

0. what leaves the sub-patch by this outlet

See also: `patch`, `inlet`, `outlet~`

### outlet~

An audio outlet of the sub-patch it is in (numbered left to right, together with the message outlets).

**Inlets** 

0. the signal that leaves the sub-patch by this outlet

See also: `patch`, `inlet~`

### pan~ · `@kairotic/spatial`

`pan~ [position]`

Stereo panning with equal power: signal on the left inlet, position on the right (−1 left … 1 right). Two outlets: left and right.

**Inlets** 

0. the signal
1. the position: −1 left … 1 right

**Outlets** 

0. left
1. right

See also: `space~`, `dac~`

### patch

`patch [label] · patch @line`

An embedded sub-patch: ⌘/Ctrl+↓ goes inside it (Esc comes back). Its inlet / outlet boxes (numbered left to right) are its ports, as in every box with @ (patch @, grove @, lab~ @): added, taken away and moved as boxes, the signal ports (inlet~, outlet~) first; a new patch @ has none, a grove @ an inlet and an outlet, a lab~ @ an inlet~, an inlet and an outlet~. patch @name uses the line called name instead (its newest point, or the point it is pinned to), and makes it, empty, if the work has none; an embedded patch rewritten as patch @name takes its patch into that new line: double-click opens its tab.

**Messages and gestures**

- `⌘/Ctrl+↓ (selected) · (enter-line :bN)`: goes inside it; a patch @name: a click on its @name too, which opens its line in its tab · Esc or ⌘/Ctrl+↑ comes back
- `double-click`: its text, to change its class (as on any box)
- `patch @name`: uses the line called name (spaces as -): its newest point, so it changes as the line advances; adc~ and dac~ live only in main: in a line they are written as inlet~ / outlet~ (one per channel), and a work added as a line has them turned so, its box in main wired to main's dac~; opened as a work, a line's outlet~ become a dac~ again
- `(pin-ref :bN)`: pins a patch @name to the point of its line it reads now · (follow-ref :bN) follows the line again
- `(abstract :bN "name")`: turns it into a class (an abstraction)

See also: `inlet`, `outlet`

### paths · `@kairotic/analysis`

`paths [auto] [sure]`

An open form (discussion #212, Study 70): a work of fragments and rules of succession — [:open {:start :any :end {:repeat 3}} [:frag {:id :A :next :any :not #{:B} :near 6 :then {:tempo 1.5 :dyn "pp"}} …notes…] …] from a tree box —, the performer choosing the path. Choose a fragment yourself ([:choose :A], or :next for one at random among those that can come: it sounds, through an mt play on its second outlet), or :start: with auto (paths auto) the box plays the form itself; without it, it follows you as you play: every fragment that can come next is a hypothesis, its opening aligned with what is heard (pitch~ on the second inlet and onset~ on the third, or MIDI notes — numbers, or midiin — on the fourth; wrong, missed and added notes allowed), and the one it is sure of is taken — the follower decides the form. A fragment's :then is how the next is played (tempo, dynamics, touch); the performance ends when a fragment comes a third time (:end {:repeat 3}), after n fragments ({:after n}) or at a :final one. At :stop the performance is read again whole, and kept: each a branch.

**Inlets** 

0. the work ([:open {…} [:frag {:id :A …} …] …], from a tree box); [:choose :A] or :A, :next, :back, :reset; :start, :stop
1. Hz from pitch~ (0: silence), while following
2. onsets (from onset~): a new note even on the same pitch
3. MIDI notes: numbers, or notes from midiin

**Outlets** 

0. the fragment chosen (its id)
1. it as a tree to play, with the indications the one before left (and a :bang when the box plays it): into mt play
2. the fragments that can come next
3. at :stop, [:performance {:path :live :notes}]: the performance read again whole, kept

**Messages and gestures**

- `[:choose :A] · :A`: that fragment next, if it can come
- `:next`: one at random among those that can come
- `:start, in paths auto`: the box plays the form itself: a fragment at random, the next when it ends, until the end
- `:start, in paths`: follows a performer: the fragment played recognised from its first notes, the path moving on by itself
- `:stop`: ends: a performance followed is read again whole (what was decided from the first notes is corrected) and kept as a branch
- `:back · :reset`: the last fragment undone · from the beginning
- `[:open {:start :any :end {:repeat 3}} …]`: the work: :start (:any or a set), :end; each [:frag {:id :next (:any or a set) :not (a set) :near n (a rhythm at most n swaps from its own) :then {:tempo :dyn :touch} :final}] and its notes

**Try:** Press ▶ and click :next: a fragment sounds, the label shows the path, the print what can come next — after C only A or D, B never twice in a row; the work ends when a fragment comes a second time. :start lets the box play the form itself, as its text says auto. To follow a performer, take auto away, put an adc~ into pitch~ (and onset~) on its second (and third) inlet, or a midiin on its fourth, and press :start: play any fragment, then another that can come after it — the label shows what it guesses until it is sure, and the path moves on by itself; :stop reads the performance again and keeps it.

```clojure
(box :b1 "tree" 40 30)
(tree! :b1 [:open {:name "four cells" :start :any :end {:repeat 2} :tempo 84} [:frag {:id :A :then {:tempo 1.5 :dyn "pp"}} "c4/0.5 e4 g4 c5"] [:frag {:id :B :not #{:B} :then {:dyn "f"}} "b3/0.75 d4/0.25 f4/0.5 g4"] [:frag {:id :C :next #{:A :D} :then {:tempo 0.75 :dyn "p"}} "a4/1 e4"] [:frag {:id :D :then {:tempo 1.25}} "f4/0.25 a4 c5 a4 f4/1"]])
(box :b2 "msg :next" 40 150)
(box :b3 "msg :start" 120 150)
(box :b4 "msg :stop" 215 150)
(box :b5 "msg :reset" 305 150)
(box :b6 "paths auto" 40 210)
(box :b7 "mt play" 40 280)
(box :b8 "synth~" 40 340)
(box :b9 "dac~" 40 400)
(box :b10 "print" 260 280)
(connect :b1 0 :b6 0)
(connect :b2 0 :b6 0)
(connect :b3 0 :b6 0)
(connect :b4 0 :b6 0)
(connect :b5 0 :b6 0)
(connect :b6 1 :b7 0)
(connect :b7 0 :b8 0)
(connect :b7 1 :b8 1)
(connect :b8 0 :b9 0)
(connect :b8 0 :b9 1)
(connect :b6 2 :b10 0)
```

See also: `follow`, `tree`, `mt`, `pitch~`, `midiin`

### pattern · `@kairotic/patterns`

`pattern [seed] [repeat] [loop]`

A pattern as code: a Clojure expression that returns a sequence of event maps (phrases inside are flattened) or one map, read as a pbind. Its randomness is seeded by the box (pattern 7: the same for everyone), and pbind, pseq, pwhite, pchoose, pshuffle, pseries and pwalk give lazy sequences, as in Overtone. pattern 7 4 plays four passes and pattern 7 loop goes round for ever: a (pbind m) takes them, and events written by hand, or phrases with their passes counted, (pbind m 1), are made again each time, drawing at random anew. It sends its pattern whenever it changes, for a player. In a shared room it runs only after (trust-scripts true); a pbind needs no trust. (in :pitches ["c4" "e4"]) as a value of a pbind or an event is a hole, as #pat/in in a pbind box: an inlet that changes it while it plays.

**Inlets** 

0. bang: sends its pattern again · [:pitches [60 64]]: fills the hole :pitches

**Outlets** 

0. its pattern (a factory of streams), for a player

**Messages and gestures**

- `(pbind {:degree (pwhite 0 7) :dur 0.25} :inf)`: a pbind whose values are lazy sequences
- `(concat (pbind m1 1) (pbind m2 1))`: phrases one after another, one pass each; with loop, all of them round again
- `pattern 7 · pattern 7 4 · pattern 7 loop`: the seed · four passes · for ever: also of events written by hand, made again each pass
- `(for [d (range 8)] {:degree d :dur (if (even? d) 0.5 0.25)})`: any Clojure that gives event maps
- `(pbind {:note (in :pitches [60 64])} :inf)`: a hole, as #pat/in in a pbind: an inlet of its own, whose value is heard from the next note
- `rand · rand-int · rand-nth · shuffle`: seeded by the box: the same for everyone

**Try:** Press ▶ and start. Edit the code ({ } in its header) and apply: the player follows the new pattern from the beat it is on.

```clojure
(box :b1 "pattern 3" 40 30)
(code :b1 "(pbind {:degree (pwhite 0 7)\n        :dur    (pchoose [0.25 0.25 0.5])\n        :octave [5 5 6]}\n       :inf)")
(box :b2 "msg :start" 40 130)
(box :b3 "msg :stop" 130 130)
(box :b4 "player 120" 40 180)
(box :b5 "synth~" 40 240)
(box :b6 "dac~" 40 290)
(connect :b2 0 :b4 0)
(connect :b3 0 :b4 0)
(connect :b1 0 :b4 1)
(connect :b4 0 :b5 0)
(connect :b4 1 :b5 1)
(connect :b5 0 :b6 0)
(connect :b5 0 :b6 1)
```

See also: `pbind`, `player`, `script`

### pbind · `@kairotic/patterns`

`pbind [seed] [repeat] [loop]`

A pattern as data: an EDN map whose values are sequences (vectors, each going round on its own, so different lengths shift against each other), constants and generators (#pat/choose [0.25 0.5], #pat/white [0 7], #pat/shuffle, #pat/walk, #pat/series, #pat/hold [4 [:c :g]] one value per 4 beats, #pat/chord [0 4 7]) and rhythms (#pat/euclid [3 8], #pat/pulses [1 0 0 1 0 0 1 0], #pat/necklace "x..x..x.", #pat/chance [5 16]: in :dur the lengths between onsets, the other keys going on note by note; in another key, :pulse by custom, the pulses one by one, :pulse 0 a silence). It sends its pattern whenever it changes, for a player: the seed (pbind 7) makes its randomness the same for everyone, each key with its own. pbind 7 4 repeats it four times, pbind 7 loop for ever. A map on its inlet replaces it, [:set :dur [1 0.5]] one key, [:unset :amp] removes one. :tree is a musical tree whose notes are the events (:midinote :sustain :dur :voice :amp, notes that start together at :dur 0), every other key going on over them note by note ({:tree … :dur #pat/euclid [3 8]} its pitches on a tresillo; {:tree {:of … :voices [0]}} some of its voices); a tree on its inlet (a tree box, cac partimento, comes) becomes its :tree. #pat/in [:pitches ["c4" "e4"]] is a hole: a value that a message changes while it plays, with an inlet of its own (or by name on the left, [:pitches [60 64]]); it is heard from the next note, nothing starts again and nothing is written. What fills it is read for its key: a tree gives pitches to :note and durations to :dur, a necklace or a euclid its rhythm to :dur; :clear puts back what is written.

**Inlets** 

0. bang: sends its pattern again · a map: replaces it (one event of the history) · [:set :dur [1 0.5]]: one key · [:unset :amp] · a musical tree (a tree box, cac partimento, comes): becomes its :tree · [:pitches [60 64]]: fills the hole :pitches

**Outlets** 

0. its pattern (a factory of streams), for a player

**Messages and gestures**

- `{:degree [0 2 4] :dur 0.5}`: a key with a vector is a sequence, going round on its own: with loop, five degrees over three durations meet again after fifteen notes
- `#pat/choose [0.25 0.5] · #pat/white [0 7] · #pat/walk [0 2 -7 7]`: endless random values (the same for everyone: the seed)
- `#pat/shuffle [0 2 4] · #pat/series [0 2 8]`: every pass in a new order · an arithmetic series
- `#pat/hold [4 [:c :g :d]]`: one value every 4 beats (following time, not events)
- `#pat/chord [0 4 7]`: a vector as one value: a chord
- `{:dur #pat/euclid [5 8] :degree [0 2 4]}`: a rhythm in :dur: the lengths between its onsets (an eighth a pulse for 8), the other keys note by note — talea and color (also #pat/pulses [1 0 0 1 …], #pat/necklace "x..x..x.", #pat/chance [5 16])
- `{:pulse #pat/euclid [3 8] :dur 0.5}`: a rhythm in another key: one event a pulse, :pulse 0 a silence (a step sequencer)
- `{:degree [0 2 :rest 4]} · [0 nil 4]`: a silence: :rest (:_ :- :r) or nil as the degree, note or freq
- `:amp #pat/white [0.2 0.6]`: the loudness of each note (0…1), for synth~ and a polyphonic faust~
- `{:tree [:voice "c4/1 e4 g4"] :dur #pat/euclid [3 8]}`: a musical tree's notes as the events (:midinote :sustain :dur :voice :amp; notes that start together at :dur 0), the other keys going on over them note by note: here its pitches on a tresillo
- `{:tree {:of … :voices [0]}}`: only some of the tree's voices, by their order in it
- `{:note #pat/in [:pitches ["c4" "e4"]]}`: a hole: an inlet of its own, whose value (a tree, a list, a number…) is heard from the next note; nothing starts again and nothing is written
- `{:dur #pat/in [:rhythm [1 0.5]]}`: a hole in :dur takes durations, a tree's, or the rhythm of a necklace or a euclid, which keeps its place in the bar
- `[:pitches [60 64]] · [:pitches]`: fills the hole by name, on the left · what is written again (or :clear on its inlet)
- `pbind 7 · pbind 7 4 · pbind 7 loop`: the seed · four passes · for ever

**Try:** Press ▶ and start: four notes in a new order every pass. Change :dur in the pbind (its { }) and apply: the player goes on with it from the same beat. Change the seed (pbind 8 loop): other orders, but the same for everyone in a room.

```clojure
(box :b1 "pbind 7 loop" 40 30)
(code :b1 "{:degree #pat/shuffle [0 2 4 7]\n :dur    [0.5 0.5 1]\n :amp    #pat/white [0.1 0.3]}")
(box :b2 "msg :start" 40 130)
(box :b3 "msg :stop" 130 130)
(box :b4 "player 110" 40 180)
(box :b5 "synth~" 40 240)
(box :b6 "dac~" 40 290)
(connect :b2 0 :b4 0)
(connect :b3 0 :b4 0)
(connect :b1 0 :b4 1)
(connect :b4 0 :b5 0)
(connect :b4 1 :b5 1)
(connect :b5 0 :b6 0)
(connect :b5 0 :b6 1)
```

**One value per bar** — #pat/hold follows time: the root changes every 4 beats whatever the rhythm, as Overtone's ^{:dur 4} does.

*Try:* Press start: the same figure, moving through four harmonies.

```clojure
(code :b1 "{:degree #pat/shuffle [0 2 4 7]\n :dur    [0.5 0.5 1]\n :root   #pat/hold [4 [:c :f :g :c]]}")
```

**Rhythms: talea and color** — A rhythm of @kairotic/rhythm in :dur gives the lengths between its onsets: every event is an onset, and the other keys go on note by note. Three degrees over the five onsets of the cinquillo (#pat/euclid [5 8]) meet it again after three bars — talea and color, as a necklace writes them. In another key, :pulse by custom, a rhythm gives one event a pulse, and :pulse 0 is a silence.

*Try:* Press start: the cinquillo, its pitches turning against it. Try #pat/necklace "x..x..x...x.x..." (the son clave) or #pat/chance [5 16] (another rhythm each pass).

```clojure
(code :b1 "{:dur    #pat/euclid [5 8]\n :degree [0 2 4]\n :octave #pat/hold [4 [5 4]]}")
```

**Random, but the same** — Every key has a seed of its own (the box's seed and its name): changing one key leaves the randomness of the others as it was.

*Try:* Start, stop and start again: the same walk. Change :scale to :lydian: the same rhythm and contour, other notes.

```clojure
(code :b1 "{:degree #pat/walk [0 1 -4 9]\n :dur    #pat/choose [0.25 0.25 0.5]\n :scale  :dorian}")
```

**Pitches from a tree, rhythm from a necklace** — #pat/in is a hole: a value with an inlet of its own, that changes while the pattern plays. What fills it is read for its key: the tree gives its pitches to :note, the necklace its rhythm to :dur. It is heard from the next note, and nothing is written in the pbind.

*Try:* Press start, then press pulses on the necklace: the rhythm changes under the same five pitches. Edit the tree: the pitches change over the same rhythm.

```clojure
(code :b1 "{:note #pat/in [:pitches [\"c4\" \"e4\" \"g4\"]]\n :dur  #pat/in [:rhythm [0.5]]}")
(box :b7 "tree" 300 30)
(tree! :b7 [:voice "c4/1 eb4 g4 bb4 a4"])
(box :b8 "necklace 8" 300 160)
(connect :b7 0 :b1 1)
(connect :b8 0 :b1 2)
```

See also: `pattern`, `player`, `tree`, `necklace`

### pcclock · `@kairotic/theory`

`pcclock [notes] [midi]`

A pitch-class set on the clock face: the twelve classes around a circle, C at the top. A list of pitches (Hz, as a keyboard or midiin sends them; MIDI or 0…11 with midi) is the set; a list of 12 values between 0 and 1 is a chroma (from chroma~), and its classes above 0.5 are the set; a number is a note, and the last n notes (4) are the set; :clear empties it. It draws the set as a polygon (the sets before it fading behind) and its axes of symmetry by inversion, and sends its prime form (left) and its interval vector (middle) when it changes. Pressing a pitch class sends it (right).

**Inlets** 

0. a list of pitches (Hz, as a keyboard or midiin sends them; MIDI or 0…11 with midi), a list of 12 weights (a chroma), or a number: a note, the last n notes (4) being the set; :clear

**Outlets** 

0. the prime form, when the set changes
1. the interval vector
2. the pitch class pressed

**Try:** Click the major triad, then the diminished seventh: (0 3 7) has no axis, (0 3 6 9) has four. (The messages are MIDI notes, hence midi; a keyboard sends Hz, as pitches go between boxes, so a pcclock written without midi takes it directly.) Press a pitch class on the clock: it comes out on the right.

```clojure
(box :b1 "msg 60 64 67" 40 30)
(box :b2 "msg 60 63 66 69" 140 30)
(box :b3 "pcclock midi" 40 80)
(box :b4 "print" 40 330)
(connect :b1 0 :b3 0)
(connect :b2 0 :b3 0)
(connect :b3 0 :b4 0)
```

See also: `fourier`, `tonnetz`, `chroma~`

### phase · `@kairotic/rhythm`

`phase [min 0]`

**Where a performer is in a cycle, from the onsets heard** (discussion #204). Before following a score, follow a timeline: a clave, a bell pattern, any rhythm that repeats. Musicians keep their place in a cycle this way, and it needs no pitch.

**A pulse clock gives the grid** — a `metro` at the pulse, or the room's `pulse` — and the onsets (`onset~`'s bangs, or taps) fall on its nearest pulse. At each pulse the last pulses heard are compared with every rotation of the reference, by Toussaint's swap distance: the nearest says which pulse of the reference this one is — the **phase**. The pulse that has just begun is not judged, since its onset may come a moment late: the last whole pulse is found and this one is the next. Ties and near ties go to the phase the walk expects, so a few missing or extra onsets do not throw it.

**Without a clock** — nothing on the right — it finds the pulse from the onsets themselves: the longest pulse that the intervals between them fill as whole numbers of it (the simplest grid that fits, after Sethares), each interval rounded on its own so that it follows a tempo that moves. It then says the phase at each onset, of the pulse that onset is on (the first one from five onsets), and the pulse it found in seconds on the right. **Between onsets it keeps time** (with ▶): a beat each pulse, the phase walking on, so that a `necklace` after it plays in the gaps too; the next onset takes over, early or late, and when a whole cycle passes without one it stops and waits.

Into a `necklace`'s clock inlet the phase moves its hand there and plays it: the electronics stay in the performer's cycle. Times a pulse's beats, it is a `player`'s position.

Where a performer is in a cycle, from the onsets heard (discussion #204): a timeline follower, onsets only. The right inlet is the pulse clock (a metro or the room's pulse, a bang a pulse), the left one the onsets (onset~'s bangs, or taps), each falling on its nearest pulse; the middle one the reference, as pulses (cold: a clave, a bell pattern, euclid's or a necklace's). At each pulse the last pulses heard are compared with every rotation of the reference (Toussaint's swap distance, two more for each onset one has and the other has not): the nearest says which pulse of the reference this is — the phase, sent on the left once enough is heard (min pulses, half the cycle by default, and two onsets). The pulse that just began is not judged (its onset may come a moment late, as onset~ hears it): the last whole pulse is found and this one is the next. Ties and near ties (less than a swap and a half) go to the phase the walk expects, so a few missing or extra onsets do not throw it. Into a necklace's clock inlet the phase moves its hand there and plays it. Without a clock (nothing has come on the right) it finds the pulse from the onsets themselves — the longest pulse that the intervals between them fill as whole numbers of it, each interval rounded on its own so that a tempo that moves is followed — and says the phase at each onset, of the pulse that onset is on (the first from five onsets, and only when one rotation is nearer than every other); between onsets it keeps time (with ▶): a beat each pulse, the phase walking on, until the next onset takes over (early or late, nothing said twice) or a whole cycle passes without one. Out on the right: {:phase :distance (0: exactly the reference) :margin (how much nearer than the next guess: 0 is ambiguous) :heard :window :n :pulse (in seconds)}, or for a kept beat {:phase :n :pulse :kept true}. :reset forgets what was heard (and the clock).

**Arguments**

- `min` (0): how many pulses must be heard before it says a phase (half the cycle by default)

**Inlets** 

0. onsets: a bang each (onset~, or taps) · :reset forgets what was heard
1. the reference, as pulses (cold): a clave, a bell pattern, euclid's or a necklace's
2. the pulse clock: a bang each pulse (a metro, the room's pulse) — without one, the pulse is found from the onsets

**Outlets** 

0. the phase: the pulse of the reference this one is (for a necklace's clock inlet)
1. {:phase :distance — 0: exactly the reference — :margin — how much nearer than the next guess; 0 ambiguous — :heard :window :n :pulse — in seconds}

**Try:** Click the son clave (the reference), press ▶ — the loadbang starts the metro, the pulse, a sixteenth at 120, and click~ lets you hear it, the beats accented —, and clap (with headphones, so the microphone hears you and not the click) the son into the microphone (or tap the bang), starting anywhere in it: after half a cycle the necklace's hand finds where you are and follows you, playing the onsets it expects; a lower click sounds where the follower believes the clave begins (its phase 0, through click~ downbeat): if it falls on your first clap of the clave, you and it agree. Stop for a moment and go on: it keeps walking. Then take the metro away (delete the line from `metro` to `phase`, ▶ again) and clap with no click: after five claps it has found your pulse, keeps it between your claps, and follows you if you speed up or slow down.

```clojure
(box :b1 "msg [1 0 0 1 0 0 1 0 0 0 1 0 1 0 0 0]" 40 20)
(box :b11 "loadbang" 360 0)
(box :b2 "metro 125" 360 40)
(box :b3 "adc~ 1" 520 20)
(box :b4 "onset~" 520 70)
(box :b5 "bang" 640 70)
(box :b6 "phase" 360 130)
(box :b7 "necklace" 40 180)
(box :b8 "print phase" 360 180)
(box :b9 "click~ 1200 4" 240 70)
(box :b12 "click~ 500 0 0.06 downbeat" 500 230)
(box :b10 "dac~" 360 280)
(connect :b1 0 :b6 1)
(connect :b1 0 :b7 0)
(connect :b11 0 :b2 0)
(connect :b2 0 :b6 2)
(connect :b3 0 :b4 0)
(connect :b4 0 :b6 0)
(connect :b5 0 :b6 0)
(connect :b6 0 :b7 2)
(connect :b6 1 :b8 0)
(connect :b6 0 :b12 0)
(connect :b2 0 :b9 0)
(connect :b9 0 :b10 0)
(connect :b9 0 :b10 1)
(connect :b12 0 :b10 0)
(connect :b12 0 :b10 1)
```

See also: `necklace`, `swap`, `onset~`, `follow`

### phasor~

`phasor~ [hz]`

A ramp signal from 0 to 1, repeated hz times per second (0.25 = once every 4 seconds). A number on the left changes hz.

**Inlets** 

0. a number: the frequency in Hz (0.25 = once every 4 seconds)

**Outlets** 

0. a ramp signal from 0 to 1

See also: `reader~`, `sig~`

### pitch~ · `@kairotic/analysis`

`pitch~ [lo hi] [threshold]`

The pitch of the signal on its left, by YIN, every 1024 samples (about 21 ms): its frequency in Hz on the left, when it finds one between lo and hi (60 and 1500 by default), and 0 once when it no longer does (silence, noise, a chord); how clearly it is periodic (0…1) on the right. It sends only what changed. threshold (0.15) is how strict it is: lower finds fewer pitches, surer ones. Into ftom (Hz → MIDI pitch), a synth~, or a faust~.

**Inlets** 

0. the signal

**Outlets** 

0. the frequency in Hz, only when it changes; 0 once when it no longer finds one
1. the clarity, 0…1

**Try:** Press ▶ and sing: the box shows the note and its cents, the number the MIDI pitch.

```clojure
(box :b1 "adc~ 1" 40 30)
(box :b2 "pitch~ 80 1000" 40 90)
(box :b3 "ftom" 40 150)
(box :b4 "number" 40 200)
(connect :b1 0 :b2 0)
(connect :b2 0 :b3 0)
(connect :b3 0 :b4 0)
```

See also: `onset~`, `ftom`, `canvas hz`

### player · `@kairotic/patterns`

`player [bpm] [quant] [jump] [limit] [edges] [spread]`

Plays a pattern (from a pbind or a pattern box, on its right inlet) in one of three ways, chosen by what arrives on the left: start / stop — its own clock, every event lasting its :dur in beats at its bpm (quant: start on a multiple of that many beats); [:sync t0 bpm] from a transport puts that clock on a shared grid (the room's beat, or a performer's): it joins on the next beat (or multiple of quant) from the beginning of the pattern and follows every change of tempo without a jump, and goes back to it after a jump; stopped by hand it waits for start, [:sync] lets it go; bang — one step, the next event now; a number — a position in beats (a ramp, a counter, a number you drag), where every event is a span from its onset to its end that sounds while the position is inside it: forwards it is entered at its onset, backwards at its end (:dir :back), and the spans passed over in one step sound within it; seek p, or a step more than jump (8) times the one before it or longer than limit (8) beats, goes there at once, sounding what contains p (with edges, only what starts at p); with spread, what a step passes keeps its rhythm, one step later. Out: the Hz of the notes sounding, their voice ids (for synth~ or a polyphonic faust~), the whole event (:beat :hz :ids added) and the beat; an event with :amp (0…1) sends [:gain amp] on the Hz outlet just before its notes, the loudness of the notes that start (synth~, a polyphonic faust~). A new pattern while it plays goes on from the same beat; the same pattern again changes nothing. Pitch: :freq, :note (MIDI, "c4", :c4), or :degree with :scale :root :octave; :dur, :legato or :sustain; :rest (or nil) is a silence.

**Inlets** 

0. :start · :stop: its own clock · [:sync t0 bpm]: a shared clock (a transport) · bang: one step, now · a number: a position in beats · :seek p · :reset · [:bpm 90]
1. a pattern (from a pbind or a pattern box): a new one goes on from the same beat

**Outlets** 

0. the Hz of the notes sounding (a list), after [:gain amp] when the event has :amp
1. their voice ids, sent first (for synth~ or a polyphonic faust~)
2. the whole event, with :beat, :hz and :ids (and :dir :back when entered from its end)
3. the beat

**Messages and gestures**

- `:start · :stop`: its own clock: every event lasts its :dur in beats at its bpm
- `player 120 4`: start on a multiple of 4 beats: players with the same tempo meet
- `[:bpm 90]`: another tempo, without a jump (as when the bpm in its text is changed or dragged while it plays)
- `[:sync t0 bpm] (from a transport)`: the room's beat, or a performer's: it joins on the next beat (or multiple of quant), from the beginning of the pattern, and follows every change of tempo without a jump; [:sync] lets it go
- `bang`: the next event now (and the ones of :dur 0 right after it)
- `a number`: a position in beats: every event is a span, from its onset to its end, that sounds while the position is inside it — entered at its onset going forwards, at its end going backwards (:dir :back); what a step passes over sounds within it
- `:seek 8 · [:seek 8]`: there at once, nothing in between: what still sounds there goes on, what starts to contain that position starts
- `player 120 0 8 8`: a step more than 8 (jump) times the one before it, or longer than 8 (limit) beats, is a seek: the wrap of a ramp
- `player 120 0 8 8 edges`: a seek sounds only what starts exactly there
- `player 120 0 8 8 spread`: what a step passes keeps its rhythm, one step later (with ▶)
- `:reset`: back to the beginning, silently

**Try:** Press ▶ and start: the six notes, three durations cycling. The third outlet is the whole event: print writes the beat of each.

```clojure
(box :b1 "pbind 1 loop" 40 30)
(code :b1 "{:note [:c4 :e4 :g4 :b4 :a4 :f4]\n :dur  [0.5 0.5 1]}")
(box :b2 "msg :start" 40 130)
(box :b3 "msg :stop" 130 130)
(box :b4 "player 100" 40 180)
(box :b5 "synth~" 40 240)
(box :b6 "dac~" 40 290)
(box :b7 "get % :beat" 260 240)
(box :b8 "print" 260 290)
(connect :b2 0 :b4 0)
(connect :b3 0 :b4 0)
(connect :b1 0 :b4 1)
(connect :b4 0 :b5 0)
(connect :b4 1 :b5 1)
(connect :b5 0 :b6 0)
(connect :b5 0 :b6 1)
(connect :b4 2 :b7 0)
(connect :b7 0 :b8 0)
```

**Step by step** — A bang plays the next event now: the pattern follows whatever moves it — a metro, an onset~ of what someone plays, a key.

*Try:* Stop the clock and click 1: one note every 300 ms, whatever its :dur. Connect an onset~ from an adc~ instead: one note each time you play.

```clojure
(box :b9 "metro 300" 215 130)
(box :b10 "msg 1" 180 100)
(box :b11 "msg 0" 230 100)
(connect :b10 0 :b9 0)
(connect :b11 0 :b9 0)
(connect :b9 0 :b4 0)
```

**At a position** — A number is a position in beats, as a reader reads a buffer: every event is a span that sounds while the position is inside it. Forwards it starts at its onset; backwards at its end. The wrap of a ramp (a step far larger than the ones before) is a seek: there at once.

*Try:* Stop the clock and click bang: six beats in three seconds, again and again. Change the ramp to ramp 6 0 3 loop: the phrase backwards, each note from its end. Drag a number box into it instead: you are the clock, either way.

```clojure
(box :b12 "ramp 0 6 3 loop" 330 130)
(box :b13 "msg :bang" 330 100)
(connect :b13 0 :b12 0)
(connect :b12 0 :b4 0)
```

See also: `pbind`, `pattern`, `metro`, `ramp`, `reader`, `synth~`

### presets

`presets [label or number …]`

Presets from the keyframes of the history (◆ snapshots, takes kept): a number or a label recalls one, a position on the right morphs between two, a bang makes a new one from what changes and what remains.

**Inlets** 

0. a keyframe to recall: its number (1 = the first) or its label · bang: a new preset · [:generate seed] · [:morph a b t] · keep
1. a position between keyframes: 1.5 morphs halfway from the first to the second

**Outlets** 

0. the values of the controls it set: {:b3 0.5 :b5 880}

**Messages and gestures**

- `2 · intro`: recalls that keyframe: every box takes its text of then, as one event of the history
- `1.5 (right)`: moves the controls (knobs, envelopes…) between two keyframes, as messages, as a drag does
- `:keep`: writes the last morph into the texts of the controls, as one event
- `bang · [:generate 42]`: a new preset: what is the same in every keyframe stays, what changes takes a value within its range
- `(keyframes) · (recall 2) · (morph 1 2 0.5) · (morph :keep) · (generate 42)`: the same from the REPL, with every keyframe of the work
- `(store-presets! :bN) · (presets! :bN […])`: keeps its keyframes in the box (only what changes): then it uses them, and they travel with the patch in its code, links and embeds

**Try:** Press ◆ Snapshot, turn the lower knob and press ◆ again: two keyframes. Start the engine: 1 and 2 recall them, the knob on the right morphs between them, and the bang makes a new preset in between.

```clojure
(box :b1 "msg 1" 40 30)
(box :b2 "msg 2" 100 30)
(box :b3 "bang" 160 30)
(box :b4 "knob 1 2 1" 230 20)
(box :b5 "presets" 40 120)
(box :b6 "knob 100 1000 220 log" 40 180)
(box :b7 "osc~ 220" 40 280)
(box :b8 "gain~ 0.2" 40 330)
(box :b9 "dac~" 40 380)
(connect :b1 0 :b5 0)
(connect :b2 0 :b5 0)
(connect :b3 0 :b5 0)
(connect :b4 0 :b5 1)
(connect :b6 0 :b7 0)
(connect :b7 0 :b8 0)
(connect :b8 0 :b9 0)
(connect :b8 0 :b9 1)
```

See also: `knob`, `patch`

### print

`print [label]`

Writes to the REPL whatever it receives, after its label: print out0 writes out0: 60 (without one, print: 60). A string is written as it is, anything else as EDN; to shape what it writes, a format or str before it (format "%.1f Hz").

**Inlets** 

0. anything: it is written in the REPL, after the label (print out0 → out0: 60)

**Try:** Click the msg: the REPL writes freq: 440.1234 and print: 440.1 Hz.

```clojure
(box :b1 "msg 440.1234" 40 30)
(box :b2 "print freq" 40 90)
(box :b3 "format \"%.1f Hz\"" 180 90)
(box :b4 "print" 180 150)
(connect :b1 0 :b2 0)
(connect :b1 0 :b3 0)
(connect :b3 0 :b4 0)
```

See also: `msg`, `format`, `str`

### prosody · `@kairotic/melopoeia`

`prosody [de|grc|ja]`

Where a sung text and its meter disagree. A tree with lyrics in (a text box's, a chorale's: notes with :syl and :accent): the same tree out (left), each clash's why and cost on its note — the analysis layer, so a score after it that shows its analysis marks each clashing note red, the stronger the more it costs, its why on hover —, and the clashes on the right, each {:rule :at :against :cost :cost-of :why}. A clash: a syllable more prominent than its neighbour falls on a weaker place in the bar (mt/prosody-claims' rule :stress-on-weaker); its cost, the prominence between them × the metric levels between their places × the weight of that kind of pair. The weights are the language's (the tree's :lang, or the box's word: de, grc, ja): :prominence of each class, :pairs of each kind of clash — German's counted from how much Bach avoids each. [:pair :C :F 0.5] weighs a kind of clash anew (0: none), [:prominence :S 2] a class; a weight in the box can be dragged, and the tree is judged again as it moves. :reset takes the language's weights again; :weights sends those it judges with (right).

**Inlets** 

0. a tree with lyrics (text, a chorale); [:pair :C :F 0.5]; [:prominence :S 2]; :reset; :weights; bang

**Outlets** 

0. the tree, each clash's why and cost on its note (the analysis layer)
1. the clashes ({:rule :at :against :cost :cost-of :why}), the weights, or [:error "…"]

**Messages and gestures**

- `a tree`: judged with its language's weights
- `[:pair :C :F 0.5]`: a kind of clash weighed anew (0: no clash); dragging it in the box does the same
- `[:prominence :S 2]`: a class weighed anew
- `:reset`: the language's weights again
- `:weights`: sends the weights it judges with (right)
- `bang`: judges the tree again

**Try:** Write a line in text de: the tree comes through with its clashes. A score after it, with its analysis shown, marks each clashing note red (point at one for its why); drag a weight in the prosody box and watch the clashes change.

```clojure
(box :b1 "msg \"Herzlich tut mich verlangen\"" 40 30)
(box :b2 "text de" 40 80)
(box :b3 "prosody" 40 130)
(box :b4 "score" 40 210)
(box :b5 "print" 300 130)
(connect :b1 0 :b2 0)
(connect :b2 0 :b3 0)
(connect :b3 0 :b4 0)
(connect :b3 1 :b5 0)
```

See also: `text`, `tree`, `cac`

### pulse

`pulse [division]`

The room's beat, while ▶ runs: the count of each pulse (0 at the start of the tempo) on the left, on the audio clock, divided (1, beats; 2, eighths; 0.25, bars of four); on the right, the bpm when the tempo starts or changes, and 0 when it stops. The tempo is one for the whole room — the same beat on every page, from the room's clock, whatever each computer's clock says —; start [bpm], stop and bpm n (which keeps the beat where it is) change it for everyone, as the Room tab does. Outside a room it is this page's tempo.

**Inlets** 

0. :start [bpm] · :stop · :bpm n: the tempo of the whole room

**Outlets** 

0. the count of each pulse, on its beat
1. the bpm (0 when it stops)

**Try:** Press ▶ and click start 100: a count every beat, a second later. In a shared room, every page with a pulse box counts the same beat.

```clojure
(box :b1 "msg :start 100" 40 30)
(box :b2 "msg :stop" 140 30)
(box :b3 "pulse" 40 80)
(box :b4 "print" 40 130)
(connect :b1 0 :b3 0)
(connect :b2 0 :b3 0)
(connect :b3 0 :b4 0)
```

See also: `share`, `shared`, `metro`, `player`

### quantize

`quantize [track]`

**Free time written in measures, when you ask.** What `transcribe` or a drawing left in a `canvas hz` — notes placed anywhere in time — becomes a measured tree: measures, tuplets, ties, grace notes, voices, ready for a `tree` box, `mt` and the rest.

**Only a bang sends.** The options can be tried first, one message at a time, and nothing goes out until you bang it. A tree box shows it as a ghost, and writes it into the work's history when it is kept (✓ keep in its header).

**Two ways in.** A `canvas hz` on the right inlet (its second outlet: the buffer), or a tree on the left — in free time, or measured (it is made free first, to be written again another way). Two `quantize` boxes can write the same take two ways.

Free time written in measures, when you ask: what transcribe or a drawing left in a canvas hz (connect the canvas hz's second outlet to its right inlet), or a tree in free time that comes on the left (a measured one is made free first), becomes a measured tree — measures, tuplets, ties, grace notes, voices —, for a tree box. Only a bang quantizes and sends it, so its options can be tried first: [:meter "6/8"], [:meter "7/8[2+2+3]"], [:meters ["3/4" "5/8"]], [:divs [1 2 3 4]] (the divisions a beat may take), [:merge []] (no beats joined into a tuplet), [:legato 0.25] (the largest gap that is not a rest, in beats), [:chord 0.04] (starts that close are one chord), [:voices 1], [:grace false], [:key "eb"], [:tempo 72], [:time :track] (find the beats of what was played freely, as track), or a map of them; [:meter nil] forgets one, :reset all of them. With the word track it finds the beats from the start. It is the quantization a canvas hz shown as a score uses (that is a preview); here it is a step of the patch, with its options in view, and two quantize boxes can write the same take two ways.

**Inlets** 

0. a bang: quantize and send · a tree (free or measured): the material, until the next one · [:meter "6/8"] and the other options, or a map of them · [:meter nil] forgets one · :reset forgets all · :clear forgets the tree
1. a canvas hz (from its second outlet): the material, read at the bang

**Outlets** 

0. the measured tree, for a tree box
1. what it found: {:bars :meter :tempo :notes :voices}

**Messages and gestures**

- `:bang`: quantize the material and send the tree
- `[:meter "3/4"]`: the meter ("6/8", "7/8[2+2+3]" for its groups); without one, the canvas hz's bar grid, or 4/4
- `[:meters ["3/4" "5/8"]]`: a meter for each bar, the last one going on
- `[:divs [1 2 3 4]]`: the divisions a beat may take (1 to 8 by default: 3, 5, 7 are tuplets)
- `[:merge []]`: no two beats joined into one tuplet ([3 5 6] by default)
- `[:legato 0.25]`: the largest gap before the next note that is not a rest, in beats (0: every gap is a rest)
- `[:chord 0.04]`: starts this close (beats) are one chord
- `[:voices 1]`: how many voices overlapping notes may take (2 by default)
- `[:grace false]`: no grace notes: a note too short for any point is dropped
- `[:key "Eb"]`: the key it is written in: its signature and its spelling
- `[:tempo 72]`: the tempo written in the tree
- `[:time :track]`: what was played freely (with rubato, at any tempo): its beats are found first (also: quantize track)
- `{:meter "6/8" :divs [1 2 3]}`: several options at once
- `:reset`: the options forgotten (the defaults again)

**Try:** The canvas hz holds a phrase played freely — the durations are not quite 1, ½ or ⅓. Click :bang: quantize writes it in measures of 4/4 and the tree box shows them. Click :meter "3/4" and :bang again: the same notes, in 3/4. Change a stroke in the canvas hz (drag it) and bang: the score follows only when you ask.

```clojure
(box :b1 "canvas hz" 40 60)
(resize :b1 420 200)
(melody :b1 "c4/1.06 e4/.47 d4/.55 g4/.94 e4/1.03 f4/.32 e4/.36 d4/.3 c4/2.1" 0)
(box :b2 "msg :bang" 520 30)
(box :b6 "msg :meter \"3/4\"" 600 30)
(box :b7 "msg :meter nil" 740 30)
(box :b3 "quantize" 520 90)
(box :b4 "tree" 520 160)
(box :b5 "print" 760 90)
(connect :b1 1 :b3 1)
(connect :b2 0 :b3 0)
(connect :b6 0 :b3 0)
(connect :b7 0 :b3 0)
(connect :b3 0 :b4 0)
(connect :b3 1 :b5 0)
(show-layers :b4 :analysis :lyrics)
```

**From your voice** — transcribe writes what pitch~ hears into the canvas hz, as strokes in free time; quantize writes them in measures. With :time :track (or quantize track) it first finds the beats of what you sang freely.

*Try:* Press ▶, click :rec, sing a phrase, click :stop: the canvas hz holds it. Click :time :track, then :bang: your phrase, in measures.

```clojure
(box :b8 "adc~ 1" 40 330)
(box :b9 "pitch~ 80 1000" 40 390)
(box :b10 "onset~" 200 390)
(box :b11 "msg :rec" 300 330)
(box :b12 "msg :stop" 380 330)
(box :b13 "transcribe 60" 40 450)
(box :b14 "msg :time :track" 880 30)
(connect :b8 0 :b9 0)
(connect :b8 0 :b10 0)
(connect :b9 0 :b13 0)
(connect :b10 0 :b13 1)
(connect :b11 0 :b13 0)
(connect :b12 0 :b13 0)
(connect :b13 0 :b1 0)
(connect :b14 0 :b3 0)
```

See also: `transcribe`, `canvas hz`, `tree`, `mt`

### ramp

`ramp a b s [loop]`

Linear motion: :start or a bang (or [a b s]) goes from a to b in s seconds; a number jumps there. A new text while it moves (its length dragged) goes on from where it is.

**Inlets** 

0. :start or a bang: goes from a to b in s seconds · [a b s]: that motion · a number: jumps there · :stop
1. 1 / 0: loop on or off

**Outlets** 

0. the moving value

**Try:** Press ▶: a glissando of two octaves in four seconds, again and again.

```clojure
(box :b1 "loadbang" 40 30)
(box :b2 "ramp 220 880 4 loop" 40 90)
(box :b3 "osc~ 220" 40 150)
(box :b4 "gain~ 0.3" 40 200)
(box :b5 "dac~" 40 250)
(connect :b1 0 :b2 0)
(connect :b2 0 :b3 0)
(connect :b3 0 :b4 0)
(connect :b4 0 :b5 0)
(connect :b4 0 :b5 1)
```

See also: `metro`, `reader`, `phasor~`

### reader

`reader [x|y|path [stroke]] [norm] [d s] [speed x] [jump s]`

Reads the buffer connected to its right inlet (canvas, ring) at the position that comes in on the left, in the buffer's own units — the X axis of a canvas (Y with `reader y`), the time of a canvas hz, the seconds of a ring — or, with `norm`, from 0 to 1, as reader~ does at audio rate. On a canvas: ids on the right and the values on the left (every crossing); with `reader path [stroke]` a position from 0 to 1 travels along a stroke in the order it was drawn and gives [x y]. On a ring: what it crosses, each value as it was written, either way (a move larger than its jump is a seek); or, without positions, it follows the ring's head d behind, then a speed (reader d 1 speed 0.5; msg :d, :speed, :jump, :stop).

**Inlets** 

0. a position in the units of the buffer (along X, or Y with reader y; 0…1 with reader norm, or with reader path) · on a ring: in seconds (0…1 with norm), or :d, :speed, :stop
1. the buffer of a canvas or ring (a ring's right outlet)

**Outlets** 

0. the values where the position crosses something (a list) · from a ring, each value as it was written
1. their ids (sent first), for voices

**Messages and gestures**

- `reader d 1 · msg :d 1`: on a ring: it follows the ring's head 1 s behind, on its own — a canon, a delay; it starts when the ring's time does
- `reader d 1 speed 0.5 · msg :speed 0.5`: first the distance, then the speed: at 0.5 it falls behind (an augmentation), at −1 it goes back over what was written
- `a number (a ramp, a counter)`: on a ring: moves it there; it sends what it crosses, either way, and a move larger than its jump (0.5 s; jump 1, msg :jump 1) is a seek
- `:stop`: it stops following

**Try:** Press ▶ and click the three messages: each comes back a second later, and from the second reader two seconds later, twice as slow. A ramp into a reader on the ring moves it by hand.

```clojure
(box :b1 "msg 60" 40 30)
(box :b2 "msg 64" 100 30)
(box :b3 "msg 67" 160 30)
(box :b4 "ring 8" 40 90)
(box :b5 "reader d 1" 40 150)
(box :b6 "reader d 2 speed 0.5" 180 150)
(box :b7 "print canon" 40 210)
(box :b8 "print slower" 180 210)
(connect :b1 0 :b4 0)
(connect :b2 0 :b4 0)
(connect :b3 0 :b4 0)
(connect :b4 1 :b5 1)
(connect :b4 1 :b6 1)
(connect :b5 0 :b7 0)
(connect :b6 0 :b8 0)
```

See also: `ring`, `writer`, `canvas`, `reader~`

### reader~

`reader~ [x|y|path [stroke]] [voices] [gate] [norm] [d s] [speed x] [jump s]`

Reads a buffer at audio rate, as reader does once per message: a position signal on the left, the buffer on the right. The position is in the buffer's own units — the X axis of a canvas (Y with `reader~ y`), the time of a canvas hz, the seconds of a sample or a ring~ — or, with `norm`, from 0 to 1 (a phasor~ straight in); along a stroke (`reader~ path`) it is always 0…1. On a canvas: one signal outlet per voice, or x and y with path; where nothing passes a voice keeps its last value; with `gate`, one more outlet per voice, 1 where it has something. A sample: it plays it. A ring~: it reads there, or, with nothing on its left, follows the ring's head d behind, then a speed (reader~ d 1 speed 0.5; msg :d, :speed, :jump, :gain).

**Inlets** 

0. the position signal, in the buffer's units (the X axis of a canvas, the time of a canvas hz, the seconds of a sample) or 0…1 with reader~ norm (a phasor~ straight in); along a stroke (path) always 0…1 · on a ring~: a position in seconds (0…1 with norm), or nothing (then it follows the ring's head); :d, :speed, :jump, :gain
1. the buffer of a canvas, the sound of a sample (then it plays it, 0 its start and 1 its end), or a ring~ (its right outlet)

**Outlets** 1: one signal per voice (the values it crosses) · from a ring~, the sound it reads · with gate: one more per voice, 1 where it sounds and 0 where not

**Messages and gestures**

- `reader~ d 1 · msg :d 1`: on a ring~, without a position: 1 s behind the ring's head — a canon, a delay; a new d glides (the pitch bends) or, larger than its jump (0.25 s), seeks with a crossfade
- `reader~ d 1 speed 0.5 · msg :speed -1`: first the distance, then the speed: at 0.5 an octave down and falling behind, at −1 backwards
- `a position signal on a ring~`: it reads there (seconds; norm: 0…1, a phasor~), at any speed, either way

**Try:** Press ▶: the drawing plays every four seconds, and is silent where nothing is drawn (the gate).

```clojure
(box :b1 "canvas hz" 40 60)
(box :b2 "phasor~ 0.25" 40 15)
(box :b3 "reader~ norm 1 gate" 40 290)
(box :b4 "osc~" 40 340)
(box :b5 "gain~" 40 390)
(box :b6 "dac~" 40 440)
(connect :b2 0 :b3 0)
(connect :b1 1 :b3 1)
(connect :b3 0 :b4 0)
(connect :b3 1 :b5 1)
(connect :b4 0 :b5 0)
(connect :b5 0 :b6 0)
(connect :b5 0 :b6 1)
(stroke :b1 [[0 220] [1 330] [1.5 293.66]])
(stroke :b1 [[2.5 440] [4 220]])
```

See also: `phasor~`, `adsr~`, `canvas hz`, `reader`, `sample`

### realize~ · `@kairotic/analysis`

`realize~ [settings] [midi]`

Plays a faust~ from descriptors, as a score of them: loudness (dB, or a level 0…1 as features~ rms), brightness (Hz, the spectral centroid), noisiness (0…1, the spectral flatness) and pitch (Hz as pitch~ sends it, 0 for none; MIDI with `midi`). Its left outlet goes to the faust~: the faust~'s pitch or freq slider takes the pitch, its gain slider the loudness, and its other sliders are set to the settings of that faust~ that sound nearest to the brightness and noisiness written. It learns them first by playing steady settings of the faust~ offline and listening (300 by default), when the first values arrive or on learn; learn again after changing the faust~'s code. With features~ of the faust~'s sound on its last three inlets (rms, centroid, flatness) it listens to what it plays and asks for more where it falls short. On the right, how far the nearest setting is from what is written (above 1: the faust~ cannot sound like that).

**Inlets** 

0. loudness: dB, or a level 0…1 (features~ rms)
1. brightness: Hz (features~ centroid)
2. noisiness: 0…1 (features~ flatness)
3. pitch: Hz (pitch~; 0 for none), MIDI with realize~ midi
4. loudness heard in what it plays (features~ of the faust~: rms)
5. brightness heard (centroid)
6. noisiness heard (flatness): with these three it corrects itself

**Outlets** 

0. [:slider value] for the faust~ it plays: connect it to the faust~'s left inlet
1. how far the nearest setting is from what is written (above 1: the faust~ cannot sound like that)

**Messages and gestures**

- `:learn`: plays steady settings of the faust~ offline and listens to them (300, or the number written): after changing its code

**Try:** Press ▶ and allow the microphone (headphones): sing, whisper, hum — the synth follows your loudness, brightness, noisiness and pitch with its own sound. Then let it listen: a features~ 20 on the faust~, its three outlets into the last three inlets of realize~ — it corrects what it asks where it falls short. Draw instead: four canvases read by reader~ and snapshot~ are a score for it.

```clojure
(box :b1 "adc~ 1" 40 30)
(box :b2 "features~ 20" 40 90)
(box :b3 "pitch~" 260 90)
(box :b4 "realize~" 40 160)
(box :b5 "faust~" 40 240)
(box :b6 "dac~" 40 430)
(box :b7 "msg :learn" 300 160)
(connect :b1 0 :b2 0)
(connect :b1 0 :b3 0)
(connect :b2 0 :b4 0)
(connect :b2 1 :b4 1)
(connect :b2 2 :b4 2)
(connect :b3 0 :b4 3)
(connect :b7 0 :b4 0)
(connect :b4 0 :b5 0)
(connect :b5 0 :b6 0)
(connect :b5 0 :b6 1)
(code :b5 "import(\"stdfaust.lib\");\npitch = hslider(\"pitch\", 60, 36, 84, 0.01) : si.smoo;\ngain = hslider(\"gain [unit:dB]\", -12, -80, 6, 0.1) : ba.db2linear : si.smoo;\nwave = hslider(\"wave\", 0.5, 0, 1, 0.001) : si.smoo;\nnoise = hslider(\"noise\", 0.1, 0, 1, 0.001) : si.smoo;\ncutoff = hslider(\"cutoff [scale:log]\", 1000, 60, 14000, 1) : si.smoo;\nresonance = hslider(\"resonance [scale:log]\", 1, 0.5, 8, 0.01) : si.smoo;\nf0 = ba.midikey2hz(pitch);\nosc = os.sawtooth(f0) * (1 - wave) + os.square(f0) * wave;\nprocess = osc * (1 - noise) + no.noise * noise : fi.svf.lp(min(cutoff, 0.45 * ma.SR), resonance) * gain;")
```

See also: `features~`, `pitch~`, `faust~`, `monitor`

### record

`record [lo hi] [log] [tolerance]`

Writes any stream of numbers into a canvas as strokes over time: an envelope (snapshot~ 50 rms), a descriptor (features~), a knob, a position. :rec starts a take from 0 (its first write clears the buffer); :rec t (msg :rec 4) records from t seconds on, keeping what is before t and replacing what is after (punch-in); :ovr t (msg :ovr 4) overwrites only what the take covers, from t to where it stops, keeping what comes after (punch-in/out); :stop ends it; a bang on the right ends a stroke, and the next number begins another. A value holds until the next one (snapshot~ sends only what changed), simplified within tolerance (1% of the range without it). Time in seconds from rec. With lo hi the Y axis of a canvas is set to them (log with log); without them it follows the values. It writes at most every 2 seconds, each write one event of the history; then reader~ reads it back as an automation.

**Inlets** 

0. numbers (a knob, snapshot~, features~…); :rec starts a take from 0, :stop ends it
1. a bang: the stroke being drawn ends, the next number begins another

**Outlets** 

0. edits for a canvas (its inlet): [:batch …], at most every 2 seconds

**Messages and gestures**

- `:rec`: starts from 0; its first write clears the buffer
- `:rec t (msg :rec 4)`: from t seconds: what is before t stays, what is after is replaced
- `:ovr t (msg :ovr 4)`: from t seconds, over only what the take covers: what comes after it stays
- `:stop`: writes what is left and stops

**Try:** Press ▶, click rec, move the knob for a few seconds, click stop: the canvas holds the gesture. A phasor~ into a reader~ with the canvas on its right plays it back as an automation.

```clojure
(box :b1 "knob 0 1 0.5" 40 30)
(box :b2 "msg :rec" 140 30)
(box :b3 "msg :stop" 215 30)
(box :b4 "record 0 1" 40 120)
(box :b5 "canvas" 40 170)
(connect :b1 0 :b4 0)
(connect :b2 0 :b4 0)
(connect :b3 0 :b4 0)
(connect :b4 0 :b5 0)
```

See also: `canvas`, `snapshot~`, `reader~`, `transcribe`

### render

`render [from] [to] [tex key] [tone key]`

Draws a stretch of a pattern (from a pbind or a pattern box) into a canvas hz: it sends a musical tree, shown live by the canvas hz (keep! writes it with its recipe; as a score it is quantized). Without a canvas on its right inlet it renders the beats from–to as they are; with one, each stroke of the canvas is a time map (x: beats of the result, y: beats of the pattern) — steeper is faster, going down plays backwards with each note entered from its end, flat holds the note it is in, a vertical step cuts, several strokes are several layers. Each note is drawn with the event's :amp as its weight and :pan as a vertical gradient; tex k and tone k draw key k as a texture or a colour. A bang renders again (after changing the canvas).

**Inlets** 

0. a pattern (from a pbind or a pattern box) · bang: renders again
1. a canvas: its strokes are time maps (x: result, y: pattern)

**Outlets** 

0. a musical tree, for a canvas hz (shown live; keep! writes it with its recipe)

**Messages and gestures**

- `render 0 8`: the beats 0 to 8 of the pattern, as they are
- `a canvas on the right`: each stroke is a time map: steeper is faster, down is backwards, flat holds, a vertical step cuts, several strokes are layers
- `render 0 16 tex art tone inst`: the values of :art drawn as textures, those of :inst as colours
- `:amp · :pan`: the weight of a note · a vertical gradient across it

**Try:** The pattern appears in the canvas hz, each note as thick as its :amp and shaded by its :pan. Change the pbind: the drawing follows. (keep! :b3) writes it into the canvas hz with its recipe.

```clojure
(box :b1 "pbind 3 loop" 40 30)
(code :b1 "{:degree [0 2 4 7 4 2 :rest 9]\n :dur    0.5\n :amp    #pat/white [0.1 1]\n :pan    [-1 1]}")
(box :b2 "render 0 8" 40 130)
(box :b3 "canvas hz" 40 180)
(connect :b1 0 :b2 0)
(connect :b2 0 :b3 0)
```

**A time map** — A canvas on the right inlet: each stroke says which beat of the pattern (y) is at each beat of the drawing (x). Down plays backwards, each note from its end; flat holds; two strokes make a canon.

*Try:* Click bang: forwards, backwards, held, and a slower second layer under it. Redraw the canvas and click bang again.

```clojure
(box :b4 "canvas" 300 130)
(axis :b4 :x 0 16)
(axis :b4 :y 0 8)
(stroke :b4 [[0 0] [8 8] [12 4] [16 4]])
(stroke :b4 [[2 0] [16 7]])
(connect :b4 1 :b2 1)
(box :b5 "msg :bang" 120 90)
(connect :b5 0 :b2 0)
```

See also: `player`, `pbind`, `canvas hz`, `canvas`, `reader`

### ring

`ring [seconds]`

A span of time for messages: it keeps what reached it in the last seconds (8 by default), each at its time. Its time starts at its first message; its write head goes round as a tape head, so what is older than one turn is gone. Its right outlet is the buffer for a reader (d behind, then a speed: a canon, a delay; or at a position from any source) and for a writer (several heads, anywhere, at any speed). :clear empties it, and its time starts again.

**Inlets** 

0. any value: written where the ring's time is (from its first message) · a writer's edits · :clear

**Outlets** 

0. what it is asked ([:data])
1. the buffer, for a reader or a writer (on their right or middle inlet); :start when its time starts

**Messages and gestures**

- `ring 8`: keeps the last 8 seconds: its write head goes round as a tape head, so what is older than one turn is gone
- `:clear`: empties it; its time starts again at the next message
- `[:data]`: what it keeps, as {:dur :events [[position value] …]}

**Try:** Press ▶ and click the messages: a canon in three voices, 0.5 s and 1.5 s behind. After 4 seconds what you played is gone.

```clojure
(box :b1 "msg 60" 40 30)
(box :b2 "msg 67" 100 30)
(box :b3 "ring 4" 40 90)
(box :b4 "reader d 0.5" 40 150)
(box :b5 "reader d 1.5" 160 150)
(box :b6 "print" 40 210)
(connect :b1 0 :b3 0)
(connect :b2 0 :b3 0)
(connect :b3 1 :b4 1)
(connect :b3 1 :b5 1)
(connect :b4 0 :b6 0)
(connect :b5 0 :b6 0)
```

See also: `reader`, `writer`, `record`

### ring~

`ring~ [seconds]`

A span of sound: it keeps the last seconds (8 by default) of what reaches its left inlet, written where its time is, going round as a tape head. Its right outlet is the buffer for reader~ (d behind its head, then a speed: a canon, a delay, an octave down at 0.5, backwards at −1; or at a position signal) and for writer~ (more heads, anywhere, from any signal). Up to 8 heads share one node, so a feedback inside the ring is exact. :clear silences it.

**Inlets** 

0. the sound, written where the ring's time is (its write head goes round as a tape head) · :clear silences it

**Outlets** 

0. —
1. the buffer, for reader~ and writer~ (on their right / middle inlet)

**Messages and gestures**

- `ring~ 8`: keeps the last 8 seconds (up to 60)
- `:clear`: silence, the heads where they are
- `up to 8 heads`: the reader~ and writer~ on it share one node: a feedback inside the ring is exact, through other boxes it costs a block (128 samples)
- `reader~ → faust~ → writer~`: a faust~ in a loop of the ring runs inside the ring's node, one sample at a time: exact at any d (a string whose d is its period, a comb, a tape echo that darkens); its parameters follow it there (not a polyphonic one)

**Try:** With headphones, press ▶ and sing: you come back a second later, and from the second reader~ an octave down, ever later. msg :d 0.25 into a reader~ glides it nearer.

```clojure
(box :b1 "adc~" 40 30)
(box :b2 "ring~ 8" 40 90)
(box :b3 "reader~ d 1" 40 150)
(box :b4 "reader~ d 1 speed 0.5" 200 150)
(box :b5 "gain~ 0.4" 40 210)
(box :b6 "dac~" 40 270)
(connect :b1 0 :b2 0)
(connect :b2 1 :b3 1)
(connect :b2 1 :b4 1)
(connect :b3 0 :b5 0)
(connect :b4 0 :b5 0)
(connect :b5 0 :b6 0)
(connect :b5 0 :b6 1)
```

See also: `reader~`, `writer~`, `ring`, `sample`

### roll

`roll`

A camera on a tree: the notes of the tree that last came on its inlet as a piano roll, strokes of frequency over time (Hz on a log scale), as a canvas hz draws them. It holds no music and changes none (the notes are changed in the tree), so there can be as many rolls of one tree as wanted, beside its scores. A bang draws it again.

**Inlets** 

0. a tree: shows it · a bang: draws it again

**Messages and gestures**

- `✓ tree in its header · (bake! :bN)`: keeps what it shows as a new tree box beside it, one event: the trees upstream no longer change it (#650)

**Try:** Click a note of the tree's continuum and press ↑: the roll shows it at once, a step higher.

```clojure
(box :b1 "tree" 40 30)
(code :b1 "[:voice [:measure {:meter [4 4]} \"e4/1 g4 c5/2\"] [:measure \"b4/2 a4/1 g4\"]]")
(box :b2 "roll" 40 300)
(connect :b1 0 :b2 0)
```

See also: `tree`, `score`, `canvas hz`

### sample

`sample [seconds]`

A buffer of sound. What reaches its left inlet is recorded on `:rec` until `:stop` (or until it has seconds, 60 by default), replacing what it had; :rec t (msg :rec 2.5) keeps its first t seconds and records from there (punch-in); :ovr t (msg :ovr 2.5) replaces only what the take covers and keeps what comes after (punch-in/out); `:clear` empties it. Its right outlet is the buffer for a reader~, which plays it at the position on its left, in seconds (or with reader~ norm from 0 to 1: a phasor~); a bang sends its length in seconds on the left, and so does every new recording. The sound stays in this browser; the work keeps its picture. A URL (a string on the left, or (load-sound! :bN "https://…")) loads a sound that every browser opening the work fetches by itself. (load-sound! :bN) brings in a file, (save-sound :bN) saves it as WAV.

**Inlets** 

0. the signal to record; :rec starts, :stop ends (or its length in seconds), :clear empties it, a bang asks its length

**Outlets** 

0. its length in seconds (after each recording, and on a bang)
1. the sound, for a reader~ (on its right inlet)

**Messages and gestures**

- `:rec`: records what reaches it, from the beginning
- `:rec t (msg :rec 2.5)`: keeps its first t seconds and records from there
- `:ovr t (msg :ovr 2.5)`: replaces only what the take covers, keeping what comes after (:ovr: from 0)
- `:stop`: keeps what was heard
- `:clear`: empties it
- `a URL (msg https://… · msg :url github:… · a string)`: loads the sound there; every browser that opens the work fetches it
- `(load-sound! :bN)`: brings in a sound file
- `(load-sound! :bN "https://…")`: loads it from a URL
- `(sample! :bN {:url "…"})`: a sample that is only a URL, as a link or a shared session writes it
- `github:owner/repo@ref/path.wav`: a file of a public GitHub repository (through jsDelivr: no CORS problem)
- `freesound:12345`: a sound of Freesound, with your API key: (freesound-key! "…"); (sounds "kick") searches; (credits) lists who made them
- `(save-sound :bN)`: saves it as WAV

**Try:** Press ▶, click rec, sing a phrase, click stop: its length becomes the speed of the phasor~ (!/ 1: one over the seconds), and the reader~ plays it in a loop. Use headphones. Change the phasor~ to play it faster, slower or backwards.

```clojure
(box :b1 "adc~ 1" 40 30)
(box :b2 "msg :rec" 140 30)
(box :b3 "msg :stop" 215 30)
(box :b4 "sample 10" 40 90)
(box :b5 "!/ 1" 40 190)
(box :b6 "phasor~" 40 240)
(box :b7 "reader~ norm" 40 290)
(box :b8 "gain~ 0.5" 40 340)
(box :b9 "dac~" 40 390)
(connect :b1 0 :b4 0)
(connect :b2 0 :b4 0)
(connect :b3 0 :b4 0)
(connect :b4 0 :b5 0)
(connect :b5 0 :b6 0)
(connect :b6 0 :b7 0)
(connect :b4 1 :b7 1)
(connect :b7 0 :b8 0)
(connect :b8 0 :b9 0)
(connect :b8 0 :b9 1)
```

See also: `reader~`, `adc~`, `phasor~`

### scale

`scale [in-lo in-hi out-lo out-hi] [log] [ms]`

A number from one range (in-lo…in-hi, 0…1 by default) to another (out-lo…out-hi): straight, or with log in equal ratios (for frequencies, a cutoff, a speed: equal moves are equal intervals); clipped to the range, and reversed when out-hi is under out-lo. With ms, it glides there in that time (a jumpy sensor made smooth). It takes a number, a list whose last element is the number ([:lx 0.3] from gamepad), or a map with :value. :learn: the next values it gets make the input range (move the controller from end to end), :learn :off stops. Between a controller (control, knob, motion…) and whatever it moves.

**Inlets** 

0. a number (or [name value], or {:value v}); :learn; :learn :off

**Outlets** 

0. the number in the new range

**Messages and gestures**

- `:learn`: the next values make the input range
- `:learn :off`: keeps the range learnt

**Try:** Turn the knob: 220 to 880 Hz in equal steps of pitch, gliding 200 ms.

```clojure
(box :b1 "knob" 40 30)
(box :b2 "scale 0 1 220 880 log 200" 40 120)
(box :b3 "number" 40 160)
(connect :b1 0 :b2 0)
(connect :b2 0 :b3 0)
```

See also: `control`, `knob`, `mtof`

### scope~

`scope~ [ms] [zoom]`

An oscilloscope in the patch: the last ms (20 by default) of the signal on its left, drawn from a rising zero crossing so a periodic wave stands still. zoom makes it taller. Drag up or down over it to zoom (⇧ finer) and sideways to change the time; on release both stay in the box text. A number on the left changes ms.

**Inlets** 

0. the signal; a number changes the time shown (ms)

**Messages and gestures**

- `drag up/down`: zoom (⇧ finer)
- `drag sideways`: the time shown

**Try:** Press ▶: a sine wave stands still. Drag over it to zoom; connect an adc~ instead of the osc~.

```clojure
(box :b1 "osc~ 220" 40 30)
(box :b2 "scope~ 20" 40 80)
(connect :b1 0 :b2 0)
```

See also: `adc~`, `snapshot~`

### score

`score`

A camera on a tree: the score of the tree that last came on its inlet, engraved through its lens. It holds no music and changes none (the notes are changed in the tree), so there can be as many scores of one tree as wanted, each through its own lens. [:lens :closed] (or :open, :grand, :ottava, [:closed {…}]) chooses its lens (discussion #380), as (lens :bN …) does; a bang draws it again.

**Inlets** 

0. a tree: shows it · a bang: draws it again · [:lens :closed] its lens

**Messages and gestures**

- `(lens :bN :closed) · [:lens :grand]`: the lens it is engraved through (discussion #380): each score its own
- `✓ tree in its header · (bake! :bN)`: keeps what it shows as a new tree box beside it, one event: the trees upstream no longer change it (#650; also (bake! :bN) of a grove @ or of an outlet in it)
- `click a note`: selects it, and marks it in the tree it is written in (and a note selected there is marked here), after mt par, mt seq or a transformation too

**Try:** Change a note in the tree's code ({ } in its header, Ctrl+Enter applies): both scores show it at once, the second through another lens.

```clojure
(box :b1 "tree" 40 30)
(code :b1 "[:par [:voice {:name \"melody\"} [:measure {:meter [4 4]} \"e4/1 g4 c5/2\"] [:measure \"b4/2 a4/1 g4\"]] [:voice {:name \"bass\"} [:measure {:meter [4 4]} \"c3/2 e3\"] [:measure \"g2/4\"]]]")
(box :b2 "score" 40 280)
(box :b3 "score" 40 540)
(connect :b1 0 :b2 0)
(connect :b1 0 :b3 0)
(lens :b3 :closed)
```

See also: `tree`, `canvas hz`, `quantize`

### script

`script [inlets] [outlets]`

ClojureScript code box: its source is a function (fn [m] …) that receives and returns messages like any component.

**Inlets** 

0. what its function receives, by inlet (as many as the first number)

**Outlets** 

0. what its function returns in :out (as many as the second number)

**Messages and gestures**

- `source`: (fn [m] {:out [[0 (* 2 (:value m))]]})

See also: `fn`, `component`

### serial

`serial [baud]`

A board on a serial port — an Arduino's Serial.println, an ESP32… — while ▶ runs. open (a click: the browser asks which port) at baud (115200); close lets it go. Each line it sends: numbers ("512 300 1", or with commas) go out as a list on the left; key:value pairs ("pot:512 light=300") as [key value] each; anything else as text; and every line as events on the right ({:type :serial :values […]}, {:type :serial :key "pot" :value 512}, {:type :serial :text …}). A text or a list on the left goes to the board as a line — a text is always a line, even "open"; the orders are :open and :close. Web Serial: Chrome, Edge and Firefox 151+; not Safari.

**Inlets** 

0. :open (asks for the port), :close, or a line to send to the board

**Outlets** 

0. the numbers of a line (a list), or [key value] for each key:value
1. every line, as events

**Try:** Press ▶, click open and choose the board's port: what it prints arrives as numbers.

```clojure
(box :b1 "msg :open" 40 30)
(box :b2 "serial 9600" 40 70)
(box :b3 "print" 40 120)
(connect :b1 0 :b2 0)
(connect :b2 0 :b3 0)
```

See also: `motion`, `gamepad`, `oscout`

### share

`share [channel]`

Shares what arrives with everyone in the room, on a channel (main if none): every shared box of the room listening to that channel sends it out — on every page, this one too. Any value: a number, a list, an event from midiin or motion, a map. It goes on the room's reliable channel, in order, with or without ▶. Outside a shared room it reaches the shared boxes of this page only. It is a message of the moment, not a gesture: the history does not keep it.

**Inlets** 

0. any value: it goes to everyone in the room

**Try:** Press ▶ and click the message: print shows it, and so does every page of the room with a shared chords box.

```clojure
(box :b1 "msg 60 64 67" 40 30)
(box :b2 "share chords" 40 80)
(box :b3 "shared chords" 200 30)
(box :b4 "print" 200 80)
(connect :b1 0 :b2 0)
(connect :b3 0 :b4 0)
```

See also: `shared`, `pulse`, `oscout`

### shared

`shared [channel]`

What anyone in the room shares on a channel (main if none) with a share box — this page included —, while ▶ runs: the value on the left, the name of who shared it on the right. A midiin on one page and a shared box feeding synth~ on another is playing someone else's instrument; an event map from motion on a phone moves a knob on the computer.

**Outlets** 

0. the value shared
1. who shared it

**Try:** In a shared room, press ▶: what someone sends to a share notes box, you hear.

```clojure
(box :b1 "shared notes" 40 30)
(box :b2 "synth~" 40 80)
(box :b3 "dac~" 40 130)
(connect :b1 0 :b2 0)
(connect :b2 0 :b3 0)
(connect :b2 0 :b3 1)
```

See also: `share`, `pulse`

### shift~

`shift~ [factor …]`

Pitch shifting in real time: the signal on the inlet, transposed by every factor written after it at once (one interval, or a chord), one frame late (1024 samples). A factor is a ratio (1.5 or 3/2), semitones with a sign (+7, -12, +0 for the unison) or cents (386c). A list of them changes the chord; [:semitones 0 4 7] and [:cents 0 386 702] write it in those units; [:transpose st] moves every factor by st semitones, without retyping the chord (a glide); [:formants q] keeps the formants with a lifter of q ms (1 is a good start for a voice, 0 off), [:formants q t] also shifts them by t; [:rms 1] keeps the loudness; [:dry x] mixes x (0…1) of the input in. Made with stftPitchShift 2.0 by Jürgen Hock (MIT); the library warns that the formants are kept less well with several factors and with small ones.

**Inlets** 

0. a signal to shift; a number or a list of factors (1.5 · 1 5/4 3/2 · +7 · 386c) is the chord; [:semitones …] [:cents …]; [:transpose st]; [:formants q t]; [:rms 1]; [:dry x]

**Outlets** 

0. the shifted signal, every factor at once, one frame (1024 samples) late

**Try:** Press ▶ and sing or play into the microphone: a major triad answers. Press the messages while it sounds: a minor triad, the whole chord a fourth down, the formants kept (a voice stops sounding small or big), an octave below and a fifth above. Use headphones.

```clojure
(box :b1 "adc~ 1" 40 30)
(box :b2 "shift~ 1 5/4 3/2" 40 150)
(box :b3 "dac~ 1 2" 40 210)
(box :b4 "msg 1 6/5 3/2" 160 30)
(box :b5 "msg :transpose -5" 160 70)
(box :b6 "msg :formants 1" 300 30)
(box :b7 "msg 1/2 +7" 300 70)
(connect :b1 0 :b2 0)
(connect :b4 0 :b2 0)
(connect :b5 0 :b2 0)
(connect :b6 0 :b2 0)
(connect :b7 0 :b2 0)
(connect :b2 0 :b3 0)
(connect :b2 0 :b3 1)
```

### sig~

`sig~ [value]`

A constant signal (a frequency for osc~, a factor for gain~, a position for reader~). A number on the left changes it.

**Inlets** 

0. a number: the new constant value

**Outlets** 

0. a constant signal

See also: `phasor~`, `osc~`

### sing~ · `@kairotic/melopoeia`

`sing~ [grc|ja|de] [pron]`

A tree with lyrics, sung (Study 75's voice): the tree of aoidos, of a text box, or any score whose notes carry syllables in; the voice out. Each syllable (or Japanese mora) becomes its phonemes in a pronunciation the language's file gives — Greek: attic (the default) or koine; Japanese: tokyo (sung, the default) or tokyo-spoken; German: sung (the stage pronunciation, Bühnenaussprache: the r rolled, the default) or spoken (the r after a vowel vocalized) —, each phoneme the targets of a formant voice (lang/ipa.edn), and two Faust programs follow the curves drawn between them: a glottal source through four formants and the consonants' breath. Nothing is learnt: every value is data that can be read. The language is the tree's (its voice's :lang), or the box's first word (grc, ja, de). The whole line is rendered when the tree comes, at the tree's tempo (60 if it has none): :start (or bang, or a press) sings it, :stop stops it. While it sings the box shows the syllable sounding and its phonemes. [:pron :koine] another pronunciation; [:voice :alto] a voice of another size (bass, tenor, alto, soprano; or [:size 1.1], 0.8 large … 1.25 small); [:bpm 72] another tempo; [:vibrato 25] (cents), [:ring 0.3] (the singer's formant, 0 … 1), [:noise 1] (the breath's level).

**Inlets** 

0. a tree with lyrics (aoidos's, a text box's, a score's); :start or bang; :stop; [:pron :koine]; [:voice :alto]; [:size 1.1]; [:bpm 72]; [:vibrato 25]; [:ring 0.3]; [:noise 1]; :clear

**Outlets** 

0. the voice (audio)

**Messages and gestures**

- `a tree`: rendered at its tempo, ready to sing
- `:start · bang`: sings it from the start
- `:stop`: stops it
- `[:pron :koine] · [:pron :tokyo-spoken]`: another pronunciation (grc: attic, koine; ja: tokyo, tokyo-spoken; de: sung, spoken)
- `[:voice :alto] · [:size 1.1]`: a voice of another size: bass, tenor, alto, soprano; 0.8 large … 1.25 small
- `[:bpm 72]`: another tempo
- `[:vibrato 25] · [:ring 0.3] · [:noise 1]`: the vibrato in cents, the singer's formant, the breath's level

**Try:** Click the message: aoidos sings the first line of the Odyssey into sing~, which renders it; click sing~ (or send :start) to hear it, with a dac~ after it. Send [:pron :koine] to hear it as in Seikilos's time, [:voice :bass] for a lower voice.

```clojure
(box :b1 "msg \"ἄνδρα μοι ἔννεπε, μοῦσα, πολύτροπον, ὃς μάλα πολλὰ\"" 40 30)
(box :b2 "aoidos grc hexameter" 40 80)
(box :b3 "sing~" 40 140)
(box :b4 "dac~" 40 200)
(connect :b1 0 :b2 0)
(connect :b2 0 :b3 0)
(connect :b3 0 :b4 0)
(connect :b3 0 :b4 1)
```

See also: `aoidos`, `text`, `faust~`

### snapshot~

`snapshot~ [ms] [rms|peak|db]`

A signal as numbers: every ms (50 by default) its last value, or with a word its level over that time — rms, peak, or db (the rms in decibels). It sends only what changed, so a constant signal sends once. A number on the left changes ms; a bang sends the last value again. With adc~ it is a level meter; with phasor~, an envelope or faust~ it brings a signal back into the messages.

**Inlets** 

0. the signal; a number changes ms, a bang sends the last value again

**Outlets** 

0. its value (or its level with rms, peak or db) every ms, only when it changed

**Messages and gestures**

- `rms · peak · db`: written in the box: its level over each ms instead of its value

**Try:** Press ▶: the ramp of the phasor~ arrives as numbers ten times a second. Write snapshot~ 100 peak and connect an adc~ instead.

```clojure
(box :b1 "phasor~ 0.5" 40 30)
(box :b2 "snapshot~ 100" 40 80)
(box :b3 "print" 40 130)
(connect :b1 0 :b2 0)
(connect :b2 0 :b3 0)
```

See also: `adc~`, `scope~`, `phasor~`

### space~ · `@kairotic/spatial`

`space~ [x y]`

A sound placed around the listener (binaural, HRTF): drag the dot, or send [x y] (−1…1; y = 1 is in front). Two outlets: left and right, for headphones. Dragging rewrites the box.

**Inlets** 

0. the signal; [x y] moves it (−1…1, y = 1 in front)

**Outlets** 

0. left
1. right

See also: `pan~`, `reader`

### spectrogram~ · `@kairotic/analysis`

`spectrogram~ [lo hi] [beats] [lin]`

A sound over time, drawn in the patch: time to the right over `beats` pulses, pitch up from lo to hi Hz (40 and 16000 by default, a log axis; with the word lin, linear in Hz, where harmonics are evenly spaced), darker when louder (-80 dB is white). Each bang on its right inlet is a pulse (a metro, a player's beats, the room's pulse); after `beats` of them it starts again at the left; :reset starts at the first pulse, :clear wipes it. Before any pulse comes it goes one pulse a second. Computed with Meyda.

**Inlets** 

0. the signal
1. the pulse: a bang each (a metro, a player's beats); after `beats` of them it starts again at the left · :reset starts at the first pulse · :clear wipes it

**Messages and gestures**

- `spectrogram~ 40 1400 16 lin`: a low E (82.4 Hz) and its harmonics, evenly spaced, over sixteen pulses
- `no pulses`: before any bang comes it goes one pulse a second

**Try:** Press ▶: a line at 220 Hz goes across in eight pulses of the metro. Change the metro to 250: it goes twice as fast. Connect an adc~ instead and sing one note: its harmonics, one above the other.

```clojure
(box :b1 "osc~ 220" 40 30)
(box :b2 "metro 500" 200 30)
(box :b3 "loadbang" 200 0)
(box :b4 "spectrogram~ 40 2000 8 lin" 40 90)
(connect :b1 0 :b4 0)
(connect :b3 0 :b2 0)
(connect :b2 0 :b4 1)
```

See also: `spectrum~`, `canvas hz`, `features~`

### spectrum~ · `@kairotic/analysis`

`spectrum~ [lo hi]`

The spectrum of the signal on its left, drawn in the patch about 30 times a second: frequency on a log scale from lo to hi Hz (40 and 16000 by default), level in dB from -90 to 0. Computed with Meyda.

**Inlets** 

0. the signal

**Try:** Press ▶: one peak at 220 Hz. Connect an adc~ instead and sing a vowel: its partials and formants.

```clojure
(box :b1 "osc~ 220" 40 30)
(box :b2 "spectrum~" 40 90)
(connect :b1 0 :b2 0)
```

See also: `scope~`, `features~`, `spectrogram~`

### swap · `@kairotic/rhythm`

`swap`

**How far apart two rhythms are**: Toussaint's swap distance. A swap exchanges an onset and the silence beside it, and the distance is how many turn one rhythm into the other — an onset moved far counts more than one moved near, which the Hamming distance (how many pulses differ) cannot tell. With different numbers of onsets it is the *directed* swap distance: each onset of the shorter rhythm goes to its own onset of the other (the tresillo is 0 from the cinquillo: it is inside it).

**Three readings**: in the bar (`:swap`); around the circle, a swap crossing the end of the bar (`:circular`); and as necklaces, the reference turned to where it comes nearest (`:necklace`, and `:rotation`). For the futuribles and the agents: is a variation still the same timeline?

How far apart two rhythms are (Toussaint's swap distance). Both inlets take pulses of n pulses (euclid's, a necklace's outlet 2): the left one is compared with the right one, the reference (cold). A swap exchanges an onset and the silence beside it; the swap distance is how many turn one rhythm into the other — an onset moved far counts more than one moved near, as the Hamming distance (how many pulses differ) cannot tell. With different numbers of onsets, the directed swap distance (each onset of the shorter rhythm to its own of the other). Out, a map: {:swap — in the bar —, :circular — a swap may cross the end of the bar —, :necklace — the best over every rotation of the reference — and :rotation, the one that gives it, :hamming and :necklace-hamming, :n, :k [onsets of each]}. Rhythms of different lengths are not compared. A bang compares again.

**Inlets** 

0. pulses: the rhythm compared (a bang compares again)
1. pulses: the reference (cold)

**Outlets** 

0. {:swap — in the bar —, :circular — around the circle —, :necklace — at the best rotation of the reference — and :rotation, :hamming, :necklace-hamming, :n, :k [onsets of each]}

**Try:** Click the son clave on the right first (the reference), then the three on the left: the son itself (0), the rumba (1: one onset a pulse later) and the bossa nova (1). The Hamming distance says 2 for both: it cannot tell how far an onset moved.

```clojure
(box :b1 "msg [1 0 0 1 0 0 1 0 0 0 1 0 1 0 0 0]" 40 20)
(box :b2 "msg [1 0 0 1 0 0 0 1 0 0 1 0 1 0 0 0]" 40 50)
(box :b3 "msg [1 0 0 1 0 0 1 0 0 0 1 0 0 1 0 0]" 40 80)
(box :b4 "msg [1 0 0 1 0 0 1 0 0 0 1 0 1 0 0 0]" 400 20)
(box :b5 "swap" 40 130)
(box :b6 "print" 40 180)
(connect :b4 0 :b5 1)
(connect :b1 0 :b5 0)
(connect :b2 0 :b5 0)
(connect :b3 0 :b5 0)
(connect :b5 0 :b6 0)
```

See also: `necklace`, `homometric`, `euclid`

### synth~ · `@kairotic/synth`

`synth~`

Polyphonic triangle-wave synthesizer: frequencies on the left (a number or a list), voice ids on the right (from a reader). [:gain v] (0…1, 0.5 by default) sets the level of the notes that start after it, as a player sends an event's :amp. :stop silences it.

**Inlets** 

0. frequencies (a number or a list) · :stop
1. voice ids (from a reader)

**Outlets** 

0. the sound

See also: `reader`, `adsr~`

### text · `@kairotic/melopoeia`

`text [grc|ja|de] [meter]`

A text read in a language and given out as a musical tree (left): one note per syllable (Greek, German) or mora (Japanese), timed as the language's prosody times it in a meter, each carrying its lyrics — :syl, :accent (its class in the language: :acute, :H, :kernel, :S…), :qty (long or short), :lend at the end of a line — so a tree box shows the words under the notes and plays them. The words: the language (grc, the default, ja or de) and a meter of it — Greek: hexameter, pentameter, iambic-trimeter, iambic-dimeter, free (the default) or seikilos; Japanese: bekku (its 4-beat lines, the default) or morae; German has none: a quarter a syllable in 4/4, as the chorales set their words, each line with an upbeat or without, whichever puts its stressed syllables (:S, :C) on the strong beats. A text comes as a string or the words of a message (msg furu ike ya / kawazu tobikomu / mizu no oto); / ends a line. On the right, each line as the engine reads it ({:text :meter :units …}), or [:error "…"]. :languages lists the languages there are, with their meters.

**Inlets** 

0. a text (a string, or the words of a message: msg furu ike ya / kawazu tobikomu / mizu no oto); [:meter hexameter]; bang; :languages; :clear

**Outlets** 

0. the text as a tree: a note per syllable (or mora), with its lyrics
1. each line as the engine reads it ({:text :meter :units …}), the languages, or [:error "…"]

**Messages and gestures**

- `a text`: read in the box's language and meter
- `[:meter :pentameter]`: reads the same text again in another meter (or reading: [:meter :morae])
- `bang`: sends the tree again
- `:languages`: lists the languages, with their meters (right)
- `:clear`: forgets the text

**Try:** Click the message: the hexameter comes out as a tree, each syllable a note with its accent and quantity under it. Change the meter, or write another line.

```clojure
(box :b1 "msg \"furu ike ya / kawazu tobikomu / mizu no oto\"" 40 30)
(box :b2 "text ja" 40 80)
(box :b3 "tree" 40 140)
(box :b4 "print" 300 80)
(connect :b1 0 :b2 0)
(connect :b2 0 :b3 0)
(connect :b2 1 :b4 0)
```

See also: `tree`, `msg`, `prosody`, `aoidos`

### timeline

`timeline [bpm] [loop]`

A host patch as a sequencer of lines: each line its line boxes use (patch @name…) can be a track, named by its line ("@name"), and the timeline keeps, for each one, keys [time point] — from that step on, the line plays from that point of its history. Playing writes nothing; :keep writes where the lines stand as their pins.

**Inlets** 

0. :start (it goes on from where it is) · :stop (it holds where it is) · :reset · a step to go to · [:loop a b] · [:rate r] · [:sync t0 bpm] from a transport · :keep · :release · [:key box t point] · [:unkey box t]
1. a step to go to at once (a knob or a ramp scrubs it)

**Outlets** 

0. where the tracks stand, when that changes: {"@bass" ["s1" 7] "@osc" :front}
1. the step, as it goes; a bang at the end, and at each turn of a loop

**Messages and gestures**

- `(key! :b5 :b1 4 ["s1" 7])`: from step 4, the line box :b1 uses (any box with @: patch @name, lab~ @name…; or "@name" itself) plays from that point of its history (nil: its newest point); one event. The track is kept by the line's name, so every box that uses that line follows
- `(unkey! :b5 :b1 4)`: removes that key
- `(add-track! :b5 :b1) · (remove-track! :b5 :b1)`: makes the line of box :b1 (any box with @) a track (its newest point from step 0), or takes it away with its keys; one event. A dashed thread goes from the timeline to each line it governs: drag from its ◷ handle to a line box to add one, select a thread and press Delete to take it away
- `:keep`: writes where the lines stand as the pins of their boxes, one event: (pin-refs {:b1 ["s1" 7] …})
- `:release · ■`: the lines go back to their pins, or to their newest point
- `timeline 90 loop`: steps at 90 bpm, turning at the end (16 steps unless its data says :length)

**Try:** Start the engine and press :start: the step goes round its 16 steps. To sequence lines, make two lines (+ above the patch), put patch @name boxes for them beside the timeline, and give it keys with (key! …): each track then plays its line from the point its key says, and ▸ on its box shows where.

```clojure
(box :b1 "msg :start" 40 30)
(box :b2 "msg :stop" 135 30)
(box :b3 "msg :reset" 225 30)
(box :b4 "timeline 120 loop" 40 100)
(box :b5 "number" 200 170)
(box :b6 "print tracks" 40 170)
(connect :b1 0 :b4 0)
(connect :b2 0 :b4 0)
(connect :b3 0 :b4 0)
(connect :b4 1 :b5 0)
(connect :b4 0 :b6 0)
```

See also: `patch`, `presets`, `transport`

### tonnetz · `@kairotic/theory`

`tonnetz [notes] [midi]`

Triads on the Tonnetz: pitch classes on a lattice of fifths (to the right) and major and minor thirds (up), where a major or minor triad is a triangle and the neo-Riemannian moves P, L and R cross an edge. A list of pitches (Hz, as a keyboard or midiin sends them; MIDI or 0…11 with midi) or of 12 weights (a chroma, above 0.5), or a number as a note (the last n notes count: 3); :clear forgets the path. It lights what sounds, fills the triads it contains and joins the triad found to the ones before (the path of the harmony, up to 24 steps). The triad goes out on the left when it changes (:C, :am…); pressing a node sends its pitch class (right).

**Inlets** 

0. a list of pitches (Hz, as a keyboard or midiin sends them; MIDI or 0…11 with midi), a list of 12 weights (a chroma, above 0.5), or a number: a note (the last n count: 3); :clear forgets the path

**Outlets** 

0. the triad, when it changes (:C, :am, :Ebm…)
1. the pitch class pressed

**Try:** Click the four messages in order: C, c, A♭, g♯ — P, L, P: each step crosses one edge of the lattice. Press a node to hear which class it is (its number comes out on the right).

```clojure
(box :b1 "msg 60 64 67" 40 30)
(box :b2 "msg 60 63 67" 130 30)
(box :b3 "msg 60 63 68" 220 30)
(box :b4 "msg 59 63 68" 310 30)
(box :b5 "tonnetz midi" 40 80)
(box :b6 "print" 40 340)
(connect :b1 0 :b5 0)
(connect :b2 0 :b5 0)
(connect :b3 0 :b5 0)
(connect :b4 0 :b5 0)
(connect :b5 0 :b6 0)
```

See also: `pcclock`, `fourier`, `mt`

### transcribe · `@kairotic/analysis`

`transcribe [bpm] [notes|glide] [ms]`

Writes what pitch~ hears into a canvas hz, as strokes. Hz on the left (from pitch~: 0 when it hears none), :rec to start from 0 (its first write clears the canvas hz) or :rec t (msg :rec 8) to start from beat t, keeping what is before it, or :ovr t (msg :ovr 8) to write over only what the take covers, keeping what comes after and :stop to end; a bang on the right (from onset~) begins a new note even on the same pitch, and a number there (onset~'s strength, 0…1) does too and gives the note that weight: its stroke is written heavier (as an event's :amp), and the quantizer reads it as the note's :vel, which helps find the beat and the bar (issue #106). In notes mode the contour of each voiced stretch is cut into notes where it settles on another pitch (a slide, a vibrato or an ornament that passes does not start notes; an onset on the right does), each a flat stroke at its median pitch (the canvas hz's tuning rounds it), written when the voice stops; in glide mode a stroke follows the pitch as it moves. Times are beats at bpm (60: one beat a second). Notes shorter than ms (80) are left out. It writes into the canvas hz at most every 2 seconds, each time one event of the history. Connect its outlet to the canvas hz's inlet.

**Inlets** 

0. Hz from pitch~ (0: silence); :rec starts from 0, :stop ends
1. a bang (from onset~): a new note, even on the same pitch

**Outlets** 

0. edits for a canvas hz: [:batch [[:stroke …] …]], at most every 2 seconds (one event of the history each)

**Messages and gestures**

- `:rec`: starts a take from 0 (its first write clears the canvas hz)
- `:rec t (msg :rec 8)`: from beat t: what is before t stays, what is after is replaced
- `:ovr t (msg :ovr 8)`: from beat t, over only what the take covers: what comes after it stays
- `:stop`: writes what is left and stops

**Try:** Press ▶, click :rec, sing a phrase, click :stop: the canvas hz holds it. To write it in measures, as a tree, connect the canvas hz's second outlet to a quantize box and bang it. Write transcribe 60 glide to keep the slides.

```clojure
(box :b1 "adc~ 1" 40 30)
(box :b2 "pitch~ 80 1000" 40 90)
(box :b3 "onset~" 200 90)
(box :b4 "msg :rec" 330 90)
(box :b5 "msg :stop" 400 90)
(box :b6 "transcribe 60" 40 160)
(box :b7 "canvas hz" 40 220)
(connect :b1 0 :b2 0)
(connect :b1 0 :b3 0)
(connect :b2 0 :b6 0)
(connect :b3 0 :b6 1)
(connect :b4 0 :b6 0)
(connect :b5 0 :b6 0)
(connect :b6 0 :b7 0)
```

See also: `pitch~`, `onset~`, `canvas hz`, `quantize`

### transport

`transport [smooth]`

One clock for every box that keeps time (discussion #450): [:sync t0 bpm] on the left — the audio-clock time of beat 0 and the tempo —, into a player's left inlet, plays it on that grid (it joins on the next beat, or the next multiple of its quant, and follows every change without a jump), so that every player of the page — and of the room — plays on the same beat. While ▶ runs it follows the room's tempo, the one pulse counts (start [bpm], stop and bpm n change it for everyone, as the Room tab does; outside a room it is this page's tempo): [:sync t0 bpm] when it starts, changes or drifts, [:sync] when it stops. A beat on the right makes it follow a performer instead: a number (follow's written beat, a counter) or phase's map {:phase :n :pulse} (from its right outlet: the cycle unwrapped, a beat a pulse); the tempo is fitted to the last smooth (4) beats heard, a jump starts it again from there, and :room on the left goes back to the room. On the right outlet, the bpm (0 when it stops).

**Inlets** 

0. :start [bpm] · :stop · :bpm n: the tempo of the whole room · :room: follow the room again
1. a beat to follow: a number (follow's written beat) or phase's {:phase :n :pulse}

**Outlets** 

0. [:sync t0 bpm] (the audio-clock time of beat 0, the tempo), [:sync] when it stops: into a player
1. the bpm (0 when it stops)

**Try:** Press ▶ and click start 100: the player joins on the next beat. Two players on one transport, or on two pages of a room, play on the same beat; bpm 140 moves them both without a jump.

```clojure
(box :b1 "msg :start 100" 40 30)
(box :b2 "transport" 40 80)
(box :b3 "pbind 1 loop" 200 30)
(code :b3 "{:note [:c4 :e4 :g4] :dur 0.5}")
(box :b4 "player" 40 130)
(box :b5 "synth~" 40 180)
(box :b6 "dac~" 40 230)
(connect :b1 0 :b2 0)
(connect :b2 0 :b4 0)
(connect :b3 0 :b4 1)
(connect :b4 1 :b5 0)
(connect :b4 0 :b5 1)
(connect :b5 0 :b6 0)
```

See also: `pulse`, `player`, `follow`, `phase`

### tree

`tree`

A musical tree written in EDN (hiccup style: [:voice [:measure {:meter [4 4]} "c4/1 e4 g4/2"]]), seen as its continuum (each voice on the staves of its lens; click a note, then the keys of a score, to edit it; click the paper for a cursor (on a grid: 1 2 4 8), where a…g writes a new note, + − change its length, and a bar number for the meter from there; every voice is barred alike, each measure whole; ⌘/Ctrl+wheel or a pinch anywhere on its paper, with the patch at 100 % or closer, zooms its time, a drag of the paper or ⇧+wheel moves it, ⌘0 shows it whole (yours alone, not in the work); (continuum! :bN :dissolve), discussion #217), its text in the code window ({ } in its header) — one box (discussion #92, #650); a `score` or a `roll` box wired from it shows it engraved or as a piano roll. It sends its tree, expanded, whenever it changes (and again on a bang); `tree manual` only on a bang. To compose it with the boxes around it, apart from the work, rewrite it as `grove @name`: the tree goes into that sub-patch with its history. A reader~ wired from it plays it (its notes as a buffer). On its inlet it takes edits [:edit [[:attrs path {…}] …]], which change it, and whole trees, shown as a ghost of it (its frame dashed) and written only when kept (✓ keep in its header, (keep! :bN); ✕ or (discard! :bN) forgets it), with what made them as their why; it takes [:take {…}] (from a follow box: where a performance played each note), kept only for you, or [:take {…} :work] in the tree. [:lens :closed] (or :open, :grand, :ottava, [:closed {…}]) chooses the lens its continuum and its MEI are written through (discussion #380), as (lens :bN …) does.

**Inlets** 

0. a bang: sends the tree again · [:edit …]: changes it · a tree: a ghost of it, sent on and heard, written when kept (✓ keep in its header, (keep! :bN))

**Outlets** 

0. the tree, expanded (melody strings become notes, [:use …] the fragments it names), whenever it changes; wired to the right inlet of a reader~, its notes as a buffer (strokes of frequency over time)

**Messages and gestures**

- `{ } in the header (or ⌘/Ctrl+↓) · (source :bN)`: its text, in the code window (Ctrl+Enter applies): only the nodes that changed go into the history
- `(tree! :bN [:voice …])`: writes a tree into it, as edits of the nodes that change
- `(tree-edit! :bN [:attrs [0 1 2] {…}])`: edits nodes by their path: [:set p x] [:attrs p {…}] [:insert p x] [:remove p]
- `(node-at :bN [0 1])`: the node at a path
- `what you change in a tree that came on its inlet · ✎ and ✎?`: is kept apart from that tree (its layer). When the layer is made again (another cadence in a cac box), your changes are put back on it: a pitch, a length, a note added or taken away, a voice. A pencil is over each; ✎? where the layer now says another thing than when you wrote it. Yours stays; click the sign: ✓ yours, or ✕ the layer's. In the header, ✎ 3 · 1? counts them, and a click goes through them
- `(retouches :bN) · (settle! :bN 0 :mine) · (settle! :bN 0 :layer) · (settle! :bN :layer)`: what you changed, with its why; number 0 stays, or goes and the layer's comes back; or all of them
- `how it is shown: its continuum`: its notes on the staves of its lens, between a roll and a score (continuum!); a score box and a roll box connected to its outlet are cameras on it, each with its own view
- `in a continuum: click a note`: the same keys as in a score: ↑ ↓ a…g # + − ← → Delete. Every voice is drawn on the staves of its lens ((lens :bN :closed)), one above the other (#650)
- `on a selected note`: ↑ ↓ pitch (⇧ octave) · a…g the nearest note of that name · # another name (c#4 → db4) · ⌥+Enter or ⌥+click its other names as ghosts (← → Enter) · ⇧⌥+click names its stretch again by the key · a click on the key signature: the key · + − duration · ← → next · Delete → rest
- `{:key "Eb"} on the tree, a voice or a measure`: the score's key (major in capitals, Eb; minor with m, cm; a small letter alone is a note): its signature, accidentals that last the bar; :none writes every accidental
- `(as-tree :bN)`: reads it back as data
- `(quantize! :bN) · (unquantize! :bN)`: its free time written in measures, and back (one event each); quantized, a note keeps where it really sounded (:tstamp.real, :dur.real, seconds), and made free again it goes back there
- `(export-mei! :bN) · (mei :bN) · (mei :bN :written)`: its MEI (downloaded, or as text): the notation, where its notes really sounded (@tstamp.real, @dur.real, @vel) and the rest in an <extMeta type="kairotic">; read back it is the same tree
- `{ } · All · (code :bN text)`: a tree box's code window shows its tree as written: real times, velocities, wires, takes and its continuum are left out (All shows them); what is applied keeps what each node had of them
- `(import-mei!) · (import-mei! :bN) · drop a file on the patch`: a .mei or MusicXML file as a tree box (a new one, or into bN)
- `(continuum! :bN :dissolve)`: between a roll and a score: each axis — time (as it sounded → as written), pitch (Hz → keys → staff), glyph (stroke → head → value) — at its own resolution, changing over the piece (:written :proportional :tempered :graphic :mixed :dissolve :crystallize, or {:res …}); kept in the tree
- `(wire! :bN 2 :swell) · (wire! :bN 2 :swell {:kind :elastic :tol 0.5}) · (unwire! :bN 2) · (wires :bN)`: a wire from a note to the electronics, written on the note (:wire) — or on a rest, [:rest {:dur 4 :wire {:send :drone}}], an event of the electronics alone, silent, led at its time — and drawn on the continuum: what a follow box sends when the performer gets there — rigid (on the note, or caught up once at the next), elastic (on its own at the expected time plus a tolerance if the note does not come), or led by the electronics ({:leader :electronics})
- `[:rest {:dur 1 :listen {:flatness [0.6 1]}}] · [:note {… :listen {:chroma [4 11 5]}}]`: what is to be heard at an event (a value or a [lo hi] range per descriptor; :chroma as pitch classes): a rest with :listen is something the performer does without a pitch (a slap, a breath, a noise) that a follow box with descriptors hears, its wires going on as a note's; on a note, a multiphonic; drawn on the continuum as a hollow diamond; refined by (learn! :bN)
- `(confidence :bN)`: how sure a follower can be at each note, weakest first: where to rehearse more; once learned, a mark under each note of its continuum, red to green
- `(learn! :bN) · (unlearn! :bN)`: learns from its takes that kept what each note sounded like (a follow box with descriptors) how each note sounds — each descriptor's mean, spread and weight —: a follow box then matches notes by them too, and finds sounds without a pitch (a multiphonic, a noise) by them alone
- `(keep-take! :bN take) · (continuum! :bN {:take "t1"})`: a performance of the tree (where each note was played), only for you by default (:work keeps it in the tree); the continuum can show it
- `(track! :bN)`: its free time played (in seconds, at any tempo): the beats are found and kept in its :quant, so that its score and quantize! write it on them

**Try:** The tree box shows its continuum: click a note and press ↑ (or a…g, + −, Delete), or press { } in its header, change a note in its text and apply it (Ctrl+Enter). It sends its tree whenever it changes: through mt transpose 7 it reaches the second tree box, a fifth higher, as a ghost of it (a dashed frame): ✓ keep in its header writes it, as one event of the history.

```clojure
(box :b1 "bang" 40 20)
(box :b2 "tree" 40 60)
(code :b2 "[:voice\n [:measure {:meter [3 4]} \"e5/1\" [:tuplet {:ratio [3 2]} \"d5/.5 c5 b4\"] [:note {:pitch \"a4\" :dur 1 :dyn \"p\"}]]\n [:measure \"g4/3\"]]")
(box :b3 "mt transpose 7" 40 190)
(box :b4 "tree" 40 230)
(connect :b1 0 :b2 0)
(connect :b2 0 :b3 0)
(connect :b3 0 :b4 0)
```

See also: `mt`, `score`, `roll`, `quantize`, `canvas hz`

### vary · `@kairotic/rhythm`

`vary [d 1] [seed 1] [depth] [downbeat]`

**Again, but different** (discussion #207), with a measured likeness, drawn with a seed — the same seed, the same variations in the same order; each bang the next one.

**By swaps** (the default): exactly d swaps away, Toussaint's distance. Each swap takes an onset one pulse further from where it was, never past a neighbour: `vary 1` is the same timeline with one onset displaced, larger d drifts further.

**From a depth** (`depth`): the onsets on the strong pulses are kept, down to metrical level d — 0 the downbeat, 1 the half bar, 2 the quarters of 16… (the bar's levels are its factors, twos first: 16 is 2·2·2·2, 12 is 2·2·3) —, and the others are drawn again among the weaker pulses: the same skeleton, a new surface. It is discussion #321's *vary from depth k*, with metre as its grammar. With `downbeat`, the first pulse always keeps what it has.

Again, but different (discussion #207): a variation of the rhythm on the left (pulses), drawn with a seed — the same seed, the same variations in the same order; each bang the next one, a new rhythm the first again. By default exactly d swaps away (Toussaint's swap distance): each swap takes an onset one pulse further from where it was, never past a neighbour (vary 1: one onset displaced). With depth, the onsets on the strong pulses down to metrical level d are kept (0 the downbeat, 1 the half bar…, the bar's levels its factors, twos first: 16 → 2·2·2·2, 12 → 2·2·3) and the others drawn again among the weaker pulses: the same skeleton, a new surface (discussion #321's "vary from depth k"). With downbeat the first pulse keeps what it has. Out: the variation (left, pulses) and how it was made (right): {:steps [[:swap from to] or [:remove i] [:add j] …] :mode :d :seed :draw, and :swaps (how many it could make) or :changed and :kept}. [:d 2], [:seed 7] (or a map of them) change it; :reset starts the draws again.

**Arguments**

- `d` (1): how far: swaps, or with depth the deepest level kept
- `seed` (1): the seed: the same seed, the same variations
- `depth` (a flag): keep the strong pulses down to level d, draw the rest again
- `downbeat` (a flag): the first pulse keeps what it has

**Inlets** 

0. pulses: the rhythm to vary (a new one: its first variation) · a bang: the next variation · :reset · [:d 2], [:seed 7] (or a map)

**Outlets** 

0. the variation, pulses
1. how it was made: {:steps [[:swap from to] or [:remove i] [:add j] …] :mode :d :seed :draw, and :swaps, or :changed and :kept}

**Try:** Click the son clave, then bang several times: on the left, variations two swaps away (swap prints 2 each time); on the right, the downbeat kept (level 0 and 1), the other onsets drawn again — the same skeleton, a new surface.

```clojure
(box :b1 "msg [1 0 0 1 0 0 1 0 0 0 1 0 1 0 0 0]" 40 20)
(box :b2 "msg :bang" 360 20)
(box :b3 "vary 2 7" 40 70)
(box :b4 "necklace" 40 120)
(box :b5 "vary 1 7 depth" 280 70)
(box :b6 "necklace" 280 120)
(box :b7 "swap" 520 120)
(box :b8 "print" 520 170)
(connect :b1 0 :b3 0)
(connect :b1 0 :b5 0)
(connect :b2 0 :b3 0)
(connect :b2 0 :b5 0)
(connect :b3 0 :b4 0)
(connect :b5 0 :b6 0)
(connect :b1 0 :b7 1)
(connect :b3 0 :b7 0)
(connect :b7 0 :b8 0)
```

See also: `morph`, `swap`, `chance`, `necklace`

### writer

`writer [ovr|mix] [jump s] [norm]`

A write head on a buffer (a ring): what reaches its left inlet is written where it is. Its position comes in on the right, from any source (a ramp, a counter, a phasor~ through snapshot~), in seconds of the span (0…1 with norm); without one it writes where the ring's head is. Moving, it replaces what it passes, as a tape head — silence too (ovr, the default) — or leaves it (mix); a move larger than its jump is a seek. :rec t / :ovr t send it to t, moving on at speed 1. Its outlet goes to the ring's left inlet; the ring's right outlet to its middle inlet.

**Inlets** 

0. what is written where the writer is · :rec t / :ovr t · :stop
1. the buffer (a ring's right outlet)
2. a position in seconds of the span (0…1 with norm), from any source

**Outlets** 

0. edits for the ring (its left inlet)

**Messages and gestures**

- `writer · writer mix`: ovr (the default) replaces what it passes, silence too, as a tape head; mix leaves it (an overdub)
- `a position on the right`: it goes there: moving, with ovr it erases what it passes; a move larger than its jump (0.5 s; writer jump 1) is a seek
- `:ovr t (msg :ovr 2)`: to t, then on at speed 1, replacing what it passes
- `:rec t (msg :rec 2)`: the same, and on a ring everything else is erased first
- `:stop`: it stays where it is

**Try:** Press ▶ and click the notes: without a position the writer writes where the ring's head is, and the reader plays them a second later. Click :ovr 0: now the writer goes round from the ring's position 0 at speed 1, wherever the ring's head is, replacing what it passes, and the reader meets the notes when it gets there. A ramp on its right inlet moves it by hand.

```clojure
(box :b1 "msg 60" 40 30)
(box :b2 "msg 67" 100 30)
(box :b3 "msg :ovr 0" 160 30)
(box :b4 "writer" 40 90)
(box :b5 "ring 4" 40 150)
(box :b6 "reader d 1" 40 210)
(box :b7 "print" 40 270)
(connect :b1 0 :b4 0)
(connect :b2 0 :b4 0)
(connect :b3 0 :b4 0)
(connect :b4 0 :b5 0)
(connect :b5 1 :b4 1)
(connect :b5 1 :b6 1)
(connect :b6 0 :b7 0)
```

See also: `ring`, `reader`, `record`

### writer~

`writer~ [ovr|mix [keep]] [jump s] [norm]`

A write head on a ring~: the sound on its left is written where it is, as a tape head — ovr (the default) replaces what is there, silence too; mix adds to it (mix 0.8: what was there fades a little at each pass). Its position: a signal on the right (seconds, or 0…1 with norm: a phasor~), any speed, either way — a jump larger than its jump is a seek; or, without one, the ring's head. :rec t / :ovr t send it to t, moving on at speed 1 (rec erases the ring first); :stop holds it. The ring~'s right outlet goes to its middle inlet.

**Inlets** 

0. the sound it writes · :rec t / :ovr t · :stop · :keep x
1. the ring~'s buffer (its right outlet)
2. a position signal (seconds, or 0…1 with norm: a phasor~); without one, where the ring's head is

**Messages and gestures**

- `writer~ · writer~ mix · writer~ mix 0.8`: ovr (the default) replaces what is there, silence too, as a tape head; mix adds to it, keeping what was there times 0.8
- `a position signal`: it writes there as it goes, at any speed, either way; a jump larger than its jump (0.25 s) is a seek
- `:ovr t (msg :ovr 2) · :rec t`: to t, then on at speed 1, replacing; rec erases the ring first
- `:stop`: it stays where it is

**Try:** With headphones, press ▶ and sing: the writer~ goes round the ring backwards (a phasor~ at −0.25 Hz), so the reader~, which goes forwards, plays you reversed, in chunks.

```clojure
(box :b1 "adc~" 40 30)
(box :b2 "phasor~ -0.25" 200 30)
(box :b3 "writer~ norm" 40 90)
(box :b4 "ring~ 4" 200 90)
(box :b5 "reader~ d 0.5" 200 150)
(box :b6 "gain~ 0.4" 200 210)
(box :b7 "dac~" 200 270)
(connect :b1 0 :b3 0)
(connect :b2 0 :b3 2)
(connect :b4 1 :b3 1)
(connect :b4 1 :b5 1)
(connect :b5 0 :b6 0)
(connect :b6 0 :b7 0)
(connect :b6 0 :b7 1)
```

See also: `ring~`, `reader~`, `phasor~`

