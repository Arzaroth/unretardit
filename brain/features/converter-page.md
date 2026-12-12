# The converter page

The home page holds the form, the live answer, the link and the quick lookup table. The answer
routes render the same blocks for a shared link.

## How the conversion runs

The form has a value, an input unit and a metric output. A small browser script (`src/scripts/live.ts`)
converts on every keystroke and selection change. It imports the same `answer` module the server
uses, so the live answer and the shared answer cannot disagree. The URL follows the form with
`history.replaceState`, and the Copy link button copies the full address.

The output list depends on the input unit's property. Changing the property resets the output to
that property's SI unit. The script reveals the output selector; before that, the selector is
hidden and disabled.

With JavaScript off, the form is a plain `GET` to `/convert`, the server redirects to the canonical
answer path, and the answer page renders the result. The output selector stays hidden, so the
no-script path always answers in SI. A shared link with another metric unit still renders that unit
on the server.

The home page is prerendered at build time. The answer routes are rendered per request.

## The answer page

An answer is a server-rendered page at `/<property>/<unit>/<value>`, with the metric unit as an
optional fourth segment. The page shows the value as typed above the answer in large type, the link
to the same answer, and the form below.

The route refuses what the model refuses: a unit under the wrong property, an unknown unit, a value
that is not a number, a negative measurement that is not a temperature, and a metric unit from
another property. Each gets one flat sentence and a `404`. A failed form submission gets a `400` and
the form back with what was typed.

## The voice

Deadpan, short sentences, British spellings, no em dash, and no explanation of the joke.

The page reads:

> **unretardit**
> Imperial units in. Metric out. Not the other way.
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
