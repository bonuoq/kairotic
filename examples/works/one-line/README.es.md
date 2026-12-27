# Una línea, dos maneras

*[Read in English](README.md)*

Una línea de dieciséis notas largas, rellenada con notas cortas de dos maneras: como una frase de laúd del tiempo de
Dowland, primero sola y luego rota en su repetición, y como un gamelán de Java Central, donde la línea y las partes que la
rellenan suenan a la vez. Las dos músicas comparten una forma de hacer mucho con poco; no hemos encontrado ninguna fuente
que diga que una viene de la otra.

[Ábrela en Kairotic](https://bonuoq.github.io/kairotic/?work=one-line), pulsa ▶ y `:start`. Para volver a hacerla: `node site/build.mjs` y después
`node examples/works/make.mjs salida one-line`.

## Qué escuchar

- **La línea** (`line`). Cada grupo de cuatro baja cuatro grados, como las primeras notas de *Flow, my tears*. Arrastra una
  nota: las dos músicas y las dos partituras la siguen.
- **Laúd.** Las notas cortas **salen** de cada larga y van hacia la siguiente. La línea sola se oye antes, así que el oído
  puede buscarla dentro de la rota.
- **Gamelán.** Las notas cortas **llegan**: toman las largas por parejas, tocan las dos antes de que suene la segunda, y el
  peking termina con ella. En la partitura están escritas antes de ese pulso. El ciclo termina, y empieza, con el gong.
- **`:per 2`, `4`, `8`** es cuántas notas cortas caben en una larga. Las cortas mantienen su velocidad y la línea se frena,
  como cuando un gamelán cambia de *irama* (*lancar*, *tanggung* y *dados*). No es una práctica del laúd: aquí sirve para
  comparar.
- **`tuning`** lleva el bronce de cinco pasos iguales a la escala del laúd. Con las mismas notas, lo que queda es la
  manera de rellenar.

## Qué simplifica

Es un ejercicio, no una transcripción de ninguna de las dos músicas. La línea se hizo para este ejemplo y no es una pieza
tradicional.

**Laúd.** Las figuras son unas pocas, escritas para este ejemplo y siempre en el mismo orden: un intérprete las elegía, y
las de Dowland no están copiadas. La frase se queda en las notas blancas, sin las notas alteradas de sus cadencias. La voz
inferior va en décimas, y a la octava donde acaba un grupo. Una pavana real tiene tres frases y más voces.

**Gamelán.** La afinación son cinco pasos exactamente iguales: las reales solo se acercan, y no hay dos gamelanes iguales.
No hay voz, *rebab*, *gendèr*, *gambang* ni tambor, y es el tambor quien guía los cambios de *irama*, poco a poco; aquí son
bruscos. Los dos bonang solo desgranan las notas por parejas, y el peking dobla siempre igual. Con `:per 2`, los bonang son
una deducción nuestra a partir de los patrones más densos. El ciclo tiene dieciséis notas, como un *ketawang*. Los sonidos
son sintéticos y toscos. El pentagrama escribe las notas más cercanas.

## Archivos

`line.cljs`, `divisions.cljs` y `gamelan.cljs` son tres componentes: primero los datos y luego funciones que van de la
línea a los patterns y al tree de la partitura. `sounds.edn` tiene los sonidos, en Faust.
[`../one-line.edn`](../one-line.edn) monta el patch en el REPL, cada paso con su porqué.

## Fuentes

- Sumarsam, *Introduction, Theory, and Analysis: Javanese Gamelan* (2023), para el peking, los bonang y el ciclo:
  [sumarsam.faculty.wesleyan.edu](https://sumarsam.faculty.wesleyan.edu/files/2023/01/INTRO_THEORY_ANALYSIS-.pdf).
- R. Vetter, «Formal Aspects of Performance Practice in Central Javanese Gamelan Music», *Balungan* 13, para el *irama*:
  [gamelan.org](https://gamelan.org/wp-content/uploads/2025/08/v13_formalaspects_vetter.pdf).
- The Open University, sobre la *Pavana Lachrimae* de Sweelinck, cuyas repeticiones se rompen con fórmulas aprendidas:
  [fass.open.ac.uk](https://fass.open.ac.uk/sites/fass.open.ac.uk/files/files/music/A%20Level%20Music%20Sweelinck%20Pavana.pdf).
- Ornithoparchus, *Micrologus*, traducido por Dowland (1609), libro IV, para las voces a distancia de décima.

Licencia: código MPL-2.0; este texto CC BY-SA 4.0.
