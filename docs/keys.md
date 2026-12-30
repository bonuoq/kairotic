# Keys and gestures

How to edit, select, play and draw in the patch. (It used to be the line under the patch's header; the **?** beside
**Annotate** opens this page.)

## Messages and time

- **Messages travel without ▶.** A bang, a number, a message clicked go through the wires at once.
- **▶** starts sound and time (the engine, metros, players, `loadbang`); **■** stops them.

## Moving through the patch

- The patch **scrolls** in both directions, and it is **zoomed** with **⌘/Ctrl+wheel** or a pinch, around the pointer. It stops at
  100 %. Going on from there over a tree opens the tree's time; away, the tree is whole again first, and then the patch
  goes away.
- **⇧⌘0 / Ctrl+Shift+0** shows the whole patch; again, back to where you were. **⌘/Ctrl+0** is 100 % around the pointer (at 100 %, it
  shows whole the tree zoomed last). The buttons in the corner of the patch do the same.
- Boxes are edited at any distance. Coming closer never enters a box with @: a click on its name does. The zoom is
  yours, not in the work, and each line keeps its own.

## Boxes

- **⌘/Ctrl+click a box** to edit it below the patch: its arguments and its text (**Enter** applies).
- **⇧+click**, or a frame drawn on the paper, selects several: drag them together, **Delete** removes them,
  **⌘/Ctrl+A** selects all.
- **⌘/Ctrl+G** puts the boxes selected into a line of their own, used where they were by one box: a `grove @`
  for music (trees and what transforms or shows them), a `lab~ @` for sound, a `patch @` for the rest or a mix. The
  wires that crossed become its inlets and outlets; adc~ and dac~ stay in main. Its tab renames it.
  `(encapsulate "melody")` does it with a name.
- **Playable boxes** (bang, msg, number, knobs…) are selected by their left grip; their body only plays.
- **Code boxes** (faust~, script, pattern…): **{ }** in their header, or **⌘/Ctrl+↓** with the box selected, opens the
  code window (a window you can move; **Ctrl/⌘+Enter** applies; **Esc** or **⌘/Ctrl+↑** closes it); a tree's { } too. In
  the patch they show only the comment their code starts with (`;; …`, `// …`); fn shows its expression. A double-click
  changes their class, as on any box. Their sliders can be dragged.
- **A faust~ selected is played by the keyboard**: **a w s e d f t g y h u j k** are the notes from C4 (a piano's
  white and black keys), **z x** an octave down or up; they only sound, nothing is written. From a MIDI keyboard, wire
  a `midiin` box to it. A **lab~ @name** selected is played the same way, as an instrument: the notes enter by its
  inlet for messages and go where that inlet is wired inside (a `midiin` wired to that inlet plays it too).
- **Tree boxes**: click a note of the score to select it (↑ ↓ move it, a letter gives it that pitch, Delete makes it a
  rest, Enter a note again). The chips in their header: **⇄** another view, **{ }** its code, **analysis** shows or
  hides what an analysis wrote on it (the figures under the bass), for that box only — `(show-layers :b3 :analysis)`; **lyrics**, on a tree that sings a text, shows or hides its syllables
  under the notes (shown until the box hides them: `(show-layers :b3)` hides them, `(show-layers :b3 :lyrics)` shows them). Its score is written through a lens, chosen for that box only: the open
  score by default (each voice on its staff, from the highest to the lowest, its clef by its range), `(lens :b3 :closed)`
  the closed score (SA on a treble staff, TB on a bass one), `(lens :b3 :grand)` a keyboard's grand staff (a voice
  crossing to the other staff where it needs to), `(lens :b3 :ottava)` up to four staves for a very wide range (8va,
  treble, bass, 8vb); the tree itself does not change, and its MEI is written through the
  same lens. By hand: `(lens-at! :b3 "n12" "lower")` puts a note on a staff; `(fix-lens! :b3)` freezes what the lens
  does now as an edition (the notes added later placed with the fixed ones of their beat, or live; a note edited out
  of its staff marked for review: `(lens-status :b3)` says how many). A MEI made elsewhere on two staves opens with its
  layout as a fixed lens.

## Canvas

- **Drag** draws a stroke; **⇧** a straight one, **⌘/Ctrl** freehand; a **click** sets a position.
- **⌘/Ctrl+drag a stroke** moves it out of the measures (in a measured tree, to its free voice).

## Modifiers

One rule for the modifier keys: **⌥/Alt shows alternatives** (numbers to drag, futuribles from an outlet),
**⌘/Ctrl is an order of yours** (open the inspector, a probe on a wire, a freehand stroke, move a presented box),
and **⇧ widens** what either does.

- **⌥/Alt+drag from an outlet** shows what may follow it, as ghosts with their why: let go on one to write it,
  **Esc** forgets them. **⌘/Ctrl+drag from an outlet** opens the field to write the box yourself.
- **⌥/Alt+click a slider of a faust~** (a click, not a drag: ⌥+drag still moves it) shows its sound at seven values
  across its range; **⇧⌥+click** a second slider makes it a 4 × 4 grid of both. A click or the arrows hear a cell
  (the sliders move there, only sounding), **Enter** writes it in the code as their initial values, **Esc** closes.
  `(variants :b3 "cutoff" "res")` from the REPL. Inside a lab~, the variants of a faust~ wired to others are heard as
  the lab's program sounds, and **⇧⌥+click** on a slider of another box of it crosses the two (Enter writes each value
  in its own box); `(variants :b3 "cutoff" :b4 "time")`.
- **⌘/Ctrl+click a wire** puts a probe on it (again takes it away).
- In presentation, **⌘/Ctrl+drag** moves a presented box.

## The menu ☰

Sessions (your works and the shared rooms), Share/Export (a link, an iframe), the work as a file (`.kairotic`),
Feedback, this page and the documentation.
