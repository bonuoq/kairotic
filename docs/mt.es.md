# Árboles musicales (kairotic.mt)

*[English version](mt.md)*

La música en Kairotic se puede escribir como **datos**: un árbol en EDN, al estilo
*hiccup* `[:etiqueta {atributos} & hijos]`. Es el idioma común de la notación, la composición y la CAC:
cajas y componentes reciben árboles y devuelven árboles, y una caja `tree` muestra uno como su continuum, una caja `score` lo graba (un `canvas hz` o un `canvas`
pueden mostrarlo también, sobre sus trazos). La idea viene del *llll* de [bach](https://www.bachproject.net) para Max: listas que se
anidan libremente. La diferencia es que aquí los atributos tienen nombre, así que cualquier dato extra
(los *slots* de bach) es una clave más.

```clojure
[:piece {:tempo 72 :defs {:celula "e5/.5 d5 c5"}}
 [:voice {:name "flauta"}
  [:measure {:meter [3 4]}
   [:note {:pitch "e5" :dur 1 :dyn "p" :art [:tenuto]}]
   [:tuplet {:ratio [3 2]} "d5/.5 c5 b4"]                ; un tresillo de corcheas
   [:chord {:dur 1} [:note {:pitch "g4"}] [:note {:pitch 64.5}]]]   ; 64.5 = mi un cuarto de tono alto
  [:measure
   [:note {:pitch "a4" :dur 3 :gliss [[0 0] [1 -150]]}]]            ; un glissando en cents
  [:measure [:use {:ref :celula :transpose -12}] [:rest {:dur 1.5}]]]
 [:voice {:name "electrónica"}
  [:par
   [:param {:name :cutoff :value 300 :to 3000 :dur 6}]              ; una rampa de un parámetro de síntesis
   [:text {:text "abriendo lentamente"}]
   [:seq "c3/2 r/1 g2/3"]]]]
```

## Tiempo

El tiempo está en **pulsos** (la negra = 1). `:tempo` (pulsos por minuto, 60 por defecto) lo convierte
en segundos al tocar el árbol.

| etiqueta | sus hijos van… |
|---|---|
| `:seq` `:voice` `:section` | uno detrás de otro |
| `:measure {:meter [3 4]}` | uno detrás de otro; un compás sin `:meter` conserva el anterior; `:groups [2 3]` o `"5/8[2+3]"` agrupa sus unidades |
| `:tuplet {:ratio [3 2]}` | uno detrás de otro, 3 en el tiempo de 2 |
| `:par` `:piece` | a la vez |
| `:chord {:dur 1}` | notas a la vez, con la duración del acorde |

Cualquier nodo puede llevar `:at`: un desplazamiento desde el inicio de su padre que no mueve su cursor
(una voz que entra más tarde, un cambio de parámetro en medio de una nota). Una nota o un silencio sin
`:dur` dura lo mismo que el anterior de su contenedor (1 al principio).

## Hojas

| etiqueta | atributos |
|---|---|
| `:note` | `:pitch` (`"c4"`, `"f#3"`, `"bb2"`, o un número MIDI con decimales para microtonos) o `:hz`; `:dur`; y opcionalmente `:dyn "mf"`, `:art [:staccato :accent :tenuto :marcato]`, `:text`, `:gliss [[x cents] …]`, `:env [[x nivel] …]`, `:vel`, o cualquier clave propia |
| `:rest` | `:dur` |
| `:param` | `:name`, `:value`, y para una rampa `:to` y `:dur`: un cambio de parámetro coordinado con la partitura |
| `:dyn` | `:mark "mf"`; `"<"` o `">"` con `:dur` es un regulador |
| `:text` | `:text "dolce"` |
| `:use` | `:ref` (una clave de `:defs`) y opcionalmente `:transpose`, `:invert`, `:retrograde`, `:augment` |

Las curvas (`:gliss`, `:env`) van de 0 a 1 a lo largo de la duración de la nota, igual que se dibuja un
trazo en un canvas hz.

**Los textos** son una abreviatura de notas en cualquier contenedor: `"c4/1 e4/.5 r/1 c4+e4+g4/2 f4"`
(altura/duración; `r` es un silencio, `+` forma un acorde, un elemento sin duración conserva la anterior).

**Fragmentos**: `:defs` (un mapa en los atributos de cualquier contenedor) define fragmentos, y
`[:use {:ref :celula :transpose 5}]` los escribe, variados. Una sección de una obra más grande puede
ser una `:section`, colocada con `:at` dentro de una `:piece`.

## Ritmo proporcional (`:rtm`)

Un ritmo puede escribirse como **proporciones** en vez de duraciones, como en los árboles rítmicos
(RTM) de OpenMusic y PWGL. La idea para Kairotic viene de [Rastrum](https://github.com/smoge/Rastrum)
([discusión #17](https://github.com/bonuoq/kairotic/discussions/17)):

```clojure
[:measure {:meter [4 4]}
 [:rtm {:shares [1 [1 [1 1 1]] -1 2] :pitches "c4 d4 e4 f4 g4"}]]
```

- Un número es una proporción; un número negativo, un silencio; `[peso [proporciones …]]` divide una
  proporción.
- Las proporciones son relativas: `[2 2 2]` es el mismo ritmo que `[1 1 1]`.
- El `:rtm` dura su `:dur` (en pulsos) o, sin él, **llena su compás** (el compás vigente, también si
  lo hereda). Fuera de un compás y sin `:dur`, dura 4 pulsos.
- **Las figuras y los grupos irregulares no se escriben: salen de las proporciones y del compás.**
  Cuando la unidad igual de un nivel es una figura (un pulso, medio, dos…) las notas la toman tal cual;
  cuando no, ese nivel se vuelve un grupo irregular de la figura más pequeña que no sea más corta.
  Tres proporciones de un 3/4 son negras; de un 4/4, un 3:2 de blancas; cinco en un pulso, un 5:4 de
  semicorcheas. El ejemplo de arriba es un 5:4 de negras con un tresillo de corcheas dentro.
- `:pitches` (un texto de melodía, o una lista de alturas) van a las notas en orden y **vuelven a
  empezar cuando se acaban**: ritmo y alturas pueden tener longitudes distintas (*talea* y *color*);
  una `r` ahí hace de esa nota un silencio. Sin `:pitches`, cada nota toma `:pitch` (`"c4"` por defecto).
- `:shares` también puede ser texto RTM, `"(1 (1 (1 1 1)) -1 2)"`, o una lista EDN.

Ritmo y alturas van por separado: una célula puede rotarse o pasar a otro compás sin tocar sus alturas.
Las funciones `mt/cell-retrograde`, `mt/cell-rotate`, `mt/cell-at` y `mt/cell-replace-at` cambian las
proporciones mismas; `cell-replace-at` divide una proporción en una célula, así una célula puede crecer
dentro de sí misma:

```clojure
(def semilla [2 [2 [1 1 1]] 3])
(mt/cell-replace-at semilla [1] semilla)   ; [2 [2 [2 [2 [1 1 1]] 3]] 3]
```

Las notas de un `:rtm` no se editan una a una desde una partitura: edita sus `:shares` o `:pitches`.


## Compases, grupos y peso métrico

Un compás puede decir cómo se agrupan sus unidades: `{:meter [5 8] :groups [2 3]}`, o escrito como se
lee, `{:meter "5/8[2+3]"}` (también `"7/8[2+2+3]"`, `"3/4"`). Un compás sin `:meter` conserva el compás
anterior y sus grupos; un compás nuevo sin grupos no los tiene. Los grupos tienen que sumar el compás.

La partitura escribe un compás agrupado como sus grupos (2+3 sobre 8) y **barra** las corcheas y figuras
más breves por grupo o, sin grupos, por pulso: negras en 2/4, 3/4 y 4/4, negras con puntillo en 6/8, 9/8
y 12/8, el compás entero en 3/8. Un grupo irregular barra sus propias notas. Los silencios cortan la barra.

**El peso métrico** (a partir de [Rastrum](https://github.com/smoge/Rastrum) y de Clarence Barlow) es un
dato de composición, no de notación:

| función | |
|---|---|
| `(mt/meter-level compás pulso)` | 0 en el compás, 1 en un grupo, más profundo en cada división: `[4 4]` en corcheas → 0 3 2 3 1 3 2 3 |
| `(mt/indispensability compás [pulso])` | la ordenación de Barlow de cada pulso (la más alta, la parte fuerte): `[3 4]` en corcheas → 5 0 3 1 4 2, `[6 8]` → 5 0 2 4 1 3 |
| `(mt/indispensability-at compás pulso [pulso])` · `(mt/pulses compás [pulso])` | una posición · dónde están los pulsos, en pulsos |
| `(mt/thin cantidad árbol)` · caja `mt thin 0.5` | conserva, en cada compás, las notas de sus posiciones más fuertes (una proporción, o cuántas) y hace silencio de las demás |

3/4 y 6/8 tienen las mismas seis corcheas y las ordenan distinto, que es el argumento de Barlow: `mt thin 2`
conserva la primera y la quinta corchea de un 3/4, y la primera y la cuarta de un 6/8. Un compás se puede
dar como `[p q]`, como texto `"5/8[2+3]"` o como un compás del árbol. En un compás agrupado Kairotic ordena
por nivel métrico, luego por Barlow dentro de cada grupo y luego el grupo anterior.

## La obra, su historia y su partitura

**Una obra como árbol.** En una `:piece` (y en una `:section`), las voces y los `:par` suenan a la vez
desde su inicio, y todo lo demás —secciones en una pieza, compases en una sección— se sucede en orden:

```clojure
[:piece {:tempo 80}
 [:section {:name "A"} [:voice {:name "fl"} [:measure {:meter [3 4]} "e5/1 d5 c5"]] [:voice {:name "vc"} [:measure "c3/3"]]]
 [:section {:name "B"} [:voice {:name "fl"} [:measure "c5/3"]] [:voice {:name "vc"} [:measure "g2/3"]]]]
```

La partitura mantiene un pentagrama por nombre de voz a lo largo de las secciones, escribe el nombre de
cada sección sobre su primer compás y una doble barra entre secciones.

**Una historia de nodos.** El dato de una caja `tree` es el propio árbol, y cada evento de su historia es
una lista de ediciones de nodos, señalados por su **camino** (los índices de hijos desde la raíz; los
atributos no cuentan):

| edición | |
|---|---|
| `[:set camino x]` | sustituye el nodo (o el texto de melodía) del camino |
| `[:attrs camino {…}]` | sustituye sus atributos |
| `[:insert camino x]` | inserta x para que quede en ese camino |
| `[:remove camino]` | lo elimina |

`(tree-edit! :b2 [:set [1 0 0 0] "e5/.5 f5 g5"])` escribe las ediciones tal cual; `(tree! :b2 árbol)` y
editar el texto de la caja escriben la diferencia con lo que tenía (`mt/diff`). Dos ramas se pueden
fundir cuando cambian nodos distintos; si una cambió un nodo y la otra ese nodo o algo dentro de él, la
fusión dice cuál.

**Editar en el continuum.** Una caja tree muestra su árbol como continuum y sabe dónde está escrita cada
nota. Haz clic en una nota y luego ↑ ↓ (altura, ⇧ una octava), a…g (la nota más cercana con ese
nombre), + − (duración), ← → (anterior, siguiente), Supr (un silencio), Esc. Justo después de Supr, Intro
vuelve nota el silencio (la altura de la nota anterior), ↑ ↓ un paso por encima o por debajo, a…g esa
nota. Cada cambio es un `(tree-edit! …)`; una nota escrita en
un texto de melodía se escribe primero como notas, en el mismo evento. Las notas que vienen de `:defs` se
editan en su definición.

Un compás que no cuadra es un aviso (⚠ en la REPL y en la caja), no un error, mientras escribes.

## Cajas

| caja | |
|---|---|
| `tree` | guarda un árbol, visto como su **continuum** (donde se edita), con su texto en la ventana de código ({ }): una caja (más abajo). Un bang lo envía; un `reader~` conectado a ella lo toca (sus notas como buffer). Leer EDN no evalúa nada, así que una caja tree es segura en una sala compartida |
| `mt transpose 7` · `mt invert c4` · `mt retrograde` · `mt augment 2` · `mt rotate 1` · `mt canon 4 7` · `mt thin 0.5` | transformaciones (la entrada derecha cambia la cantidad) |
| `mt seq` · `mt par` | une el árbol de la izquierda con el de la derecha, uno detrás de otro o a la vez (voz por voz, cada compás completo) |
| `mt events` · `mt pitches` · `mt duration` | el árbol como datos planos |
| `mt canon d 2 k P5 speed 0.5 inversion` | el canon con las palabras de un reader sobre un ring: d pulsos después, a k (semitonos o un intervalo), el comes a una velocidad (0,5 el doble de lento, −1 al revés: un cangrejo), invertido |
| `mt play [loop] [speed s]` | toca el último árbol al recibir un bang: Hz (0) e ids de voz (1) para `synth~`, parámetros `[nombre valor]` (2), dinámicas y textos (3); a una velocidad (`msg :speed -1`: el árbol al revés) |
| `score` · `roll` | **cámaras** sobre un árbol: el último árbol que llegó a su entrada, grabado como partitura o dibujado como piano roll; no guardan música, no tienen salida y no cambian nada (una score tiene su propia lente y sus capas) |
| `canvas hz` · `canvas` | un árbol en su entrada **se muestra en vivo** sobre su buffer; `(keep! :bN)` lo escribe en el buffer como un evento de la historia |
| `tree` | un árbol en su entrada es **un fantasma** de ella (un marco discontinuo), que se envía y se oye; ✓ keep en su cabecera, o `(keep! :bN)`, lo escribe como un evento de la historia, con lo que lo hizo como su porqué; ✕ o `(discard! :bN)` lo olvida. Lo que habías cambiado a mano en el árbol que llegó antes vuelve a ponerse sobre el nuevo, con un lápiz ✎ encima, o ✎? donde el nuevo dice otra cosa que cuando escribiste lo tuyo: `(retouches :bN)`, `(settle! :bN 0 :mine)` |

Una partitura (una caja `score`) muestra un árbol escrito en `:measure` como notación medida (grupos irregulares, acordes,
silencios, dinámicas, articulaciones, textos, cambios de compás). Sin compases, y para los trazos de un `canvas hz`,
los muestra **cuantizados** en compases (más abajo).

Fuera de los grupos irregulares cada valor se escribe donde se puedan ver las partes del compás: una negra a
contratiempo sobre la parte 2 de un 4/4 sigue siendo una negra sincopada, pero sobre la mitad del compás pasa a
ser dos corcheas ligadas; una negra con puntillo en la parte 2 de un 3/4 se queda con su puntillo, en la parte 2
de un 4/4 deja ver la parte 3. Dos claves más de una nota: `:tie true` sigue en la siguiente nota de la misma
altura (un solo sonido, ligado sobre la barra o dentro de un grupo irregular) y `:grace true` es una nota de
adorno antes de la siguiente (no ocupa tiempo).

## Una caja: el árbol y sus cámaras

Una caja `tree` es la caja única para la música en el tiempo (discusión [#92](https://github.com/bonuoq/kairotic/discussions/92)):
su dato es el árbol, mostrado como su **continuum** (cada voz en los pentagramas de su lente), donde se edita
(discusión [#650](https://github.com/bonuoq/kairotic/discussions/650)). Su texto no es una vista: **{ }** en su
cabecera (o ⌘/Ctrl+↓ con él seleccionado) lo abre en la ventana de código, donde Ctrl+Intro lo aplica como
ediciones de los nodos que cambiaron. Una caja **score** o **roll** conectada desde ella es una cámara: graba el
árbol, o lo dibuja como piano roll (sus notas como trazos de frecuencia en el tiempo, como los dibuja un canvas hz), y
no cambia nada. Las obras que mostraban una caja tree como partitura o como roll la abren como su continuum.

Desde código, los trazos editan un árbol como editan un canvas hz: `(stroke …)`, `(move-stroke …)`, `(erase-stroke …)`,
un evento de la historia cada uno, que se fusiona entre ramas como cualquier edición de un árbol.

- **Tiempo libre** (un árbol sin compases): un trazo añade una nota colocada con `:at`. Un árbol libre se guarda como
  `[:voice {…} [:par [:note {:at 0 :dur 1 :pitch 60} …]]]`; uno escrito de otra manera (una cadena de melodía, una
  secuencia) toma esa forma la primera vez que cambia el tiempo de una nota. Una partitura de él lo muestra
  cuantizado, con sus divisiones elegidas con `division!` y sus nombres con `enharmonic!`, guardados en el `:quant`
  del árbol.
- **Compases**: un cambio solo de altura se escribe en la nota (en su cadena de melodía, si está en una); un cambio de
  tiempo vuelve a cuantizar los compases que toca, en su compás; una nota borrada deja un silencio igual de largo.
  Un trazo en un árbol con compases entra en su compás (una voz: una nota sobre otra tenida se une a ella en un
  acorde). Con `:free` (`(stroke :bN :t9 pts :free)`) una nota sale de los compases a una voz libre del árbol
  (`{:name "free"}`), que una partitura cuantiza en su propio pentagrama.
- **Su rejilla y su afinación** son atributos de la raíz del árbol: `(grid-x :bN 0.25 [4])` escribe `:grid`,
  `(tuning :bN "19-tet")` escribe `:tuning`. Un árbol se dibuja en semitonos (12-tet) salvo que diga otra cosa
  (`:tuning false` es frecuencia continua); un árbol con compases sin `:grid` muestra sus compases.

```clojure
(box :b3 "roll" 40 300) (connect :b2 0 :b3 0)   ; un roll del árbol :b2
(stroke :b2 [[0 261.63] [1 261.63]])   ; un c4 de 0 a 1, con código
(quantize! :b2)                    ; su tiempo libre escrito en compases (un evento; deshacer vuelve)
(unquantize! :b2)                  ; sus notas en tiempo libre otra vez
(to-tree! :b5)                     ; una caja tree nueva junto al canvas hz :b5, con sus trazos como notas
```

**Dónde empieza el compás.** El pulso se encuentra más a menudo que el compás: todo el ritmo puede salir desplazado un
pulso o dos, una anacrusa mal leída. `(downbeat! :bN t)` dice que la nota en t empieza un
compás: su tiempo tal como se tocó se guarda como `:downbeat` en `:quant`, un evento de la historia. Con pulsos
seguidos, se buscan de nuevo con esa nota en una parte fuerte (un mapa guardado también se busca de nuevo); en pulsos
ya, los compases se mueven para que empiece uno en ella, y lo que va antes es una anacrusa.

```clojure
(downbeat! :b1 2.5)                       ; la nota en la parte 2.5 de la partitura empieza compás → {:downbeat 1.912}
(downbeat! :b1 nil)                       ; olvidado
(quant :b1 {:downbeat 0.5})               ; lo mismo a mano, con el tiempo propio de la nota
```

La misma cuantización como caja del patch: **`quantize`** toma un canvas hz en su entrada derecha (su segunda salida), o un árbol
en tiempo libre por la izquierda, guarda las opciones que llegan como mensajes (`[:meter "3/4"]`, `[:divs [1 2 3 4]]`,
`[:legato 0.25]`, `[:time :track]`…) y, con un bang, envía el árbol medido — a una caja `tree`, a un `mt`. Solo envía con un
bang, así que las opciones se pueden probar antes, y dos cajas `quantize` pueden escribir una toma de dos maneras. Una caja
tree muestra lo que recibe como un fantasma de sí misma, y lo escribe, como un evento de la historia, cuando se fija (✓ keep
en su cabecera, o `(keep! :bN)`).

Un `canvas hz` sigue siendo el buffer de frecuencia en el tiempo en bruto (lo que `transcribe` escribe desde una voz, un
dibujo en Hz continuos): `(to-tree! :bN)` convierte su dibujo en un árbol cuando va a ser una partitura.

## Cuantización: el tiempo libre como notación medida

Los trazos de un `canvas hz` leídos como partitura se cuantizan (`(quantize :bN)`, o una caja `quantize` hacia una caja tree, con una `score` conectada desde ella): pasan a ser un árbol de compases, grupos
irregulares, ligaduras y notas de adorno (issue [#86](https://github.com/bonuoq/kairotic/issues/86); a partir
de bach.quantize, FOMUS y Nauert).

- **El compás** sale de la rejilla de compás del buffer: `(grid-x :bN 0.25 [4])` es 4/4, `[3]` 3/4,
  `[1.5 1.5]` 6/8, `[1.5 1.5 1]` 8/8 en 3+3+2. Sin rejilla, 4/4.
- **Cada compás** se corta en tramos (las partes de un compás simple, las partes con puntillo o los grupos de
  6/8, 7/8…), y cada tramo toma la división (de 1 a 8, y las de sus propias unidades) que menos cuesta: lo lejos
  que quedan las notas de sus puntos, lo hondos que son los puntos que usa (la parte, su mitad, sus cuartos; las
  fusas cuestan mucho), ser un grupo irregular (un tresillo menos que un quintillo) y las notas que se pierden
  (dos ataques en un punto, una nota que se queda en nada). Dos partes pueden ir juntas (un tresillo de blancas),
  y una parte se puede partir en mitades (o una parte con puntillo en sus corcheas) con una división cada una
  (una corchea y un tresillo de semicorcheas).
- **Voces**: las notas que se solapan van a voces distintas, cada nota a la voz libre más cercana en altura (como
  mucho `:voices`, 2 por defecto); las notas que empiezan y acaban juntas siguen siendo un acorde. Todas las voces
  se cuantizan sobre los mismos puntos y se escriben como capas de un pentagrama (la más aguda primero, plicas
  arriba). Una nota tenida durante el tresillo de otra voz no se escribe dentro del tresillo.
- **Las notas** se colocan en esos puntos: acordes donde coinciden ataques, silencios en los huecos (un hueco
  pequeño antes de la nota siguiente es legato, no un silencio), una ligadura sobre la barra o al salir de un grupo
  irregular, una nota de adorno para una nota demasiado corta para cualquier punto. Una altura a medio camino entre
  semitonos lleva una alteración de cuarto de tono, las demás conservan sus cents como texto; un trazo que se curva
  hacia la nota siguiente es una línea de glissando hasta ella (un texto, *gliss. ↗ +120¢*, si no llega a ninguna).

En el REPL, `(quantize :bN)` da ese árbol (se puede guardar, editar, mandar a una caja tree), y unas opciones
cambian cómo se hace:

```clojure
(quantize :b1)                                   ; lo que muestra la partitura
(quantize :b1 {:meter "6/8"})                    ; otro compás que el de la rejilla
(quantize :b1 {:divs [1 2 4] :merge [] :nest false})   ; sin grupos irregulares
(quantize :b1 {:grace false :legato 0})          ; sin notas de adorno; cada hueco un silencio
(quantize :b1 {:voices 1})                       ; una voz: las notas solapadas se cortan
(qz/quantize-tree [:par [:note {:at 0 :pitch "c4" :dur 1.5}] …] {:meter [3 4]})   ; un árbol sin compases
```

Las otras opciones son `:chord` (lo cerca que deben estar dos ataques para ser un acorde, 0.04 partes), `:overlap`
(cuánto puede entrar una nota en la siguiente y seguir en su voz, 0.15 partes) y `:w`, los pesos del coste
(`{:err 8 :off 0.35 :cpx 1 :lost 1.5 :coh 0.5}`). `:coh` es lo que cuesta cambiar de tipo de división (binaria,
tresillo, quintillo…) entre pulsos vecinos: un tresillo suelto entre corcheas lo paga dos veces, una serie de
tresillos una, así que las notas tocadas un poco antes o después no se vuelven grupos irregulares (issue #108;
`0` decide cada pulso por su cuenta). Un ritmo que vuelve se escribe igual cada vez: se prefiere para todas sus
vueltas la división de su media (`:rep` 1 de los pesos para otra, `:repeat` la tolerancia, 0.08 del pulso;
`:repeat false` para ninguna). `(as-tree :bN)` sigue leyendo los trazos de un canvas hz tal cual, sin cuantizarlos.

**Sus motivos.** Con `:describe true`, lo escrito también se describe: sus motivos (`kairotic.motif`, tramos de 3 a 5
notas que vuelven repetidos, transportados, en secuencia o invertidos, en la misma voz o en otra) se escriben en sus
notas, en la capa de análisis: `:motif` la etiqueta en la primera nota de cada exposición y cada vuelta (`"a"`,
`"b"`…), `:motif.rel` cómo se relaciona una vuelta con la exposición (`"in sequence, a step higher"`). La partitura
los dibuja sobre las notas. En la raíz, `:compression` dice cuánto del árbol dicen sus propias fórmulas
(`kairotic.compress`, la descripción más corta del Estudio 66, contada en bits tal como los oye quien escucha, como cuenta
`bits.mjs` de `@kairotic/rules`): `{:bits :raw :ratio :rules [{:id "F1" :kind :figure :uses 32 :what "broken chord over 5
notes: …"}]}` — el preludio en do mayor de Bach se dice en un 16 % de los bits de sus notas, una melodía popular en un 65 a
98 %. `(quant :b1 {:describe true})` lo guarda para un canvas hz; `(motif/annotate tree)` describe
cualquier árbol, y `api/motif-annotate` hace lo mismo para un componente.

**Elegir otra división.** El cuantizador adivina; cuando se equivoca, `(division! :bN t)` da
a la parte en t la siguiente manera de dividirla (primero la del cuantizador, luego las demás, de más barata a más
cara: otra división, la parte en mitades, la parte junto con la siguiente). Cada elección se guarda en el buffer,
con las opciones, como un evento de la historia:

```clojure
(quant :b1 {:meter "6/8" :divs [1 2 3 4 6]})     ; cómo se cuantiza este canvas hz (en su buffer)
(quant :b1)                                      ; → {:meter "6/8" …}
(divisions :b1 2.5)                              ; las maneras de dividir la parte en 2.5, la actual primero
(division! :b1 2.5)                              ; la siguiente → en :fix
(division! :b1 2.5 [:merge 3])                   ; esta: n, [n1 n2] (en mitades) o [:merge n]
(division! :b1 2.5 nil)                          ; que vuelva a elegir el cuantizador
(quant :b1 nil)                                  ; las opciones por defecto
```

El texto del buffer las muestra como `:quant {:meter "6/8" :fix {2 [:merge 3]}}`, y un mensaje `[:quantize {…}]`
en la entrada del canvas hz también las cambia (en una caja tree sin compases, el `:quant` de su raíz).

**Compases que cambian** (issue [#107](https://github.com/bonuoq/kairotic/issues/107)). `:meters` da a cada compás su
métrica, y la última continúa: `(quant :b1 {:meters ["3/4" "3/4" "5/8[2+3]" "4/4"]})`. La partitura indica cada
métrica donde cambia.

**Tiempo tocado** (issue [#106](https://github.com/bonuoq/kairotic/issues/106), `kairotic.tempo`). Lo que se toca
libremente —una toma de `transcribe`, notas dibujadas sin rejilla— está en segundos (o en partes a un tempo que nadie
eligió), a un tempo que se mueve. `:time :track` encuentra sus partes antes de cuantizar:

1. el tempo: el periodo de pulso que explica más intervalos entre ataques (cada ataque pesa lo que dura su nota, y
   lo fuerte que se tocó: su `:vel`, o el grosor de su trazo, que `transcribe` escribe a partir de `onset~`), con una
   preferencia suave por tempos moderados;
2. los pulsos: una programación dinámica (según Ellis 2007) que pone cada pulso donde están los ataques y mantiene
   la distancia al anterior cerca del periodo, así que sigue el rubato, el accelerando y el ritardando;
3. el compás: qué pulsos son primeros de compás, y la anacrusa si la primera nota no cae en uno.

El resultado es un **mapa de tiempo** `[[tiempo parte] …]` (partes de negra = 1), lineal entre sus puntos. La
partitura se escribe a través de él, con su tempo (`:tempo`) en el árbol. `(track! :bN)` lo encuentra una vez y lo
guarda en `:quant :time`, así la partitura no cambia mientras editas (y el alt-clic divide los mismos pulsos);
`(track! :bN nil)` lo olvida.

```clojure
(quant :b1 {:time :track :meter "3/4"})   ; se encuentra cada vez
(track! :b1 {:meter "3/4"})               ; se encuentra una vez y se guarda → {:tempo 97 :beats 18}
(quantize! :b2)                           ; una caja tree con un mapa guardado: sus compases escritos sobre esos pulsos
```

## Cómo se escriben las alturas: nombres, tonalidades, alteraciones

Una altura se escribe como **letra, alteración y octava** (issue [#88](https://github.com/bonuoq/kairotic/issues/88)):
sol♯ y la♭ suenan igual y se escriben distinto, y un árbol conserva el nombre que se le dio. `kairotic.spell` coloca
cada nombre en la **línea de quintas** (… si♭ fa do sol re la mi si fa♯ do♯ …), donde transportar, invertir y elegir
un nombre son aritmética.

- **Los nombres escritos se respetan**: `"bb4"`, `"f##3"` (o `"fx3"`), `"ebb2"` se escriben tal cual, y `mt/pitches`
  los devuelve. Un nombre puede llevar `:cents` (`{:pitch "c4" :cents 50}` es un cuarto de tono sobre do).
- **Transportar conserva la grafía**: `(mt/transpose "m3" "c4 e4 g4")` es eb4 g4 bb4; con un número de semitonos el
  árbol se mueve por el intervalo con que suele escribirse (1 una segunda menor: c4 e4 g4 → db4 f4 ab4; 6 la cuarta
  aumentada o la quinta disminuida, la que pida menos alteraciones). Los intervalos son `"M3"`, `"-P5"`, `"A4"`,
  `"d5"`, `"m9"`… (`mt transpose M3` en una caja). `mt/invert` alrededor de un pivote escrito refleja también los
  nombres en la línea de quintas (c4 alrededor de e4 es g#4). Las tonalidades de un árbol se mueven con él:
  `{:key "Eb"}` transportado `"M3"` es `{:key "G"}`.
- **Tonalidades**: `{:key "Eb"}` en el árbol, una sección, una voz o un compás (desde ahí): `"c#m"`, `"d dorian"`,
  `"f lydian"`, un número de sostenidos (`3`) o bemoles (`-2`), o `:none`. Una tonalidad mayor va en mayúscula
  (`"E"`), una menor lo dice (`"em"`); una minúscula sola (`"e"`) es una nota, no una tonalidad, y el árbol avisa.
  La partitura escribe la armadura y sus
  cambios; una alteración dura hasta el final del compás (y vuelve como alteración de precaución en el siguiente);
  `:key :none`, o `:accidentals :every` en el árbol, escribe todas las alteraciones (música atonal).
- **Las notas sin nombre** (números, Hz, los trazos de un canvas hz) las nombra `mt/spell`, que usan ->mei y el
  cuantizador: cerca de la tonalidad (la escrita, o estimada compás a compás con los perfiles de Temperley; sin cuatro
  clases de altura en que apoyarse, o cuando no encajan claramente en ninguna, como una línea cromática, do), moviéndose bien en cada voz (una línea cromática sube con sostenidos y baja
  con bemoles, sin segunda aumentada donde vale una tercera menor) y apiladas bien en cada acorde (la♭ do mi♭, no
  sol♯ do re♯), sobre toda la línea a la vez (un Viterbi en la línea de quintas). `(mt/spell árbol)` escribe esos
  nombres en el árbol. Sin `:key` la partitura no lleva armadura, solo esos nombres.
- **Otro nombre a mano**: con una nota seleccionada en el continuum de un árbol, `#` recorre sus grafías (c#4 → db4 →
  b##3), y ⌥ (⌥+Enter, o ⌥+clic en la nota) muestra sus otros nombres en fantasma a su lado, cada uno donde cae en
  el pentagrama: ← → eligen, Enter o un clic lo escribe, Esc cierra. Una nota escrita o movida ahí (a…g en el cursor o
  sobre un silencio, ↑ ↓) ya sale con el nombre que piden la tonalidad y las notas vecinas; ⇧⌥+clic en una nota (o
  ⇧⌥+Enter) vuelve a nombrar todo su tramo en una tonalidad, olvidando los nombres escritos antes. Un clic en la clave
  y la armadura da tonalidad al árbol (F, dm, Eb), y el campo de un número de compás también la toma desde ese compás
  (3/4 Bb); las notas conservan sus nombres; en un canvas hz, `(enharmonic! :bN parte midi [nombre])`,
  guardado en su `:quant` como `:spell {[parte midi] nombre}`. `(quant :bN {:key "Eb"})` da tonalidad a la lectura
  de un canvas hz.
- Los cuartos de tono llevan alteraciones de cuarto de tono; para afinaciones por razones, HEJI (más adelante) se
  apoyará en estos mismos nombres.

## Lentes y ópticas: cómo se lee y se escribe un árbol (#380)

Un árbol solo guarda música. Cómo se escribe en pentagramas es una **lente**, elegida para cada caja tree y guardada
en la obra, nunca en el árbol: `(lens :b3 :open)` (por defecto: cada voz en su pentagrama, de la más aguda a la más
grave, su clave según su ámbito), `(lens :b3 :closed)` (SA en un pentagrama de sol, TB en uno de fa;
`[:closed {:upper 1}]` cuántas van arriba), `(lens :b3 :grand)` (el gran pentagrama de un teclado: una voz pasa al
otro pentagrama solo donde lo necesita, un pulso entero cada vez), `(lens :b3 :ottava)` (hasta cuatro pentagramas para un ámbito muy amplio, con 8va y 8vb).
Una lente se puede **fijar** como edición, con correcciones a mano por `:id` de nota, y la disposición de un MEI entra
como lente fija (ver [Teclas y gestos](keys.md)). La partitura y el MEI se escriben a través de la
lente de la caja; `(lens :b3)` dice cuál muestra, y `(ln/layout tree lens)` qué hace una lente con un árbol.

Una **óptica** es un camino dentro de un árbol, para leer una parte o cambiarla en su sitio dejando el resto como
estaba (como lens en Haskell o Specter en Clojure). Un camino es un vector de pasos: `:voices`, `[:voice k]` (un
índice o un nombre), `:measures` y `[:measures a b]` (desde 1, ambos incluidos), `:notes`, `:rests`, `:chords`,
`[:tag :t]`, `[:where f]` (o una función), `[:nth i]` (o un entero), `[:id x]`.

- `(optics/view t camino)`: los nodos alcanzados, en orden; `(optics/view1 t camino)` el primero.
- `(optics/over t camino f)`: el árbol con cada uno como `(f nodo)`.
- `(optics/put t camino x)`: el árbol con cada uno como `x`.

`(tree! :b3 (optics/over (tree-data :b3) [[:voice "soprano"] [:measures 3 5]] #(mt/transpose 2 %)))` sube un tono
esos compases de la soprano, y nada más. Una melodía escrita como cadena es una sola hoja hasta `mt/expand`.

## REPL y componentes

Las funciones están en `mt/`: `mt/transpose`, `mt/invert`, `mt/retrograde`, `mt/augment`, `mt/rotate`,
`mt/canon`, `mt/expand`, `mt/events`, `mt/notes`, `mt/pitches`, `mt/duration`, `mt/problems`,
`mt/pp`, `mt/->mei`, `mt/->strokes`, `mt/<-strokes`, `mt/schedule`, y para el ritmo proporcional
`mt/cell-retrograde`, `mt/cell-rotate`, `mt/cell-at`, `mt/cell-replace-at`, y para los compases `mt/meter-of`,
`mt/meter-level`, `mt/indispensability`, `mt/indispensability-at`, `mt/pulses`, `mt/thin`. En la REPL:

- `(tree! :b2 [:voice …])` escribe un árbol en una caja tree;
- `(as-tree :bN)` lee como árbol una caja tree, el árbol que muestra un canvas hz, o los trazos de un canvas hz;
- `(quantize :bN [opciones])` da los trazos de un canvas hz (o un árbol sin compases) cuantizados en compases;
- `(quant :bN opciones)`, `(divisions :bN t)`, `(division! :bN t [elección])`: cómo se cuantiza un canvas hz, guardado en su buffer;
- `(quantize! :bN [opciones])`, `(unquantize! :bN)`, `(to-tree! :bN)`: el tiempo libre de una caja tree en compases y de vuelta, los trazos de un canvas hz como árbol;
- `(mei :bN)`, `(export-mei! :bN)`, `(import-mei!)`, `(import-mei! :bN)`: una caja tree como MEI (con dónde sonaron de verdad sus notas, `@tstamp.real`/`@dur.real`, y lo que MEI no tiene dónde poner en `<extMeta type="kairotic">`), y un archivo .mei o MusicXML como caja tree (también soltándolo sobre el patch); leído de vuelta, un MEI escrito aquí es el mismo árbol (abajo);
- `(enharmonic! :bN parte midi [nombre])`: otro nombre para una nota de la lectura cuantizada de un canvas hz; `mt/spell`, `mt/transpose "M3"`, y `kairotic.spell` (`sp/parse`, `sp/interval`, `sp/parse-key`, `sp/estimate-key`…);
- `(keep! :bN)` y `(unlive! :bN)`;
- `(recipe :bN)` y `(remake! :bN)` (abajo).

**Qué guarda el MEI de un árbol.** Todo: leído de vuelta, es el mismo árbol. Las notas, las dinámicas, los reguladores,
los textos, las articulaciones y la letra están en la notación propia de MEI, y una desviación en cents es la línea de
cents bajo su nota, así que otro programa puede leerlos. Lo que MEI no tiene dónde poner va en
`<extMeta type="kairotic">`: un `:param` y su curva, las claves propias de una nota. Un árbol que la notación no puede
decir tal como es (cadenas de melodía, `:use`, `:rtm`, secciones, tiempo libre) se guarda ahí entero. Si otro programa
cambia la notación, lo que se lee es la notación: la música entra con los cambios, y lo que solo decía ese árbol entero
ya no está. De un MEI o MusicXML hecho en otra parte entran también las dinámicas, los reguladores, los textos
`<dir>` y las articulaciones; las ligaduras de expresión, todavía no.

Un componente puede enviar árboles desde su `:receive` y usar `mt/…`. Ver el ejemplo
`examples/claude/notation/walk.cljs`.

## Recetas: de dónde viene un buffer fijado

`(keep! :bN)` escribe en su buffer, como trazos, el árbol que muestra un canvas hz o un canvas.
El buffer son datos sin más, pero **junto a él la caja guarda la receta que lo hizo** (la idea viene de
[Rastrum](https://github.com/smoge/Rastrum), [discusión #17](https://github.com/bonuoq/kairotic/discussions/17)):

```clojure
(recipe :b5)
;; {:tree  [:voice [:measure {:meter [4 4]} …]]      el árbol tal como llegó
;;  :calls "(box :b2 \"tree\" 40 60)\n(box :b3 \"mt transpose 7\" …)…"   las cajas y líneas de antes, como código
;;  :from  :b3}                                       la caja de la que vino
```

- Mientras el buffer no cambie, `(as-tree :bN)` da el árbol mismo (compases, grupos irregulares, dinámicas), no una
  aproximación de sus trazos.
- En cuanto el buffer cambia (un trazo dibujado, un mensaje en su entrada), la receta se conserva pero
  marcada `:stale`: dice de dónde vino el buffer, ya no lo que es. La cabecera dice *changed since kept*.
- `(remake! :bN)` vuelve a escribir en el buffer el árbol de la receta (un evento), sin los cambios.
- `:calls` es el código de las cajas de antes, así que la receta sigue diciendo cómo se hizo aunque esas
  cajas se borren o cambien: pégalo en la pestaña Code para volver a construirlas.
- El código de la obra (Work) escribe cada receta como `(recipe :b5 {…})`, después de los datos; la
  vista EDN la muestra como `:recipe`, junto a `:data`.

## Historia

Un árbol vive en la obra como el texto de una caja `tree`, así que cada edición es un evento, con su
diff, en la historia ramificada. Un canvas hz que muestra un árbol no ha cambiado: su buffer solo cambia
con `keep!`, que guarda junto a él la receta. Próximos pasos: un árbol que sea la obra entera, con secciones cuyas ediciones sean diffs
del propio árbol (nodo a nodo), y partituras que editen el árbol directamente.
