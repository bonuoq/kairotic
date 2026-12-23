# A first Faust box | Una primera caja Faust
track: faust
order: 1

## Faust inside the patch | Faust dentro del patch
@en
[Faust](https://faust.grame.fr) is a language for sound processing: a few lines describe a synthesizer or an effect, and Kairotic compiles them in the page itself (WebAssembly, no installs). A `faust~` box holds that code: its `process` is what it sounds.

Here, a sawtooth through a low-pass filter. `hslider("freq", 220, 50, 2000, 1)` is a parameter: a slider with a name, a default, a range and a step. Every parameter of the code is a parameter of the box.

Put on headphones or turn the volume down a little: there will be sound.
@es
[Faust](https://faust.grame.fr) es un lenguaje para procesar sonido: unas pocas líneas describen un sintetizador o un efecto, y Kairotic las compila en la propia página (WebAssembly, sin instalar nada). Una caja `faust~` guarda ese código: su `process` es lo que suena.

Aquí, un diente de sierra a través de un filtro paso bajo. `hslider("freq", 220, 50, 2000, 1)` es un parámetro: un deslizador con nombre, valor por defecto, rango y paso. Cada parámetro del código es un parámetro de la caja.

Ponte auriculares o baja un poco el volumen: habrá sonido.
@try.en
Press ▶. Open the faust~'s code with **{ }** in its header (or select it and press ⌘/Ctrl+↓), change 1200 and apply with Ctrl+Enter: the filter opens.
@try.es
Pulsa ▶. Abre el código del faust~ con **{ }** en su cabecera (o selecciónalo y pulsa ⌘/Ctrl+↓), cambia 1200 y aplícalo con Ctrl+Enter: el filtro se abre.
```kairotic
(box :b1 "faust~" 40 30)
(box :b2 "dac~" 40 200)
(connect :b1 0 :b2 0)
(connect :b1 0 :b2 1)
(code :b1 "import(\"stdfaust.lib\");\nf = hslider(\"freq\", 220, 50, 2000, 1);\nprocess = os.sawtooth(f) * 0.1 : fi.lowpass(2, 1200);")
```

## A parameter from the patch | Un parámetro desde el patch
@en
A parameter can be moved from outside: the left inlet of a `faust~` takes `[:freq 440]`, a list with the parameter's name and its value.

A `knob` with a name sends exactly that. `knob 50 2000 220 log freq` goes from 50 to 2000, starts at 220, travels in equal steps of pitch (`log`) and sends `[:freq v]`.
@es
Un parámetro se puede mover desde fuera: la entrada izquierda de un `faust~` acepta `[:freq 440]`, una lista con el nombre del parámetro y su valor.

Un `knob` con nombre envía exactamente eso. `knob 50 2000 220 log freq` va de 50 a 2000, empieza en 220, recorre el rango en pasos iguales de altura (`log`) y envía `[:freq v]`.
@try.en
With the engine running, drag the knob up and down (⇧ for finer steps). When you let go, its value stays in the box's text.
@try.es
Con el motor en marcha, arrastra el knob arriba y abajo (⇧ para pasos más finos). Al soltarlo, su valor queda en el texto de la caja.
```kairotic
(box :b3 "knob 50 2000 220 log freq" 340 30)
(connect :b3 0 :b1 0)
```

## Faust's own elements | Los elementos de Faust
@en
The code of a `faust~` is also a patch: **{ }** in its header opens its code window beside a patch of Faust's own elements (`os.sawtooth`, `fi.lowpass`, `*`…), one box each, wired as the code composes them (`:` in series, `,` in parallel).

Both are the same thing: change a wire or an argument in that patch and the code is rewritten; change the code and the patch follows. **Patch**, in the window's bar, hides it.
@es
El código de un `faust~` también es un patch: **{ }** en su cabecera abre su ventana de código junto a un patch de los elementos propios de Faust (`os.sawtooth`, `fi.lowpass`, `*`…), una caja cada uno, conectados como el código los compone (`:` en serie, `,` en paralelo).

Los dos son lo mismo: cambia un cable o un argumento en ese patch y el código se reescribe; cambia el código y el patch le sigue. **Patch**, en la barra de la ventana, lo oculta.
@try.en
Open the faust~ with **{ }**. In its patch, change the 1200 of fi.lowpass and look at the code.
@try.es
Abre el faust~ con **{ }**. En su patch, cambia el 1200 de fi.lowpass y mira el código.

## Polyphonic: a keyboard | Polifónico: un teclado
keep: :b2
@en
With `declare options "[nvoices:8]"` the source is one voice: its `freq`, `gain` and `gate` are set note by note by Faust's own allocator, for up to 8 notes at once. It takes Hz on the left and voice ids on the right, as `synth~` does; `[:gain v]` is the velocity of the next notes.

A `keyboard` sends all three: the Hz (outlet 0), the voice ids (outlet 1) and the velocity (outlet 3).
@es
Con `declare options "[nvoices:8]"` el código es una voz: su `freq`, su `gain` y su `gate` los fija nota a nota el propio asignador de Faust, hasta 8 notas a la vez. Recibe los Hz a la izquierda y los ids de voz a la derecha, como `synth~`; `[:gain v]` es la intensidad de las notas siguientes.

Un `keyboard` envía las tres cosas: los Hz (salida 0), los ids de voz (salida 1) y la intensidad (salida 3).
@try.en
Press ▶ and play a chord (⇧-click several keys): every key is a voice. Touch lower on the keys to play louder.
@try.es
Pulsa ▶ y toca un acorde (⇧+clic en varias teclas): cada tecla es una voz. Toca más abajo en las teclas para tocar más fuerte.
```kairotic
(box :b4 "faust~" 40 30)
(code :b4 "import(\"stdfaust.lib\");\ndeclare options \"[nvoices:8]\";\nfreq = hslider(\"freq\", 440, 40, 4000, 0.01);\ngain = hslider(\"gain\", 0.8, 0, 1, 0.01);\ngate = button(\"gate\");\ncutoff = hslider(\"cutoff\", 2400, 200, 8000, 1);\nprocess = os.sawtooth(freq) * gain * en.adsr(0.01, 0.2, 0.6, 0.6, gate) * 0.12 : fi.lowpass(2, cutoff);")
(box :b5 "keyboard" 340 30)
(connect :b5 0 :b4 0)
(connect :b5 1 :b4 1)
(connect :b5 3 :b4 0)
(connect :b4 0 :b2 0)
(connect :b4 0 :b2 1)
```
