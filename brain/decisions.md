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
is what the sibling sites (portfolio, marcdown.dev) are built with, so the gate,
the CI shape and the deploy are already known, and the build output is plain HTML,
which is the right output for a page that must work without JavaScript.

Playwright joins with M2 for the browser suite, because the Astro templates sit
outside the coverage measurement.

*Sources*: `package.json`, `vitest.config.ts`, `.mise.toml`.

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

At most six significant figures, trailing zeros trimmed, exact cases printed
exactly, and the input never reformatted. Six is the length where a value that is
exact by definition still looks exact (a mile is 1609.344 m), so the site can show
its precision instead of hiding it. A plain `toFixed` would have been the default
and would have made 1/3 of a foot look wrong.

*Sources*: `ROADMAP.md` M1, `brain/architecture/converter.md`.

## The page stays plain HTML, enhanced

The form posts to the same URL and the server renders the answer, with a small
script improving it when JavaScript is available. So the conversion works in a
browser with JavaScript off, in a text browser, and with `curl`, and the
shareable result is a URL with no storage behind it. No framework, no analytics,
no fonts from elsewhere, no cookie banner: a joke site that asks for nothing.

*Sources*: `CLAUDE.md`, `ROADMAP.md` M2, `brain/features/converter-page.md`.

## Hosting

**Cloudflare**, through wrangler (`npx wrangler deploy` serves `dist/` as static
assets) with `CLOUDFLARE_API_TOKEN`, as marcdown.dev deploys, on the existing
`arzaroth.com` zone. The domain is **`retard.arzaroth.com`** for now, chosen
because it is the joke in one word and needs no purchase; `unretard.it` is the
name to buy later, and the route in `wrangler.jsonc` and `site` in
`astro.config.mjs` are the two places to change when it happens
([TODO.md](../TODO.md)).

The source of truth is Forgejo (`Arzaroth/unretardit`) with GitHub as the mirror,
CI on GitHub-hosted runners, and the GitHub tool family's repo-local identity. The
site is live at `https://retard.arzaroth.com` since 2026-12-12, deployed by the
GitHub workflow from a tag or by hand.

*Sources*: `wrangler.jsonc`, `.github/workflows/deploy.yml`, `astro.config.mjs`,
[TODO.md](../TODO.md).

## Coverage

**98% of lines**, across the project, as the user's rule states, with test
infrastructure the only exclusion. Astro templates are not instrumented by vitest,
so they are measured by the browser suite instead; `scripts/coverage.sh` reports
the lines it can measure, and CI fails below the floor.

*Sources*: `scripts/coverage.sh`, `vitest.config.ts`, `.github/workflows/ci.yml`.
