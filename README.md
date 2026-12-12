# unretardit

A converter that takes the imperial and US customary units out of a number and
gives back the metric one. You type the unit nobody should have to use, it gives
back the unit they should. It does not work the other way, and it never will:
that is the joke, and it is the whole feature set.

The site is a remake of [tononretard.com](https://tononretard.com), which the
original author took down. Nothing of its code or its text is kept; the factors
are the published definitions, the copy is written here, and the shape - the
one-way direction, the quick lookup table, the deadpan tone - is what was worth
keeping.

*Unretardit* is the undo: the unit taken off. The name is the joke, so it is not
renamed, and the copy never applies the word to a person.

Status: live at <https://retard.arzaroth.com>. The converter, the page and the
shareable answer URL are built; the plain-text answer and more properties are the
next steps ([ROADMAP.md](ROADMAP.md)).

## Run it

```bash
mise run dev       # the site with live reload on :4321
mise run check     # the gate: types, coverage, build, shellcheck, em dash, release check
npm test           # the unit tests
npm run test:e2e   # the browser suite: desktop, phone, and JavaScript off
scripts/coverage.sh --check   # the same unit tests, lines held at 98%
```

## Documentation

| | |
| - | - |
| [brain/BRAIN.md](brain/BRAIN.md) | The knowledge base, start here, with a find-by-question table |
| [brain/glossary.md](brain/glossary.md) | The project's language: property, factor, increment, quick lookup |
| [brain/decisions.md](brain/decisions.md) | Why it is built this way, including the name |
| [ROADMAP.md](ROADMAP.md) | Milestones, with the decisions taken on each item |
| [TODO.md](TODO.md) | The next work and the open decisions |

## Licence

Dual-licensed: [MIT](LICENSE-MIT) or [WTFPL](LICENSE-WTFPL).

## Development

Commits are layered: mechanical changes first, then behaviour, then tests and
docs for that behaviour, one kind of work per commit, each green on its own.
Every subject starts with the branch name in brackets. Releases go through the
`release` skill, the docs sweep through the `brain` skill, and a finished branch
through `feature-treatment`. The whole project holds 98% line coverage; Astro
templates are not instrumented, so the pages are checked in a browser by the
Playwright suite.
