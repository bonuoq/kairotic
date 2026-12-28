# Un sonido, dos maneras

*[Read in English](README.md)*

Un mi grave y sus armónicos, usados de dos maneras: como en Mongolia quien canta con la garganta o toca el arpa de boca, que
saca de ellos una melodía, y como Gérard Grisey al principio de *Partiels* (1975), que da cada uno a un instrumento hasta
que se oyen como un solo sonido. **Uno saca una melodía de un timbre; el otro hace un timbre con muchas notas.** No hemos
encontrado ninguna fuente que diga que Grisey conociera el canto de garganta. Sí hay un vínculo cercano: *Stimmung*, de
Stockhausen, usa canto de armónicos, y sí influyó en él.

[Ábrela en Kairotic](https://bonuoq.github.io/kairotic/?work=one-sound), pulsa ▶ y `:start`. Para volver a hacerla:
`node site/build.mjs` y después `node examples/works/make.mjs salida one-sound`.

## Qué escuchar

- **El sonido** (`sound`) está dibujado como un espectrograma: el tiempo va hacia la derecha y la altura hacia arriba, con
  una línea por armónico. Los puntos son el armónico que la boca destaca en cada pulso; las barras, la fuerza de cada uno. Debajo, `spectrogram~` dibuja
  lo que suena, en los mismos dieciséis pulsos: una melodía de armónicos sobre líneas que no se mueven, o líneas que entran
  una a una.
- **Canto.** La nota grave no se mueve. La boca hace que uno de sus armónicos suene mucho más que los demás, y lo que era
  color se oye como melodía. Arrastra un punto para cambiarla; si lo llevas abajo del todo, se respira.
- **`:by :harp`.** La misma melodía en un arpa de boca: una lengüeta de acero da la nota grave y la boca elige el armónico.
  La lengüeta se pulsa con un ritmo propio, que cambia de un pulso a otro; la partitura lo escribe.
- **Conjunto.** El trombón y el contrabajo dan el mi grave; después entra cada armónico, de grave a agudo, en un
  instrumento. ¿Hasta cuándo oyes muchas notas y desde cuándo un solo sonido? Arrastra una barra: ese instrumento toca más
  fuerte.
- **`drift`** desafina los armónicos con la nota grave, en los tres. El armónico *n* va a n^(1 + 0,04 · drift) veces la
  nota grave, así que los agudos se apartan más: por encima de 0 la serie se expande, por debajo se comprime, y en 1 o −1
  cada octava es un cuarto de tono más ancha o más estrecha, y el armónico 16 queda a un tono de su sitio. Entonces el sonido del conjunto se
  deshace, y la melodía del canto o del arpa de boca se aparta de su bordón. El dibujo
  enseña adónde va cada armónico y, en gris, dónde estaba. Un conjunto puede hacerlo; una voz o una
  lengüeta de verdad, no, porque sus armónicos van con su nota grave.

## Qué simplifica

Es un ejercicio, no una transcripción de ninguna de las dos músicas.

**Canto de garganta.** La melodía se escribió para este ejemplo y no es tradicional. Se queda en los armónicos 6, 8, 9, 10
y 12, como se describe de cantantes de Tuvá y Mongolia, que evitan el 7 y el 11 para seguir siendo pentatónicos; el
componente te deja usarlos. Hay una sola manera de cantar, sin los estilos, los adornos ni las palabras, y sin nada de los
lugares y los motivos por los que se canta. La voz es sintética y tosca: una fuente y dos resonancias sobre el mismo
armónico. **El arpa de boca** toca la melodía del canto, no una suya, con un
ritmo escrito para este ejemplo; no hemos encontrado una fuente sobre cómo se toca en
Mongolia.

***Partiels.*** Aquí solo está la idea de su comienzo, sin nada de su partitura. El clarinete en el tercer armónico y el
violonchelo en el quinto son de Grisey; el resto del reparto es nuestro, como la fuerza de las barras, puesta según una
descripción del análisis del trombón y no según sus cifras. Las entradas son regulares y hay dieciséis pulsos: la pieza se
toma su tiempo, y repite y cambia la respiración. `drift` es una fórmula simple en lugar del camino de Grisey para salir de
la serie armónica. Como en la pieza, cada instrumento toca el cuarto de tono más cercano; la voz y el arpa de
boca se deslizan, y solo se redondea su partitura.

## Archivos

`sound.cljs`, `khoomii.cljs` y `partiels.cljs` son tres componentes: primero los datos y luego funciones que van del sonido a
los patterns y al tree de la partitura. `sounds.edn` tiene los sonidos, en Faust. [`../one-sound.edn`](../one-sound.edn)
monta el patch en el REPL, cada paso con su porqué.

## Fuentes

- UNESCO, [Mongolian traditional art of Khöömei](https://ich.unesco.org/en/RL/mongolian-traditional-art-of-khoomei-00396).
- T. Levin y M. Edgerton, «The Throat Singers of Tuva», *Scientific American* (1999), para los armónicos que se usan y se
  evitan: [gauss.dartmouth.edu](https://gauss.dartmouth.edu/~m5f10/Levin1999SciAm_tuvan_throat_singing.pdf).
- M. Castellengo y N. Henrich Bernardoni (2014), medidas de cantantes de Mongolia y Tuvá; algunos cantan sobre una nota
  cercana a este mi: [lam.jussieu.fr](https://www.lam.jussieu.fr/Membres/Castellengo/publications/2014b-MC-NH%20Isma.pdf).
- C. Bergevin y otros, «Overtone focusing in biphonic Tuvan throat singing», *eLife* (2020), para las dos resonancias:
  [ncbi.nlm.nih.gov](https://pmc.ncbi.nlm.nih.gov/articles/PMC7064340).
- R. Hasegawa, «Gérard Grisey and the ‘Nature’ of Harmony» (2009), para el comienzo de *Partiels*:
  [hasegawa.research.mcgill.ca](https://hasegawa.research.mcgill.ca/pdf/Hasegawa-Grisey_and_the_Nature_of_Harmony_2009.pdf).
- «Partiels», [Wikipedia](https://en.wikipedia.org/wiki/Partiels), para la fuerza de los armónicos y los cuartos de tono.
- J. Anderson, «A Provisional History of Spectral Music», para *Stimmung*:
  [music.arts.uci.edu](https://music.arts.uci.edu/abauer/5.4/readings/Anderson_provisional_history_spectral.pdf); y
  L. Cagney, en *The Routledge Companion to Modernism in Music*, para su influencia en Grisey:
  [music.arts.uci.edu](https://music.arts.uci.edu/abauer/5.4/readings/Cagney_Routledge_Companion_Musical_Modernism.pdf).

Licencia: código MPL-2.0; este texto CC BY-SA 4.0.
