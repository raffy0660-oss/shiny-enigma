#!/bin/bash
# Episode 3 "Bakso Tergantung": one page per scene.  bash scripts/build_ep3.sh 01 | all  -> web/ep3_s01.html | web/ep3_all.html
cd "$(dirname "$0")/../web" || exit 1
HEAD="$(sed "s#^const Q = new URLSearchParams(location.search);#const Q = new URLSearchParams(location.search); globalThis.EP3 = true; globalThis.EXTRA_CLEAR = [[-6.0, -18.0, 4.5], [-3.5, -16.5, 3.5], [3.7, 12.4, 4.5], [1.5, 8, 4], [15.5, 7.5, 6.5]];#" _head5.js)"
HELP="$(awk '/^\/\/ ---- acting helpers/{f=1} f' _main20_a.js | sed "s#EP2 ? 'audio2/ep2_words.json' : 'audio/vo_words.json'#'audio3/ep3_words.json'#")"
build() { out="$1"; shift
  { echo "$HEAD"; cat _ep3_a.js; echo "$HELP"; cat _ep3_b.js; for f in "$@"; do cat "$f"; done; cat _ep3_z.js; } > "$out"
  python3 -I -c "import sys;s=open(sys.argv[1]).read();open(sys.argv[2],'w').write(s[s.index('<script type=\"module\">')+22:s.rindex('</script>')])" "$out" "/tmp/_ep3chk.mjs" && node --check /tmp/_ep3chk.mjs || { echo "SYNTAX ERROR in $out"; return 1; }
  echo "web/$out built from $*"; }
if [ "$1" = "all" ]; then build ep3_all.html ep3/s*.js; else for n in "$@"; do build "ep3_s$n.html" "ep3/s$n.js"; done; fi
