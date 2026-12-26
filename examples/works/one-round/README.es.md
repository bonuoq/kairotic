# Una rueda, dos maneras

*[Read in English](README.md)*

Una rueda de doce acordes, tocada como la toca la música de mbira shona y como la toca un cuarteto de jazz, con el mismo
reloj. Un mando va de una a otra sin perder el sitio en la rueda. Las dos músicas comparten una manera de organizar el
tiempo; no hemos encontrado ninguna fuente que diga que una viene de la otra.

Después de `node site/build.mjs`, `node examples/works/make.mjs salida one-round` hace la obra y la guarda como
`.kairotic`: ábrela desde ☰ → Sessions → *Open a file…*, pulsa ▶ y `:start`.

## Qué escuchar

- **La rueda** (`round`). Sus acordes son la secuencia estándar que describe Andrew Tracey: cada uno está una 3.ª o una
  4.ª por encima del anterior y dura cuatro de los 48 pulsos. Haz clic en un acorde y la rueda empieza ahí. ¿Se nota
  igual en la mbira que en el jazz?
- **Mbira.** Dos partes a un pulso de distancia, cada una en los silencios de la otra. Cada una recorre tres notas en
  seis pulsos mientras el acorde cambia cada cuatro: el tiempo se puede oír en más de un sitio.
- **Jazz.** Doce pulsos son un compás de 4/4 con los tiempos divididos en tres, así que los mismos acordes caen tres por
  compás de cuatro.
- **`tuning`** lleva la mbira de siete pasos iguales a la escala del piano; **`swing`** y **`behind`** son cuánto dura la
  nota larga y cuánto se retrasa el solista.

## Lo que simplifica

Es un ejercicio, no una transcripción de ninguna de las dos músicas.

**Mbira.** La afinación son siete pasos exactamente iguales: las reales solo tienden a eso, y cambian de un instrumento
a otro. Las figuras se escribieron para este ejemplo y no son de una pieza tradicional. Nada varía de una vuelta a otra,
aunque al tocar sí ocurre; no hay voz ni ceremonia. El zumbido y el hosho (la maraca) son sonidos sintéticos muy básicos. El
pentagrama muestra las notas más cercanas, porque no tiene signo para estos pasos.

**Jazz.** El solo y las respuestas del piano están escritos y se repiten: nadie improvisa ni escucha a nadie, que es lo
esencial de esta música. El swing y el retraso no cambian por sí solos, y un plato hace de batería. La partitura escribe
corcheas iguales bajo la palabra *swing*; el retraso y el plato no están en ella.

## Archivos

`round.cljs`, `mbira.cljs` y `jazz.cljs` son tres componentes: primero datos y luego funciones que van de la rueda a los
patterns y a un tree para la partitura. `sounds.edn` tiene los sonidos, en Faust.
[`../one-round.mjs`](../one-round.mjs) monta el patch en el REPL, cada paso con su porqué.

## Fuentes

- Andrew Tracey, «The System of the Mbira», *African Music*, 128–149 (de una ponencia de 1988):
  [journal.ru.ac.za](https://journal.ru.ac.za/index.php/africanmusic/article/download/1229/656/658).
- Martin Scherzinger, «Temporal Geometries of an African Music», *Music Theory Online* 16.4 (2010):
  [mtosmt.org](https://mtosmt.org/issues/mto.10.16.4/mto.10.16.4.scherzinger.html).

Licencia: código MPL-2.0; este texto, CC BY-SA 4.0.
