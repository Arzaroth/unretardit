---
name: feature-treatment
description: Ship a finished unretardit feature branch the full way - rebase onto master, run a max-effort multi-agent code review, fix everything confirmed, update the brain/ knowledge base, pass the gate and CI, merge keeping the layered commits, and cut a release when a milestone closes. Use when the user says "feature treatment", "treat this branch", "review and merge this feature", or names a worktree/branch to ship.
---

# Feature treatment

The pipeline a finished feature branch goes through before it lands: **rebase ->
max review -> fix -> update brain -> gate -> merge -> release -> clean up**.
Nothing merges without an adversarial review and a green gate.

The branch comes from the argument (a branch or worktree name). If none is given,
find it: `wt list` and `git branch` - it is the non-`master` one; worktrees live in
`~/repos/unretardit.worktrees/<branch>`. Confirm which one if ambiguous. Branch
names follow `feature/...`, `fix/...`; every commit subject starts with
`[<branch>]`.

## 1. Rebase onto master

```bash
cd ~/repos/unretardit.worktrees/<branch>   # or the primary checkout if the branch is there
git fetch origin && git rebase origin/master
```

Resolve conflicts if any (the **resolving-merge-conflicts** skill). The branch must
sit directly on `master` so the review and the merge see only this feature. Check
the size: `git diff --name-only origin/master..HEAD | wc -l` must stay under 149;
split along a seam if it does not.

## 2. Max-effort review (parallel finders)

The diff: `git diff origin/master...HEAD` (exclude `package-lock.json` from reading;
a dependency change is reviewed from `package.json`).

Spawn **independent finder subagents in parallel**, each over the same diff with a
different lens. Scale the count to the feature (4-6 is typical):

- **Correctness of the numbers** - line by line: a factor that is not the published
  definition, a reciprocal treated as a factor, temperature converted by
  multiplication alone, the increment applied in the wrong direction, rounding that
  changes an exact value, a unit registered under the wrong property, the quick
  lookup computed from a different source than the converter.
- **The one-way rule** - can anything walk the unit table backwards, invert a
  factor, or expose a reverse conversion through a helper, a flag, or the route?
  The refusal is a property of the code, so a way round it is a finding, not a
  feature request.
- **Tests** - does every factor have its golden test against the definition, and
  does each test assert exactness where the definition is exact? Are the temperature
  increments, the rounding, and the refusal tested? Does a test assert the page
  works without JavaScript?
- **Voice and copy** - the rules in `CLAUDE.md`: deadpan, short sentences, British
  spellings, no em dash, no explanation of the joke, the word in the name never
  applied to a person, and nothing transcribed from the archived site's text.
- **Plainness and privacy** - no framework, no analytics, no fonts or services
  loaded from elsewhere, no storage, no cookie, no session. The shareable result is
  a URL and nothing else. Anything that persists state is a finding.
- **Reuse / simplify** - does new code re-implement what `src/lib/` already has, or
  duplicate the factor table between the page and the quick lookup?

Each finder returns findings as JSON objects `{file, line, severity, summary,
failure_scenario}`, verified (quote the line), most-severe first. Tell them NOT to
fix anything. Then optionally run one **sweep** finder that has the merged list and
hunts only for gaps.

## 3. Fix what's confirmed

Triage the findings. Re-verify a claim before fixing it; finders surface
plausible-but-wrong items too. Fix every confirmed correctness, voice and privacy
issue, and the worthwhile quality ones, as new commits on top
(`[<branch>] fix(<area>): ...`), never by rewriting the reviewed layers. For
anything real but out of scope, add it to `TODO.md` or open a GitHub issue
(`gh issue create -R Arzaroth/unretardit`) rather than dropping it.

## 4. Update the brain

Bring `brain/` in line with what the feature changed - it ships in the SAME merge,
not as a follow-up. Apply the **brain** skill (it has the checklist); the essentials:

- A **Planned** doc the feature built now describes the code, with `## Sources`.
- New feature or behaviour -> `brain/features/<name>.md` plus the rows in
  `brain/features/index.md` and `brain/BRAIN.md`.
- New non-obvious decision -> `brain/decisions.md` with its why. New term ->
  `brain/glossary.md`.
- `ROADMAP.md`: tick the items the branch delivered. `TODO.md`: drop the decisions
  it settled.
- `CHANGELOG.md` `[Unreleased]` has an entry for every user-facing change.

Commit as `[<branch>] docs: ...`, after checking the brain's relative links resolve.

## 5. Gate (must be green before merge)

```bash
mise run check        # types, the coverage floor, the build, shellcheck, em dash, release check
mise run e2e          # the browser suite, when the page exists
```

Every commit must pass on its own, not just the tip; check from clean exports (a
stale `node_modules/` hides a broken layer):

```bash
w=$(mktemp -d)
for c in $(git rev-list --reverse origin/master..HEAD); do
  rm -rf "$w"/* && git archive "$c" | tar -x -m -C "$w"
  (cd "$w" && npm ci --no-audit --no-fund && npm run check && npm test) \
    >/dev/null 2>&1 && echo "ok   $(git log -1 --format=%s "$c")" || echo "FAIL $(git log -1 --format=%s "$c")"
done
rm -rf "${w:?}"
```

## 6. Push and let CI run

`origin` is Forgejo, the source of truth; the GitHub mirror syncs on commit, and CI
runs there. CodeRabbit's slot is shared: one review per hour on this repository, so
check the ledger in `~/.claude/coderabbit/Arzaroth-unretardit.json` and the other
sessions before pushing to a non-draft PR or triggering a review.

```bash
git push --force-with-lease origin <branch>    # the rebase rewrote it
gh pr create -R Arzaroth/unretardit --head <branch> ... || gh pr edit ...
gh pr checks --watch -R Arzaroth/unretardit
```

CI runs types, the coverage floor, the build, shellcheck, the em dash check and the
release check on ubuntu-latest. It must be green.

## 7. Merge (keep the layers)

Fast-forward `master` onto the branch rather than squashing, so the layers survive:

```bash
cd ~/repos/unretardit
git switch master && git pull --ff-only
git merge --ff-only <branch>
git push origin master                          # the mirror carries it; GitHub marks the PR merged
```

## 8. Release

When the branch closes a roadmap milestone, run the **release** skill: minor for a
user-facing feature, patch for a fix-only change. Otherwise leave the changes in
`[Unreleased]`.

## 9. Clean up

```bash
wt remove <branch>                              # worktree and branch
git push origin --delete <branch>
```

## Done when

The feature is on `master`, the brain reflects it, every layer and CI were green,
the branch and worktree are gone, and a release is cut if a milestone closed. Report
a one-line summary of what the review fixed.
