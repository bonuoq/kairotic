# Documentación de Kairotic

*[Read in English](README.md)* · Kairotic 0.3.0-alpha · [abrir la app](https://bonuoq.github.io/kairotic/)

## Para empezar

- **[Guía](guide.es.md)** — la interfaz, paso a paso: hacer un patch, el sonido, la historia, las
  sesiones, la ayuda y los tutoriales, Claude, la presentación y la inserción en otras páginas.
- **[Conceptos](concepts.es.md)** — qué es una obra y cómo se comporta: patch y código, la historia y
  sus ramas, mensajes y señales, datos que fluyen, árboles musicales, componentes, salas, seguridad.
- **[Tutoriales](tutorials/README.es.md)** — lecciones interactivas dentro de la app (pestaña Help).
- **[Mapa](map.es.md)** — el núcleo y las ocho ramas: qué lleva cada una, hasta dónde ha llegado cada tema, dónde se encuentran.

## Referencia

- **[Referencia de clases](reference.md)** — cada clase de caja, entrada por entrada, con su patch de
  ayuda (generada a partir de la ayuda de la app; en inglés, como la interfaz).
- **[Convenciones](conventions.es.md)** — las reglas que sigue cada caja, paquete y estudio: Hz, keywords, contar
  desde 0, nombres de clojure.core, árboles, un evento por cambio.
- **[Glosario](glossary.md)** — términos castellano ⇄ inglés, y los nombres antiguos de los primeros ensayos.

## Temas

- [Árboles musicales](mt.es.md) — la música como datos: voces, compases, grupos irregulares, acordes,
  marcas; transformarlos y tocarlos; la obra como árbol.
- [Lo que encontró el ciclo de los corales](chorale-cycle.es.md) — armonizar la melodía de un coral frente a Bach: lo
  que se midió, lo que se oyó como mejora o como pérdida, lo que el motor no puede decir, y el método (discusión #353).
- [Datos que fluyen](flow.es.md) — mensajes sin ▶, cajas de datos que se envían solas, vistas que
  devuelven sus ediciones, bucles.
- [Pedírselo a Claude](ask.es.md) — patches y componentes a partir de una descripción; enlaces `?ask=`;
  tu registro de peticiones y la Gallery.
- [Insertar](embed.es.md) — Kairotic dentro de Notion o de cualquier página; `?embed`, `?present`,
  `?code`, `?src`.
- [Kairotic Pages](pages.es.md) — la app fuera de claude.ai: salas GUN, relays, tu propia clave.

## Ampliarlo

- [Escribir un componente](writing-a-component.es.md) — el contrato de componentes, secciones, vistas,
  abstracciones, ayuda, compartir.
- [Motores que proponen](engines.es.md) — empezar un sistema que propone música: siete preguntas, moldes aprendidos
  (topoi), juicios y trazas como datos, seis promesas.
- [Cómo se ve la interfaz](interface.es.md) — un aspecto, un significado: qué dicen los trazos discontinuos, los colores, la media luz y los subrayados.
- [Paquetes](../packages/README.es.md).
- [Los ejemplos de Claude](../examples/README.md) — el catálogo que Claude lee cuando escribe.
- [El relay](../relay/README.es.md) — un relay GUN para las salas.

## Contribuir

- [Contribuir](../CONTRIBUTING.es.md) — montar el entorno, las pruebas, las convenciones, el DCO.
- [Cómo se construye Kairotic](how-kairotic-is-built.es.md) — dirección humana, Claude Code como asistente, tu propio Claude.
- [Hoja de ruta](../ROADMAP.es.md) — lo que viene después de la 0.3.0.

## Historia

- [Los ensayos](studies.es.md) — todos los ensayos y qué probó cada uno (1–23, el prototipo, solo como registro).
- [Cambios](../CHANGELOG.md).
