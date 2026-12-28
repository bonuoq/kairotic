# Topics of the help

*[Versión en español](README.es.md)*

The help by topic (#545): one topic for each thing to learn, grouped by the branches of the [map](../map.md). A
topic is a lesson with a card. Its first step is an example that sounds, and the values of its text can be dragged:
they drive the example (Bret Victor's living documents, [#650](https://github.com/bonuoq/kairotic/discussions/650)).
The Help tab lists the topics above the classes; `(topic "canon")` opens one from the REPL.

## Writing one

One Markdown file per topic, in the folder of its branch: `docs/topics/<branch>/<id>.md`. The branches are
`core`, `patcher`, `world`, `audio`, `listening`, `notation`, `rhythm`, `composition` and `claude`.

The format is a [tutorial's](../tutorials/README.md), with a card after the title:

````markdown
# A canon | Un canon
order: 1
classes: tree, mt, score, grove, synth~
tutorials: motif-transformations
works: canon

## A melody against itself | Una melodía contra sí misma
@en
The second voice enters {[:b2 0]} beats later and {[:b2 1]} semitones away.
@es
La segunda voz entra {[:b2 0]} tiempos después y a {[:b2 1]} semitonos.
```kairotic
(box :b2 "mt canon 4 -12" 40 230)
```
````

- `classes` link to their help pages, `tutorials` to tutorials by id, `works` name example works of
  [examples/works](../../examples/works) (the build checks all three).
- The first step must have code: the example, whole, so that it sounds as soon as the topic opens (▶).
- `{[:b2 1]}` is a live value: the number 1 written in box `:b2`, counted from 0 after its class (`4` is 0 and `-12`
  is 1 in `mt canon 4 -12`). The text shows it as the box has it; dragging it makes the box take the new value while
  it moves (a ghost, heard and seen), and letting go keeps it, one event of the history. ⌥ held tints it, as every
  number that can be dragged.
- Music that is composed (trees, and what transforms them) goes in a `grove @`: build it concrete first, then
  encapsulate it, `(encapsulate "canon" [:b1 :b2])`.
- A step that sounds on its own starts clean with `keep:` under its title, as in a [tutorial](../tutorials/README.md).
- A notebook may show a topic's first step as one of its pages ([Study 98](../../studies/98-notebook/README.md)): it is read
  from the same catalogue, so changing it here changes it there.

`node docs/tutorials/build.mjs` builds tutorials and topics into `docs/tutorials/catalog.edn`.
