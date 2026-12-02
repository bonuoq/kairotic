# Live coding: a patch as data | Live coding: un patch como datos
track: patch-code
order: 3

## The Live page | La página Live
@en
In live code a patch is plain EDN: a box is a vector of its class and arguments, as hiccup writes a tag. `[:osc- 220]` is the box `osc~ 220` (a `~` is written `-`, since Clojure reads `~` as unquote), `[:gain- 0.2]` is `gain~ 0.2`.

`=>` puts boxes in series, each fed by the one before. `[:_ :_]` is two wires that go on, so the `dac~` after it takes the signal on both of its inlets, left and right:

`(=> [:osc- 220] [:gain- 0.2] [:_ :_] [:dac- 1 2])`

`=>` is a pure function: it only writes that value. What plays it is the **Live** page of the Code tab, a page of your own that the work never writes over.

Put on headphones or turn the volume down a little: there will be sound.
@es
En el código en vivo un patch es EDN normal: una caja es un vector con su clase y sus argumentos, como hiccup escribe una etiqueta. `[:osc- 220]` es la caja `osc~ 220` (la `~` se escribe `-`, porque Clojure lee `~` como unquote), `[:gain- 0.2]` es `gain~ 0.2`.

`=>` pone las cajas en serie, cada una alimentada por la anterior. `[:_ :_]` son dos cables que siguen, así que el `dac~` de después recibe la señal en sus dos entradas, izquierda y derecha:

`(=> [:osc- 220] [:gain- 0.2] [:_ :_] [:dac- 1 2])`

`=>` es una función pura: solo escribe ese valor. Lo que lo toca es la página **Live** de la pestaña Code, una página tuya que la obra nunca sobrescribe.

Ponte auriculares o baja un poco el volumen: habrá sonido.
@try.en
Open the Code tab and choose Live. Write the line above and press ⇧+Enter with the cursor in it: the three boxes appear in the patch and the engine starts.
@try.es
Abre la pestaña Code y elige Live. Escribe la línea de arriba y pulsa ⇧+Enter con el cursor en ella: las tres cajas aparecen en el patch y el motor arranca.

## Evaluate again: only what changed | Evaluar otra vez: solo lo que cambia
@en
A chain owns the boxes and wires it made. Evaluated again, each box takes the box it made before with the same class: its text changes if it changed, and the sound goes on. A box you put in is the only new one; a box you take out goes, with its wires.

A map gives a box a name: `{:osc [:osc- 220]}` is the box called `:osc`, the same box each time; afterwards `:osc` alone is that box, in this chain or in another.

`#_` before a box leaves it out: evaluated again, the chain goes round it, as a performer bypasses an effect.
@es
Una cadena es dueña de las cajas y los cables que hizo. Al evaluarla otra vez, cada caja toma la que hizo antes con la misma clase: su texto cambia si cambió, y el sonido sigue. Una caja que añades es la única nueva; una caja que quitas se va, con sus cables.

Un mapa da nombre a una caja: `{:osc [:osc- 220]}` es la caja llamada `:osc`, la misma cada vez; después, `:osc` sola es esa caja, en esta cadena o en otra.

`#_` delante de una caja la deja fuera: al evaluar otra vez, la cadena la rodea, como quien quita un efecto en directo.
@try.en
Change 220 to 330 and press ⇧+Enter: the same oscillator changes, without a click. Then write #_ before [:gain- 0.2] and evaluate: the gain goes, the wire goes round it (and the sound is louder: turn it down).
@try.es
Cambia 220 por 330 y pulsa ⇧+Enter: el mismo oscilador cambia, sin un clic. Luego escribe #_ delante de [:gain- 0.2] y evalúa: la ganancia se va y el cable la rodea (y suena más fuerte: baja el volumen).

## Arguments that are boxes | Argumentos que son cajas
@en
An argument can be a part of the patch instead of a value: a box or a chain, made and wired into the inlet that argument sets. A patch then reads as an expression, as in SuperCollider or Faust:

`(=> [:osc- (=> [:loadbang] [:metro 250] [:counter 1 72 60] [:mtof])] [:gain- 0.2] [:_ :_] [:dac- 1 2])`

The inner chain counts from 60 to 72 every quarter of a second, `mtof` turns each MIDI number into Hz, and that is the frequency of `osc~`. Arguments are values too, so they can be computed: `[:osc- (* 2 110)]`, or a sequence spliced in with `for`.
@es
Un argumento puede ser una parte del patch en vez de un valor: una caja o una cadena, hecha y conectada a la entrada que fija ese argumento. Así un patch se lee como una expresión, como en SuperCollider o Faust:

`(=> [:osc- (=> [:loadbang] [:metro 250] [:counter 1 72 60] [:mtof])] [:gain- 0.2] [:_ :_] [:dac- 1 2])`

La cadena de dentro cuenta de 60 a 72 cada cuarto de segundo, `mtof` convierte cada número MIDI en Hz, y esa es la frecuencia del `osc~`. Los argumentos también son valores, así que se pueden calcular: `[:osc- (* 2 110)]`, o una secuencia insertada con `for`.
@try.en
Evaluate it in Live: a rising scale, over and over. Change 250 to 125: twice as fast, while it plays.
@try.es
Evalúalo en Live: una escala que sube, una y otra vez. Cambia 250 por 125: el doble de rápido, mientras suena.

## Voices | Voces
@en
A map of chains plays **voices**, each known by its key, as `d1` in Tidal. Evaluated again, a voice changes only what changed; a voice taken out of the map stops.

`:frame` holds the boxes every voice uses, made once and never taken away by a voice: the ins and outs of the set.

`{:frame {:out [:dac- 1 2]} :lead (=> [:osc- 330] [:gain- 0.1] [:_ :_] :out) :drone (=> [:osc- 110] [:gain- 0.1] [:_ :_] :out)}`

`(play {})` stops every voice. Everything you evaluate is also in the history, as one event each time: the set can be played back, branched and shared like any work.
@es
Un mapa de cadenas toca **voces**, cada una conocida por su clave, como `d1` en Tidal. Al evaluar otra vez, una voz cambia solo lo que cambió; una voz que sale del mapa se calla.

`:frame` guarda las cajas que usan todas las voces, hechas una vez y que ninguna voz quita: las entradas y salidas del set.

`{:frame {:out [:dac- 1 2]} :lead (=> [:osc- 330] [:gain- 0.1] [:_ :_] :out) :drone (=> [:osc- 110] [:gain- 0.1] [:_ :_] :out)}`

`(play {})` calla todas las voces. Todo lo que evalúas queda también en la historia, un evento cada vez: el set se puede volver a tocar, ramificar y compartir como cualquier obra.
@try.en
Write the map in Live and evaluate it with ⇧+Enter: two voices. Then take out :drone and its chain and evaluate again: only the drone stops.
@try.es
Escribe el mapa en Live y evalúalo con ⇧+Enter: dos voces. Luego quita :drone y su cadena y evalúa otra vez: solo se calla el bordón.
