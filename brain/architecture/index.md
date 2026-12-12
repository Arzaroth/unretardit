# Architecture

| Doc | What it covers |
| --- | --- |
| [converter.md](converter.md) | The unit model, the property types, the factors, temperature, rounding, the refusal |
| [converter-page.md](../features/converter-page.md) | The page: the form, the answer route, the quick lookup, the voice |
| [shareable-result.md](../features/shareable-result.md) | An answer as a URL |

The build is a single Astro package: `src/lib/` holds the conversion as plain
TypeScript with no Astro import, so it is testable on its own, and `src/pages/`
holds the templates that call it. The site is rendered on the server
(`@astrojs/cloudflare`), with the home page prerendered as static HTML. The gate is
`mise run check`: types, the coverage floor, the build, shellcheck, the em dash
check, the release check. CI runs the same steps on GitHub-hosted runners, plus the
browser suite in Chromium.

## What is measured

Line coverage over `src/**/*.ts`, held at 98%, with `test/`, `tools/` and
`scripts/` excluded as test infrastructure. Astro templates are not instrumented,
so the page's behaviour is checked in a browser instead of measured as a
percentage.

## Sources

- `mise run check`, the gate: `.mise.toml`
- `vitest.config.ts`, `scripts/coverage.sh`, `.github/workflows/ci.yml`
