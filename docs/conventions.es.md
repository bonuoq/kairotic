# Convenciones

*[Read in English](conventions.md)*

Las reglas que sigue cada parte de Kairotic, para que una caja, un paquete o un estudio escrito por cualquiera se lea
como el resto. Donde un test comprueba una, se nombra. Cuando una regla y el código no coinciden, el error es del
código.

## Valores

- **Alturas en Hz.** Las cajas de teoría, notación y síntesis reciben y envían Hz; números MIDI con la opción `midi`
  (`necklace 8 midi`). `mtof` y `ftom` pasan de uno a otro.
- **Contar desde 0.** Salidas, voces, pasos e índices empiezan en 0 (`dispatch` envía a la salida 0, 1…; `nil` la
  cierra). Los compases son la excepción: cuentan desde 1, como en una partitura (`[:measures 3 5]`).
- **Tiempo.** Segundos en señales y buffers; pulsos en árboles y patterns; milisegundos solo en envolventes y
  retardos que lo dicen (`adsr~ 10 300 0 400`).
- **Un parámetro por su nombre** viaja como `[:nombre valor]`: lo que envía un `knob` con nombre, lo que recibe un
  `faust~` para su `hslider("nombre", …)`.
- **Distancia, después velocidad.** Una cabeza sobre un lapso de tiempo (un `reader`, un `reader~`, un comes) se da
  primero por su distancia tras la cabeza que escribe y después por su `speed`: 0.5 el doble de lento, −1 hacia
  atrás. Transportar no es asunto de una cabeza: va en otra parte del patch.

## Nombres y mensajes

- **Primero Clojure.** Una caja que hace lo que hace una función de `clojure.core` se llama como ella y se lee como
  la llamada (`map inc`, `filter odd?`, `comp`, `juxt`); el mensaje es `%`, o va al final como con `->>`. Los nombres
  de Max, solo donde Clojure no tiene.
- **Las órdenes son keywords**, nunca cadenas: `[:start]`, `msg :clear`. Una palabra suelta en una caja `msg` es un
  nombre. *Lo comprueba `tests/keywords.mjs`.*
- **`:start` pone en marcha lo que la caja hace en el tiempo, `:stop` lo para, `:bang` lo hace una vez.** No hay
  `:play`: tocar es lo que hace el motor (▶, `(play)`). Si una caja puede hacer dos cosas en el tiempo, cuál lo dice
  su texto (`paths` escucha, `paths auto` toca), no la orden.
- **Caliente y fría, según lo que entra por la izquierda.** La entrada de la izquierda siempre envía. Las demás
  sustituyen un argumento, y luego:
  - tras **material** por la izquierda (un tree, una colección: lista, vector, mapa), lo rehacen al momento:
    `mt transpose`, `mt par`, `concat`, `conj`, `merge`…;
  - tras un **mensaje suelto** (un número, una nota), esperan al siguiente: `+ 12` tras un número espera, tras una
    lista de notas suma enseguida el número nuevo.

  Una entrada de reloj (`necklace`, `phase`) envía. Una referencia que solo se guarda espera (`swap`). `^:hot` delante
  de la clase hace calientes todas, en cualquier caja.
- **Las señales llevan ~** (`osc~`, `gain~`). En el código en vivo la `~` se escribe `-` (`[:osc- 220]`), porque
  Clojure lee `~` como unquote.
- **`mt` significa musical trees** (árboles musicales).

## Datos

- **La obra es EDN**: el patch, la historia, un árbol, un pattern, un estilo. Lo que guarda una caja son datos de la
  obra, no un estado escondido en la página.
- **La notación devuelve árboles.** Una caja que escribe música envía un árbol, para una caja `tree`; los patches de
  ayuda lo conectan así. `canvas hz` es para lo que aún no tiene forma musical (frecuencia × tiempo).
- **Un evento por cambio.** Todo lo que cambia la obra la cambia como un punto de la historia: un gesto, una cadena
  evaluada otra vez, las ediciones de una caja.

## Código

- **Idioma.** Código, clases, commits, issues e interfaz en inglés; documentación, ejemplos y tutoriales en inglés
  y castellano.
- **ClojureScript y EDN por defecto.** Scittle interpreta la página, así que los bucles calientes (conteo exacto,
  búsqueda, audio muestra a muestra) viven en núcleos `.mjs`; lo demás —estructura, interfaz, datos, coordinación—
  en cljs o EDN.
- **Un paquete solo habla `api` v1.** Nada entra en los namespaces del núcleo.
- **Un componente separa lógica y vista**, y lleva su ayuda en su propio `:help`.
- **Los gráficos son SVG.** Un único lienzo WebGL detrás de todo el patch, solo donde una parte visual lo necesite
  de verdad.
- **Pocas cajas negras.** Un modelo neuronal solo para una tarea concreta donde gane claramente a un algoritmo
  legible.
- **Mientras sea alfa**, un comportamiento coherente entre cajas pesa más que mantener funcionando patches antiguos.

## Licencias y archivos

- Código bajo MPL-2.0, documentación bajo CC BY-SA 4.0; las obras son de sus autores.
- El código de otros conserva su licencia y se lista en `THIRD_PARTY.md`.
- Los datos con licencia no comercial (el corpus de corales) se quedan en `studies/`, nunca en la app ni en un
  paquete.
