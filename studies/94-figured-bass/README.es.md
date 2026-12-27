<!-- SPDX-License-Identifier: CC-BY-SA-4.0 -->
# Estudio 94 · Bajo cifrado

*[Read in English](README.md)*

Un reto para los motores que Kairotic ya tiene: **escribir un bajo cifrado bajo una melodía** y dar alternativas
(discusión [#731](https://github.com/bonuoq/kairotic/discussions/731), y #353). Cada motor responde por su cuenta, con
hasta seis bajos, cada uno con su cifrado, su porqué y su coste, como entradas del contrato del
[Estudio 91](../91-topoi/). Ninguno es nuevo: el estudio solo les hace la misma pregunta.

| motor | de dónde viene | de quién es su cifrado |
|---|---|---|
| **El puente** | Estudios 63 y 76: un bajo y sus acordes sorteados juntos, aprendidos de los corales | suyo |
| **Partimento** | el esqueleto del Estudio 93, juzgado por `partimento-1` (`@kairotic/rules`) | de la Regla de la octava |
| **Contrapunto** | el esqueleto del Estudio 93, juzgado por `canon-2` | **del puente**: el esqueleto solo da las notas; el puente, atado a ellas, elige los acordes |
| **Elaboración** | el Estudio 89 entero, sus pasos 1 y 2 (cadencias, luego el bajo de todas sus fuentes) | del paso: del puente o del molde |

Las melodías no son de Bach (`melodies.edn`): *Ah, vous dirai-je*, el periodo en la menor del Estudio 53, la Oda a la
alegría, una línea dórica y una pentatónica. La página ofrece también los corales apartados de las mediciones del
Estudio 89.

En la página, cada motor es una columna de bajos: el que se elige se dibuja bajo la melodía con su cifrado, y se oye;
con *alto and tenor*, `bach-4` (`fromOuter`, Estudio 76) rellena las voces interiores donde caben, y dice dónde no.
**Blind** llama a los motores de la A a la D, en un orden sorteado por frase, y oculta sus porqués, para poder oírlos
antes de saber de quién son.

**Filled** (relleno): un bajo se puede oír tal cual, bajo la melodía; como coral (contralto y tenor entre ambos,
`bach-4`); o como continuo, con la melodía libre sobre la mano derecha de un teclado, dos voces sobre el bajo realizadas
por el motor de cac partimento (`fromNotes` de `@kairotic/rules`) en los estilos de `continuo.edn`: el del partimento,
sin las reglas de final de obra ni las de disonancia, que las frases de estos bajos rara vez dejan cumplir (de 108
bajos, 1 se realiza con todas y 107 sin ellas). Lo que objetaría el estilo estricto, y lo que la mano derecha y el bajo
hacen contra la melodía (la sensible doblada, octavas o quintas seguidas, notas de la melodía fuera del acorde), se
dice como avisos, marcados en el rollo y en una lista: decide el músico. La mano derecha por encima de la melodía no es
un fallo de un continuo bajo una melodía libre: se dice, en gris, sin aviso. Donde el contralto y el tenor de un coral no
caben bajo un bajo, la página lo dice y ofrece ahí el continuo, sin elegirlo.

**La figuración** (`figuration.edn`, `engine/figuration.cljc`) es la última de cuatro capas: las notas principales del
bajo, su cifrado, el relleno y, después, las notas que van entre ellas. No cambia nada de lo de arriba: cada negra sigue
empezando en su nota principal, bajo su acorde. Las trece figuras de disminución del Estudio 93, y la octava, propia de
un bajo, se tocan en el camino de cada nota a la siguiente, en corcheas y semicorcheas. Una nota añadida es del acorde
salvo que su figura la libere, y las reglas de superficie del Estudio 93 se vuelven a preguntar, contra la melodía;
donde el bajo está relleno, no hace paralelas con el relleno ni pasa por encima de él. La página ofrece una propuesta
por cada uno de seis movimientos (las terceras rellenas, las partes débiles, corcheas seguidas, con puntillo, corchea y
dos semicorcheas, una sola figura), dice cuántas dejan las reglas y marca con ★ la que el estilo recomienda. Los
estilos son los tres del Estudio 93 y *los bajos de Bach*, donde una figura cuesta lo raro que es que los bajos de los
corales la tomen ahí (las tablas del Estudio 63; son casi todo corcheas, así que de las figuras con puntillo o
semicorcheas dicen poco). Al pulsar una negra se ve todo lo que puede llevar, y lo que una regla rechaza, con su porqué:
cualquiera de las dos cosas se puede fijar, y la regla rota queda como aviso. Lo que lleva una negra no depende de las
demás, así que la cuenta es exacta y fijar una deja las otras como estaban. Los movimientos, y cuál recomienda cada
estilo, son una primera propuesta, no contada en ninguna música. El mazo se oye sin figuración.

**La figuración repartida entre las voces** (`sharing.edn`, `engine/sharing.cljc`) decide quién se mueve en cada negra
antes que lo que toca: la melodía, las dos voces que rellenan y el bajo, o la melodía y el bajo donde nada los rellena.
En los corales de Bach (12 685 negras, `tools/sharing-tables.mjs`) las voces no se turnan: donde se mueve una sola en dos
negras seguidas, es otra voz 52 veces de cada 100, y por azar serían 61. Lo que decide es tener una tercera hasta la nota
siguiente (el bajo la rellena 89 veces de cada 100, el tenor 84, el contralto 74, la soprano 61), y después si la voz ya
venía moviéndose. *As in the chorales* pregunta estas cuentas a cada voz, desde el bajo hacia arriba, en toda la frase;
otros cinco repartos (nunca quieto, por turnos, por parejas, las voces interiores, la melodía ornamentada) son una
primera propuesta, igual que el que recomienda cada estilo (★), salvo el de Bach. Cada voz oye a las demás: dos figuras
que se cruzan, hacen paralelas o atacan juntas una disonancia no van juntas, y un grupo de voces solo se ofrece donde
algunas de sus figuras sí. A cualquier voz se le puede decir, en cualquier negra, que se mueva, que espere o qué figura
tocar; las demás le hacen sitio, y una regla rota queda como aviso. Las notas principales y los acordes no cambian nunca.
Su límite, medido en las 439 frases apartadas, sobre las notas principales de Bach: toma el camino más probable, así que
es más tranquilo que él (se mueven 0,77 voces por negra, y en Bach 1,12), y coincide con él en el 85 % de las voces y
negras, lo mismo que rellenando cada tercera y nada más.

**Cuánto se mueve es un nivel** (`sharing.edn`, `:levels`), desde el 0, las notas principales, hasta el 5: las terceras
rellenas; tanto como en los corales; siempre alguna voz; dos voces o más; lo mismo con semicorcheas. Solo el nivel 2 está
contado: sobre las notas principales de Bach en las 439 frases apartadas se mueven 1,12 voces por negra, como en él (en el
nivel 1, 0,76; en el 3, 1,60; en el 4, 2,48). Los demás son una primera propuesta. Un nivel es un peso que se suma a un
reparto, así que quien se mueve en uno se sigue moviendo en el siguiente, casi siempre; un reparto que ya decide cuántas
se mueven (por parejas, por turnos) cambia con él sobre todo de ritmo. El motor acepta un nivel para la frase o uno por
negra, oye sin cambiarlas las notas que una voz trae dentro de una negra (`:own`), y deja quieta una voz donde calla
(`:silent`); la página ofrece el nivel.

**El mazo de escucha** (`deck.edn`, que lee `engine/deck.cljc`) se fijó antes de oírlo: diez frases de las
melodías, en un orden fijo; en cada una, el primer bajo cifrado de cada motor, solo la melodía y el bajo; la pregunta
*¿cuál es el más convincente?*; los motores como letras, equilibradas para que cada uno sea cada letra dos o tres
veces; y su regla de parada: se responden todos los ensayos en orden, y solo entonces se ve de quién era cada bajo y
se cuenta algo. Las respuestas se guardan en el navegador y al final se descargan en EDN. Un mazo nuevo es una entrada
nueva del archivo: el **mazo 2** es el mazo 1 con las letras de cada ensayo invertidas (su A es la D del mazo 1), para
saber si el oído sigue al bajo o al orden de escucha. La página abre el primer mazo sin terminar.

Al Estudio 89 se le da cada frase sola, diciéndole que es un fragmento y no una pieza entera (`:passage` en su
`:given`): su última frase no tiene por qué cerrar en la tónica. Tomada por un coral entero, ninguna frase que acaba en
semicadencia tenía cadencia (19 de 80: 4 de las melodías y 15 de los corales apartados). Como fragmentos, las 19 tienen
cadencia y caben contralto y tenor bajo el primer bajo de todas. Las melodías son fragmentos, así que también su última
frase puede quedar abierta.

`tools/measure.mjs` cuenta lo mismo para cada motor: cuántas frases responde, bajo cuántos de sus bajos caben contralto
y tenor (el primero, o alguno), cuántos acaban en la tónica en estado fundamental, sus grados, saltos y ámbito, su
tiempo, y cuánto se separan los primeros bajos de dos motores (la parte de negras cuya clase de altura difiere).

**Un bajo sin contralto ni tenor se rehace** desde donde se paran (`redo` en `engine/challenge.cljc`): se guarda su
principio hasta la negra donde no pueden seguir (o la anterior), y el resto se toma de un bajo de la frase que sí
funcionó, de cualquier motor, cuyas notas empalmen a menos de una octava; si no vale ninguno, el puente dibuja un final
nuevo, con las negras guardadas atadas a su bajo y a la fundamental de su acorde. El original se queda; el bajo rehecho
sale debajo, lo que guarda en tinta y lo nuevo en violeta, diciendo cuántas negras guarda y de dónde viene el resto. En
80 frases (10 de las melodías, 70 de los corales apartados) se rehacen 648 de 876 bajos sin voces, que guardan de
mediana el 38 % del original; los 223 que se paran en la primera negra no guardan nada y no se rehacen (el bajo de otro
motor ya está ahí).

En la página cada motor escribe en un Worker propio (`aside.mjs`, igual que los de cac), los cuatro a la vez: la página
no se bloquea mientras buscan (en una frase, su parada más larga pasó de 5,3 s a 57 ms, y las cuatro columnas de 9,7 s
a 5,2 s), cada columna sale cuando su motor termina y elegir otra frase detiene lo que se estaba escribiendo. Donde un
navegador no tiene Workers de módulo, los motores responden en el hilo de la página, como antes.

El motor es Clojure (`engine/*.cljc`), compilado a `kairotic/*.mjs` por Squint (`node tools/compile.mjs`). Pruebas:
`tests/kernel.html` y `tests/page.html`.
