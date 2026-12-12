# The converter page

The home page holds the form, the two rules, the live answer, the link and the quick lookup table.
The answer routes render the same blocks for a shared link.

## How the conversion runs

The form has a value and an input unit. A small browser script (`src/scripts/live.ts`) converts on
every keystroke and selection change. It imports the same `answer` module the server uses, so the
live answer and the shared answer cannot disagree. The URL follows the form with
`history.replaceState`, and the Copy link button copies the full address.

The metric units of the answer sit under it as a row of links, one per metric unit of the property,
with the current one marked. Each link is the address of the same answer in that unit, so the row
works with JavaScript off; with it on, a click changes the unit in place. Changing the input to
another property resets the output to that property's SI unit. The row only exists while there is
an answer to rewrite.

With JavaScript off, the form is a plain `GET` to `/convert`, the server redirects to the canonical
answer path, and the answer page renders the result in SI. From there the metric links lead to the
other units.

The home page is prerendered at build time. The answer routes are rendered per request.

## The answer page

An answer is a server-rendered page at `/<property>/<unit>/<value>`, with the metric unit as an
optional fourth segment. The page shows the form filled in with the value as typed, the rules with
the hairline on it, the answer in large type, the metric links and the link to the same answer.
A terminal that asks for the same address gets the number alone ([plain answer](plain-answer.md)).

The answer is spaced the SI way: digits in groups of three counted from the decimal point, with a
thin gap and no comma, and a run of four left whole. The gaps are spacing, not characters, so a
copied answer is the plain number (`groupDigits` in `src/lib/format.ts`).

The route refuses what the model refuses: a unit under the wrong property, an unknown unit, a value
that is not a number, a negative measurement that is not a temperature, and a metric unit from
another property. Each gets one flat sentence and a `404`. A failed form submission gets a `400` and
the form back with what was typed. A terminal gets the same sentence and status as one line of text.

## The look

Two typefaces, and each one means something. Everything imperial is set in IM Fell Double Pica, a
revival of types cut in England in the 1670s, with old-style figures that sit unevenly on the line:
the value typed, the unit picker, the boxwood rule, the imperial column of the lookup. Everything
metric, and the site's own voice, is set in Sofia Sans Semi Condensed, a face in the DIN tradition
with lining figures. Nobody has to notice; the two sides just never look alike.

The page is a bench with two objects on it. The bench follows the colour scheme (pale grey by day,
layout blue by night); the rules do not, because boxwood and steel do not change colour when the
light does. Red is the hairline's colour; elsewhere it only marks a link or the field being typed
in.

The whole page hangs on the hairline's axis. The form and the answer are centred on it, and the
quick lookup is the same idea turned upright: a vertical rule with imperial on its left and metric
on its right. [The rules](the-rules.md) has the drawing.

Both typefaces are served from the site itself, as files bundled at build time. Nothing is fetched
from another origin ([decisions](../decisions.md#the-look)).

## The voice

Deadpan, short sentences, British spellings, no em dash, and no explanation of the joke.

The page reads:

> **unretardit**
> Imperial units in. Metric out. Not the other way.
>
> Type a value and pick a unit. *(until there is an answer)*
>
> What this is
>
> This site turns imperial and US customary units into metric. It does not go the other way. That is
> not an oversight.
>
> A mile is 1609.344 metres, exactly, since the 1959 agreement. Every factor comes from a published
> definition, so the answer is the one a standards body would give.
>
> The idea comes from tononretard.com. Nothing in this version is theirs.
>
> The everyday ones
>
> There is no conversion back. That is not an oversight. *(footer)*

The word in the name belongs to the units, never to a person. It does not appear in the copy.
