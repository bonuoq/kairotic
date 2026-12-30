# Teclas y gestos

Cómo editar, seleccionar, tocar y dibujar en el patch. (Era la línea bajo la cabecera del patch; el **?** junto a
**Annotate** abre esta página.)

## Mensajes y tiempo

- **Los mensajes viajan sin ▶.** Un bang, un número o un mensaje pulsados recorren los cables al instante.
- **▶** pone en marcha el sonido y el tiempo (el motor, los metros, los players, `loadbang`); **■** los para.

## Moverse por el patch

- El patch se recorre con **scroll** en las dos direcciones y se acerca o se aleja con **⌘/Ctrl+rueda** o un pellizco, alrededor del
  puntero. Se para en el 100 %. Si sigues desde ahí sobre un tree, se abre el tiempo del tree; al alejarte, primero vuelve
  entero el tree y luego se aleja el patch.
- **⇧⌘0 / Ctrl+Mayús+0** enseña el patch entero; otra vez, vuelve a donde estabas. **⌘/Ctrl+0** es el 100 % alrededor del puntero
  (al 100 %, enseña entero el último tree ampliado). Los botones de la esquina del patch hacen lo mismo.
- Las cajas se editan a cualquier distancia. Acercarse nunca entra en una caja con @: se entra con un clic en su nombre. El
  zoom es solo tuyo, no de la obra, y cada línea recuerda el suyo.

## Cajas

- **⌘/Ctrl+clic en una caja** para editarla bajo el patch: sus argumentos y su texto (**Enter** aplica).
- **⇧+clic**, o un marco dibujado en el papel, selecciona varias: se arrastran juntas, **Supr** las borra,
  **⌘/Ctrl+A** las selecciona todas.
- **⌘/Ctrl+G** mete las cajas seleccionadas en una línea propia, usada donde estaban por una sola caja: una `grove @`
  para música (trees y lo que los transforma o muestra), un `lab~ @` para sonido, un `patch @` para lo demás o una
  mezcla. Los cables que cruzaban pasan a ser sus inlets y outlets; adc~ y dac~ se quedan en main. Su pestaña le
  cambia el nombre. `(encapsulate "melodia")` lo hace con un nombre.
- **Las cajas que se tocan** (bang, msg, number, knobs…) se seleccionan por su asa izquierda; su cuerpo solo toca.
- **Las cajas de código** (faust~, script, pattern…): **{ }** en su cabecera, o **⌘/Ctrl+↓** con la caja
  seleccionada, abre la ventana de código (se puede mover; **Ctrl/⌘+Enter** aplica; **Esc** o **⌘/Ctrl+↑** la cierra);
  también la { } de un tree. En el patch solo muestran el comentario con que empieza su código (`;; …`, `// …`); fn
  muestra su expresión. Un doble clic cambia su clase, como en toda caja. Sus deslizadores se arrastran.
- **Un faust~ seleccionado se toca con el teclado**: **a w s e d f t g y h u j k** son las notas desde do4 (las teclas
  blancas y negras de un piano), **z x** bajan o suben una octava; solo suenan, no se escribe nada. Desde un teclado
  MIDI, conéctale una caja `midiin`. Un **lab~ @nombre** seleccionado se toca igual, como un instrumento: las notas
  entran por su inlet de mensajes y van a donde ese inlet esté conectado dentro (un `midiin` conectado a ese inlet
  también lo toca).
- **Las cajas `tree`**: clic en una nota de la partitura para seleccionarla (↑ ↓ la mueven, una letra le da esa
  altura, Supr la vuelve silencio, Enter otra vez nota). Las fichas de su cabecera: **⇄** otra vista, **{ }** su código,
  **analysis** muestra u oculta lo que un análisis escribió en él (las cifras bajo el bajo), solo en esa caja —
  `(show-layers :b3 :analysis)`; **lyrics**, en un árbol que canta un texto, muestra u oculta sus sílabas bajo las notas
  (se ven hasta que la caja las oculta: `(show-layers :b3)` las oculta, `(show-layers :b3 :lyrics)` las muestra). Su partitura se escribe a través de una lente, elegida solo para esa
  caja: la partitura abierta por defecto (cada voz en su pentagrama, de la más aguda a la más grave, con la clave por su
  registro), `(lens :b3 :closed)` la partitura cerrada (SA en un pentagrama de sol, TB en uno de fa), `(lens :b3 :grand)` el gran
  pentagrama de un teclado (una voz cruza al otro pentagrama donde lo necesita), `(lens :b3 :ottava)` hasta cuatro
  pentagramas para un registro muy amplio (8va, sol, fa, 8vb); el árbol no cambia, y su MEI se escribe
  a través de la misma lente. A mano: `(lens-at! :b3 "n12" "lower")` pone una nota en un pentagrama; `(fix-lens! :b3)`
  fija lo que hace la lente ahora como una edición (las notas añadidas después van con las fijas de su tiempo, o en vivo;
  una nota editada fuera de su pentagrama queda por revisar: `(lens-status :b3)` dice cuántas). Un MEI hecho fuera en dos
  pentagramas se abre con su disposición como lente fija.

## Lienzo

- **Arrastrar** dibuja un trazo; **⇧** recto, **⌘/Ctrl** a mano alzada; un **clic** fija una posición.
- **⌘/Ctrl+arrastrar un trazo** lo saca de los compases (en un árbol con compases, a su voz libre).

## Teclas modificadoras

Una regla para las teclas modificadoras: **⌥/Alt enseña alternativas** (números que arrastrar, futuribles desde un
outlet), **⌘/Ctrl es una orden tuya** (abrir el inspector, una sonda en una conexión, un trazo a mano alzada, mover
una caja presentada), y **⇧ amplía** lo que hace cualquiera de las dos.

- **⌥/Alt+arrastrar desde un outlet** enseña lo que puede seguirle, como fantasmas con su porqué: suelta en uno para
  escribirlo, **Esc** los olvida. **⌘/Ctrl+arrastrar desde un outlet** abre el campo para escribir tú la caja.
- **⌥/Alt+clic en un deslizador de un faust~** (un clic, no un arrastre: ⌥+arrastrar lo sigue moviendo) enseña su
  sonido en siete valores de su rango; **⇧⌥+clic** en un segundo deslizador hace una cuadrícula de 4 × 4 con los dos.
  Un clic o las flechas oyen una celda (los deslizadores se mueven allí, solo suena), **Enter** la escribe en el código
  como sus valores iniciales, **Esc** cierra. `(variants :b3 "cutoff" "res")` desde el REPL. Dentro de un lab~, las
  variantes de un faust~ cableado a otros se oyen como suena el programa del lab, y **⇧⌥+clic** en un deslizador de
  otra caja suya cruza los dos (Enter escribe cada valor en su caja); `(variants :b3 "cutoff" :b4 "time")`.
- **⌘/Ctrl+clic en una conexión** le pone una sonda (otra vez la quita).
- En presentación, **⌘/Ctrl+arrastrar** mueve una caja presentada.

## El menú ☰

Sessions (tus obras y las salas compartidas), Share/Export (un enlace, un iframe), la obra como archivo (`.kairotic`),
Feedback, esta página y la documentación.
