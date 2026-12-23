# A canon | Un canon
order: 1
classes: tree, mt, score, grove, synth~
tutorials: motif-transformations
works: canon

## A melody against itself | Una melodía contra sí misma
@en
Press ▶: a melody of four bars plays against itself in a loop. The second voice enters {[:b2 0]} beats later and {[:b2 1]} semitones away.

Drag those two numbers, here in the text: the canon is made again as they move, the score follows and the loop plays it. Letting go writes the new value in the box `mt canon`, one event of the history. Try 8 beats, or 7 semitones, and listen to where the voices clash.
@es
Pulsa ▶: una melodía de cuatro compases suena contra sí misma, en bucle. La segunda voz entra {[:b2 0]} tiempos después y a {[:b2 1]} semitonos.

Arrastra esos dos números, aquí en el texto: el canon se rehace mientras se mueven, la partitura lo sigue y el bucle lo toca. Al soltar, el valor nuevo queda escrito en la caja `mt canon`, un evento de la historia. Prueba 8 tiempos, o 7 semitonos, y escucha dónde chocan las voces.
```kairotic
(box :b1 "tree" 40 40)
(code :b1 "[:voice [:measure {:meter [4 4]} \"c4/1 e4 g3 b3\"] [:measure \"e4/.5 f4 e4/1 g4/.5 f4 d4/1\"] [:measure \"g4/1 c5 b4/.5 a4 b4/1\"] [:measure \"e5/.5 d5 c5/1 g4/2\"]]")
(box :b2 "mt canon 4 -12" 40 230)
(box :b3 "score" 40 290)
(box :b4 "loadbang" 560 40)
(box :b5 "mt play loop" 560 230)
(box :b6 "synth~" 560 290)
(box :b7 "gain~ 0.3" 560 340)
(box :b8 "dac~" 560 390)
(connect :b1 0 :b2 0)
(connect :b2 0 :b3 0)
(connect :b2 0 :b5 0)
(connect :b4 0 :b5 0)
(connect :b5 0 :b6 0)
(connect :b5 1 :b6 1)
(connect :b6 0 :b7 0)
(connect :b7 0 :b8 0)
(connect :b7 0 :b8 1)
```

## The canon in a grove of its own | El canon en un grove propio
@en
The melody and the canon made from it are composing; the rest is listening. `(encapsulate "canon" [:b1 :b2])` takes those two boxes into a line of their own, used here by one box, `grove @canon`, wired as they were. A grove holds music: trees, and what transforms or shows them.

Nothing sounds different. Click `@canon` to go in (Esc comes back up): the tree and the canon are there, with an outlet where the wire left.
@es
La melodía y el canon que sale de ella son componer; lo demás es escuchar. `(encapsulate "canon" [:b1 :b2])` lleva esas dos cajas a una línea propia, que aquí usa una sola caja, `grove @canon`, conectada como estaban. Un grove guarda música: trees, y lo que los transforma o los muestra.

No suena distinto. Haz clic en `@canon` para entrar (Esc vuelve arriba): ahí están el tree y el canon, con una salida donde salía el cable.
@try.en
Inside the grove, change the canon's text to `mt canon 2 7`, and come back up: the score outside follows.
@try.es
Dentro del grove, cambia el texto del canon por `mt canon 2 7` y vuelve arriba: la partitura de fuera lo sigue.
```kairotic
(encapsulate "canon" [:b1 :b2])
```
