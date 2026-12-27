<!-- SPDX-License-Identifier: CC-BY-SA-4.0 -->
# Estudio 98 · Notebook

*[Read in English](README.md)*

**Un cuaderno para aprender, probado con una sola línea de música.** Seis páginas, para quien sabe música y empieza con
Kairotic, tratan de las mismas ocho notas: oírlas, encontrar de oído cuál ha cambiado, tocarlas, responderles en código,
construir su sonido, escribir una pieza propia. Este estudio trata del modelo; el contenido es una muestra.

Sirve a tres principios de la [#650](https://github.com/bonuoq/kairotic/discussions/650): documentos vivos, vistas
enlazadas y el músico decide. Se apoya en el Estudio 83 (planes), el 90 (`:set` y cambios como `[:- 1]`), el 81 (su juez
y su micrófono) y los huecos de los ejercicios.

## El modelo

- **Un cuaderno es un plan** ([Estudio 83](../83-plan/)) cuyos estados son páginas. Una página añade tres claves a un
  estado: `:title`, `:text` y `:lines`.
- **Todas las páginas tratan de una misma obra**: líneas con nombre, en un archivo aparte. Las páginas están enlazadas
  porque nombran la misma `@line`. Una línea puede ser código, `(map (fn [n] (- 7 n)) @line)`, que se calcula cada vez a
  partir de otra.
- **El texto es una vista de la obra.** `{[@line :tempo]}` es un valor de una línea, `{[@answer 0]}` el primer número de
  su código, `{@line}` la línea misma. Los números se arrastran donde se leen.
- **Los caminos se ofrecen.** Una transición `:by :hand` se ofrece cuando se cumple su `:when`, con su `:why`. El lector
  la toma, o va a cualquier otra página. Al tomarla puede cambiar la obra: `:do {:set ["@exercise" :step [:- 1]]}`, y la
  oferta lo dice antes (`3 → 2`).
- **Lo que cambia el lector es la historia de la obra**; un arrastre es un punto. Fijar una línea en el punto 0 devuelve
  la versión del autor, y la del lector se conserva.
- **El recorrido va aparte**: las páginas leídas, las respuestas, qué se ofreció y por qué. Sus entradas permiten
  repetirlo, y por eso el cuaderno se puede editar mientras se lee.

Una página:

```clojure
:play
{:title "Tócala"
 :text ["Toca {@line} a {[@exercise :tempo]} por minuto, sin pararte, en cualquier octava."]
 :lines ["@line"]
 :run [:follower]
 :on [{:id :slower :when {:event :rubric/judged :stops [:> 0]} :by :hand :to :play
       :do {:set ["@exercise" :tempo [:* 0.75]]}
       :why "te has parado por el camino: lo mismo, más despacio"}]}
```

No hay código propio de ninguna página del cuaderno: cada una de las `:lines` se dibuja según lo que es (notas, código,
un sonido), y `:run` dice qué se hace con ella (`:choice`, de oído; `:follower`, tocando). Escribe un estado en el panel
*Cuaderno* y habrá una página más. Los textos pueden ser `{:en … :es …}`.

No hay calificación: al lector se le dice qué ha pasado (qué notas han sonado, dónde se ha parado).

## Qué ha cambiado en otros sitios

- En el motor del Estudio 83, una transición `:by :hand` con `:when` se tomaba sola, contra lo que decía su cabecera.
  Ahora solo se ofrece. Ningún plan del repositorio tenía las dos cosas.
- `_shared/live.mjs` lee con un solo lector tres clases de huecos: `{[:phases 1 :tempo]}` (un archivo), `{[:b2 0]}` (las
  cajas de un patch, como los escriben los temas de la app) y los de una línea. La app aún no lo usa.

## Lo que aún no hay

- El cuaderno no se guarda: al recargar la página empieza de nuevo.
- Sus líneas son del estudio, no las de una obra en la app.
- Ningún ejercicio del Estudio 81 ni lección de la app funciona dentro de una página. El plan lo admite (las pruebas del
  motor meten uno); la página no lo dibuja.

## Pruebas

```
node -e 'import("./studies/98-notebook/tests/kernel.mjs").then(async m => process.exit(m.report(await m.run())))'
node tests/studies.mjs http://localhost:8000/ 98-notebook
```
