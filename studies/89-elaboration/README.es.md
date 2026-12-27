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
espectral serían otros pasos y otras reglas sobre él (la #731 trae la tabla). Un paso cuyos lugares no se pueden elegir
uno a uno, sin mirar hasta el final, trae su propia búsqueda (`:search`): los cuatro pasos del
[Estudio 93](../93-tetrachord/) son pasos de este núcleo. `told` dice una traza en la forma que comparten todos los
motores ([Motores que proponen](../../docs/engines.es.md)).

## Encima del paso 1: el plan del coral (`engine/plan.cljc`)

Antes de las cadencias, una decisión para el coral entero: en qué tonalidad cierra cada frase y si su cadencia cierra,
queda abierta en el V o es rota (una *celda* por frase). La fila se busca entera (programación dinámica sobre las
frases), de modo que fijar la celda de una frase, o la cadencia de una frase, rehace las frases de antes y las de
después. Sus costes se cuentan en Bach: la tonalidad y la clase de una frase según su lugar entre seis (primera,
temprana, central, tardía, penúltima, última), el paso entre las tonalidades de dos frases seguidas, y lo que cuesta la
cadencia más barata de la celda bajo la soprano (el plan no pide a la soprano lo que no puede dar). Después, el paso de
las cadencias elige dentro de la celda del plan (la regla dura `cadence/in-plan`). La página muestra la fila del plan,
las otras celdas de cada frase con cuánto más cuesta la fila entera pasando por cada una, y las filas siguientes;
desmarca *the plan of the chorale first* para compararlo con las cadencias solas. *Draw* sortea también el plan,
entre todas las filas que dejan los pins, tan a menudo como dice su coste: la fila más barata es siempre la más
común, y Bach no siempre la escribe.

## Paso 1: las cadencias (`engine/cadences.cljc`)

En cada calderón, la cadencia entera es una sola decisión: la tonalidad (la del coral, una de sus cinco vecinas o, por intercambio modal, el otro modo de su tónica o de su dominante), el
tipo (auténtica, por grado conjunto, plagal, semicadencia, frigia, rota), las tres últimas negras del bajo, lo que lleva
el V (nada, una 7ª, un 4–3, un 6/4), el acorde sobre el bajo antes de las dos de la cadencia (ii6/5, IV, I6…, con su 7ª
o sin ella) y, cuando la soprano repite su última nota, en qué negra llega el último acorde. Cada cadencia es un caso de
una fórmula con nombre (IJzerman, caps. 3 y 6: simple, compuesta con 6/4 o 4–3, con 6/5 sobre fa, de tenor, por la
sensible, plagal, semicadencia, frigia, rota), con lo que la fórmula pide a los pasos de debajo (la 7ª del ii6/5 tenida
en su voz desde el acorde anterior; en V–vi, la sensible sube y las otras voces bajan).
Reglas duras: las dos últimas notas de la soprano dentro de sus acordes; una 7ª en la soprano preparada y resuelta
bajando por grado, salvo si es de la familia del V y su acorde va adonde lleva, o si es de paso (IJzerman, caps. 4, 6 y
7); ni 5ªs ni 8ªs seguidas al cerrar; la última frase en la tónica (salvo en un modo eclesiástico, o si las frases son un fragmento: `:passage` en `:given`). Reglas blandas,
contadas en Bach (`engine/cadence_tables.cljc`): a qué distancia está la tonalidad de la del coral, según el lugar de la
frase, y de la del cierre anterior; cuántas notas de la soprano de la frase deja fuera de su escala; el tipo bajo las
dos últimas notas de la soprano; la llegada del bajo; el acorde sobre ella, ordenado entre los que caben sobre ese
bajo; la figura del V; la parte del compás; la sensible de la soprano;
el último acorde tenido; y la nota de la soprano antes de la cadencia fuera del acorde. Las tablas se cuentan en la
tonalidad que el corpus lee al final de cada frase (con las cuatro voces): tres notas del bajo solas admiten más de una
tonalidad en la mitad de las frases de Bach.

## Paso 2: el bajo entero (`engine/bass.cljc`)

Bajo cada frase, el bajo desde su primera negra hasta el calderón, dentro de la cadencia que eligió el paso 1: su
tonalidad, el bajo de sus dos últimas negras y los acordes sobre ellas no cambian. El paso 1 deja dos huecos, que se
llenan aquí: la negra antes de la cadencia, cualquier bajo de la *familia* de la cadencia (las cadencias de la misma
fórmula, tonalidad, tipo y figura que dejan pasar las reglas duras del paso 1), con lo que el paso 1 cobra a cada una
de más sobre la que eligió (`bass/cadence-member`); y la octava de cada nota. Las candidatas son las líneas del puente
del Estudio 63 (`studies/76-continuo/kairotic/under.mjs`): la red de todos los bajos y acordes bajo la soprano, con los
costes que el Estudio 76 contó en Bach, a la que se dice qué decidió el paso 1 en cada negra de la cadencia (`allowAt`,
`keysAt`), sorteada 32 veces con semilla fija, cada bajo una vez. Las reglas con nombre agrupan los costes del propio
puente como los nombra un músico (el acorde sobre cada nota, el bajo contra la soprano, su movimiento, su registro, sus
tonalidades, sus disonancias, cómo empieza y acaba): juntas son lo que el puente cobra a una línea, y en la página cada
una se puede pesar o apagar. Un peso reordena las líneas sorteadas; no sortea otras (los pesos del propio puente siguen
como los afinó el Estudio 76).

**Una segunda fuente: el partimento** (`engine/schemata.cljc`). Las líneas del puente son las maneras más comunes bajo
cada negra, y las más baratas tienen poco carácter: en 147 frases apartadas van en 10ªs con la soprano más que las de
Bach, tienen menos clases de nota, menos ámbito y ningún salto de octava, y bajo el puente la línea de Bach es menos
probable que la más barata en 127 de 141. En Vater unser im Himmelreich (BWV 245/5) Bach escribe 8 dominantes
secundarias y las 12 líneas más baratas, unas 3: el puente no las sortea, pongas los pesos que pongas. Por eso el paso
2 tiene una segunda fuente: los esquemas del partimento de @kairotic/cac (IJzerman, caps. 1, 2 y 5: 7–6, 2–3, quinta
abajo cuarta arriba, fauxbourdon, romanescas, Prinner, Quiescenza, Fenaroli, Folía…), cada uno leído como esqueleto (su
bajo grado a grado, lo que pone encima de cada nota) y colocado bajo la soprano donde sus notas encajan (todas las
negras fuertes, todas las débiles menos una), en la tonalidad del coral y en la de la cadencia; el puente escribe las
seis mejores colocaciones por esas notas, y las que lo admiten también con dominantes secundarias por el camino (un V7
sobre cada nota que está una 4ª por debajo de la siguiente; la sensible y el V6/5 bajo un paso que sube). Cada línea
dice de dónde viene y por qué está ahí.

**Una tercera fuente: figuras de contrapunto** (`engine/figures.cljc`). Los esquemas son maneras con nombre para un
tramo de bajo en sí mismo; estas son maneras con nombre para un bajo frente a *esta* soprano: retoma un motivo de la
soprano una, dos o tres negras después, a la octava o a la 5ª o la 4ª por debajo (imitación); canta al revés tres notas
por grado de la soprano, o su 3ª (intercambio de voces); va por grado en sentido contrario mientras la soprano va por
grado, desde una octava o una 10ª por debajo (la cuña); o lleva una figura que nombraron los tratadistas de la retórica
musical: bajar o subir por grado cinco negras o más (catabasis, anabasis; Kircher) o bajar por semitonos de ① a ⑤ en
menor (el passus duriusculus; Bernhard). Cada una se busca donde sus notas son consonantes con la soprano (todas las
negras fuertes, todas las débiles menos una), y el puente escribe la línea por ellas, como con un esquema. La figura es
el argumento de la línea: la línea dice qué figura, dónde y por qué, y su coste solo lo rara que es.

**Una cuarta fuente: el esqueleto del Estudio 93** (`skeleton-of` en `engine/bass.cljc`, sobre
`studies/93-tetrachord/engine/skeleton.cljc`). Otro motor escribe la línea entera, nota contra nota bajo la soprano, una
nota por negra: los dos juegos de reglas con que el Estudio 93 escribe su esqueleto, tal cual, el contrapunto (canon-2,
las reglas de los Estudios 38–46) y el partimento (partimento-1, Estudios 51–59, con la regla de la octava dando a cada
nota su acorde), sin las reglas del principio y el final de la pieza, dentro de la cadencia que eligió el paso 1. Bajo
una frase las líneas son demasiadas para escribirlas todas, así que se guardan las más baratas según los costes del
propio esqueleto, negra a negra (un haz de 150); las seis más baratas, una por línea de clases de altura, van al
puente, que mantiene esas clases en cada negra y elige los acordes sobre ellas y sus registros. Cada línea dice qué
juegos de reglas la aceptan. En los 12 corales apartados (70 frases): el contrapunto acepta el bajo del propio Bach en
23 frases y el partimento en 13; hay líneas del esqueleto en 66 frases, caben voces bajo alguna en 50, y la primera
queda 11.ª según el coste del puente (mediana): una alternativa para escuchar, casi nunca la más barata (una vez de 70).
40,6 s por coral en Node, frente a 36,8.

**Una quinta fuente: los moldes de disonancia** (`engine/moulds.cljc`, `mould-lines` en `engine/bass.cljc`). Ocho
séptimas preparadas, como datos: ii6/5, V6/5, IV6/5, V4/2, V7, ii7, ii4/2 y IV7. Cada una es el acorde que el bajo y
el puente deben tomar en una negra, con la nota de su séptima en el acorde anterior (una tríada) y su resolución un
grado por debajo en el acorde siguiente. Bach las escribe 463 veces en 406 de 1 832 frases de calibración, con la
séptima ligada en la misma voz y bajando (`tools/moulds.mjs`): el ii6/5 218 veces, el 89 % en la cadencia. Cada molde
se coloca bajo la soprano antes de la penúltima de la cadencia, los más frecuentes primero (seis como mucho). La línea
que da no tiene otra séptima que preparar antes de la cadencia, y escribe qué voz liga la séptima (`:tie`): la soprano
o el bajo si la ligan, si no una voz interior, que el paso 4 mantiene (`tie-inners` en `engine/voices.cljc`: contralto
o tenor, primero el que más la liga en Bach, en cada octava que cabe). Donde el apéndice II de IJzerman tiene la misma
séptima (el 6/5 sobre ④, el 2–3 en la voz inferior), el molde lo nombra. En los 12 corales apartados (70 frases), el
motor elige una línea de molde en 8; las voces ligan una séptima preparada en 27 de las 67 frases que rellenan, frente
a 26 sin moldes (Bach, en esas frases, 15 de 70: el motor ya preparaba el ii6/5 de la cadencia). Lo que ganan es poder
elegir la séptima, no la cuenta. 68 s por coral en Node, frente a 45.

**A través del calderón.** El bajo de cada frase sigue desde el de la anterior: la regla *bass/join* pesa el salto
desde el último bajo de la frase anterior (la línea que la página muestra para ella, fijada o la más barata) hasta el
primero de esta línea, según cuánto más o menos que al azar sigue así el bajo de Bach (el final de una frase frente a
los comienzos de las demás frases de su coral): la octava y la misma nota mucho más (16,5 % de sus enlaces frente a
6,4 % al azar; 17,7 frente a 10,7), una 6ª o una 7ª, o más, mucho menos (8,4 frente a 18,4; 2,0 frente a 5,7). El
puente dibuja además líneas que empiezan en esa nota, su octava, o una 4ª o 5ª de ella («bridge, from the phrase
before»). Fijar una línea reescribe las frases siguientes. El otro hueco acordado para el paso 2, la inversión del
acorde final, queda cerrado: Bach acaba una frase en un acorde invertido en 40 de 2131 (1,9 %).

**Cómo se escribe la línea.** Sus notas se escriben en la tonalidad que el puente lee bajo cada negra, y una nota fuera
de la escala según adónde va: un semitono arriba, como la nota de debajo alterada hacia arriba (fi a sol); un semitono
abajo, como la de encima alterada hacia abajo (te a la). En los bajos del propio Bach, con sus tonalidades, acierta el
99,9 % de 17 941 notas (el 99,8 % en menor; la tonalidad sola, el 99,5 %, escribía las sensibles con bemol). Bajo cada
nota, su cifrado como lo lee un continuista, y el de Bach bajo el suyo, leído de sus cuatro voces (· donde no forman
acorde: una nota de paso, un retardo).

**Los rasgos describen, no juzgan.** Cada línea lleva sus rasgos (notas fuera de la tonalidad, dominantes secundarias,
saltos y saltos de octava, movimiento contrario a la soprano y en 3ªs, 6ªs o 10ªs con ella, ámbito, clases de nota), y
los de Bach se leen al lado desde sus cuatro voces. Un rasgo no pesa nada: el coste sigue siendo lo que era, un aviso de
lo rara que es una línea según las cuentas de Bach, no una medida de lo buena que es.

## Paso 4: las voces interiores (`engine/voices.cljc`)

Entre la soprano y la línea que eligió el paso 2, la contralto y el tenor como los escribe bach-4, del Estudio 76
(`studies/76-continuo/kairotic/rules.mjs`, `fromOuter`). Sus reglas son duras (sin 5ªs ni 8ªs paralelas, la 7ª baja
por grado, la sensible sin doblar…) y sus costes son los de Bach, contados de sus voces interiores (cómo toman las
notas de cada acorde, cómo se mueven y cuánto se separan). **El cifrado de la línea se obedece**: cada acorde es el que
escribió el paso 2, y el paso 4 nunca lo cambia (el orden de la escalera: un paso posterior no altera uno anterior).

Por eso el paso 2 pregunta antes. Su regla dura *bass/inner-voices* descarta una línea bajo la que ninguna contralto y
ningún tenor obedecen su cifrado, y dice dónde se paran (la negra y la regla de bach-4 que más descarta ahí), salvo que
ninguna línea de la frase lo permita: entonces la línea se queda y el paso 4 dice dónde se paran las voces. El puente
dibuja diez líneas desde el último bajo de la frase anterior (antes, cuatro), porque muchas se descartan.

Una candidata del paso 4 es una realización. Cuántas hay bajo la línea se cuenta exactamente; se sortean doce (el motor
de bach-4 cerca de su más barata, luego más libre, y algunas al azar entre todas) y las ordenan reglas con nombre que
agrupan los costes de bach-4: *voices/spacing*, *voices/roles* (qué nota del acorde toma cada voz), *voices/doubling*,
*voices/lines* (cómo se mueven), *voices/against-outer*, *voices/dissonance* y *voices/other* para el resto. En la
página cada peso se puede arrastrar y cada regla apagar; al pasar sobre una realización se ve y se oye en la partitura,
y un clic la fija.

En 24 corales apartados (142 frases, lo más barato de todo, sin sorteo; `tools/voices.mjs`): se escriben contralto y
tenor en 138; en 4 ninguna línea de la frase lo permite. El paso 2 descarta por ello 24,6 líneas por frase (quedan 17,1),
y elige otra línea que sin la regla en 49 de las 142 frases, con rasgos casi iguales (saltos 2,97 por frase frente a
3,15, movimiento contrario 2,89 frente a 3,01, ámbito 9,7 semitonos).
Bajo una línea hay una mediana de 2 560 realizaciones. Las voces interiores repiten, van por grado, por 3ª y saltan el
27,8 / 43,6 / 18,1 / 10,5 % de las veces (Bach 29,6 / 39,0 / 20,1 / 11,3); soprano y contralto a 4,9 semitonos (Bach
5,5), contralto y tenor a 5,0 (5,5), tenor y bajo a 10,4 (8,5). El bajo cifrado del propio Bach, leído igual, deja que
las voces de bach-4 lo obedezcan en 50 de 70 frases apartadas: sus reglas duras descartan también a Bach en una de cada
tres frases (por debajo del bajo, la 7ª que baja por grado), y con el cifrado como deseo, en 69.

**Rasgos, no faltas.** Las reglas duras de bach-4 rechazan la contralto y el tenor del propio Bach en el 43 % de sus
2 272 frases (con sus corcheas como licencia; primera regla que rechaza: la sensible doblada 125, el tenor por encima de
la contralto 118, contralto y tenor a más de una octava 94). El estilo del paso 4, *bach-4-traits* (en `voices.cljc`; el
paquete rules no cambia), deja que las voces se crucen, se separen más de una octava y doblen la sensible, y cada vez
pagan −log de lo a menudo que lo hacen las voces de Bach, negra a negra (`tools/voices.mjs --traits`: el tenor sobre la
contralto en el 1,34 % de sus negras, contralto y tenor separados el 1,08 %, la sensible doblada el 4,05 %). Son las
reglas *voices/crossing*, *voices/apart* y *voices/leading-tone*. bach-4-traits acepta las voces de Bach en el 69,9 % de
sus frases (bach-4, 57,3 %); lo que aún lo rechaza se lee en negras: una disonancia en negra débil que no va por grado
76, una voz bajo el bajo 66, una nota ligada que no baja en su disonancia 51. En los mismos 24 corales apartados, el
paso 2 sigue descartando 24,3 líneas por frase (antes 24,6) y 4 frases siguen sin línea con voces: bajo las líneas del
motor, lo que rechaza las voces es el acorde que pide el cifrado contra la soprano, no estos rasgos. Bajo una línea hay
ahora una mediana de 4 180 realizaciones (2 560).

**Una séptima con una nota de menos.** Bajo un 6/5 cuya soprano está en la octava del bajo, cuatro voces no pueden tocar
el acorde entero, y bach-4 lo pide entero. Bach deja fuera una nota de una séptima invertida pocas veces: el 6/5 sin su
5ª en el 0,138 % de sus negras, el 4/2 sin su 5ª el 0,186 %, el 6/4/3 sin su 3ª el 0,117 % (completos: 6,448, 3,362 y
2,480 %; 14 516 negras de calibración). En el estilo del paso 4 también es un rasgo (*voices/incomplete*: la nota fuera,
la del bajo doblada, pagando −log de esas proporciones). En 12 corales apartados (70 frases) el paso 2 descarta 23,4
líneas por frase por falta de voces (antes 25,7) y quedan 17,6 (15,2); las 3 frases sin ninguna línea con voces
siguen igual. Donde las voces se paran bajo una línea (6 corales apartados, 1 138 líneas), soltar el cifrado de esa
sola negra las deja pasar en el 53 % (6/5 256, 7 176, 6/4 83), soltar también el anterior en otro 7 %; solo el 5 % se
para con todo el cifrado libre. Lo que queda es sobre todo llegar al acorde, una séptima preparada desde el anterior,
no el acorde solo.

**Una séptima que ninguna voz puede preparar.** Bach prepara una disonancia y la resuelve bajando por grado 1 107 veces
en 1 833 frases de calibración (el 45 % de ellas). Una séptima fuera de la familia del V y del vii° cuya nota no está
en ninguna voz del acorde anterior no se puede preparar: bajo una línea así las voces fallan 9 de cada 10 veces (679 de
745 líneas, 12 corales apartados). El paso 2 lo dice por su nombre (*bass/seventh-prepared*, con la negra): de las 23,4
líneas por frase descartadas por falta de voces, 8,3 son esto. Solo descarta líneas bajo las que las voces no caben,
así que no pierde ninguna (66 líneas con una séptima así sí admiten voces, con la séptima libre o de paso). Da un
porqué; no crea líneas nuevas.

## Grados en do móvil (`engine/tonal.cljc`)

Todo lo que dice una cadencia se dice en do móvil, con el menor leído desde do (do re me fa sol le te, con la y ti
alteradas): el V es sol-ti-re en los dos modos y una regla se escribe una vez para todas las tonalidades. Debajo de las
sílabas está la línea de quintas, como la guarda `kairotic.spell`: la tónica de una tonalidad es su lugar en ella (do 0,
sol 1, fa −1), una sílaba es un lugar sobre la tónica (do 0, sol 1, fa −1, ti 5, fi 6, te −2, me −3, le −4) y las
tonalidades se nombran con mayúscula las mayores y minúscula las menores (`Gb`, `c#m`), como las lee la app. La distancia entre dos tonalidades es la de sus armaduras,
una más si cambia el modo. Una nota que suena se lee como la sílaba de su clase de altura entre ra y fi, la ventana en
que se escriben los corales.

## El motor es Clojure compilado

`engine/*.cljc` se compila a `kairotic/*.mjs` con [Squint](https://github.com/squint-cljs/squint), fijado en la 0.16.220;
los compilados se guardan, así que el estudio se abre con un servidor estático, y el CI comprueba que son lo que
compilan las fuentes. El código compilado carga el runtime de Squint (EPL-1.0) desde npm en Node y desde jsDelivr en
una página (`kairotic/squint-core.mjs`). En un bucle caliente, compara números con `==`: `=` es la igualdad profunda de
Clojure (5–6× más lenta en la prueba de velocidad de la #731; el mismo código en Scittle iba unas 50× más lento que
compilado).

Las herramientas que cuentan y miden (`tools/*.cljc`: las tablas, el catálogo, la cobertura, las medidas de cada paso)
también son Clojure, compiladas igual a los `tools/*.mjs` de al lado, que se ejecutan en Node como antes y dan las mismas
cifras. Dos siguen en JavaScript: `tools/compile.mjs`, que lanza el compilador, y `studies/_shared/compile.mjs`, la
compilación misma.

```sh
npm install --no-save squint-cljs@0.16.220
node studies/89-elaboration/tools/compile.mjs            # tras cambiar engine/*.cljc o tools/*.cljc
node studies/89-elaboration/tools/compile.mjs --check    # lo que corre el CI
node studies/89-elaboration/tests/kernel.mjs             # las pruebas del motor, en Node
```

## La página

**De arriba abajo, un nivel cada scroll.** Lo que vale para todo el coral queda siempre a la vista arriba (el coral,
▶, Draw, Cheapest, Unpin all, tus elecciones). Luego, al bajar, la página baja la escalera: **1** el plan del coral, con
el coral entero debajo; **2** las cadencias, una ficha por frase y las alternativas de la elegida; **3** una frase, su
bajo entero (paso 2) y sus voces interiores (paso 4); y al final, plegado, el porqué (regla por regla, tus marcas y
notas, el código). El estilo de cada nivel, sus reglas y pesos, está plegado debajo de él; no se quita ninguno. El
cifrado está siempre a la vista: bajo el bajo del coral entero (el de cada línea como lo escribe un continuista, o los
acordes de la cadencia antes de que el paso 2 escriba la línea) y bajo la frase. Cuando la página lleva un momento
quieta, se escriben por adelantado el bajo y las voces de la frase siguiente, así que pasar a ella es inmediato (0,2 s;
antes 3 s); el paso 1 se rehace en 0,6 s en vez de 1,6, con las mismas elecciones (el núcleo guarda lo que dice de
una cadencia una regla que solo lee la cadencia y su lugar, `core/ask`).

**Una frase.** Una frase cada vez (◀ ▶, o una ficha): su soprano sobre las tres notas del
bajo de la cadencia de Bach y de la del motor, cada una cifrada como la lee un continuista (`ii6/5 – V7 – I`,
`I6 – IV – V`, de `cadences/figured-bass`), con su tonalidad, su tipo y su fórmula, y el puesto de la de Bach en la
lista (o qué regla dura la rechazó, o que ninguna candidata la suena). Debajo, regla por regla, lo que cuesta cada
una, con su porqué: una regla que cuesta más a la de Bach empuja hacia la del motor, y una que cuesta más a la del
motor empuja hacia la de Bach, primero los empujes mayores. Pasa por encima de una alternativa para ponerla en el
lugar del motor; haz clic en una regla para ver su código; escucha cualquiera de las dos sobre la soprano.

**Lo habitual.** El catálogo de las cadencias de Bach (`tools/catalogue.mjs`, `engine/reading.cljc`,
`data/catalogue.json`: sale del corpus, CC BY-NC-SA, y se queda aquí) lee la cadencia de cada frase de sus cuatro
voces, en el tiempo y en su corchea: los tres acordes cifrados, lo que lleva el V y la fórmula (2032 de 2271 frases;
las 239 sin fórmula se listan por su forma, las más frecuentes primero, para ponerles nombre). La vista muestra su
cadencia leída así y, junto a cada cadencia, cuántas veces cierra Bach con esa fórmula bajo las mismas dos últimas notas
de la soprano. Las cuentas dicen qué es habitual; si una cadencia sirve, se oye.

**El bajo entero.** Bajo las cifras, *Step 2 · the whole bass*: el puente escribe el bajo de la frase bajo su cadencia
(un segundo o dos la primera vez; las líneas se guardan para esa cadencia), y la voz del motor y la de Bach muestran la
línea entera. Las líneas salen de la más barata a la más cara, con nombres de notas y cifras, y lo que más pesa en cada
una; se nombran la negra antes de la cadencia y las notas de su familia. Al pasar sobre una línea se ve y se oye en el
lugar del motor; un clic la fija (otro la suelta). Debajo, las reglas del paso: al arrastrar un peso las líneas se
reordenan mientras se mueve; al desmarcar una, se apaga. *Write every phrase's bass* escribe las demás, frase a frase,
en la partitura del coral entero. *One a source* muestra la línea más barata de cada fuente (el puente, cada esquema, cada figura; al
pasar sobre la fuente se lee el porqué); desmarcado, las 12 más baratas. Los rasgos de cada línea, junto a los de Bach.

**Marcas, y una voz para las cifras.** Bajo las cifras, marca la cadencia del motor según la oyes: ✓ sirve (queda
fijada en su frase) o ✗ no sirve, con su porqué. Las marcas se guardan en el navegador y se listan (× quita una), y el
motor las lee como una regla dura, `cadence/heard`: una cadencia que suena como una marcada ✗ (el mismo modo, tipo,
bajo y dos últimas notas de la soprano, su `sound-key`) deja de proponerse allí, y su porqué es el de la marca. Una
marca vale solo en su frase; con ⇧ vale dondequiera que la cadencia suene igual (✗: en todas las frases de todos los
corales; ✓: fijada en cada frase de este coral donde esté entre las opciones), y dice cuántas frases toca. Las cadencias que suenan igual con solo la soprano y el bajo, salvo una voz interior (ii6/5 o IV sobre fa, un V
con o sin su 4–3), lo dicen en la lista. *Una voz que suena las cifras* (apagada al empezar) añade una nota en fantasma
por acorde bajo la soprano: la que piden sus cifras y no suenan ni la soprano ni el bajo, primero la que lo distingue
del acorde más llano sobre ese bajo (la 6 del ii6/5), y el 4–3 o el 6/4–5/3 del V. No es una voz del coral ni el paso
4; una marca hecha mientras suena vale solo para las mismas cifras.

**El coral entero**, debajo: la soprano del coral en un continuum, la cadencia de cada frase debajo en fantasma (las fijadas, sólidas), una ficha por
frase con el puesto de la cadencia de Bach en la lista. Las alternativas de una frase se listan por tonalidad: una pestaña por cada tonalidad en que puede cerrar, con su coste más bajo y cuántas cadencias tiene (la de Bach, marcada); elegir una pestaña solo enseña sus cadencias, con su puesto entre todas. Pasa por encima de una alternativa: se dibuja en su sitio y se
iluminan en el código las reglas que la juzgaron. Haz clic: queda fijada. Mantén ⌥: las tres siguientes, debajo.
Arrastra un peso o desmarca una regla: la lista se rehace mientras arrastras. Clic en el nombre de una regla: se marcan
las frases en que habló, y su código. Las notas se guardan con la cadencia y las reglas que la pusieron primera, y se
copian como EDN.

**Tus elecciones, en orden.** Cada elección en la página (una cadencia, una celda del plan, una línea del bajo, las
voces interiores fijadas o devueltas; un peso al soltarlo, una regla encendida o apagada; Draw, Cheapest, Unpin all) se
guarda en este navegador en el orden en que se hizo, como un cambio de la historia tal como los clasifica la app
(Estudio 92: `:i`, `:type`, `:event`). Una elección que fija un lugar lleva además su decisión en la forma de traza que
comparten todos los motores ([Motores que proponen](../../docs/engines.es.md): `:step :place :chosen :by :remain
:alternatives`, cada alternativa con su coste y sus juicios): qué se eligió, quién, entre qué, y por qué costaba lo que
costaba. **Export my choices** las descarga para el coral que se ve, con lo que está fijado ahora y cada frase como
suena; **Clear** las olvida.

## Herramientas y lo que encontraron (22 de diciembre de 2026)

| herramienta | qué |
|---|---|
| `tools/count.mjs` | cuenta las tablas de las reglas blandas sobre los corales de calibración (número no múltiplo de 5) |
| `tools/coverage.mjs [calibration\|held-out]` | cuántas cadencias de Bach puede decir el catálogo, y por qué no las demás |
| `tools/measure.mjs [held-out] [--rules]` | en qué puesto queda la cadencia de Bach, cada coral corrido como lo corre el motor |

- **Cobertura**: el 89,9 % de las 1832 frases de calibración y el 91,3 % de las 439 apartadas. El resto: ninguna fórmula
  del catálogo suena las notas de Bach (5,7 % en las apartadas; lo más común, un V tenido tres negras o un acorde de
  tónica tenido sobre un bajo que se mueve), la penúltima nota de la soprano disonante en la parte (1,6 %), una última
  frase fuera de la tónica.
- **Orden, en las apartadas** (73 corales, 439 frases, lo más barato, sin sorteos): la cadencia de Bach es la primera en
  el 17,3 %, está entre las tres primeras en el 30,1 %, puesto medio 31 de 258 que quedan; al azar entre las que quedan
  sería la primera en el 0,7 %. El cierre solo de la primera candidata (sus dos últimas notas del bajo) es el suyo en el
  52,4 %; su tonalidad es la que lee el corpus en el 60,4 %.
- **Qué hizo cada cambio** (apartadas; primera / entre las tres primeras / la tonalidad del corpus): el 21 de diciembre,
  13,0 % / 30,3 % / 51,5 %; las tablas contadas en la tonalidad del corpus y las notas de la soprano como indicio de la
  tonalidad, 13,9 % / 26,4 % / 62,4 % (sus notas en su tonalidad, entre las tres primeras: 20,5 % → 23,0 %); las 7ªs,
  15,0 % / 28,5 % (7ªs o 9ªs sin preparar sobre el bajo: 104 → 39; las de Bach, 13); el do móvil, con un VII en menor,
  15,3 % / 28,9 %; la tonalidad por su distancia a la del coral, elegida sobre los corales de calibración (allí, primera
  17,0 % → 18,1 %), 17,3 % / 30,1 % / 60,4 %.
- **Las fórmulas, con el acorde antes del V**: la cadencia dice ahora también ese acorde, una elección más fina (quedan
  1104 candidatas por frase, no 258). La cadencia entera de Bach, ese acorde incluido, es la primera en el 14,4 % de las
  apartadas (18,0 % en calibración); sin mirar ese acorde, su bajo y su figura son los primeros en el 16,6 % (antes,
  17,3 %) y están entre los tres primeros en el 24,6 % (antes, 30,1 %): las tres primeras a menudo solo difieren en ese
  acorde. Su ii6/5–V–I es la primera elección más común. Correr un coral tarda el doble (0,3 s en Node, 0,6 s en la
  página mientras se arrastra un peso).

Falta: oír una cadencia con sus voces interiores (`bach-4` sobre un bajo que solo escribe el paso siguiente) y el mazo de
escucha de la #731, fijado antes de oírlo.
