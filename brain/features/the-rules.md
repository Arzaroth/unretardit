# The rules

Under the form lie two rules, edge to edge: a boxwood one in the imperial unit and a steel one in
the metric unit. A red hairline crosses both at the value typed, with an arrowhead at the bottom
only. Read down it and the answer is where the hairline meets the steel. The big number below says
the same thing in digits.

## What they show

The boxwood rule is cut the imperial way, in halves down to sixteenths, and labelled on each whole
step. The step is the power of ten the value sits in: 26.2 mi is read on a rule marked every 10 mi,
6 ft on one marked every foot, 0.25 in on one marked every tenth of an inch.

The steel rule is cut in tens. Its finest graduation is the power of ten that stays at least a few
pixels wide, with a longer mark at every fifth and tenth and a number at every fifth or tenth one,
whichever leaves room. An inch against the centimetre therefore looks like the rule in a pencil
case: millimetres, with a number on each centimetre.

A measurement starts at nothing, so the marks on both rules begin at zero. The blades themselves
run the whole width of the page, and the blank lead before the first mark is stamped with the name
of each rule's unit, as a real one would be. A temperature rule is marked below zero and stops at
absolute zero instead. A figure longer than six characters is written with an exponent.

## At rest

With no value there is nothing to read, so there is no hairline. Until a unit is picked the rules
name none: they are stamped "imperial" and "metric" and carry marks without figures, and they begin
just left of the middle, so the stamps are in view on the narrowest phone. Then they show that unit
against its SI one. A value the model refuses puts the rules back at rest. The dead-end pages (`404`,
a refused path) lay the rules that name no unit under the sentence.

## How it is drawn

`src/lib/scale.ts` works out the graduations and draws them. `scaleFor` takes an answer, or just a
unit id, and returns the two lists of ticks with their positions measured in imperial steps from the
hairline. `drawScale` turns them into SVG markup, and `describeScale` writes the label a screen
reader gets. The server calls them in `Tape.astro`; the browser script calls the same functions when
the form changes, so the drawing and the answer cannot disagree.

Every position is computed forwards. The metric marks are placed by converting the two ends of the
window to metric and interpolating between them, which works because every conversion here is a
straight line. Nothing converts a metric mark back to imperial, so the one-way rule holds inside
the drawing too.

The SVG is drawn far wider than any screen and cropped around its centre, so a phone shows about
three imperial steps and a desktop about nine, with no script and no media query.

## Motion

On load the two rules slide in from opposite sides and the hairline drops, once. After that the
rules only move when the form does: a new value on the same rule slides it by exactly the distance
between the two values, and a change of unit or of scale fades the new rule in, as does a unit
picked or put back to none. With reduced motion
set, nothing moves.

## Sources

- `src/lib/scale.ts`, the graduations and the drawing
- `src/components/Tape.astro`, the SVG frame and the hairline
- `src/scripts/live.ts`, the redraw and the motion
- `src/styles/site.css`, the blades
- `test/scale.test.ts`, `test/e2e/converter.spec.ts`, `test/e2e/no-js.spec.ts`
