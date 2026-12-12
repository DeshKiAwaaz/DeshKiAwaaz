#!/usr/bin/env bash
# Writes a list of SHA-256 fingerprints of all articles and data files, stamps it
# with OpenTimestamps (anchored in Bitcoin), and commits both to the `proofs` branch.
# Verify later with: ots verify <file>.txt.ots
set -euo pipefail
sha="$(git rev-parse HEAD)"
stamp="$(date -u +%Y-%m-%dT%H%M%SZ)"
dir="proofs/$(date -u +%Y/%m)"
name="$stamp-${sha:0:7}.txt"
manifest="$(mktemp)"
{
  echo "देश की आवाज़: content fingerprints"
  echo "commit: $sha"
  echo "time (UTC): $stamp"
  echo
  git ls-files -z src/content src/data | xargs -0 sha256sum
} > "$manifest"

work="$(mktemp -d)"
header="$(git config --get http.https://github.com/.extraheader || true)"
remote="$(git remote get-url origin)"
if git ls-remote --exit-code --heads origin proofs >/dev/null 2>&1; then
  git -c http.https://github.com/.extraheader="$header" clone -q --depth 1 --branch proofs "$remote" "$work"
else
  git init -q -b proofs "$work"
  printf '# Proofs\n\nEach file lists SHA-256 fingerprints of the site content at one commit.\nThe matching .ots file proves the list existed at that time.\nCheck one: `ots verify <file>.txt.ots` (https://opentimestamps.org).\n' > "$work/README.md"
fi
mkdir -p "$work/$dir"
cp "$manifest" "$work/$dir/$name"
ots stamp "$work/$dir/$name"
cd "$work"
git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
git add -A
git commit -q -m "Proof for $sha"
git -c http.https://github.com/.extraheader="$header" push -q "$remote" HEAD:proofs
echo "stamped $dir/$name"
