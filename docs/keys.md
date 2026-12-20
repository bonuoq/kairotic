# Keys and gestures

How to edit, select, play and draw in the patch. (It used to be the line under the patch's header; the **?** beside
**Annotate** opens this page.)

## Messages and time

- **Messages travel without ▶.** A bang, a number, a message clicked go through the wires at once.
- **▶** starts sound and time (the engine, metros, players, `loadbang`); **■** stops them.

## Boxes

- **⌘/Ctrl+click a box** to edit it below the patch: its arguments and its text (**Enter** applies).
- **⇧+click**, or a frame drawn on the paper, selects several: drag them together, **Delete** removes them,
  **⌘/Ctrl+A** selects all.
- **Playable boxes** (bang, msg, number, knobs…) are selected by their left grip; their body only plays.
- **Code boxes** (faust~, script…): double-click their code row to open the code window (a window you can move;
  **Ctrl/⌘+Enter** applies). Their sliders can be dragged.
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

One rule for the modifier keys: **⌥/Alt shows alternatives** (numbers to drag, other divisions of a beat, other
names of a note), **⌘/Ctrl is an order of yours** (open the inspector, a probe on a wire, a note that starts a bar,
move a presented box), and **⇧ widens** what either does.

- **⌥/Alt+drag from an outlet** shows what may follow it, as ghosts with their why: let go on one to write it,
  **Esc** forgets them. **⌘/Ctrl+drag from an outlet** opens the field to write the box yourself.
- **⌘/Ctrl+click a wire** puts a probe on it (again takes it away).
- **⌘/Ctrl+click a note** of a score: that note starts a bar. **⌥+click** divides its beat another way,
  **⇧⌥+click** gives it another name.
- In presentation, **⌘/Ctrl+drag** moves a presented box.

## The menu ☰

Sessions (your works and the shared rooms), Share/Export (a link, an iframe), the work as a file (`.kairotic`),
Feedback, this page and the documentation.
