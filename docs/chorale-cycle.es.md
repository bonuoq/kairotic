# Lo que encontró el ciclo de los corales

*[Read in English](chorale-cycle.md)* · Discusión [#353](https://github.com/bonuoq/kairotic/discussions/353),
4–17 de diciembre de 2026.

Durante dos semanas tres hilos trabajaron sobre una pregunta: dada la melodía de un coral, ¿puede el motor escribir las
otras tres voces de modo que un músico no las distinga de las de Bach? Dos hilos construyeron y contaron (el hilo
*estructural*: el bajo y las corcheas; el hilo de *reglas de coral*: las voces interiores, las cuentas y los mazos de
escucha). Un tercero solo leyó y revisó. El mantenedor escuchó, a ciegas, y dijo lo que oía.

El ciclo se cerró el 17 de diciembre por decisión del mantenedor: el motor que deja es una referencia, que no se sigue
afinando, y un segundo motor, construido desde otro ángulo, empieza después de la 0.3.0. Esta página es lo que ese
segundo motor, y cualquiera, debería saber antes de empezar. Cada cifra nombra la herramienta que la leyó; las
herramientas están listadas en [Study 63](../studies/63-bridges/README.md), [Study 71](../studies/71-blind/README.md) y
[Study 76](../studies/76-continuo/README.md).

## Los dos criterios del mantenedor

Están por encima de todo lo demás de esta página.

**El orden de prioridades.** Armonizar un coral bajo una soprano dada, a cuatro voces, sigue este orden estricto:
1. las cadencias y los hitos estructurales;
2. una línea de bajo fuerte;
3. la progresión armónica;
4. las voces interiores (contralto y tenor);
5. la revisión de la conducción de voces y las duplicaciones.

Un paso posterior nunca altera lo que decidió uno anterior, y cada cambio dice a qué paso pertenece.

**Lo que la música debe tener.** Cada voz debería ser una línea con sentido musical propio, en la medida de lo posible;
si no, las líneas suenan «obedientes de reglas constrictivas» y solo lo vertical es correcto. Y el peso tonal de un
acorde va con su lugar en el compás y con las melodías de la soprano y del bajo.

## El motor de este ciclo

`main` después de la #653 (commit `1c272691`): el puente del Study 63 escribe el bajo y su cifrado bajo la soprano (una
retícula exacta sobre tonalidad, nota del bajo y acorde), `bach-4` de `@kairotic/rules` escribe contralto y tenor sobre
ellos, y `diminish` añade las corcheas. Lo que está encendido y apagado, con el mazo que respalda cada cosa, está en el
README del Study 63; el arreglo de la fase del compás (#652) llegó después de ese README y forma parte de la referencia.

- **Encendido:** las alturas y los movimientos del bajo, su inclinación a lo largo de la frase, cómo llega una 7ª, los
  rechazos del puente tomados del catálogo, `seconds` leyendo el acorde deseado, los pesos de las corcheas.
- **Apagado, con su código:** el sorteo con forma, la tabla de cadencias de tres negras, los retardos en las corcheas,
  la negra de paso en tiempo débil.

Su interfaz es `realize(phrase, { r, weights })` → las cuatro voces, el cifrado, las tonalidades. Cualquier cosa detrás
de esa interfaz entra en los mazos y en las herramientas sin cambiarlos.

## Cómo se escuchó

Todos los mazos son a ciegas, fijados antes de oírlos, sobre frases apartadas de toda cuenta (uno de cada cinco
corales).

| mazo | qué comparó | respuestas |
|---|---|---|
| mazos enteros, 4–14 dic | el motor frente a Bach, cuatro voces | nunca tomado por Bach (0 de 60); «ambos» la mitad de las veces; todo par decidido, acertado |
| Bach frente a Bach | dos armonizaciones suyas | «ambos» 19 de 20, luego 10 de 10 |
| `deck-solo` | una voz sola, la nuestra frente a la suya | encontrada 10, la nuestra tomada por suya 9, de 24 |
| `deck-versus` | el motor del 4 de diciembre frente a `main` | `main` 16, el anterior 8, sin diferencia 6 |
| `deck-weights` | `main` frente a sí mismo con un peso apagado | `main` 13, apagado 4, sin diferencia 7 |
| `deck-versus-bass` | el bajo solo, antes y después de la inclinación | empate por brazo; el bajo que cae a lo largo de la frase, elegido 14 de 15 |
| `deck-shape` | `main` con y sin el sorteo con forma | sin él 15, con él 6 |
| `deck-sc` | los retardos encendidos y apagados; la tabla de cadencias encendida y apagada | 0 / 4 / 4 contra los retardos; 3 / 3 / 2 |
| `deck-passing` | la negra de paso encendida y apagada | sin ella 5, con ella 1 |
| `deck-quarters` | el motor frente a Bach, solo en negras | sorteado, aún sin oír |

## Lo que se midió en Bach

Lo nuestro junto a lo suyo, sobre las mismas frases y con el mismo lector salvo que se diga.

**El bajo (paso 2).**
- Sus alturas en siete bandas y sus movimientos (grado, 3ª, mayor): ajustados de forma exacta (`under.mjs`, modo de
  aprendizaje).
- Su bajo baja hacia la cadencia: por tercios de la frase, +1,0 / +0,8 / −2,3 semitonos respecto a la media de la
  frase; la pendiente, −3,4. El nuestro era plano (`bass-contour.mjs`).
- A un cierre auténtico llega bajando una 5ª el 67 % de las veces. Su última nota es la más grave de la frase el 51 %,
  la más aguda el 8 % (el 2 % en cierres V–I).
- Tras un grado sigue por grado en la misma dirección el 33,5–38 % de las veces; el nuestro, el 20–23 %.
- Salta una octava en el 1,9 % de los tiempos fuertes y el 4,8 % de los débiles; el nuestro, nunca.
- Tenido de tiempo débil a fuerte en el 8,3 % de los tiempos fuertes. Encima: una disonancia el 39 %, otro acorde el
  34 %, el comienzo de la frase el 19 %, el mismo acorde el 8 % (`bass-across-bar.mjs`).

**La cadencia (paso 1).**
- Sus tres últimos grados del bajo: 4–5–1 el 11,2 %, 5–5–1 el 10,9 %, sobre todas las frases (`cadence3-table.mjs`). En
  las cadencias finales escuchadas, su dominante de dos negras es el 23 % y la nuestra el 7; la nuestra llega por 4–5–1
  el 36 % frente a su 13 (`cadence-approach.mjs`).
- Su dominante de dos negras es casi siempre un 4–3 sobre la primera.
- En el 27,7 % de sus cadencias auténticas finales no hay sensible sobre el tiempo de la dominante: una voz interior
  tiene ahí la tónica o la 4ª y la sensible llega en la corchea. La nuestra, el 4,7 %.
- Su 7ª de la cadencia es un 8–7 de paso en la corchea en el 53 % de los cierres, sobre el tiempo en el 23 %.

**El retardo** (`suspensions-where.mjs`, las 2271 frases): 12,7 por cada 100 negras en las voces superiores. Una 4ª
sobre el bajo el 43 %, una 9ª el 28 %, una 7ª el 30 %. El bajo llega moviéndose al tiempo bajo él el 97 % de las veces.
Lo lleva el contralto el 60 %, el tenor el 28 %. Resuelve en la corchea el 64 %, en la negra siguiente el 36 %. La mitad
están en las tres últimas negras.

**Disonancia sobre el tiempo.**
- Disonancias acentuadas resueltas en la corchea: las suyas 8,1 por cada 100 negras, las nuestras 1,7; notas de paso
  acentuadas y retardos, en todas las voces (`accented.mjs`).
- Una 7ª o 2ª sobre el bajo: en tiempos fuertes 9,1 (nosotros 6,9), en débiles 17,6 (nosotros 8,6). La negra de paso en
  tiempo débil, 5,7 frente a 0,9 (`weak-dissonance.mjs`).
- Una disonancia alcanzada por grado que sale hacia arriba: las nuestras 1,9–3,1 por cada 100 negras, las suyas 0,3. En
  la mayoría de las nuestras la nota disonante es la soprano dada, que el acorde de debajo deja fuera
  (`versus-beats.mjs`).

**La armonía frente al compás** (`metric-gravity.mjs`): tónica o dominante en estado fundamental en el 31 % de sus
tiempos fuertes y el 28 % de los débiles; los nuestros, 21–23 y 35–38.

**Las 7as** (`sevenths-sounded.mjs`, leídas con `chordOf` en los dos lados): las suyas 1,05 por frase, las nuestras
0,85. Faltan donde él tiene más: tenidas en una voz interior, y de paso en tiempo débil.

**Las corcheas** (`diminutions.mjs`, `chromatic.mjs`).
- Las de paso, bordadura, nota del acorde y anticipación están en sus frecuencias.
- Las corcheas del bajo chocan con otra voz el 78–80 % de las veces frente a su 66.
- Las corcheas cromáticas son tan frecuentes como las suyas; las nuestras quedan en falsa relación el 60 % frente a su
  43.

**Las líneas** (`line-shapes.mjs`, `lines-excess.mjs`): las voces interiores están cerca de las suyas en todas las
medidas de frase; el contralto da media vuelta tras un grado más que él.

## Lo que se arregló y se oyó como mejora

- Las alturas y los movimientos del bajo ajustados juntos (#601, #604), los pesos de las 7as (#606), los pesos de las
  corcheas: `main` preferido a sí mismo sin ellos 13 a 4.
- El motor entero frente al del 4 de diciembre: 16 a 8.
- Los rechazos del puente tomados del catálogo (#609, #612): sorteos fallidos de 14 a 3 de 300; toda frase se realiza
  en dos sorteos.
- `seconds` leyendo el acorde deseado (#619): las 7as por frase, de 0,73 a 0,97. Parte del motor; no se oyó por
  separado.
- La inclinación (#623): la dirección del cierre en su frecuencia. Oída como empate por brazo, y su dirección como
  correcta.
- La fase del compás (#652): 133 frases se leían con el compás desplazado. Aún sin oír.

## Lo que se ajustó a sus frecuencias y perdió

- **El sorteo con forma** (#634): dieciséis sorteos del bajo y uno elegido por un coste sobre la línea entera. Sus
  frecuencias eran las de Bach; las alcanzó saltando (saltos de 5ª o más, de 18 a 30) y arrastró el camino de
  tonalidades. El motor sin él, preferido 15 a 6.
- **Los retardos en las corcheas** (#639): su frecuencia por voz y tiempo. Elegidos 0 de 4.
- **La negra de paso en tiempo débil** (#648): de 2,2 a 5,7 por cada 100 tiempos débiles, su frecuencia. El motor sin
  ella, preferido 5 a 1.
- **La tabla de cadencias de tres negras:** los bits de la cadencia en los suyos (0,96 frente a 0,92). Oída 3 / 3 / 2, y
  la dominante de dos negras no llegó.

## Lo que esta arquitectura no puede decir

Son los requisitos del siguiente motor.

1. **Una disonancia sobre el tiempo que la armonía pide.** El 4–3 necesita que el puente pida una dominante cuya primera
   negra es disonante, que las voces retengan la tónica en una de ellas y que las corcheas la resuelvan. Ninguna etapa
   ve las tres cosas. Por elaboración es una sola figura, escrita donde está la dominante.
2. **Una figura con su contexto.** Toda figura de `diminish` añade su nota fuera del tiempo, y una negra es disonante
   solo cuando el cifrado lo pide. Una figura añadida en su frecuencia, sin su lugar en el compás ni lo que tiene
   debajo, se oyó como peor todas las veces.
3. **Una propiedad de la línea entera:** su punto más alto, su caída hacia el cierre, seguir en la misma dirección. El
   bajo se elige nota a nota desde la anterior; el rodeo (muchos sorteos y una elección) perdió.
4. **La llegada a la cadencia como una sola decisión.** Se cobra negra a negra con tablas que cargan dos veces una
   dominante tenida.
5. **Voces que se conocen.** Las corcheas se escriben una voz tras otra, así que el bajo choca y dos voces entran juntas
   en disonancia más que las suyas. El puente pide 7as que las voces no pueden sostener.
6. **El compás en más de dos grados,** y su fase leída de la música.

## El método, aprendido por las malas

- **Un solo lector en los dos lados, con nombre.** La mayoría de las correcciones de este ciclo fueron dos herramientas
  leyendo lo mismo de forma distinta (las tonalidades, las 7as, la tonalidad de la cadencia).
- **Sus frecuencias sobre todas sus frases, con su dispersión.** Dos veces un subconjunto de 150 frases dio una cifra
  que el total no daba.
- **La semilla.** El primer valor de una semilla pequeña era casi 0 y fijaba la primera negra de cada frase (#624).
- **La fase es un dato.** El 11 % de las frases se leía con el compás desplazado, bajo toda cuenta y todo mazo (#652).
- **Una frecuencia no es una regla suya.** Una figura se especifica por su contexto antes de ajustarla.
- **Apagado por defecto hasta que un mazo lo prefiera.** Lo que no mejora se descarta, y se dice.
- **Un cambio se juzga con las cuatro voces sonando.** El bajo solo dijo qué debe hacer un bajo, no lo que el cambio
  cuesta en otra parte.
- **El screen es una alarma, no un juez.** El discriminador automático no predice las respuestas del oído (AUC 0,61).
- **Un peso frente a sí mismo no puede mostrar un defecto que tienen los dos lados.**
- **La regla que bloquea se cuenta donde muere la frase** (`failures.mjs`), no desde un solo estado.
- **El lado de Bach es el control de cada marca y de cada mazo.**
- **Los tests se ejecutan, no se importan.** Y una fusión que cambia el motor se publica donde se discute el trabajo.

## Pistas que quedan abiertas

- El 4–3, y la disonancia acentuada en general, como figuras del siguiente motor.
- El bajo tenido de un compás a otro con el mismo acorde, como predicado del catálogo.
- Los saltos del bajo ajustados por tamaño, la octava con su lugar en el tiempo débil.
- La dominante como punto más alto de la frase; el puente cerrando en el relativo más a menudo que él.
- La falsa relación en la corchea cromática, pesada en contra en lugar de prohibida.
- Las negras de la soprano que el acorde de debajo deja disonantes (paso 3).
- Las 115 frases que aún terminan en tiempo débil: con partitura y de oído.
- El mapa de pesos métricos y acentos a partir de la melodía y el bajo, medido en Bach.
- Marcas hechas a ciegas en el lado de Bach, para distinguir un defecto de la sospecha del oído.
- `deck-quarters`, para saber cuánto de lo que se oye son las corcheas.
