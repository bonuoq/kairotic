<!-- SPDX-License-Identifier: CC-BY-SA-4.0 -->
# Estudio 95 · Modulación

*[Read in English](README.md)*

**Los caminos de una tonalidad a otra**, según el *Suplemento a la teoría de la modulación* de Max Reger (1904), como
sistema del contrato del [Estudio 91](../91-topoi/) (discusiones
[#731](https://github.com/bonuoq/kairotic/discussions/731) y [#353](https://github.com/bonuoq/kairotic/discussions/353)).
Es un estilo aparte: no cambia nada en los corales, cuyas tonalidades juzga el Estudio 89 con tablas contadas en Bach.

Reger modula leyendo un acorde dos veces. Sol mayor es la V de Do y también la napolitana de Fa♯, así que
Do – Sol⁶ – Do♯ – Fa♯ es una modulación entera. No hay enarmonía: Do♯ y Re♭ son dos tonalidades, cada una con sus caminos.

## Las siete preguntas ([Motores que proponen](../../docs/engines.es.md))

1. **Lo dado**: la primera tonalidad y la última.
2. **Escalera**: el camino (sus acordes y cuáles se leen dos veces), después el bajo (estado fundamental o acorde de
   sexta, la cadencia con su 6/4 o sin él) y después las voces. Ninguno cambia lo que eligió el anterior.
3. **Moldes**: las 83 relecturas que aparecen en los ejemplos de Reger (`:major-V=major-N`…), cada una con sus números en
   el libro.
4. **Elaboración**: todavía ninguna.
5. **Reglas**: solo qué pone Reger después de qué. Lo que nunca hace se rechaza, pero el músico puede fijarlo, y se
   queda con ⚠ y su motivo.
6. **Momento**: ninguno.
7. **Cómo sabemos que va bien**: dejando fuera cada número y viendo dónde cae su propio camino (abajo), y de oído.

## Los datos

`reger.edn` guarda sus 100 ejemplos como progresiones en nuestra notación: 120 modulaciones, porque 20 números acaban en
mayor o en menor. No contiene ninguna página, texto ni conducción de voces del libro. Cada bajo se ha contrastado con la
partitura.

## El orden

Los caminos no se ofrecen del más corto al más largo. Un paso cuesta lo que vale en las costumbres de Reger: −log₂ de
cuántas veces lo hace después de ese acorde; su primera tónica tiene costumbres propias. No hay ningún peso puesto a
mano. Los caminos se cuentan exactamente, hasta 9 acordes y 5 leídos dos veces, y los más baratos se encuentran sin
enumerar el resto.

Dejando cada número fuera de las costumbres con que se le juzga (`node tools/measure.mjs`, cerca de un minuto), en las
120 modulaciones:

- los acordes de su propio camino salen los primeros en 37, entre los 3 primeros en 53, entre los 8 primeros en 69 y
  entre los 20 primeros en 85; en 28 no están entre los 100 primeros;
- solo por longitud se perdería: la mediana es de 2 lecturas más cortas que la suya y 69 igual de largas;
- en 63, su camino, leído como él lo lee, usa solo lo que hacen sus otros números. Así que se repite poco, y 100
  ejemplos son pocos para aprenderlo.

## Las voces

Solo sirven para oír el camino: la escritura a cuatro partes que menos se mueve, sin quintas ni octavas paralelas y con
los acordes completos. No son las de Reger. No se usa `@kairotic/rules` porque escribe cada nota como grado de una sola
tonalidad: bajo los propios bajos de Reger, su `chorale-4` encuentra voces en 38 de las 120.

## Lo que falta

Las relecturas enarmónicas del capítulo 9 de IJzerman (la sexta aumentada, la séptima disminuida, la tríada aumentada),
como otra familia de moldes; y modular bajo una melodía dada.

## Archivos

`engine/ways.cljc` (lecturas, costumbres, cuenta, traza), `engine/sound.cljc` (bajo, voces, MEI) y `engine/load.cljc`,
compilados a `kairotic/*.mjs` con Squint (`node tools/compile.mjs`). Pruebas: `tests/kernel.html` y `tests/page.html`.
