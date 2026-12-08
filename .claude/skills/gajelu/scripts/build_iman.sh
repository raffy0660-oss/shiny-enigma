#!/bin/bash
# Film "Tiga Unsur dalam Satu Cahaya": satu halaman 16:9 (web/iman.html) atau satu scene untuk uji cepat.
#   bash scripts/build_iman.sh            -> web/iman.html   (iman/common.js + iman/s01.js ... s13.js)
#   bash scripts/build_iman.sh 05 06      -> web/iman_s05.html, web/iman_s06.html (common + scene itu saja)
# Halaman = _iman_a.js (panggung, render, grade, pemeran) + _iman_b.js (waktu VO+jeda, kamera, caption, helper) + iman/common.js (blocking + koreografi) + iman/sNN.js + _iman_z.js (frame loop, qaScan, footqa)
cd "$(dirname "$0")/../web" || exit 1
mkdir -p /tmp/imanchk
build() { out="$1"; shift
  { cat _iman_a.js _iman_b.js iman/common.js; for f in "$@"; do cat "$f"; done; cat _iman_z.js; } > "$out"
  python3 -I -c "import sys;s=open(sys.argv[1]).read();open(sys.argv[2],'w').write(s[s.index('<script type=\"module\">')+22:s.rindex('</script>')])" "$out" "/tmp/imanchk/$out.mjs" && node --check "/tmp/imanchk/$out.mjs" || { echo "SYNTAX ERROR in $out"; return 1; }
  echo "web/$out built"; }
if [ $# -eq 0 ]; then build iman.html $(ls iman/s[0-9][0-9].js); else for n in "$@"; do build "iman_s$n.html" "iman/s$n.js"; done; fi
