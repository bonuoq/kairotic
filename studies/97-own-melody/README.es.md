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
2. **Escalera**: el cierre; la línea; un acorde por blanca, o por negra donde la línea corre; el bajo; las voces; el motivo. *What goes first* da la vuelta a la
   línea y los acordes: la línea primero, y la armonía la sigue, o la armonía primero, y solo las líneas que caben en ella tal como es.
3. **Moldes**: la melodía cuatro, ocho o dieciséis veces más rápida, tal cual o invertida, sobre el cantus o debajo: doce
   formas. Modelos: la BWV 668 de Bach, y los cánones por aumentación y por inversión de la BWV 769. La de dieciséis es nuestra.
4. **Elaboración**: la propia línea, y el motivo en las voces que no la llevan.
5. **Reglas**: donde puede empezar un acorde, la línea tiene una nota suya, o un retardo que baja un grado; en lo demás, una
   disonancia llega y sale por grado; la séptima de una dominante baja; ni quintas ni octavas seguidas con el cantus; ni
   saltos de tritono o de séptima; no cruza el cantus. El bajo tiene las suyas (más abajo). Lo que pones contra una regla se queda, con ⚠ y su motivo.
6. **Momento**: ninguno.
7. **Cómo sabemos que va bien**: los recuentos de más abajo, y de oído.

## La armonía

Qué acorde sigue a cuál está contado en los corales de Bach (`steps.edn`: todos menos uno de cada cinco, un acorde por
negra). Todos los caminos de acordes que van con el cantus, la línea y lo que has fijado se cuentan con exactitud; las
pruebas escriben 19 913 uno por uno, y las cuentas y su peso coinciden.

Un camino se **sortea**, cada uno con la frecuencia con que Bach da sus pasos, o es **el más probable**. La letra de cada
nota de la línea es fija; que sea fa o fa♯ lo dice el acorde. Así la misma línea mueve la armonía bajo la nota mantenida.

## La armonía va al pulso de la figuración

En un preludio coral, una nota mantenida durante una redonda no es un solo acorde. En nueve de los de Bach con la melodía
en notas largas (BWV 651, 657, 661, 669, 670, 671, 684, 686 y 688) la armonía va más o menos a un acorde por pulso, dure lo
que dure la nota:

| la nota dura, en pulsos | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| acordes que empiezan bajo ella | 1,05 | 1,74 | 2,60 | 3,23 |

Los ha leído un programa nuestro, no una persona. Ajustado con medio Orgelbüchlein a los análisis que escribieron sus
organistas, en el otro medio encuentra tantos acordes como ellos (0,92 por pulso, y 0,93), con la misma fundamental 8 de
cada 10 veces; en notas de tres pulsos o más encuentra más que ellos. La tabla es, pues, una cifra por arriba.

Así que el pulso es el de la línea: una blanca donde va en negras, una negra donde va en corcheas o semicorcheas. La página
**recomienda un número de acordes** según la tabla y lo que has puesto, y puedes cambiarlo y volver a él. Donde la línea
corre, un acorde puede durar una negra; en lo demás, una blanca, como antes. Fuera del pulso también puede cambiar, pero pesa
la décima parte.

En 101 frases apartadas (100 con la línea cuatro veces más rápida y 89 con dieciséis), un sorteo por frase
(`node tools/rhythm.mjs 1/36` a `8/36`):

| | acordes por redonda | pedidos | con voces | sin ninguna falta |
|---|---|---|---|---|
| cuatro veces más rápida, una entrada | 1,48 | 1,48 | 98 % | 92 % |
| … todas las que caben | 1,48 | 1,48 | 98 % | 86 % |
| ocho veces, una entrada | 1,48 | 1,48 | 100 % | 93 % |
| … todas las que caben | 1,78 | 1,58 | 100 % | 79 % |
| dieciséis veces, una entrada | 1,59 | 1,59 | 100 % | 99 % |
| … todas las que caben | 2,34 | 2,71 | 93 % | 75 % |

Lo que aún no está bien:

- en **una frase llena de entradas rápidas**, una de cada cuatro o cinco tiene voces con alguna falta, que la página dice con ⚠;
  casi siempre es un lugar donde los acordes que pide la línea no dejan otra salida al tenor;
- con la línea ocho veces más rápida, 3 de cada 10 acordes cambian fuera del pulso, frente a 1 o 2 de cada 10 en esos
  preludios: los piden las propias notas de la línea;
- con la línea dieciséis veces más rápida, una frase llena no llega a todos los acordes que pide, y vuelve al acorde que
  acaba de dejar el 22 % de las veces.

## El bajo

Bajo los acordes, que nunca cambia, cada acorde pone en el bajo una de sus notas: fundamental, tercera, quinta o, en una
séptima de dominante, la séptima. Con qué frecuencia tiene cada uno cada nota, y cuánto más a menudo que por azar sigue el
bajo por grado, por tercera o por salto, está contado (`bass.edn`) en dos lugares, a elegir: **39 preludios del Orgelbüchlein
de Bach** con la melodía arriba, o sus **corales**. Las reglas: la séptima en el bajo baja un grado; la sensible en el bajo
sube, o baja a la quinta de su tónica, o a la séptima del acorde siguiente si es una séptima de dominante a una quinta por debajo; a un 6/4 se llega y se sale por grado; en una séptima de dominante solo dobla al cantus en la fundamental; ni quintas ni octavas seguidas con el cantus;
el último acorde tiene su fundamental. Todos los bajos que las cumplen se cuentan, y uno se sortea. Haz clic en un acorde:
debajo de los acordes que podría ser están los bajos que podría tener, cada uno con su peso. El que elijas se queda, con su
acorde.

Antes, ninguna séptima de dominante estaba en segunda ni en tercera inversión. Ahora, en 436 frases apartadas, un sorteo
por frase, sin línea (el penúltimo acorde no se cuenta, porque aquí una frase es corta y cierra más a menudo que un preludio):

| séptimas de dominante, en % | fundamental | 3.ª | 5.ª | 7.ª |
|---|---|---|---|---|
| como en los preludios (201) | 37 | 32 | 20 | 11 |
| *los preludios de Bach (251)* | *25* | *32* | *21* | *22* |
| como en los corales (201) | 40 | 44 | 3 | 13 |
| *los corales de Bach (560)* | *15* | *46* | *3* | *37* |

**La séptima sigue en el bajo más o menos la mitad de veces que en Bach.** No es por los recuentos: sobre los acordes del
propio Bach, sin las reglas, dan sus cifras (28 de 140 dominantes en el modo mayor de los preludios, donde él tiene 31). Los
acordes se sortean antes, sin oír el bajo, y en 4 de cada 10 dominantes la séptima no tiene grado al que bajar, u otra
regla la rechaza.

**Solo se sortean bajos que las voces pueden seguir.** De cada acorde al siguiente se descarta un bajo cuando no hay contralto y
tenor que vayan con él, o ninguno sin falta, junto al cantus y la línea. Antes se sorteaba a ciegas, y una frase llena con la
línea ocho veces más rápida tenía voces en el 73 % de 52 frases; ahora, en las mismas, en todas (dieciséis veces: 47 frases,
del 64 al 94 %). Casi todos los fallos eran una séptima de dominante cuyas notas no tenían adónde ir sobre ese bajo. Cuando
todos los bajos tienen una falta en algún lugar, la página lo dice.

Dos **dominantes enlazadas** tienen además la salida que les da Bach: ante un acorde de séptima a una quinta por debajo, la
sensible baja un semitono a su séptima (en los corales contados, 4 de 6 veces en contralto y tenor, y 11 de 13 en el bajo).

## ¿Mueve la línea la armonía?

Con una melodía en redondas y muchos acordes, el Estudio 96 tiende a dar vueltas en V–I–V–I. La pregunta era si una línea
más rápida lo cambiaría. Cuántas veces vuelve la armonía al acorde que acaba de dejar, en 434 frases de los corales
apartados, con el mismo número de acordes en cada fila y la línea cuatro u ocho veces más rápida (`node tools/measure.mjs`,
12 minutos, o por partes: `1.5 1/4`; ocho sorteos por frase):

| | el camino más probable | sorteado |
|---|---|---|
| sin línea | 24,9 % | 15,2 % |
| una entrada | 20,0 % | 13,4 % |
| todas las que caben | 15,3 % | 13,3 % |
| *Bach, las mismas frases, en negras* | *17,1 %* | |

Con 1,5 acordes por redonda, más o menos. Así que:

- **la línea sí la mueve**, y cuanta más línea hay, menos vuelve atrás la armonía;
- buena parte de las vueltas venía de tomar siempre el paso más probable. Un camino sorteado vuelve más o menos tanto
  como Bach sin ninguna línea. Con la línea por toda la frase vuelve menos que él. Esto no vale para
  una frase llena con la línea dieciséis veces más rápida (más arriba);
- la cifra de Bach es de corales en negras, no de sus preludios.

## Que quepa dice poco

La melodía de la frase cabe en 434 de 438 frases (99 %), cuatro veces más rápida en 417 y ocho en 434; con todas las
entradas que caben de esas dos, 4 por frase, cubre el 70 %. Pero un recuento anterior, a dos voces solas y con reglas más
sencillas, encontró que **la melodía de otro coral cabe tantas veces como la propia** (88 % las dos). Así que caber no es motivo para
recomendar un lugar. Lo son los parecidos, cada uno con su nombre: empieza en la nota de la frase, coincide con una nota
del cantus o llega a ella, está al derecho, responde a una entrada que ya está o la refleja. Todos pesan lo mismo: es una
propuesta, no un recuento.

## Las voces

Las del Estudio 96, que ahora oyen la línea: debajo del cantus ocupa el lugar de la contralto, y encima es una quinta
voz. Si un camino de acordes no tiene voces, o las tiene con una falta, se sortean otros, hasta 36. Un acorde de séptima en
estado fundamental puede quedarse sin la quinta, como en Bach. Con una entrada, en el primer lugar de cada mapa y el
último, en un tercio de las frases apartadas (841 casos, `node tools/voices.mjs 1/12` a `4/12`):

| | con voces | sin ninguna falta |
|---|---|---|
| cuatro veces más rápida (285) | 99 % | 91 % |
| ocho veces (296) | 100 % | 94 % |
| dieciséis veces (260) | 98 % | 96 % |

Las demás lo dicen con ⚠: quintas u octavas seguidas con la línea, o el tenor por encima de ella.

## Los motivos

Las voces que no llevan la línea se mueven con **motivos de todas las partes de la propia frase**: cuatro de sus movimientos en semicorcheas,
desde cada una de sus notas, cada dibujo una sola vez (2 o 3 por frase). Una nota que la frase repite es una sola más larga, así que ninguna figura repite nota. El motivo lo lleva una voz cada vez, y va de su nota a la siguiente que ya
tenía, así que acordes, bajo y voces se quedan como están. Donde la línea va en semicorcheas, y bajo la última nota, no se añade nada.

**No se llenan todas las semicorcheas.** Un pulso tiene uno de cinco ritmos (x empieza, - sigue): `xxxx`, `x-x-`, `x-xx`, `xxx-`, `x--x`. Los más
cortos toman las primeras notas de un motivo. Una nota que viene de un pulso en que su voz estaba quieta se liga, no se repite. Las voces
pueden moverse *variadas como en el Orgelbüchlein de Bach*, *con pulsos de descanso* (una propuesta, sin contar), *todo en semicorcheas*, o quedarse quietas.

Cuánto respetarlos y cuánto variar está contado en 39 preludios del Orgelbüchlein, en las voces que no llevan el coral, pulso a pulso
(4653 pulsos con movimiento; los ritmos, en los 35 cuyo pulso se divide en cuatro; la mediana de las piezas). Al lado, lo que sortea la página en 82 frases
apartadas, con una entrada cuatro veces más rápida, cuatro sorteos cada una (`node tools/motive.mjs 5/16` a `7/16`), y lo mismo solo con el
primer motivo y todo en semicorcheas. Se mueve una voz cada vez:

| | Bach | variado | un motivo, semicorcheas |
|---|---|---|---|
| en 7 pulsos con movimiento de una voz: ritmos distintos | 2,2 | 2,7 | 1 |
| … ritmos y dibujos distintos | 4,9 | 5,3 | 4,1 |
| una voz que sigue moviéndose: el mismo ritmo en el pulso siguiente | 51 % | 46 % | 100 % |
| … el mismo ritmo y dibujo | 13 % | 3 % | 6 % |
| la voz que se mueve se mueve en el pulso siguiente | 87 % | 84 % | 81 % |
| con el dibujo de un motivo, o invertido | – | 79 % | 47 % |
| los mismos intervalos exactos | 29 % | 10 % | 2 % |
| movimientos por grado | 73 % | 76 % | 79 % |

Con más motivos donde elegir hace menos falta girar un movimiento de uno: el 21 % de las figuras, frente al 53 %. Un dibujo de dos notas
dice poco por sí solo: lo que se oye como motivo son sobre todo las figuras de cuatro.

**Conserva menos los intervalos que Bach**: cada voz tiene que llegar a la nota que ya tenía, y él elegiría
también esas notas para el motivo.

A una nota que no es del acorde se llega y se sale por grado; ni saltos de tritono o de séptima; ninguna voz por encima de otra; ni
quintas ni octavas seguidas. Un pulso tiene unas 100 figuras que cumplen las reglas. Haz clic en uno para verlas, cada una con su ritmo y la letra
de su motivo: ↕ es invertida, ≈ tiene un movimiento girado. La que elijas se queda cuando se sortea el resto. Haz clic en un motivo para dejarlo fuera. Una
frase que nunca se mueve dos veces no tiene ninguno.

## El contramotivo

En la mayoría de los pulsos una segunda voz se mueve con el motivo, en toda la frase con **un solo ritmo y un solo dibujo: su contramotivo**. Cada pulso
de la línea dispara los dos a la vez, como una nota dispara la respuesta de una sala. Es una alegoría de la convolución: las copias no
se suman, la armonía las filtra. El ritmo y el dibujo se conservan, y ceden los intervalos.

Los contramotivos que se ofrecen son los comienzos de los propios motivos de la frase, tal cual o invertidos, en cada uno de los cinco ritmos, y acéfalos (más abajo).
**Los dos son invertibles a la octava**: cada pareja se juzga como está y con las voces cambiadas. Así que, además de las reglas de una figura, ni dos
cuartas seguidas, que serían quintas, ni una nota atacada contra otra que no es del acorde si no es consonancia de las dos maneras. Cada uno dice en cuántos
pulsos cabe por debajo del motivo y por encima; ★ es el que más cabe por los dos lados. Puede quedarse debajo o encima, cambiar de lado, o no estar.

Contado en el Orgelbüchlein (2307 parejas de voces que se mueven en un mismo pulso, en 30 preludios; la mediana), y en las 82 frases de antes con ★
(`node tools/motive.mjs 5/16 varied two` a `7/16`):

| | Bach | aquí |
|---|---|---|
| pulsos en que se mueven dos voces (Bach: o más) | 85 % | 84 % |
| las dos con el mismo ritmo | 20 % | 6 % |
| empieza algo en cada semicorchea | 80 % | 82 % |
| atacadas a la vez: una tercera o una sexta | 64 % | 57 % |
| las mismas dos voces en el pulso siguiente, si en los dos se mueven dos | 63 % | 78 % |

★ cabe por los dos lados en el 90 % de los pulsos con movimiento, y los dos se cambian de lado en el 21 % de los que van seguidos.

Lo que Bach no hace ahí, y esto sí: él no se queda con una sola pareja. En ventanas de un pulso, una pareja suya vuelve con las voces cambiadas no más que al
azar (30 %), y en ventanas de dos pulsos solo en sus preludios largos (13 %, al azar 2 %; sobre todo en BWV 655, 661 y 688). Cada cuánto se cambian aquí es una
propuesta. Tampoco empieza la respuesta con las notas del coral: sus motivos vienen tanto en el primer pulso de una nota larga como en los demás (80 y 84 %).

## Enlaces libres, y las semicorcheas repartidas

Tras escucharlo: la pareja cansa donde la armonía apenas se mueve, o bajo una nota larga sin línea; a las voces les faltaban enlaces libres y no se repartían las
semicorcheas; y una semicorchea repetida pide ser una nota más larga. Cada cosa se contó antes, en 35 preludios (2123 pulsos) y en esta página como estaba, y como está ahora (84 y 87
sorteos, con una entrada y sin ella):

| | Bach | antes | ahora |
|---|---|---|---|
| semicorcheas que repiten la nota anterior | 3,9 % | 22–26 % | 1 % |
| empieza algo en cada semicorchea del pulso | 71 % | 86–87 % | 68–70 % |
| … y ninguna voz tiene las cuatro: se reparten | 38 % | 5–6 % | 28–33 % |
| el acorde sigue, y todas las voces dicen otra vez lo mismo | 3 % | 19–21 % | 2–3 % |
| el acorde cambia, y todas las voces dicen otra vez lo mismo | 3 % | 11 % | 1 % |

- **Un enlace libre** (~) es un pulso de dos figuras de ningún motivo, por grado o por terceras, que llenan entre las dos las cuatro semicorcheas, sin que ninguna las tenga todas. Son el 28 % de los
  pulsos con dos voces. De las voces de Bach en movimiento, el 44 % no lleva ninguno de los cuatro motivos más frecuentes de su pieza, y el 24 %, ninguno de los ocho. Puede no haber ninguno, o muchos.
- **Que todas las voces digan otra vez lo mismo en el pulso siguiente** pesa la décima parte.
- Era una hipótesis que las figuras libres de Bach estuvieran donde el acorde sigue. No se cumple: el 37 % ahí, el 45 % donde cambia. Así que los enlaces no se mandan a esos sitios.

### Dáctilos, no anapestos

Otra cosa que se oía: Bach prefiere el dáctilo (`x-xx`) al anapesto (`xxx-`). Contado en los mismos 35 preludios y en esta página (Bach, 4111 pulsos con movimiento de una voz; antes, 5810, en 129 sorteos; ahora, 11 896, en 255):

| | Bach | antes | ahora |
|---|---|---|---|
| dáctilos, de los pulsos con movimiento de una voz | 6,5 % | 5,2–5,5 % | 5,1–5,8 % |
| anapestos | 3,5 % | 13,8–13,9 % | 2,6–3,1 % |
| dáctilos por cada anapesto | 1,9 | 0,4 | 1,9 |
| las semicorcheas del pulso se reparten: con un anapesto | 16 % | 69–74 % | 7–9 % |
| … con una voz que empieza una semicorchea después del pulso, `-xxx`: ligada de antes | 40 % | 12–14 % | 25–30 % |
| … o tras un silencio | 33 % | 0 | 58–67 % |

Los anapestos venían de los enlaces: solo ellos podían llenar la segunda semicorchea. En Bach lo hace una voz que **empieza una semicorchea después del pulso**, la *suspirans*, casi siempre mientras otra lleva dos corcheas. Así que
hay un ritmo más: `-xxx`. La voz viene ligada de antes si estaba quieta, o tiene un silencio de semicorchea, y empieza en una nota del acorde. El bajo solo entra así donde viene ligado.
Los preludios de Bach son distintos entre sí: algunos se quedan con uno de los dos ritmos (BWV 627 y 629, dáctilos; 610 y 640, anapestos), y de los 35, 13 tienen más dáctilos, 12 más anapestos y 10 tantos de unos como de otros. La preferencia es del conjunto, no de cada pieza.

### Motivos acéfalos

¿Esa entrada tardía es un enlace o un motivo? Casi siempre un motivo, y lo que conserva es su final. En los mismos preludios empiezan así 514 figuras de 4274 (el 12 %):

- El 59 % son uno de los cuatro motivos más frecuentes de su pieza, tantas como en cualquier figura (57 %).
- En los 16 preludios que tienen bastantes de las dos, sus tres movimientos son los **tres últimos** de una de las dos figuras de cuatro más frecuentes de la pieza en el 70 % (en las de otra pieza, el 27 %); los tres primeros, en el 7 %. Es el motivo sin su primera nota.
- La misma voz vuelve a entrar así en el pulso siguiente una vez de 514.

Así que el motivo y el contramotivo también pueden perder su primera nota: los tres movimientos que quedan son los del motivo, y el que lleva hasta ellos es libre. Solo ocurre mientras otra voz está en el pulso, y casi nunca dos veces seguidas en una misma voz.
De los pulsos con movimiento de una voz, empiezan tarde el 13–14 % (Bach, 12 %). De los que tienen ese ritmo como propio, el 47 % son el motivo o el contramotivo, y los demás, enlaces. Se escribe más a menudo un silencio que una ligadura, al revés que en Bach: en el órgano, y en la
práctica barroca, esa ligadura se articula muchas veces como un silencio, así que las dos se toman por una misma figura.

Quién se mueve en cada pulso no se toma del Estudio 94 (`sharing.cljc`): aquel reparte negras entre las voces de un coral, y aquí se reparten las semicorcheas de un pulso.

## El coral entero

Una segunda página, [chorale.html](chorale.html), tiene un coral entero: sus frases una tras otra, a negra por nota, como en el Orgelbüchlein (o a blanca o a redonda, si
quieres). Se abre con *Vater unser im Himmelreich*, que Bach trató en BWV 636. La escalera es **el plan**, la armonía, el bajo, las voces, los motivos.

**El plan** es un mapa: una columna por frase y una fila por acorde en que podría cerrar, con la frecuencia con que Bach cierra así sobre esa nota (`plan.edn`). Haz clic en uno y se queda; se rehace la armonía de debajo
y los demás cierres siguen como estaban. Los cierres propuestos para *Vater unser*, los más frecuentes, son do menor, Mi♭, do menor, Sol, Mi♭, Do: los acordes de BWV 636 en cinco de los seis (en el tercero pone Do mayor).

Contado antes, en 34 preludios del Orgelbüchlein (199 frases) y en los corales:

- **Entre las frases no hay nada.** De la última nota de una a la siguiente van 2 pulsos; las otras voces siguen.
- **El plan no tiene memoria.** Que cada cierre dependiera de los anteriores era una hipótesis, y no se cumple: solo con el modo se acierta el 26 % de los cierres, en 364 frases
  reservadas; con la última nota de la frase, el 69 %; añadiendo su lugar en el coral y el cierre anterior, el 71 %. Así que no hay un motor para el plan: cada frase dice sus cierres.
- **La frase gira por dentro.** En el Orgelbüchlein, de 113 frases que cierran en otra tonalidad que la anterior, el 50 % empieza en la antigua, el 32 % en la suya y el 19 % en otra.

Por eso la **armonía** de una frase empieza en la tonalidad en que cerró la anterior, o en la suya, y pasa de una a otra una sola vez, en un acorde que tienen las dos, escrito con sus dos nombres (`i = E♭: vi`). Se cuentan todos los caminos,
sobre las dos tonalidades; las pruebas escriben 1.777 uno a uno. El último acorde de cada frase tiene la fundamental en el bajo, como el 98 % de los de Bach. El bajo y las voces siguen por encima de los enlaces. Lo que vuelves a sortear en
una frase deja como estaban los acordes y el bajo de las anteriores.

En los 71 corales reservados de tres frases o más (`node tools/chorale.mjs 1 2`, `2 1` y `4 1`; con los cierres más frecuentes):

| una nota del coral dura | una negra | una blanca | una redonda | *Bach* |
|---|---|---|---|---|
| sorteos, y sin camino en alguna frase | 142, 0 | 71, 0 | 71, 0 | |
| con voces | 99 % | 99 % | 100 % | |
| una frase que cambia de tonalidad empieza en la antigua | 63 % | 73 % | 76 % | *61 % (de las que empiezan en una de las dos)* |
| … y la deja, de su recorrido | 0,43 | 0,57 | 0,50 | *0,33* |
| vuelve al acorde que acaba de dejar | 20 % | 18 % | 22 % | *15 %; 22 % en sus corales* |

El acorde en que Bach cierra está entre los ofrecidos en el 94 % de 326 frases, y es el primero en el 75 %; su cierre exacto, con su tonalidad y sus dos últimos acordes, se ofrece en el 66 % y es el primero en el 40 %.

Lo que aún no está bien: una frase pasa por dos tonalidades como mucho, y el 31 % de las de Bach en el Orgelbüchlein cambia más de una vez; los acordes solo cambian en el pulso, y una cuarta parte de los suyos lo hace fuera.

### La tonalidad

Una melodía no dice su tonalidad. Hasta ahora venía dada: la de la edición en el coral entero, y en una frase, la tonalidad en que acaba según la armoniza Bach, leída de sus cuatro voces. Ahora las dos páginas **ofrecen las tonalidades en que cabe la melodía sola**, cada
una con su peso y su porqué, y eliges tú; ★ es la que venía dada, y se queda hasta que elijas. Una tonalidad pesa según cuántas melodías de los corales de Bach están en su modo, cuántas de ellas acaban en ese grado y cuánto se quedan en cada grado (`keys.edn`).

Salió de una pregunta: ¿por qué el coral 345 no podía acabar en I de Do mayor? En La menor acaba en la 5.ª, y los cierres se cuentan por el modo del coral. La melodía cabe en Do (11 %, frente a 89 %), y así la tiene Bach en mayor en los corales 74, 80 y 98,
donde acaba en I. Por eso:

- Leída en Do, su última frase cierra primero en I.
- En La menor, la última frase de un coral puede cerrar ahora también en I del relativo mayor, con poco peso: de los 17 contados en menor que acaban en la 3.ª o la 5.ª de ese acorde, lo hace uno. Cómo se cierra ahí se toma de los corales en mayor.

Medido en las melodías reservadas (`node tools/keys.mjs measure`):

| | la tonalidad es la primera | una de las dos primeras | de las tres primeras |
|---|---|---|---|
| un coral entero (73) | 95 % | 97 % | 97 % |
| una frase (439) | 65 % | 83 % | 88 % |

**¿Debían algo las cifras de arriba a una tonalidad que venía de la armonía de Bach?** En el coral entero, no: el acorde en que Bach cierra una frase se ofrece en el 94 % y es el primero en el 75 %, con la tonalidad de la edición o con la más probable. En una frase, sí: con la tonalidad dada, el acorde en que acaba Bach se ofrece
en el 94 % y es el primero en el 87 %; con la que dice la frase sola, en el 68 % y el 62 %. Una frase suelta muchas veces no dice adónde va.

### Las corcheas de la melodía

La melodía de un coral no son solo negras: la mitad de las frases (936 de 1.833) tiene notas más breves, y *Vater unser* tiene seis parejas de corcheas. Aquí se conservan todas, en la partitura, en el sonido y **en los motivos**, que se leen
de la melodía completa.

Bajo una pareja de corcheas hay un acorde, que puede tener **las dos notas**, solo **la primera** (la segunda es de paso) o solo **la segunda** (la primera se apoya en ella, una apoyatura). En los corales de Bach, frente al acorde de las
otras voces en el pulso, son 18, 75 y 7 de cada 100, en 1.379 pulsos (`node tools/inside.mjs`), y con ese peso (`LEANS`) se sortean los caminos de acordes. La página enumera las parejas, dice qué es cada una y enseña las lecturas de la que
tocas, con lo que pesa cada una: elige una y se queda, y la armonía se rehace a su alrededor. En los corales reservados salen 5, 88 y 7: un acorde que tiene dos notas a distancia de grado es uno de séptima, y aquí hay menos que en Bach.

El contralto, el tenor y el bajo oyen también las corcheas: ninguno pasa por encima de ellas, ni va en quintas u octavas con ellas de un acorde al siguiente. Que las otras voces se movieran menos debajo era una hipótesis, y no se cumple: en
el Orgelbüchlein se mueven 2,1 voces bajo ellas y 2,2 en los demás pulsos, así que por eso no cambia nada. Con el coral en blancas o más, una corchea dura una negra o más y tiene su propio acorde.

### Los motivos en todo el coral

**Una sola colección para todo el coral**, como dice el recuento: las cuatro figuras más comunes del resto de la pieza explican el 54 % de los pulsos de una frase, y las de otra pieza el 16 %. Los motivos son los dibujos de cuatro
movimientos de las propias frases del coral, contando como uno el dibujo y su inversión, primero los que más se dicen; *Vater unser* tiene siete, casi todos por grado desde que se leen las corcheas, y trabajan cuatro mientras no digas otra cosa. Un solo contramotivo sirve de la primera
frase a la última, ★ el que cabe a los dos lados del motivo en más pulsos. Las voces siguen **bajo la última nota de cada frase**, hacia la siguiente. Las notas que no son del acorde son las de la tonalidad en que está el acorde,
así que el mismo motivo cambia de alteraciones donde la frase gira. Cada pulso enseña qué más podría moverse ahí; haz clic, elige, y se queda mientras los demás se sortean otra vez.

En 24 de los corales reservados (152 frases, 3.381 pulsos, tres sorteos cada uno; `node tools/moving.mjs 1/12`, `5/12`, `9/12` y `11/12`), junto a 34 preludios del Orgelbüchlein:

| | aquí | *Bach* |
|---|---|---|
| semicorcheas en que empieza algo | 92 % | *87 %* |
| … bajo la última nota de una frase | 93 % | *82 %* |
| pulsos en que no se mueve nada | 4 % | *3 %* |
| pulsos en que se mueven dos voces o más | 80 % | *85 %* |
| voces que se mueven por pulso: primera frase, las de en medio, última | 1,8; 1,8; 1,7 | *2,1; 2,2; 2,0* |
| voces que se mueven sin ninguno de los cuatro motivos | 39 % | *44 %* |

Con más enlaces libres la última fila llegaría a la de Bach (cerca de 0,7 de las parejas en vez de 0,6) y la cuarta se alejaría más, así que la página se queda entre las dos; ahí lo eliges tú.

Lo que aún no está bien: nunca se mueven más de dos voces a la vez, y Bach a veces mueve tres; y la página tarda unos segundos en buscar qué puede tener cada pulso de un coral entero, frase a frase, y más en blancas o redondas.

### Saltos que siguen una línea, y el pulso oído entero

Dos cosas oídas: algunos saltos rompían la melodía de una voz, cuando en Bach son los que le dan estructura; y aún se notaba un anapesto, sobre todo donde ninguna voz empezaba en la última semicorchea.

**Un salto deja una línea y sigue otra.** Kurth (*Grundlagen des linearen Kontrapunkts*, 1917, cap. VIII) las llama voces aparentes; Davis (2011) pone el umbral en la cuarta. Contado en 35 preludios del
Orgelbüchlein, sin la voz del coral, a dos pulsos como mucho del salto, y aquí en 24 corales reservados, dos sorteos cada uno (`node tools/leaps.mjs 2/12`, `6/12`, `10/12` y `12/12`):

| | *Bach* | *sus pulsos barajados* | antes | ahora |
|---|---|---|---|---|
| contralto y tenor: el salto retoma por grado una línea dejada antes | *69 %* | *51 %* | 63 % | 69 % |
| … vuelve atrás por grado | *44 %* | *31 %* | 28 % | 34 % |
| … una nota corta llega por grado al pulso siguiente | *81 %* | | 63 % | 74 % |
| el bajo: el salto retoma por grado una línea dejada antes | *62 %* | *39 %* | 44 % | 52 % |
| … o vuelve a la misma nota | *9 %* | *17 %* | 35 % | 28 % |

Así que una figura pesa según cómo llega y según qué sigue cada uno de sus saltos (`landing`, `leaping`): los pesos son nuestros, ajustados en otros 24 corales hasta acercar las cuentas. Haz clic en un pulso y la página lo dice, *the bass leaps from C to G: it takes up the
line it left on A, a step away* (el bajo salta de Do a Sol: retoma la línea que dejó en La, a un grado), y marca esa nota en la partitura. Que los saltos de Bach volvieran en el mismo lugar de los pulsos siguientes era una hipótesis, y no se cumple: 33 % frente a 34 % por azar en las voces interiores.

**El pulso se oye como el ritmo que hacen todas las voces juntas.** En Bach una voz tiene un anapesto en 8 pulsos de cada 100, y casi siempre lo cubre otra. Así que lo que aquí pesa poco no es el anapesto de una voz, sino el pulso que se queda corto (`:ends`, en `manners`):

| | *Bach* | antes | ahora |
|---|---|---|---|
| entre todas, el pulso es un anapesto, `xxx-` | *0,6 %* | 3,5 % | 0,1 % |
| no empieza nada en su última semicorchea | *8 %* | 19 % | 6 % |
| anapestos de una voz que cubren las demás | *96 %* | 70 % | 99 % |

(Bach: 1.948 pulsos de 33 preludios; aquí 2.050, sin la última nota larga.) Con pulsos de descanso, o con una sola voz cada vez, solo pesa poco el anapesto desnudo. Las figuras no son menos variadas: en 7 pulsos, 8,4 ritmos y dibujos distintos, antes 7,9.

Lo que aún no está bien: el bajo sigue volviendo a la misma nota tres veces más que el de Bach, porque su nota de cada pulso está puesta antes de que lleguen las figuras; y una voz con puntillo, `x--x`, sale en el 7 % de los pulsos de una voz, en Bach en el 4 %.

### Voces que llegan tarde: retardos y séptimas preparadas

Los motivos también hacen armonía que no estaba en el plan (`engine/nuance.cljc`). Lo que no se mueve es la melodía, los cierres, y el acorde y el bajo de cada pulso; lo fluido es lo que contralto y tenor cantan encima.
Así, una voz puede guardar una nota del acorde anterior: un **retardo**, que baja por grado a su nota, tarde; o una **séptima preparada**, una nota que este acorde recibe como su 7ª y que está un grado más abajo en el pulso siguiente.
La nota a la que va puede ser otra del mismo acorde que la que tenía la voz, si al acorde no le falta nada.

Primero, contado en contralto y tenor de 35 preludios del Orgelbüchlein (2.123 pulsos):

- De las veces en que una voz interior podría llegar tarde a una nota un grado más abajo, lo hace el 19 %. Guarda una nota que tiene desde hace una corchea o más (66 de 69) y casi siempre resuelve dentro del mismo acorde (64 de 69), una semicorchea o una corchea tarde.
- Una séptima preparada está un grado más abajo antes de dos pulsos el 91 % de las veces; una que se podría haber preparado y no se preparó, el 47 %. Era cierto, pues, que la 7ª baja, pero a menudo después de otras notas: en el 40 % la voz sigue en tres semicorcheas, como un motivo que ha perdido su primera nota.
- Otras voces dan la nota de la resolución mientras espera, pero casi siempre el bajo: otra voz superior la tiene en 3 de 69.
- Las piezas difieren mucho, de ninguno a 7 en 50 pulsos: es una elección de la pieza, y por eso la página pregunta cuántos.

Y después aquí, en 24 corales con los que no se ajustó nada, dos sorteos de cada uno (`node tools/nuance.mjs 3/12`, `6/12`, `9/12` y `12/12`):

| cada 100 pulsos, contralto y tenor | *Bach* | antes | ahora |
|---|---|---|---|
| retardos | *3,3* | 0 | 4,0 |
| … a la fundamental del acorde, a su 3ª, a su 5ª | *1,7, 1,2, 0,3* | | 2,8, 0,8, 0,4 |
| séptimas preparadas | *7,8* | 0 | 6,5 |
| … un grado más abajo antes de dos pulsos | *91 %* | | 96 % |
| semicorcheas en que empieza algo | *87 %* | 92 % | 92 % |

Cada uno lleva su nombre en la partitura, por sus cifras sobre el bajo, *V 4–3*, o *+7*. En la página se puede pulsar cada uno, para ver qué más podría llegar tarde ahí y cada cuánto sale, fijarlo o quitarlo; los motivos siguen entonces en las otras voces.

Lo que aún no está bien: van a la fundamental más retardos que en Bach, y menos a la 3ª; el bajo, cuyas notas no se mueven, nunca llega tarde, y el de Bach sí, 13 veces; dos voces nunca llegan tarde a la vez, y en Bach lo hacen en 9 de 69; y solo los tiene la página del coral entero.

### Dobles bordaduras, apoyaturas y séptimas por salto

A una nota de paso y a una bordadura se llega por grado y se sale por grado, y hasta aquí una figura no tenía otra nota fuera de su acorde. Las de Bach tienen tres más (`engine/motive.cljc`, *graces*), que hacen una disonancia que el plan no tiene, mientras el acorde, su bajo y la melodía siguen como están:

- una **doble bordadura**: desde una nota del acorde, un grado a un lado, una 3ª al otro, y vuelta (do re si do);
- una **apoyatura**: un salto a una nota que no es del acorde, y un grado hasta una que sí;
- una **séptima por salto**: lo mismo, donde la nota es la 7ª que el acorde no tiene.

Ninguna es la primera nota de un pulso, así que el acorde se oye antes que ella. Cada 100 pulsos, en 35 preludios del Orgelbüchlein (2123 pulsos, las voces que rodean la melodía, cada nota entre dos de la tríada), y en 23 corales con los que no se ajustaron los pesos, tres sorteos de cada uno (`node tools/graces.mjs 3/12`, `6/12`, `9/12` y `12/12`):

| | Bach | aquí | antes |
|---|---|---|---|
| dobles bordaduras | 5,8 | 6,6 | 0 |
| apoyaturas | 6,4 | 7,2 | 0 |
| séptimas por salto | 5,4 | 5,3 | 0 |
| de las séptimas, las que bajan por grado | 58 % | 53 % | |

Vienen al lado de las demás figuras, cada clase con su parte, así que los motivos y los enlaces conservan la suya, salvo en una cosa: las figuras con un movimiento girado (≈) pasan del 5,6 al 7,5 % de todas.
En la página, el pulso que tiene una lleva la marca °, y dice cuál es y sobre qué nota; se puede pedir ninguna, tantas como en Bach, o más, y la que se fija se queda. Con ninguna, lo que se sortea es, nota por nota, lo que era.

A Bach se le cuenta frente a las tríadas de los análisis impresos, uno o dos acordes por pulso: alguna de sus apoyaturas puede ser un acorde de paso que ahí no está escrito. En una figura de cinco o seis notas hay dobles bordaduras, pero no apoyaturas. La página de una frase no tiene ninguna de ellas.

### Las figuras de la pieza, que guían al contralto y al tenor

Algo que se oía: lo que volvía en estos preludios era un ritmo, y no una figura melódica. Contado en 35 preludios del Orgelbüchlein (1.765 figuras: tres o cuatro notas en un pulso de las voces que rodean la melodía, y la nota a la que llegan), así es. En Bach una figura vuelve con sus intervalos; aquí casi nunca,
porque las notas de contralto y tenor en cada pulso estaban puestas antes, y la figura tenía que caber entre ellas.

Ahora una pieza tiene unas pocas **figuras**, cada una con su patrón y sus movimientos exactos, `xxxx 1 -1 -1 -1`, y contralto y tenor van adonde ellas llevan (`engine/figure.cljc`). La melodía, los cierres y el acorde y el bajo de cada pulso no se mueven; de todas las notas de los acordes que podrían tener las dos voces
se eligen, para la pieza entera a la vez, las que dejan ir cada figura en tantos pulsos como le tocan, sin quintas ni octavas seguidas, sin cruces, con la 3ª en cada acorde y las séptimas que bajan. En los pulsos sin figura que guíe, los motivos siguen como antes, y en la mayoría de los otros una segunda voz se une a la figura.

Cómo las reparte Bach, en los 25 preludios con 20 figuras o más:

- La más frecuente es el 19 % de las figuras de una pieza, y las tres siguientes el 12, el 8 y el 6 % (medianas). El 54 % de los pulsos con figura tiene una de esas cuatro: aquí se piden en la mitad de los pulsos, con ese reparto.
- La figura más frecuente, invertida, es una de las tres siguientes en 5 preludios de 25. Así que aquí ninguna se invierte, si no se toma como una figura más.
- Las tres siguientes tienen el ritmo de la primera el 61 % de las veces.
- La misma figura no vuelve en el pulso siguiente más de lo que daría su parte (29 % frente a 31 %).

En 23 corales reservados, dos sorteos de cada uno, con las figuras de salida (`node tools/figures.mjs 3/12`, `6/12`, `9/12` y `12/12`):

| | *Bach* | antes | ahora |
|---|---|---|---|
| dos figuras del mismo ritmo tienen los mismos intervalos, en una pieza | *14,4 %* | 2,5 % | 10,6 % |
| … en dos piezas | *2,8 %* | 2,1 % | 2,6 % |
| la figura más frecuente de una pieza, y las cuatro primeras (medianas) | *19, 49 %* | 6, 20 % | 16, 40 % |
| de su nota más baja a la más alta, una figura tiene una 4ª | *39,5 %* | 25,2 % | 35,0 % |
| … una 3ª | *24,0 %* | 41,2 % | 34,3 % |
| en el pulso siguiente la voz vuelve a la nota en que empezó | *6,8 %* | 28,5 % | 21,8 %, hoy 9,1 % (abajo) |
| retardos y séptimas preparadas, cada 100 pulsos | *11,1* | 10,9 | 13,5 |

Las cuatro de salida son de la propia melodía, las que caben en más pulsos y ella dice más veces: tres enteras y una sin su primera nota. **Que Bach sacara las suyas de la melodía tiene poco apoyo**: las tres figuras más frecuentes de un preludio están en su propia melodía el 59 % de las veces, y en la de otro el 51 %.
Por eso la página ofrece también las que están entre las cuatro más frecuentes de dos preludios o más, con su BWV, y las escritas a mano; cada una dice en cuántos pulsos de este coral podría ir, antes de elegirla. Sirve a *enseñar lo posible* y a *el músico decide*.

Lo que aún no está bien: en Bach dos voces llevan a la vez una de las cuatro en el 10 % de los pulsos, y aquí nunca; el bajo, cuyas notas no se mueven, las lleva menos que el de Bach (el 10 % de ellas, y 15);
algo empieza en el 93 % de las semicorcheas (antes 89, y 87 en Bach); y con seis figuras o pocos pulsos alguna puede quedarse corta. Cambiar una figura abre otro camino por toda la pieza, así que pueden cambiar otros pulsos. Las tablas de arriba se hicieron sin figuras que guíen; sin ninguna, lo que se sortea es nota por nota lo que era.

### Una voz que va a alguna parte

Cuando una voz se mueve dentro de un pulso, en Bach pocas veces vuelve a estar en la misma nota en el siguiente. Aquí sí, y suena como si no se hubiera movido. El contralto y el tenor se elegían como si quedarse no costara nada, y una figura que vuelve a su nota pesaba tanto como otra.
Ahora las dos cosas cuestan algo, cuando hay figuras que guían (`STAYS` y `RETURNS` en `engine/figure.cljc`, `HOME` en `engine/motive.cljc`). Se ajustaron con 12 corales; en otros 23, dos sorteos de cada uno:

| | *Bach* | antes | ahora |
|---|---|---|---|
| contralto y tenor tienen la misma nota en el pulso siguiente | *23,9 %* | 38,3 % | 19,5 % |
| … cuando se mueven entre medias | *10,9 %* | 28,5 % | 8,9 % |
| se quedan quietos todo el pulso | *13,8 %* | 17,9 % | 12,0 % |
| el bajo, cuando se mueve entre medias | *7,4 %* | 29,7 % | 15,1 % |
| contralto y tenor van a una 3ª en el pulso siguiente | *24,3 %* | 23,3 % | 38,6 % |
| … a una 4ª o más | *21,8 %* | 9,4 % | 10,7 % |

Un primer ajuste se acercaba a Bach en la segunda línea y se pasaba en la primera: 15,3 %, una voz que casi nunca se queda. Por eso se miran las dos.

Lo que cuesta: más 3ªs de un pulso a otro que en Bach, y menos acordes que pasan (19,8 en 100 pulsos, donde había 22,4 y Bach tiene 24,1). Lo que aún no está bien: cuando un acorde se repite el bajo vuelve a su nota, porque es del plan y no se mueve; Bach lo cambia más.
Sin figuras que guíen no se pide nada de esto, y lo que se sortea es nota por nota lo que era. La página de una frase no lo tiene.

### Frases de figuras, que vuelven en orden

Lo oyó Llorenç: frases figuradas más largas, que se reconozcan, hechas de figuras una tras otra en el mismo orden, y ningún motivo dos veces seguidas en las mismas notas. Se contó antes de construirlo, en 35 preludios: de
los grupos de figuras que se siguen en una voz, una parte vuelve en otro lugar de la pieza en el mismo orden, con el mismo ritmo y el mismo dibujo. Al azar, con las mismas figuras en otro orden, vuelven muchos menos.
El motor tenía las figuras y no el orden: nada en él sabía cuál había venido antes. Se ajustó con 7 corales; en otros 12, dos sorteos de cada uno (`tools/phrases.mjs`; medianas, y entre paréntesis lo que da el azar):

| de los grupos de figuras de una voz, los que vuelven en el mismo orden | *Bach* | antes | ahora |
|---|---|---|---|
| dos pulsos | *60,5 % (39,7)* | 14,3 % (11,1) | 32,4 % (11,3) |
| tres pulsos | *25,9 % (5,3)* | 0 | 12,7 % (0,5) |
| cuatro pulsos | *13,6 % (0,2)* | 0 | 0 |
| una voz dice las mismas notas en el pulso siguiente | *0,92 %* | 0,40 % | 0,09 % |

Así que las figuras de la pieza hacen una **frase**: cuatro de ellas en un orden, ①①③④, que una voz dice sin parar y que vuelve en otras notas, en esa voz o en otra. El camino por la pieza se elige con ella (`engine/figure.cljc`: `walk` sabe en qué lugar de la
frase está), sobre la misma melodía, los mismos acordes y los mismos bajos. Donde una figura no cabe como es, podía cambiar uno de sus movimientos: salía hacia otra nota, o un paso era más largo o más corto en la misma dirección (el apartado siguiente dice qué puede cambiar desde entonces). Por eso cuatro pulsos, contando
el último movimiento, casi nunca volvían enteros. Una frase no dice dos veces seguidas una figura que volvería a su nota, ni una figura, otra y la primera de nuevo, que salía como las mismas notas dos pulsos después.
Y un motivo que una voz diría dos veces seguidas desde la misma nota pesa 0,05 (`SAME`, en `engine/motive.cljc`), aquí y en las voces que vienen dadas.

La página enseña la frase y las otras que podría haber, con cuántas veces cabría cada una: un clic pone otra, o ninguna, y se puede escribir una de dos a seis figuras por sus números. Sirve a *enseñar lo posible* y a *el músico decide*. Sin frase, las figuras guían como antes.

Lo que cuesta: las cuatro figuras más usadas, con sus intervalos exactos, son el 36 % de las de una pieza, cuando eran el 40 (47 en Bach, con este recuento). Las notas que se quedan, las 3ªs de un pulso a otro y los saltos no están más lejos de Bach que antes. Las tablas de los apartados anteriores se hicieron sin frase.

### Saltos que se adaptan, y ningún motivo cortado en una disonancia

Llorenç oyó dos cosas en esas frases: los saltos de un motivo deberían tener un tamaño variable, para que quepa en más sitios, como en la respuesta de una fuga; y ningún motivo debería quedar cortado de una nota de paso o escapada a un silencio,
sin una nota estructural a la que llegar. Las dos se contaron antes, en 35 preludios.

- **Los saltos sí se adaptan.** De las 1654 figuras de tres o cuatro notas, tomadas donde una vuelve en su pieza con su ritmo y sus direcciones: un grado dentro de ella conserva su tamaño 89 veces de cada 100, una 3ª 67, un salto mayor 49. De las figuras con un salto que vuelven
  con otro tamaño, en 85 de cada 100 solo han cambiado saltos. Siguen hacia el pulso siguiente en la misma dirección 74 veces de cada 100.
- **El corte era nuestro.** De los silencios de una voz en Bach, 1,7 de cada 100 vienen tras una nota ajena al acorde. Aquí eran casi la mitad: una figura que ha perdido su primera nota se ponía detrás de otra que todavía tenía que llegar a la suya.

Así que en una frase los saltos de una figura (una 3ª o más) pueden ser de cualquier tamaño, en la misma dirección, y puede salir hacia otra nota (`kin-of`). Uno de sus grados puede ser una 3ª, o su último movimiento ir al revés, y las dos cosas cuestan (`STRAINS`). Y una figura que acaba en una nota ajena
al acorde **llega a la suya en el pulso siguiente**: donde la sigue una que empieza tarde, suena la nota del pulso en lugar del silencio, y no se da la que solo diría esa nota otra vez (`CUT`, `:lands`, en `engine/motive.cljc`; el camino de `engine/figure.cljc` también lo sabe). Vale allí donde van los
motivos de este estudio, también en `cac figuration` por motivos. En los mismos 12 corales de arriba, dos sorteos de cada uno:

| | *Bach* | antes | ahora |
|---|---|---|---|
| silencios tras una nota ajena al acorde | *1,7 %* | 149 de 305 | 0 de 169 |
| grupos de dos pulsos que vuelven en orden | *60,5 % (39,7)* | 32,4 % (11,7) | 41,3 % (16,9) |
| …de tres | *25,9 % (5,3)* | 12,7 % (0,4) | 27,3 % (0,8) |
| …de cuatro | *13,6 % (0,2)* | 0 | 16,7 % (0) |
| una voz dice las mismas notas en el pulso siguiente | *0,92 %* | 0,09 % | 0,14 % |

Las dos cosas traen las frases: solo con la llegada, y con lo que una frase podía cambiar antes, tres pulsos llegaban a 20,5 y cuatro a 12,9; los saltos y lo que cuestan hacen el resto. Con figuras tan libres, una frase podía decir la segunda figura más que la principal; ahora un orden dice la principal más veces que cualquier otra, ①①③④, donde cabe uno así, como en una pieza. Lo que cuesta: hay cerca de la mitad de silencios, porque buena parte eran esos cortes, y algunas figuras que empezaban tras uno siguen ahora desde la figura anterior. La respuesta de
una fuga no se ha contado, solo los preludios.

### Acordes que pasan dentro del pulso

El último de los matices: entre un pulso y el siguiente las voces dicen juntas otro acorde, sobre la misma melodía, los mismos acordes y los mismos bajos. El recuento dijo primero que **ya estaban ahí**. Bach tiene uno en 24,1 de cada 100 pulsos (35 preludios, 2080 pulsos); antes de los saltos, las bordaduras y las figuras el motor tenía 10, con otro recuento, y ahora, sin que nadie los pida, 19,9.
Lo que no estaba bien era dónde y cuáles. Así que no se añadió ninguna capa para ponerlos: las figuras que los hacen pesan más o menos (`engine/passing.cljc`), y cada uno tiene su nombre.

Lo hay cuando suenan las tres notas de otra tríada, con su 7ª o sin ella, y falta una de las tres del pulso: una 7ª o una bordadura añadidas al acorde entero no lo son. El acorde del pulso y su bajo se oyen antes, al empezar. Cada 100 pulsos, en 23 corales con los que no se ajustaron los pesos, tres sorteos de cada uno (`node tools/passing.mjs 3/12`, `6/12`, `9/12` y `12/12`):

| | *Bach* | por sí solos | tantos como en Bach |
|---|---|---|---|
| pulsos con uno (22,4 antes de que las voces fueran a alguna parte, 19,8 después) | *24,1* | 19,9 | 22,4 |
| a mitad del pulso | *11,3* | 6,6 | 10,1 |
| … una 4ª por encima del del pulso: I–IV–I, a menudo sobre un bajo quieto | *3,3* | 1,0 | 3,3 |
| … una 3ª por debajo: I–vi | *4,0* | 3,5 | 3,8 |
| … una 4ª por debajo: I–V | *1,4* | 1,1 | 1,6 |
| … otro | *2,6* | 0,9 | 1,5 |
| en la segunda semicorchea o en la última | *12,8* | 13,3 | 12,2 |
| … una 3ª por debajo | *3,4* | 7,0 | 3,0 |

No se le ha encontrado coste: algo empieza en las mismas semicorcheas (92,8 %), las figuras guían los mismos pulsos y saltan algo menos al pulso siguiente (25,7 %, y 26,2).

En la página, el pulso que tiene uno lleva la marca ›, y la partitura lo dice entre paréntesis donde suena, por su grado y su bajo, *(IV⁶₄)*, o por sus notas si no es de la tonalidad. Al hacer clic en un pulso se ve qué acorde haría cada una de sus figuras. Pueden ser ninguno, tantos como en Bach o más, y el que se fija se queda.
Con ninguno, los pocos que quedan los hacen solas las corcheas de la melodía. Sirve a *nada sin su porqué* y a *enseñar lo posible*.

Los análisis de Bach con los que se cuenta escriben uno o dos acordes por pulso, así que algunos de estos son elección del analista tanto como suya. En tres y en seis los pesos son los de cuatro, sin contar. La página de una frase no tiene nada de esto.

### El pulso en tres, en cuatro o en seis, y patrones propios

Un motivo son movimientos, un grado arriba o una 3ª abajo, y no un ritmo; así, los mismos motivos pueden ir en tresillos o en seisillos, sobre los mismos cierres, acordes y bajos (`engine/pulse.cljc`). En la página del coral entero cada pulso va en tres, en cuatro o en seis,
y los patrones de sus voces son datos que se pueden escribir: `x` donde empieza una nota, `-` donde sigue, y cuánto sale al lado de los demás.

| | los patrones de costumbre |
|---|---|
| en tres | `xxx` 36, `x-x` 34, `-xx` 18, `xx-` 12 |
| en cuatro | `x-x-` 38, `xxxx` 28, `x-xx` 14, `-xxx` 12, `xxx-` 4, `x--x` 4 |
| en seis | `x-x-x-` 24, `xxxxxx` 16, `x-x-xx` 14, `x--x--` 12, `x-xxxx` 12, `-xxxxx` 12, `x--xx-` 10 |

*x--xx- 3, x--x-- 1*, por ejemplo, es una siciliana. Con patrones escritos a mano suenan solo esos, en el motivo, el contramotivo y los enlaces libres; los matices, y las figuras que guían, guardan los suyos. Lo que no se puede leer se dice, y lo demás sigue.

**Solo los patrones en cuatro están contados en Bach.** Los de tres y seis, cuánto sale cada uno y lo que hace ahí una voz que llega tarde son una propuesta, para cambiarla de oído. En cuatro, lo que se sortea es, nota por nota, lo que era.

Tres decisiones: en tres, las dos corcheas de la melodía son una larga y una breve, como se tocaba a menudo una figura con puntillo junto a tresillos; la partitura va entonces en compás compuesto, 12/8 para cuatro pulsos, sin signos de tresillo; y, pasados los cuatro movimientos de un motivo, una figura de seis sigue por grado.
Todas las voces tienen la misma subdivisión: tres contra cuatro no está aquí. En seis la página tarda más en encontrar lo que puede tener cada pulso.

## Cualquier pieza de dos a cuatro voces

`engine/given.cljc` lleva los motivos a unas voces ya escritas: una melodía, un bajo con su cifrado y las voces de en medio, vengan de donde vengan. Las notas principales se quedan, cada una en su pulso y con su duración, y la melodía no se toca; las voces de debajo se mueven con sus motivos, y con enlaces libres entre ellos.
Es el mismo surtido: en los corales 110, 255 y 345, dadas sus propias voces, cada pulso admite las mismas figuras que en la página de este estudio. Una frase acaba en un silencio; si la melodía no los tiene, sus motivos pueden pasar por encima de la unión de dos frases. A un pulso se le puede pedir que una voz se quede quieta, que se mueva, o una figura por su nombre.
Es la manera `motive` de la caja [`cac figuration`](../../packages/cac/README.md), que lleva su propia copia del motor: tras un cambio aquí, `node packages/cac/tools/elaboration.mjs`, y sube la versión del paquete.

La caja tiene menos que esta página: no hay voces que lleguen tarde ni figuras que guíen al contralto y al tenor (vienen dados), y el pulso va siempre en cuatro.

## Cualquier melodía, todos los pasos a la vez

`engine/whole.cljc` toma una melodía como notas, con el final de cada frase, y hace lo que la página hace paso a paso: el plan, los acordes y las voces, las figuras que guían, las voces que llegan tarde, el surtido y un dibujo. En el coral 110 el preludio es el de la página, nota por nota (`tests/chorale.mjs`). Lo que no ha cambiado no se vuelve a calcular: otro dibujo tarda unas centésimas de segundo.
Es la caja [`cac prelude`](../../packages/cac/README.md). Lo que no puede hacer lo dice, con lo que ya se sabe: una nota más corta que una corchea, una frase de menos de tres negras, un cierre con el que no va ningún contralto ni tenor.

## Lo que aún no está

Las corcheas de la melodía en la página de una frase, que aún lee una nota por negra; un contramotivo de dos pulsos; armonía en la respuesta, como una dominante antes de cada nota; la línea rápida en el bajo;
compases ternarios; los modos eclesiásticos; un parecido que atienda al plan tonal.
Los interludios se dejan fuera a propósito: son de los preludios con el coral en notas largas, y en el Orgelbüchlein, el tipo de este estudio, la voz superior calla dos pulsos o más solo en 6 de 45.

## Archivos

`engine/harmony.cljc` (los acordes, los caminos, el sorteo), `engine/bass.cljc` (el bajo),
`engine/line.cljc` (la línea y sus reglas),
`engine/prelude.cljc` (el mapa, los parecidos, las voces, la traza), `engine/motive.cljc` (el motivo), `engine/chorale.cljc` (el plan y el coral entero), `engine/key.cljc` (las tonalidades en que cabe una melodía), `engine/nuance.cljc` (las voces que llegan tarde), `engine/pulse.cljc` (en cuántas partes va el pulso, y sus patrones), `engine/whole.cljc` (todos los pasos a la vez, desde cualquier melodía), `engine/figure.cljc` (las figuras que guían al contralto y al tenor), `engine/passing.cljc` (los acordes que pasan dentro del pulso), `engine/given.cljc` (los motivos en unas voces ya escritas), compilados a `kairotic/*.mjs` con Squint
(`node tools/compile.mjs`). `tools/measure.mjs`, `tools/rhythm.mjs`, `tools/voices.mjs`, `tools/motive.mjs`, `tools/chorale.mjs`, `tools/moving.mjs`, `tools/inside.mjs`, `tools/leaps.mjs`, `tools/keys.mjs`, `tools/nuance.mjs`, `tools/graces.mjs`, `tools/figures.mjs`, `tools/phrases.mjs` y `tools/passing.mjs` hacen las tablas de arriba.
`steps.edn`: los recuentos, hechos con `node tools/steps.mjs`; `plan.edn`: los de los cierres, con `node tools/plan.mjs`; `keys.edn`: los grados de las melodías, con `node tools/keys.mjs`;
`bass.edn`: los del bajo, con `node tools/bass.mjs`, de los corales y de una copia del
[Little Organ Book Dataset](https://github.com/yui-u/little-organ-analyses) (CC BY-NC 3.0), que no se guarda aquí; lo que se dice
de sus motivos se contó también ahí. Los acordes bajo notas largas (`begin-under`, en `engine/prelude.cljc`) se contaron en las partituras de los nueve preludios de
[Tobis Notenarchiv](https://tobis-notenarchiv.de) (CC BY-NC 4.0), que tampoco se guardan aquí: solo los números. Pruebas: `tests/kernel.html`,
`tests/page.html`, `tests/chorale-kernel.html` y `tests/chorale.html`.
