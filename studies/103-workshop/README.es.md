<!-- SPDX-License-Identifier: CC-BY-SA-4.0 -->
# Estudio 103 · Taller

*[Read it in English](README.md)*

**Estudiar una obra desmontándola y volviéndola a montar.** Nueve compases de la Sonata op. 5 n.º 2 de Beethoven para violonchelo y piano (Allegro,
compases 26 a 34) se convierten en tres ejercicios, uno por cada manera de estudiar: leer la música, soltar la mano, decidir qué dice la frase.
Ninguna página se aleja de los compases: cada nota que hace sabe cuál es de las impresas
([#650](https://github.com/bonuoq/kairotic/discussions/650), [#613](https://github.com/bonuoq/kairotic/discussions/613)).

## Pruébalo

1. Di si tocas el violonchelo o el piano, y cómo te oye la página: el teclado del ordenador, MIDI o el micrófono.
2. **La escalera.** Lee el armazón a primera vista. *Dame la entrada* cuenta tres pulsos; después te dice qué ha sonado y dónde te has parado, sin
   nota. Sube de nivel cuando salga. Debajo, la página deja a media luz las notas que el nivel quita.
3. **El salto.** La figura de los compases 28, 30 y 32 sola, con cinco saltos y en doce tonalidades. Con una quinta, en sol menor, es lo que toca el violonchelo.
4. **La frase.** Escribe primero a qué se parecen estos compases. Después arrastra los tres números, o parte de una de las tres lecturas, y óyelo.
   Los pesos van contigo: en la escalera la melodía también suena así.

## Una receta hace un ejercicio

[`recipes.edn`](recipes.edn) dice cómo se convierten los compases en cada ejercicio, y se puede reescribir al pie de la página:

| receta | qué dice | qué hace |
|---|---|---|
| `:ladder` | qué notas quedan en cada nivel, y por qué | una partitura por nivel |
| `:leap` | qué figura buscar, qué se conserva, qué varía | una secuencia, en cada salto y tonalidad |
| `:phrase` | qué es cada nota dentro de la figura, y tres lecturas | un peso para cada nota |

Las páginas son un cuaderno del [Estudio 98](../98-notebook/README.es.md), cuyo modelo se usa tal como está. Lo que se oye lo juzga la rúbrica del
[Estudio 81](../81-exercises/), que ahora admite como material unos compases de una obra (`:source :work`). Qué hacer después se ofrece con su porqué, y
nunca ocurre solo.

Sirve a estos principios de la [#650](https://github.com/bonuoq/kairotic/discussions/650): subir y bajar la escalera de abstracción, enseñar lo posible, el
instrumento también edita, y el músico decide.

## Contado: una reducción no encuentra los niveles

La hipótesis era que la reducción del [Estudio 61](../61-reduction/), hecha para corales, escribiría la escalera. No lo hace
([`tools/levels.mjs`](tools/levels.mjs)). Pulso a pulso, su mejor nivel tiene la nota escrita a mano en 16 de los 23 pulsos del segundo nivel, los mismos que
los compases sin reducir, y en 14 de los 25 del armazón. Reducir más lo empeora. Las notas de la subida llegan en la anacrusa, y la reducción prefiere lo que
cae en el tiempo. Por eso los niveles están escritos a mano, y la receta lo dice.

## Qué falta

- Los niveles son una lectura de estos compases, hecha a mano. Otro músico puede oír otro armazón: se escribe en la receta.
- Está probado con notas simuladas, todavía no con un violonchelo, un piano ni un micrófono en una habitación.
- El micrófono oye una nota a la vez, así que el pianista necesita MIDI. El sonido es sencillo, dos osciladores, suficiente para comparar pesos.
- Se juzga qué notas suenan y cuándo. Todavía no se oye con qué volumen, así que la página no puede decir qué lectura has hecho.
- Son tres ejercicios de los mismos nueve compases. El ritmo con las dos manos, cantar, los preludios y otras obras son pasos posteriores.

## De qué está hecho

[`works/op5-2-allegro.mei`](works/op5-2-allegro.mei): los compases 1 a 39, codificados para este estudio y cotejados con dos ediciones impresas, una de ellas la de
Augener de 1918; las ligaduras y los puntos están donde coinciden las dos. La música es de dominio público y la codificación, MPL-2.0.
[`score.mjs`](kairotic/score.mjs) la lee y la escribe, [`workshop.mjs`](kairotic/workshop.mjs) hace los ejercicios, [`sound.mjs`](kairotic/sound.mjs) los hace sonar,
[`page.cljs`](kairotic/page.cljs) es la página, y el cuaderno está en [`notebooks/`](notebooks/). Las partituras las dibuja Verovio.

## Pruebas

`node tests/studies.mjs <url> 103-workshop` ejecuta las del núcleo y las de la página. Solo las del núcleo:
`node -e 'import("./studies/103-workshop/tests/kernel.mjs").then(async m => process.exit(m.report(await m.run())))'`.
