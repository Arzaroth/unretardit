# Architecture

| Doc | What it covers |
| --- | --- |
| [converter.md](converter.md) | The unit model, the property types, the factors, temperature, the metric output, rounding, the refusal |
| [converter-page.md](../features/converter-page.md) | The page: the form, the live answer, the answer route, the quick lookup, the voice |
| [shareable-result.md](../features/shareable-result.md) | An answer as a URL, including the output unit |

The build is a single Astro package: `src/lib/` holds the conversion as plain
TypeScript with no Astro import, so it is testable on its own, and `src/pages/`
holds the templates that call it. The browser script in `src/scripts/` calls the
same `answer` module, so the live answer and the server answer cannot disagree.
The site is rendered on the server (`@astrojs/cloudflare`), with the home page
prerendered as static HTML. The checks are `mise run check`: types, the coverage
floor, the build, shellcheck, the em dash check and the release check. CI runs the
same steps on GitHub-hosted runners, plus the browser suite in Chromium.

## What is measured

Line coverage over `src/**/*.ts`, held at 98%, with `test/`, `tools/`, `scripts/`
and `src/scripts/` excluded. Astro templates and the browser script are not
instrumented, so the browser suite checks them instead of measuring them as a
percentage.

## Sources

- `mise run check`, the checks: `.mise.toml`
- `vitest.config.ts`, `scripts/coverage.sh`, `.github/workflows/ci.yml`
