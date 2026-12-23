# A second voice, a fifth above | Una segunda voz, una quinta arriba
order: 1
classes: adc~, pitch~, *, osc~, features~, scale, gain~
tutorials: signal-and-listening
works: second-voice

## Sing, and it sings with you | Canta, y canta contigo
@en
Put on headphones, so that it does not hear itself, press ▶ and allow the microphone. Sing a long note: `pitch~` hears its pitch, `*` multiplies it by {[:b3 0]}, and an oscillator sings it back a fifth above. `features~` measures how loud you sing, and `scale` turns that into the gain of the second voice, up to {[:b6 3]}: it is as loud as you are.

Drag the number in the text: 2 is an octave, 1.25 a major third, 1.2 a minor third.
@es
Ponte auriculares, para que no se oiga a sí misma, pulsa ▶ y permite el micrófono. Canta una nota larga: `pitch~` oye su altura, `*` la multiplica por {[:b3 0]} y un oscilador te la devuelve una quinta arriba. `features~` mide con qué fuerza cantas, y `scale` lo convierte en la ganancia de la segunda voz, hasta {[:b6 3]}: suena tan fuerte como tú.

Arrastra el número del texto: 2 es una octava, 1.25 una tercera mayor, 1.2 una tercera menor.
@try.en
Sing a scale slowly: the number box shows the Hz that `pitch~` hears for each note.
@try.es
Canta una escala despacio: la caja de número muestra los Hz que `pitch~` oye en cada nota.
```kairotic
(box :b1 "adc~ 1" 40 30)
(box :b2 "pitch~ 80 1000" 40 90)
(box :b3 "* 1.5" 40 150)
(box :b4 "number" 200 150)
(box :b5 "features~ 50 rms" 360 90)
(box :b6 "scale 0 0.1 0 0.3 80" 360 150)
(box :b7 "osc~ 330" 40 210)
(box :b8 "gain~ 0.1" 40 270)
(box :b9 "dac~" 40 330)
(connect :b1 0 :b2 0)
(connect :b1 0 :b5 0)
(connect :b2 0 :b3 0)
(connect :b2 0 :b4 0)
(connect :b3 0 :b7 0)
(connect :b5 0 :b6 0)
(connect :b6 0 :b8 1)
(connect :b7 0 :b8 0)
(connect :b8 0 :b9 0)
(connect :b8 0 :b9 1)
```
