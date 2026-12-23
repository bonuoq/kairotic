# Five over eight | Cinco sobre ocho
order: 1
classes: pbind, player, euclid, necklace, synth~
tutorials: patterns
works: tresillo

## A rhythm spread evenly | Un ritmo repartido por igual
@en
Press ▶: a pattern plays {[:b4 0]} notes spread as evenly as they can be over {[:b4 1]} pulses. It is the Euclidean rhythm, and with 3 in 8 it is the *tresillo*. The pattern says it with `#pat/euclid [3 8]`; the box `euclid` draws the same rhythm on a circle, as a `necklace`.

Drag the two numbers in the text: the circle follows. 5 in 8 is the *cinquillo*, 7 in 12 a bell pattern of West Africa. The player plays at {[:b6 0]} beats a minute.
@es
Pulsa ▶: un pattern toca {[:b4 0]} notas repartidas tan por igual como se pueda sobre {[:b4 1]} pulsos. Es el ritmo euclídeo, y con 3 en 8 es el *tresillo*. El pattern lo dice con `#pat/euclid [3 8]`; la caja `euclid` dibuja el mismo ritmo sobre un círculo, como un `necklace`.

Arrastra los dos números del texto: el círculo lo sigue. 5 en 8 es el *cinquillo*, 7 en 12 un patrón de campana de África occidental. El player toca a {[:b6 0]} pulsos por minuto.
@try.en
Open the code of the pbind with { } and write `#pat/euclid [5 8]`: the pattern now plays what the circle shows.
@try.es
Abre el código del pbind con { } y escribe `#pat/euclid [5 8]`: el pattern toca ahora lo que muestra el círculo.
```kairotic
(box :b1 "pbind 7 loop" 40 30)
(code :b1 "{:degree [0 2 4 7]\n :dur #pat/euclid [3 8]}")
(box :b2 "loadbang" 400 30)
(box :b3 "msg :bang" 500 30)
(box :b4 "euclid 3 8" 400 80)
(box :b5 "necklace" 400 130)
(box :b6 "player 110" 40 180)
(box :b7 "msg :start" 40 130)
(box :b8 "msg :stop" 150 130)
(box :b9 "synth~" 40 240)
(box :b10 "gain~ 0.4" 40 300)
(box :b11 "dac~" 40 360)
(connect :b2 0 :b4 0)
(connect :b2 0 :b7 0)
(connect :b3 0 :b4 0)
(connect :b4 0 :b5 0)
(connect :b1 0 :b6 1)
(connect :b7 0 :b6 0)
(connect :b8 0 :b6 0)
(connect :b6 0 :b9 0)
(connect :b6 1 :b9 1)
(connect :b9 0 :b10 0)
(connect :b10 0 :b11 0)
(connect :b10 0 :b11 1)
```
