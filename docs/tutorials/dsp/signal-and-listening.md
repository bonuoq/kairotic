# Signals: making and listening | Señales: hacer y escuchar
track: dsp
order: 1

## A wave you can see | Una onda que se ve
@en
A signal is sound as numbers: 48 000 values per second. `osc~ 220` makes a sine wave at 220 Hz, `gain~ 0.2` sets its level and `dac~` sends it to the sound card, one inlet per channel.

`scope~` draws the same signal as an oscilloscope does. Classes with a ~ work with signals; the others with messages.

Put on headphones or turn the volume down a little: there will be sound.
@es
Una señal es sonido hecho números: 48 000 valores por segundo. `osc~ 220` hace una onda sinusoidal a 220 Hz, `gain~ 0.2` fija su nivel y `dac~` la envía a la tarjeta de sonido, una entrada por canal.

`scope~` dibuja esa misma señal como lo hace un osciloscopio. Las clases con ~ trabajan con señales; las demás, con mensajes.

Ponte auriculares o baja un poco el volumen: habrá sonido.
@try.en
Press ▶: the sine wave stands still in the scope. Drag over the scope to zoom.
@try.es
Pulsa ▶: la onda sinusoidal se queda quieta en el osciloscopio. Arrastra sobre él para hacer zoom.
```kairotic
(box :b1 "osc~ 220" 40 30)
(box :b2 "gain~ 0.2" 40 90)
(box :b3 "dac~" 40 150)
(box :b4 "scope~ 20" 220 30)
(connect :b1 0 :b2 0)
(connect :b2 0 :b3 0)
(connect :b2 0 :b3 1)
(connect :b1 0 :b4 0)
```

## An envelope | Una envolvente
keep: :b3
@en
A note is not a constant level: it attacks, decays, sustains and releases. `adsr~ 10 300 0 400` is that shape (in milliseconds, and the sustain level): a bang opens and closes its gate, and its signal, into the right inlet of a `gain~`, is the level of the oscillator.

With sustain 0 the note dies by itself, as a plucked string does.
@es
Una nota no es un nivel constante: ataca, decae, se sostiene y se apaga. `adsr~ 10 300 0 400` es esa forma (en milisegundos, y el nivel de sostenimiento): un bang abre y cierra su puerta, y su señal, en la entrada derecha de un `gain~`, es el nivel del oscilador.

Con el sostenimiento a 0 la nota se apaga sola, como una cuerda pulsada.
@try.en
With the engine running, click the bang: a plucked note. Drag over the envelope to make it longer.
@try.es
Con el motor en marcha, haz clic en el bang: una nota pulsada. Arrastra sobre la envolvente para hacerla más larga.
```kairotic
(box :b5 "bang" 220 30)
(box :b6 "adsr~ 10 300 0 400" 220 70)
(box :b7 "osc~ 440" 40 30)
(box :b8 "gain~ 0" 40 90)
(connect :b5 0 :b6 0)
(connect :b6 0 :b8 1)
(connect :b7 0 :b8 0)
(connect :b8 0 :b3 0)
(connect :b8 0 :b3 1)
```

## Listening: descriptors | Escuchar: descriptores
keep:
@en
The other way round: from a signal to messages. `adc~ 1` is the microphone; `features~` measures it every few milliseconds (`rms`, its level; `centroid`, its brightness), `chroma~` says which pitch classes sound and `onset~` marks each attack.

`monitor` draws all of it over the last seconds, one lane per inlet. These messages can move anything in the patch: a gain, a filter, a pattern, an agent.
@es
Al revés: de una señal a mensajes. `adc~ 1` es el micrófono; `features~` lo mide cada pocos milisegundos (`rms`, su nivel; `centroid`, su brillo), `chroma~` dice qué clases de altura suenan y `onset~` marca cada ataque.

`monitor` lo dibuja todo sobre los últimos segundos, una franja por entrada. Estos mensajes pueden mover cualquier cosa del patch: una ganancia, un filtro, un pattern, un agente.
@try.en
Press ▶ and allow the microphone: speak, then sing a long note. The centroid falls, the chroma settles on one row and each syllable leaves a mark.
@try.es
Pulsa ▶ y permite el micrófono: habla y luego canta una nota larga. El centroide baja, el chroma se asienta en una fila y cada sílaba deja una marca.
```kairotic
(box :b9 "adc~ 1" 40 30)
(box :b10 "features~ 20 rms centroid" 40 90)
(box :b11 "chroma~" 260 90)
(box :b12 "onset~" 460 90)
(box :b13 "monitor 6 rms centroid chroma onset" 40 180)
(connect :b9 0 :b10 0)
(connect :b9 0 :b11 0)
(connect :b9 0 :b12 0)
(connect :b10 0 :b13 0)
(connect :b10 1 :b13 1)
(connect :b11 0 :b13 2)
(connect :b12 0 :b13 3)
```
