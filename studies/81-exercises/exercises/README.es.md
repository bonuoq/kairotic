# Ejercicios

*[Read in English](README.md)* · Estudio 81 · discusión [#613](https://github.com/bonuoq/kairotic/discussions/613)

Un ejercicio es un archivo EDN: qué se lee, cómo se muestra, qué se espera que suene, cómo se juzga una lectura y
**sus propias pruebas**. Cualquiera puede escribir las premisas con palabras; Claude (o cualquiera) las convierte en
el archivo y sus pruebas, igual que se escriben los tests de la app y de los estudios, y la CI las pasa.

## De las premisas al ejercicio

1. **Las premisas**, en palabras, en `:premises`: para quién es (curso, nivel, instrumento), qué se lee, cómo se
   muestra, cuánto tiempo se mira y qué se pregunta, el tempo y **qué importa más** al juzgarlo («la continuidad
   antes que la precisión», «primero las voces exteriores»).
2. **El ejercicio** sale de ellas, clave a clave (ver [README.md](README.md)). Nada en él puede contradecirlas.
3. **Sus pruebas**, en `:tests`, dicen lo que las premisas prometen:
   - **pruebas del material:** cada coral que sale, con cada semilla, es lo que piden las premisas (tonalidades,
     compás, número de frases, líneas adicionales que se puedan leer, el ámbito del instrumento…);
   - **interpretaciones** hechas a partir de la lectura correcta con una receta (más lenta, con paradas, con notas
     falsas en algunas voces, un compás saltado, las octavas que confunde un micrófono…) y **cómo deben quedar
     ordenadas**: lo que las premisas ponen primero debe pesar más en la rúbrica, y las pruebas lo comprueban.
4. Se añade el nombre del archivo a `EXERCISES` en `tests/kernel.mjs`; la CI del estudio pasa sus pruebas con las
   demás. Si una prueba falla, el ejercicio no cumple sus premisas: se cambia el ejercicio (o la prueba, si pedía
   más que las premisas), nunca el juez para que pase un ejercicio.

Las claves, las pruebas, las recetas y cómo se juzga una lectura: [README.md](README.md).

## Gestos: practicar sin tocar la pantalla (#650)

Un gesto en el instrumento no es una nota tocada, sino un evento del plan con el que corre el ejercicio:
`:user/stop` termina la fase ahora, como el botón Stop (una fase de tocar se juzga tal como fue); `:user/again`
vuelve a empezar la fase, sin juzgarla (toda fase tiene esa transición: `fromExercise`), y entre ejecuciones empieza
una nueva. Qué gestos lo dicen es un dato: `{:when {:cc 67 :value [:>= 64]} :event :user/again :why "the soft pedal"}`,
con `:when` probado sobre una tecla (`{:note n :velocity v}`) o un pedal o controlador (`{:cc n :value v}`). Cada
instrumento trae los suyos (`instruments.edn`: en el piano, el pedal izquierdo es *otra vez* y las tres teclas más
graves (La, Si♭ y Si bajo el primer Do) son *parar*; en el órgano, el pedal de expresión abierto del todo y una tecla por debajo de C2, en la numeración inglesa); los
`:gestures` de un ejercicio los sustituyen; Esc (*parar*) y ⌫ (*otra vez*) del ordenador están siempre. Una nota que
es un gesto no cuenta como tocada. La página muestra los gestos del ejercicio.

## Premisas vivas (#650)

Las premisas son una vista del ejercicio, no una copia. Donde dicen un valor del archivo, lo nombran por su ruta entre
llaves, y el ejercicio lo rellena: «a negra = {[:phases 1 :tempo]}», «ninguna nota más breve que una
{[:material :shortest] :note}».

- **Formatos:** `{[…] :note}` (0.5 → corchea, en inglés *quaver*), `{[…] :words}` (2 → *two*), `{[…] :interval}`
  ("M2" → *a major 2nd*); sin formato, el valor tal cual. También se puede nombrar un valor que pone el nivel.
- **En la página** los valores van en color: arrastra uno de lado (con ⇧, más fino) y se reescribe en el archivo, en
  su sitio (el resto del archivo queda igual: `studies/_shared/live.mjs`), se vuelve a sacar el material y, al
  soltar, se pasan las pruebas; con un clic, se selecciona el mismo valor en el archivo.
- **Comprobado:** un hueco que el ejercicio no tiene es un problema; un número escrito en la prosa fuera de un hueco
  es un número *suelto*, que el ejercicio no gobierna (los ordinales, como *5th year*, son nombres y no cuentan). La
  página lo dice, y las pruebas del estudio no admiten ninguno.

## Cifrado americano, transporte y niveles

- **Cifrado americano** (`kairotic/chords.mjs`): se lee y se escribe (`Cmaj7`, `Cm7b5`, `C°7`, `C7(b9)`, `C/E`…),
  deletreado por sus intervalos, y va y vuelve al formato de los motores: `figures` (acorde → cifras sobre el bajo,
  abreviadas como en el continuo) y `fromFigures` (nota del bajo cifrada en una tonalidad → acorde). Las cifras del
  coral salen de sus cuatro voces (`harmony`) y van al MEI como `<harm>`.
- **Transporte por cambio de clave:** una fase de tocar puede transportar (`:transpose "M2"`). Para cada pentagrama,
  `substitute` da la clave en que las notas, donde están, se leen transportadas, y cuántas octavas se desvía la
  lectura (2.ª mayor alta: el pentagrama de sol en clave de do en 3.ª, una octava arriba; el de fa en do en 2.ª, una
  octava abajo); la página puede mostrar la partitura en esas claves y con esa armadura.
- **Niveles** (`levels.edn`): qué lee cada curso (voces, armaduras, tonalidades de transporte, la nota más breve,
  claves, intervalos de transporte, familias de acordes, tempos), según los temarios de los conservatorios (EP; cada
  comunidad y centro los adapta). Un ejercicio nombra su nivel; el nivel completa su material y el ejercicio no
  puede pedir más (las pruebas lo comprueban).

## Como plan (#614)

El ejercicio **se ejecuta como un plan** (discusión [#614](https://github.com/bonuoq/kairotic/discussions/614),
`plan.mjs` del Estudio 83): la página lo convierte en uno (`fromExercise`) y es el plan, no su código, quien dice qué
viene después de cada fase.
- **Las fases son estados.** Cada una con sus propios datos (una segunda `:play` a otro tempo es una fase propia), y
  cada una termina con un **evento**, un mapa de keywords (`{:event :phase/end :phase :play :index 1}`). La rúbrica es
  un juez y su juicio también es un evento (`{:event :rubric/judged :total …}`). Al plan le llegan los eventos del
  momento en que acabó la fase: el juicio de una fase de tocar, el tiempo cumplido de una de leer
  (`{:event :time/after :seconds 30}`).
- **Una fase puede ramificarse.** Puede tener nombre (`:id :again`) y decir adónde va (`:on`, transiciones como las de
  un plan: `{:id … :when … :to … :why …}`, el `:when` con la sintaxis de `strategies.edn` del Estudio 80). Primero se
  prueba su `:on`; después, el camino que tiene toda fase: la siguiente en el orden. Una fase a la que una transición
  va por nombre (`:to`) queda fuera de ese orden: solo se llega a ella cuando se cumple ese `:when`, y tras ella viene
  la siguiente del orden (o el final). `:to :done` acaba antes. Sin `:id` ni `:on`, el ejercicio es el plan lineal de
  siempre. Ejemplo en `transpose-second.edn`: si el transporte sale por debajo de 0,6, otra vez a ♩ = 46.
- **Una fase de tocar puede repetirse:** `:replay {:while {:total [:< 0.6]} :max 2}` — mientras el juicio de la rúbrica
  sea lo que dice `:while`, la misma fase otra vez, `:max` veces como mucho (el `wq-replay` de dsim con un predicado).
  Se convierte en una transición a la propia fase, con `:max`, probada antes del camino de siempre. Para otra fase
  distinta (más lenta, por ejemplo), la rama con `:id` y `:on`.
- **El tiempo de una fase de leer es un flujo del plan** (`:flows {:read {:seconds 30 :from 30 :to 0}}`, que pone
  `fromExercise`): la página lee de él la cuenta atrás y el plan le dice cuándo ha terminado; Stop lo termina antes.
- **Las vistas tienen nombre y cada fase dice cuál muestra** (`:views {:score {…} :substitute {:from :score}}`,
  `:show :score`): son las vistas del plan. Las claves sustitutivas de un transporte son una vista que declara la fase
  que transporta, no una casilla de la página. Dentro de cada vista quedan las claves que usaba `:show` (`:voices`,
  `:clefs`, `:chords`) y `:from`; más adelante se escribirán con las lentes de la discusión
  [#380](https://github.com/bonuoq/kairotic/discussions/380) (open score con claves ↔ gran pentagrama, lectura en
  otras claves), sin inventar aquí una sintaxis de lentes propia. `:answer {:play …}` (lo que se espera que suene)
  es el otro lado de la misma lente, aún aparte.
- **`:id` es un keyword** (`:sight/chorale-old-clefs`).
