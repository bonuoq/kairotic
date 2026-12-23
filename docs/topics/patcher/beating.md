# Two tones that beat | Dos tonos que baten
order: 1
classes: knob, osc~, *, gain~, dac~, presets
tutorials: patch-to-code, presets
works: drone

## Two oscillators, almost together | Dos osciladores, casi juntos
@en
Press ▶: two oscillators play almost the same pitch, and you hear them **beat**, a slow pulse in the loudness. The knob gives the first its pitch; the second is {[:b3 0]} times higher, so the two drift in and out of phase.

Drag that number here in the text: at 1 the beating stops, at 1.05 it is fast and rough. The gain is {[:b5 0]}: a tone that never stops is better soft.
@es
Pulsa ▶: dos osciladores tocan casi la misma altura y se oye cómo **baten**, un pulso lento en la intensidad. El knob da la altura al primero; el segundo está {[:b3 0]} veces más arriba, así que los dos entran y salen de fase.

Arrastra ese número aquí en el texto: en 1 el batido se para, en 1.05 es rápido y áspero. La ganancia es {[:b5 0]}: un tono que no para suena mejor suave.
@try.en
Turn the knob: the beating is slower for low pitches, because the distance between them in Hz is smaller.
@try.es
Gira el knob: el batido es más lento en las alturas graves, porque la distancia entre ellas en Hz es menor.
```kairotic
(box :b1 "knob 60 440 110 log" 40 30)
(box :b2 "osc~ 110" 40 150)
(box :b3 "* 1.02" 200 120)
(box :b4 "osc~ 111" 200 150)
(box :b5 "gain~ 0.2" 40 210)
(box :b6 "dac~" 40 270)
(connect :b1 0 :b2 0)
(connect :b1 0 :b3 0)
(connect :b3 0 :b4 0)
(connect :b2 0 :b5 0)
(connect :b4 0 :b5 0)
(connect :b5 0 :b6 0)
(connect :b5 0 :b6 1)
```

## Two states to go back to | Dos estados a los que volver
@en
A state of the patch can be kept: `(snapshot "calm")` keeps every value as it is now. Here two are kept, *calm* and *rough*, and a `presets` box goes back to one of them with a message: `1` or `2`.

Click the messages. The values jump, and the history keeps each jump as one event.
@es
Un estado del patch se puede guardar: `(snapshot "calm")` guarda cada valor tal como está. Aquí se guardan dos, *calm* (calma) y *rough* (áspero), y una caja `presets` vuelve a uno de ellos con un mensaje: `1` o `2`.

Haz clic en los mensajes. Los valores saltan, y la historia guarda cada salto como un evento.
```kairotic
(snapshot "calm")
(text! :b1 "knob 60 440 70 log")
(text! :b3 "* 1.06")
(snapshot "rough")
(box :b7 "msg 1" 400 30)
(box :b8 "msg 2" 460 30)
(box :b9 "presets" 400 80)
(connect :b7 0 :b9 0)
(connect :b8 0 :b9 0)
```
