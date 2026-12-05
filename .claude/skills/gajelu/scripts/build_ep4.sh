#!/bin/bash
# Episode 4 "Berburu Harta Karun": one page per PART (VO c022893a / 5234fa7e / 8ae5a81d), optionally a single scene for quick tests.
#   bash scripts/build_ep4.sh 1            -> web/ep4_p1.html  (all of web/ep4/p1_s*.js)
#   bash scripts/build_ep4.sh 1 03 07      -> web/ep4_p1_s03.html, web/ep4_p1_s07.html (one scene each)
#   bash scripts/build_ep4.sh all          -> ep4_p1.html ep4_p2.html ep4_p3.html (parts without scene files are skipped)
# Page = _head5.js (+EP4 globals) + _ep4_a.js (cast, sets, TUNE light) + acting helpers (_main20_a.js) + _ep4_b.js (speakers, captions, camera) + ep4/pN_s*.js + _ep4_z.js (frame loop, ending)
# Data: python3 -I scripts/ep4_data.py  ->  web/audio4/partN_{words,spk,env}.json   Duration of the page = VO + tail (see _ep4_b.js PARTS)
cd "$(dirname "$0")/../web" || exit 1
mkdir -p /tmp/ep4chk
build() { p="$1"; out="$2"; shift 2
  HEAD="$(sed "s#^const Q = new URLSearchParams(location.search);#const Q = new URLSearchParams(location.search); globalThis.EP4 = true; globalThis.PART = $p; globalThis.EXTRA_CLEAR = [[-6.0, -18.0, 4.5], [-3.5, -16.5, 3.5], [-4.2, -15.6, 3.0], [8, -17, 5]];#" _head5.js)"
  [ "$p" = 3 ] && HEAD="$(printf '%s' "$HEAD" | python3 -I -c "import sys;s=sys.stdin.read();f=open('ep4/p3_flags.js').read();i=s.index('const Q = new URLSearchParams');sys.stdout.write(s[:i]+f+chr(10)+s[i:])")"       # Part 3: paket anti-bug default ON (ep4/p3_flags.js)
  HELP="$(awk '/^\/\/ ---- acting helpers/{f=1} f' _main20_a.js | sed "s#EP2 ? 'audio2/ep2_words.json' : 'audio/vo_words.json'#'audio4/part$p""_words.json'#")"
  { echo "$HEAD"; cat _ep4_a.js; echo "$HELP"; cat _ep4_b.js; for f in "$@"; do cat "$f"; done; cat _ep4_z.js; } > "$out"
  python3 -I -c "import sys;s=open(sys.argv[1]).read();open(sys.argv[2],'w').write(s[s.index('<script type=\"module\">')+22:s.rindex('</script>')])" "$out" "/tmp/ep4chk/$out.mjs" && node --check "/tmp/ep4chk/$out.mjs" || { echo "SYNTAX ERROR in $out"; return 1; }
  echo "web/$out built from $*"; }
part() { p="$1"; shift; files=$(ls ep4/p${p}_s*.js 2>/dev/null); common=""; [ "$p" -gt 1 ] && common="ep4/p1_common.js"; [ -f ep4/p${p}_common.js ] && common="$common ep4/p${p}_common.js"; [ -z "$files" ] && { echo "part $p: no scene files yet (ep4/p${p}_s*.js), skipped"; return 0; }
  if [ $# -eq 0 ]; then build "$p" "ep4_p$p.html" $common $files; else for n in "$@"; do build "$p" "ep4_p${p}_s$n.html" $common "ep4/p${p}_s$n.js"; done; fi; }
if [ "$1" = "all" ]; then for p in 1 2 3; do part $p; done; else p="$1"; shift; part "$p" "$@"; fi
