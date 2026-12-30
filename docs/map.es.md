# Un mapa de Kairotic

*[Read in English](map.md)* · Kairotic 0.3.0-alpha · al día el 27 de diciembre de 2026

Kairotic es un núcleo de datos y ocho ramas que se tocan. Este mapa muestra qué lleva cada rama, de qué módulo o
paquete sale, hasta dónde ha llegado cada tema y dónde se encuentran las ramas. Sirve para orientarse en el
repositorio o para elegir por dónde empezar si quieres ayudar.

**Hasta dónde ha llegado cada tema**

- ✅ código, ayuda en la app y tutorial
- 🟡 código y ayuda en la app; aún sin tutorial
- 🔴 solo en un estudio: todavía no está en la app
- 💡 una idea o una propuesta, con lo que ya está empezado

Un tema suele pasar de un estudio (🔴) a un paquete o al núcleo (🟡) cuando ha demostrado su valor, y después
recibe su tutorial (✅). Los [estudios](studies.es.md) son donde se prueba todo primero.

## Núcleo · la obra como datos (`core`)

Todo lo demás se construye sobre esto: una obra es EDN, con toda su historia.

- 🟡 La obra es EDN — `core` · archivos `.kairotic`
- ✅ Historia y ramas — DataScript, consultable con Datalog [#382](https://github.com/bonuoq/kairotic/discussions/382)
- 🟡 Lines y sub-patches — `patch @line` [#117](https://github.com/bonuoq/kairotic/discussions/117). Solo llevan @ los sub-patches de un dominio: `patch @` (cualquiera), `lab~ @` (señal) y `grove @` (música); dentro, sus cajas inlet y outlet son los puertos, y los dominios no se mezclan
- 🟡 Encapsular — `(encapsulate)` o ⌘/Ctrl+G mete la selección en un `grove @`, un `lab~ @` o un `patch @`
- 🟡 Tipos de cambio — cada cambio de la historia dice qué cambió (estructura, material, un parámetro, una anotación, la interfaz) y cómo llegó; un fantasma fijado dice quién lo propuso
- 🟡 Timeline — las líneas de una obra como pistas, con hilos de tiempo a las líneas que toca
- 🟡 Tiempo flexible — `span` · `tempo`
- 🟡 Compose y Perform — instantáneas [#5](https://github.com/bonuoq/kairotic/issues/5)
- 🟡 Release y compartir — `release` · `presets`; una ayuda o un tutorial se puede volver obra o línea tuya, y una obra, línea de otra
- 🔴 Forma — Estudio 90: estados, ventanas de tiempo flexible y consignas, sobre el plan del Estudio 83; microobras de forma abierta (hasta un silencio, más-menos-igual, islas)
- 🔴 El plan de una forma — Estudio 102 [#284](https://github.com/bonuoq/kairotic/discussions/284): secciones, sus relaciones y su orden, sin reloj, en directo o en una `timeline`; después, una caja `form`
- 🟡 La API de componentes — `api` v1 · `library` ([escribir un componente](writing-a-component.es.md))
- 🟡 Ayuda y tutoriales — `help` · [tutoriales](tutorials/README.es.md) (ayuda por temas, uno por cada rama de este mapa, con valores que se pueden mover, [#545](https://github.com/bonuoq/kairotic/issues/545))
- 🟡 Convenciones — [convenciones](conventions.es.md); un aspecto, un significado: [la norma visual de la interfaz](interface.es.md)
- 🟡 Obras de ejemplo — `examples/works/`: once obras hechas paso a paso en la app, al menos una por rama; `one-round` toca una misma rueda de acordes como mbira y como jazz, `one-line` rellena una misma línea como una frase de laúd del tiempo de Dowland y como un gamelán, `one-sound` saca una melodía de un mi grave como el canto de garganta y hace un timbre con sus armónicos como *Partiels*; son EDN, y `?work=<id>` abre una ya hecha
- 🔴 Ejercicios como datos — Estudio 81 [#613](https://github.com/bonuoq/kairotic/discussions/613): vistas con nombre, niveles, cifrados y ramas; corre como un plan
- 🟡 Plegar la historia — la History se lee a varias distancias (cada cambio, por caja, por tipo, pasajes de marca a marca) sin olvidar nada, y enseña los cambios de la caja seleccionada; Estudio 92 [#298](https://github.com/bonuoq/kairotic/discussions/298)
- 🔴 Un cuaderno para aprender — Estudio 98 [#650](https://github.com/bonuoq/kairotic/discussions/650): páginas sobre una sola línea de música: oírla, encontrar de oído qué ha cambiado, tocarla, responderla en código, construir su sonido, escribir una pieza propia
- 🔴 Una obra desmontada para estudiarla — Estudio 103 [#650](https://github.com/bonuoq/kairotic/discussions/650): unos compases de una obra como ejercicios hechos por recetas: leerlos nivel a nivel, practicar una figura sola, pesar la frase, tocar sus silencios, buscar la vuelta a un tema

## Patcher y código (`app`, `code`, `corefns`)

El patch y su código son una sola obra: cambia uno y el otro le sigue.

- ✅ Patch ↔ Code — `app/page` · `code`; los nombres del código son enlaces a su ayuda
- 🟡 Una pantalla — el patch nunca crece con la obra, se recorre con scroll en 2D; History y REPL en un dock; en el móvil, una hoja inferior
- 🟡 Gestos — un doble clic cambia la clase de una caja; ⌘/Ctrl+clic abre su inspector; ⌥ arrastra números y enseña alternativas; las cajas de código se abren con { } o ⌘/Ctrl+↓ ([teclas](keys.es.md))
- 🟡 Entradas — calientes según lo que entra por la izquierda: con material (un tree, una colección) cualquier entrada rehace el resultado; `^:hot` en cualquier caja
- 🟡 `fn` y `script` — una expresión de Clojure como paso, escrita en el texto de la caja; la función de un script, escrita como código; un `fn` que encadena transformaciones `mt` se despliega en cajas `mt`
- ✅ Live coding — voces, cadenas, `:frame` [#407](https://github.com/bonuoq/kairotic/discussions/407); tutorial *Live coding: un patch como datos*
- 🟡 Cajas de clojure.core — `corefns` · transductores [#176](https://github.com/bonuoq/kairotic/pull/176)
- 🟡 Funciones por cables — `comp` · `partial` [#177](https://github.com/bonuoq/kairotic/issues/177)
- 🟡 Mensajes — `dispatch` · `ring` ([datos que fluyen](flow.es.md))
- ✅ Vistas y capas — `hiccup` · `shapes`
- ✅ Componentes propios — `api` v1 · `components`
- 🟡 Controles — `@kairotic/controls`
- 💡 Ver qué suena [#183](https://github.com/bonuoq/kairotic/discussions/183) — empezado: sondas en los cables
- 💡 Abstracciones — `patch @line` con argumentos (empezado: `abstract` con `$1`)
- 🔴 El plan de un estudio — Estudio 83 [#614](https://github.com/bonuoq/kairotic/discussions/614): estados, eventos, flujos, rangos y regiones; el plan dibujado es el
  primer paso hacia un entorno para escribir estudios. Los Estudios 80 y 81 ya corren sobre él

## Colaboración y mundo (`net`, `io`, `data`, `relay`)

Salas donde varias personas tocan una misma obra, y todo lo que entra de fuera.

- 🟡 Salas y relays — `@kairotic/net` · [relay](../relay/README.md) ([Kairotic Pages](pages.es.md))
- 🟡 Tempo compartido — `pulse` · `transport`
- 🟡 Hablar en la sala — `talk` (WebRTC)
- 🟡 MIDI y MPE — `@kairotic/io`
- 🟡 OSC, sensores, serie — `motion` · `gamepad`
- 🟡 Learn: mapear mandos — para la obra o solo para mí
- 🟡 Datos de fuera — `fetch` · `edn`
- 💡 Un transactor para la sala [#382](https://github.com/bonuoq/kairotic/discussions/382) — sin empezar

## Audio y DSP (`synth`, `spectral`, `spatial`, `faust-units`)

- ✅ `faust~` — Faust en el navegador, con polifonía; variantes de un deslizador (⌥+clic) y su teclado
- 🟡 `lab~ @` — un patch de cajas de audio; sus `faust~` cableados suenan como un solo programa Faust, con variantes entre sus cajas; se toca como un instrumento, y se silencia o se pone en solo como un canal de una mesa (Estudio 87)
- 🟡 faust-units — Faust ↔ patch [#115](https://github.com/bonuoq/kairotic/discussions/115)
- 🟡 Síntesis — `synth~` · `gendy~`
- 🟡 Espectral — `shift~`
- 🟡 Espacio — `pan~` · `space~`
- 🟡 Grabar y samples — `record` · `sounds`
- 🟡 Rings y cabezas — `ringaudio` · `reader~`
- 🔴 Una voz cantada — Estudio 75 [#467](https://github.com/bonuoq/kairotic/discussions/467), síntesis por formantes en Faust; canta también en japonés (Estudio 77)
- 🟡 `sing~` — un tree con letra, cantado por una voz, también en alemán como se pronuncia en escena (`@kairotic/melopoeia`)
- 💡 Cabezas y cánones — `ring~` ↔ `comes` (empezado: `mt canon` con `speed`)

## Escucha y análisis (`@kairotic/analysis`)

- 🟡 Descriptores — `features~` · `chroma~`
- 🟡 Altura y ataques — `pitch~` · `onset~`
- 🟡 Transcribir — `transcribe` · Basic Pitch
- 🟡 Seguir al intérprete — `follow` [#308](https://github.com/bonuoq/kairotic/discussions/308)
- 🟡 Forma abierta — `paths` [#212](https://github.com/bonuoq/kairotic/discussions/212)
- 🟡 La forma de un sonido — `form~` · `monitor`
- 🟡 Takes — tiempos reales [#289](https://github.com/bonuoq/kairotic/discussions/289)
- 🟡 Síntesis inversa — de un sonido a un patch [#114](https://github.com/bonuoq/kairotic/discussions/114)
- 🔴 Escuchar por frases — Estudio 78 [#536](https://github.com/bonuoq/kairotic/discussions/536)
- 🔴 Cante flamenco — Estudio 82 [#617](https://github.com/bonuoq/kairotic/discussions/617): un archivo de cantes, cada uno con su ficha; tercias, cuatro lecturas del
- 🔴 Gestos — Estudio 100 [#719](https://github.com/bonuoq/kairotic/discussions/719): signos enseñados con unas tomas y nombrados con su porqué; una electrónica que acompaña, contesta, contradice, escucha o guía, según el momento
  final, escuchar un cante sin su grabación
- 💡 Modelos ONNX — altura y pulso [#137](https://github.com/bonuoq/kairotic/discussions/137) (base: `onnx.mjs`)

## Notación (`score`, `mei`, `quantize`, `lens`)

Los componentes de notación devuelven árboles musicales ([musical trees](mt.es.md)).

- ✅ El tree — `score` · `treecanvas`: se ve y se edita como su continuum; `score` y `roll` son cámaras sobre él, que no cambian nada
- 🟡 canvas hz — frecuencia × tiempo, para lo que aún no tiene forma musical
- 🟡 MEI ↔ tree — `mei` · Verovio
- 🟡 Cuantizar — `quantize` [#86](https://github.com/bonuoq/kairotic/issues/86)
- 🟡 Deletrear — `spell` [#88](https://github.com/bonuoq/kairotic/issues/88)
- 🟡 Lentes — `grand` · `ottava` [#380](https://github.com/bonuoq/kairotic/discussions/380): los pentagramas son una lente de la caja tree [#646](https://github.com/bonuoq/kairotic/pull/646)
- 🟡 Ottavas y ediciones — lentes fijas [#380](https://github.com/bonuoq/kairotic/discussions/380)
- 🟡 Letra y prosodia — `@kairotic/melopoeia`: `text` lee un texto en las sílabas de un tree (griego, japonés, alemán), `prosody` encuentra dónde chocan acento y compás, y la partitura marca cada choque en rojo según su coste [#536](https://github.com/bonuoq/kairotic/discussions/536)
- 🟡 El continuum — notación híbrida [#217](https://github.com/bonuoq/kairotic/discussions/217) y editor de la partitura: escribir notas con un cursor y las teclas de una partitura, zoom y desplazamiento del tiempo, compases completos, una rejilla por niveles, tuplets dentro de tuplets, ritmos proporcionales (`:rtm`) editados donde están escritos, nombres deletreados según la tonalidad
- 🔴 Música mixta en el tree — Estudio 99 [#217](https://github.com/bonuoq/kairotic/discussions/217): notas con técnicas extendidas, la acción del intérprete y la electrónica en tres pentagramas sobre un mismo tiempo, todo conservado en el MEI
- 🟡 `grove @` — un taller donde se recombinan trees: fuentes, cadenas de transformaciones `mt`, `mt par` y `mt seq`, una salida comprobada, vistas enlazadas (una nota marcada en su tree y en cada cámara), lo que sale horneado en un tree propio (Estudio 88)
- 🔴 Wavescapes — Estudio 79 [#554](https://github.com/bonuoq/kairotic/discussions/554)
- 💡 Partes — exportar la parte de cada instrumento

## Ritmo y patterns (`patterns`, `rhythm`)

- ✅ `pbind` — patterns como EDN, con huecos con nombre cuyos valores cambian mientras suena
- ✅ `pattern` — secuencias perezosas
- ✅ `player` — un reloj, por pasos o por posición; sigue sonando cuando cambian sus bpm
- 🟡 `render` — pattern → canvas hz
- 🟡 `necklace` — el ritmo en el círculo
- 🟡 Generadores — `euclid` · `chance`
- 🟡 `morph` y `vary` — de un ritmo a otro
- 🟡 `phase` — dónde está el intérprete
- 💡 pattern ↔ tree — patterns para los motores de composición (sin empezar)

## Composición asistida (`cac`, `rules`, `theory`, `mt`)

- 🟡 El motor de reglas — `@kairotic/rules` [#353](https://github.com/bonuoq/kairotic/discussions/353): cada regla definida una vez, estilos en EDN ([reglas](rules.md))
- 🟡 `comes` y cánones — `@kairotic/cac`
- 🟡 Partimento — esquemas, bajo cifrado
- 🟡 De una melodía a un bajo cifrado — `cac cadence` (cómo puede acabar la frase) y `cac bass` (los bajos que llevan ahí, de varios orígenes), el motor del Estudio 89 en un Worker [#323](https://github.com/bonuoq/kairotic/discussions/323)
- 🟡 Figuración en todas las voces — `cac figuration`: seis niveles, o los motivos de la propia melodía; quién se mueve en cada negra, fijado a mano donde quieras; los motores de los Estudios 94 y 97 en un Worker [#323](https://github.com/bonuoq/kairotic/discussions/323)
- 🟡 Un preludio coral a partir de una melodía — `cac prelude`: el motor entero del Estudio 97 en una caja; la tonalidad, los cierres y las figuras a la vista, y todo se puede cambiar [#342](https://github.com/bonuoq/kairotic/discussions/342)
- 🟡 Voces interiores — `cac inner`: el contralto y el tenor entre una melodía y un bajo, como alternativas con su porqué [#323](https://github.com/bonuoq/kairotic/discussions/323)
- 🔴 Corales — un ciclo cerrado en diciembre de 2026 [#353](https://github.com/bonuoq/kairotic/discussions/353): cadencias, séptimas, retardos, la forma del bajo,
  escuchados a ciegas frente a los de Bach. [Lo que encontró el ciclo de corales](chorale-cycle.es.md)
- 🟡 Futuribles — las ramas posibles de una obra [#172](https://github.com/bonuoq/kairotic/discussions/172): ⌥+arrastrar desde una salida (o ⌥+Enter) enseña en fantasma lo que puede seguir, cada opción con su porqué, contado en los tutoriales y la ayuda (Estudio 84)
- 🟡 aoidos — de un verso a una melodía, como caja de `@kairotic/melopoeia`: en griego, en japonés (escalas de Koizumi) y en alemán al estilo de los corales, cada estilo con sus reglas [#192](https://github.com/bonuoq/kairotic/discussions/192)
- 🔴 Reducir y comprimir — `structure` · `compress`
- ✅ Teoría y motivos — `mt` · `motif` · `theory`
- 🟡 Lenguas como datos — cada lengua con sus propios pesos, en `@kairotic/melopoeia`; probado primero en el Estudio 77 [#536](https://github.com/bonuoq/kairotic/discussions/536)
- 💡 Armonizar una melodía — de aoidos a un coral (empezado: Estudio 76)
- 🔴 El motor — un modelo para problemas de composición, compilado desde Clojure, cada paso con sus reglas con nombre y su porqué [#731](https://github.com/bonuoq/kairotic/discussions/731); primero, las cadencias de un coral (Estudio 89): una frase cada vez, escuchada, marcada y comparada con la de Bach; después, el plan del coral, el bajo entero y las voces interiores, con sus herramientas en Clojure compiladas por Squint
- 🔴 Un contrato para los motores — Estudio 91: moldes aprendidos (topoi), juicios y trazas como datos, los mismos para cualquier sistema que proponga; con él se leen las cadencias del coral, la respuesta en vivo y un partimento ([motores que proponen](engines.es.md))
- 🔴 Un motor común a dos voces — Estudio 93: un molde, un esqueleto (reglas de contrapunto y de partimento), un ritmo y figuras de disminución sobre un tetracordo descendente en seis modos; después, sin nada dado y con las dos voces en movimiento [#353](https://github.com/bonuoq/kairotic/discussions/353)
- 🔴 Un bajo cifrado bajo cualquier melodía — Estudio 94: cuatro motores responden al mismo reto a través del contrato del Estudio 91, como coral o como continuo, escuchados a ciegas; cuánto se mueve es un nivel de la figuración
- 🔴 Modulación — Estudio 95: los caminos de una tonalidad a otra según los 100 ejemplos de Max Reger, contados y ofrecidos en el orden de sus costumbres, y los caminos por una enarmonía según IJzerman; el Estudio 96 encuentra las puertas bajo una melodía dada
- 🔴 Preludios corales — Estudio 97 [#342](https://github.com/bonuoq/kairotic/discussions/342): una frase de un coral en redondas entre su propia melodía; el bajo como paso propio y la armonía al pulso de la figuración, contados en los preludios de Bach; un coral entero con su plan tonal y una sola colección de motivos
- 🔴 Un asistente de composición — Estudio 101 [#650](https://github.com/bonuoq/kairotic/discussions/650): un tree enlazado a `cac assist` y de vuelta: marca lo que escribes en su continuum, y enseña qué podría venir; después, en la app y a cuatro voces

## Claude en Kairotic (`assistant`, agentes)

Siempre con la clave o la cuenta de cada persona ([cómo se construye Kairotic](how-kairotic-is-built.es.md)).

- 🟡 El panel de Claude — patches y componentes; la sección Agents ([preguntar a Claude](ask.es.md)). Parte de patches que funcionan y compone dentro de un `grove @`
- 🟡 Kairotic dentro de Claude — la app como artifact de claude.ai (`site/shell.html`), donde Claude responde con la cuenta de cada persona
- 🟡 La caja agente — un sub-patch visible [#269](https://github.com/bonuoq/kairotic/issues/269)
- 🟡 Ayuda para agentes — puertos legibles y `?` [#275](https://github.com/bonuoq/kairotic/issues/275)
- 🔴 harmonize — Estudio 53
- 🔴 incipit — Claude elabora, tú eliges
- 🟡 Ask — `assistant` · enlaces `?ask=`
- 💡 Agentes que escuchan y responden en vivo (empezado: Estudios 78 y 80)
- 💡 Una biblioteca personal de componentes de Claude (sin empezar)

## Dónde se encuentran las ramas

- Patcher ↔ Colaboración: Learn, Perform
- Colaboración ↔ Audio: tempo y voz en la sala
- Audio ↔ Escucha: `adc~` → descriptores
- Escucha ↔ Notación: transcribir → tree
- Ritmo ↔ Notación: `render` → canvas hz
- Composición ↔ Ritmo: `:rtm` y alturas
- Composición ↔ Notación: los motores escriben trees y MEI; los pentagramas son una lente de la caja tree; un `grove @` reúne trees, los pasos que los transforman y sus cámaras
- Claude ↔ Composición: agentes sobre los motores
- Patcher ↔ Claude: Claude escribe patches
- Patcher ↔ Audio: una sola gramática, código ↔ patch; un `lab~ @` es un patch de audio que suena como un solo programa
- Audio ↔ Composición: aoidos canta con la voz de `faust~`, también en japonés; `sing~` canta un tree con su letra
- Escucha ↔ Composición: `comes` reacciona a lo que tocas; partimento seguido en vivo; el archivo de cantes
- Núcleo ↔ Escucha ↔ Notación: ejercicios de repentización y acompañamiento, con MIDI y micrófono
- Patcher ↔ Núcleo: el plan de un estudio, sobre el que corren ejercicios, respuestas y formas; un solo fantasma para toda vista previa
- Núcleo ↔ Escucha: una forma espera un silencio que oye
- Núcleo ↔ Composición: los futuribles viven junto a la historia sin mezclarse con ella
- Ritmo ↔ Audio: el `:amp` de cada evento llega a `synth~` y `faust~`
- Escucha ↔ Ritmo: `onset~` → `phase`; la repetición rítmica en el cuantizador
- Núcleo ↔ Colaboración: salas, Perform y el tiempo compartido de la sala
- Notación ↔ Patcher: las lentes también en el código (la pestaña Code escribe en cadenas); cámaras cableadas desde un tree; la partitura marca en rojo lo que `cac judge` y `prosody` encuentran mal
- Núcleo ↔ todas las ramas: cada paquete usa solo `api` v1; una sola norma visual para todas las vistas

## Cómo se diseña

Cada función nueva se mide con unas pocas ideas tomadas de Bret Victor (discusión [#650](https://github.com/bonuoq/kairotic/discussions/650)): lo que cambias se ve y se
oye al momento; enseñar lo posible, no solo el resultado; subir y bajar la escalera de abstracción; nada sin su
porqué, cada juicio de un motor guardado como dato que se puede leer y apagar; vistas enlazadas; el músico decide;
el instrumento también edita; ayuda y tutoriales como documentos vivos.

## Adónde seguir

- Lo que viene después de la 0.3.0: la [hoja de ruta](../ROADMAP.es.md).
- El diseño de cada rama se discute en su discusión; las ideas nuevas van a
  [Discussions → Ideas](https://github.com/bonuoq/kairotic/discussions/categories/ideas).
- Para contribuir: [CONTRIBUTING](../CONTRIBUTING.es.md).
