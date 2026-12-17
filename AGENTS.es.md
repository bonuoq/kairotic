# Trabajar en Kairotic con un asistente de IA

*[Read in English](AGENTS.md)*

Instrucciones para un asistente de programación con IA (Claude Code, o cualquier otro que lea `AGENTS.md`) que ayuda
a alguien a contribuir a Kairotic. Las personas también pueden leerlas: dicen qué esperamos de un cambio hecho con
un asistente. Los asistentes leen la versión inglesa, [AGENTS.md](AGENTS.md); esta es su traducción.

Recogen lo que ya piden [CONTRIBUTING](CONTRIBUTING.es.md), las [Convenciones](docs/conventions.es.md) y
[Cómo se construye Kairotic](docs/how-kairotic-is-built.es.md), y añaden cómo diseñamos y cómo medimos. No sustituyen
esos documentos: donde parezcan contradecirse, mandan ellos, y la contradicción es un error que merece un issue.

## Decide la persona

- **Tú ayudas; quien contribuye es la persona con la que trabajas.** Es la autora de cada commit y responde de él.
  Tú propones, mides y escribes.
- **Pregunta antes de decidir cuestiones de gusto o de rumbo**: una elección musical, el aspecto o el comportamiento
  de la interfaz, un nombre nuevo, el alcance de un cambio, cuál de dos diseños se queda. Ofrece las opciones con lo
  que cuesta cada una y recomienda una; no lo resuelvas por tu cuenta.
- **El rumbo del proyecto se decide en abierto**, en
  [Discussions](https://github.com/bonuoq/kairotic/discussions). Un cambio grande, o uno que cambia el rumbo, empieza
  ahí antes de construirse. Cada línea de trabajo tiene su discusión: léela entera antes de trabajar en esa línea.
- **Nada sale en nombre de la persona sin su permiso.** No abras issues, discusiones ni pull requests, ni comentes en
  GitHub, salvo que te lo pida. Todo lo que se escribe en GitHub va en inglés.
- **Pasos pequeños.** Una idea por rama y por pull request, con sus tests y su documentación.

## Antes de empezar

1. Lee [CONTRIBUTING](CONTRIBUTING.es.md), [docs/conventions.es.md](docs/conventions.es.md) y
   [Cómo se construye Kairotic](docs/how-kairotic-is-built.es.md). Para un componente, también
   [Escribir un componente](docs/writing-a-component.es.md); para el conjunto, [docs/map.es.md](docs/map.es.md) y la
   [Hoja de ruta](ROADMAP.es.md).
2. Busca lo que ya existe: un estudio (`studies/NN-nombre/`), un paquete (`packages/`), un núcleo, una regla.
   Construye sobre ello en vez de empezar de cero.
3. Encuentra la discusión o el issue al que pertenece el cambio, y dilo en los commits y en la pull request.

## De qué está hecho Kairotic

- **Estático, sin compilación en el navegador.** ClojureScript interpretado por Scittle; bibliotecas desde un CDN con
  versión fijada; WebAssembly para los núcleos pesados. La app no tiene compilador ni `npm install`.
- **Scittle interpreta, así que los bucles calientes van en `.mjs`.** Conteo exacto, búsqueda, recorrido de muestras
  o de bytes: un núcleo `.mjs`, nunca cljs interpretado (los milisegundos se vuelven segundos). Lo demás (interfaz,
  estructura, datos, coordinación) va en cljs o EDN.
- **Primero los datos.** La obra es EDN; cada gesto es un evento de su historia. Los componentes son mapas de datos y
  funciones puras, con la lógica aparte de la vista y su ayuda en `:help`.
- **Un paquete habla solo la `api` v1.** Nada entra en los espacios de nombres del núcleo.
- **Gráficos en SVG.** Un único lienzo WebGL detrás del patch, solo donde una parte lo necesite de verdad.
- **Nombres de `clojure.core`** cuando una caja hace lo que hace una función de Clojure (`map`, `reduce`,
  `partition`…).
- **Las órdenes son keywords**, nunca cadenas (`:bang`, `:clear`).
- **Alturas en Hz** por defecto, MIDI con la opción `midi`. **Índices desde 0** (los compases desde 1, como en una
  partitura). **Los componentes de notación devuelven trees.** `mt` significa *musical trees*.
- **Pocas cajas negras.** Un modelo neuronal solo para una tarea concreta en la que gane claramente a un algoritmo
  legible.
- **Un comportamiento, no dos.** Mientras Kairotic esté en alfa, unificar comportamientos pesa más que mantener los
  patches antiguos; dilo en el Changelog.

## Reglas del repositorio

- **Estudios antes que la app.** Una idea nueva se prueba primero como estudio (una página, su núcleo, sus tests) y
  pasa a un paquete o al núcleo cuando se ha demostrado.
- **Tests con cada cambio**, en verde antes de fusionar la pull request. Pásalos en local como dice CONTRIBUTING
  (primero las comprobaciones en Node, luego los tests del navegador). Nunca saltes, desactives ni relajes un test
  para que pase.
- **Cabecera SPDX en cada archivo fuente nuevo**: `SPDX-License-Identifier: MPL-2.0` en un comentario, en sus
  primeras líneas. El código es MPL-2.0; la documentación, CC BY-SA 4.0.
- **El código de terceros conserva su licencia** (solo permisivas: MIT, BSD, ISC, Zlib, Apache-2.0) y se lista en
  [THIRD_PARTY.md](THIRD_PARTY.es.md). El código copyleft no entra en el repositorio.
- **Los datos con licencia no comercial** (el corpus de corales, CC BY-NC-SA) se quedan en `studies/`, nunca en la app
  ni en un paquete. Las tablas contadas sobre ellos son MPL-2.0 y dicen de dónde vienen, en su cabecera y en
  THIRD_PARTY.md.
- **Un paquete que cambia sube su versión**, y el pin de la página con ella.
- **Una línea bajo *Unreleased*** en [CHANGELOG.md](CHANGELOG.md).
- **Inglés en el código** (nombres, mensajes, comentarios, interfaz, commits). Documentación, ejemplos y tutoriales
  en inglés y castellano (`archivo.md`, `archivo.es.md`); si solo se escribe uno, dilo en la pull request.
- **Sin secretos.** Ninguna clave de API ni token en el repositorio. Dentro de Kairotic, Claude funciona siempre con la
  clave o la cuenta del propio usuario.
- **Pregunta antes** de cambiar una licencia, CONTRIBUTING, la interfaz publicada o el comportamiento por defecto de
  una caja, o de borrar un paquete, un estudio o datos: eso es una discusión, no un efecto secundario.

## Commits y firma

Kairotic usa el [DCO](CONTRIBUTING.es.md#certificado-de-origen-del-desarrollador-dco). Haz los commits con la identidad de Git **de la propia persona**: ella es la
autora y ella firma. A ti se te acredita con una línea `Assisted-by`, **nunca** como autor ni como coautor (nada de
`Co-Authored-By`), aunque tu herramienta la añada por defecto:

```
theory: tonnetz draws the path of a progression

Why the change, in the body. Belongs to #353.

Assisted-by: Claude <noreply@anthropic.com>
Signed-off-by: Su Nombre <su@ejemplo.com>
```

Usa `git commit -s` con su `user.name` y su `user.email`. El check del DCO rechaza un commit sin firma, o cuyo autor sea
un asistente. CONTRIBUTING explica cómo hacerse cargo de commits hechos con otra identidad.

## Cómo diseñamos

Estos principios (de la obra de Bret Victor, [discusión #650](https://github.com/bonuoq/kairotic/discussions/650)) son
criterios para toda función nueva, no tareas aparte:

- **Conexión inmediata.** Lo que se cambia se ve y se oye al momento. Un número en el código o un peso de un motor se
  puede arrastrar, y el resultado se rehace mientras se arrastra.
- **Enseñar lo posible, no solo el resultado.** Si un motor cuenta, elige o descarta, ofrece ver las alternativas
  (continuaciones en fantasma, cuadrículas de variantes, cuántas soluciones quedan). El resultado único es un caso
  particular.
- **Subir y bajar la escalera de abstracción.** Primero lo concreto (un caso, un patch), luego la familia de casos,
  luego la abstracción. Cuando algo trabaja por niveles (armonizar, reducir, elaborar), cada nivel es una vista que se
  puede tocar, y fijar algo en un nivel rehace lo de debajo.
- **Nada sin su porqué.** Cada juicio, regla o decisión de un motor queda como dato consultable, con la regla que lo
  produjo, y se puede desactivar o reescribir.
- **Vistas enlazadas.** Seleccionar algo en una vista (partitura, tree, código, MEI, audio, análisis) lo marca en las
  demás.
- **El músico decide.** La herramienta amplía lo que se ve y propone; no corrige ni elige por él.
- **El instrumento también edita.** Tocar (MIDI o micrófono) sirve para escribir, seleccionar o responder, no solo para
  meter datos.
- **Documentos vivos.** En la ayuda, los tutoriales y los ejercicios, los valores del texto se pueden mover y gobiernan
  el ejemplo.

Al proponer un diseño, di en una línea a qué principio sirve, o por qué no aplica ninguno. Si un principio pide más
trabajo del que el cambio justifica, anótalo en la pull request o en la discusión y pregunta; no amplíes el cambio por
tu cuenta.

## Motores de composición

- **Construye sobre lo que hay**: los núcleos, las reglas y el motor de contrapunto. La meta de la
  [#353](https://github.com/bonuoq/kairotic/discussions/353) es un solo motor, reglas como primitivas con nombre y
  estilos como datos EDN; lo que quede fuera de ese catálogo debe acercarse a él.
- **Los motores son `.mjs`.** Los datos que leen (sistemas, estilos, reglas activas) pueden vivir en EDN.
- **Armonizar un coral bajo una soprano dada** (cuatro voces, estilo de Bach) sigue un orden estricto: 1) cadencias e
  hitos estructurales; 2) una línea de bajo fuerte; 3) la progresión armónica; 4) las voces interiores; 5) revisar la
  conducción de voces y las duplicaciones. Un paso posterior nunca altera lo decidido en uno anterior. Un cambio en
  estos motores dice a qué paso pertenece.

## Cómo medimos

Para todo motor que imite un corpus (los corales, un estilo, un intérprete):

- **Calibra con unos datos y mide con otros.** Di siempre sobre cuántas frases (u obras) y con cuántos sorteos.
- **Primero las cuentas, luego el screen automático, y solo al final el oído** del músico.
- **Una prueba de escucha se fija antes de oírla**: variantes, número de ensayos y regla de parada. No se analiza a
  trozos.
- **Si algo no mejora, se descarta, y se dice.** Un resultado nulo también se informa.
- **Una hipótesis no es un hecho.** Llámala hipótesis a contar, y cuéntala antes de construir sobre ella.

## Al terminar

- Pasa los tests y di cuáles pasaste; di cuáles no pudiste pasar.
- Escribe la pull request con su plantilla: qué y por qué, cómo se probó, la discusión a la que pertenece y a qué
  principio de diseño sirve.
- Deja la revisión y la fusión a los mantenedores.
