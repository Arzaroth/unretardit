# unretardit

A one-way converter from imperial and US customary units to metric, rendered on the
server with Astro. Start with `brain/BRAIN.md` to find how anything works; `ROADMAP.md`
is the agreed backlog, `TODO.md` the small work and open decisions.

## The brain

`brain/` is the committed knowledge base: architecture, features, decisions,
glossary. It exists so the tool can be understood without reading the source.
Navigate it through `brain/BRAIN.md` and the two `index.md` files rather than
grepping the tree; the `brain` skill has the full routine.

- Keep it true to the code. A change that makes a brain doc wrong fixes that
  doc in the same branch.
- The code wins: if the brain disagrees with reality, correct the brain.
- Parts of the docs describe the design ahead of the code and say so. When a
  milestone builds one, the doc moves from "planned" to describing the code,
  with its `## Sources`.

## The one-way rule

The site converts from imperial and US customary units to metric, and never the
other way. That is the joke, so it is a rule of the product, not a missing
feature:

- A request for reverse conversion is not a feature to build. The page says the
  refusal in the same flat voice as the original site did.
- Units come from the published definitions (SI, NIST), never from a copied
  table. Nothing from tononretard.com's code or text is reused.
- The name carries the joke and is not softened. The copy never applies the word
  to a person.
- The site is plain HTML: no framework, no build-time data fetching, no
  analytics, no ads, no fonts from elsewhere, no cookie banner. A shareable
  result is a URL, so it needs no storage.

## Voice

Deadpan, short sentences, no explanation of the joke. British spellings. No em
dash anywhere, in the copy or in the docs: `tools/no_em_dash.sh` fails CI on one.

## Conventions

- `CHANGELOG.md` `[Unreleased]` gets an entry with every user-facing change; it
  becomes the release notes. `tools/check_release.mjs` runs in CI and refuses a
  released version with no dated section here.
- Node and shellcheck are pinned in `.mise.toml`, and `package.json` carries the
  same floor in `engines`; bump them together.
- Before finishing: `mise run check` (types, the coverage floor, the build,
  shellcheck, the em dash and release checks). CI runs the same on
  GitHub-hosted runners.
- Line coverage stays at or above 98% (`scripts/coverage.sh --check`, a CI job).
  New code comes with tests that keep it there; `scripts/coverage.sh` ranks the
  files with the most uncovered lines.
- Commits are layered, one kind of work each, and every subject starts with the
  branch name in brackets: `[feature/the-converter] feat: ...`. No attribution
  trailers. A branch stays under 150 changed files.
- Releases go through the `release` skill.
