#!/bin/bash
# Episode 2 "Ikan Peliharaan Gue Hilang": one page per scene (so fixing one scene never rebuilds the rest).
#   bash scripts/build_ep2.sh 01        -> web/ep2_s01.html   (only needs that scene's assets: set NEED in web/ep2/sNN.js header comment `// NEED: cat,vario`)
#   bash scripts/build_ep2.sh all       -> web/ep2_all.html   (every scene; frame(t) picks the scene by time)
cd "$(dirname "$0")/../web" || exit 1
HELP="$(awk '/^\/\/ ---- acting helpers/{f=1} f' _main20_a.js)"
build() { # $1 = out name, rest = scene files
  out="$1"; shift
  { cat _head5.js _ep2_a.js; echo "$HELP"; cat _ep2_b.js; for f in "$@"; do cat "$f"; done; cat _ep2_z.js; } > "$out"
  # syntax check of the module (a stray // comment pasted mid-line once silently killed a whole page)
  python3 -I -c "import sys;s=open(sys.argv[1]).read();open(sys.argv[2],'w').write(s[s.index('<script type=\"module\">')+22:s.rindex('</script>')])" "$out" "/tmp/_ep2chk.mjs" && node --check /tmp/_ep2chk.mjs || { echo "SYNTAX ERROR in $out"; return 1; }
  echo "web/$out built from $*"
}
if [ "$1" = "all" ]; then build ep2_all.html ep2/s*.js
else for n in "$@"; do build "ep2_s$n.html" "ep2/s$n.js"; done; fi
