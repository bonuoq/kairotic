<!-- SPDX-License-Identifier: CC-BY-SA-4.0 -->
# Estudio 100 · Gesto

*[Read in English](README.md)*

**Una parte de piano escrita en gestos y una electrónica que escucha cómo se tocan.** En una partitura como las de los *Játékok* de György
Kurtág, un signo pide un gesto y la nota exacta importa menos. Una electrónica que espera notas tiene ahí poco a lo que agarrarse. Esta oye
hacia dónde va el sonido, con qué fuerza, con qué densidad y cuándo se detiene
([#719](https://github.com/bonuoq/kairotic/discussions/719), [#284](https://github.com/bonuoq/kairotic/discussions/284)). Los signos y la obra
son nuestros.

## Para probarlo

1. Ponte auriculares (por altavoces, la electrónica se oiría a sí misma) y enciende el micrófono. Deja un segundo de silencio.
2. **Teach them all, one after another.** La página pide cada signo seis veces, suave, fuerte, grave, agudo, y avanza sola: las manos se quedan
   en el teclado. Son unos diez minutos.
3. **▶ Perform.** *Seven moments* avanza con tus gestos y tus silencios. <kbd>Espacio</kbd> avanza a mano; de <kbd>1</kbd> a <kbd>5</kbd> le das
   otro papel a la electrónica, y con <kbd>0</kbd> se lo devuelves a la obra.

Sin piano, *Let the stand-in teach it* y *Stand-in plays it* tocan por ti.

## Un signo dice tres cosas

[`signs.edn`](kairotic/signs.edn): cómo se dibuja (como en el Estudio 99), qué hace el intérprete y **qué le deja libre**. Lo que es libre no cuenta para
ponerle nombre al gesto, y es lo que escucha la electrónica: un cluster violento y uno tímido son un mismo signo y dos respuestas.

Reconocer no lleva red neuronal. Un gesto son cinco números que se pueden leer (cuánto dura, cuánto tiene de una sola nota, cuánto sonido nuevo sigue
llegando, cuánto se desplaza, qué anchura tiene), y su nombre es el del signo cuyas tomas quedan más cerca, medido en diferencias habituales entre
tomas. Viene con su porqué: *dura 0,3 s; un :short dura unos 0,3 y un :long unos 4*. La página también nombra cada toma a partir de las demás y marca las
que confundiría con otro signo.

## El papel es de cada momento

[`roles.edn`](kairotic/roles.edn): `listen` (escucha), `accompany` (acompaña), `answer` (contesta), `contradict` (contradice) y `lead` (guía: toca ella y
la sigue el intérprete). Un papel son unos pares de números: qué hace ante tu gesto más suave y ante el más fuerte. `:loud [0.2 0.8]` va contigo;
`[0.9 0.1]`, en contra. Arrastra uno y se oye mientras suena.

[`piece.edn`](kairotic/piece.edn) es una forma del Estudio 90: cada momento da un papel y dice a qué espera. En uno de ellos la electrónica **elige su
papel** después de cada gesto, por pesos, y dice por qué. Ningún momento lleva reloj y ninguno espera un nombre: confundir un signo con otro no
detiene la música.

La electrónica no tiene sonido propio. Está hecha de granos de lo que acabas de tocar, movidos en altura y en tiempo.

## ¿Se reconoce con pocas tomas?

Es una hipótesis, y solo pueden responderla las tomas de un intérprete. Lo contado es una criba: notas de piano grabadas que tocan unas manos inventadas
(`tools/measure.mjs`). Los rasgos se eligieron con cuatro de estos pianistas inventados y se contaron con otros ocho, a 8 gestos de cada signo
por pianista (320 en total):

| tomas de cada signo | a los 0,5 s | a 1 s | al acabar |
|---|---|---|---|
| 1 | 75 % | 79 % | 84 % |
| 2 | 78 % | 83 % | 91 % |
| 3 | 77 % | 84 % | 91 % |
| 6 | 81 % | 86 % | 93 % |

Al azar sería un 20 %. Unas manos de verdad, un pedal y una sala lo pondrán más difícil.

## Las tomas se guardan enteras

Una toma es su sonido con su signo, y todo lo que se mide se vuelve a medir desde ahí. También se puede guardar una interpretación, con lo que hizo el
intérprete y lo que hizo la electrónica, cuándo y por qué; cuando guía la electrónica, también en qué punto entró el intérprete. Se quedan en el navegador
hasta que se descargan, en un solo archivo. Es lo que necesita un paso posterior, para que la electrónica aprenda de las personas a interpretar.
**Eso aún no lo aprende**: sus respuestas salen de los números de `roles.edn`.

Sirve a estos principios de la [#650](https://github.com/bonuoq/kairotic/discussions/650): nada sin su porqué, el músico decide y el instrumento también
edita.

## De qué está hecho

- [`ear.mjs`](kairotic/ear.mjs): de muestras a cuadros. [`gesture.mjs`](kairotic/gesture.mjs): de cuadros a gestos, sus rasgos y sus nombres.
- [`electronics.mjs`](kairotic/electronics.mjs): de un papel y lo que se oyó, a granos. [`listen.mjs`](kairotic/listen.mjs): una interpretación, con
  el mismo código en vivo y en las pruebas, sobre la forma del Estudio 90 y su escucha de los silencios.
- [`takes.mjs`](kairotic/takes.mjs), [`sound.mjs`](kairotic/sound.mjs), [`draw.mjs`](kairotic/draw.mjs),
  [`standin.mjs`](kairotic/standin.mjs) y la página, [`page.cljs`](kairotic/page.cljs).
- `tools/fragment.mjs` toca la obra entera con notas de piano grabadas y la deja en un WAV.

## Qué falta

- Todavía no ha oído un piano de verdad.
- Dos gestos a la vez, uno en cada mano, los oye como uno.
- Por altavoces se oye a sí misma.
- El pedal solo se oye por lo que le hace al sonido.

## Pruebas

`node tests/studies.mjs <url> 100-gesture` pasa las de los núcleos y las de la página.
