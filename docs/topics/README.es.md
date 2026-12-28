# Temas de la ayuda

*[English version](README.md)*

La ayuda por temas (#545): un tema por cada cosa que aprender, agrupados por las ramas del [mapa](../map.es.md). Un
tema es una lección con ficha. Su primer paso es un ejemplo que suena, y los valores de su texto se pueden arrastrar:
gobiernan el ejemplo (los documentos vivos de Bret Victor, [#650](https://github.com/bonuoq/kairotic/discussions/650)).
La pestaña Ayuda lista los temas encima de las clases; `(topic "canon")` abre uno desde el REPL.

## Cómo se escribe

Un archivo Markdown por tema, en la carpeta de su rama: `docs/topics/<rama>/<id>.md`. Las ramas son `core`,
`patcher`, `world`, `audio`, `listening`, `notation`, `rhythm`, `composition` y `claude`.

El formato es el de un [tutorial](../tutorials/README.es.md), con una ficha después del título:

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

- `classes` enlaza con sus páginas de ayuda, `tutorials` con tutoriales por su id, y `works` nombra obras de ejemplo
  de [examples/works](../../examples/works) (la construcción comprueba las tres).
- El primer paso tiene que llevar código: el ejemplo entero, para que suene en cuanto se abre el tema (▶).
- `{[:b2 1]}` es un valor vivo: el número 1 escrito en la caja `:b2`, contando desde 0 después de su clase (`4` es el
  0 y `-12` el 1 en `mt canon 4 -12`). El texto lo muestra como lo tiene la caja; al arrastrarlo, la caja toma el valor
  nuevo mientras se mueve (un fantasma, que se oye y se ve), y al soltar queda escrito, un evento de la historia. Con ⌥
  pulsado se tiñe, como todo número que se puede arrastrar.
- La música que se compone (trees, y lo que los transforma) va en un `grove @`: primero se construye en concreto y
  después se encapsula, `(encapsulate "canon" [:b1 :b2])`.
- Un paso que suena por sí solo empieza limpio con `keep:` bajo su título, como en un [tutorial](../tutorials/README.es.md).
- Un cuaderno puede enseñar el primer paso de un tema como una de sus páginas ([Estudio
  98](../../studies/98-notebook/README.es.md)): se lee del mismo catálogo, así que lo que se cambia aquí cambia allí.

`node docs/tutorials/build.mjs` construye tutoriales y temas en `docs/tutorials/catalog.edn`.
