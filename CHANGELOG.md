# Changelog

All notable changes to the site are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), the versions follow
[Semantic Versioning](https://semver.org/spec/v2.0.0.html), and each version is a git
tag `vX.Y.Z` on the commit it describes.

The version lives in `package.json` and nowhere else. `0.0.0` means no release has
been cut yet. `tools/check_release.mjs` runs in CI and refuses a released version
with no dated section here.

## [Unreleased]

## [0.4.0] - 2026-12-12

### Added

- `curl` against an answer's address prints the number and nothing else, as one
  line of plain text: `curl https://retard.arzaroth.com/length/mi/26.2/km` prints
  `42.1648128`. Wget, HTTPie, xh and PowerShell get the same, and anything that
  asks for `text/plain` does too. A browser still gets the page. A refused
  address prints its sentence.

### Fixed

- With no unit picked, the rules no longer show the inch against the centimetre
  as if it had been chosen. They are stamped "imperial" and "metric" and carry
  marks without figures until a unit is picked.

## [0.3.0] - 2026-12-12

### Added

- Two rules under the form: a boxwood one in the imperial unit lying against a
  steel one in the metric unit, with a red hairline across both at the value
  typed. They are drawn on the server, so they are there with JavaScript off, and
  they slide as you type with it on.
- The answer is spaced the SI way, in groups of three with no comma. A copied
  answer is still the plain number.
- The dead-end pages lay the same rules under their sentence.
- The value field takes the focus on the empty home page, so a visitor can type
  straight away.

### Changed

- The page is redesigned around the hairline: the form above the rules, the
  answer below, the quick lookup as an upright rule with imperial on the left and
  metric on the right. Imperial is set in IM Fell Double Pica and metric in Sofia
  Sans Semi Condensed, both served by the site itself.
- The metric unit of an answer is picked from a row of links under it instead of
  a second selector. Each link is the address of that answer, so the choice now
  works with JavaScript off.
- The icon is redrawn as the two rules and the hairline.

## [0.2.0] - 2026-12-12

### Added

- The metric output: a second selector picks the metric unit (m or km, L or mL,
  °C or K, and so on), and the answer follows the choice.
- The answer updates as you type, with no Convert click. The address bar and the
  share link follow the form, and a Copy link button copies the shared address.
- The output unit is part of the shared URL as an optional fourth segment, such as
  `/length/mi/1/km`. The SI unit keeps the shorter path.

### Changed

- The page copy and the project docs are rewritten in plain language.

## [0.1.0] - 2026-12-12

### Added

- The converter: ten properties and their imperial and US customary units, converted
  to metric from the published definitions, with temperature on its own functions.
- The page: a value and unit form that works with JavaScript off, the answer page,
  the quick lookup table, and a flat 404 for what the model refuses.
- The shareable result: every answer is a URL, `/<property>/<unit>/<value>`, with a
  copy button when the browser can copy.
- The browser suite: the page in a desktop and a phone viewport, with and without
  JavaScript, run in CI.
- The site skeleton, published at <https://retard.arzaroth.com> by the deploy
  workflow.

[Unreleased]: https://github.com/Arzaroth/unretardit/compare/v0.4.0...HEAD
[0.4.0]: https://github.com/Arzaroth/unretardit/releases/tag/v0.4.0
[0.3.0]: https://github.com/Arzaroth/unretardit/releases/tag/v0.3.0
[0.2.0]: https://github.com/Arzaroth/unretardit/releases/tag/v0.2.0
[0.1.0]: https://github.com/Arzaroth/unretardit/releases/tag/v0.1.0
