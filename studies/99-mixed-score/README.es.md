<!-- SPDX-License-Identifier: CC-BY-SA-4.0 -->
# Estudio 99 · Partitura mixta

*[Read in English](README.md)*

**Música mixta en un lenguaje contemporáneo, escrita en un solo tree.** Treinta y dos segundos para violonchelo y
electrónica, inventados para este estudio, en tres pentagramas sobre un mismo tiempo:

1. **Las notas**, en el continuum: dinámicas, reguladores, ligaduras, cents, un glissando y técnicas extendidas.
2. **La acción**: el arco entre el diapasón y el puente, un trazo cuya altura es su lugar y cuyo grosor es su peso.
3. **La electrónica**: objetos sonoros en Hz, sobre el espectrograma del sonido que producen.

Pregunta qué les falta al tree y al continuum para escribir esta música (discusión
[#217](https://github.com/bonuoq/kairotic/discussions/217)). No se ha cambiado nada del núcleo para hacerlo.

Sirve a tres principios de la [#650](https://github.com/bonuoq/kairotic/discussions/650): conexión inmediata (una curva se
oye mientras se arrastra), vistas enlazadas (la partitura, sus datos y su sonido) y el músico decide (los signos los
escribes tú).

## Los datos

Todo está en el tree; no hay un segundo documento. [`fragment.edn`](kairotic/fragment.edn):

```clojure
[:note {:id "n4" :pitch "bb3" :cents -31 :dur 3 :dyn "p" :text "into the sound" :tech :harmonic :slur "n5"}]

[:param {:name :bow-position :value 0.4 :to 0.75 :dur 4}]     ; 0 el diapasón, 1 el puente

[:rest {:dur 2 :id "scratch"
        :object {:kind :complex :dur 7 :like "a bow, crushed" :density 1
                 :hz  [[0 110] [0.35 260] [1 1900]]           ; dónde está
                 :lo  [[0 60] [0.5 90] [1 1100]]              ; los bordes de su espectro
                 :hi  [[0 400] [0.4 1500] [1 3600]]
                 :amp [[0 0] [0.2 0.9] [0.6 0.7] [1 0]]
                 :grain {:rate [[0 34] [1 6]] :gap 0.7}}}]
```

- **Un signo es una entrada EDN** ([`signs.edn`](kairotic/signs.edn)): su nombre, lo que hace el intérprete, sus trazos como
  líneas SVG medidas en espacios de pentagrama, y lo que hace con él el violonchelo de prueba. Escribe uno en la página y
  aparece en la paleta, en la partitura y en el sonido. Los trazos son nuestros; no se usa ninguna fuente musical.
- **Un objeto sonoro** empieza en un silencio y dura lo que dice su `:dur`, por encima de las barras y de otros objetos. Sus
  curvas son puntos, como el `:gliss` de una nota.
- **El MEI lo conserva todo.** Las notas, las dinámicas, los reguladores y los textos son MEI que lee cualquier programa. Las
  ligaduras, las técnicas, el arco y los objetos sonoros van al lado como datos de Kairotic, con los signos que usa la
  pieza. La página comprueba, tras cada cambio, que el MEI se vuelve a leer como el mismo tree.

## La notación de la electrónica

Sigue a Mattias Sköld, [*The Visual Representation of Timbre*](https://www.tenor-conference.org/proceedings/2020/14_Skold_tenor20.pdf)
(TENOR 2020), simplificado: ● con altura, ◆ inarmónico, ■ ruido, en un eje en Hz con las líneas de un doble pentagrama en su
altura real; la anchura del espectro; un peine de pie para la densidad y otro tumbado para los granos; a qué se parece,
entre corchetes. Dos cosas cambian. Los bordes del espectro se dibujan a lo largo de todo el sonido, porque aquí se
arrastran. Y las líneas que él pone discontinuas aquí son continuas: en Kairotic, discontinuo significa que aún no está
escrito.

Una notación no es su sonido. Por eso el espectrograma se queda detrás de los signos, y por eso el sonido se hace con las
mismas curvas que se dibujan. Los tres pentagramas para la cuerda, el gesto y el sonograma vienen del trabajo de Bihe Wen
(TENOR 2025).

## De qué está hecho

- [`kairotic/mixed.cljs`](kairotic/mixed.cljs): lee el tree y dibuja los pentagramas (funciones puras).
- [`kairotic/sound.mjs`](kairotic/sound.mjs): hace las muestras y su espectrograma. La electrónica es una suma de parciales:
  hasta 96 que vagan, para el ruido. Los mismos datos dan las mismas muestras.
- [`kairotic/page.cljs`](kairotic/page.cljs): la página. Cada nota y cada objeto tiene su propio sonido, que solo se rehace
  cuando cambia algo de lo que depende.

**El violonchelo es un sustituto**, para oír por dónde va el intérprete. No es un modelo del instrumento ni pretende sonar
como él. Lo que sí hace es seguir el arco: más brillante cerca del puente, más áspero con más peso. Desmárcalo para oír
solo la electrónica.

## Lo que falta

- El compás es el único tiempo que hay: no hay secciones libres con señales, y nada sigue a un intérprete.
- Un objeto no se puede mover en el tiempo ni añadir con el ratón; su silencio, sus curvas y su duración se escriben como
  texto.
- La electrónica es solo lo que pueden hacer estas curvas. Un sonido grabado, con su espectrograma, aún no está.
- Las notas muy juntas con signos pueden chocar, como en cualquier notación proporcional al tiempo.

## Pruebas

`node tests/kernel.mjs` prueba el sonido: dónde está la energía, frente a las curvas. `node tests/studies.mjs <url>
99-mixed-score` pasa también las pruebas de la página.
