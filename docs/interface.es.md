# Cómo se ve la interfaz

*[Read in English](interface.md)*

Un aspecto, un significado. Cada canal visual responde a una sola pregunta, para que el aspecto de algo diga qué es sin
leerlo, y todo lo nuevo encaje en el mismo patrón. Un estado visual nuevo toma su canal de aquí; si no cabe en ninguno,
se pregunta antes de inventar otro (es una discusión, como la [#650](https://github.com/bonuoq/kairotic/discussions/650)).

## Los cinco canales

| Canal | La pregunta que responde | Sus valores |
|---|---|---|
| **Trazo** (de cajas y cables) | ¿Está escrito en la historia? | **Continuo**: escrito. **Discontinuo**: aún no escrito: un fantasma, una vista previa, una propuesta, el cable que estás tirando. Al soltar, o con `:keep`, pasa a continuo. Ningún otro uso. |
| **Color** | ¿De dónde viene, o qué le pasa? | **Tinta**: lo escrito. **Azul** (`--accent`): tu foco: selección, cursor, el destino al soltar, lo que señalas, los enlaces. **Violeta** (`--ghost`): lo que propone la herramienta, y todo lo que muestra ⌥ (alternativas). **Óxido** (`--kairos`): el tiempo: lo que suena ahora, Perform, el punto al que se fija una línea, un bucle de realimentación. **Amarillo** (`--sel`): lo que seleccionaste, marcado en otra vista (vistas enlazadas). **Rojo** (`--error`): error. **Verde** (`--ok`): compilado o listo. |
| **Opacidad** | ¿Cuánto cuenta ahora? | **Entera**: activo. **Media luz**: está pero no suena o no se usa: silenciado, fuera de un solo, la cola de un fantasma, lo que Perform deja de fondo, los botones del zoom mientras no se usan. El trazo sigue entero, para que se encuentre y se pueda tocar. |
| **Marcas de uso** | ¿Qué puedo hacer con esto? | **Subrayado continuo**: se entra o se va (`@nombre`, una ayuda, un documento). **Subrayado punteado**: se le pregunta: al pasar por encima dice su porqué o su ayuda. **Un tinte detrás**: se arrastra. Solo aparece con ⌥ pulsada, en violeta, con el cursor ↔, nunca como subrayado. **Un botón con relieve** (relleno, redondeado): se pulsa (bang, ✓ ✕, S y M). |
| **Grosor del cable** | ¿Qué viaja por aquí? | **Fino** (1,5 px): mensajes. **Grueso** (3 px): señal de audio. **Doble**: música (trees, un búfer leído por `reader~`). El dominio no colorea las cajas: una caja con @ lo dice por su clase (`patch @`, `lab~ @`, `grove @`). |

**Nunca solo el color.** Cada estado lleva un segundo signo que se ve sin color y en los dos temas: el trazo, la media
luz, un ⚠, una letra en un botón, el texto de una insignia.

## Casos

- **Una caja `clase @nombre`** está escrita: trazo continuo; su `@nombre` es un enlace (subrayado continuo) y su
  insignia va aparte, tras una raya fina. **Fijada** a un punto de su línea: la insignia se rellena en óxido y el
  trazo queda como el de cualquier caja.
- **✎ sobre una nota** de un `tree`, en tinta suave: la has cambiado a mano después de que el tree llegara hecho. **✎?**, en tinta: la capa
  de la que vino dice ahora otra cosa ahí. Tu nota se queda y suena; el ? pregunta, no corrige.
- **Un fantasma** (un futurible, una vista previa, un tree que un cable reescribiría): violeta y discontinuo, también
  su cable; su porqué debajo.
- **Una caja presentada**, vista fuera de la presentación: una marca pequeña en su esquina superior derecha (es un
  atributo, no un estado).
- **La caja sobre la que se soltaría un cable**: azul, continua, tintada. El cable que tiras sigue discontinuo.
- **Una sonda en un cable**: el cable azul y más grueso, con su valor al lado.
- **Con ⌥ pulsada**: los números de las cajas, del código Live, de `{ }` y del inspector llevan un tinte violeta detrás.
- **El símbolo de una orden**, en un `msg` y en un `buttons`: hueco, uno para cada una (○ `:bang`, ▷ `:start`,
  □ `:stop`, |◁ `:reset`); el ▶ y el ■ llenos son los del motor, que arrancan y paran todo. Solo `:rec` va lleno, en
  kairos. Un botón de `buttons` destella en kairos cuando sale su mensaje.
- **Un asa gris a la izquierda de una caja**: su cuerpo hace algo al pulsarlo, así que se mueve por el asa. Una caja
  sin ella se arrastra desde cualquier punto.
- **S y M en un `lab~ @`**: M se rellena en tinta y deja el contenido de la caja a media luz (se guarda con la obra);
  S se rellena en azul, tu foco de escucha (no se guarda), y deja a media luz los demás `lab~ @`.
- **M en un cable que llega a un `dac~`**: la misma M, junto a la entrada del `dac~` cuando el puntero pasa sobre un
  cable de señal que llega a él; puesta, se rellena en tinta y el cable se dibuja a media luz (se guarda con la obra).
  Una sola regla para los dos: **M calla lo que llega al `dac~`, sea un canal o un cable.**
- **Una nota seleccionada en un roll**: azul, como en el patch. La misma nota marcada en una partitura o en el código:
  amarillo.
- **Las anotaciones**: un lápiz gris (`--ink-soft`) salvo que una marca elija su color.
- **Una nota sobre la que un juicio escribió** (su `:why` en la capa de análisis: un choque de prosodia, una regla que `cac judge` da por rota), en una partitura: roja, más intensa cuanto más cuesta frente a las demás (`:cost`; un porqué sin coste, a plena intensidad), con su porqué al pasar por encima.

Dentro de una vista (una partitura, un continuum, la historia), el dibujo propio de la vista (barras de compás, un
cursor, las ramas de la historia) es notación y conserva sus convenciones; los canales de arriba son para cajas, cables
y las marcas que van sobre ellos.

## Dónde viven los colores

Los colores son variables con nombre en un solo bloque al principio de `app/index.html`, en claro y oscuro. Un estudio
usa los mismos nombres (`--accent`, `--ghost`, `--kairos`, `--sel`…), y `tests/ui.mjs` falla cuando una caja o un
cable va discontinuo fuera de las clases de fantasma, vista previa y dibujo.
