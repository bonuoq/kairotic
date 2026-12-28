# Writing a component

*[Leer en castellano](writing-a-component.es.md)*

Every box in a Kairotic patch is an instance of a **component**: a map of data and functions,
written in ClojureScript. You can write one inside a work (a `component` box), share it in the
library of a space, or publish it on npm. This guide builds a small one step by step and then
reads the `knob`, the first component with its own view.

## 1. The smallest component

In the **Components** tab, press **New component** (or write `component` in a new box, or
`(new-component!)` in the REPL): the code window opens with a template. A component box defines a
class and has no inlets nor outlets, so it is not drawn in the patch: the Components tab lists the
work's definitions, whether each one compiles, and opens them (**Edit**). Write:

```clojure
{:class "twice"
 :doc "Doubles every number it receives."
 :io [1 1]
 :receive (fn [{:keys [value]}]
            (if (number? value) {:out [[0 (* 2 value)]]} {}))}
```

Apply it (Ctrl/⌘+Enter). The box shows `✓ defines «twice»`, and now you can create boxes
called `twice`.

- `:class` is the first word of the box text.
- `:io [inlets outlets]`.
- `:receive` is a **pure function**: it gets a message and returns what should happen.

## 2. Messages

`:receive` gets a map:

| key | what it is |
|---|---|
| `:inlet` | the inlet the message arrived at (0 is the left one) |
| `:value` | the message: a number, a list, a keyword such as `:bang` |
| `:state` | what the box kept last time (nil at first) |
| `:args` | the arguments written in the box text |
| `:at` | the time of the message on the audio clock |
| `:data` | what the box keeps in the work (its `:model`) |
| `:hand` | true when a person gave it to this very box (a press on it, the REPL), and no line brought it |

…and returns a map with any of:

| key | what it does |
|---|---|
| `:out [[outlet value] …]` | sends values out, in this order |
| `:state x` | keeps `x` for the next message |
| `:later [[at inlet value] …]` | schedules messages to itself in the future |
| `:effects [[k x] …]` | effects on its audio node, a task (`:tasks`), `[:keep d]`, or `[:print x]` |
| `:show v` | what the box shows (a number box displays it; an own view draws it) |

When the box's text changes while it sounds (a number dragged with ⌥, the field, the REPL), the engine forgets its
state, unless the component has `:retext (fn [{:keys [state args was at]}] new-state)`: then it keeps going from what
it held, with its new arguments (a `ramp` keeps where it is on its way, a `metro` its ticking); `was` holds the arguments
before. It may also answer as `:receive` does, `{:state … :show … :out … :later …}`, to show the change, send it again (a
`euclid` that had sent its rhythm) or ask for its next moment again (a `player` at another tempo).
The same happens when the text changes with ⌘Z, with a moment of the history or from someone else in the room.

## 3. Declared arguments

Write the arguments as a section instead of parsing the text yourself:

```clojure
 :args [[:factor 2]]
```

Now `twice 3` gives `(:args m)` = `{:factor 3}`, and `twice` alone gives `{:factor 2}`. The kind of
the default decides how the words of the box fill each argument:

- a **number**, or the key of an earlier argument (`[:initial :min]`), takes the next number;
- `true` / `false` is a **flag**, on when its own name is written (`[:log false]` ↔ `knob 20 20000 log`);
- anything else (`nil`, a string) takes the next free **word**, as a keyword (`[:name nil]` ↔ `knob 0 1 cutoff`).

## 4. A view of its own

A component can be drawn in the patch and respond to dragging. The view is **data**: a list of
shapes in box coordinates, not HTML. The values that change are **holes**, keywords that start with
`$`, and `:derive` gives their values. Its colours and strokes follow [How the interface looks](interface.md):
use the named colours (`--accent`, `--ghost`, `--kairos`…), and keep a dashed stroke for what is not written yet.

```clojure
 :size [72 78]
 :derive (fn [{:keys [shown args]}] {:angle … :label …})
 :view [[:arc  {:cx 36 :cy 33 :r 23 :from -135 :to :$angle :stroke :accent :weight 5}]
        [:text {:x 36 :y 72 :anchor :middle} :$label]]
```

Shapes: `:rect` `:circle` `:line` `:arc` `:needle` `:path` `:text`, `:curve` (a smooth path through
`:points`) and `:group` (`[:group {:x :y :rotate :scale} [shapes …]]`, shapes moved, turned and scaled
together), and `:image` (`[:image {:x :y :w :h :src "data:image/png;base64,…"}]`: a picture made in the page,
such as a spectrogram, painted in a palette colour where it is opaque, for what would take too many shapes).
Colours come from a palette that follows the light or dark theme: `:ink` `:soft` `:accent`
`:kairos` `:bg` `:grid`, in `:stroke` and `:fill`; `:weight` is the line width and `:opacity` (0…1)
makes any shape lighter. Holes can also name an argument (`:$min`) or `:shown`, `:w`, `:h`.

A shape with **`:hit k`** can be pressed: the `:gesture` of the box receives `:hit k` (the shape on top
under the press, or the group with `:hit` that holds it), so a view can have parts to click — the nodes of
the Tonnetz in `@kairotic/theory`, the shapes of a `draw` box.

`:shown` is the last thing the box returned as `:show`. `:gesture` turns a drag into a value:

```clojure
 :gesture (fn [{:keys [start dy fine]}] …)   ; start = what was shown on press, dy since the press
```

The value goes to the box's own inlet 0 while you drag. When you let go, `:gesture` is called once
more with `:up true`, and what it returns is written in the history as `(send! :bN value)`. A gesture
that ignores `:up` (a knob) repeats its last value; one that needs press and release (a keyboard)
returns a release message, so the history and the other people in a room never keep a note held.

With **`:on-press true`** the gesture is a button's: it is called once, on press, and what it returns is sent
there and then, with no drag; it receives `:alt true` while ⌥ (Alt) is held, for what a part can show besides. If `:receive` answers `:show k`, the part with `:hit k` flashes
(the `buttons` box). Without a `:gesture`, a press sends the box a `:bang` (`quantize`, `sample`).

A box with a `:gesture` or `:on-press` has a grey grip on its left, to be moved by. One with neither is only
looked at: it has no grip and is dragged from anywhere.

For views that are hard to express as a template there is an escape hatch, `:draw (fn [m] shapes)`.

## 5. Sections

Put the sections in this order, with a comment line before each one:

```clojure
;; knob · a rotary control with its own view in the patch
{;; ── about ──
 :class "knob" :license "MPL-2.0" :doc "…" :usage "knob [min max initial] [log] [name]"
 :io [1 1] :size [72 78]

 ;; ── arguments ──
 :args [[:min 0] [:max 1] [:initial :min] [:log false] [:name nil]]

 ;; ── logic ──
 :receive (fn [m] …)
 :gesture (fn [m] …)
 :derive  (fn [m] …)

 ;; ── view ──
 :view [[:arc …] [:circle …] [:needle …] [:text … :$label]]}
```

Only the logic is code; the rest is data that can be read, checked and changed without running
anything. Read the whole [knob](../packages/controls/src/knob.cljs) (in `@kairotic/controls`).

Helpers available in the logic come from the **Kairotic API**, `api/…`: `api/clamp`, `api/nice` (sensible rounding), `api/num-of`,
`api/to-unit` and `api/from-unit` (a value ⇄ 0…1, linear or logarithmic), `api/padded` (the numbers
of a box text with defaults), and for audio `api/stereo-outlets`, `api/worklet-node` (an
AudioWorklet whose JavaScript travels inside the component) and `api/param`. The API has a version
(`api/version`): a package declares the one it was written for, and the core only breaks it with a
new major version. See [`core/kairotic/api.cljs`](../core/kairotic/api.cljs).

**From the sound back to the messages.** An audio node cannot send messages: it *reports* what it
finds to its own box with `(api/report! (:id b) value at)` (`b` is the box its `:create` got, `at` the
time of the sound), and the box's `:receive` gets it on inlet `:audio`, where it decides what to send,
show and keep, as with any other message. To listen to a signal, `(api/tap ac opts on-block)` gives a
worklet that hands it over every `:hop` samples, as `:frames` (the samples), a `:summary` (last value,
rms, peak) or a `:trace` (min and max per column, steady on a zero crossing, for a picture); the loops
over samples run in the worklet. `api/retap` changes its sizes and `api/db` turns a level into
decibels. Read [`snapshot~` and `scope~`](../core/kairotic/input.cljs). For the form of what arrives, `api/ssm`,
`api/novelty`, `api/novelty-at` (one frame of a stream), `api/beat-spectrum`, `api/periods` and `api/boundaries`
(read [`form~`](../packages/analysis/src/form.cljs)). A tap made with
`:active false` hands nothing until `(api/retap w {:active true})`, and `{:flush true}` hands at once
what was heard since its last block; `(api/effect! id [k x])` asks the page for an effect of the box
even when the engine has just stopped — [`sample`](../core/kairotic/sounds.cljs) records that way.

**From outside: tasks.** `:receive` never touches the network, a file or a timer of its own. What a box
needs from outside is a **task**: the component declares `:tasks {:get (fn [x box] promise)}` (impure,
like `:audio`), its `:receive` asks for one with the effect `[:get x]`, and the engine runs it — with or
without ▶ — and gives the outcome back to the same box on inlet `:task`, as
`{:task :get :arg x :value v}` or `{:task :get :arg x :error "…"}`. There, as with any message, the
box decides what to send, show and keep. The `box` a task gets carries `:wired`, what its outlets reach
(`[{:outlet 0 :inlet 0 :id :b4 :class "faust~" :data {…}} …]`): [`realize~`](../packages/analysis/src/realize.cljs)
learns the `faust~` it drives that way. Compare `:arg` with the request `:state` is waiting for, so a
late answer to an older request is dropped. What a task finds lives in this tab, like what is sounding;
to make it part of the work, return the effect `[:keep d]`: `d` becomes the data of the box (its
`:model` `:load` reads it) as a gesture of the history — the same for everyone in a room, and going
back in the history does not ask again. `api/http-get` makes the request (JSON as EDN, text or EDN, with
reasons in words when it fails) and `api/url-of` reads a URL from a message, `github:owner/repo/path`
included. Read [`fetch`](../packages/data/src/fetch.cljs) (in `@kairotic/data`).

**What is pressed: kept too.** ■ empties the `:state` of every box, so what a person chooses in one (a row, a level, a
part fixed) belongs in its data, and not only there. When `:hand` is true and the choice changed, return the effect
`[:keep d :hand]`: one step of the history a press, which ⌘Z undoes. What comes by a line is played and not written, as with
a knob. When `:state` is nil, or a new tree arrives, start from `:data`; keep with the choice what it was made for, so that
it is not applied to something else. With `:on-data true` in the component, its data changing (⌘Z, a moment of the
history, someone else in the room) arrives on inlet `:data`, to go to what they say now; compare it first with what the box
holds, for its own presses come back too. Read [`cac`](../packages/cac/src/cac.cljs) (`keeps`, `kept-of`).

## 5½. The same value twice

A box can receive the same value again: data boxes (a `tree`) send what they hold again after ■, when
a line toward the box is new or a box before it changed, and when someone else's gesture reaches it in
a room. Receiving it again must change **nothing that is going on**: a player does not start over, an
accumulator does not count it twice, a learner does not learn it twice. Compare the value with what
`:state` already keeps and, if it is the same, return the state as it is:

```clojure
(cond (= value (:last state)) {:state state}          ; the same again: nothing changes
      …)
```

A class can be a data box of its own, as `tree` is: with **`:sends (fn [box] value)`** the page sends
that value out of outlet 0 whenever the text or the data of the box changes, and again toward a new line
or a box after it that changed (`box` is `{:id :text :args :data :state}`; return nil while it is not ready,
such as a source still compiling). `pbind` and `pattern` (in
[`@kairotic/patterns`](../packages/patterns/README.md)) send their pattern this way. If
its source gives it inlets (`pbind`'s holes), **`:inlet-names (fn [box] names)`** says the names of those from 1 on: they
are shown on hover, and the wires follow them when the source changes.

## 6. A component made of a patch

Not every class needs code. A **sub-patch** is a `patch` box: select it and press ⌘/Ctrl+↓ to go
inside (or `(enter :b5)`), and Esc or ⌘/Ctrl+↑ (`(up)`) to come back. Inside, `inlet` / `outlet` (messages) and `inlet~` /
`outlet~` (audio) boxes are its ports, numbered from left to right. In code it reads:

```clojure
(box :b5 "patch voice" 40 360)
(inside :b5
  (box :b1 "inlet" 20 20)
  (box :b2 "synth~" 20 80)
  (box :b3 "outlet~" 20 140)
  (connect :b1 0 :b2 0)
  (connect :b2 0 :b3 0))
```

`(abstract :b5 "voice")` turns it into a class: a `component` box with a `:patch` instead of
`:receive`, and `:b5` becomes an instance. In the texts inside, `$1 $2 …` take the words written
after the class name:

```clojure
{:class "detune"
 :doc "Multiplies every frequency by a ratio ($1)."
 :usage "detune ratio"
 :patch {:boxes {:b1 {:text "inlet" :x 20 :y 20}
                 :b2 {:text "* $1" :x 20 :y 70}
                 :b3 {:text "outlet" :x 20 :y 120}}
         :lines [[:b1 0 :b2 0] [:b2 0 :b3 0]]}}
```

`detune 1.5` is then a fifth above. The engine replaces every sub-patch by its boxes (`:b5.b2`…),
so they cost nothing at run time.

### Seen from outside: panels

Mark boxes inside a sub-patch with `(present :b4 x y)` (or just `(present :b4)`) and the sub-patch is
drawn from outside as a **panel** of them, like a bpatcher in Max: its knobs can be played without
opening it. This also works for abstractions, since `:present` travels inside `:patch`. In the work
itself, the presented boxes make up the **presentation**: press *Present* (or `(presentation true)`)
to see only them, where the performer needs them. Moving a box there changes its presentation place,
not its place in the patch.

## 6½. Asking Claude to write it

The **Claude** tab (or `(ask-component "…")` in the REPL) writes a component from a
description. Claude reads this same contract, the API and real components as examples, and before it
answers it tries what it wrote with the page's tools: it evaluates and validates it, sends it
messages and draws its view. The result is an ordinary `component` box, with a header saying it was
written with Claude and what was asked; edit it like any other. With a component chosen in the Components tab (a click on its row), or
open in the code window, "change the selected component" asks for a change to it instead. It runs on the Claude account of
whoever uses the page, who is asked for permission the first time.

It can also write Faust (it compiles it to check it), abstractions with `faust~` boxes
and knobs, and bpatchers (abstractions whose presented boxes make the panel of every instance), and a
package when it needs several definitions together. It reads examples from the
[catalog](../examples/README.md), which is how we teach it new kinds of components.

## 6¾. Its help

The Help tab (or **?** on a selected box) shows what a class does port by port, with a
help patch that opens as a lesson. A component brings its own with `:help`:

```clojure
:help {:inlets  ["a number: the frequency in Hz" "the depth, 0…1"]   ; one line per inlet, from 0
       :outlets ["the signal"]
       :messages [["bang" "starts again"]]
       :example "(box :b1 \"wobble~ 4\" 40 30)\n(box :b2 \"dac~\" 40 90)\n(connect :b1 0 :b2 0)"
       :try "Press ▶ and change the rate."
       :see ["osc~" "gain~"]}
```

The example is patch code, one gesture per line: opening the help patch makes them one by one.

A box with many options can also carry `:about` — an introduction in short paragraphs (`**bold**`, `` `code` ``),
shown first, with its whole `:doc` folded below it — and `:args`, what each of its declared arguments does, in
order: `[[:rate "how many wobbles a second"] [:depth "0…1"]]`, the third column of its Arguments table.

## 7. Sharing it

- **In the work:** the `component` box travels with the work and its history (it is part of the
  work's code, `(box :bN "component" 0 0)` and `(code :bN …)`, though the patch does not draw it).
- **In the library of the space:** `(publish :bN)` and, in another work, `(use! "class")`.
- **On npm:** publish a module that exports the component (`export default {class, version, author,
  license, doc, source}`, the format [`packages/build.mjs`](../packages/build.mjs) writes); anyone can
  then `(import! "npm:<your-package>@x.y.z/dist/<name>.mjs")`.
- **In an official package**: add it to `packages/<category>/src/` (see
  [`packages/`](../packages/README.md)). A package travels as one `component` box, and writing one of
  its classes in a work brings it in.

Importing always **copies** the definition into a `component` box of the work, with a header that
says where it came from and under which licence: the work stays complete and sounds the same even
if the package changes later.
