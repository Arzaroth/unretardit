# Converter page (Planned)

The whole site is one page: a property, a unit, a value, the answer, and the quick
lookup table. Planned in [ROADMAP.md](../../ROADMAP.md) M2; today the page prints
the version.

## The layout

One form, no navigation, no sections beyond the answer and the table. The form
posts to the same URL, and the server renders the answer, so it works with
JavaScript off; a small script improves it when JavaScript is available. Monospace,
one font, nothing fetched from elsewhere, and a layout that does not read as a
framework default: the joke is flat, so the page is flat too.

The quick lookup table is the handful of everyday conversions, rendered from the
same unit model as the converter, so the page and the table cannot disagree.

## The voice

Deadpan, short sentences, British spellings, no em dash, and never an explanation
of its own joke. The copy is written here, not transcribed from the archive: the
Wayback Machine is the source for what the old site did, not for its sentences.

The draft, to be approved before it ships:

> **unretardit**
> Imperial units in. Metric out. Not the other way.
>
> *Property*, *unit*, *value*. The answer is the same quantity, stated in the
> system that agrees with itself.
>
> This site does not convert back. That is not an oversight.
>
> Nothing here rounds politely. A mile is 1609.344 metres, exactly, by agreement
> since 1959.
>
> The everyday ones, for when typing is too much. *(the quick lookup)*
>
> The idea is [tononretard.com](https://tononretard.com)'s, which is where this
> started. Nothing in this version is theirs.

The word in the name belongs to the units, never to a person, so it does not appear
in the copy.

## Sources

- Planned at `src/pages/index.astro`; the model it calls is
  [converter.md](../architecture/converter.md)
- `CLAUDE.md`, the voice rule and the em dash check in `tools/no_em_dash.sh`
