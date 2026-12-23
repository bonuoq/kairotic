# A phrase and its answer | Una frase y su respuesta
order: 2
classes: tree, mt, score, grove, synth~
tutorials: motif-transformations
works: answer

## The phrase, then the phrase changed | La frase, y luego la frase cambiada
@en
Press ▶: a phrase of two bars plays, and then its answer, made from it. `mt transpose {[:b2 0]}` moves the phrase that many semitones, and `mt seq` puts the two one after the other. The score shows both.

Drag the number in the text: 7 answers a fifth above, 5 a fourth, 0 repeats it, -12 an octave below. Each value is heard as the loop goes round.
@es
Pulsa ▶: suena una frase de dos compases y luego su respuesta, hecha a partir de ella. `mt transpose {[:b2 0]}` mueve la frase esos semitonos, y `mt seq` pone una detrás de otra. La partitura muestra las dos.

Arrastra el número del texto: 7 responde una quinta arriba, 5 una cuarta, 0 la repite, -12 una octava abajo. Cada valor se oye cuando el bucle da la vuelta.
@try.en
Write `mt retrograde` in place of the transposition: the answer is the phrase backwards.
@try.es
Escribe `mt retrograde` en lugar de la transposición: la respuesta es la frase al revés.
```kairotic
(box :b1 "tree" 40 30)
(code :b1 "[:piece [:voice [:measure {:meter [3 4]} \"d4/1 f4 a4\"] [:measure \"g4/1 f4 a4\"]]]")
(box :b2 "mt transpose 7" 240 230)
(box :b3 "mt seq" 40 270)
(box :b4 "score" 40 320)
(box :b5 "loadbang" 560 220)
(box :b6 "mt play loop" 560 270)
(box :b7 "synth~" 560 320)
(box :b8 "gain~ 0.4" 560 370)
(box :b9 "dac~" 560 420)
(connect :b1 0 :b2 0)
(connect :b1 0 :b3 0)
(connect :b2 0 :b3 1)
(connect :b3 0 :b4 0)
(connect :b3 0 :b6 0)
(connect :b5 0 :b6 0)
(connect :b6 0 :b7 0)
(connect :b6 1 :b7 1)
(connect :b7 0 :b8 0)
(connect :b8 0 :b9 0)
(connect :b8 0 :b9 1)
```

## The answer in a grove of its own | La respuesta en un grove propio
@en
The phrase and what is made from it are composing, so they go into a line of their own: `(encapsulate "answer" [:b1 :b2 :b3])`. Outside there is one box, `grove @answer`, with the score and the loop wired to it as before.

Click `@answer` to go in. Change a note of the phrase there, and come back up: the answer outside has changed with it.
@es
La frase y lo que sale de ella son componer, así que van a una línea propia: `(encapsulate "answer" [:b1 :b2 :b3])`. Fuera queda una caja, `grove @answer`, con la partitura y el bucle conectados como antes.

Haz clic en `@answer` para entrar. Cambia allí una nota de la frase y vuelve arriba: la respuesta de fuera ha cambiado con ella.
```kairotic
(encapsulate "answer" [:b1 :b2 :b3])
```
