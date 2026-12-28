<!-- SPDX-License-Identifier: CC-BY-SA-4.0 -->
# Estudio 102 · Plan de una forma

*[Read in English](README.md)*

**De qué está hecha una obra, dicho sin reloj.** Sus secciones, cuál vuelve a cuál, cuál contrasta, qué busca cada una y en qué orden van, o que
no hay orden. Ni segundos, ni notas, ni líneas. El mismo plan se realiza después de dos maneras: en directo, con el motor del
[Estudio 90](../90-form/), y puesto en la `timeline` de la app
([#284](https://github.com/bonuoq/kairotic/discussions/284), [#172](https://github.com/bonuoq/kairotic/discussions/172)).

Una forma y una `timeline` son dos cosas. La `timeline` pone patches uno tras otro en el tiempo; la forma es arquitectura, y puede prescindir del tiempo.

## Pruébalo

1. **Arrastra el borde de arriba de A.** B, que contrasta con ella, baja cuando A sube, y A' sigue a A. Lo violeta y discontinuo se deduce de una
   relación; lo que está en tinta está escrito.
2. Elige una sección para leer **por qué** tiene cada valor, cambiarlo, o hacer que se vuelva a deducir.
3. Pulsa **A B A': in this order** para abrir el orden. Ahora hay seis caminos por el mismo plan.
4. **▶ Play**, y <kbd>Espacio</kbd> para un ataque. Cambia el plan mientras suena: la interpretación sigue desde donde está.
5. Mira la *timeline* de abajo: los pasos que tiene cada sección, y lo que no cabe en una timeline.

## El plan

```clojure
{:order [:A :B :A']
 :sections
 {:A  {:seeks {:tension 0.3 :density 0.3 :key "dm"}}
  :B  {:contrasts :A, :length [:* 2 :A], :seeks {:key "F"}}
  :A' {:returns :A, :length :A, :seeks {:density [:+ 0.3]}}}}
```

- **`:order`**: un vector es un orden fijo, un conjunto es un orden abierto, y cada uno puede ir dentro del otro. Una sección puede tener secciones propias.
- **Relaciones**: `:returns`, `:contrasts` y `:grows-from`. Una sección toma de la otra lo que no escribe: los mismos valores o, si contrasta, la
  tensión y la densidad opuestas. Un valor se puede escribir respecto a ella: `[:+ 0.3]`.
- **`:length`** es un peso, no una duración: `2`, `:A`, `[:* 2 :A]`.
- **En un orden abierto cada sección viene una vez**, salvo que la forma decida otra cosa:

| Regla | Dice |
|---|---|
| `:times [0 1]` | cuántas veces puede venir una sección: esta se puede omitir |
| `:end {:after 5}`, `:end {:repeat 3}` | el orden acaba tras cinco secciones, o cuando una viene por tercera vez |
| `:final true` | acaba con esta sección |
| `:not #{:b}` | nunca `:b` después de ella |
| `:near {:tension 0.3}` | después de ella, solo una sección de tensión parecida |

Las cuatro últimas son las de `paths` ([Estudio 70](../70-open/), [#212](https://github.com/bonuoq/kairotic/discussions/212)), que queda
como está. La página dice cuántos caminos quedan, contados exactamente, y por qué una sección no puede venir ahora. Puedes tomarla igualmente: se
queda, con su aviso.

## La realización es otro archivo

Dice qué hace cada sección en un medio: las líneas que gobierna, lo que leen los intérpretes, qué espera y durante cuántos segundos. Nunca dice
adónde ir después, porque eso es de la forma. `[:seeks :tension 0.1 0.9]` en una acción es lo que el plan busca ahí, en una escala propia: subir
una sección en el dibujo abre el filtro.

En una timeline, un plan de orden abierto necesita uno de sus caminos: la página propone uno, o toma el que has tocado.

Sirve a estos principios de la [#650](https://github.com/bonuoq/kairotic/discussions/650): conexión inmediata, enseñar lo posible, nada sin su
porqué, y el músico decide.

## De qué está hecho

- [`form.mjs`](kairotic/form.mjs): un plan leído, sus valores con su porqué, sus caminos contados. [`edit.mjs`](kairotic/edit.mjs): lo que escribe un gesto.
- [`realize.mjs`](kairotic/realize.mjs): un plan y una realización, a una forma del Estudio 90 o a los datos de una `timeline`.
- [`layout.mjs`](kairotic/layout.mjs): dónde se dibuja cada cosa; y la página, [`page.cljs`](kairotic/page.cljs).
- [`forms/`](forms/): cuatro planes, cada uno con su realización.

El Estudio 90 se usa tal cual. Su lector de EDN toma un conjunto por una lista, así que el plan se lee con el suyo.

## Qué falta

- Que un contraste sea la tensión y la densidad opuestas es una **hipótesis**, por juzgar de oído.
- Las dos líneas de prueba dejan oír la tensión (un filtro), no la densidad, la tonalidad ni lo que hace la electrónica.
- Solo secciones una tras otra: ninguna a la vez que otra.
- No hay ciclos sin fin, que el Estudio 90 sí tiene.
- Lo que busca una sección que contiene otras solo se escribe en el texto.
- Cambiar el nombre de una sección en el plan no lo cambia en la realización.
- Todavía no es una caja de la app.

## Pruebas

`node studies/102-form-plan/tests/kernel.mjs`, o las dos páginas con `node tests/studies.mjs <url> 102-form-plan`. Los caminos se comprueban con la
cuenta del Estudio 70.
