---
name: release
description: Cut an unretardit release, the whole shebang - docs sweep (CHANGELOG, README, brain, the copy), then the version bump in package.json, the gate, the commit, the annotated tag and the push, then the deploy to Cloudflare Pages and the GitHub release. Use when the user says "cut a release", "release", "tag vX.Y.Z", or "the whole release shebang".
---

# Release shebang

Everything between "the code is on master" and "the site is live with this version".
Pushing the tag is what publishes the release, so there is no undo once step 3 runs:
a bad tag means a new patch release.

## 0. What a release publishes

The GitHub release (`Arzaroth/unretardit`), with the changelog section as its notes,
and the deployed site on Cloudflare Pages at the domain chosen in
[TODO.md](../../TODO.md). The version lives in `package.json` and nowhere else; the
site prints it, and `tools/check_release.mjs` refuses a released version with no
dated section in `CHANGELOG.md` or a tag disagreeing with it. There is nothing to
install: a release is the tag, the changelog, the build and the deploy.

## 1. Pre-flight

- On `master`, working tree clean, level with `origin/master` (Forgejo, the source of
  truth). Stash unrelated dirty files and restore them afterwards.
- Anything still on a feature branch is not in this release: finish it first (the
  **feature-treatment** skill) or leave it out on purpose.
- Last version: `git describe --tags --abbrev=0` (tags are `vX.Y.Z`; before the first
  release `package.json` says `0.0.0` and there is no tag). Pick the next semver:
  minor for a new property, feature or user-visible behaviour, patch for a fix-only
  change. The first release from `0.0.0` is `0.1.0`, when the converter ships.

## 2. Docs sweep (review against `git diff v<last>..HEAD`)

- **CHANGELOG.md `[Unreleased]`** covers every user-visible change since the last tag;
  this is a completeness check against `git log v<last>..HEAD --oneline`. That section
  becomes the release notes verbatim.
- The changelog's link reference for the version and its compare link, which
  `check_release` requires.
- **README.md**: the status line, the run commands.
- **brain/**: every doc a change made wrong is fixed (the **brain** skill has the
  checklist), the indexes list what shipped, and the approved copy in
  `brain/features/converter-page.md` matches what the page prints.
- **ROADMAP.md**: the milestone the release closes is ticked.
- The toolchain: `.mise.toml` and `package.json` `engines` carry the same Node floor.
- No em dash anywhere in the shipped copy or docs: `tools/no_em_dash.sh`.
- Commit the sweep as `[master] docs(release): ...`.

## 3. Cut it

```bash
node -e 'const f="package.json";const p=JSON.parse(require("node:fs").readFileSync(f,"utf8"));p.version="<x.y.z>";require("node:fs").writeFileSync(f,JSON.stringify(p,null,2)+"\n")'
# move [Unreleased] into "## [x.y.z] - <UTC date>", keep an empty [Unreleased] above it
mise run check                     # the gate, including the release check
git add -A && git commit -m "[master] chore(release): <x.y.z>"
git tag -a "v<x.y.z>" -m "unretardit <x.y.z>"
git push origin master && git push origin "v<x.y.z>"
```

The gate must be green before the commit; a failing check_release means the changelog
and `package.json` disagree, so fix that rather than the version. The GitHub mirror
syncs on commit; confirm the tag reached GitHub
(`gh api repos/Arzaroth/unretardit/git/refs/tags/v<x.y.z>`) before watching for the
release.

## 4. The release and the deploy

```bash
gh release create "v<x.y.z>" -R Arzaroth/unretardit --notes-file <changelog section>
gh run list -R Arzaroth/unretardit --workflow deploy --limit 1 --json databaseId --jq '.[0].databaseId'
gh run watch <run> -R Arzaroth/unretardit --exit-status
```

The deploy workflow runs the gate, then `wrangler deploy` publishes `dist/` with
`CLOUDFLARE_API_TOKEN`. Read a failing job with `gh run view <run> --log-failed`. A
re-run executes the workflow and the code at the tag, so it only helps with a
transient failure (a runner, the network, Cloudflare). Anything else is fixed on
`master` and shipped as the next patch release; never move or reuse a tag. A failed
deploy leaves the previous build live: the site is not half-published.

## 5. Verify it is live

```bash
curl -fsSL https://<domain>/ | grep -o "<x.y.z>"
gh release view "v<x.y.z>" -R Arzaroth/unretardit --json url,name --jq '.url'
```

The version the page prints is the one `package.json` carried at the tag, so a
mismatch means the deploy ran from a different commit.

## Done when

The tag is pushed on Forgejo and reached GitHub, the GitHub release has its notes,
the live page prints the version, and `CHANGELOG.md` has a dated section for it.
Report the version and the release URL.
