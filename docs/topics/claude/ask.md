# A patch that Claude changes | Un patch que Claude cambia
order: 1
classes: knob, osc~, *, gain~, dac~
tutorials: patch-to-code

## A tone to start from | Un tono del que partir
@en
Press ▶: a knob gives an oscillator its pitch, {[:b2 0]} Hz to begin with, softly through a gain of {[:b3 0]}. It sounds without Claude: everything here is boxes and wires.

Now ask for a change. Under **⋯**, open the **Claude** tab, choose *A patch*, leave *change the open patch* checked, and write what you want: «add a voice a fifth above, that follows the knob». Claude reads the patch, answers with the code of its change, checks it, and the change arrives as **one event of the history**, with your request kept as its *why*. It runs on your own Claude: your account, or your own key, kept only in your browser.
@es
Pulsa ▶: un knob da la altura a un oscilador, {[:b2 0]} Hz para empezar, suave a través de una ganancia de {[:b3 0]}. Suena sin Claude: todo aquí son cajas y cables.

Ahora pide un cambio. En **⋯**, abre la pestaña **Claude**, elige *A patch*, deja marcado *change the open patch* y escribe lo que quieres: «añade una voz una quinta arriba, que siga al knob». Claude lee el patch, responde con el código de su cambio, lo comprueba, y el cambio llega como **un evento de la historia**, con tu petición guardada como su *porqué*. Funciona con tu propio Claude: tu cuenta, o tu propia clave, guardada solo en tu navegador.
@try.en
Ask for something the patch cannot do yet, «make it beat slowly»: Claude adds what it needs, and Ctrl+Z takes it away in one step.
@try.es
Pide algo que el patch aún no hace, «que bata despacio»: Claude añade lo que hace falta, y Ctrl+Z lo quita de una vez.
```kairotic
(box :b1 "knob 110 440 220 log" 40 30)
(box :b2 "osc~ 220" 40 150)
(box :b3 "gain~ 0.15" 40 210)
(box :b4 "dac~" 40 270)
(connect :b1 0 :b2 0)
(connect :b2 0 :b3 0)
(connect :b3 0 :b4 0)
(connect :b3 0 :b4 1)
```

## What a change looks like | Cómo es un cambio
@en
This step makes by hand the change the request asks for: a `* 1.5` follows the knob, and a second oscillator sounds a fifth above it. It is what Claude answers with too: boxes and wires, as code you can read, keep or undo. Nothing it makes calls Claude again: the patch plays the same in a release, a room or a phone.

Turn the knob: the two voices move together, a fifth apart.
@es
Este paso hace a mano el cambio que pide la petición: un `* 1.5` sigue al knob, y un segundo oscilador suena una quinta por encima. Es también lo que responde Claude: cajas y cables, como código que se puede leer, guardar o deshacer. Nada de lo que hace vuelve a llamar a Claude: el patch suena igual en un release, una sala o un móvil.

Gira el knob: las dos voces se mueven juntas, a una quinta.
@try.en
In the REPL, `(filter #(= :claude (:via %)) (tx-log))` lists the changes Claude made in this work, each with the request that asked for it in `:why`.
@try.es
En el REPL, `(filter #(= :claude (:via %)) (tx-log))` lista los cambios que Claude ha hecho en esta obra, cada uno con la petición que lo pidió en `:why`.
```kairotic
(box :b5 "* 1.5" 200 120)
(box :b6 "osc~ 330" 200 150)
(connect :b1 0 :b5 0)
(connect :b5 0 :b6 0)
(connect :b6 0 :b3 0)
```
