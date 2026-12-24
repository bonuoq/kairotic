# Every change is in the history | Cada cambio está en la historia
order: 1
classes: osc~, gain~, dac~
tutorials: patch-to-code

## One tone, and its history | Un tono, y su historia
@en
Press ▶: one oscillator at {[:b1 0]} Hz, softly, through a gain of {[:b2 0]}. Drag the frequency here in the text and let go: the new value is one event, and the **History** tab, in the dock under the work, has one more point.

Every gesture is written so: a box, a wire, a value. The work at each point is the events up to there, so **Ctrl+Z** goes back one, and a click on any point of the history goes back to it.
@es
Pulsa ▶: un oscilador a {[:b1 0]} Hz, suave, a través de una ganancia de {[:b2 0]}. Arrastra la frecuencia aquí en el texto y suéltala: el valor nuevo es un evento, y la pestaña **Historia**, en el panel bajo la obra, tiene un punto más.

Cada gesto se escribe así: una caja, un cable, un valor. La obra en cada punto son los eventos hasta ahí, así que **Ctrl+Z** retrocede uno, y un clic en cualquier punto de la historia vuelve a él.
@try.en
Drag the number three times, then press Ctrl+Z three times: you hear the way back.
@try.es
Arrastra el número tres veces y pulsa Ctrl+Z tres veces: oyes el camino de vuelta.
```kairotic
(box :b1 "osc~ 220" 40 30)
(box :b2 "gain~ 0.1" 40 80)
(box :b3 "dac~" 40 130)
(connect :b1 0 :b2 0)
(connect :b2 0 :b3 0)
(connect :b2 0 :b3 1)
```

## A point to come back to, and a branch | Un punto al que volver, y una rama
@en
`(snapshot "low")` keeps a point of the history with a name, drawn as a square; then the tone goes up a fifth, to 330 Hz. Click the square: 220 sounds again.

Change something there, and the history **branches**: the way you had taken is kept beside the new one, and nothing is lost.
@es
`(snapshot "low")` guarda un punto de la historia con nombre, dibujado como un cuadrado; luego el tono sube una quinta, a 330 Hz. Haz clic en el cuadrado: vuelve a sonar 220.

Cambia algo ahí, y la historia **se ramifica**: el camino que habías tomado se queda al lado del nuevo, y no se pierde nada.
@try.en
In the REPL, `(history-of :b1)` gives the facts of the oscillator, oldest first: each text it has had, and when.
@try.es
En el REPL, `(history-of :b1)` da los hechos del oscilador, del más antiguo al más nuevo: cada texto que ha tenido, y cuándo.
```kairotic
(snapshot "low")
(text! :b1 "osc~ 330")
```
