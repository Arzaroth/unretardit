# unretardit brain

How unretardit works, written so a developer or an agent can answer questions
without reading the source. Navigate through the indexes; every leaf doc ends
with the source paths it describes. The code is the source of truth: if a doc
disagrees with it, fix the doc. Docs marked **(Planned)** describe the agreed
design ahead of the code.

unretardit is a one-way converter: imperial and US customary units in, metric
out, never the other way. It is an Astro site with the conversion in a plain
TypeScript module, the answer pages rendered on the server, and the home page
prerendered as static HTML. Built: the project setup and its checks; the unit
model, factors and temperature; the page, the form and the quick lookup; the
metric output and the live answer; the two rules drawn under the form; the
shareable answer URL; the plain answer for terminals; and the browser suite.

## Topics

| Doc | What it covers |
| --- | --- |
| [architecture/index.md](architecture/index.md) | How it is built: the unit model, the page, the build, CI, coverage |
| [features/index.md](features/index.md) | What it does, one doc per user-facing feature |
| [glossary.md](glossary.md) | The terms the code and the docs use |
| [decisions.md](decisions.md) | Non-obvious choices and why they were made |

## Find by question

| Question | Go to |
| --- | --- |
| Which properties and units does it convert? | [converter](architecture/converter.md) |
| Why is there no reverse conversion? | [decisions](decisions.md#the-one-way-rule) |
| How are the factors chosen, and how exact are they? | [converter](architecture/converter.md#the-factors) |
| Why is temperature different from the other properties? | [converter](architecture/converter.md#temperature) |
| How does the rounding work? | [converter](architecture/converter.md#rounding) |
| Can I get the answer in another metric unit? | [converter page](features/converter-page.md), [decisions](decisions.md#the-metric-output) |
| Does the answer update without a Convert click? | [converter page](features/converter-page.md) |
| Does it work without JavaScript? | [converter page](features/converter-page.md) |
| What are the two rules under the form, and how are they drawn? | [the rules](features/the-rules.md) |
| Why two typefaces, and where do the fonts come from? | [converter page](features/converter-page.md#the-look), [decisions](decisions.md#the-look) |
| How is an answer shared, and how does the output unit travel? | [shareable result](features/shareable-result.md) |
| What does `curl` get, and how does the site tell a terminal from a browser? | [plain answer](features/plain-answer.md), [decisions](decisions.md#the-plain-answer) |
| What voice does the copy use? | [converter page](features/converter-page.md#the-voice) |
| Why the name? | [decisions](decisions.md#the-name) |
| Why Astro, and why this licence? | [decisions](decisions.md#the-stack), [decisions](decisions.md#the-licence) |
| Where does it get deployed, and under which domain? | [decisions](decisions.md#hosting), [TODO.md](../TODO.md) |
| What is done, and what is agreed but not built? | [ROADMAP.md](../ROADMAP.md) |
