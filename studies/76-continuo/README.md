# Study 76 · continuo

The inner voices over a figured bass: Study 63's bridge writes the bass and its figures under Bach's soprano
(`@kairotic/rules`' `continuo.mjs` tables), and the voices realize it (`kairotic/realize.mjs`, bach-4 with the figures
as a wish; the eighths by `diminish.mjs`, `eighthsOf`). Its copies of `rules.mjs` and `continuo.mjs` are kept in step with
`packages/rules/assets/`. Discussion: #353.

Every count below runs on the held-out phrases (chorales whose number is a multiple of 5), the engine as it stands, from
the repository root; the screen's draw is `rng(300 + i)`, its eighths `rng(900 + i)`.

## Tools (`tools/`), one line each

| tool | reads | by |
|---|---|---|
| `screen.mjs` | how often a pair model tells Bach's phrase from ours, and which measures it leans on (5-fold by chorale) | `realize` with its eighths, the measures of both |
| `failures.mjs` | which rule ends a phrase the voices cannot realize, and how often it realizes within k draws | the voices' states at the first unit none reaches |
| `line-shapes.mjs` | each of alto, tenor and bass as a line: runs, turns, where the highest and lowest fall, the range | the heard line (eighths in, repeats merged), ours and his |
| `lines-excess.mjs` | the pairs of consecutive moves ours makes more often than his, and the bits they cost | the judge of lines (`line.mjs`) |
| `diminutions.mjs` | each off-beat note: chord tone or not, how reached and left, its figure, its consonance with the bass | `eighthsOf` against his `lines` |
| `accented.mjs` | the accented dissonances (suspension, accented passing, neighbour, appoggiatura), by beat and voice; the final V's 7th | the same |
| `chromatic.mjs` | the chromatic eighths by class: led to the next chord, in the next key, neither | the same |
| `cadence-approach.mjs` | the three quarters before the final chord: chromatic notes and steps, augmented 2nds, tritone and wide leaps, notes held over the V, eighths, unisons; the bass's formula | the quarters, ours and his |
| `cadences.mjs` | one count of the cadences, in bits, and with answer files how often Bach writes ours for that ending | `under.mjs`'s `cadenceLabel`/`cadenceCost`, `chordOf` |
| `metric-gravity.mjs` | the harmony against the bar by strong and weak beat (the chord changes, the bass moves, root-position I and V, 6/4s and 7ths), and what it does under the soprano's and the bass's patterns (a repeated note, an octave leap, a falling line) | `phrases.json`'s `strong` (the mended phase, #652) |
| `weak-dissonance.mjs` | the 7ths and 2nds over the bass on the beats, by metric place and kind (held, passing, struck) | the quarters, ours and his |
| `dropped.mjs` | the 3rds and 7ths the bridge asks and the voices leave out: could a live voicing have sounded them | the voices' states at that quarter |
| `dropped-sevenths.mjs` | the held and weak-passing 7ths dropped, and which of bach-4's costs made the chosen voicing cheaper | `seventhClass`, bach-4's cost parts |

7ths by how they come (asked, sounded, read as his) are counted by Study 63's `tools/sevenths-sounded.mjs`.
