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

## Hacia el plan (#614)

El ejercicio es el caso lineal del **plan** de la discusión [#614](https://github.com/bonuoq/kairotic/discussions/614):
- **Las fases son estados.** La página entra en ellas en el orden de `:phases`, cada una con sus propios datos (una
  segunda `:play` a otro tempo es una fase propia), y cada una termina con un **evento**, un mapa de keywords
  (`{:event :phase/end :phase :play :index 1}`) que decide lo siguiente (hoy, la fase siguiente). El `:when` del plan
  probará estos eventos con la misma sintaxis que `strategies.edn` (Estudio 80).
- **`:show` y `:answer` son las dos vistas del plan.** `:show {:clefs …}` es lo que se lee (open score, un pentagrama
  por voz, en esas claves) y `:answer {:play …}` lo que se espera que suene (el gran pentagrama del pianista). Más
  adelante se escribirán con las lentes de la discusión [#380](https://github.com/bonuoq/kairotic/discussions/380);
  hasta entonces quedan como están, sin inventar aquí una sintaxis de lentes propia.
