#!/usr/bin/env bash
# Replaces the `site` branch with one commit holding the built site.
# Usage: scripts/publish-site-branch.sh dist
set -euo pipefail
src="$(cd "$1" && pwd)"
source_sha="$(git rev-parse HEAD)"
work="$(mktemp -d)"
cp -a "$src/." "$work/"
cd "$work"
git init -q -b site
git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
echo "$source_sha" > .source-commit
git add -A
git commit -q -m "Built site from $source_sha"
remote="$(git -C "$OLDPWD" remote get-url origin)"
# actions/checkout stores the token as an extra header on the original checkout.
header="$(git -C "$OLDPWD" config --get http.https://github.com/.extraheader || true)"
git -c http.https://github.com/.extraheader="$header" push -q --force "$remote" site:site
echo "site branch now at $(git rev-parse --short HEAD) (from $source_sha)"
