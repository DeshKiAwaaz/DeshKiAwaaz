#!/usr/bin/env bash
# Asks the Internet Archive to save the home page and every article changed since
# the given commit (all articles if there is none). Usage: archive-articles.sh <before-sha>
set -uo pipefail
before="${1:-}"
site="${SITE_URL:-$(grep -oE "site: *'[^']+'" astro.config.mjs | cut -d"'" -f2)}"
if [[ -n "$before" && ! "$before" =~ ^0+$ ]] && git cat-file -e "$before" 2>/dev/null; then
  files="$(git diff --name-only --diff-filter=AM "$before" HEAD -- src/content/articles)"
else
  files="$(git ls-files src/content/articles)"
fi
urls=("$site/")
for f in $files; do
  slug="$(basename "$f")"; slug="${slug%.*}"
  urls+=("$site/$slug/")
done
for u in "${urls[@]}"; do
  # Only archive pages that are really ours (not a parked or error page).
  if ! curl -fsS -m 30 "$u" | grep -q "github.com/DeshKiAwaaz/DeshKiAwaaz"; then
    echo "skip (not live yet): $u"; continue
  fi
  code="$(curl -s -o /dev/null -m 180 -w '%{http_code}' "https://web.archive.org/save/$u")"
  echo "archive.org $code: $u"
  sleep 10 # the free save service allows only a few requests a minute
done
