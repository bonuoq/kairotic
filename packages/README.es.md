# Paquetes oficiales de Kairotic

*[Read in English](README.md)*

Los componentes que no son estructurales viven fuera del núcleo, en paquetes por categorías,
publicados en npm bajo el ámbito `@kairotic` y servidos dentro de claude.ai por jsDelivr.

| Paquete | Clases |
|---|---|
| [`@kairotic/synth`](synth/) | `adsr~ [a d s r]` una envolvente que sigue una puerta · `synth~` un sintetizador polifónico · `gendy~ [freq x-step y-min y-max y-step breakpoints]` un oscilador estocástico dinámico, a partir de Xenakis · `click~ [frec acento caída]` el clic de un metrónomo, con los tiempos acentuados |
| [`@kairotic/spatial`](spatial/) | `pan~ [posición]` panorama estéreo · `space~ [x y]` colocación binaural alrededor de quien escucha |
| [`@kairotic/controls`](controls/) | `knob [mín máx inicial] [log] [nombre]` un control giratorio con su propia vista en el patch · `keyboard [grave teclas] [hold]` un teclado MIDI virtual con velocidad y acordes, para synth~ y faust~ · `scale [ent-mín ent-máx sal-mín sal-máx] [log] [ms]` un número de un rango a otro, en proporciones iguales con log, deslizando con ms, aprendiendo su rango de entrada |
| [`@kairotic/analysis`](analysis/) | `features~ [ms] [descriptor …]` descriptores (rms, centroid, flatness, mfcc… con Meyda) · `pitch~ [lo hi]` la altura, por YIN · `onset~ [umbral] [ms]` los comienzos de los sonidos · `chroma~` las 12 clases de altura · `spectrum~ [lo hi]` el espectro, dibujado · `transcribe [bpm] [notes|glide]` lo que oye pitch~, en un canvas hz · `form~ [segundos] [paso] [núcleo]` autosimilitud: dónde empiezan los segmentos, el periodo que se repite · `monitor [segundos] [nombre …]` cualquier flujo de mensajes, dibujado en el tiempo |
| [`@kairotic/data`](data/) | `fetch [json\|text\|edn] [live]` lo que hay en una URL, traído como tarea y guardado en la obra · `edn [ancho alto]` cualquier valor como un árbol que se abre, se lee y del que se elige |
| [`@kairotic/melopoeia`](melopoeia/) | palabra y música: `text [grc\|ja\|de] [metro]` un texto leído en una lengua (griego antiguo, japonés, alemán) y devuelto como árbol musical, una nota por sílaba o mora con su letra (`:syl :accent :qty :lend`), medida por el metro de la lengua · las lenguas como datos (`lang/*.edn`: sus acentos, el peso de cada clase, cuánto se evita cada tipo de choque) · `aoidos [grc\|ja\|de] [metro]` un texto en griego antiguo, japonés o alemán cantado (el japonés en las escalas de Koizumi, el alemán en el estilo de los corales), su melodía escrita según su acento (Estudio 74), primero la más probable y otras sorteadas · `sing~ [grc\|ja\|de] [pron]` un árbol con letra cantado por la voz de formantes del Estudio 75 (griego ático o koiné, japonés y alemán cantados o hablados), con la sílaba que suena y sus fonemas en la caja · `prosody [de\|grc\|ja]` dónde chocan un texto cantado y su compás: el porqué y el coste de cada choque en su nota, con los pesos de la lengua, arrastrables |
| [`@kairotic/theory`](theory/) | `pcclock [notas]` un conjunto de clases de altura en la esfera del reloj, su forma prima, vector interválico y simetrías · `fourier [notas]` los seis coeficientes de Fourier de una distribución de clases de altura · `tonnetz [notas]` las tríadas en el Tonnetz y el camino de la armonía — las vistas dibujadas en el patch, y se pueden pulsar |
| [`@kairotic/cac`](cac/) | composición asistida por ordenador: `cac partimento|inner|judge` las voces sobre un bajo, el contralto y el tenor entre una melodía y un bajo (alternativas, cada una con su porqué), o las reglas cuestionadas, sobre un árbol (2–4 voces) · `comes [sistema modo velocidad …]` contrapunto en vivo — tocas el dux y responde el comes, leyéndolo a una velocidad (canon, aumentación, cangrejo o canon de mesa), una nota contra las reglas corregida a la más cercana que se puede tocar, con sus futuribles · los núcleos que comparten todos los motores (`counterpoint.mjs`, `mirror.mjs`, `partimento.mjs`: un bajo dado realizado a dos, tres o cuatro voces), que pesan con el `soft.mjs` de `@kairotic/rules` |
| [`@kairotic/rhythm`](rhythm/) | `necklace [n] [fourier]` la caja del ritmo: un ritmo cíclico en el círculo, dibujado, editado y medido (vector interválico, uniformidad, profundo, plano, ejes de simetría, oddity, coeficientes de Fourier), escrito como árbol musical cuyo `:rtm` se combina con cualquier altura · `euclid [k n rotación]` un generador de ritmos euclídeos (Bjorklund, a partir de Toussaint), como pulsos · `chance [k n semilla]` k ataques sorteados con una semilla · `homometric` los otros ritmos con el mismo vector interválico · `swap` a qué distancia están dos ritmos (la distancia de swap de Toussaint) · `morph [razón]` de un ritmo a otro, swap a swap · `vary [d semilla]` otra vez pero distinto: a d swaps, o resorteado por debajo de una profundidad métrica · `phase` dónde está un intérprete en una timeline, a partir de los ataques oídos |
| [`@kairotic/patterns`](patterns/) | `pbind [semilla] [repeticiones] [loop]` un pattern como datos EDN, con generadores `#pat/…` y azar sembrado · `pattern [semilla] [repeticiones] [loop]` un pattern como código Clojure (secuencias perezosas, como en Overtone) · `player [bpm] [quant]` lo toca con su propio reloj, paso a paso o en una posición en beats |
| [`@kairotic/spectral`](spectral/) | `shift~ [factor …]` transporte de altura en tiempo real, un intervalo o un acorde entero (razones, semitonos, cents), conservando los formantes — stftPitchShift en WebAssembly |
| [`@kairotic/io`](io/) | `midiin [canal] [rango]` MIDI de entrada como eventos, y Hz e ids de voz para synth~ · `midiout [mpe] [canal] [puerto] [rango]` notas a un puerto MIDI, MPE para microtonos · `oscin [patrón]` · `oscout [destino]` OSC a través del puente de un relay · `motion` la inclinación y sacudidas de un móvil · `gamepad` botones y sticks · `serial [baudios]` las líneas de una placa (Web Serial) · `control tipo [cuál]` un control (cc 74, pad lx, tilt x, osc /dir…) de entre sus eventos |
| [`@kairotic/net`](net/) | `share [canal]` un valor para todos en la sala · `shared [canal]` lo que cualquiera de la sala comparte · `pulse [división]` el pulso de la sala: un tempo para todas las páginas · `transport [smooth]` dónde está ese pulso, para un `player` (o el pulso de un intérprete) |
| [`@kairotic/faust-units`](faust-units/) | sin clases: módulos para la página — la vista de patch de un `faust~`, los elementos de Faust como cajas, sincronizada con su código; la receta de un `faust~` a partir de un sonido |
| [`@kairotic/rules`](rules/) | sin clases: un único motor de restricciones para todos los estilos (#353) — el núcleo (contar, sortear, motor, juicio), un catálogo de reglas generales con parámetros, estilos con nombre, versión y herencia; hoy una voz sobre un bajo, como el `partimento.mjs` de `@kairotic/cac` |

Previstos: `cac`, `notation`.

## En una obra

Escribir una clase de un paquete (`adsr~ 20 300 0.5 800`) en una obra que no lo tiene trae el paquete
entero a la obra, como **una** caja `component` fijada a su versión. La obra queda completa y suena
igual aunque el paquete cambie después. También se puede traer a mano:

```clojure
(packages)                         ; los paquetes oficiales y sus clases
(add-package! "@kairotic/synth")
(import! "npm:@kairotic/synth@0.2.0/dist/index.mjs")
```

## Escribir para un paquete

Un archivo por componente en `<paquete>/src/`, una expresión ClojureScript que se evalúa a una
definición (a menudo `(let [utilidades …] {…})`). Usa el núcleo solo a través de la
[API de Kairotic](../core/kairotic/api.cljs), `api/…`, y lleva su propio código de AudioWorklet si lo
necesita (`api/worklet-node`). Lo que es demasiado grande para viajar en un código fuente, como un
WebAssembly, va en `<paquete>/assets/`: el build lo copia en `dist/`, y el componente lo carga con
`api/import-module` desde npm en la versión del propio paquete (el build comprueba que la versión que
nombra es la del paquete), o de la copia de la página (`kairotic/packages/<paquete>/`). Cada paquete declara para qué versión de la API se escribió
(`"kairotic": {"api": 1}` en su `package.json`).

```sh
node packages/build.mjs          # todos → <paquete>/dist/{<componente>.mjs, index.mjs}
node packages/build.mjs synth    # uno
```

`dist/index.mjs` es el paquete entero (lo que importa una obra); `dist/<componente>.mjs` es cada
componente por separado, para `(import! …)` de una sola clase.

## Publicar

Un release de GitHub con la etiqueta `<paquete>-vX.Y.Z` (`synth-v0.1.0`) publica ese paquete
([workflow](../.github/workflows/publish-packages.yml)), con publicación de confianza (sin tokens).
npm solo deja configurar un publicador de confianza en un paquete que ya existe, así que la primera
versión de cada paquete se publica a mano una vez.

Licencia: [MPL-2.0](../LICENSE).
