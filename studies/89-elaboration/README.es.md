# Estudio 89 · elaboración

*[Read in English](README.md)* · Discusión [#731](https://github.com/bonuoq/kairotic/discussions/731) (y #353)

Un modelo para los problemas de composición y su primer caso: un coral a cuatro voces bajo una soprano dada, paso 1,
las cadencias. Es el segundo motor de corales que anunció el cierre de la #353, construido de arriba abajo; el motor de
aquel ciclo queda como referencia ([Lo que encontró el ciclo de corales](../../docs/chorale-cycle.es.md)).

## El modelo (`engine/core.cljc`)

Un problema es una escalera de pasos. Cada paso elige, lugar por lugar, entre candidatos que juzgan reglas con nombre
—una regla dura descarta, una blanda cuesta— y guarda cada juicio con su porqué. Un estilo dice qué reglas están
encendidas y cuánto pesa cada regla blanda. Lo que eligió un paso anterior le llega al siguiente como dado y este no
lo puede cambiar: el núcleo guarda el orden de prioridades. Fijar es la elección del músico; lo demás se sortea (lo más
barato, o según el coste con una semilla). Una regla blanda *contada* en un corpus nombra su contexto y su resultado, y
la misma lectura cuenta el corpus y pone precio a un candidato. Nada del núcleo sabe de corales: una fuga o un campo
espectral serían otros pasos y otras reglas sobre él (la #731 trae la tabla).

## Paso 1: las cadencias (`engine/cadences.cljc`)

En cada calderón, la cadencia entera es una sola decisión: la tonalidad (la del coral o una de sus cinco vecinas), el
tipo (auténtica, por grado conjunto, plagal, semicadencia, frigia, rota), las tres últimas negras del bajo, lo que lleva
el V (nada, una 7ª, un 4–3, un 6/4) y, cuando la soprano repite su última nota, en qué negra llega el último acorde.
Reglas duras: las dos últimas notas de la soprano dentro de sus acordes; ni 5ªs ni 8ªs seguidas al cerrar; la última
frase en la tónica (salvo en un modo eclesiástico). Reglas blandas, contadas en Bach (`engine/cadence_tables.cljc`): la
tonalidad según el lugar de la frase, el tipo bajo las dos últimas notas de la soprano, la llegada del bajo, la figura
del V, la parte del compás, la tonalidad tras el cierre anterior, la sensible de la soprano, el último acorde tenido; y
la nota de la soprano antes de la cadencia fuera del acorde.

## El motor es Clojure compilado

`engine/*.cljc` se compila a `kairotic/*.mjs` con [Squint](https://github.com/squint-cljs/squint), fijado en la 0.16.220;
los compilados se guardan, así que el estudio se abre con un servidor estático, y el CI comprueba que son lo que
compilan las fuentes. El código compilado carga el runtime de Squint (EPL-1.0) desde npm en Node y desde jsDelivr en
una página (`kairotic/squint-core.mjs`). En un bucle caliente, compara números con `==`: `=` es la igualdad profunda de
Clojure (5–6× más lenta en la prueba de velocidad de la #731; el mismo código en Scittle iba unas 50× más lento que
compilado).

```sh
npm install --no-save squint-cljs@0.16.220
node studies/89-elaboration/tools/compile.mjs            # tras cambiar engine/*.cljc
node studies/89-elaboration/tools/compile.mjs --check    # lo que corre el CI
node studies/89-elaboration/tests/kernel.mjs             # las pruebas del motor, en Node
```

## La página

La soprano del coral en un continuum, la cadencia de cada frase debajo en fantasma (las fijadas, sólidas), una ficha por
frase con el puesto de la cadencia de Bach en la lista. Pasa por encima de una alternativa: se dibuja en su sitio y se
iluminan en el código las reglas que la juzgaron. Haz clic: queda fijada. Mantén ⌥: las tres siguientes, debajo.
Arrastra un peso o desmarca una regla: la lista se rehace mientras arrastras. Clic en el nombre de una regla: se marcan
las frases en que habló, y su código. Las notas se guardan con la cadencia y las reglas que la pusieron primera, y se
copian como EDN.

## Herramientas y lo que encontraron (21 de diciembre de 2026)

| herramienta | qué |
|---|---|
| `tools/count.mjs` | cuenta las tablas de las reglas blandas sobre los corales de calibración (número no múltiplo de 5) |
| `tools/coverage.mjs [calibration\|held-out]` | cuántas cadencias de Bach puede decir el catálogo, y por qué no las demás |
| `tools/measure.mjs [held-out] [--rules]` | en qué puesto queda la cadencia de Bach, cada coral corrido como lo corre el motor |

- **Cobertura**: el 90,2 % de las 1832 frases de calibración y el 91,3 % de las 439 apartadas. El resto: ninguna fórmula
  del catálogo suena las notas de Bach (5,7 % en las apartadas; lo más común, un V tenido tres negras o un acorde de
  tónica tenido sobre un bajo que se mueve), la penúltima nota de la soprano disonante en la parte (2,3 %), una última
  frase fuera de la tónica.
- **Orden, en las apartadas** (73 corales, 439 frases, lo más barato, sin sorteos): la cadencia de Bach es la primera en
  el 13,0 %, está entre las tres primeras en el 30,3 %, puesto medio 31 de 283 que quedan; al azar entre las que quedan
  sería la primera en el 0,7 %. El cierre solo de la primera candidata (sus dos últimas notas del bajo) es el suyo en el
  44,2 %.
- **Cada regla contada apagada** (primera / entre las tres primeras): la llegada del bajo es la que más pierde apagada
  (3,4 % / 17,8 %); la figura del V ayuda a las tres primeras, no a la primera (14,6 % / 23,7 % apagada).

Falta: oír una cadencia con sus voces interiores (`bach-4` sobre un bajo que solo escribe el paso siguiente) y el mazo de
escucha de la #731, fijado antes de oírlo.
