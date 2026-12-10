#!/usr/bin/env bash
# Run from the repository root with Inkscape, ImageMagick and DejaVu Sans installed.
set -euo pipefail
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
fonts=/usr/share/fonts/truetype/dejavu
inkscape web/assets/icon.svg --export-width=68 --export-height=68 --export-filename="$tmp/fs.png"
convert web/assets/luna-dashboard.jpg -gravity West -crop 98.6%x100%+0+0 +repage -resize 652x454 "$tmp/luna.png"
convert -size 1200x630 gradient:'#152823-#0b1518' -rotate 90 -resize '1200x630!' \
  -fill none -stroke '#315046' -strokewidth 1 -draw "roundrectangle 30,30 1170,600 18,18" \
  -fill '#142024' -stroke '#547c6d' -strokewidth 2 -draw "roundrectangle 481,80 1145,550 16,16" \
  "$tmp/luna.png" -geometry +487+92 -composite \
  "$tmp/fs.png" -geometry +74+81 -composite \
  -font "$fonts/DejaVuSansMono.ttf" -pointsize 20 -fill '#a9edcc' -stroke none -annotate +75+194 'DEVELOPER PORTFOLIO' \
  -font "$fonts/DejaVuSans-Bold.ttf" -pointsize 69 -fill '#f1f8f3' -annotate +73+292 'Farhan' \
  -fill '#a9edcc' -annotate +73+371 'Sadat' \
  -font "$fonts/DejaVuSans.ttf" -pointsize 24 -fill '#c1d3cb' -annotate +76+441 'Software projects' \
  -annotate +76+476 'and interactive demos' \
  -font "$fonts/DejaVuSansMono.ttf" -pointsize 17 -fill '#a9edcc' -annotate +489+577 'LUNA  /  FICTIONAL DATA' \
  -strip -sampling-factor 4:2:0 -quality 91 web/assets/portfolio-share.jpg
