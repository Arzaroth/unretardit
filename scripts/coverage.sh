#!/usr/bin/env bash
# Line coverage over src/, via vitest. Astro templates are not instrumented, so
# the pages are covered by the browser suite instead; test/, tools/ and scripts/
# are test infrastructure and stay out of the measurement.
#
#   scripts/coverage.sh              summary, then the files with the most
#                                    uncovered lines
#   scripts/coverage.sh --check      fail below UNRETARDIT_COVERAGE_FLOOR (98)
#   scripts/coverage.sh -- ARGS      everything after -- goes to vitest
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
TOP="${UNRETARDIT_COVERAGE_TOP:-15}"
FLOOR="${UNRETARDIT_COVERAGE_FLOOR:-98}"

if [[ -t 1 ]]; then B="\033[0;34m"; G="\033[0;32m"; Y="\033[0;33m"; R="\033[0;31m"; Z="\033[0m"; else B=""; G=""; Y=""; R=""; Z=""; fi
info()    { printf '%b\n' "${B}$*${Z}"; }
success() { printf '%b\n' "${G}$*${Z}"; }
warn()    { printf '%b\n' "${Y}$*${Z}"; }
fail()    { printf '%b\n' "${R}$*${Z}" >&2; }

MODE=summary
EXTRA=()
while [[ $# -gt 0 ]]; do
  case "$1" in
  --check) MODE=check ;;
  --help | -h)
    sed -n '2,8p' "${BASH_SOURCE[0]}" | sed 's/^# \?//'
    exit 0
    ;;
  --) shift; EXTRA=("$@"); break ;;
  *)
    fail "unknown option: $1 (pass vitest flags after --)"
    exit 1
    ;;
  esac
  shift
done

cd "$REPO_DIR"

VITEST=(npx vitest run --coverage --coverage.reporter=text --coverage.reporter=json-summary)
if [[ "$MODE" == check ]]; then
  VITEST+=(--coverage.thresholds.lines "$FLOOR")
fi

info "Running coverage, floor ${FLOOR}% of lines..."
"${VITEST[@]}" ${EXTRA[@]+"${EXTRA[@]}"}

if [[ "$MODE" == check ]]; then
  success "Line coverage is at or above ${FLOOR}%."
  exit 0
fi

SUMMARY="$REPO_DIR/coverage/coverage-summary.json"
if [[ ! -f "$SUMMARY" ]]; then
  warn "No coverage/coverage-summary.json to rank."
  exit 0
fi

info "Most uncovered lines:"
node -e '
  const data = JSON.parse(require("node:fs").readFileSync(process.argv[1], "utf8"));
  const top = Number(process.argv[2]);
  const rows = Object.entries(data)
    .filter(([file, counts]) => file !== "total" && counts.lines && counts.lines.skipped > 0)
    .map(([file, counts]) => ({ file, missed: counts.lines.skipped, pct: counts.lines.pct }))
    .sort((a, b) => b.missed - a.missed);
  if (rows.length === 0) {
    console.log("  (nothing uncovered)");
  } else {
    for (const row of rows.slice(0, top))
      console.log("  " + String(row.missed).padStart(6) + " uncovered  " + row.pct.toFixed(2).padStart(6) + "%  " + row.file);
  }
' "$SUMMARY" "$TOP"
