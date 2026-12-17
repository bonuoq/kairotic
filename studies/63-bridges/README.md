# Study 63 · bridges

The outer voices for the chorale test: the bass under a given soprano (`kairotic/under.mjs`, the bridge: an exact
lattice over key, bass and chord), and the eighths over four voices in quarters (`kairotic/diminish.mjs`). Study 76
realizes the inner voices over them (its copies of both files are kept in step). Discussion: #353.

## The engine of this cycle

The engine of this cycle (#353, its closing) is `main` after #653 (commit `1c272691`), as `docs/chorale-cycle.md`
names it: #651 set the bridge's defaults below, #652 mended the phrases' phase and #653 added the quarters-only deck.
The bridge's part of it, with these defaults in the continuo mode:

| on | value | step | matched to his, how |
|---|---|---|---|
| `UNDER_HEIGHT` (seven bands) | `under.mjs` | 2 | exact expectations, jointly with the moves and the tilt (#601, #604, #623) |
| `UNDER_MOVES` (step, 3rd, wider) | | 2 | same |
| `UNDER_TILT` (height by the phrase's thirds) | −0.268 | 2 | same (#623) |
| `UNDER_SEVENTHS` (how a 7th comes) | | 3 | exact expectations (#606) |
| the refusals: soprano out of the key, the leading tone doubled, outer octaves (`outerFromRules`) | | 5 | catalogue predicates (#609, #612) |
| `BASS_RUB` | 1 (none) | 4 | |

| off, its code kept | pass | why off |
|---|---|---|
| `UNDER_SHAPE` (sixteen draws, one kept by the whole line) | `weights: UNDER_SHAPE` and its moves | the deck for #634: the engine before it preferred 15 of 21 |
| `cad3` (`CADENCE3`, the cadence's three quarters given the soprano's) | `weights: { cad3: UNDER_CAD3 }` | `deck-sc`: 3 / 3 / 2; matches the cadence's bits, not the V of two quarters |
| `SUSPEND` (suspensions in the eighths) | `suspend: SUSPEND_MATCHED` | `deck-sc`: main, with them, chosen 0 of 4 |
| `UNDER_CADENCE` (the cadence table by root) | `weights: { cadenceTable: UNDER_CADENCE }` | never heard |

## Branches left, not merged

| branch | what it tried | what it showed |
|---|---|---|
| `metre` | weights by beat (root-position I and V, the bass repeated, the chord changed, the octave landing; `repOpen`), matched exactly | matched, but the V of two quarters 7.3 → 8.3 %; the bass held across the bar is at his rate on whole sets — the kind over it differs (`tools/bass-across-bar.mjs`) |
| `bass-end` | the close's own register (`closeV`, `closeI`) | the slope near his, the last note still the phrase's top 23 % (his 2) in V–I closes |
| `bass-onward` | the bass's last direction in the state | the exact match ran out of memory (the lattice tripled) |
| `bass-direction` | step / 3rd / wider up and down, unary | the screen no better |
| `seventh-kinds`, `sevenths-asks` | weights on the 7th's kind (m7 in minor, dominant, held) | matching what the bridge asks lowered what sounds (#598's lesson again) |
| `diminish-rubs` | the bass's off-beat note against the soprano | no better heard; `BASS_RUB` left at 1 |

## Tools (`tools/`), one line each

| tool | reads | by |
|---|---|---|
| `bass-contour.mjs` | the bass's shape over the phrase: the close up a 4th or down a 5th, first and last note, height by thirds, slope | the bridge's draws (`REAL=1`: Study 76's realize) |
| `bass-close.mjs` | the last note by kind of close: the phrase's highest or lowest, reached by a rise | the bridge's draws |
| `bass-ends.mjs` | where the bridge ends off `phrases.json`'s cadence key | the bridge's draws |
| `bass-across-bar.mjs` | his bass held from a weak beat into a strong one, by what stands over it | `phrases.json` |
| `suspensions-where.mjs` | where he writes a suspension: beat, interval, bass degree, voice, resolution, place | his `lines` |
| `suspensions.mjs` | suspensions by voice and beat, ours against his | Study 76's realize and `eighthsOf` |
| `sevenths-sounded.mjs` | 7ths by how they come: asked, sounded, read as his (`chordOf`) | Study 76's realize with its probe |
| `cadence-measure.mjs` | the cadence's bits under his table; his own reached | the bridge, exactly |
| `cadence3-table.mjs` | writes `kairotic/cadence3-tables.mjs` | `phrases.json`, not held out |
| `under-tables.mjs`, `diminution-tables.mjs` | write the tables the bridge and `diminish` draw by | `phrases.json` |
| `under-measure.mjs`, `diminution-measure.mjs` | the bridge's bass and the eighths against his | held-out phrases |
| `under-learn.mjs`, `diminution-learn.mjs` | fit weights along the exact gradient | tuning chorales |
| `bridges.mjs`, `merge.mjs` | the outer voices for the whole corpus, in shards | |

Held out: chorales whose number is a multiple of 5. Tuning: ≡ 1 mod 5. His rates are quoted over all his phrases.

## The 4–3: written up, not built (the next engine's first requirement)

Counted by `tools/suspensions-where.mjs` over all 2271 phrases with lines: 1995 suspensions in the upper voices (12.7 a
100 quarters), 187 in the bass (2–3).

- **Interval over the bass:** a 4th (4–3) 43 %, a 9th (9–8) 28 %, a 7th (7–6) 30 %.
- **Over which bass:** the cadence key's 5 37 %, its 1 17 %, its 4 12 %, its 2 11 %.
- **The bass moves onto the beat** 97 %: the suspension is held over a new bass, not over a held one.
- **Voice:** the alto 60 %, the tenor 28 %, the soprano 11 %.
- **Beat:** strong 54 %, weak 46 %.
- **Resolved:** on the eighth 64 %, on the next quarter 36 %.
- **Place:** in the last three quarters 52 %.
- **The 4–3 over the V:** 88 % at the close. It is on a strong beat 59 %, the bass arriving on the V.

So what each stage has to know:
- **The bridge** has to be able to choose, at the close, a V whose first quarter is "x" (`BACH_CADENCE_STEPS`' `7:x 7:5/3`, 71 of his 1078 5–5 approaches; `7:x 7:7` 30). It needs a chord before it with the tonic in an upper voice (the preparation), and the V on the next quarter or eighth with the 3rd (the resolution).
- **The voices** have to place the held tonic in one voice, the alto first, and not double the resolution.
- **The eighths** have to keep it: hold over the beat, resolve on the eighth or carry to the next quarter.

Today no one stage sees all three. In the elaboration engine it is one figure, written where the V is.
