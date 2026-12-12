# Converter page

The whole site is one kind of page: a value and a unit in, the answer out, with the
quick lookup table under it.

## The layout

The home page is one form, no navigation, no sections beyond the answer and the
table. It is rendered at build time (`prerender = true`) because it holds no state;
the answer pages are rendered on the server.

The form is one `<select>` of every unit, grouped by property, plus an input for the
value. It is a plain `GET` to `/convert`, so it works with JavaScript off: the server
reads `?unit=mi&value=1`, converts, and redirects to the canonical answer path. A
small script upgrades the form when JavaScript is available, so the same submission
goes straight to the path and skips the redirect. That script is enhancement only:
with it off, the form still converts.

Monospace, one font, nothing fetched from elsewhere, and a layout that does not read
as a framework default: the joke is flat, so the page is flat too. It follows the
reader's light or dark scheme through `prefers-color-scheme`.

The quick lookup table is the handful of everyday conversions, rendered from the
same unit model as the converter (`lookupRows()` calls the same `answer()` the
answer page calls), so the page and the table cannot disagree.

## The answer page

An answer is a server-rendered page at `/<property>/<unit>/<value>`. It shows the
value and unit as typed above the metric answer in large type, and under it the
canonical link to the same answer. The host is the only thing that changes with the
domain; the path is stable.

The route refuses what the model refuses: a unit under the wrong property, an
unknown unit, a value that is not a number, a negative measurement that is not a
temperature. Each gets a flat sentence and a `404` (or `400` for a failed form
submission), and the form comes back with what was typed. A path that matches no
route gets the `404` page with the same form.

## The voice

Deadpan, short sentences, British spellings, no em dash, and never an explanation
of its own joke. The copy is written here, not transcribed from the archive: the
Wayback Machine is the source for what the old site did, not for its sentences.

The shipped copy:

> **unretardit**
> Imperial units in. Metric out. Not the other way.
>
> What this is
>
> This site converts imperial and US customary units to metric. It does not convert
> back. That is not an oversight.
>
> A mile is 1609.344 metres, exactly, by agreement since 1959. The factors here come
> from the published definitions, so the answer is the one a standards body would
> give you, without the unit you had to look up.
>
> The idea is [tononretard.com](https://tononretard.com)'s, which is where this
> started. Nothing in this version is theirs.
>
> The everyday ones
>
> There is no conversion back. That is not an oversight. *(footer)*

The word in the name belongs to the units, never to a person, so it does not appear
in the copy.

## Sources

- `src/pages/index.astro`, `src/pages/convert.astro`,
  `src/pages/[property]/[unit]/[value].astro`, `src/pages/404.astro`
- `src/components/ConverterForm.astro`, `LookupList.astro`, `NotFound.astro`,
  `src/layouts/Base.astro`, `src/styles/site.css`
- `test/e2e/` (desktop, phone, and JavaScript off)
- The model it calls is [converter.md](../architecture/converter.md)
- `CLAUDE.md`, the voice rule and the em dash check in `tools/no_em_dash.sh`
