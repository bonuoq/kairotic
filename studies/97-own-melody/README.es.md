<!-- SPDX-License-Identifier: CC-BY-SA-4.0 -->
# Estudio 97 · Own melody (su propia melodía)

*[Read in English](README.md)*

**Una frase de un coral en redondas, y su propia melodía, más rápida, entre las otras voces**: primer paso hacia los
preludios corales (discusiones [#342](https://github.com/bonuoq/kairotic/discussions/342) y
[#353](https://github.com/bonuoq/kairotic/discussions/353)). Es un sistema del contrato del
[Estudio 91](../91-topoi/), sobre los acordes y las voces de los Estudios
[95](../95-modulation/README.es.md) y [96](../96-under-a-melody/README.es.md).

La página es un mapa. La frase, en redondas, va de izquierda a derecha; en el lateral están los siete grados desde los
que puede empezar su propia melodía. Una casilla discontinua es un lugar donde cabe. Haz clic y queda puesta: la armonía
se rehace a su alrededor, y después contralto, tenor y bajo. La **★** está, en cada forma, donde más se parece a la obra,
y dice por qué.

## Las siete preguntas ([Motores que proponen](../../docs/engines.es.md))

1. **Dado**: una frase de un coral (de los apartados de los recuentos, o una de las melodías del Estudio 94).
2. **Escalera**: el cierre; la línea; un acorde por blanca; las voces. *What goes first* da la vuelta a los dos del
   medio: la línea primero, y la armonía la sigue, o la armonía primero, y solo las líneas que caben en ella tal como es.
3. **Moldes**: la melodía cuatro u ocho veces más rápida, tal cual o invertida, sobre el cantus o debajo: ocho formas.
   Modelos: la BWV 668 de Bach, y los cánones por aumentación y por inversión de la BWV 769.
4. **Elaboración**: ninguna todavía, aparte de la propia línea.
5. **Reglas**: en cada blanca la línea tiene una nota del acorde, o un retardo que baja un grado; en lo demás, una
   disonancia llega y sale por grado; la séptima de una dominante baja; ni quintas ni octavas seguidas con el cantus; ni
   saltos de tritono o de séptima; no cruza el cantus. Lo que pones contra una regla se queda, con ⚠ y su motivo.
6. **Momento**: ninguno.
7. **Cómo sabemos que va bien**: los recuentos de más abajo, y de oído.

## La armonía

Qué acorde sigue a cuál está contado en los corales de Bach (`steps.edn`: todos menos uno de cada cinco, un acorde por
negra). Todos los caminos de acordes que van con el cantus, la línea y lo que has fijado se cuentan con exactitud; las
pruebas escriben 1462 uno por uno, y las cuentas y su peso coinciden.

Un camino se **sortea**, cada uno con la frecuencia con que Bach da sus pasos, o es **el más probable**. La letra de cada
nota de la línea es fija; que sea fa o fa♯ lo dice el acorde. Así la misma línea mueve la armonía bajo la nota mantenida.

## ¿Mueve la línea la armonía?

Con una melodía en redondas y muchos acordes, el Estudio 96 tiende a dar vueltas en V–I–V–I. La pregunta era si una línea
más rápida lo cambiaría. Cuántas veces vuelve la armonía al acorde que acaba de dejar, en 429 frases de los corales
apartados, con el mismo número de acordes en cada fila (`node tools/measure.mjs`, 3 minutos; ocho sorteos por frase):

| | el camino más probable | sorteado |
|---|---|---|
| sin línea | 24,1 % | 14,5 % |
| una entrada | 19,3 % | 12,9 % |
| todas las que caben | 13,1 % | 11,2 % |
| *Bach, las mismas frases, en negras* | *17,0 %* | |

Con 1,5 acordes por redonda, más o menos; con 2 son 22,8, 18,6 y 12,8 %, y 15,2, 13,5 y 11,3 %. Así que:

- **la línea sí la mueve**, y cuanta más línea hay, menos vuelve atrás la armonía;
- buena parte de las vueltas venía de tomar siempre el paso más probable. Un camino sorteado vuelve más o menos tanto
  como Bach sin ninguna línea. Con la línea por toda la frase vuelve menos que él;
- la cifra de Bach es de corales en negras. Aquí no hay un corpus de preludios corales con el que comparar.

## Que quepa dice poco

La melodía de la frase cabe en 429 de 439 frases (98 %), cuatro veces más rápida en 417 y ocho en 405; con todas las
entradas que caben, 3,7 por frase, cubre el 67 %. Pero un recuento anterior, a dos voces solas y con reglas más
sencillas, encontró que **la melodía de otro coral cabe tantas veces como la propia** (88 % las dos). Así que caber no es motivo para
recomendar un lugar. Lo son los parecidos, cada uno con su nombre: empieza en la nota de la frase, coincide con una nota
del cantus o llega a ella, está al derecho, responde a una entrada que ya está o la refleja. Todos pesan lo mismo: es una
propuesta, no un recuento.

## Las voces

Las del Estudio 96, que ahora oyen la línea: debajo del cantus ocupa el lugar de la contralto, y encima es una quinta
voz. Si un camino de acordes no tiene voces, o las tiene con una falta, se sortean otros, hasta 24. En las mismas frases,
con el primer lugar de cada mapa y el último (855 casos, `node tools/voices.mjs`), hay voces en 776 (91 %), sin ninguna
falta en 622 (73 %). Las demás lo dicen con ⚠: quintas u octavas seguidas con la línea, o el tenor por encima de ella.

## Lo que aún no está

El contramotivo invertible de la línea; más de una frase, y lo que va entre ellas; la línea rápida en el bajo; figuración
en las voces que no llevan la línea; compases ternarios; los modos eclesiásticos; un parecido que atienda al plan tonal.

## Archivos

`engine/harmony.cljc` (los acordes, los caminos, el sorteo), `engine/line.cljc` (la línea y sus reglas),
`engine/prelude.cljc` (el mapa, los parecidos, las voces, la traza), compilados a `kairotic/*.mjs` con Squint
(`node tools/compile.mjs`). `steps.edn`: los recuentos, hechos con `node tools/steps.mjs`. Pruebas: `tests/kernel.html` y
`tests/page.html`.
