# Converter (Planned)

The unit model: the properties, their units, their factors, and the conversion.
Nothing of it is written yet; this is the agreed shape, from
[ROADMAP.md](../../ROADMAP.md) M1. What exists today is the shape the code will
sit in: `src/lib/` as plain TypeScript, called by the page and tested on its own.

## The model

One property per physical quantity, each owning its units. A unit carries its name,
its property, and what it takes to reach the SI value of that property. The
properties are the ones the original site had, and they stay the set until a new
one earns its place:

| Property | Property type |
| --- | --- |
| Length | factor |
| Mass | factor |
| Area | factor |
| Volume | factor |
| Density | factor |
| Pressure | factor |
| Velocity | factor |
| Acceleration | factor |
| Volume flow | factor |
| Temperature | factor with an increment |

A property type decides the function the conversion uses. Multiplying by a factor
is the common case; a reciprocal such as miles per gallon is a different shape and
is not in the set yet, because a reciprocal is not a factor and pretending it is one
is how a wrong number gets shipped.

## The factors

Factors come from the published definitions, not from a table copied off the old
site: the yard, the pound, the gallon, the mile, the inch, the knot, the atmosphere.
Where a unit is defined from SI, the factor is exact by construction (the inch is
0.0254 m since 1959), and its test asserts exactness rather than a rounded value.
Where the published value is rounded, the doc quotes the source and the test asserts
the rounded value the site prints.

## Temperature

Temperature is the only property with an increment: its scales start at different
zeros, so a factor is not enough. Fahrenheit, Celsius, Rankine and Kelvin each get
their own function, with the factor and the increment in one expression, rather
than a shared `convert(factor)` helper that would be wrong here and would still
pass its tests.

## Rounding

At most six significant figures, trailing zeros trimmed, exact cases printed exactly,
and the input never reformatted. Six is the length where a definitionally exact
value still reads as exact, so 1 mile prints as 1609.344 m rather than 1609.3 or
1609.3440000000001.

## The refusal

The model exposes no way to invert a factor, so the one-way rule is a property of
the code: there is no reverse conversion to call. The refusal the user reads is the
page's copy, and the test is that no unit table can be walked backwards.

## Sources

- Planned at `src/lib/units.ts` and `src/lib/convert.ts`; the shape is
  `src/lib/` with no Astro import
- `test/` for the golden tests against the definitions
- Vocabulary: [glossary.md](../glossary.md)
