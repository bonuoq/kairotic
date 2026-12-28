# Examples for Claude · Ejemplos para Claude

The catalog Claude reads when it writes components inside Kairotic (Study 16 on). Claude sees one line
per example and reads the whole source of the ones it needs with a tool, so the catalog can grow
without the prompt growing.

El catálogo que lee Claude cuando escribe componentes dentro de Kairotic (desde el Ensayo 16). Claude ve
una línea por ejemplo y lee el código entero de los que necesita con una herramienta, así que el catálogo
puede crecer sin que crezca el encargo.

| Category | Examples |
|---|---|
| controls | knob |
| data | fetch (a task, kept in the work), edn (a tree view to pick from) |
| synth | adsr~, synth~ |
| spatial | pan~, space~ |
| faust | resonant-filter, fm-voice |
| abstraction | filter-panel (a Faust filter with its knobs as a panel: a bpatcher) |
| cac | row (twelve-tone row and its forms) |
| notation | note-name (Hz or MIDI → note names with cents) |

## Adding one · Añadir uno

- A new file: `examples/claude/<category>/<name>.cljs` (or `.dsp` for Faust) whose first line is
  `;; about: …` (or `// about: …`), one line saying what it shows.
- Or an existing component: add it to `refs` in [`build.mjs`](build.mjs).
- Then `node examples/build.mjs` writes `catalog.edn`, which the app serves as `kairotic/examples.edn`.

Every example should be checked before it is added: it is what Claude imitates.
Cada ejemplo debería probarse antes de añadirlo: es lo que Claude imita.

## Example works · Obras de ejemplo

[`works/`](works) is something else: small works made step by step by using the app, each step with its why, as EDN
(`works/<id>.edn`: each step a list of gestures such as `[:box "tree" 60 50 :as :tree]`, or Clojure for the REPL). After
`node site/build.mjs`, `node examples/works/make.mjs out` makes them again and saves each as a `.kairotic` with its history.
Kairotic Pages makes them on every deploy: `?work=canon` opens one in the app, with its whole history.
The largest, [One round, two ways](works/one-round/README.md), [One line, two ways](works/one-line/README.md) and
[One sound, two ways](works/one-sound/README.md), bring together components of their own, patterns, Faust and scores: one
round of chords as Shona mbira music and as jazz, one line filled as a lute strain of Dowland's time and as a Javanese
gamelan, and one low E from which a throat singer draws a melody and Grisey's *Partiels* a timbre.

[`works/`](works) es otra cosa: obras pequeñas hechas paso a paso usando la app, cada paso con su porqué, en EDN
(`works/<id>.edn`: cada paso, una lista de gestos como `[:box "tree" 60 50 :as :tree]`, o Clojure para el REPL). Después de
`node site/build.mjs`, `node examples/works/make.mjs salida` las vuelve a hacer y guarda cada una como `.kairotic` con su historia.
Kairotic Pages las hace en cada despliegue: `?work=canon` abre una en la app, con toda su historia.
Las mayores, [Una rueda, dos maneras](works/one-round/README.es.md), [Una línea, dos maneras](works/one-line/README.es.md)
y [Un sonido, dos maneras](works/one-sound/README.es.md), juntan componentes propios, patterns, Faust y partituras: una misma
rueda de acordes como música de mbira shona y como jazz, una misma línea rellenada como una frase de laúd del tiempo de
Dowland y como un gamelán javanés, y un mi grave del que el canto de garganta saca una melodía y *Partiels*, de Grisey, un
timbre.
