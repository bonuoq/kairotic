# Keys, on screen and by MIDI | Teclas, en pantalla y por MIDI
order: 1
classes: keyboard, midiin, control, scale, synth~, gain~
works: keys

## Two keyboards, one synth | Dos teclados, un sintetizador
@en
Press ▶ and play the keyboard on screen: each key sends its pitch on the left and a voice on the right, and `synth~` plays a voice for each key held. The keyboard starts at MIDI note {[:b1 0]} and has {[:b1 1]} keys.

A MIDI keyboard plugged in plays the same synth through `midiin`, beside it. Its modulation wheel, `control cc 1`, goes through `scale` to the loudness, from {[:b5 2]} to {[:b5 3]}.
@es
Pulsa ▶ y toca el teclado de la pantalla: cada tecla manda su altura por la izquierda y una voz por la derecha, y `synth~` toca una voz por cada tecla pulsada. El teclado empieza en la nota MIDI {[:b1 0]} y tiene {[:b1 1]} teclas.

Un teclado MIDI conectado toca el mismo sintetizador por `midiin`, a su lado. Su rueda de modulación, `control cc 1`, va por `scale` a la intensidad, de {[:b5 2]} a {[:b5 3]}.
@try.en
Drag the first number to 48 and the second to 25: the keyboard is two octaves from the C below middle C.
@try.es
Arrastra el primer número a 48 y el segundo a 25: el teclado son dos octavas desde el do bajo el do central.
```kairotic
(box :b1 "keyboard 36 37" 40 30)
(box :b2 "midiin" 400 30)
(box :b3 "synth~" 40 160)
(box :b4 "control cc 1" 400 100)
(box :b5 "scale 0 1 0.1 0.8 50" 400 160)
(box :b6 "gain~ 0.4" 40 220)
(box :b7 "dac~" 40 280)
(connect :b1 0 :b3 0)
(connect :b1 1 :b3 1)
(connect :b2 0 :b3 0)
(connect :b2 1 :b3 1)
(connect :b2 2 :b4 0)
(connect :b4 0 :b5 0)
(connect :b5 0 :b6 1)
(connect :b3 0 :b6 0)
(connect :b6 0 :b7 0)
(connect :b6 0 :b7 1)
```
