# Roadmap

The agreed feature backlog, in delivery order, with the decisions taken on each
item so they are not lost. Vocabulary follows
[brain/glossary.md](brain/glossary.md); the reasons behind the shape are in
[brain/decisions.md](brain/decisions.md).

Unretardit is the remake of tononretard.com, the one-way converter from imperial
and US customary units to metric. The original is gone; this is a new site with
the same point, written from the published definitions rather than from the old
code. Each milestone ends with something usable.

## M0 - Foundation (done)

- [x] The repository: MIT or WTFPL, the docs, the brain, the project skills and the
      name ([why unretardit](brain/decisions.md#the-name)).
- [x] The stack: Astro with vitest, as the sibling sites portfolio and marcdown.dev
      are built; TypeScript strict, Node 22.23.4 pinned, npm, no framework in the
      page ([stack](brain/decisions.md#the-stack)).
- [x] The project setup: the checks in `.mise.toml`, CI on GitHub-hosted runners
      (the source of truth is Forgejo, GitHub is a mirror), the 98% line coverage
      floor, shellcheck, the em dash check, the release check and the worktree
      hooks.
- [x] Hosting: Cloudflare, through wrangler with `CLOUDFLARE_API_TOKEN` serving
      `dist/` as static assets, as marcdown.dev deploys, on the existing
      `arzaroth.com` zone, at `retard.arzaroth.com`. `unretard.it` is the name to
      buy later ([TODO.md](TODO.md)).

## M1 - The converter core (done)

- [x] The unit model: a property (acceleration, area, density, length, mass,
      pressure, temperature, velocity, volume, volume flow), each with its units
      and a factor to the SI one. Temperature needs an increment as well as a
      factor, since its scales do not start at zero, so it keeps its own conversion
      function ([converter](brain/architecture/converter.md)).
- [x] Values from the published definitions: the yard, pound, ounce, gallon, mile,
      inch and the knots or mph forms taken from NIST SP 811 and the SI brochure,
      not from a table copied off the old site. Each factor gets a golden test
      against its exact definition (the inch is 0.0254 m by construction since
      1959, so the test asserts exactness rather than a rounded value).
- [x] Rounding: at most twelve significant figures as they come, then six
      significant figures with trailing zeros trimmed, and the exact cases print
      exactly. The number the user typed is never reformatted
      ([rounding](brain/architecture/converter.md#rounding)).
- [x] The refusal: the core exposes no reverse conversion at all, so the one-way
      rule belongs to the code and not only to the copy. A test asserts that no
      unit table can be walked backwards.

## M2 - The page (done)

- [x] The layout: one input, the unit, the answer, the quick lookup table. Plain
      HTML with progressive enhancement, so the conversion works with JavaScript
      off: the form posts to the server and the answer is rendered there.
      Monospace, no font fetched from anywhere, and a design that does not look
      like a framework default
      ([converter page](brain/features/converter-page.md)).
- [x] The copy: the header, the refusal line, the about paragraph and the quick
      lookup captions, all written in this project's voice rather than transcribed
      from the Wayback Machine ([voice](CLAUDE.md#voice)).
- [x] The browser suite: the page in a desktop and a phone browser, with and
      without JavaScript, since the Astro templates sit outside the coverage
      measurement.
- [x] The quick lookup table: the handful of everyday conversions, rendered from
      the same unit model as the converter, so the page and the table cannot
      disagree.

## M3 - Sharing and deployment (done)

- [x] The shareable result: a URL carrying the property, the unit and the value, so
      an answer is a link rather than a screenshot. No storage, no cookie, no
      session: the URL is the whole state
      ([shareable result](brain/features/shareable-result.md)).
- [x] The deploy: the Cloudflare worker and its route are in `wrangler.jsonc`,
      `CLOUDFLARE_API_TOKEN` is a repository secret, and the workflow runs the
      checks then `wrangler deploy` on a `v*` tag or by hand, so nothing publishes
      on an ordinary push. Live at `https://retard.arzaroth.com` since 2026-12-12;
      the move to `unretard.it` waits on the purchase
      ([hosting](brain/decisions.md#hosting), [TODO.md](TODO.md)).
- [x] The avatar: `icon.svg` at the root, uploaded as the Forgejo repository
      avatar (redrawn in M5 as the two rules and the hairline). GitHub's social preview has no API, so it is set by
      hand in the repository settings ([TODO.md](TODO.md)).

## M4 - The metric output (done)

- [x] A second selector picks the metric unit for the answer: m or km, kg or g, L
      or mL, °C or K, and so on. Only metric units are offered, so the one-way rule
      holds.
- [x] The answer follows the value, the input unit and the output unit as you type,
      with no Convert click. The address bar and the share link stay in step
      ([converter page](brain/features/converter-page.md)).
- [x] The output unit joins the shared URL as an optional fourth segment,
      `/length/mi/1/km`, while the SI default keeps the shorter path
      ([shareable result](brain/features/shareable-result.md)).

## M5 - The rules (done)

- [x] The page redrawn around one picture: the imperial rule lying against the
      metric one, a hairline across both at the value, the answer under it. It
      replaces the monospace page of M2 ([the rules](brain/features/the-rules.md),
      [the look](brain/decisions.md#the-look)).
- [x] Two typefaces, one per system, served from the site's own origin. Still
      nothing loaded from elsewhere.
- [x] The metric units of an answer are links to that answer in each unit, so the
      choice works with JavaScript off.
- [x] The answer is spaced in groups of three, as the SI writes numbers.

## M6 - The terminal (done)

- [x] The plain answer: `curl` against a shareable URL prints the number and
      nothing else, as one line of plain text. A browser still gets the page, and
      a refused address prints its sentence
      ([plain answer](brain/features/plain-answer.md),
      [why](brain/decisions.md#the-plain-answer)).

## Later

- More properties: energy, force, power, amount of substance, information (the
  byte and its bits), time. Only the ones with a joke worth telling.
- Fuel economy, as the reciprocal case: miles per gallon to litres per 100 km is
  not a factor but a reciprocal, and that is the part the old site never
  explained.
- A print stylesheet.

## Not planned

- Reverse conversion, in any form: not as a page, not as an API, not as a flag.
- A PWA, a mobile app, or an API other than the shareable URL.
- Analytics, ads, fonts or services loaded from elsewhere.
- Currency, shoe sizes, or any unit that is a joke about a person.
