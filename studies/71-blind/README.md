# Study 71 · blind

Blind listening to whole chorale phrases: Bach's against ours (Study 76's realize over Study 63's bridge), or ours
against ours with one thing changed. Every deck is drawn once and kept (`studies/_shared/chorales/deck*.json`), so every
listener hears the same trials; the page records each answer with what was heard (whole, a passage, a voice) and why.
Discussion: #353.

## Tools (`tools/`), one line each

| tool | reads | by |
|---|---|---|
| `deck.mjs` | writes `deck.json`: the first decks, the bridge's realizations against Bach's | `phrases.json`, `bridges.json` |
| `deck-continuo.mjs` | writes the continuo decks, one set each (`strategies`, `eighths`, … `versus`, `versus-bass`, `solo`, `quarters`) | Study 76's `realize` and `diminish`, Bach's phrase reduced as the set asks (`bachOf`) |
| `deck-weights.mjs` | writes the weights decks: main against one weight off, the same randomness, each pair with what changed (`changes`) | Study 76's `realize` with the weight passed; `deck-weights`, `deck-shape`, `deck-sc`, `deck-passing` |
| `weights-answers.mjs` | the answers to a weights deck by feature, and per change counted whether the side preferred had less of it | an answers file and its deck's `changes` |
| `versus-beats.mjs` | the on-beat 2nds and 7ths by class (suspension, passing, neighbour, …) on both arms of a versus deck, and the side preferred | an answers file and `deck-versus.json` |

## The decks of the cycle that closed with #353

| deck | what is against what | heard |
|---|---|---|
| `deck-versus` | the engine of 4 December against main, no Bach | main 16 to 8 |
| `deck-versus-bass` | the bass alone, before #623's tilt against after | no preference; the falling bass chosen 14 of 15 |
| `deck-weights` | main against sevenths, the bass's moves, the eighths off | main 13, off 4, no difference 7 |
| `deck-shape` | before #634 against after | before preferred 15 of 21 (`UNDER_SHAPE` off) |
| `deck-sc` | the suspensions on, `cad3` on, against main | 0 / 4 / 4 and 3 / 3 / 2: both left off |
| `deck-passing` | `figures.weakPass` −1 against main | main 5, it 1, 2 no difference: left off |
| `deck-quarters` | the engine of the cycle against Bach, no eighths on either side (mended phase, #652) | to be heard: the baseline for the next engine |
