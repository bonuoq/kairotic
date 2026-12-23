# Datos que fluyen

*[English version](flow.md)*

## Mensajes y tiempo

Los mensajes viajan siempre que algo los envía —un clic en un bang o en un mensaje, un número
arrastrado, una caja de datos que ha cambiado, la REPL— con o sin ▶, como en Max y Pd (donde solo el
audio necesita el DSP encendido). **▶ pone en marcha lo que necesita un reloj**: el sonido (los nodos de
audio) y el tiempo (loadbang, metro, ramp, `mt play`: todo lo que pide algo *para más tarde*). **■**
silencia y devuelve las cajas a su estado inicial; después, las cajas de datos vuelven a enviar lo que
contienen.

## Las cajas de datos se envían solas

Una caja `tree` envía su árbol **cada vez que cambia** —una edición de su texto, `tree!`, `tree-edit!`, la
historia que se mueve, la edición de otra persona en una sala— y también cuando cambia el patch a su
alrededor (un cable nuevo, un texto nuevo como `mt transpose` → `mt retrograde`), así que lo que depende
de ella siempre está al día. Envía como mucho una vez por momento y solo si algo cambió de verdad. Cuando cambia el patch, el árbol
vuelve a ir solo hacia lo que lo necesita: por sus líneas que llevan a una línea nueva o a una caja nueva
o con un texto nuevo. Mover un knob, cuyo valor queda en su texto, no envía nada. Un
bang lo vuelve a enviar; `tree manual` solo envía con un bang (para el directo, cuando preparas un
cambio y lo lanzas tú).

## Dónde se edita un árbol

Un árbol se edita en su propia caja, en su **continuum** (clic en una nota, y luego ↑ ↓ + − ← → Supr), cada cambio un
evento de la historia. Las cajas `score` y `roll` conectadas a él son cámaras: lo muestran y no cambian nada, así que
puede haber tantas como se quiera. Un árbol que vuelve de cajas `mt` o de un `fn` a una caja tree se muestra en ella
en fantasma hasta que ✓ lo guarda: el bucle es una línea que se ve, en el patch y en el código.
El **continuum** (`(continuum! :bN :dissolve)`) está entre un piano roll y una
partitura, cada eje con su propia resolución, cambiando a lo largo de la pieza — el tiempo, de donde sonó cada nota a
donde está escrita; la altura, de su frecuencia exacta a la tecla más cercana y a su línea o espacio del pentagrama; el
signo, de un trazo tan grueso como fuerte suena a una cabeza con una línea y a su figura escrita. Las resoluciones se
guardan en el árbol (un evento de la historia, parte de su MEI). Una toma — dónde tocó cada nota una interpretación —
puede mostrarse en lugar del tiempo propio de las notas: `(keep-take! :bN toma)` la guarda solo para ti (en este
navegador, como Learn guarda tus asignaciones), `:work` en el árbol.
Los cables unen una nota con la electrónica. Se escriben en la propia nota (`[:note {:pitch "g4" :dur 1 :wire {:send :swell}}]`,
varios en un vector), así que se mueven con ella al editar el árbol, y se dibujan sobre el continuum desde la nota hasta una franja:
`(wire! :bN 2 :swell)` es **rígido** — una caja `follow` que escucha al intérprete envía `:swell` en esa nota, o en la
siguiente que encuentre si se la saltó, nunca antes y nunca dos veces; `{:kind :elastic :tol 0.5}` es **elástico** —
en la nota si el intérprete llega a tiempo, y si no por su cuenta medio segundo después de cuando se la esperaba al
tempo del intérprete; `{:leader :electronics}` — en el momento esperado, haga lo que haga el intérprete.
También un silencio puede llevar cables — `[:rest {:dur 4 :wire {:send :drone}}]`: un evento solo de la electrónica,
que no suena, que una caja follow envía a su tiempo (desde donde está el intérprete) y que el continuum dibuja en su
franja; un árbol de estos silencios, fragmentos y rampas `[:param …]` es una partitura de electrónica. `mt play` envía
lo que envían los cables (su quinta salida) en su tiempo escrito: el mismo patch de electrónica, movido en directo por
`follow` o en tiempo fijo por `mt play`.
También puede escribirse qué se oirá en un evento, con `:listen` — un valor o un rango `[lo hi]` por descriptor,
`:chroma` como clases de altura: `[:rest {:dur 1 :listen {:flatness [0.6 1] :loudness [0.5 1]}}]` es un ruido fuerte
que hace el intérprete (un golpe, una respiración), `[:note {:pitch "e4" :listen {:chroma [4 11 5]}}]` un
multifónico. Una caja `follow` que escuche esos descriptores los encuentra por lo que oye, y sus cables se disparan
como los de una nota; los ensayos (`(learn! :bN)`) afinan lo que dice `:listen`.

Las ediciones nombran el nodo donde está escrita cada nota, así que funcionan a través de
transformaciones: una partitura que muestra `mt transpose 7` de un árbol puede editar el propio árbol.
Las ediciones son mensajes como cualquier otro: se pueden filtrar, mandar a otro tree o escribirlas un
componente.

Una caja tree también acepta árboles enteros por su entrada (la copia de otro árbol, o uno transformado).

## Bucles

- **En un instante**: un mensaje que vuelve a la misma caja 100 veces en un instante es un bucle sin
  tiempo; se corta, y la REPL dice dónde. Un bucle que pasa por el tiempo (metro, un retardo,
  `mt play`) no se corta: es la realimentación que sí quieres.
- **Su propio árbol de vuelta**: una caja tree que recibe su propio árbol, aunque venga transformado
  por cajas `mt`, no cambia (y lo dice): si no, se reescribiría para siempre.
- **Por ritmo**: una caja tree reescrita por mensajes 20 veces en 10 segundos deja de aceptarlos;
  `(resume! :bN)` vuelve a dejarlos pasar.
- Una partitura no envía lo que recibe, solo lo que tú editas, y un tree solo envía lo que cambió: el
  bucle tree ⇄ score termina tras una vuelta.
