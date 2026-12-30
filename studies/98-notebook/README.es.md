<!-- SPDX-License-Identifier: CC-BY-SA-4.0 -->
# Estudio 98 · Notebook

*[Read in English](README.md)*

**Un cuaderno para aprender, probado con una sola línea de música.** Seis páginas, para quien sabe música y empieza con
Kairotic, tratan de las mismas ocho notas: oírlas, encontrar de oído cuál ha cambiado, tocarlas, responderles en código,
construir su sonido, escribir una pieza propia. Este estudio trata del modelo; el contenido es una muestra.

Sirve a tres principios de la [#650](https://github.com/bonuoq/kairotic/discussions/650): documentos vivos, vistas
enlazadas y el músico decide. Se apoya en el Estudio 83 (planes), el 90 (`:set` y cambios como `[:- 1]`), el 81 (su juez
y su micrófono) y los huecos de los ejercicios.

## El modelo

- **Un cuaderno es un plan** ([Estudio 83](../83-plan/)) cuyos estados son páginas. Una página añade tres claves a un
  estado: `:title`, `:text` y `:lines`.
- **Todas las páginas tratan de una misma obra**: líneas con nombre, en un archivo aparte. Las páginas están enlazadas
  porque nombran la misma `@line`. Una línea puede ser código, `(map (fn [n] (- 7 n)) @line)`, que se calcula cada vez a
  partir de otra.
- **El texto es una vista de la obra.** `{[@line :tempo]}` es un valor de una línea, `{[@answer 0]}` el primer número de
  su código, `{@line}` la línea misma. Los números se arrastran donde se leen.
- **Los caminos se ofrecen.** Una transición `:by :hand` se ofrece cuando se cumple su `:when`, con su `:why`. El lector
  la toma, o va a cualquier otra página. Al tomarla puede cambiar la obra: `:do {:set ["@exercise" :step [:- 1]]}`, y la
  oferta lo dice antes (`3 → 2`).
- **Lo que cambia el lector es la historia de la obra**; un arrastre es un punto. Fijar una línea en el punto 0 devuelve
  la versión del autor, y la del lector se conserva.
- **El recorrido va aparte**: las páginas leídas, las respuestas, qué se ofreció y por qué. Sus entradas permiten
  repetirlo, y por eso el cuaderno se puede editar mientras se lee.

Una página:

```clojure
:play
{:title "Tócala"
 :text ["Toca {@line} a {[@exercise :tempo]} por minuto, sin pararte, en cualquier octava."]
 :lines ["@line"]
 :run [:follower]
 :on [{:id :slower :when {:event :rubric/judged :stops [:> 0]} :by :hand :to :play
       :do {:set ["@exercise" :tempo [:* 0.75]]}
       :why "te has parado por el camino: lo mismo, más despacio"}]}
```

No hay código propio de ninguna página del cuaderno: cada una de las `:lines` se dibuja según lo que es (notas, código,
un sonido), y `:run` dice qué se hace con ella (`:choice`, de oído; `:follower`, tocando). Escribe un estado en el panel
*Cuaderno* y habrá una página más. Los textos pueden ser `{:en … :es …}`.

No hay calificación: al lector se le dice qué ha pasado (qué notas han sonado, dónde se ha parado).

## Sobre un patch

[`patch.html`](patch.html) es el mismo modelo sobre **un patch de Kairotic**. Se abre con cuatro páginas sobre una melodía, su canon,
el lector que toca una de sus voces y el patch que lo toca todo. La app está en un marco junto al texto, con una sola obra cuyas líneas (`@melody`, `@answer`,
`@sound`, `@main`) nombran las páginas. Hay una obra y una historia: las del patch.

- **Una página enseña una línea**, la primera de sus `:lines`: solo las cajas que su autor presenta (`(present :b2 0 0)`),
  o todas si el lector lo pide. Para «una parte del patch» no ha hecho falta ninguna palabra nueva.
- **Un hueco nombra un número de una caja**, `{[@answer :b2 0]}`, como los de una lección, con su línea. Al arrastrarlo,
  el patch lo enseña y lo toca al momento (el fantasma de la app); al soltarlo es un punto de la historia de esa línea.
  Una caja reescrita en el patch cambia la frase.
- **Suena lo que pulsa la página**: `:hear :b4` es una caja de `@main`, un `msg :bang`. La obra suena siempre desde
  `@main`, sea cual sea la línea en pantalla. Al pasar de página se hace el silencio.
- **Lo que cambia el lector lo acompaña** de página en página, a diferencia de una lección, donde cada paso parte de su
  propio patch. La versión del autor de una línea y la del lector se pueden oír por turnos; cada turno queda en la historia.

- **Una página puede llevar un ejercicio del [Estudio 81](../81-exercises/)**: `:exercise "second-voice"` nombra un
  archivo de `exercises/`, y sus fases pasan dentro de la página, como estados dentro de un estado. Su material es una
  línea de la obra (`{:source :line :line "@answer" :against :b3}`): las notas que se esperan son las del canon tal como lo
  ha dejado el lector, y el patch toca contra ellas la primera voz, al tempo de cada fase. Lo juzga la rúbrica del
  Estudio 81, sin cambios; al lector se le cuenta lo que ha pasado, sin nota. Se toca con las teclas del ordenador, el
  teclado de la página o MIDI.

### Una lección: *De una melodía a un preludio*

[`patch.html?notebook=prelude`](patch.html?notebook=prelude) es una lección entera: *Ah ! vous dirai-je, maman* baja por
las cajas `cac`, una capa por página: cómo acaba, un bajo, las voces de en medio (o la mano derecha de un continuo), las
notas que corren. Empieza con el preludio hecho, a un número de distancia de los acordes solos o de las semicorcheas, y
acaba con el lector cambiando la melodía. Es un cuaderno, y no una lección de la app, porque lo que se elige en una página
tiene que seguir ahí en la siguiente.

- **Todas las capas están en una sola línea**, `@main`, porque una fila pulsada en una caja `cac` es un estado de esa caja:
  otra instancia de la línea no lo tendría. Por eso la página nombra las cajas que enseña, `:boxes [:melody :ending]`, y
  se colocan una debajo de otra. La `presentation` de la app recibe esos lugares y no escribe nada en el patch.
- **Se rehace lo que hay debajo de una elección**; lo de encima no se toca. El primer bajo y las primeras voces están
  guardados en la obra, así que todo suena un segundo después de abrirse, mientras `cac bass` busca otros (de tres a cinco
  segundos el primero, hasta cuarenta todos).
- **`:limits`** dice entre qué valores puede estar un número del texto: `[["@main" :figuration 0] 0 5]`.
- **Parar es silencio, no ■**: se manda parar a los que tocan y el patch sigue, porque ■ empieza todas las cajas de nuevo y
  habría que volver a buscar lo elegido.

### La lección siguiente: *Un coral figurado, por dos caminos*

[`patch.html?notebook=chorale`](patch.html?notebook=chorale) viste dos veces *Vater unser im Himmelreich* (once páginas). Primero
capa a capa, frase a frase: cómo acaba (`cac cadence`), su bajo, su contralto y su tenor, y después sus figuras, por niveles y
por motivos (`cac figuration`). Luego de una vez: la misma frase, y las seis, en `cac prelude`. Las dos versiones se oyen
seguidas, y el texto dice por qué son distintas y cuándo conviene cada una.

- **Un número elige la frase** (`get % 1`), y se escriben de nuevo todas las capas que tiene debajo.
- **Capa a capa se va frase a frase**: `cac inner` no encuentra contralto y tenor para las 48 notas de la melodía tomadas como
  una sola frase. `cac prelude` encuentra las frases por sus respiraciones y planea sus cierres.
- **Cada camino oye la tonalidad a su manera**: la quinta frase, que acaba en fa, cierra en re menor capa a capa y en fa mayor de
  una vez. El lector puede pedirle fa mayor a `cac cadence` con un mensaje.
- **Cada frase empieza con un silencio**, porque empieza en anacrusa: así sus últimas notas caen donde las quiere una cadencia.

### Acústica de oído: *Dos sonidos que baten*

[`patch.html?notebook=beating`](patch.html?notebook=beating) empieza en dos senoides casi iguales y acaba en una afinación hecha
a partir de un timbre (diez páginas): el batido, afinar parándolo, la aspereza, el mismo intervalo en el grave, los parciales,
dónde descansa un timbre, la quinta de un piano, los parciales estirados y una melodía sobre los descansos del timbre del
lector. Los dos sonidos son los mismos en todas las páginas, así que lo que se hace con ellos sigue.

- **Una página puede dibujar una figura sobre el patch**, calculada con números de la obra: `:figure {:kind :roughness :freq
  ["@main" :freq 0] …}`. También los escribe: al recorrer la curva se mueve el segundo sonido, y un valle pulsado lo lleva allí. La
  curva es la de Plomp y Levelt (1965) según el ajuste de Sethares (1993), calculada mientras se mueven los números
  (`kairotic/beating.mjs`): un modelo de muchos oyentes, como dice la página.
- **Un ejercicio sin números**: `:tune {:at … :to 1}`. La página pone el segundo sonido a entre 25 y 45 cents y no dice cuánto;
  una banda lo mueve; el lector dice cuándo está, y se le cuenta lo que falta, en cents y en batidos.
- **`:sets`** son botones que dan un valor a un número (una quinta pura, la de un piano). Un `:puts` puede escribir lo que la
  página ha calculado: `:as "{valleys}"` es la escala de los descansos del timbre, y `"{piano}"`, las teclas más cercanas.
- **Un número que está en un mensaje se oye mientras se arrastra**: la página manda el mensaje cada vez que cambia.
- **Su texto puede enlazar una obra.** La página 3 toma sus tramos de los *Timbre Solfége Exercises* de Andrea Szigetvári (2016).
  La página 4, siete sonidos tan cercanos que su batido es un ritmo, parte de *Tonecycle Base 30 Hz, 2:3:7*, de Jung Hee Choi,
  con otras frecuencias y otros tiempos, y manda al lector a oírla.

### Un tutorial hecho cuaderno: *Un pattern tuyo*

[`patch.html?notebook=patterns`](patch.html?notebook=patterns) es el tutorial de la app *Patterns: tocarlos, dibujarlos*
como cuaderno. En el tutorial, un paso escribe el pattern de nuevo, y lo que el lector había hecho con él se queda atrás.
Aquí hay un solo pattern, el suyo, y cada página le añade algo: duraciones, azar, una armonía, otra manera de recorrer el
tiempo, un canon dibujado. El tutorial sigue como está; cuenta además lo que el cuaderno no (`keep!`, la caja `pattern`, la
REPL).

- **El texto contiene el código de una caja**: `{[@main :pattern]}` es toda la fuente de un `pbind`, con sus números para
  arrastrarlos donde se leen; `{[@main :pattern :dur 1]}`, uno de sus valores, por sus claves. Una etiqueta (`#pat/shuffle
  [0 2 4]`) es parte de su valor.
- **Una página puede escribir en el código del lector**, con `:puts`: `{:at ["@main" :pattern :degree] :as "#pat/shuffle
  {it}" :say "barajar las notas"}` es un botón. `{it}` es lo que el lector tiene ahí, así que sus notas siguen dentro.
  Pulsado otra vez, se quita. Dos en el mismo sitio se turnan. Donde uno no encaja con lo escrito, no se puede pulsar.
- **El sonido sigue de una página a otra** si la siguiente pulsa la misma caja (`:hear`); si no, pasar de página es silencio.
- **Un tema de la ayuda puede ser una página**: `:topic "tresillo"`. Su título, su texto, sus valores vivos y su patch se
  leen del catálogo de la app, `kairotic/tutorials.edn`, y no se copian. Su patch es una línea de la obra y suena por su
  cuenta, como en la ayuda. Solo el primer paso del tema, el ejemplo que suena, y lo que se cambia en él se queda en él: no
  llega al pattern del lector.

### Guardado en el navegador

Lo que el lector hace con cada línea de `patch.html` y las páginas leídas se guardan en ese navegador (`localStorage`) y
siguen ahí al abrirlo otra vez. La historia de cada línea empieza de nuevo: se guarda cómo estaba. *Empezar de nuevo* devuelve las líneas del autor y la primera página, y las del lector siguen
guardadas, a una pulsación (*La tuya*), hasta que se vuelve a cambiar la línea. Si mientras tanto el autor reescribe una línea, se enseña la suya y la del
lector se guarda igual.

### Cómo está hecho

La obra se escribe línea a línea como código (`notebooks/canon.work.edn`), como lo muestra la pestaña Code. El enlace es
un solo archivo, `kairotic/window.cljs`, que se evalúa en el marco, donde está el REPL; de la app solo ha cambiado que `presentation` admite lugares. El
marco es una incrustación (`?embed`): la app no guarda nada por su cuenta.

Necesita la app a su lado: en Pages está; en un clon, antes, `node site/build.mjs`.

Lo que ha enseñado de la app, por decidir allí:

- Una nota de una partitura se mueve con ↑ y ↓ tras pulsarla; no se puede arrastrar, así que en una tableta no se puede.
- `score` y `tree` dibujaban un canon como si las dos voces empezaran juntas, con un pentagrama de más, cuando su retraso
  no era un número entero de compases (`mt canon 2 7` en 4/4). Corregido en la app.
- Si se arranca desde otra línea antes de que main haya sonado, ▶ no manda los trees; la ventana los pide.
- Lo que se pulsa en una caja `cac` (un bajo, un nivel, un compás fijado) no queda escrito en el patch: ■ lo pierde, y
  reescribir el texto de la caja, también. Corregido en la app: está en los datos de la caja, y cada pulsación es un paso
  de la historia.
- `cac judge` a cuatro voces dice la primera regla rota y nada más; su ayuda promete el tree con un porqué en cada nota.
  Además pide a una melodía dada dos reglas (cómo salta y cómo acaba) que `cac inner` no le pide: aquí un estilo las aparta.
- `score` no escribe la armadura de un tree sin compases, aunque el tree diga su tonalidad: las alteraciones van en las notas.
- En un marco, pulsar en el patch no lleva el foco del teclado; lo da la página.

## Qué ha cambiado en otros sitios

- En el motor del Estudio 83, una transición `:by :hand` con `:when` se tomaba sola, contra lo que decía su cabecera.
  Ahora solo se ofrece. Ningún plan del repositorio tenía las dos cosas.
- `_shared/live.mjs` lee con un solo lector tres clases de huecos: `{[:phases 1 :tempo]}` (un archivo), `{[:b2 0]}` (las
  cajas de un patch, como los escriben los temas de la app) y los de una línea, los de una caja de una línea o los del código que contiene. La app aún no lo usa.
- Un estado de un plan puede decir qué se oye, `:hear` (la lista de claves del Estudio 83).

## Lo que aún no hay

- Las seis páginas de `index.html` no se guardan, y ningún cuaderno se puede enviar a otra persona ni a otro navegador.
- Las líneas de las seis páginas son del estudio; solo las de `patch.html` son de una obra en la app.
- Un tema como página es solo su primer paso, y un tutorial no puede serlo.
- El ejercicio no se toca con micrófono, que oiría también el patch; sus tempos no se pueden arrastrar en el texto.

## Pruebas

```
node site/build.mjs
node -e 'import("./studies/98-notebook/tests/kernel.mjs").then(async m => process.exit(m.report(await m.run())))'
node tests/studies.mjs http://localhost:8000/ 98-notebook
```
