<!-- SPDX-License-Identifier: CC-BY-SA-4.0 -->
# Estudio 101 · Juez

*[Read in English](README.md)*

**Un cable hacia alguien que escucha mientras escribes.** Una melodía sobre un bajo, escrita en el continuum de un tree. El tree está
cableado a un `cac judge`, y el juez contesta en el propio tree: marca lo que rompe sus reglas, con la razón, y, si se le pide, enseña qué
podría venir después y cómo podría llegar una línea hasta el final. Sin el cable, nadie juzga
([#650](https://github.com/bonuoq/kairotic/discussions/650), [#323](https://github.com/bonuoq/kairotic/discussions/323)).

## Pruébalo

1. El bajo en re menor viene con una melodía empezada. Su cuarta nota hace octavas paralelas: lleva su ⚠, y se queda.
2. Las notas violetas son lo que podría venir. <kbd>←</kbd> <kbd>→</kbd> pasan de una a otra, <kbd>↵</kbd> se queda con una. O escribe
   cualquier otra con <kbd>a</kbd>…<kbd>g</kbd>: queda escrita, piense lo que piense el juez. La misma letra otra vez repite la nota; el fantasma de la misma nota la mantiene.
3. <kbd>⌥</kbd><kbd>↵</kbd> enseña o esconde los fantasmas; <kbd>⇧</kbd><kbd>⌥</kbd><kbd>↵</kbd> ofrece líneas enteras hasta el final.
4. Haz clic en una nota, de la melodía o del bajo, y muévela con <kbd>↑</kbd> <kbd>↓</kbd>. Una nota de la melodía enseña qué más podría ir ahí y qué
   rompería entonces la voz entera.
5. Apaga una regla desde su aviso, o arrastra lo que el juez prefiere, y mira el texto de su caja.
6. Cablea un segundo juez, con otras reglas, o quita el cable.

## Avisar, continuar, llegar al final

- **Los avisos están siempre** mientras esté el cable. La voz se juzga sin acabar, hasta su primer silencio, y se dicen todos los fallos, no
  solo el primero.
- **Lo que puede venir está contado, no adivinado.** Cada nota dice qué hace y cuántos caminos hasta el final deja, exactamente; cada nota rechazada
  dice por qué. Una regla rota no detiene la cuenta: lo escrito se toma como está, y las reglas solo eligen lo que sigue.
- **Las líneas hasta el final siguen un criterio**, de nada a todo: con muchos saltos o con pocos, con el bajo o contra él. No hay dos casi
  iguales. Las encuentra una búsqueda que guarda las 120 más baratas a cada paso, así que cada una es buena, pero no está demostrado que sea la mejor.

## Un juez es un estilo, como datos

Todo lo que se le hace al juez queda escrito en su caja:

```clojure
cac judge [:style {:extends [:partimento-1 "1.0.0"]
                   :rules   [[:parallels false]]
                   :weights {:leap-size 4 :contrary-after-leap 4.8 :leap-after-leap 2.4}}]
```

Las reglas, sus costes y la cuenta son los de `@kairotic/rules`, sin cambios. Lo que añade este estudio son las tres preguntas que les hace,
en [`judge.mjs`](kairotic/judge.mjs), y contesta en la forma de [Motores que proponen](../../docs/engines.es.md).

Sirve a estos principios de la [#650](https://github.com/bonuoq/kairotic/discussions/650): enseñar lo posible, nada sin su porqué, y el
músico decide.

## Lo que falta

- Un solo pulso: la nota más breve del bajo. El juez oye la melodía donde empieza cada unidad, y nada de lo que hay en medio.
- El bajo tiene que estar escrito antes, y solo se juzga la melodía. Las cuatro voces de un coral son un paso posterior.
- Los estilos son antiguos, tonales o modales. Otra música necesita sus propias reglas.
- Para estas reglas, una nota repetida y una mantenida son lo mismo.
- **La caja de la app todavía no hace esto.** Hoy `cac judge` solo lee voces completas, dice el primer fallo, y no puede marcar ni sugerir en el
  tree que tiene cableado: haría falta añadir algo a la `api` de los paquetes. Este estudio sirve para probar si vale la pena.

## De qué está hecho

[`judge.mjs`](kairotic/judge.mjs), la página [`page.cljs`](kairotic/page.cljs) y sus bajos, [`pieces.edn`](kairotic/pieces.edn), escritos para
este estudio. El tree se dibuja y se edita con el mismo continuum de la app.

## Pruebas

`node tests/studies.mjs <url> 101-judge` ejecuta las del núcleo y las de la página; `node studies/101-judge/tests/kernel.mjs`, solo las del núcleo.
