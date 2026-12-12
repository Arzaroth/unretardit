# Glossary

**Property**: one physical quantity the site converts: length, mass, temperature,
and the seven others. A property owns its units; a number means nothing without
the property it belongs to.

**Unit**: a named way of writing a value of a property. Each unit is either the
metric one or an imperial or US customary one.

**Metric output**: the metric unit the answer is written in. Each property has a
list, and the SI unit comes first and is the default. Only metric units appear,
so the choice never turns into a reverse conversion.

**Factor**: the number a unit's value is multiplied by to get the SI value. It is
exact for the units defined from the SI (the inch is 0.0254 m by definition), and
for the others it is the published rounded value, quoted with its source.

**Increment**: what temperature needs besides the factor, because its scales do
not start at zero: 0 °C is not 0 K, so a Celsius reading needs the factor and the
offset, and a Fahrenheit or Rankine reading needs both as well.

**Property type**: the class the conversion belongs to. A factor alone, or a
factor with an increment, or a reciprocal such as miles per gallon, where the
value sits on top of a denominator and the conversion is an inversion rather than
a multiplication.

**Quick lookup**: the table on the page with the handful of everyday conversions.
It is rendered from the same unit model as the converter, so it cannot show a
number the converter would not produce.

**Live answer**: the answer the page shows as you type, produced in the browser by
the same `answer` module the server uses. It needs JavaScript; without it the form
still submits and the server renders the answer.

**The rules**: the two graduated blades under the form, boxwood for the imperial
unit and steel for the metric one, drawn from the unit model for the value typed.

**Hairline**: the red line across both rules at the value. It has one arrowhead,
at the metric end.

**At rest**: the state of the rules with no value to read: no hairline, and no
unit named or figure shown until a unit is picked.

**Shareable result**: a URL that carries the property, the unit and the value, plus
the metric output when it is not the SI default, so an answer is a link. It is the
only state the site has, and the only sharing mechanism.

**Plain answer**: the number alone, as one line of plain text, which a terminal
client such as `curl` gets from an answer's address in place of the page.

**The one-way rule**: the site converts to metric and never back. It is a rule of
the code as well as of the copy: the unit model exposes no reverse conversion.

**Retard unit**: the joke's word for an imperial or US customary unit, inherited
from the original site's name. It belongs to the project's name and to the units,
never to a person, so it does not appear in the copy.

**Voice**: the way the site speaks. Deadpan, short sentences, British spellings,
no em dash, and never an explanation of its own joke.

## Sources

- `CLAUDE.md`, the voice and one-way rules
- `brain/architecture/converter.md`, the unit model and its property types
- `src/lib/convert.ts`, `src/scripts/live.ts`, the live answer
- `src/lib/url.ts`, the shareable result
- `src/lib/plain.ts`, the plain answer
- `src/lib/scale.ts`, the rules and the hairline
