# Un mapa de Kairotic

*[Read in English](map.md)* · Kairotic 0.3.0-alpha · diciembre de 2026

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
- 🟡 Lines y sub-patches — `patch @line` [#117](https://github.com/bonuoq/kairotic/discussions/117)
- 🟡 Tiempo flexible — `span` · `tempo`
- 🟡 Compose y Perform — instantáneas [#5](https://github.com/bonuoq/kairotic/issues/5)
- 🟡 Release y compartir — `release` · `presets`
- 🟡 La API de componentes — `api` v1 · `library` ([escribir un componente](writing-a-component.es.md))
- 🟡 Ayuda y tutoriales — `help` · [tutoriales](tutorials/README.es.md) (la ayuda se está ordenando por temas, [#545](https://github.com/bonuoq/kairotic/issues/545))
- 🟡 Convenciones — [convenciones](conventions.es.md)
- 🔴 Ejercicios como datos — Estudio 81 [#613](https://github.com/bonuoq/kairotic/discussions/613): vistas con nombre, niveles, cifrados y ramas; corre como un plan
- 💡 Compactar la historia — olvidar lo menor (empezado: `release`, `excise!`)

## Patcher y código (`app`, `code`, `corefns`)

El patch y su código son una sola obra: cambia uno y el otro le sigue.

- ✅ Patch ↔ Code — `app/page` · `code`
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

- ✅ `faust~` — Faust en el navegador, con polifonía
- 🟡 `lab~ @` — un patch de cajas de audio; sus `faust~` cableados suenan como un solo programa Faust
- 🟡 faust-units — Faust ↔ patch [#115](https://github.com/bonuoq/kairotic/discussions/115)
- 🟡 Síntesis — `synth~` · `gendy~`
- 🟡 Espectral — `shift~`
- 🟡 Espacio — `pan~` · `space~`
- 🟡 Grabar y samples — `record` · `sounds`
- 🟡 Rings y cabezas — `ringaudio` · `reader~`
- 🔴 Una voz cantada — Estudio 75 [#467](https://github.com/bonuoq/kairotic/discussions/467), síntesis por formantes en Faust; canta también en japonés (Estudio 77)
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
  final, escuchar un cante sin su grabación
- 💡 Modelos ONNX — altura y pulso [#137](https://github.com/bonuoq/kairotic/discussions/137) (base: `onnx.mjs`)

## Notación (`score`, `mei`, `quantize`, `lens`)

Los componentes de notación devuelven árboles musicales ([musical trees](mt.es.md)).

- ✅ El tree — `score` · `treecanvas`
- 🟡 canvas hz — frecuencia × tiempo, para lo que aún no tiene forma musical
- 🟡 MEI ↔ tree — `mei` · Verovio
- 🟡 Cuantizar — `quantize` [#86](https://github.com/bonuoq/kairotic/issues/86)
- 🟡 Deletrear — `spell` [#88](https://github.com/bonuoq/kairotic/issues/88)
- 🟡 Lentes — `grand` · `ottava` [#380](https://github.com/bonuoq/kairotic/discussions/380): los pentagramas son una lente de la caja tree [#646](https://github.com/bonuoq/kairotic/pull/646)
- 🟡 Ottavas y ediciones — lentes fijas [#380](https://github.com/bonuoq/kairotic/discussions/380)
- 🔴 Letra — sílabas en el tree
- 🟡 Notación híbrida — `continuum` [#217](https://github.com/bonuoq/kairotic/discussions/217)
- 🔴 Wavescapes — Estudio 79 [#554](https://github.com/bonuoq/kairotic/discussions/554)
- 💡 Editar la partitura — una vista «editar» de la misma caja, con cursor de notas (sin empezar)

## Ritmo y patterns (`patterns`, `rhythm`)

- ✅ `pbind` — patterns como EDN
- ✅ `pattern` — secuencias perezosas
- ✅ `player` — un reloj, por pasos o por posición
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
- 🔴 Corales — un ciclo cerrado en diciembre de 2026 [#353](https://github.com/bonuoq/kairotic/discussions/353): cadencias, séptimas, retardos, la forma del bajo,
  escuchados a ciegas frente a los de Bach. [Lo que encontró el ciclo de corales](chorale-cycle.es.md)
- 🔴 Futuribles — las ramas posibles de una obra [#172](https://github.com/bonuoq/kairotic/discussions/172); el Estudio 84 ofrece los siguientes gestos de un patch a partir de su historia
- 🔴 aoidos — de un verso a una melodía, en griego y en *wasan* japonés, cada estilo con sus reglas [#192](https://github.com/bonuoq/kairotic/discussions/192)
- 🔴 Reducir y comprimir — `structure` · `compress`
- ✅ Teoría y motivos — `mt` · `motif` · `theory`
- 🔴 Lenguas como datos — Estudio 77 [#536](https://github.com/bonuoq/kairotic/discussions/536): japonés cantado y hablado, el *wasan*
- 💡 Armonizar una melodía — de aoidos a un coral (empezado: Estudio 76)
- 💡 Un motor por elaboración — un segundo motor de corales, de arriba abajo (sin empezar)
- 💡 Un asistente de composición — juzga y sugiere mientras escribes (sin empezar)

## Claude en Kairotic (`assistant`, agentes)

Siempre con la clave o la cuenta de cada persona ([cómo se construye Kairotic](how-kairotic-is-built.es.md)).

- 🟡 El panel de Claude — patches y componentes; la sección Agents ([preguntar a Claude](ask.es.md))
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
- Composición ↔ Notación: los motores escriben trees y MEI; los pentagramas son una lente de la caja tree
- Claude ↔ Composición: agentes sobre los motores
- Patcher ↔ Claude: Claude escribe patches
- Patcher ↔ Audio: una sola gramática, código ↔ patch
- Audio ↔ Composición: aoidos canta con la voz de `faust~`, también en japonés
- Escucha ↔ Composición: `comes` reacciona a lo que tocas; partimento seguido en vivo; el archivo de cantes
- Núcleo ↔ Escucha ↔ Notación: ejercicios de repentización y acompañamiento, con MIDI y micrófono
- Patcher ↔ Núcleo: el plan de un estudio, sobre el que corren ejercicios y respuestas
- Núcleo ↔ Composición: los futuribles viven junto a la historia sin mezclarse con ella
- Ritmo ↔ Audio: el `:amp` de cada evento llega a `synth~` y `faust~`
- Escucha ↔ Ritmo: `onset~` → `phase`; la repetición rítmica en el cuantizador
- Núcleo ↔ Colaboración: salas, Perform y el tiempo compartido de la sala
- Notación ↔ Patcher: las lentes también en el código (la pestaña Code escribe en cadenas)
- Núcleo ↔ todas las ramas: cada paquete usa solo `api` v1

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
