# Decisions

Non-obvious choices, and why. Vocabulary follows [glossary.md](glossary.md).

## The name

**Unretardit**, not `tononretard`. It is the undo of the joke rather than a
restatement of it: the unit is taken off. It is free locally, on
`Arzaroth/unretardit` on Forgejo and GitHub, and on npm, which the alternatives
were not: `tononretard` would have been a fork of a domain nobody owns any more,
and a softened name would have lost the point. The name is not softened, and the
copy never applies the word to a person.

*Sources*: `README.md`, the family rule in `~/.config/skills/new-repo/config.md`.

## The licence

**MIT or WTFPL**, the pair the other projects use. The original site was CC
BY-NC-SA 4.0, which is noncommercial and share-alike, so a derivative of its text
or code could not be MIT. Nothing here is a derivative: the factors are published
definitions, the code and the copy are written from scratch, and only the shape of
the idea carries over, which is not something a licence can hold.

*Sources*: `LICENSE`, `LICENSE-MIT`, `LICENSE-WTFPL`.

## The stack

**Astro with vitest**, single package, TypeScript strict, Node 22.23.4 pinned. It
is what the sibling sites (portfolio, marcdown.dev) are built with, so the checks,
the CI shape and the deploy are already known, and the output is plain HTML, which
is the right output for a page that must work without JavaScript. Astro renders on
the server through `@astrojs/cloudflare`, with the home page prerendered; the
converter needs a request to read and answer.

Playwright joins with the browser suite, because the Astro templates sit outside the
coverage measurement: the page is checked in Chromium on a desktop and a phone, with
and without JavaScript, instead of being measured as a percentage.

*Sources*: `package.json`, `vitest.config.ts`, `playwright.config.ts`,
`astro.config.mjs`, `.mise.toml`.

## The one-way rule

No reverse conversion, in the product and in the code. The site refuses it in the
copy; the unit model goes further and exposes no way to invert a factor, so a
reverse conversion cannot be added by accident through a helper. This is the joke,
and it is why the refusal line has to stay in the copy: the code cannot be funny,
the page can.

*Sources*: `ROADMAP.md` M1, `CLAUDE.md`.

## Temperature

Temperature keeps its own conversion function instead of a factor. Every other
property converts by multiplying; temperature needs an increment, since its scales
start at different zeros, and Fahrenheit and Rankine need the factor and the
increment in the same expression. Keeping one shape for the others and a special
case for temperature is what makes the model honest: a `convert(factor)` helper
would be wrong for temperature, and the tests would pass anyway.

*Sources*: `ROADMAP.md` M1, `brain/architecture/converter.md`.

## Rounding

At most twelve significant figures printed as they come, then six, trailing zeros
trimmed, exact cases printed exactly, and the input never reformatted. Twelve lets a
value that is exact by definition still look exact (a mile is 1609.344 m) while a
long float from a derived factor rounds to something readable. A plain `toFixed`
would have been the default and would have made 1/3 of a foot look wrong.

*Sources*: `src/lib/format.ts`, `brain/architecture/converter.md#rounding`.

## The metric output

The user picks the output unit, and the list holds metric units only. Each property
declares its SI unit first, and that unit is the default, so `1 mi` still answers
`1609.344 m` unless the user asks for something else. The choice is a metric
multiple (km, cm, mL, kPa and so on), never an imperial unit, and the code refuses
an output id from another property. This keeps the one-way rule simple: the model
converts imperial to a metric base and then rescales the base to another metric
unit, which is a metric-to-metric step and not a reverse conversion.

The answer changes as the value, the input unit or the output unit changes, and the
same `answer` module runs on the server and in the browser. Two implementations
would drift; one module cannot. The metric units are a row of links under the
answer, each one the address of the same answer in that unit, so choosing a unit
needs no JavaScript once there is an answer; the script only saves the page load.

*Sources*: `src/lib/units.ts`, `src/lib/convert.ts`, `src/scripts/live.ts`,
`brain/features/converter-page.md`.

## The page stays plain HTML, enhanced

The form posts to the same URL and the server renders the answer, with a small
script improving it when JavaScript is available. So the conversion works in a
browser with JavaScript off and in a text browser, `curl` gets the number
([the plain answer](#the-plain-answer)), and the shareable
result is a URL with no storage behind it. No framework, no analytics, no fonts
from elsewhere, no cookie banner: a joke site that asks for nothing. The two
typefaces it does use are files of its own ([the look](#the-look)).

*Sources*: `CLAUDE.md`, `ROADMAP.md` M2, `brain/features/converter-page.md`.

## The plain answer

`curl` against an answer prints the number and nothing else: no page, no unit, no
grouping, one line that a script can use as it comes. The address already says
the unit, or it is the SI one.

It is the same route answered two ways, not a second address. An `/api` or a
`.txt` would be a second thing to share and to keep in step, and the roadmap rules
out an API other than the shareable URL.

Who gets it is decided by `Accept` first and the client's name second. `Accept`
alone cannot do it: `curl` sends `*/*`, and so do the link previews of chat
programs, which need the page for its title. So a request that prefers `text/html`
or `text/plain` gets what it prefers, and one that weighs them alike gets plain
text only when it comes from a known terminal client. A wildcard counts for both
types, so a library that lists `text/plain` beside `*/*` has not asked for it.
The list of terminal clients is short on purpose (curl, Wget, HTTPie, xh,
PowerShell); anything else can ask for `text/plain` by name. A wrong guess towards the page costs a reader one header. A
wrong guess towards plain text would break a preview or a crawler, so the default
is the page.

*Sources*: `src/lib/plain.ts`, `brain/features/plain-answer.md`, `ROADMAP.md` M6.

## The look

The page is two rules and a hairline, not a form with a result under it. A
converter's answer is usually a bare number; laying the imperial rule against the
metric one shows where the number comes from, and the hairline with its single
arrowhead says the direction without a word of copy. The rules are drawn by the
same module on the server and in the browser, and every position in them is
computed forwards, so the picture obeys the one-way rule as well
([the rules](features/the-rules.md)).

Two typefaces carry the two systems: IM Fell Double Pica for everything imperial,
Sofia Sans Semi Condensed for everything metric and for the site's own voice. The
Fell types were cut in England in the 1670s and are named after a size from before
the point system; Sofia Sans descends from DIN, the lettering of a standards
body. The earlier page was set in the system monospace and fetched no font at all.
This one ships three font files (about 170 kB, OFL, from the `@fontsource` packages
pinned in the lockfile) from its own origin, with `font-display: swap` and system
fallbacks, so the page still reads before they arrive and nothing is requested from
anyone else. That is the price of the two sides not looking alike, and it was
judged worth paying.

The rules keep their colours in both colour schemes. They are objects on a bench,
and only the bench follows the scheme.

*Sources*: `src/styles/site.css`, `src/layouts/Base.astro`, `src/lib/scale.ts`,
`brain/features/the-rules.md`.

## Hosting

**Cloudflare**, through wrangler, as marcdown.dev deploys, on the existing
`arzaroth.com` zone. The Astro build emits a worker (`dist/server/entry.mjs`) and
its static assets (`dist/client/`), and the adapter merges the root `wrangler.jsonc`
into `dist/server/wrangler.json`, so the deploy is
`npx wrangler deploy -c dist/server/wrangler.json`. A small post-build step,
`tools/trim_wrangler.mjs`, drops the `SESSION` KV and `IMAGES` bindings the adapter
adds by default and the site never asks for. The domain is **`retard.arzaroth.com`**
for now, chosen because it is the joke in one word and needs no purchase;
`unretard.it` is the name to buy later, and the route in `wrangler.jsonc` and `site`
in `astro.config.mjs` are the two places to change when it happens
([TODO.md](../TODO.md)).

The source of truth is Forgejo (`Arzaroth/unretardit`) with GitHub as the mirror,
CI on GitHub-hosted runners, and the GitHub tool family's repo-local identity. The
site is live at `https://retard.arzaroth.com` since 2026-12-12, deployed by the
GitHub workflow from a tag or by hand.

*Sources*: `wrangler.jsonc`, `.github/workflows/deploy.yml`, `astro.config.mjs`,
[TODO.md](../TODO.md).

## Coverage

**98% of lines**, across the project, as the user's rule states, with test
infrastructure the only exclusion. Astro templates and the browser script are not
instrumented by vitest, so the browser suite measures them instead;
`scripts/coverage.sh` reports the lines it can measure, and CI fails below the
floor.

*Sources*: `scripts/coverage.sh`, `vitest.config.ts`, `.github/workflows/ci.yml`.
