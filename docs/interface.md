# How the interface looks

*[Leer en castellano](interface.es.md)*

One look, one meaning. Each visual channel answers one question, so that a thing's look tells what it is without
reading it, and everything new fits the same pattern. A new visual state takes its channel from here; if it fits
none, ask before inventing one (it is a discussion, as in [#650](https://github.com/bonuoq/kairotic/discussions/650)).

## The five channels

| Channel | The question it answers | Its values |
|---|---|---|
| **Outline** (of boxes and wires) | Is it written in the history? | **Solid**: written. **Dashed**: not written yet: a ghost, a preview, a proposal, the wire you are drawing. Letting go, or `:keep`, makes it solid. No other use. |
| **Colour** | Where does it come from, or what is happening to it? | **Ink**: what is written. **Blue** (`--accent`): your focus: selection, cursor, the target you drop on, what you point at, links. **Violet** (`--ghost`): what the tool proposes, and everything ⌥ shows (alternatives). **Kairos** (`--kairos`): time: what sounds now, Perform, a point a line is pinned to, a feedback loop. **Yellow** (`--sel`): what you selected, marked in another view (linked views). **Red** (`--error`): wrong. **Green** (`--ok`): compiled or ready. |
| **Opacity** | How much does it count now? | **Whole**: active. **Half**: there but not sounding or not used: muted, outside a solo, the tail of a ghost, what Perform leaves behind, the zoom buttons until they are used. The outline stays whole, so it can be found and touched. |
| **Marks of use** | What can I do with it? | **Solid underline**: go into it or to it (`@name`, a help page, a document). **Dotted underline**: ask it: hovering tells its why or its help. **A tint behind it**: drag it. It appears only while ⌥ is held, in violet, with a ↔ cursor, never as an underline. **A raised button** (filled, rounded): press it (bang, ✓ ✕, S and M). |
| **Wire weight** | What travels here? | **Thin** (1.5 px): messages. **Thick** (3 px): audio signal. **Double**: music (trees, a buffer read by `reader~`). The domain does not colour boxes: a box with @ says it by its class (`patch @`, `lab~ @`, `grove @`). |

**Never colour alone.** Every state has a second sign that shows without colour and in both themes: the outline,
half opacity, a ⚠, a letter on a button, the text of a badge.

## Cases

- **A `class @name` box** is written: a solid outline; its `@name` is a link (solid underline) and its badge sits apart
  after a thin rule. **Pinned** to a point of its line: the badge is filled in kairos, the outline stays as any box's.
- **✎ over a note** of a `tree`, in soft ink: you changed it by hand after the tree came made. **✎?**, in ink: the layer it came from now says
  another thing there. Your note stays and sounds; the ? asks, it does not correct.
- **A ghost** (a futurible, a preview, a tree a wire would rewrite): violet and dashed, wire included; its why under it.
- **A presented box**, seen outside the presentation: a small mark in its top-right corner (an attribute, not a state).
- **The box a wire would be dropped on**: blue, solid, tinted. The wire you are drawing stays dashed.
- **A probe on a wire**: the wire blue and thicker, its value beside it.
- **⌥ held**: the numbers of boxes, of the Live code, of `{ }` and of the inspector get a violet tint behind them.
- **The symbol of an order**, in a `msg` and in a `buttons`: hollow, one for each (○ `:bang`, ▷ `:start`,
  □ `:stop`, |◁ `:reset`); the filled ▶ and ■ are the engine's, which start and stop everything. `:rec` alone is filled,
  in kairos. A button of `buttons` flashes in kairos when its message goes out.
- **A grey grip on the left of a box**: its body does something when pressed, so it is moved by the grip. A box without
  it is dragged from anywhere.
- **S and M on a `lab~ @`**: M fills in ink and leaves the box's content at half opacity (it is kept with the work);
  S fills in blue, your focus of listening (it is not kept), and leaves the other `lab~ @` boxes at half opacity.
- **M on a wire into a `dac~`**: the same M, shown by the `dac~`'s inlet when the pointer is over a signal wire that
  goes into it; on, it fills in ink and the wire is drawn at half opacity (kept with the work). One rule for both:
  **M silences what reaches the `dac~`, a channel or a wire.**
- **A note selected in a roll**: blue, as in the patch. The same note marked in a score or in code: yellow.
- **Annotations**: a grey pencil (`--ink-soft`) unless a mark chooses its colour.
- **An error**: red and ⚠, its why on hover.
- **A note a judgement wrote on** (its `:why` in the analysis layer: a clash of prosody, a rule `cac judge` finds broken), in a score: red, the stronger the more it costs against the others (`:cost`; a why with no cost at full strength), its why on hover.

Inside a view (a score, a continuum, the history), the drawing of the view itself (bar lines, a cursor, forks of the
history) is notation and keeps its own conventions; the channels above are for boxes, wires and the marks over them.

## Where the colours live

The colours are named variables in one block at the top of `app/index.html`, light and dark. A study uses the same
names (`--accent`, `--ghost`, `--kairos`, `--sel`…), and `tests/ui.mjs` fails when a box or a wire is dashed outside
the ghost, preview and drawing classes.
