# Engines that propose: one contract

*[Leer en castellano](engines.es.md)*

Several parts of Kairotic propose music: a chorale's cadences, an answer to what you play, a voice over a bass. Each
searches in its own way, and should. What they share is **what they say, and how they say it, as data**, so that one
view can show any of them and the musician finds the same things in all: what was chosen, what else was possible, and
why.

This is a guide for starting a new one, or for reading one that exists. It comes from
[Study 91](../studies/91-topoi/), which reads three systems through it without changing their engines (discussions
[#353](https://github.com/bonuoq/kairotic/discussions/353) and
[#731](https://github.com/bonuoq/kairotic/discussions/731)). It is young: the study is the only place that uses it
whole, and it will change as more systems are read.

## Seven questions before you write code

Answer them in the discussion of your line of work, in this order. Each names a piece of the system.

| | Question | Piece | In a chorale |
|---|---|---|---|
| 1 | What does the musician give, that is not touched? | the given | the soprano |
| 2 | What is decided first, and what after? | the ladder | cadences, then the bass, the harmony, the inner voices |
| 3 | Which learnt moulds does it start from, and where are they from? | the topoi | ii6/5–V–I, the Phrygian cadence |
| 4 | How is a mould varied, so that it does not sound canned? | the elaboration | a 4–3, a passing 7th |
| 5 | Which rules refuse or weigh, and which are already in the catalogue? | the rules | no parallel octaves |
| 6 | What does it hear while the music sounds? | the moment (*kairos*) | nothing |
| 7 | How will we know that it goes well? | one question for each piece, and an ear | |

What it leaves behind, the **trace**, answers a question the musician asks later: what was chosen, by whom, and what
else there was.

- Look first for moulds and rules the repository has: `partimento.mjs` in `@kairotic/cac`, the rules of
  `@kairotic/rules` ([Rules](rules.md)).
- Two or three steps are enough to begin. A step never changes what an earlier one decided.
- Not every system has every piece. One with no moulds, or no moment, is fine if it says so.
- *Kairos* is only for what arrives while the music sounds. Not repeating yourself is a rule of style.

## A topos: a learnt mould

```clojure
{:id     :with-65
 :family :cadence
 :holes  [:antepenult :penult :last]
 :when   {:type :authentic :ante-bass :fa :ante-chord :ii :ante-seventh true}
 :asks   [{:step :inner-voices
           :why "the 7th of ii6/5 (do) held in its voice from the chord before, falling to ti"}]
 :source {:book "IJzerman, Harmony, Counterpoint, Partimento" :ref "6.1"}
 :why    "With 6/5 on fa (ii6/5–V–I): Bach's commonest approach to the V (31 % of his authentic cadences)."}
```

- `:id`, `:family`, `:source` and `:why` are always there. The source is a book, a counted corpus or somebody's hand.
- `:holes` names what is left to fill.
- `:when` says what it serves, as tests on facts: a value, `nil` (absent), `:any`, `[:in a b]`, `[:< x]`,
  `[:between a b]`. It is read by `holds`, in `studies/80-answer/kairotic/choose.mjs`.
- `:asks` is what it needs of a later step, with the `:rule` that will see to it, or a `:why` until there is one.
- `:elaborations` names its variants. No system uses it yet.
- The keys of its own domain go beside these: a bass, figures, what to play.

## A claim: a judgement with its why

```clojure
{:claim   :topos/refused
 :rule    :figures
 :by      :engine
 :at      [[:unit 1]]
 :refused true
 :why     "the figures ask for 3"}
```

A claim does **one** thing: it refuses (`:refused true`), costs (`:cost 1.5`, it pushes away) or draws (`:odds 2`,
it attracts). A number that can be dragged must always pull the same way, so what attracts is never called a weight.

## A trace: one entry for each decision

```clojure
{:step   :upper
 :place  {:id "1" :label "1 · C3"}
 :chosen "E4"
 :by     :engine                      ; or :musician
 :why    "the least cost with a way on to the end"
 :remain 2                            ; how many alternatives are left
 :alternatives [{:id "E4" :label "E4" :topos :partimento/thirds :cost 0 :claims [] :futures "40"}
                {:id "E5" :label "E5" :topos :partimento/thirds :cost 0 :claims [] :futures "223"}]
 :refused [{:id "C4" :label "C4" :topos :partimento/thirds :claims [{…}]} …]}
```

- `:chosen` is the id of one of the alternatives, or `nil` when nothing is left.
- `:warning` says which rule a choice of the musician's breaks.
- `:futures`, where the engine can count them, says how many ways on an alternative leaves.

## Six promises

1. **What the musician fixes stays.** If a rule refuses it, it stays with ⚠ and the rule it breaks. If nothing can go
   with it, the rest is left empty and says so; no other rule is broken to fill it.
2. **Never one result alone**: the alternatives, and how many are left.
3. **Everything has its why, and can be switched off.**
4. **The same seed gives the same.**
5. **A proposal is a ghost until it is kept**, and the history keeps who proposed it.
6. **Fixing one place redoes the rest of its step and what lies below**, never what lies above.

An engine that counts exactly keeps the first and the last at little cost: a fixed note is one more rule for the count.

## Trying your system

A system is a plain object (`run` gives a trace):

```js
{ id, title, given, moment, pins,   // moment: null when it hears nothing; pins: whether places can be fixed
  topoi,
  run({ off, pins, seed, odds }) }  // topos ids switched off · {place: id} · a number · {topos id: n}
```

`studies/91-topoi/kairotic/contract.mjs` checks it, whatever its engine (it is Clojure, `engine/contract.cljc`, compiled):

- `problems(topoi)` and `traceProblems(trace)` say in sentences what is missing.
- `matching(topoi, facts)` finds the topoi that serve; `whyNot(when, facts)` says why one does not.
- `promises(system)` tries the promises and says which are kept, which are not yet, and which do not apply. The fifth
  is not tried: a study writes no history.

To read an engine that exists, write only the translation and leave the engine as it is. Test that it chooses what it
chose before: that is what makes the reading worth trusting. The three that are read are the examples to follow:

| System | Translation | What it is good to look at for |
|---|---|---|
| A chorale's cadences ([Study 89](../studies/89-elaboration/)) | `chorale.mjs` | many rules, counted costs |
| The live answer ([Study 80](../studies/80-answer/)) | `answer.mjs` | a moment, odds, a seed |
| A partimento (`@kairotic/cac`, `@kairotic/rules`) | `schemata.mjs` | two steps, an exact count, fixing a note |

The first engine written on this contract from the start, with no translation, is [Study 93](../studies/93-tetrachord/):
a voice for a descending tetrachord, on four levels, drawn as a tree of what can be chosen; its styles recommend, and do
not take away what they do not recommend.

Both ladders, a chorale's and the tetrachord's, are gone down by one core (Study 89's `core.mjs`, `solve`): it gives each
step what the ones above chose, and lets none change it. A step either lists its places and their candidates, judged one
place after another, or brings its own `:search`, for what cannot be chosen without looking to the end. `told` says the
first kind's trace in the common form; a search writes its own in it already.

Engines stay in `.mjs`, or in `.cljc` compiled to it, never interpreted in the page; moulds and styles are data. The
contract and Studies 89 and 93 are Clojure in `engine/`, compiled by Squint to a `kairotic/*.mjs` that is kept in the
repository: `node studies/NN-name/tools/compile.mjs` after a change (one build for all of them,
`studies/_shared/compile.mjs`), and CI checks that what is kept is what the source compiles to.

Not everything that shows variants is such a system: the variants of a `faust~` box judge nothing, and need none of this.
