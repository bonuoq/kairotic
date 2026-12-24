# Kairotic documentation

*[Leer en castellano](README.es.md)* · Kairotic 0.3.0-alpha · [open the app](https://bonuoq.github.io/kairotic/)

## Start here

- **[Guide](guide.md)** — the interface, step by step: making a patch, sound, the history, sessions,
  help and tutorials, Claude, presentation and embedding.
- **[Concepts](concepts.md)** — what a work is and how it behaves: patch and code, the history and its
  branches, messages and signals, data that flows, musical trees, components, rooms, safety.
- **[Tutorials](tutorials/README.md)** — interactive lessons inside the app (Help tab).
- **[Map](map.md)** — the core and the eight branches: what each holds, how far each topic has got, where they meet.

## Reference

- **[Class reference](reference.md)** — every box class, inlet by inlet, with its help patch
  (generated from the help of the app).
- **[Conventions](conventions.md)** — the rules every box, package and study follows: Hz, keywords, counting
  from 0, names from clojure.core, trees, one event per change.
- **[Glossary](glossary.md)** — Spanish ⇄ English terms, and the old names of the first studies.

## Topics

- [Musical trees](mt.md) — music as data: voices, measures, tuplets, chords, marks; transforming and
  playing them; the work as a tree.
- [Rules](rules.md) — the constraint engines' rules, inventoried toward one engine with styles in EDN (discussion #353).
- [What the chorale cycle found](chorale-cycle.md) — harmonizing a chorale tune against Bach: what was measured, what
  was heard to help or to lose, what the engine cannot say, and the method (discussion #353).
- [Data that flows](flow.md) — messages without ▶, data boxes that send themselves, views that send
  their edits back, loops.
- [Asking Claude](ask.md) — patches and components from a description; `?ask=` links; your log of
  requests and the Gallery.
- [Embedding](embed.md) — Kairotic inside Notion or any page; `?embed`, `?present`, `?code`, `?src`.
- [Kairotic Pages](pages.md) — the app outside claude.ai: GUN rooms, relays, your own API key.

## Extending

- [Writing a component](writing-a-component.md) — the component contract, sections, views,
  abstractions, help, sharing.
- [Engines that propose](engines.md) — starting a system that proposes music: seven questions, learnt moulds (topoi),
  judgements and traces as data, six promises.
- [How the interface looks](interface.md) — one look, one meaning: what dashes, colours, opacity and underlines say.
- [Packages](../packages/README.md).
- [Claude's examples](../examples/README.md) — the catalog Claude reads when it writes.
- [The relay](../relay/README.md) — a GUN relay for rooms.

## Contributing

- [Contributing](../CONTRIBUTING.md) — setting up, the tests, the conventions, the DCO.
- [How Kairotic is built](how-kairotic-is-built.md) — human direction, Claude Code as the assistant, your own Claude.
- [Roadmap](../ROADMAP.md) — what comes after 0.3.0.

## History

- [The studies](studies.md) — every study and what it tested (1–23, the prototype, only as a record).
- [Changelog](../CHANGELOG.md).
