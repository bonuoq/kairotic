# Motores que proponen: un contrato común

*[Read in English](engines.md)*

Varias partes de Kairotic proponen música: las cadencias de un coral, una respuesta a lo que tocas, una voz sobre un
bajo. Cada una busca a su manera, y así debe ser. Lo que comparten es **qué dicen y cómo lo dicen, como datos**. Así una
misma vista puede enseñar cualquiera, y el músico encuentra en todas lo mismo: qué se eligió, qué más era posible y
por qué.

Esta guía sirve para empezar un sistema nuevo o para leer uno que ya existe. Sale del
[Estudio 91](../studies/91-topoi/), que lee tres sistemas con este contrato sin cambiar sus motores (discusiones
[#353](https://github.com/bonuoq/kairotic/discussions/353) y
[#731](https://github.com/bonuoq/kairotic/discussions/731)). Es joven: el estudio es el único sitio que lo usa entero,
y cambiará a medida que se lean más sistemas.

## Siete preguntas antes de escribir código

Se contestan en la discusión de la línea de trabajo, en este orden. Cada una nombra una pieza del sistema.

| | Pregunta | Pieza | En un coral |
|---|---|---|---|
| 1 | ¿Qué pone el músico, que no se toca? | lo dado | la soprano |
| 2 | ¿Qué se decide antes y qué después? | la escalera | las cadencias; luego el bajo, la armonía y las voces interiores |
| 3 | ¿De qué moldes aprendidos parte, y de dónde salen? | los moldes (*topoi*) | ii6/5–V–I, la cadencia frigia |
| 4 | ¿Cómo se varía un molde para que no suene enlatado? | la elaboración | un 4–3, una séptima de paso |
| 5 | ¿Qué reglas rechazan o pesan, y cuáles están ya en el catálogo? | las reglas | sin octavas paralelas |
| 6 | ¿Qué escucha mientras suena la música? | el momento (*kairós*) | nada |
| 7 | ¿Cómo sabremos que va bien? | una pregunta por pieza, y un oído | |

Lo que el sistema deja escrito, la **traza**, contesta a lo que el músico pregunta después: qué se eligió, quién lo
eligió y qué otras opciones había.

- Busca primero los moldes y las reglas que ya hay en el repositorio: `partimento.mjs` en `@kairotic/cac` y las reglas
  de `@kairotic/rules` ([Rules](rules.md), en inglés).
- Dos o tres pasos bastan para empezar. Un paso nunca cambia lo que decidió uno anterior.
- No todos los sistemas tienen todas las piezas. Uno sin moldes o sin momento es válido si lo dice.
- *Kairós* se reserva para lo que llega mientras suena la música. No repetirse es una regla de estilo.

## Un topos: un molde aprendido

```clojure
{:id     :with-65
 :family :cadence
 :holes  [:antepenult :penult :last]
 :when   {:type :authentic :ante-bass :fa :ante-chord :ii :ante-seventh true}
 :asks   [{:step :inner-voices
           :why "the 7th of ii6/5 (do) held in its voice from the chord before, falling to ti"}]
 :source {:book "IJzerman, Harmony, Counterpoint, Partimento" :ref "6.1"}
 :why    "With 6/5 on fa (ii6/5–V–I): Bach's commonest approach to the V (31 % of his authentic cadences)."}
```

- `:id`, `:family`, `:source` y `:why` están siempre. La procedencia es un libro, un corpus contado o la mano de
  alguien.
- `:holes` nombra los huecos que quedan por llenar.
- `:when` dice a qué sirve, con condiciones sobre unos hechos: un valor, `nil` (ausente), `:any`, `[:in a b]`,
  `[:< x]`, `[:between a b]`. Lo lee `holds`, en `studies/80-answer/kairotic/choose.mjs`.
- `:asks` es lo que necesita de un paso posterior, con la `:rule` que se ocupará de ello, o un `:why` mientras no la
  haya.
- `:elaborations` nombra sus variantes. Ningún sistema lo usa todavía.
- Las claves propias de su dominio van al lado de estas: un bajo, un cifrado, qué tocar.

En el repositorio los textos de los datos van en inglés, como todo el código.

## Un juicio, con su porqué

```clojure
{:claim   :topos/refused
 :rule    :figures
 :by      :engine
 :at      [[:unit 1]]
 :refused true
 :why     "the figures ask for 3"}
```

Un juicio hace **una** sola cosa: rechaza (`:refused true`), cuesta (`:cost 1.5`, aleja) o atrae (`:odds 2`). Un número
que se arrastra debe tirar siempre hacia el mismo lado, así que lo que atrae nunca se llama peso.

## Una traza: una entrada por decisión

```clojure
{:step   :upper
 :place  {:id "1" :label "1 · C3"}
 :chosen "E4"
 :by     :engine                      ; o :musician
 :why    "the least cost with a way on to the end"
 :remain 2                            ; cuántas alternativas quedan
 :alternatives [{:id "E4" :label "E4" :topos :partimento/thirds :cost 0 :claims [] :futures "40"}
                {:id "E5" :label "E5" :topos :partimento/thirds :cost 0 :claims [] :futures "223"}]
 :refused [{:id "C4" :label "C4" :topos :partimento/thirds :claims [{…}]} …]}
```

- `:chosen` es el id de una de las alternativas, o `nil` cuando no queda ninguna.
- `:warning` dice qué regla rompe una elección del músico.
- `:futures`, cuando el motor puede contarlos, dice cuántas continuaciones deja una alternativa.

## Seis promesas

1. **Lo que fija el músico se queda.** Si una regla lo rechaza, se queda con ⚠ y la regla que rompe. Si nada puede ir
   con ello, el resto queda vacío y lo dice; no se rompe otra regla para llenarlo.
2. **Nunca hay un resultado solo**: se ven las alternativas y cuántas quedan.
3. **Todo tiene su porqué y se puede apagar.**
4. **La misma semilla da lo mismo.**
5. **Lo propuesto es un fantasma hasta que se fija**, y la historia guarda quién lo propuso.
6. **Fijar un lugar rehace el resto de su paso y lo de debajo**, nunca lo de arriba.

Un motor que cuenta exactamente cumple la primera y la última con poco esfuerzo: una nota fijada es una regla más para
la cuenta.

## Probar tu sistema

Un sistema es un objeto corriente (`run` da una traza):

```js
{ id, title, given, moment, pins,   // moment: null si no escucha nada; pins: si se pueden fijar lugares
  topoi,
  run({ off, pins, seed, odds }) }  // ids de topoi apagados · {lugar: id} · un número · {id de topos: n}
```

`studies/91-topoi/kairotic/contract.mjs` lo comprueba, sea cual sea su motor (es Clojure, `engine/contract.cljc`, compilado):

- `problems(topoi)` y `traceProblems(trace)` dicen con frases qué falta.
- `matching(topoi, facts)` encuentra los topoi que sirven; `whyNot(when, facts)` dice por qué uno no sirve.
- `promises(system)` prueba las promesas y dice cuáles se cumplen, cuáles todavía no y cuáles no se aplican. La quinta
  no se prueba: un estudio no escribe historia.

Para leer un motor que ya existe, escribe solo la traducción y deja el motor como está. Comprueba que elige lo mismo que
antes: por eso se puede confiar en la lectura. Los tres que ya se leen son los ejemplos que seguir:

| Sistema | Traducción | Para qué conviene mirarlo |
|---|---|---|
| Las cadencias de un coral ([Estudio 89](../studies/89-elaboration/)) | `chorale.mjs` | muchas reglas, costes contados |
| La respuesta en vivo ([Estudio 80](../studies/80-answer/)) | `answer.mjs` | un momento, `:odds`, una semilla |
| Un partimento (`@kairotic/cac`, `@kairotic/rules`) | `schemata.mjs` | dos pasos, una cuenta exacta, fijar una nota |

El primer motor escrito desde el principio sobre este contrato, sin traducción, es el
[Estudio 93](../studies/93-tetrachord/): una voz para un tetracordo descendente, en cuatro
niveles, dibujados como un árbol de lo que se puede elegir; sus estilos recomiendan, y no quitan lo que no recomiendan.

Las dos escaleras, la de un coral y la del tetracordo, las baja un mismo núcleo (`core.mjs` del Estudio 89, `solve`): da a
cada paso lo que eligieron los de arriba, y no deja que ninguno lo cambie. Un paso o bien lista sus lugares y sus
candidatos, juzgados un lugar tras otro, o bien trae su propia búsqueda (`:search`), para lo que no se puede elegir sin
mirar hasta el final. `told` dice la traza de los primeros en la forma común; una búsqueda ya la escribe en ella.

Los motores siguen en `.mjs`, o en `.cljc` compilado a `.mjs`, nunca interpretados en la página; los moldes y los estilos
son datos. El contrato y los Estudios 89 y 93 son Clojure en `engine/`, compilado por Squint a un `kairotic/*.mjs` que se
guarda en el repositorio: `node studies/NN-nombre/tools/compile.mjs` tras un cambio (una sola compilación para todos,
`studies/_shared/compile.mjs`), y el CI comprueba que lo guardado es lo que da la fuente.

No todo lo que enseña variantes es un sistema así: las variantes de una caja `faust~` no juzgan nada, y no necesitan nada de esto.
