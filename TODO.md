# TODO

The next concrete work, in the order it should happen, with the reasoning behind
it. The long view is in [ROADMAP.md](ROADMAP.md). Effort is S / M / L and
deliberately pessimistic.

## Now: the converter core (M1)

The unit model and the factors, with the golden tests against the definitions.
It is the whole product: the page is only a form around it, so building the core
first keeps the copy from inventing numbers the code cannot produce (M).

Before writing it, the two open numbers:

- Significant figures. Six is the proposal, since the old site showed long
  strings of digits and that is part of the joke: the answer for a mile is
  1609.344, exact, and printing 1609.3440000000001 is funnier than rounding it
  politely. Decide whether an input with two digits gets two back (S).
- Which units each property keeps. The old site had nine properties and a quick
  lookup table; the table is the place where the everyday units live, so the set
  should be read from the Wayback captures before it is rewritten (S).

## Then: the copy

Written in this project's voice, not transcribed from the archive. The archive is
the source for what the site did, not for its sentences (M). One line to decide
now: whether the footer credits the original author. The proposal is yes, one
short line, with the link, since the idea is theirs and only the code and the text
are new.

## Open decisions

- **The domain.** `unretardit.com` and `unretardit.dev` are unregistered as of
  2026-12-12; `tononretard.com` is still registered, parked, with nothing served
  from it, so it cannot be taken, only bought when it lapses. The default is
  `unretardit.arzaroth.com` on the existing Cloudflare zone, which needs no
  purchase, and a real domain is the option if the joke is worth the 12 EUR (S).
- **The icon.** `icon.svg` at the root, shown as options on the review artifact
  before it becomes the Forgejo avatar and GitHub's social preview (S).
- **Tipping.** The original site asked for a BTC tip. Nothing here asks for
  anything; if a line stays, it points at the project, not at a wallet (S).
