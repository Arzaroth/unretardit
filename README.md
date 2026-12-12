# unretardit

Turns imperial and US customary units into metric. You type a value and pick the unit, and the
answer appears as you type. It does not go the other way.

The site is a remake of [tononretard.com](https://tononretard.com). The factors come from published
definitions, the code and the copy are new, and the idea is the original author's.

_Unretardit_ is the undo: the unit taken off. The name is the joke. The copy never applies the word
to a person.

Status: live at <https://retard.arzaroth.com>. The converter, the page with its two rules, the
metric output, the shareable answer URL and the plain answer for terminals are built. Next: more
properties ([ROADMAP.md](ROADMAP.md)).

An answer is a link, and a terminal gets the number alone:

```bash
$ curl https://retard.arzaroth.com/length/mi/26.2/km
42.1648128
```

## Run it

```bash
mise run dev       # the site with live reload on :4321
mise run check     # types, coverage, build, shellcheck, em dash and release checks
npm test           # the unit tests
npm run test:e2e   # the browser suite: desktop, phone and JavaScript off
scripts/coverage.sh --check   # the unit tests, with the 98% line floor
```

## Documentation

| | |
| - | - |
| [brain/BRAIN.md](brain/BRAIN.md) | The knowledge base, with a find-by-question table |
| [brain/glossary.md](brain/glossary.md) | The project's words: property, factor, increment, quick lookup |
| [brain/decisions.md](brain/decisions.md) | Why it is built this way, including the name |
| [ROADMAP.md](ROADMAP.md) | Milestones and the decisions taken on each |
| [TODO.md](TODO.md) | The next work and open decisions |

## Licence

Dual-licensed: [MIT](LICENSE-MIT) or [WTFPL](LICENSE-WTFPL).

The two typefaces are not ours. IM Fell Double Pica (Igino Marini) and Sofia Sans Semi Condensed
(Lettersoup) are under the SIL Open Font License 1.1, and the site serves them from its own origin.

## Development

Each commit does one kind of work, in this order: mechanical changes, behaviour, then tests and
docs. Every subject starts with the branch name in brackets. Releases go through the `release`
skill, docs through the `brain` skill and a finished branch through `feature-treatment`.

Line coverage stays at or above 98%. Astro templates are not measured by vitest, so Playwright
checks the pages instead.
