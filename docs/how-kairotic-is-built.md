# How Kairotic is built

*[Leer en castellano](how-kairotic-is-built.es.md)*

Kairotic is made by a musician and an AI, and I would rather say so plainly than have you find it out
from the commit log.

## Who decides

I am a pianist. Kairotic comes from years of improvising, teaching and thinking about how musicians
work with time, and the questions it asks are musical ones. I have also programmed since I was young, as
an amateur: I have worked a great deal with code in other musical projects and in live coding, I know
SuperCollider, Lisp, Clojure and other languages, and I lean towards the functional ones, towards
recursive processes and immutable data. Many of Kairotic's choices come from there: ClojureScript, the
work as data, the history that is never erased.

The direction of the project — what it is for, what it should become, which ideas go ahead and which
wait — is decided by people, and so far mostly by me. Those decisions are taken in the open, in
[Discussions](https://github.com/bonuoq/kairotic/discussions): each line of work starts there as an idea,
is argued there, and the choices made are written down there. If you want to know why something is
the way it is, that is where to look, and that is where you can change it.

## Who writes the code

Much of the code is written by [Claude Code](https://claude.com/claude-code), Anthropic's coding
assistant. It is not one conversation: there are usually several sessions open at once, each with its
line of work and its discussion. I describe what a study or a component should do and why, we discuss
the design, and Claude writes the code and its tests. When a pull request's tests pass, the session
itself may merge it; I do not review every line first. What I do is try it, play it, and decide whether
it stays. And I usually read the code: to understand how it works and use it better, to watch the steps
by which it moves forward, and to direct the next iteration from there. In the composition engines I
also listen blind to what they write against Bach, and at times another session, one that did not write
that code, reviews the direction and says whether we are on course.

Studies come first, small pages that try one idea, and only what proves itself moves into the app.

You can see this in the history:

- **Up to 0.3.0-alpha,** many commits have Claude as their author. I have not rewritten them: that is how
  the work was done. With the commit that opens 0.3.0-alpha I take on the authorship of all the history
  before it and certify, in the terms of the DCO 1.1, that I have the right to publish it under the MPL-2.0.
- **From 0.3.0-alpha on,** I am the author of every commit and I sign it off, as the
  [DCO](../CONTRIBUTING.md#developer-certificate-of-origin-dco) asks of everyone. The commits Claude
  helped write carry an `Assisted-by: Claude …` line and a `Claude-Session:` link to the session they
  came from.

My part in that code is the design, the direction, the review and the changes I make; I claim no more than that.

Nothing is hidden: the history of the code is the history of those conversations.

## What keeps it sound

- **Tests.** Every change comes with its tests, and my practice is to merge nothing until they pass:
  the app's tests run in a headless browser on pull requests, the studies have their own, and the
  counterpoint and rules engines are checked against known results. When something slips through and
  breaks, fixing it comes first, and a test is added that would have caught it.
- **Small steps.** Work goes through pull requests, one idea at a time, each with its discussion.
- **Open code.** Everything is under the [MPL-2.0](../LICENSE); you can read, run and change all of it.

## Your Claude, not mine

Kairotic lets you work with Claude inside the app — to write components, build patches, answer in a
canon. That Claude is always **yours**: in Kairotic Pages you use your own Anthropic API key, kept in
your browser; inside claude.ai, your own claude.ai account. No Claude account of the project is shared
with the people who use Kairotic, and nothing you do is paid for or seen through mine.

## If you contribute

You are welcome to work the same way, with an AI assistant or without one. Either way the same rules
hold: tests for what you change, a discussion for what changes direction, and your own sign-off on every
commit ([DCO](../CONTRIBUTING.md#developer-certificate-of-origin-dco)) — because whoever submits a change is
responsible for it, whoever typed it.

— Llorenç Prats (in the commits, Bonuoq Pounod)
