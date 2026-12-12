# Converter

The unit model: the properties, their units, their factors, and the conversion.
It lives in `src/lib/` as plain TypeScript with no Astro import, so it is tested on
its own, and the page is a form around it.

## The model

One property per physical quantity, each owning its units. A unit carries its id,
its name, its symbol, its property, and what it takes to reach the SI value of that
property. The properties and their units are the set the original site had, and
they stay until a new one earns its place:

| Property | Metric unit | Unit kind |
| --- | --- | --- |
| Length (`length`) | metre, m | factor |
| Mass (`mass`) | kilogram, kg | factor |
| Area (`area`) | square metre, m² | factor |
| Volume (`volume`) | litre, L | factor |
| Volume flow (`volume-flow`) | litre per second, L/s | factor |
| Density (`density`) | kilogram per cubic metre, kg/m³ | factor |
| Pressure (`pressure`) | pascal, Pa | factor |
| Velocity (`velocity`) | metre per second, m/s | factor |
| Acceleration (`acceleration`) | metre per second squared, m/s² | factor |
| Temperature (`temperature`) | degree Celsius, °C | temperature |

A unit is either a `FactorUnit`, with a `factor`, or a `TemperatureUnit`, with its
own `toMetric` function. A property type decides the function the conversion uses.
Multiplying by a factor is the common case; a reciprocal such as miles per gallon is
a different shape and is not in the set yet, because a reciprocal is not a factor
and pretending it is one is how a wrong number gets shipped.

## The factors

Factors come from the published definitions, not from a table copied off the old
site: the yard, the pound, the gallon, the mile, the inch, the knot, the atmosphere.
Where a unit is defined from SI, the factor is exact by construction (the inch is
0.0254 m since 1959), and its test asserts exactness rather than a rounded value.
The decimal literals are written down as the definitions give them, for example
`0.45359237` for the pound and `3.785411784` for the US gallon; a derived unit such
as `psi` or `lb-per-cu-ft` is computed from those literals in the table and its test
uses `toBeCloseTo` against the value the definitions yield.

Every unit is built through `factor(id, property, name, symbol, value)`, so one
shape is checked once. `unitById`, `unitsOf` and `propertyById` are the only
lookups the rest of the site uses.

## Temperature

Temperature is the only property with an increment: its scales start at different
zeros, so a factor is not enough. Fahrenheit, Kelvin and Rankine each get their own
function, with the factor and the increment in one expression, rather than a shared
`convert(factor)` helper that would be wrong here and would still pass its tests.
The metric side is always degree Celsius.

## Rounding

At most twelve significant digits are printed as they come; past that, the answer is
rounded to six significant figures and the trailing zeros trimmed. Exact cases print
exactly, so 1 mile prints `1609.344` m, and the input is never reformatted: the
answer page shows the number as typed, trimmed. `0` prints `0`, never `-0`.
`formatMetric` refuses a value that is not finite; the conversion already refuses a
number too large to be useful, so the two guards agree.

Twelve is the length where a definitionally exact value still reads as exact, and
six is the fallback where a long float would otherwise spill digits that mean
nothing.

## The refusal

The model exposes no way to invert a factor, so the one-way rule is a property of
the code: there is no reverse conversion to call. A conversion error carries a kind
(`value`, `range`, `unit`, `property`) and the page turns it into the flat sentence
the reader sees, so the refusal costs one message per kind and not one per route.

## Sources

- `src/lib/units.ts`, `src/lib/convert.ts`, `src/lib/format.ts`
- `test/units.test.ts`, `test/convert.test.ts`, `test/format.test.ts`
- Vocabulary: [glossary.md](../glossary.md)
