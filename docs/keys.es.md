# Teclas y gestos

Cómo editar, seleccionar, tocar y dibujar en el patch. (Era la línea bajo la cabecera del patch; el **?** junto a
**Annotate** abre esta página.)

## Mensajes y tiempo

- **Los mensajes viajan sin ▶.** Un bang, un número o un mensaje pulsados recorren los cables al instante.
- **▶** pone en marcha el sonido y el tiempo (el motor, los metros, los players, `loadbang`); **■** los para.

## Cajas

- **⌘/Ctrl+clic en una caja** para editarla bajo el patch: sus argumentos y su texto (**Enter** aplica).
- **⇧+clic**, o un marco dibujado en el papel, selecciona varias: se arrastran juntas, **Supr** las borra,
  **⌘/Ctrl+A** las selecciona todas.
- **Las cajas que se tocan** (bang, msg, number, knobs…) se seleccionan por su asa izquierda; su cuerpo solo toca.
- **Las cajas de código** (faust~, script…): doble clic en su fila de código abre la ventana de código (se puede
  mover; **Ctrl/⌘+Enter** aplica). Sus deslizadores se arrastran.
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

Una regla para las teclas modificadoras: **⌥/Alt enseña alternativas** (números que arrastrar, otras divisiones de
un pulso, otros nombres de una nota), **⌘/Ctrl es una orden tuya** (abrir el inspector, una sonda en una conexión,
una nota que empieza compás, mover una caja presentada), y **⇧ amplía** lo que hace cualquiera de las dos.

- **⌥/Alt+arrastrar desde un outlet** enseña lo que puede seguirle, como fantasmas con su porqué: suelta en uno para
  escribirlo, **Esc** los olvida. **⌘/Ctrl+arrastrar desde un outlet** abre el campo para escribir tú la caja.
- **⌘/Ctrl+clic en una conexión** le pone una sonda (otra vez la quita).
- **⌘/Ctrl+clic en una nota** de una partitura: esa nota empieza compás. **⌥+clic** divide su pulso de otra manera,
  **⇧⌥+clic** le da otro nombre.
- En presentación, **⌘/Ctrl+arrastrar** mueve una caja presentada.

## El menú ☰

Sessions (tus obras y las salas compartidas), Share/Export (un enlace, un iframe), la obra como archivo (`.kairotic`),
Feedback, esta página y la documentación.
