# Architecture

| Doc | What it covers |
| --- | --- |
| [converter.md](converter.md) | The unit model, the property types, the factors, temperature, rounding, the refusal |
| (Planned) the page | Layout, progressive enhancement, the quick lookup, covered by the browser suite |

The build is a single Astro package: `src/lib/` holds the conversion as plain
TypeScript with no Astro import, so it is testable on its own, and `src/pages/`
holds the template that calls it. The gate is `mise run check`: types, the
coverage floor, the build, shellcheck, the em dash check, the release check. CI
runs the same steps on GitHub-hosted runners.

## What is measured

Line coverage over `src/**/*.ts`, held at 98%, with `test/`, `tools/` and
`scripts/` excluded as test infrastructure. Astro templates are not instrumented,
so the page's behaviour is checked in a browser instead of measured as a
percentage.

## Sources

- `mise run check`, the gate: `.mise.toml`
- `vitest.config.ts`, `scripts/coverage.sh`, `.github/workflows/ci.yml`
