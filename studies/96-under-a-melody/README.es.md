<!-- SPDX-License-Identifier: CC-BY-SA-4.0 -->
# Estudio 96 · Bajo una melodía

*[Read in English](README.md)*

**Una modulación bajo una melodía dada**: dónde puede girar la armonía hacia otra tonalidad, y con qué acorde. Los
acordes y las lecturas son los del [Estudio 95](../95-modulation/) (los de Max Reger y las enarmonías del capítulo 9 de
*Harmony, Counterpoint, Partimento*, de Job IJzerman); lo nuevo es que tienen que caber bajo una melodía. Es un sistema
del contrato del [Estudio 91](../91-topoi/) (discusiones [#731](https://github.com/bonuoq/kairotic/discussions/731) y
[#353](https://github.com/bonuoq/kairotic/discussions/353)). No cambia nada en los corales de los Estudios 89 y 94.

La página es un mapa. La melodía va de izquierda a derecha; al lado están las tonalidades en que puede cerrar su última
nota. Una celda con un acorde es una **puerta**: ahí ese acorde se vuelve a leer, en la tonalidad en que acaba la frase.
Se abre una, y los acordes de antes y de después se proponen para cambiarlos uno a uno.

## Las siete preguntas ([Motores que proponen](../../docs/engines.es.md))

1. **Lo dado**: la melodía y la tonalidad en que empieza. Las melodías son las del Estudio 94, los corales apartados o
   una propia, escrita así: `G4 | C5:2 B4 A4 | G4:4`.
2. **Escalera**: dónde puede cambiar el acorde (en cada negra, en las fuertes, con cada nota o marcado a mano); la
   puerta; los acordes a su alrededor, tantos como se pidan; el bajo; las voces. Ninguno cambia lo que eligió el anterior.
3. **Moldes**: las relecturas del Estudio 95, 83 de Reger y 18 de IJzerman; cada una se puede apagar.
4. **Elaboración**: todavía ninguna.
5. **Reglas**: un acorde empieza bajo una nota que es suya; una negra débil a la que se llega y de la que se sale por
   grado puede pasar sobre un acorde mantenido; un acorde va a donde lo lleva Reger, o la enarmonía; la última tónica
   viene de su dominante. Lo que se fija contra una regla se queda, con ⚠ y su motivo.
6. **Momento**: ninguno.
7. **Cómo sabemos que va bien**: si las puertas de Bach están entre las ofrecidas (abajo), y de oído.

## Varios acordes bajo una nota

*Each quarter lasts* una blanca o una redonda: la melodía pasa a ser las notas largas de un preludio coral, y la armonía
gira alrededor de cada una. Una nota puede ser la fundamental de un acorde, la tercera del siguiente y la quinta de
otro, y la puerta puede abrirse a mitad de la nota.

## La cuenta y el orden

Todos los caminos se cuentan exactamente, con un grafo que tiene un estado por cada lectura alcanzada (por encima de
2⁵³, con las cifras que caben en un número de JavaScript). Las pruebas escriben uno a uno los caminos de siete melodías
cortas, y las cuentas coinciden.

El orden es el del Estudio 95: un paso cuesta −log₂ de su parte en Reger. Mantener un acorde no cuesta nada, así que el
camino más barato de todos sería el que menos se mueve. Por eso ningún número de acordes es mejor que otro: está el
camino más probable con cada uno, y un deslizador. El primero que se enseña tiene más o menos un acorde por negra
fuerte, y no más de uno por nota. Entre caminos igual de caros, sale primero el que pone sus acordes en negras fuertes.

## Las puertas de Bach

`node tools/measure.mjs` (12 segundos), con las 781 frases de los corales, de 2272, que empiezan en una tonalidad y
acaban en otra. Nada se ha ajustado a ellas. En 593 la última nota es del acorde de tónica de la última tonalidad. En
esas se compara dónde entra Bach en su última tonalidad con las puertas, y con un lugar sacado al azar:

| | hay camino | una puerta donde Bach tiene la suya | al azar |
|---|---|---|---|
| moldes de Reger, una relectura | 344 (58 %) | 68 % | 58 % |
| con las enarmonías | 384 (65 %) | 79 % | 65 % |
| con dos relecturas | 435 (73 %) | 92 % | 85 % |
| una relectura, acordes solo en negras fuertes | 182 (31 %) | 41 % | 40 % |

Las dos últimas columnas son sobre las frases con camino. Así que las puertas caen donde gira Bach más de lo que daría
el azar, entre diez y catorce puntos con una relectura, y es una diferencia pequeña: una frase es corta y tiene pocos
lugares. La puerta más probable, ella sola, es la suya en el 36 % (29 % al azar): el orden dice poco de Bach, porque es
el de Reger. Solo en negras fuertes no hay nada: los acordes de Bach también cambian en las débiles. Donde no hay camino
suele ser porque la frase no cierra de dominante a tónica, que es lo único que este estudio sabe hacer.

## Las voces

- **Un coral**: la melodía es la soprano, y contralto, tenor y bajo se mueven lo menos posible. Un acorde mantenido se
  vuelve a disponer donde la melodía va a otra de sus notas. Si el bajo habitual no deja sitio a las voces, se invierten
  uno o dos acordes, y la página dice cuáles. Bajo las melodías del Estudio 94 hay voces en 79 de los 80 caminos probados.
- **Una melodía acompañada**: cuatro voces propias bajo la melodía, que queda libre, como la deja el continuo del
  Estudio 94. Los choques entre una y otras no se juzgan.

No se usan los rellenos del Estudio 94: escriben cada nota como grado de una sola tonalidad.

## Lo que aún no está

Más de una frase a la vez; semicadencias y cadencias plagales; corcheas en la melodía; figuración en las voces bajo una
nota larga; el ómnibus.

## Archivos

`engine/under.cljc` (el grafo, las puertas, los caminos, la traza), `engine/voices.cljc` (bajo y voces),
`engine/melody.cljc` (las melodías), `engine/score.cljc` (lo escrito y lo que suena), compilados a `kairotic/*.mjs` con
Squint (`node tools/compile.mjs`). Pruebas: `tests/kernel.html` y `tests/page.html`.
