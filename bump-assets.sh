#!/bin/sh
# GitHub Pages serves assets with max-age=14400 (4h) and cannot send custom headers,
# so a changed i18n.js can lag behind the HTML for hours. Stamp every asset URL with a
# content hash: the URL changes whenever CSS/JS changes, and browsers must refetch.
# Run before committing any change to assets/. Idempotent.
set -eu
cd "$(dirname "$0")"
ver=$(cat assets/css/style.css assets/js/i18n.js assets/js/app.js | sha256sum | cut -c1-10)
for f in ./*.html; do
  perl -pi -e 's{(assets/(?:css|js)/[A-Za-z0-9_.-]+\.(?:css|js))(\?v=[0-9a-f]+)?}{$1?v='"$ver"'}g' "$f"
done
echo "assets stamped ?v=$ver"
