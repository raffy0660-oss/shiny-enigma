#!/bin/bash
# Ep1 "Dua Penonton" (Kampung GajeLu - Misi Jadi Terkenal): satu halaman web/terkenal_ep1.html (semua scene), atau satu scene untuk uji cepat.
#   bash scripts/build_terkenal.sh            -> web/terkenal_ep1.html (tk/s*.js semua)
#   bash scripts/build_terkenal.sh 05 11      -> web/terkenal_ep1_s05.html, web/terkenal_ep1_s11.html (satu berkas tk/sNN.js)
# Halaman = _head5.js (+globals EP4/TK + paket anti-bug ep4/p3_flags.js) + _tk_a.js (pemeran, TUNE, grade) + acting helpers (_main20_a.js) + _tk_b.js (speaker, caption, kamera, mood)
#           + tk/p3core.js (pose halus) + tk/sets.js (kamar, laptop, HP, teras, pisang, dapur, teori, halaman malam) + tk/s*.js + _tk_z.js (frame loop, qaScan)
# Data: python3 -I scripts/terkenal_data.py -> terkenal/ep1_{words,spk,env}.json (waktu VIDEO = VO + jeda). Durasi = 155.938 s = 3743 frame @24.
cd "$(dirname "$0")/../web" || exit 1
mkdir -p /tmp/tkchk
build() { out="$1"; shift
  HEAD="$(sed "s#^const Q = new URLSearchParams(location.search);#const Q = new URLSearchParams(location.search); globalThis.EP4 = true; globalThis.PART = 1; globalThis.TK = true; globalThis.EXTRA_CLEAR = [[-6.0, -18.0, 4.5], [-3.5, -16.5, 3.5], [-4.2, -15.6, 3.0], [8, -17, 5]];#" _head5.js)"
  HEAD="$(printf '%s' "$HEAD" | python3 -I -c "import sys;s=sys.stdin.read();f=open('ep4/p3_flags.js').read();i=s.index('const Q = new URLSearchParams');sys.stdout.write(s[:i]+f+chr(10)+s[i:])")"
  HELP="$(awk '/^\/\/ ---- acting helpers/{f=1} f' _main20_a.js | sed "s#EP2 ? 'audio2/ep2_words.json' : 'audio/vo_words.json'#'terkenal/ep1_words.json'#")"
  { echo "$HEAD"; cat _tk_a.js; echo "$HELP"; cat _tk_b.js tk/p3core.js tk/sets.js; for f in "$@"; do cat "$f"; done; cat _tk_z.js; } > "$out"
  python3 -I -c "import sys;s=open(sys.argv[1]).read();open(sys.argv[2],'w').write(s[s.index('<script type=\"module\">')+22:s.rindex('</script>')])" "$out" "/tmp/tkchk/$out.mjs" && node --check "/tmp/tkchk/$out.mjs" || { echo "SYNTAX ERROR in $out"; return 1; }
  echo "web/$out built from $*"; }
if [ $# -eq 0 ]; then build terkenal_ep1.html $(ls tk/s[0-9]*.js); else for n in "$@"; do build "terkenal_ep1_s$n.html" "tk/s$n.js"; done; fi
