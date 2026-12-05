#!/usr/bin/env bash
# Makes light WebP copies of every photo in images/ so the page loads fast.
#   images/activities/x.png  ->  images/thumbs/sm/activities/x.webp  (lists, 960px wide)
#                            ->  images/thumbs/lg/activities/x.webp  (detail view, 1600px wide)
# The site falls back to the original file when a thumbnail is missing,
# so this is optional: run it after adding new images.   Needs: cwebp (brew install webp)
set -euo pipefail
cd "$(dirname "$0")/.."
command -v cwebp >/dev/null || { echo "cwebp not found: brew install webp"; exit 1; }
find images -type f \( -iname '*.png' -o -iname '*.jpg' -o -iname '*.jpeg' -o -iname '*.webp' \) -not -path 'images/thumbs/*' | while read -r src; do
  rel="${src#images/}"; base="${rel%.*}"
  for size in sm:960 lg:1600; do
    name="${size%%:*}"; w="${size##*:}"; out="images/thumbs/$name/$base.webp"
    [ -f "$out" ] && [ "$out" -nt "$src" ] && continue
    mkdir -p "$(dirname "$out")"
    width=$(sips -g pixelWidth "$src" 2>/dev/null | awk '/pixelWidth/{print $2}')
    if [ -n "$width" ] && [ "$width" -gt "$w" ]; then
      cwebp -quiet -q 78 -metadata none -resize "$w" 0 "$src" -o "$out"
    else
      cwebp -quiet -q 78 -metadata none "$src" -o "$out"   # already small: never upscale
    fi
    echo "made $out"
  done
done
