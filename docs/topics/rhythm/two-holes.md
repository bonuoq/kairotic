# A rhythm and a melody, apart | Un ritmo y una melodía, por separado
order: 2
classes: pbind, necklace, euclid, tree, mt, player, synth~, grove
tutorials: patterns
works: tresillo

## Two holes in a pattern | Dos huecos en un pattern
@en
Press ▶: the `pbind` has two **holes**, `#pat/in [:pitches …]` and `#pat/in [:rhythm …]`, each with an inlet of its own. A tree fills the first with its five pitches, and a necklace fills the second with {[:b6 0]} onsets among {[:b6 1]} pulses.

Drag the two numbers of the rhythm in the text: the necklace changes, and the pattern plays the new rhythm from its next note, over the same pitches. Nothing starts again.
@es
Pulsa ▶: el `pbind` tiene dos **huecos**, `#pat/in [:pitches …]` y `#pat/in [:rhythm …]`, cada uno con su propia entrada. Un tree llena el primero con sus cinco alturas, y un necklace llena el segundo con {[:b6 0]} ataques entre {[:b6 1]} pulsos.

Arrastra los dos números del ritmo en el texto: el necklace cambia, y el pattern toca el ritmo nuevo desde su nota siguiente, sobre las mismas alturas. No vuelve a empezar nada.
@try.en
Five pitches over 5 onsets meet at every bar; try 3 or 7 onsets, and the melody falls across the rhythm, as a talea and a color.
@try.es
Cinco alturas sobre 5 ataques coinciden en cada compás; prueba 3 o 7 ataques, y la melodía se cruza con el ritmo, como una talea y un color.
```kairotic
(box :b1 "pbind 3 loop" 40 30)
(code :b1 "{:note #pat/in [:pitches [\"d4\"]]\n :dur  #pat/in [:rhythm [0.5]]}")
(box :b2 "tree" 400 30)
(tree! :b2 [:voice "d4/1 f4 a4 c5 e4"])
(box :b3 "mt transpose 0" 400 230)
(box :b4 "loadbang" 960 30)
(box :b5 "msg :bang" 1060 30)
(box :b6 "euclid 5 8" 960 80)
(box :b7 "necklace" 960 130)
(box :b8 "msg :start" 40 130)
(box :b9 "msg :stop" 150 130)
(box :b10 "player 100" 40 180)
(box :b11 "synth~" 40 240)
(box :b12 "gain~ 0.3" 40 300)
(box :b13 "dac~" 40 360)
(connect :b2 0 :b3 0)
(connect :b3 0 :b1 1)
(connect :b7 3 :b1 2)
(connect :b4 0 :b2 0)
(connect :b4 0 :b6 0)
(connect :b5 0 :b6 0)
(connect :b6 0 :b7 0)
(connect :b4 0 :b8 0)
(connect :b8 0 :b10 0)
(connect :b9 0 :b10 0)
(connect :b1 0 :b10 1)
(connect :b10 0 :b11 0)
(connect :b10 1 :b11 1)
(connect :b11 0 :b12 0)
(connect :b12 0 :b13 0)
(connect :b12 0 :b13 1)
```

## The melody in a grove of its own | La melodía en un grove propio
@en
The tree and its transposition are composing, so they go into a line of their own: `(encapsulate "melody" [:b2 :b3])`. Outside, `grove @melody` fills the pitches; the necklace still fills the rhythm. Each hole is worked on apart: the rhythm here, the melody inside.

The transposition inside is 0 semitones: change it there, and the pattern plays the melody moved from its next note.
@es
El tree y su transposición son componer, así que van a una línea propia: `(encapsulate "melody" [:b2 :b3])`. Fuera, `grove @melody` llena las alturas; el necklace sigue llenando el ritmo. Cada hueco se trabaja por separado: el ritmo aquí, la melodía dentro.

La transposición de dentro es de 0 semitonos: cámbiala ahí, y el pattern toca la melodía movida desde su nota siguiente.
@try.en
Click `@melody` to go in, and write 7 in the `mt transpose`; come back up while it plays. Press pulses on the necklace too: rhythm and melody change each on its own.
@try.es
Haz clic en `@melody` para entrar y escribe 7 en el `mt transpose`; vuelve arriba mientras suena. Pulsa también pulsos del necklace: ritmo y melodía cambian cada uno por su cuenta.
```kairotic
(encapsulate "melody" [:b2 :b3])
```
