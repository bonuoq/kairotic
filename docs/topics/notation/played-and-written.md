# Played freely, then written | Tocado libremente, luego escrito
order: 1
classes: tree, roll, quantize, score, mt, synth~
tutorials: one-two-tree
works: free-to-written

## A melody as it was played | Una melodía tal como se tocó
@en
A melody played freely is not in measures: each note starts and lasts where the hand put it, a little early or late. The `tree` holds it as notes at times, and the `roll` draws it so. Press ▶ and click the bang to hear it.

Click `msg :bang`: `quantize` makes a guess of how it would be written, and the `score` engraves it. Click `msg [:meter "3/4"]`, then `msg :bang` again: the guess is made again in three, and the score follows. Only a bang sends, so options can be tried one at a time. Nothing changes in the tree: what was played stays as it was. The melody plays at a gain of {[:b11 0]}.
@es
Una melodía tocada libremente no está en compases: cada nota empieza y dura donde la puso la mano, un poco antes o después. El `tree` la guarda como notas en sus tiempos, y el `roll` la dibuja así. Pulsa ▶ y haz clic en el bang para oírla.

Haz clic en `msg :bang`: `quantize` hace una conjetura de cómo se escribiría, y la `score` la graba. Haz clic en `msg [:meter "3/4"]` y luego otra vez en `msg :bang`: la conjetura se rehace en tres, y la partitura la sigue. Solo un bang envía, así que las opciones se prueban de una en una. En el tree no cambia nada: lo tocado se queda como estaba. La melodía suena con una ganancia de {[:b11 0]}.
@try.en
Click `msg [:key "G"]` and bang again: the guess is spelled in G major, with its F♯.
@try.es
Haz clic en `msg [:key "G"]` y vuelve a hacer bang: la conjetura se escribe en sol mayor, con su fa♯.
```kairotic
(box :b1 "tree" 40 30)
(code :b1 "[:voice [:par [:note {:at 0 :dur 0.95 :pitch \"d4\"}] [:note {:at 1.03 :dur 0.45 :pitch \"g4\"}] [:note {:at 1.52 :dur 0.46 :pitch \"a4\"}] [:note {:at 2.02 :dur 0.94 :pitch \"b4\"}] [:note {:at 2.97 :dur 0.98 :pitch \"a4\"}] [:note {:at 4.04 :dur 1.9 :pitch \"f#4\"}] [:note {:at 5.98 :dur 1.95 :pitch \"g4\"}]]]")
(box :b2 "roll" 480 30)
(box :b4 "msg :bang" 40 230)
(box :b5 "quantize" 40 280)
(box :b6 "msg [:key \"G\"]" 400 230)
(box :b13 "msg [:meter \"3/4\"]" 240 230)
(box :b7 "score" 40 330)
(box :b8 "bang" 480 260)
(box :b9 "mt play" 540 260)
(box :b10 "synth~" 540 310)
(box :b11 "gain~ 0.4" 540 360)
(box :b12 "dac~" 540 410)
(connect :b1 0 :b2 0)
(connect :b1 0 :b5 0)
(connect :b4 0 :b5 0)
(connect :b6 0 :b5 0)
(connect :b13 0 :b5 0)
(connect :b5 0 :b7 0)
(connect :b1 0 :b9 0)
(connect :b8 0 :b9 0)
(connect :b9 0 :b10 0)
(connect :b9 1 :b10 1)
(connect :b10 0 :b11 0)
(connect :b11 0 :b12 0)
(connect :b11 0 :b12 1)
```
