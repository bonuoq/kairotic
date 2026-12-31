# Guide

*[Leer en castellano](guide.es.md)* · [Documentation](README.md)

Kairotic is a patcher of music — boxes joined by lines, as in Max or Pure Data — where **the patch
and its code are the same work**, and every gesture stays in a history you can travel, branch and
share. This guide walks through the interface; [Concepts](concepts.md) explains what is behind it.

## 1. Open a work

Open [the app](https://bonuoq.github.io/kairotic/) (or the Kairotic artifact inside claude.ai). The
**Sessions** window offers three ways in:

- **Solo** — your own works, saved (in claude.ai, in your account; on Pages, encrypted in your browser).
- **Shared rooms** — a work that everyone in the room edits at the same time, each gesture in the same
  history.
- **Try locally, without saving** — a patch to play with; nothing is kept.

A solo work can be copied into a room and a room into a solo work (with its history). **Sessions**, in the
menu ☰ at the top left, beside the logo, brings this window back (the menu also has Share/Export, the work as a file, Feedback and
the keys and gestures).

**Archive.** The database was renewed after 0.3.0 (discussion #382). The works made before it stay where they
were, read only, under **Archive** in the same window: **Open** lets you travel a work's history and download it
as a .kairotic, and **Bring into the new base** makes a copy of it, with its whole history, that you can change.

**Sharing the history of your works.** Kairotic can learn to propose gestures from the histories of real works
(Study 84, #172). Whether yours take part is up to you, and it is off until you say yes: the checkbox in the
Sessions window decides it for the works you create from then on, and each work's row has its own. Only the
gestures would be shared (which boxes, how they are connected, which values): never the sound recorded, names or
positions; in a room, only the gestures of whoever said yes. They are given under
[CC0](https://creativecommons.org/publicdomain/zero/1.0/). Your answer is kept in the work, with when you gave it;
for now nothing leaves your browser. The window speaks English or Spanish: **ES · EN**, at its top, changes it.

On Pages, rooms sync through a **relay**. **Relay**, in the same window, shows the ones in use and
whether they answer; a community can run its own (`npx @kairotic/relay`) and choose it there, and the
links you share carry it. See [Kairotic Pages](pages.md).

## 2. Make a patch

- **Create a box**: double-click an empty place, write its text — the class and its arguments, such as
  `osc~ 440` — and press Enter. Classes ending in `~` are sound. While you write the class, a menu offers
  the ones that match, each with where it comes from (the core, a package, clojure.core) and what it does: ↑ ↓
  choose, Tab or Enter take one (or a click), and then it shows the arguments it expects. Writing a class of an
  official package brings the package into the work. The **?** of each one, or F1 (Ctrl/⌘ + ?) in the field,
  opens its help, with the field still open.
- **Connect**: drag from an outlet (the small marks under a box) to an inlet (above another box). You need
  not hit the mark: near an outlet it lights up and the pointer becomes a cross, and a wire dropped on a
  box, or just above one of its inlets, lands on the nearest inlet. Wires are curves, here and in the
  patch of a `faust~`, which works the same way.
- **Ids**: every box has an id (`:b7`), which code, the REPL and Room messages name it by. It shows over the
  box's top right corner when the box is hovered or selected; **I** shows them all. **`(`** on the patch opens
  a line of the REPL there (as the field of a new box does when what you write starts with `(`), with the same
  editor as the REPL — completion, brackets closed: Enter runs it once its brackets are balanced and shows
  what it gave below, ↑ ↓ go through the REPL's history, Esc closes it. While a line of code
  waits for a box — the REPL, the Code tab, that line, a Room message — after a space, `(` `[` `{` or `:`
  (`@` in a message), a click on a box writes its id there instead of selecting it, as a click on a cell does
  in a spreadsheet formula: `(connect ` click, `0 ` click, `0)`.
- **The Code tab and the patch**: selecting boxes marks their lines in the Code tab (their box, lines, data…)
  and scrolls to them; putting the cursor on a line of a box selects that box (both boxes, on a `connect`).
  Lines longer than 160 characters — the source of a code box, a buffer kept as data — are folded after
  their beginning, saying how many characters they hide; a click shows them, and they stay shown.
- **Boxes over one another**: a box's real size is only known once it is drawn (a `faust~` grows with its
  sliders, a score with its notation). `(overlaps)` lists the boxes that cover each other, and `(tidy)` moves
  boxes down until none does, in their columns, as one event.
- **Probes on wires**: ⌘/Ctrl+click a wire (or `(probe :b1 0 :b2 0)`) and it shows, at its middle, the last
  value that went along it, flashing when one passes, and how many a second when they come often. Again takes it
  away; `(unprobe-all!)` takes them all. Probes are only for this tab: they are not part of the work, its history
  or its code. Wires out of a sub-patch box, and signal wires, show nothing yet.
- **Zoom**: ⌘/Ctrl+wheel or a pinch takes the patch away, to see its shape, or brings it closer, around the pointer; ⇧⌘0
  (Ctrl+Shift+0) shows it whole and, again, goes back; ⌘/Ctrl+0 is 100 %. The buttons in its corner do the same. Boxes are
  edited at any distance, and the zoom is yours, not in the work.
- **The paper has no size of its own**: it grows with the boxes on its four sides, and there is always room around them, also
  above and on the left.
- **Select** a box or a line by clicking it. **⌘/Ctrl+click** a box to edit it below (its arguments,
  and its text). **Delete** removes what is selected.
- **Select several**: ⇧+click adds a box to the selection (or takes it out); a frame drawn from an
  empty place of the paper selects every box it touches (⇧ adds them); ⌘/Ctrl+A selects all. Drag one
  of them and they all move; Delete removes them all.
- **Copy, cut, paste, duplicate**: ⌘/Ctrl+C copies the selected boxes, ⌘/Ctrl+X cuts them, ⌘/Ctrl+V pastes
  them where the pointer is, keeping their layout, and ⌘/Ctrl+D duplicates them a little below and to the
  right (`(duplicate :b3 :b4)` from code). Pasted boxes get new ids and keep their lines among themselves, and
  their lines to boxes that were not copied when those are in the patch. A paste is one event of the
  history. What is copied is the boxes' code, so it can also be pasted in a message or a document; pasting
  reads its last line as data and never runs it.
- **Move** a box by dragging it. Playable boxes — `bang`, `msg`, `number`, knobs — are selected by the
  grey grip on their left; their body is for playing. A box without it is dragged from anywhere.
- **Which box is on top**: boxes are drawn in the order they were made, the newest on top, and the box
  you drag comes to the front, so that what you move is never hidden. That is only how your tab shows them,
  as the selection is: it is not part of the work, its history or its code.
- **Type a value**: double-click a numeric control — a `number`, a knob (or any component that is
  dragged for a number), a slider of a `faust~` box or its value — and write the number: `440`, `-3.5`,
  `0,5`, `3/2`. Enter applies it, as a drag would (a knob keeps it in its text, within its range; a
  slider within its min and max); Esc closes the field and leaves the value as it was. What is not a
  number is refused and the field stays open.
- **Edit a box's text**: double-click it. Code boxes (`faust~`, `script`, `component`, `tree`):
  in the patch they show only the comment their code starts with (`;; …`, `// …`; fn shows its expression; a
  `tree` shows its continuum),
  and a double-click changes their class as on any box. **{ }** in the header, or ⌘/Ctrl+↓ with the box
  selected, opens the **code editor** (⌘/Ctrl+↑ closes it), a window
  you can move by its bar and resize by its corner, with line numbers, automatic indentation, matching
  brackets, structural editing for Clojure (Ctrl+→ / Ctrl+← move over forms, Alt+↑ widens the
  selection), search (Ctrl/⌘+F) and completion. Ctrl/⌘+Enter applies the code and keeps the window
  open; Esc closes it, asking first if something is not applied.

A first patch:

```clojure
(box :b1 "osc~ 440" 40 40)
(box :b2 "gain~ 0.2" 40 100)
(box :b3 "dac~ 1 2" 40 160)
(connect :b1 0 :b2 0)
(connect :b2 0 :b3 0)
(connect :b2 0 :b3 1)
```

You can make it with the mouse, or write it in the **Code** tab (Run · Ctrl+Enter), or in the REPL at
the bottom, one call at a time. The three are the same work: what you draw appears as code, and what
you write appears as boxes.

The Code tab and the REPL use the same code editor as code boxes (brackets that close and match,
completion of the commands). In the REPL, Enter evaluates when every bracket is closed — otherwise it
starts a new line, and ⇧+Enter always does — and ↑ ↓ bring back what you wrote before.

**Live coding in the Code tab** (discussion #407). Ctrl/⌘+Enter applies the whole tab by the difference: what
the code changes becomes one event of the history (the boxes, lines and texts that changed), and what stays the
same stays as it was, in the history and in the sound. **⇧+Enter** evaluates only the selection, or the form the
cursor is in (or the one just before it): calls that make the patch — `box`, `connect`, `text!`, the data of a
box… — change it by the difference too, and a box written again as it was keeps what it keeps; anything else —
`(play)`, `(send! :b3 60)`, `(snapshot)`, a `def` — is a line of the REPL. So a set can be played from the tab
alone, a form at a time:

```clojure
(def o (box "osc~ 220"))      ; ⇧+Enter: a box
(def d (box "dac~ 1 2"))
(connect o 0 d 0)
(play)
(text! o "osc~ 330")          ; the oscillator changes, the sound goes on
```

If the tab held nothing else that was not applied, it is written again from the patch afterwards (the new box as
`(box :b7 "osc~ 220" …)`), the cursor on its line.

**Live**, the third view of the Code tab (beside Work and EDN), is a page of your own that the work never writes
over: names (`def`) and chains stay as you wrote them. ⇧+Enter evaluates the form at the cursor, **Ctrl/⌘+Enter the
block** it is in (the lines between two empty ones), and what was evaluated flashes. It is kept in this browser for
each work, not in the work. **`to`** makes a box below another, fed by it, as one event, and returns its id, so a
chain reads as the signal goes — `(-> (box "osc~ 220") (to "gain~ 0.2") (to "dac~ 1 2"))`, the whole chain one event
when evaluated from the tab; `(to a o "text" i)` chooses the outlet and the inlet, and `(to :b3 :b9)` only connects.

**Only the code.** ‹ under the splitter's › (or **Ctrl/⌘+Shift+L**, also from inside the Live view) hides the patch:
the code takes the whole work, in the Live view, with a larger type for a projected screen. Meanwhile the patch is
not drawn — the sound, the history and the REPL go on — and › brings it back, drawn as it is now. **⇆ work** shows
beside your code the work as data as it is now: what exists and sounds, the patch without the patch.
`(code-only true)`, `(live-mirror true)`.

**Names.** `(box :osc "osc~ 220")` makes a box the code calls `:osc`: evaluated again it is the same box, its text
changed if it changed (`(box :osc "osc~ 330")` changes the oscillator, as one event, and the sound goes on), so a
block can be evaluated as often as you like. The box keeps its id (`:b7`) for the work; the name is one more thing it
keeps, shown beside its id, written in the code as `(name-box :b7 :osc)`, and every command takes it in place of the
id: `(connect :osc 0 :out 0)`, `(text! :osc "osc~ 440")`, `(send! :osc 220)`, `(-> :osc (to "dac~ 1 2"))`. A name is one
box's: `(name-box :b9 :osc)` gives it to another; `(name-box :b9 nil)` takes it away. `to` takes a name too, for the box
it makes: `(-> (box :osc "osc~ 220") (to :amp "gain~ 0.2") (to :out "dac~ 1 2"))` can be evaluated again and again —
only what changed changes, and a named box you moved by hand stays where you put it. `(to a o :amp "text" i)` for
other ports. A chain (`->`, `doto`) evaluated from the tab owns the lines it wrote: evaluated again, it takes away
those it no longer writes — put `(to :half "gain~ 0.5")` between `:osc` and `:amp` and the old line `:osc` → `:amp` goes,
in the same event. A chain is known by the box it starts from; lines made otherwise stay. What each chain wrote is kept
in this browser for each work.

**A patch as data.** In live code a patch is written as plain EDN — which Clojure's reader, clj-kondo and any editor
read — made by any code and played as a value. A box is a vector of its class and arguments, as hiccup writes a tag:
`[:mtof]`, `[:gain- 0.2]`, `[:map 'inc]`. A class with `~` is written with `-` (`[:osc- 220]` is the box `osc~ 220`),
since Clojure's reader reads `~` as unquote; a class whose own name ends in `-` (`-`, `!-`) stays itself, and a string
works too (`["osc~" 220]`).

```clojure
[:=> {:osc [:osc- 220]} [:gain- 0.2] [:_ :_] [:dac- 1 2]]
(=> {:osc [:osc- 220]} [:gain- 0.2] [:_ :_] [:dac- 1 2])   ; the same
```

The Live view plays the value of each form it evaluates when it is a patch as data — a chain or voices —, and
`(play value)` plays it anywhere (the REPL, a function), starting the engine if it is not running. Nothing else has an
effect: `=>` is a pure function that writes `[:=> …]`, so chains nest, and are kept, made and joined as any value —
`(def lead (=> …))`, `(for …)`, `(assoc voices :bass (=> …))`.

A chain is in series, each element fed by the one before. A vector that is not a box is in parallel — after one wire every
element is fed by it, after as many wires as it has elements each by its own —, `:_` is a wire that goes on, and a box
after several wires takes them on its inlets 0, 1… (the grammar of Faust's `:`, `,` and `<:`). A map names a box:
`{:osc [:osc- 220]}` is the box called `:osc`, the same box each time it is evaluated; `:osc` alone is that box;
`[:to o box i]` chooses the ports; a chain inside another, `(=> …)` or `[:=> …]`, goes on in it. Arguments are values, so they can be computed
(`[:osc- (* 2 110)]`) and a sequence is spliced: `[:=> :osc (for [g [0.1 0.2]] [:gain- g])]`.

**Arguments that are boxes.** An argument can be a part of the patch instead of a value — a box, a chain, or a box
named by a map —: it is made and feeds the inlet that argument sets, so a patch reads as an expression.

```clojure
(=> [:osc- (=> [:loadbang] [:metro 250] [:counter 1 72 60] [:mtof])]
    [:gain- 0.2] [:_ :_] [:dac- 1 2])
```

The chain of `metro`, `counter` and `mtof` plays the frequency of `osc~`. An argument sets the inlet after the left one,
as in Pd and Max (`[:gain- [:adsr- …]]` is the factor of `gain~`), unless the class says another (`osc~`, `phasor~` and
`sig~` set their left inlet); it is not written in the box's text, and `0` holds its place if values follow it. A
keyword stays a value (`[:route :a :b]`).

**Faust as data.** `[:faust- …]` is a `faust~` box whose code the same grammar writes: its arguments are a chain of
Faust's own elements, and they are its `process`.

```clojure
(=> [:faust- [:os.osc (=> [:os.osc 5] [:* 10] [:+ 440])] [:* 0.1]]
    [:_ :_] [:dac- 1 2])
;; process = os.osc((os.osc(5) : *(10) : +(440))) : *(0.1);
```

A box is a Faust function with its first arguments given — `[:fi.lowpass 2 800]` is `fi.lowpass(2, 800)`, the rest of
its arguments its inputs —; a chain is `:` (`<:` before a vector, `:>` after one, so `[:_ :_]` splits a signal as in
the patch); a vector that is not a box is `,`; `:_` is `_` and `:!` is `!`; a number is a constant signal, a string is
Faust code as it is, and an argument can be a signal itself, as the vibrato above. `[:hslider "freq" 220 50 2000 1]` is
a control: `[:freq 440]` to the box sets it. Evaluated again, the box's code is written only if it changed (and
compiled again). `(faust-code …)` gives the code, and the box's window shows it as a patch of Faust's elements too.

Names work as in the patch: `{:lfo [:os.osc 5]}` defines `lfo = os.osc(5);` once, and `:lfo` is it again after —
a signal used in two places. `[:rec a b]` is Faust's `a ~ b`, a feedback loop: `[:rec [:+] [:* 0.99]]`. A first map
of options makes the box polyphonic: `{:nvoices 8}` declares the voices, and `:freq`, `:gain` and `:gate` are each
voice's own (the sliders and button Faust's allocator sets note by note); `:effect` is applied once to their sum. With a
`player`, which leaves the Hz and the voice ids together, a pattern plays it:

```clojure
(=> [:loadbang] [:msg :start]
    [:player 120 [:pbind 7 'loop {:degree #pat/shuffle [0 2 4 7] :dur [0.5 0.5 1]}]]
    [:faust- {:nvoices 8 :effect [:ef.echo 1 0.33 0.45]}
             [:os.sawtooth :freq] [:* :gain] [:* [:en.adsr 0.01 0.2 0.6 0.4 :gate]] [:* 0.1]]
    [:_ :_] [:dac- 1 2])
```

**Patterns as data.** A box that keeps a source takes it as its last argument: a map for a `pbind` (and for any box
of a package not loaded yet), a string for a code box (`pattern`). A `script` takes its function written as code,
`[:script (fn [m] {:out [[0 (* 2 (:value m))]]})]`, as the Code tab writes it too (`(code :b3 (fn [m] …))`): its
numbers can then be ⌥+dragged here and in its code window, heard while they move. A string still works. The generators of `@kairotic/patterns`
are written in live code as in a pbind — `#pat/shuffle`, `#pat/euclid`, `#pat/necklace`… —, read as values that print
as they were written. A `player` takes a pattern nested in it on its right inlet, and leaves the Hz and the voice ids
together, for a `synth~` or a polyphonic `faust~` (a `keyboard` too):

```clojure
(=> [:loadbang] [:msg :start]
    [:player 120 [:pbind 7 'loop {:degree #pat/shuffle [0 2 4 7] :dur #pat/euclid [5 8] :octave [4 5]}]]
    [:synth-] [:_ :_] [:dac- 1 2])
```

Evaluated again, the pbind's source is written only if it changed (one event). For a change while it plays, without
writing the box, send it a message: `(send! :lead [:set :dur [0.25 0.25 0.5]])`.

**Voices.** A map of chains plays voices, each known by its key, as `d1` in Tidal:

```clojure
{:frame {:mic [:adc- 1] :out [:dac- 1 2]}
 :lead  (=> [:gendy- 110] #_[:gain- 0.5] [:gain- 0.2] [:_ :_] :out)
 :echo  (=> :mic [:gain- 0.3] [:_ :_] :out)}
```

Evaluated again, a voice changes only what changed; a voice taken out of the map stops (its boxes and wires go);
`:frame` holds the boxes every voice uses — the ins and outs of the set (`adc~`, `dac~`, a `knob`), or the `inlet~` and
`outlet~` of a line used as a sub-patch — made once and never taken away by a voice. `#_` before a box leaves it out:
evaluated again, the chain goes round it. `(play {})` stops every voice.

A chain owns the boxes and wires it made: evaluated again, each box takes the box it made before with the same class
(its text changed if it changed, the sound going on), a box put in is the only new one, and a box or a wire it no longer
writes is taken away. A chain is known by its voice's key, or by its first box's name, or else by its classes; named
boxes are never taken away so. What each chain made is kept in this browser for each work. `(-> :osc (to :amp
"gain~ 0.2"))` is still Clojure's own `->` with `to`, as the Code tab writes the work.



**Functions as boxes.** A box named after a pure function of `clojure.core` (or `clojure.string`, as
`str/…`) is that function, with no component to write: its other words are its arguments, read as EDN,
and the message that arrives goes last, as with `->>`. `%` puts it elsewhere. The text reads as Clojure,
the inlets as Max: wherever `%` is written, the message is always the **left inlet, the only hot one**;
the other arguments have an inlet each on the right, in the order they are written, which replaces them
without sending. A bang on the left sends again with the last message; a result that is `nil` sends
nothing. When what came on the left is a collection (a list, a vector, a map), a new argument on the right makes
it again at once: `conj % 0` sends as soon as the 0 changes, `+` after a number does not.

| box | message | sends | inlets |
|---|---|---|---|
| `into [440]` | `[1 2]` | `[440 1 2]` | the message · `[440]` |
| `conj % 440` | `[1 2]` | `[1 2 440]` | the message · `440` |
| `vector % 0 0` | `1` | `[1 0 0]` | the message · `0` · `0` (a *pack*) |
| `hash-map :freq % :amp 0.5` | `440` | `{:freq 440 :amp 0.5}` | the message · `:freq` · `:amp` · `0.5` |
| `map inc` | `[1 2]` | `[2 3]` | the message · `inc` |
| `str/upper-case` | `"do"` | `"DO"` | the message |

Only pure functions are there (`map`, `filter`, `take`, `assoc`, `sort`, `frequencies`…), so these boxes
are safe in a shared room; a class with the same name (`+`, `print`) comes first.

**Data as functions.** As in Clojure, a keyword, a set or a map written first is a function too, and
the message goes first, `(:freq msg)`:

| box | message | sends |
|---|---|---|
| `:freq` | `{:freq 440 :amp 1}` | `440` — a field of an event |
| `:freq 220` | `{:amp 1}` | `220` — the default, which has an inlet |
| `#{60 64 67}` | `64` · `62` | `64` · nothing — a filter |
| `{60 :c 64 :e}` | `64` | `:e` — a table |

**Every inlet hot: `^:hot`.** Written before the class, as Clojure writes metadata, `^:hot` makes a new
argument send at once with the last message (`nil` before the first one), like `pak` in Max:
`^:hot vector % 0 0`. It works in any box, not only these: `^:hot + 5` adds the new number to the last one
at once. Orders such as `:clear` are not sent again.

**Over a stream: `xf/`.** `xf/` before a function makes its *transducer* a box with memory: it goes
through the messages that arrive one by one, not through a collection, and what it lets through goes out
one message at a time.

| box | does |
|---|---|
| `xf/partition-all 4` | collects 4 messages and sends them as a vector |
| `xf/partition 4 1` | the last 4 at every message (a sliding window) |
| `xf/dedupe` | lets a message through only when it changes |
| `xf/take 1` | the first message only (a bang is a message too) |
| `xf/filter odd?`, `xf/map inc`, `xf/mapcat reverse`… | as in Clojure, message by message |

`:flush` completes it (`partition-all` sends what it holds) and starts again, `:clear` starts again
without sending, and a new argument on the right starts again too. The help of each of these boxes (**?**)
links to its page at [clojuredocs.org](https://clojuredocs.org) and to the reference at
[clojure.org](https://clojure.org/reference/transducers).

**Choosing a way: `dispatch`.** `dispatch n` sends what arrives on the left by one of its n outlets, numbered
from 0 as every port is. The right inlet chooses: `msg 1` (outlet 1), `msg nil` or `msg false` (closed:
nothing goes out), `msg true` (outlet 0, so `dispatch 1` is a gate that opens and closes). A function chooses
for each message, and nil lets it through nowhere: a map `{60 0 64 1}`, a keyword `:to` (the way written in
the event), a name or a form (`even?`, `(comp …)`); a set lets its members through outlet 0. The selector
can be written after n: `dispatch 2 {60 0 64 1}`. It is named after the *dispatch function* of
Clojure's multimethods, which looks at a value and chooses where it goes.

**Functions through the wires.** A function travels as its form, EDN data. `comp`, `partial`, `juxt`,
`complement`, `fnil`, `constantly`, `every-pred` and `some-fn` are boxes that send one on a bang:
`comp inc (partial * 2)` sends `(comp inc (partial * 2))`. Wherever a box takes an argument, a name or such
a form *is* that function, so a form sent into the inlet of `inc` in `map inc` changes the function live
(`xf/filter odd?`, `sort-by :freq` likewise). Forms can also be written in a box and nest:
`map (partial * 2)`, `map (juxt inc dec)`. With `%`, a builder takes the function that arrives:
`comp % inc`. Only these pure functions (and `+ - * /`) are ever made from a form, and each browser
rebuilds it from them, so it is as safe in a shared room as any argument; a name it does not know (or a
call such as `(inc 1)` in place of a function) is not sent and is written in the REPL. To send a function
by its name, a `msg` with the name: `msg inc` (a keyword, `msg :inc`, stays a keyword: a key, and a
function by itself).

### What may come next: futuribles from an outlet

`(futures :b3 0)` lists what may follow outlet 0 of box `:b3`: the boxes the tutorials and the help patches wired
from that outlet of that class, the likeliest first, each with its **why**. The why says what the box does, how
many times the corpus did it ("after osc~'s outlet 0: 11 of 14 times"), and what it implies ("a signal: to hear
it, it goes on to dac~"). Each also has its **tail**: the box that came after it most often.
`(offer-futures! :b3 0)` shows them as **ghosts**: new boxes under it, each wired from that outlet, seen but not
played, and not in the history; under each, fainter, its tail. ✓ keep on one (or `(keep! :bN)`) writes it with its
wire, as one event, and the others go, leaving its tail a ghost still; keeping a tail keeps its box too. ✕ or
`(discard!)` forgets them. The counts come from Study 84 (discussion #172); measured there,
leaving each source out, the right box comes first 45 % of the time and among five 69 %.

**With the mouse: ⌥/Alt+drag from an outlet.** The futuribles of that outlet appear under its box as you press,
dashed, each with its why under it (all of it in its tooltip). Let go on one and it is written with its wire, as one
event; let go on an inlet of a box that is there and it is a plain wire, the futuribles gone; let go on the paper and
they stay, with ✓ ✕ beside each, until you keep one or press **Esc**, which forgets them. ⌘/Ctrl+drag from an outlet
is still the field where you write the box yourself: ⌥ shows alternatives, ⌘ is your order.

**With the keys**, as in the suggestions of the field of a new box: while futuribles are on screen, **← →** go from
one to the next, **↓** goes down to the tail of the one chosen and **↑** back up; the one chosen is outlined and shows
all of its why. **Enter** keeps it; **Tab** keeps it, or the first if none is chosen; **Esc** lets go of the one
chosen, and a second Esc forgets them all. A click on a futurible chooses it too.

**Asking for them with the keys.** With a box selected, **⌥+Enter** shows the futuribles of its first outlet, and
**⌥+→ / ⌥+←** those of the next or the previous outlet. **⇧⌥+Enter** is the single handle: the futuribles of the box
from whichever of its outlets, each wired from the outlet the corpus used for it and saying which (`out 1 · …`).
In the REPL, `(offer-handle! :b3)`. Measured in Study 84, the handle finds the right outlet and box among five 65 %
of the time, against 70 % when the outlet is given.

## 3. Sound and time

- **▶** (or the space bar) starts the sound and time: audio, `metro`, `ramp`, `loadbang`, `mt play`.
  The first ▶ also asks the browser for permission to play sound.
- **■** silences and brings every box back to its initial state.
- **`print`** writes what reaches it in the REPL, after its label: `print out0` writes `out0: 60` (without
  one, `print: 60`); a string as it is, anything else as EDN. To shape the text, **`format`** before it, as
  Clojure's (Java's printf): `format "%.1f Hz"` sends `"440.1 Hz"`, `apply format "%s Hz · %.1f dB"` fills
  several from a list — `%s`, `%d`, `%.2f`, `%e`, `%x`, widths (`%5.1f`, `%-8s`, `%03d`) and `%%`.
- Messages travel without ▶: a click on a `bang` or a `msg`, a number dragged, a data box that changed.
- A `msg` sends what is written in it, read as in Clojure: numbers (`msg 0 8 4`), **keywords with their
  colon** (`msg :stop`, `msg :rec 4`), **names** (`msg inc`: a function where a box takes one; also free
  text such as a note `e4`, a ratio `6/5`, a URL or an OSC address), `true`, `false`, `nil`, **text
  between quotes as a string** (`msg "https://…/voice.ogg"`, `msg "two words"`) and EDN forms
  (`msg [0 4 7]`, `msg {:freq 440}`), alone or in a list (`msg :url "github:…" 3`). A word without its
  colon is a name, not a keyword: `msg stop` does not stop a `metro`, `msg :stop` does.
- **Stochastic synthesis**: `gendy~ 110` (in `@kairotic/synth`) is an oscillator after Xenakis's GENDY:
  a wave of breakpoints whose amplitudes and durations take random walks cycle after cycle — a pitch
  that drifts, a timbre that keeps changing. `[:x-step 40]` lets the pitch wander, `[:y-step 0.2]` the
  timbre; a signal on its inlet modulates its frequency. Its help patch has four steps.
- **Faust as a patch** (Study 31, `@kairotic/faust-units`): the code of a `faust~` opens beside its box
  with its **patch** on the left, the same code as Faust's own elements — primitives (`+ * ' @ sin
  select2`…), controls (`hslider button`…), library functions (`os.osc fi.lowpass en.adsr`…), `in` and
  `out`. Double-click the paper for a new box (a name, a number, or any Faust expression, kept as a box of
  code), drag from an outlet to an inlet, Delete removes. Editing the patch rewrites the code beside it,
  editing the code redraws the patch; Ctrl/⌘+Enter or Apply applies, as always. A loop must go through the
  one-sample delay `'` (in code, `~`). Code the boxes cannot read still plays, with the patch marked out of
  date. **Patch** in the window's bar hides it. The window opens beside the box, so its parameters stay in
  sight in the patch.
- **A recipe from a sound** (Study 35): **Recipe** in the bar of a `faust~`'s window finds the values of
  its sliders that sound closest to a sound — a sample box of the patch, or a sound file. It plays the code
  offline, a note of one second (a `gate` button, if there is one, held for 0.65 s), many times: random
  settings first, then a search that listens as `features~` does, the pitch heard as `pitch~` hears it
  and held, on a slider called `pitch`, `key`, `note` or `midi` (MIDI) or `freq` (Hz). *quick* plays it
  about 200 times, *careful* about 450; **Stop** stops it. The values found are written in the code, each
  slider starting there: edited, not applied, so Ctrl/⌘+Enter applies them as one event and the box shows
  them in its parameters. **▶ sound** and **▶ found** play the second it listened to and what it found.
  It compares timbres apart from loudness; a log scale where the code says `[scale:log]` helps it.
- **Descriptors as a score: `realize~`** (Study 37, `@kairotic/analysis`): a box before a `faust~` that
  plays it from four descriptors — **loudness** (dB, or a level 0…1 as `features~` sends `rms`),
  **brightness** (the spectral centroid, Hz), **noisiness** (the spectral flatness, 0…1) and **pitch** (Hz as
  `pitch~` sends it, 0 for none; MIDI with `realize~ midi`). The `faust~`'s `pitch` or `freq` slider takes
  the pitch, its `gain` slider the loudness, and its other sliders are set to the settings of that `faust~`
  that sound nearest to the brightness and noisiness written. To know them it **learns** the `faust~` its
  left outlet reaches: when the first values arrive (or on `:learn`, after changing its code) it plays a few
  hundred steady settings offline and listens to them. What comes in can be `features~` and `pitch~` of
  another sound — sing, and a synth follows your loudness, brightness, noisiness and pitch with its own
  sound — or curves drawn on canvases read by `reader~` and `snapshot~`. Its right outlet says how far the
  nearest setting is from what is written (above 1, the `faust~` cannot sound like that: noise as dark as a
  tone, say); a `monitor` shows what is written beside what `features~` hears in the result. It can
  **listen to what it plays**: a `features~ 20` on the `faust~`, its three outlets (rms, centroid, flatness)
  into the last three inlets of `realize~`, and it asks for more where what is heard falls short of what is
  written, little by little, within limits — the loudness then means the level as `features~` hears it.
- **Faust in several voices**: a `faust~` whose source declares `declare options "[nvoices:8]";` is
  polyphonic. Its voice uses `freq`, `gain` and `gate`, set note by note; Hz go to its left inlet and
  voice ids to its right one, as with `synth~` (a `keyboard` 0→0, 1→1, 3→0; `mt play` 0→0, 1→1), in any
  tuning; `effect = …;` in the same source is applied to the sum of the voices. Its help patch shows it.
- **Sound from outside**: `adc~ 1` is the microphone (or an input of the sound card: `adc~ 1 2`). At ▶
  the browser asks for it once; its sound comes as it is, without the processing made for calls.
  `scope~` draws a signal and `snapshot~ 50 db` turns it into numbers (its level), so what is heard can
  drive the patch. Use headphones before sending an `adc~` to `dac~`: it feeds back.
- **Recording**: a `sample` box records what reaches it on `:rec` until `:stop` (or its length:
  `sample 10`), and a `reader~` with the sample on its right plays it at the position on its left, in
  seconds — or, as `reader~ norm`, from 0 to 1: a `phasor~` straight in, with `!/ 1` turning its length (its
  left outlet) into the speed of the phasor~; any other speed plays it faster, slower or backwards. Every
  reader and reader~ reads this way: in the units of its buffer (the X axis of a canvas, the time of a
  canvas hz, seconds), or 0…1 with `norm`. The sound stays in this browser; the work keeps its picture, so a work
  opened elsewhere shows it and says it is not there. `(load-sound! :bN)` brings in a file,
  `(save-sound :bN)` saves it as WAV. A sound **from a URL** — `(load-sound! :bN "https://…/voice.ogg")`,
  a string sent to the sample, or `(sample! :bN {:url "…"})` in the code — is fetched by every browser that
  opens the work, so a shared session or a link has the same sounds everywhere (a URL of another site
  must allow it: CORS). Two sources always work: `github:owner/repo@ref/path.wav`, any file of a public
  GitHub repository, served by jsDelivr (for instance the banks of
  [Dirt-Samples](https://github.com/tidalcycles/Dirt-Samples): `github:tidalcycles/Dirt-Samples@master/bd/BT0A0A7.wav`),
  and `freesound:id`, a sound of [Freesound](https://freesound.org) with your own API key, kept only in
  your browser (`(freesound-key! "…")`, from freesound.org/apiv2/apply). `(sounds "rain" {:max 10})`
  searches Freesound and prints the line that loads each result; a Freesound sound keeps its author and
  licence, and `(credits)` lists them for the work.
- **Listening**: the package `@kairotic/analysis` (it comes into a work when one of its classes is
  written) turns what is heard into data: `pitch~` the pitch by YIN (Hz, and 0 when it stops hearing
  one), `onset~` a bang at each attack, `chroma~` the 12 pitch classes and the strongest one,
  `features~ rms centroid flatness …` descriptors (with Meyda), and `spectrum~` draws the spectrum.
  `monitor 6 rms centroid chroma` draws whatever arrives on its inlets over the last 6 seconds, one lane
  each: numbers as lines, lists (chroma, mfcc) as strips, bangs and words as marks.
  `form~` compares every moment with the others (a self-similarity matrix of a chroma or an mfcc, drawn): a
  bang where a section begins, the period that repeats, and a `[:segment …]` that makes `onset~` start afresh.
  `transcribe` writes what `pitch~` hears into a `canvas hz` — `:rec`, play, `:stop` — as notes at their pitch
  or, with `transcribe 60 glide`, as contours that follow the voice (an `onset~` on its right splits
  repeated notes); a `quantize` box (the canvas hz's
  second outlet on its right inlet, a bang) writes it in measures as a tree, for a `tree` box — with the
  meter, the divisions and the other options you give it, and `:time :track` for a phrase sung freely.
- **Recording a gesture**: `record [lo hi]` writes any stream of numbers into a `canvas` as strokes over
  time — a knob, an envelope (`snapshot~ 50 rms`), a descriptor (`features~ 20 centroid`) —: `:rec`,
  play, `:stop`. A value holds until the next one; the axes follow the take. Edit it like any drawing and
  read it back with `phasor~` → `reader~ norm` as an automation.
- **Recording from a point**: `:rec t` (`msg :rec 4`) on a `sample`, `record` or `transcribe` keeps what
  was there before t (seconds; beats for transcribe) and records from t on, replacing what came after —
  a punch-in. `:ovr t` (`msg :ovr 4`; `:ovr` alone, from 0) overwrites only what the take covers, from t
  to where it stops, and keeps what came after it — a punch-in/out. A canvas takes `[:cut t]`
  for that (everything from t on) and `[:cut t1 t2]` (what is between them; a stroke across is split).
- **A span of time with heads**: a `ring [seconds]` keeps the messages of the last seconds, each at its
  time; its write head goes round as a tape head. A `reader` on its right outlet is a head of its own:
  `reader d 1` follows the ring's head 1 s behind — a canon, a delay; two readers, a canon in three voices;
  `reader d 1 speed 0.5`, an augmentation; at −1 it goes back over what was written. A number on a
  reader's left moves it instead (a ramp, a counter), either way; a move larger than its `jump` is a seek.
  A `writer` (what to write · the ring's buffer · a position) writes where it is, from any source, erasing
  what it passes (or `writer mix`, leaving it); `:rec t` / `:ovr t` send it to t at speed 1. A reader into
  a writer on the same ring is feedback: a round.
- **The same with sound**: `ring~ [seconds]` keeps the last seconds of the sound on its left (with nothing
  there its own head does not write: the ring is what its `writer~`s write). A `reader~` on its right
  outlet without a position signal follows its head: `reader~ d 1` a delay, `reader~ d 1 speed 0.5` an
  octave down and falling behind, `speed -1` backwards; a new `d` (`msg :d 0.25`) glides, the pitch bending,
  or seeks with a crossfade. With a position signal it reads there (seconds; `norm`: 0…1, a `phasor~`). A
  `writer~` (sound · the ring~'s buffer · a position signal) writes as a tape head — `ovr` replaces, silence
  too; `writer~ mix 0.8` adds, keeping what was there times 0.8. Up to 8 heads share the ring~'s one node, so
  a feedback inside it is exact (through other boxes it costs a block of 128 samples). A `faust~` between a
  `reader~` and a `writer~` of the same ring~ (`reader~ → faust~ → writer~`) runs inside the ring's node, one
  sample at a time: the loop stays exact, so a short d with a lowpass in the loop is a plucked string
  (Study 49).

## 4. The history

Every gesture is an event of the history, in the **History** tab of the dock under the work (see below).

- **Ctrl+Z** goes back, **Ctrl+Shift+Z** (or Ctrl+Y) forward; or click any point of the history.
- **The history is drawn folded**: neighbouring changes are one piece that says what it did (*4 boxes, 8 wires*,
  *gain~ 0.2 → 0.8* with its curve). A click opens it on its changes and takes you to its end; another folds it. The
  slider says how far you read from: **every change** (a point each), **by box**, **by type** or from **mark to mark**.
  Only the drawing folds: every change stays, moments keep their numbers and Ctrl+Z goes one change at a time. A
  snapshot is never folded; a branch, another session or ten minutes without a change begin another piece. The shape
  says what changed: ● boxes and wires, ▲ material (notes, code), ▬ a number, ✕ an annotation, ○ where a box is or how
  it is shown, ■ a snapshot, ◆ a merge. From the REPL: `(fold-history :change)`, `:box`, `:type` or `:passage`.
- **Select a box** and its own changes appear under the history, with its numbers as curves; click one to go there.
- Doing something after going back makes a **branch**: nothing is lost.
- **Merge…** brings the events of another branch here, when they do not clash. It is under the History's **⋯**,
  with *Follow the front*, *Simultaneity*, **Release…** and **Forget…**.
- In a room, the gestures of others arrive in the same history; *Follow the front* keeps you at the
  newest point.
- **◆ Snapshot** — `(snapshot)`, or `(snapshot "intro")` with a name — writes a keyframe: a point of
  the history with the work as it is now. It is drawn as a square.

### The history as a database

The work at each point of its history is a value: the events up to there, applied in order (as Datomic's
database is its facts accumulated). Every event keeps its **transaction**: when it was made and where from — a
gesture, the REPL, code (the Code tab or a code window), the Claude tab, an agent box (with its request), a merge, a
take from Perform (and where each of its changes came from then, `:made-via`). A ghost kept says why it was shown and
who proposed it (`:proposed-by`: `:futures`, or the box a tree came from). The history's
tooltips tell it, and the REPL reads it as data (discussion #382).

- `(as-of ["segment" n])` — the work as it was at that point; `(as-of)` where you are.
- `(with "(box \"osc~ 440\" 40 40)")` **tries** a change without making it: `{:db-before :db-after :tx-data}`,
  the work as it would be and the events it would make, with nothing kept. It also tries events
  (`(with [[:move :b3 40 60]])`), at a point of the past (`(with ["segment" n] …)`) or on a patch.
- `(transact! (with …))` makes what was tried, as one change, from the point it was tried at.
- `(tx-at)` — the transaction of the event that leads here: `{:event :kind :author :t :via :box :why}`, where
  `:kind` is `:work`, `:layout` (boxes moved, placed, shown in another view, with another lens or other layers) or `:mark`.
  `:type` says it more closely, and `:types` is the set of all it changed, when it is several things at once:

  | `:type` | What changed |
  | --- | --- |
  | `:structure` | boxes and lines made or taken away, a box of another class |
  | `:material` | the notes of a tree, a stroke, code, a recipe |
  | `:parameter` | a box's arguments, its name, muted or not, the point a line is pinned to |
  | `:annotation` | marks, their layers and projections |
  | `:interface` | where a box is and how it is shown: position, size, view, lens, layers, presentation |
  | `:mark` | a snapshot, a take kept, a merge: a point of the history, not a change of the work |

  They are read from what each event changed, not kept with it, so events made before have them too.
- `(tx-log)` — the transactions from the start to here, a seq to read with Clojure:
  `(filter #(= :agent (:via %)) (tx-log))`, `(remove #(= :layout (:kind %)) (tx-log))`, `(group-by :author (tx-log))`,
  `(filter #(= :structure (:type %)) (tx-log))`, `(filter :proposed-by (tx-log))`.

- `(db)` — the history as a **value**: it does not change when the history grows, so a long query, an agent or Claude
  reads one consistent value. Every function here takes it as its first argument: `(as-of db)`, `(tx-log db)`,
  `(with db …)`, `(datoms db)`.
- `(datoms)` — the **facts** of the history to here, as Datomic's datoms: `{:e :a :v :added}` (an entity — a box by
  its path, `[:b3]`, or `[:b5 :b2]` inside a sub-patch —, an attribute — `:text`, `:x`, `:y`, `:data`, `:line`… —, a
  value, asserted or retracted), each with its transaction. Read from the work before and after every event, so every
  event has them, whatever its form. `(history-of :b3)` — the facts of one box, oldest first.
- Claude, in the Claude tab and in an agent box, reads the history the same way: its `work_history` tool gives the last
  transactions, or a box's facts, from the value the history had when the request began.
- `(schema)` — what the attributes of a tree and the events of the history are, as data: `(schema :tree)`, each
  attribute with its layer (`:performance`, `:analysis`, `:lyrics` — the text a voice sings: `:syl`, `:wordpos`,
  `:con`, `:verses`; none for what is written), which the layers, the code window and the lenses (#380) read; `(schema :events)`, each event with what it changes.

Events made before this have no transaction: they say who made them (their segment's), not when or from where.

In a shared room with a relay, *when* is read from one clock for the whole room: the relay's, as each page reads it
(the same clock the room's talk and tempo use). So every page sees the same newest point of the history and the same
order of the changes in a jam, whatever each machine's clock says. Elsewhere it is this machine's clock.
`(work-clock)` says which one: `{:source :relay :offset … :error …}` or `{:source :local}`.

### Querying the history with Datalog

`(q '[:find … :where …])` asks the history a question in Datalog, the query language of Datomic, and
[DataScript](https://github.com/tonsky/datascript) answers it: it is loaded from the CDN the first time it is needed
(the very first query may answer that it is still loading: ask again a moment later). The history stays what it is;
for each value of it that is queried, DataScript gets an index of it, made once and grown as the history grows.

- `(q query)` where you are; `(q query db)` in a value of the history; `(q query db ["segment" n])` at any point of any
  branch; `(q query (with …))` over a try, as if it had been made. More arguments are the inputs of its `:in`.
- What it can ask, `(schema :history)`: **transactions** (`:tx/via`, `:tx/box`, `:tx/why`, `:tx/proposed-by`, `:tx/made-via`, `:tx/kind`,
  `:tx/type` — one for each thing it changed —, `:tx/op`,
  `:tx/seq`, `:tx/t`, `:tx/author`, `:tx/pos`), the **facts** each one asserted or retracted (`:fact/tx`, `:fact/e` —
  a box by its path, `[:b3]` —, `:fact/a`, `:fact/v`, `:fact/added`), and the **work at that point** (`:box/id`,
  `:box/class`, `:box/text`, `:box/path`, `:box/parent`…; `:line/from`, `:line/outlet`, `:line/to`, `:line/inlet`).
- `(pull '[*] [:box/path [:b3]])` — an entity with its attributes; `(entity e)` is `(pull '[*] e)`.
- A path or a point is compared through `:in`, not written inside a clause: `(q '[:find … :in $ ?e :where [?f :fact/e ?e] …] (db) [:b3])`.
- Claude reads the history the same way: its `work_history` tool also takes a query.
- DataScript comes as soon as the REPL or the Code tab is opened, so the first query usually finds it there.
- What it costs: the index of a value is made the first time it is queried, then kept, and grown with only the new
  events when the history goes on. Measured in the tests' headless Chromium (GitHub Actions, November 2026), on a
  history of one segment over 100 boxes: 300 events, about 40 ms the first time, 2–3 ms again, 11–14 ms after one
  more event; 2000 events, 270 ms the first time, 17 ms again, 20 ms after one more event; 5000 events, about
  0.5 s the first time (measured alone; with the rest of the tests running beside it, about twice as much). (`KAIROTIC_BENCH=1`, or *bench* when the tests workflow is run by hand, runs only these
  measurements, with 2000 and 5000 events.)

Some questions:

```clojure
;; which boxes Claude changed on this branch
(q '[:find [?id ...] :where [?t :tx/via :claude] [?f :fact/tx ?t] [?f :fact/e ?p] [?b :box/path ?p] [?b :box/id ?id]])

;; every text the bass box :b3 has had, in order (the voice it played before it became what it is)
(sort-by first (q '[:find ?s ?v :in $ ?e :where [?f :fact/e ?e] [?f :fact/a :text] [?f :fact/added true]
                                               [?f :fact/v ?v] [?f :fact/tx ?t] [?t :tx/seq ?s]] (db) [:b3]))

;; what agent :b7 did since a point of the history: each change and its request
(q '[:find ?s ?why ?op :in $ ?from :where [?x :tx/pos ?from] [?x :tx/seq ?s0] [?t :tx/box :b7] [?t :tx/seq ?s]
                                         [(>= ?s ?s0)] [?t :tx/why ?why] [?t :tx/op ?op]] (db) ["segment" 12])

;; what feeds the dac~: the boxes wired into it now
(q '[:find [?id ...] :where [?d :box/class "dac~"] [?l :line/to ?d] [?l :line/from ?b] [?b :box/id ?id]])
```

### Lines

A work can have several **lines**: independent histories, each a tab above the patch. The main line
(★) is the work as it always was; the others are studies, sketches, parts — each with its own patch,
its own branches, merges and snapshots.

- **+** makes a new, empty line — `(new-line "sketch")`. Click a tab to put its line on screen —
  `(go-line "sketch")`; each tab comes back at the point where you left it.
- Double-click the tab on screen to rename it — `(rename-line "intro")`; **×** archives it (it is kept,
  with its history, and comes back from *archived* — `(restore-line "sketch")`). `(work-lines)` lists them.
- **Encapsulate** a part of the patch: select its boxes and press **⌘/Ctrl+G** — `(encapsulate "melody")`. They go
  into a new line, used where they were by one box: a `grove @` for music (trees and what transforms or shows them),
  a `lab~ @` for sound, a `patch @` for the rest or a mix. The wires that crossed become its inlets and outlets;
  `adc~` and `dac~` stay in main. The patch then draws one box for that part, which keeps a large work quick.
- The line on screen is what the patch, Perform, Share/Export, Release and Claude work on.
- **▶ plays main**, the work, from any tab (its tab shows ▶ too): changing tabs does not stop it, and the
  transport says which line plays. A line main uses is heard there, as main wires it; a `lab~ @` is isolated with
  its **S**, on its box or on its tab. A line main does not use has a ▶ of its own on its tab, `(play-line)`: it
  plays on its own, as the root, with its `adc~` and `dac~`. The messages of the tab on screen still travel while
  another line plays; its audio boxes stay quiet. In a room, the others' positions are drawn only on the line they are on;
  following someone onto another line opens their tab.
- Lines do not change while you perform or in the scratch patch.
- **From a help patch or a tutorial.** A lesson can have lines of its own too: they live in it until you close it.
  To keep what you began there, **Open as a work** (on the lesson's bar, or `(lesson-own!)`) makes a new work
  with the lesson's steps as its history, and its lines; **Add to my work** (`(lesson-add!)`, or
  `(lesson-add! "name")`) goes back to the work you had open and adds the lesson to it as a line —
  `timeline-help` for the help patch of `timeline` — with its history and the lines made in it (a name the work
  already has gets the lesson's name before it).
- **A whole work as a line of another.** In Sessions, **Add as a line** (or `(add-work-as-line "Sketches")`) brings
  one of your saved works into the open one: its main line becomes `@sketches`, with its whole history, and its own
  lines come too (with its name before theirs when this work has one called the same). The other work is not
  touched. The other way round, **↗** on the tab on screen (or `(open-line-as-work)`) opens that line as a new work
  of its own, with its history and the lines it uses; it stays here as well.

**A line inside another.** `patch @name` uses the line called *name* as a sub-patch (spaces in its name are
written `-`: `patch @bass-line`); its `inlet` / `outlet` boxes are the box's ports. Its `@name` is a link: a click on it
opens the line in its tab (or ⌘/Ctrl+↓ with the box selected); Esc or ⌘/Ctrl+↑ comes back, and the crumbs above
the patch show the way. A double-click on the box changes its class, as on any box. Everything that holds a patch
is a named line: `patch` written in the field (or `(box "patch")` in the REPL) becomes `patch @p1`, a line of its own that you can rename, and
duplicating a `patch @name` box makes `@name-2`, a copy of its line with its history. A work brought from the
Archive into the new base has its embedded patches named this way once (`(name-embedded!)` does it for the work
open).

- It **follows** the line (↻): it is the line at its newest point, so it changes as the line advances, for every
  box that uses it. `(pin-ref :b3)` **pins** it to the point it reads now (⌖ and that moment);
  `(follow-ref :b3)` follows again. A line cannot contain itself, nor a line that uses it.
- A `lab~ @name` box is a **channel** of sound: its **M** mutes what comes out of it (a click, or `(mute :b3)` and
  `(unmute :b3)`; `(mute "@synth")` for every box that uses that line, named by a string as a timeline's tracks are,
  since a keyword names a box). Inside, it goes on sounding, in time, and nothing is compiled again; muted is kept in
  the work. Only `lab~ @` boxes have it, and the wires into a `dac~`.
- A **signal wire into a `dac~`** has an M too, by the `dac~`'s inlet when the pointer is over the wire: a click
  mutes that wire (drawn at half light), another lets it sound; `(mute [:b2 0 :b3 0])` and `(unmute [:b2 0 :b3 0])`
  name it by its line. A click on the wire still selects it, and ⌘+click still puts a probe on it. It is kept in the
  work and its history, and taking the wire away forgets it. One rule: **M silences what reaches the `dac~`, a
  channel or a wire**; a wire sounds only if neither its own M nor that of a `lab~` it comes from is on, and S does
  not lift a wire's M.
- Its **S** puts it in **solo**: it is heard with what feeds it and what it goes to, and the other `lab~ @` boxes
  go silent (at half light); boxes that are not in a `lab~` sound on. A click, `(solo :b3)` (several at once, or
  `"@synth"`), `(unsolo :b3)`, `(unsolo)` for all. Solo is for listening: it is not kept in the work, and works
  with ▶ on or off. The tab of a line main uses as a `lab~` has the same S, for the box it was entered by (or every
  box that uses it, when the tab was opened otherwise).
- While you perform, the lines followed stay where they were when Perform started. A snapshot keeps where they
  are, and its point plays them so: going back in the history, a point after a snapshot hears the lines as they
  were then (at the newest point, as they are now).
- **`adc~` and `dac~` live only in main**, the work's own patch. In a line, sound comes in by `inlet~` and goes out
  by `outlet~`, and main wires the box that uses it: written by hand in a line, `dac~` becomes `outlet~` and `adc~`
  `inlet~`, with a word in the REPL. A work added as a line (a help, a tutorial, Sessions' *Add as a line*) has its
  `adc~` and `dac~` turned into ports, one per channel, wired as they were (one event at the end of the line), and a
  `patch @name` box in main uses it, wired to main's `dac~` (made if main has none); its `inlet~` stays unwired, so
  that no microphone opens unasked. In a line written before, `adc~` and `dac~` are quiet, and play only when the
  line plays alone (the ▶ on its tab). Sound goes in and out through `inlet~` / `outlet~`; the box warns
  (⚠) when its line has a `dac~` and no `outlet~`, or an `adc~` and no `inlet~`. Opened as a work of its own (↗ on
  its tab), a line has its `outlet~` boxes turned back into one `dac~`, so that the new work sounds; its `inlet~`
  boxes stay.
- Renaming a line rewrites the boxes on screen that use it; boxes elsewhere still find it by its old name.
- While the line that plays uses the line on screen (and its tab is at its newest point), the tab shows it
  where it plays, and what you play there goes to every box that uses it (the transport says ×2, ×3…).
  To play one of them alone, play the line that uses it.
- The inspector of a patch box (⌘/Ctrl+click) has what it can do with lines: an embedded patch can be
  **extracted** to a new line, with the history it had inside the box — `(extract-line :b3 "filters")`; a
  `patch @name` can be pinned, followed, opened, or **inlined** — `(inline-ref :b3)`: a copy of its line
  inside the box, detached from it.
- A link (Share/Export) or a release carries **one line**: every `patch @name` in it becomes an embedded patch
  holding its line as it plays there — at each keyframe of a release, as the snapshot kept it.

**Lines as tracks: the timeline box.** A patch can sequence the lines its boxes with @ use (`patch @name`,
`lab~ @name`…): a `timeline` box beside them keeps, for each of those lines, a track of **keys** — from that step
on, the line plays from that point of its history (Study 86, discussion #172). A track is kept by the line's name
(`"@bass"`), so every box that uses that line follows it; a timeline kept with tracks by box id is renamed by
their lines with its next change.

- `(key! :b5 :b1 4 ["s1" 7])` sets a key of timeline `:b5`: from step 4, the line box `:b1` uses (or `"@bass"`) plays from point
  `["s1" 7]` (`nil`: its newest point); `(unkey! :b5 :b1 4)` removes it. Each is one event, and the keys are the
  box's data, so they travel with the patch.
- `:start`, `:stop` (it holds where it is) and `:reset` on its left inlet; a number goes to that step, and so does a
  number on its right inlet (a knob or a ramp scrubs it). `timeline 90` counts steps at 90 bpm, `timeline 120 loop`
  turns at its end; `[:loop 4 8]`, `[:rate 2]`, and a transport's `[:sync t0 bpm]` puts it on the room's beat.
- Out: on the left, where the tracks stand when that changes (`{"@bass" ["s1" 7] …}`); on the right, the step, and a
  bang at the end or at each turn of a loop.
- Playing writes nothing: the lines are moved outside the history, as Perform holds the lines it follows, and
  their boxes show ▸ and the moment. `:keep` writes where they stand as their pins (`(pin-refs {…})`), one event;
  `:release` and ■ give them back to their pins or their newest point.
- **Time threads** show which lines a timeline governs: a dashed thread from the timeline to each of its tracks.
  They take no inlet (what a line box's inlets receive goes into the line). Drag from the timeline's ◷ handle to
  a line box to make it a track (it plays its newest point until keys say otherwise; `(add-track! :b5 :b1)`); click a
  thread and press Delete to take the track away (`(remove-track! :b5 :b1)`). A line held by two timelines shows ⚠ on
  its threads.

### Compose and Perform

Composing is the usual mode: every change to the work is a point of the history. **Perform** opens a
time of its own to rehearse, try and improvise with the work: what you change makes a *take* that
starts from where you are and stays out of the history (the patch has a red frame while you perform).

- Ctrl+Z / ◀ take back your last changes of the take; ▶ brings them again.
- A snapshot in Perform writes the take so far into the history, and the take goes on from there.
- Pressing **Perform** again goes back to Compose: *Keep it as a new point* writes the take as a branch
  from where it started (closed by a filled square), *Discard* goes back to where you were.
- In a room, whoever performs from the same point of the history plays the same take: a **jam**. Only
  they receive each other's changes; the others are invited to join it.
- From the REPL: `(perform)`, `(compose)`, `(compose :keep)`, `(compose :discard)`, `(jam "id")`.
  Perform and Present are independent: you can perform with the whole patch or with the panel.

### Presets: keyframes to recall, morph and generate

Every keyframe — a snapshot, or a take kept from Perform — is also a **preset** of the work: the text of
each box at that moment (its arguments, and the values controls keep there: a knob, an envelope, a
pad), sub-patches included. A `presets` box plays them:

- A number or a label into its left inlet — `2`, `intro` — **recalls** that keyframe: every box that
  is also there takes its text of then, as one event of the history (one Ctrl+Z undoes it). Boxes added
  or removed since, lines and buffers stay as they are.
- A position into its right inlet **morphs**: `1.5` puts the controls halfway between the first
  keyframe and the second. They move as messages, as a drag does (live, and played in a jam), and
  nothing is written until `:keep`. A knob that drives the morph is not moved by it.
- A **bang** makes a new preset from what changes and what remains: what is the same in every keyframe
  stays; a number that changes takes a value within its range (geometric for a `log` knob, whole if it
  always was); a word that changes is one of its words. `[:generate 42]` gives the same preset every
  time; snapshot it to keep it as one more keyframe.
- Its outlet sends the values of the controls it set, `{:b3 0.5 :b5 880}`.
- Keyframes are numbered in order of moment, the same in every tab of a room. `presets intro verse`
  uses only those snapshots, in that order.
- From the REPL, with every keyframe of the work: `(keyframes)`, `(recall 2)`, `(recall "intro")`,
  `(morph 1 2 0.5)`, `(morph :keep)`, `(generate)`, `(generate 42)`. In Perform, all of it goes to
  the take, as any change does.
- The tutorial *Presets: recall, morph, generate* (Help → tutorials, or `(tutorial "presets")`) walks
  through all of it with an FM synthesizer.

### Release, and points forgotten

Keyframes live in the history, and the patch's code, a link or an embed carry only the patch. To make
presets travel, a `presets` box can **keep** them: `(store-presets! :b18)` copies into it the keyframes it
uses, only what changes between them. A box that keeps presets uses them instead of the history, and the
work's code writes them as `(presets! :b18 […])`, so they go wherever the patch goes. `(presets! :b18 nil)`
forgets them.

- **Release…** (in the history bar), or `(release)`, makes a **new work** with a compact history: one
  point per keyframe, with its label, each written as the changes from the one before, and then the work
  as it is. Every presets box keeps its presets in it. The work you released from stays as it was, with
  all its history.
- In a solo or local work you can **forget points**: ⇧+click them in the history, then **Forget…**. The
  work at those moments is lost (and a snapshot there with it), and the moments after them stay exactly as
  they are. The tip of a branch and a point where a branch starts cannot be forgotten, and in a shared room
  the history belongs to everyone, so there a release is the way to a compact version. From the REPL:
  `(excise! [["segment" 3] …])` — the only way anything leaves a history, as Datomic's excision: the change that
  replaces the points says so (`:via :excise`), and each segment keeps a record of it (`(excisions)`).

## 5. The tabs on the right

The panel on the right can make way for the patch: **»** in its header (or **›** on the bar between them)
hides it, and **‹** brings it back; asking for a tab — **?** or F1 on a box, `(docs …)`, a tutorial —
shows it too. Drag the bar between the patch and the panel to give it another width; a double-click on
the bar hides or shows it. This browser remembers how you left it. From the REPL: `(side-panel false)`,
`(side-panel true)`, `(side-panel 480)`, `(side-panel :auto)`.

**The dock under the work.** Kairotic is one screen: the page does not scroll. Under the patch and the panel, a
dock has two tabs, **History** and **REPL**. A click on a tab opens it (on the open one, folds the dock); **▾**
folds it, **Ctrl/⌘+J** folds or unfolds it, and dragging its bar gives it another height. Folded, its bar sums
up where you are in the history and the REPL's last answer, and a dot on REPL says something new was written
there. Writing in λ from elsewhere (a command of the Help, the field of a new box) opens the REPL; Esc in λ gives
the keys back to the patch. Present and Perform fold it while they last. This browser remembers how you left it.
From the REPL: `(dock :history)`, `(dock :repl)`, `(dock false)`, `(dock true)`, `(dock 320)`, `(dock :auto)`.
The REPL's cheat sheet is in the Help, under **REPL**: a click on a command writes it in λ. 

**On a phone** (or any screen up to 860 px wide) the patch takes the screen, and one bottom sheet gathers the tabs
of the panel and of the dock: **Code · Help · History · REPL**, and under **⋯** Components, Room and Claude. Drag its
bar to one of three heights: folded, half, or almost the whole screen. The patch's header keeps ▶ and ■, and puts
Present, Perform, Learn and Annotate under its own **⋯**. The inspector opens as a sheet from the bottom, the code
window takes the whole screen, and the app keeps λ and the code above the keyboard. A shared release or
presentation (`?present`) looks as before.

- **Code** — the **Work** as code (`box`, `connect`, …, or as data), editable: Ctrl/⌘+Enter applies them (only what
  they change, as one event), ⇧+Enter evaluates the form at the cursor alone. The lines that follow each other
  are written as chains — `(-> :b1 (to :b2) (to 1 :b3 0))`, `(doto :b1 (to :b2) (to :b3))`, names in place of ids —
  the same work, in the same order, read as the signal goes; **-> chains** off writes a `connect` for each line
  (this browser remembers the choice). **[:=> data]** writes the boxes and lines as a patch as data —
  `(=> {:b1 [:osc- 220]} {:b2 [:gain- 0.2]} [:_ :_] {:b3 [:dac- 1 2]})`, each box by its id the first time and `:b1`
  after, `[:to o box i]` where the ports say, and `(places {:b1 [40 30] …})` for where they are —: applied, the same
  work; a text no vector writes again exactly stays a string, `["osc~ 220.0"]`. Links, the clipboard and Claude always use the flat writing. **EDN** shows the same work as data (EDN): the state the history produces, every key of
  every box, read-only, to inspect it (folding and search with Ctrl/⌘+F). Edits not run yet stay in the
  calls while you look at the data.
- **Components** — the classes this work knows. The boxes that define them (`component`) are kept
  here, not in the patch, since they have no inlets nor outlets: **New component**, **Edit** (its code
  in the code window), **Publish**, ×; a click on a row chooses it for Claude to change. Import
  published ones, or use those of the shared library.
- **Claude** — Claude makes a patch (or changes the open one), or writes a component, from what you
  describe. See [Asking Claude](ask.md).
- **Help** — this **documentation** (guide, concepts, topics, reference), a page for every class,
  inlet by inlet, with a help patch (some have several steps, one use each, that ◀ ▶ travel like a
tutorial), and the **tutorials**. Select a box and press **?** (or F1) to see
  its page; `(docs "concepts")` in the REPL opens a page of the documentation.
  **Topics** come first, one or more for each branch of the [map](map.md): each opens with an example that
  sounds, made from one of the example works, and the numbers in its text can be dragged there — the example is
  made again while they move, and letting go writes the value in its box, one event. `(topic "canon")` opens
  one. A step of a lesson that sounds on its own starts clean, so that what sounded before is silent.
  What each look of the interface means (dashed, violet, an underline…) is in
  [How the interface looks](interface.md).

- **Feedback** — during the alpha: report what fails, propose an idea or ask a question. It writes a
  GitHub issue for you, with the patch on screen, recent errors and your browser if you want; you
  publish it on GitHub. The open issues are listed, so you can add to one instead of writing it twice.

## 6. Music as data

A `tree` box holds music in EDN — voices, measures, notes, chords, dynamics:
`[:voice [:measure {:meter [4 4]} "c4/1 e4 g4/2"]]`. A `score` box connected to it draws it as notation;
through `mt` boxes it is transformed (`mt transpose 7`, `mt retrograde`, `mt canon 2 7`); with
`mt play` → `synth~` it sounds. Click a note in the tree's continuum to edit it (↑ ↓ + − ← → a…g Delete). See
[Musical trees](mt.md).

One transformation is one `mt` box, so that the step is seen in the patch; an `fn` box is for a combination or a
function of your own. What is composed (trees, and what transforms or shows them) goes in a `grove @`: build it
concrete in the patch first, then select those boxes and encapsulate them (⌘/Ctrl+G, see *Lines* in section 4).

A `canvas`, a `canvas hz` and a score are resized by their bottom-right corner, as one event of the history
(`(resize :b3 640 300)`); a double-click on the corner brings back their size. A score takes the width
you give it and reflows its notation; its height follows the notation.

**Seeing it as geometry.** The package `@kairotic/theory` draws what sounds as music theory:
`pcclock` a pitch-class set on the clock face (its prime form, interval vector and axes of symmetry),
`fourier` its six Fourier coefficients (chromatic … diatonic, whole-tone), `tonnetz` the triads on the
Tonnetz and the path of the harmony. They take lists of pitches, notes one by one, or a chroma from
`chroma~`, and their parts can be pressed (a pitch class comes out).

**Drawing from messages.** A `draw [w h]` box draws the shapes that reach it — the same shapes as a
component's view: `[:circle {:cx 40 :cy 40 :r 10 :fill :accent}]`, `[:line …]`, `[:path …]`,
`[:curve …]`, `[:text …]`, `[:group {:x :y :rotate} […]]` — or as a msg writes them: `msg :circle 40 40 10
:accent :hit :sun`. A list replaces them all, `[:set k shape]` moves the one called k, `:clear` empties it,
and a shape with `:hit k` sends k when it is pressed.

## 7. Annotations and layers

**Annotate** (above the patch) opens a bar to write on the patch: **Draw** a line by hand, an
**Arrow**, a **Text**, **Move** a mark or **Erase** it. Moving a mark keeps the anchor of each point (a
point anchored to a box still follows it, from where you left it); dragging one end of a line or an
arrow moves only that end, and anchors it again to the box nearest where you let it go. Each point is anchored to the box nearest it — the mark follows the
box when it moves — or to the paper when no box is near; a box deleted leaves its marks where they were.
What is drawn goes to a **layer** (`notes` unless you name another), over or under the boxes, shown in the
patch view, in the presentation or in both; each mark is one event of the history and part of the code:

```clojure
(layer :notes {:z :over :show #{:patch :present}})
(mark :notes :a1 {:kind :arrow :pts [[:b1 120 10] [:b4 -6 10]]})
(mark :notes {:kind :text :at [:patch 300 40] :txt "breathe"})
(move-mark :a1 20 -10)
(unmark :a1)
```

A layer can also hold **projections**: the view of a box drawn again, at another size —
`(project :b9 :viz [40 40 800 480])` puts a `monitor`, a `spectrum~` or a `tonnetz` large behind the
presentation, drawn from what it shows (not scaled), while the box keeps its place. `(unproject :b9)`.

## 8. Presentation

**Present** shows only the boxes you put in the presentation — `(present :b4 x y)`, or ⌘/Ctrl+drag them in
presentation mode — as a performer's panel. **Edit** goes back.
In presentation the paper is for playing: a double-click creates no box and nothing is selected with
the mouse. A plain drag plays a box (or does nothing): to move a presented box, drag it with ⌘/Ctrl
held, so a canvas hz, a canvas or a knob is not moved by its header or its grip by mistake.

If boxes are selected when you press **Present** and some of them are not in the presentation yet, it
asks first: *Present the selection* puts them in it where they are in the patch (one event of the
history), *Present without them* leaves them out. From the REPL: `(present-in-place :b3 :b4)`.

## 9. Share and embed

- In a room, everyone is in the same work.
- **The work as a file**: the first thing in **Share/Export** (and *Download this work* in **Sessions**) saves
  the work as a `.kairotic` file — every line, its whole history and the sounds recorded — or a release of it;
  *anonymous* leaves out who made it. **Sessions → Open a file…** opens one as a new work (solo, or local
  without a database): a backup, or a way to take a work from Pages to claude.ai and back. Samples loaded from
  a URL stay references. `(export-work)`, `(export-work {:release true :anonymous true})`.
  A `.kairotic` is a zip of EDN (`manifest.edn`, `work.edn`, `lines.edn`, `history.edn`, `people.edn`) and
  `sounds/<hash>.wav` (32-bit float).
- **Share/Export** gives a link and an iframe with this patch (or this tutorial step) for Notion, a blog or a
  course; *Release/Perform* gives a release of it that opens in Perform, showing only the panel. See [Embedding](embed.md).
- A request to Claude can be shared in the
  [Gallery](https://github.com/bonuoq/kairotic/discussions/categories/gallery).

## 10. Keys

| | |
|---|---|
| double-click empty space | a new box (what starts with `(` is a line of the REPL) |
| `(` on the patch | a line of the REPL, there (Enter runs it, ↑ ↓ its history, Esc closes) |
| I | show the id of every box (hovered or selected, a box always shows it) |
| click a box while a line of code waits for one | write its id there (`:b7`, `@b7` in a Room message) |
| double-click a number, knob or slider | type its value (Enter applies, Esc closes) |
| double-click any other box | its text, with the menu of classes, to change its class |
| click the `@name` of a box · ⌘/Ctrl+↓ | enter its line (or an embedded patch, with ⌘/Ctrl+↓) |
| Esc · ⌘/Ctrl+↑ | go back up a level (Esc first deselects) |
| ⌥ held · ⌥+drag a number | marks what can be dragged · changes the number, heard while it moves (a ghost, kept when let go), in a box, its inspector, the Live view and the code window |
| hover a name in the code · ⌘/Ctrl+click it | its docstring, or the usage and doc of the box it names · its help (a clojure.core function: clojuredocs.org) — in the Live view, the Code tab and the code window |
| ⌘/Ctrl+drag from an outlet to the paper | the field of a new box, wired from it |
| Delete / Backspace | delete the selected boxes or line |
| ⌘/Ctrl+C · X · V · D | copy · cut · paste (where the pointer is) · duplicate the selected boxes |
| ⌘/Ctrl+click | edit a box below it (its arguments and text) |
| ⇧+click · a frame · ⌘/Ctrl+A | select several boxes · all |
| Esc | deselect, or close the box editor |
| drag the corner of a canvas or score | resize it (double-click: its default size) |
| drag the bar beside the panel · » · ‹ | resize the panel on the right · hide it · show it |
| ⌘/Ctrl+J · drag the dock's bar | fold or unfold the dock (History, REPL) · give it another height |
| space | ▶ / ■ |
| ? or F1 | help of the selected box |
| F1 or Ctrl/⌘ + ? (writing a box) | help of the class chosen in the menu, or written |
| Ctrl+Z · Ctrl+Shift+Z · Ctrl+Y | back · forward in the history (in Perform, in the take) |
| Ctrl+Enter | apply code (Code tab, code boxes, Claude tab) |
| ⇧+Enter (Code tab) | evaluate the selection, or the form at the cursor, alone |
| Ctrl/⌘+Enter (Live view) | evaluate the block at the cursor (the lines between empty ones) |
| ↑ ↓ + − ← → Delete | edit the selected note of a score, or the stroke of a canvas |
| Enter · a…g | the selected rest of a score becomes a note (a…g also re-pitches a note) |
| click on the paper · a…g + − · 1–9 | in a tree's continuum: a cursor there, a…g writes a new note (inside a note or a rest on the grid: the rest of it), + − its length, the cursor moves on the finest level of each measure's grid the zoom shows (beats, their halves…, drawn as they come into sight); a number divides the cell at the cursor (2 4 8 in halves…, 3 5 6 7 a tuplet, written when a note goes in, where the cell holds rests; 1 whole again), Esc away; every voice barred alike, each measure whole |
| click on a bar number | in a tree's continuum: the meter from that bar on (3/4, 6/8…), in every voice |
| Ctrl/⌘+wheel or pinch · Ctrl/⌘+0 · ⇧+Ctrl/⌘+0 | the patch: closer or farther around the pointer · 100 % · whole, and back (yours alone) |
| Ctrl/⌘+wheel or pinch · drag or ⇧+wheel · Ctrl/⌘+0 | with the patch at 100 % or closer, a tree's continuum, anywhere on its paper: zoom its time · move it · whole again (yours alone) |
