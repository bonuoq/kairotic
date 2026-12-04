# Cómo se construye Kairotic

*[Read in English](how-kairotic-is-built.md)*

Kairotic lo hacen un músico y una IA, y prefiero decirlo claramente a que lo descubras en el historial
de commits.

## Quién decide

Soy pianista. Kairotic nace de años de improvisar, enseñar y pensar en cómo trabajamos los músicos con el
tiempo, y las preguntas que se hace son musicales. También programo desde joven, como aficionado: he
trabajado mucho con código en otros proyectos musicales y en live coding, conozco SuperCollider, Lisp,
Clojure y otros lenguajes, y tengo cierta preferencia por los funcionales, por los procesos recursivos y
por los datos inmutables. De ahí vienen muchas decisiones de Kairotic: ClojureScript, la obra como datos,
la historia que no se borra.

La dirección del proyecto — para qué sirve, qué debe llegar a ser, qué ideas avanzan y cuáles esperan — la
deciden personas, y hasta ahora sobre todo yo. Esas decisiones se toman en abierto, en
[Discussions](https://github.com/bonuoq/kairotic/discussions): cada línea de trabajo empieza allí como una
idea, allí se discute y allí quedan escritas las decisiones. Si quieres saber por qué algo es como es, ahí
es donde mirar, y ahí es donde puedes cambiarlo.

## Quién escribe el código

Gran parte del código lo escribe [Claude Code](https://claude.com/claude-code), el asistente de
programación de Anthropic. No es una sola conversación: suele haber varias sesiones abiertas a la vez, cada
una con su línea de trabajo y su discusión. Yo describo qué debe hacer un ensayo o un componente y por qué,
discutimos el diseño, y Claude escribe el código y sus pruebas. Cuando las pruebas de una pull request
pasan, la propia sesión puede fusionarla; no reviso cada línea antes. Lo que sí hago es probarlo, tocarlo y
decidir si se queda. Y suelo mirar el código: para entender cómo funciona y usarlo mejor, para observar los
pasos en los que se avanza, y para dirigir desde ahí la siguiente iteración. En los motores de composición,
además, escucho a ciegas lo que escriben frente a Bach, y a veces otra sesión, que no ha escrito ese
código, revisa el rumbo y dice si vamos bien.

Primero van los ensayos, páginas pequeñas que prueban una idea, y solo lo que se demuestra pasa a la app.

Lo puedes ver en el historial:

- **Hasta la 0.3.0-alpha,** muchos commits tienen a Claude como autor. No los he reescrito: así se trabajó.
  Con el commit que abre la 0.3.0-alpha asumo la autoría de todo el historial anterior y certifico, en los
  términos del DCO 1.1, que tengo derecho a publicarlo bajo MPL-2.0.
- **Desde la 0.3.0-alpha,** el autor de cada commit soy yo y lo firmo, como el
  [DCO](../CONTRIBUTING.es.md#certificado-de-origen-del-desarrollador-dco) pide a todo el mundo. Los commits
  en los que ha ayudado Claude llevan una línea `Assisted-by: Claude …` y un enlace `Claude-Session:` a
  la sesión de la que salieron.

Mi parte en ese código es el diseño, la dirección, la revisión y los cambios que hago; no afirmo más que eso.

No hay nada escondido: la historia del código es la historia de esas conversaciones.

## Qué lo mantiene sólido

- **Pruebas.** Cada cambio llega con sus pruebas, y mi práctica es no mezclar nada hasta que pasan: las
  pruebas de la app se ejecutan en un navegador sin pantalla en las pull requests, los ensayos tienen las
  suyas, y los motores de contrapunto y de reglas se comprueban contra resultados conocidos. Cuando algo se
  nos escapa y se rompe, arreglarlo va primero, y se añade la prueba que lo habría detectado.
- **Pasos pequeños.** El trabajo pasa por pull requests, una idea cada vez, cada una con su discusión.
- **Código abierto.** Todo está bajo la [MPL-2.0](../LICENSE); puedes leerlo, ejecutarlo y cambiarlo entero.

## Tu Claude, no el mío

Kairotic te deja trabajar con Claude dentro de la app — para escribir componentes, construir patches,
responder en canon. Ese Claude es siempre **el tuyo**: en Kairotic Pages usas tu propia clave de API de
Anthropic, guardada en tu navegador; dentro de claude.ai, tu propia cuenta de claude.ai. Ninguna cuenta de
Claude del proyecto se comparte con quienes usan Kairotic, y nada de lo que haces se paga ni se ve a través
de la mía.

## Si contribuyes

Eres bienvenido a trabajar igual, con un asistente de IA o sin él. En los dos casos valen las mismas
reglas: pruebas para lo que cambias, una discusión para lo que cambia la dirección, y tu propia firma en
cada commit ([DCO](../CONTRIBUTING.es.md#certificado-de-origen-del-desarrollador-dco)) — porque quien envía un
cambio responde de él, lo haya tecleado quien lo haya tecleado.

— Llorenç Prats (en los commits, Bonuoq Pounod)
