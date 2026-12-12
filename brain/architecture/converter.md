# Converter

The unit model lives in `src/lib/` as plain TypeScript with no Astro import. The page calls it, the
tests call it, and the browser bundle calls the same module.

## The model

Each property owns its input units and its metric output units. An input unit carries a factor to
the SI base of its property. A metric output carries a function from that base to the chosen unit.
`unitsOf` and `metricsOf` list them, and `unitById`, `metricById` and `propertyById` look them up.

| Property | SI base | Metric outputs |
| --- | --- | --- |
| Length | metre | m, km, cm, mm |
| Mass | kilogram | kg, g, mg, t |
| Area | square metre | m², km², cm², ha |
| Volume | litre | L, mL, m³ |
| Volume flow | litre per second | L/s, m³/s, L/min, mL/s |
| Density | kilogram per cubic metre | kg/m³, g/cm³, g/L |
| Pressure | pascal | Pa, kPa, MPa, bar |
| Velocity | metre per second | m/s, km/h, km/s, cm/s |
| Acceleration | metre per second squared | m/s², cm/s², mm/s² |
| Temperature | degree Celsius | °C, K |

The first metric in each list is the default. A property's input units are imperial or US
customary, plus the absolute Rankine scale for temperature. Kelvin is a metric unit, so it appears
only as an output.

## The factors

Factors come from the published definitions, not from a table copied off the old site. Units defined
from SI are exact by construction: the inch is 0.0254 m since 1959, and `0.45359237` is the pound.
The table writes those literals down, and the tests assert them with `toBe`. A derived unit such as
`psi` or `lb-per-cu-ft` is computed from the literals, and its test uses `toBeCloseTo`.

Every unit is built through `factor(id, property, name, symbol, value)`. Every metric is built
through `scale(id, name, symbol, size)` or `offset(id, name, symbol, shift)`.

## Temperature

Temperature is the only property with an increment because its scales start at different zeros.
Fahrenheit and Rankine convert to Celsius with their own `toMetric` function. The metric outputs are
Celsius (the base, unchanged) and kelvin (base plus 273.15). One shared `convert(factor)` helper
would be wrong here and would still pass its tests.

## Rounding

An answer with at most twelve significant digits prints as it comes. Past that, `formatMetric`
rounds to six significant figures and trims the trailing zeros. Exact cases print exactly, so one
mile is `1609.344` m, and the input is never reformatted. `0` prints `0`, never `-0`. A value that is
not finite is refused before it reaches the screen.

`groupDigits` splits a printed answer into groups of three from the decimal point, leaving a run of
four whole, so the page can space it the SI way without changing the characters.

## The scale

`src/lib/scale.ts` lays the value out on two rules, one per system, for the page to draw. It only
ever converts forwards ([the rules](../features/the-rules.md)).

## The refusal

The model has no path from metric back to imperial. Dividing by a metric output's size is a
metric-to-metric step, not a reverse conversion. `answer` and `resolvePath` refuse a metric unit
from another property, and they refuse any input id that is not in the imperial table. The page
turns each kind of `ConversionError` into one flat sentence.
