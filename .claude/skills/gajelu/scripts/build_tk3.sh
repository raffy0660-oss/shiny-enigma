#!/bin/bash
# Ep2 "Viral Banget" (Kampung GajeLu - Misi Jadi Terkenal, bagian 2): satu halaman web/terkenal_ep3.html (semua scene tk2/s*.js), atau satu scene untuk uji cepat.
#   bash scripts/build_tk2.sh            -> web/terkenal_ep3.html
#   bash scripts/build_tk2.sh 01 03      -> web/terkenal_ep3_s01.html, ... (satu berkas tk2/sNN.js)
# Halaman = _head5.js + p3_flags + _tk3_a.js (pemeran + Tuan Buas + Koh Wilim, TUNE, grade) + acting helpers (_main20_a.js) + _tk3_b.js + tk/p3core.js + tk2/sets.js (kamar, HP) + tk2/sets2.js (lapangan, warung) + tk2/s*.js + _tk3_z.js
# Data: python3 -I scripts/tk2_align.py -> terkenal/ep2_{words,spk,env}.json (waktu video = waktu VO, 150.674 s)
cd "$(dirname "$0")/../web" || exit 1
mkdir -p /tmp/tkchk
build() { out="$1"; shift
  HEAD="$(sed "s#^const Q = new URLSearchParams(location.search);#const Q = new URLSearchParams(location.search); globalThis.EP4 = true; globalThis.PART = 1; globalThis.TK = true; globalThis.EXTRA_CLEAR = [[-6.0, -18.0, 4.5], [-3.5, -16.5, 3.5], [-4.2, -15.6, 3.0], [8, -17, 5]];#" _head5.js)"
  HEAD="$(printf '%s' "$HEAD" | python3 -I -c "import sys;s=sys.stdin.read();f=open('ep4/p3_flags.js').read();i=s.index('const Q = new URLSearchParams');sys.stdout.write(s[:i]+f+chr(10)+s[i:])")"
  HELP="$(awk '/^\/\/ ---- acting helpers/{f=1} f' _main20_a.js | sed "s#EP2 ? 'audio2/ep2_words.json' : 'audio/vo_words.json'#'terkenal/ep3_words.json'#")"
  { echo "$HEAD"; cat _tk3_a.js; echo "$HELP"; cat _tk3_b.js tk/p3core.js tk2/sets.js tk2/sets2.js tk3/sets3.js; for f in "$@"; do cat "$f"; done; cat _tk3_z.js; } > "$out"
  python3 -I -c "import sys;s=open(sys.argv[1]).read();open(sys.argv[2],'w').write(s[s.index('<script type=\"module\">')+22:s.rindex('</script>')])" "$out" "/tmp/tkchk/$out.mjs" && node --check "/tmp/tkchk/$out.mjs" || { echo "SYNTAX ERROR in $out"; return 1; }
  echo "web/$out built from $*"; }
if [ $# -eq 0 ]; then build terkenal_ep3.html $(ls tk3/s[0-9]*.js); else for n in "$@"; do build "terkenal_ep3_s$n.html" "tk3/s$n.js"; done; fi
