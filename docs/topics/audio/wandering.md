# A wandering voice | Una voz que deambula
order: 1
classes: gendy~, lab~, faust~, knob, pan~, osc~, scope~
tutorials: signal-and-listening, first-faust
works: wind

## A voice that never repeats | Una voz que nunca se repite
@en
Press ▶: `gendy~` draws its wave as a polygon whose points take random walks, so the sound wanders around {[:b1 0]} Hz without ever repeating. The scope shows the wave changing shape.

It goes through a `lab~ @color`, a line of its own for sound, with a low-pass filter written in Faust inside it. The knob sets its cutoff, and a slow oscillator of {[:b6 0]} Hz walks the sound between the two ears.
@es
Pulsa ▶: `gendy~` dibuja su onda como un polígono cuyos puntos hacen paseos al azar, así que el sonido deambula alrededor de {[:b1 0]} Hz sin repetirse nunca. El scope muestra cómo cambia la forma de la onda.

Pasa por un `lab~ @color`, una línea propia para el sonido, con un filtro paso bajo escrito en Faust dentro. El knob fija su frecuencia de corte, y un oscilador lento de {[:b6 0]} Hz pasea el sonido entre los dos oídos.
@try.en
Click `@color` to go in: the `inlet~`, the `faust~` and the `outlet~`. Its M, on the box outside, mutes what comes out of it.
@try.es
Haz clic en `@color` para entrar: el `inlet~`, el `faust~` y el `outlet~`. Su M, en la caja de fuera, silencia lo que sale de él.
```kairotic
(box :b1 "gendy~ 82" 40 30)
(box :b2 "scope~ 30" 360 30)
(box :b3 "faust~" 40 140)
(code :b3 "import(\"stdfaust.lib\");\n// a low-pass with a little resonance\ncutoff = hslider(\"cutoff\", 800, 50, 8000, 1) : si.smoo;\nprocess = fi.resonlp(cutoff, 2, 1);")
(box :b4 "knob 100 4000 600 log cutoff" 200 30)
(box :b5 "gain~ 0.5" 40 260)
(box :b6 "osc~ 0.1" 200 300)
(box :b7 "pan~" 40 330)
(box :b8 "dac~" 40 400)
(connect :b1 0 :b2 0)
(connect :b1 0 :b3 0)
(connect :b4 0 :b3 0)
(connect :b3 0 :b5 0)
(connect :b5 0 :b7 0)
(connect :b6 0 :b7 1)
(connect :b7 0 :b8 0)
(connect :b7 1 :b8 1)
(encapsulate "color" [:b3])
```
