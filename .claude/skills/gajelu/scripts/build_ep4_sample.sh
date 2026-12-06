#!/bin/bash
# Sampel 10 s "semua pembenaran" dari ep4 Part 3 (reveal air terjun, VO 48.38-58.12 + jeda beat 0.8 s). TIDAK mengubah Part 1-3: halaman = rakitan Part 3 (common + alive) + ep4/sample_*.js, dengan tambalan sed pada SALINAN keluaran.
#   bash scripts/build_ep4_sample.sh   -> web/ep4_sample.html   (window.frame(t) = detik LOKAL 0..SAMPLE.DUR ; ?t=..)
cd "$(dirname "$0")/../web" || exit 1
mkdir -p /tmp/ep4chk; out=ep4_sample.html; p=3
HEAD="$(sed "s#^const Q = new URLSearchParams(location.search);#const Q = new URLSearchParams(location.search); globalThis.EP4 = true; globalThis.PART = $p; globalThis.EXTRA_CLEAR = [[-6.0, -18.0, 4.5], [-3.5, -16.5, 3.5], [-4.2, -15.6, 3.0], [8, -17, 5]];#" _head5.js)"
HEAD="$(printf '%s' "$HEAD" | python3 -I -c "import sys;s=sys.stdin.read();f=open('ep4/p3_flags.js').read().replace(\"ofoliage: '1' }\",\"ofoliage: '1', alive: '0' }\");i=s.index('const Q = new URLSearchParams');sys.stdout.write(s[:i]+f+chr(10)+s[i:])")"      # paket anti-bug P3 + alive=0 (gerak hidup terus-menerus dimatikan: pose ditahan)
HELP="$(awk '/^\/\/ ---- acting helpers/{f=1} f' _main20_a.js | sed "s#EP2 ? 'audio2/ep2_words.json' : 'audio/vo_words.json'#'audio4/part$p""_words.json'#")"
{ echo "$HEAD"; cat _ep4_a.js; echo "$HELP"; cat _ep4_b.js ep4/p1_common.js ep4/p3_common.js ep4/p3_s00_alive.js ep4/sample_scene.js _ep4_z.js; } > "$out"
python3 -I - "$out" <<'PY'
import sys
f=sys.argv[1]; s=open(f).read()
def rep(a,b):
    global s
    assert a in s, a[:60]
    s=s.replace(a,b,1)
rep("(c.text.length > 16 ? 44 : 52) * (W / 720)", "58 * (W / 720)")                    # resep caption: 58*W/720
rep("cy = H * 0.76;", "cy = H * 0.70;")
rep("const pa = pls(47.0, 48.6, tt); if (pa > 0.01) pointAt(ucup", "const pa = 0; if (pa > 0.01) pointAt(ucup")                                                    # resep caption: y 0.70
rep("const showB = !(tt >= 54.86 && tt < 58.14);", "const showB = globalThis.SAMPLE_SHOWB !== undefined ? globalThis.SAMPLE_SHOWB : !(tt >= 54.86 && tt < 58.14);")
rep("const base = ss(58.0, 58.3, t) * (1 - ss(165.9, 166.9, t))", "const base = ss(globalThis.SAMPLE_FALLT || 58.0, (globalThis.SAMPLE_FALLT || 58.0) + 0.3, t) * (1 - ss(165.9, 166.9, t))")
rep("caption(t); ending(t);", "caption(Math.min(t, globalThis.SAMPLE_CAPTMAX || 1e9)); ending(t);")        # caption dikunci di jendela sampel (V1 diperpanjang 58.36, kalimat berikut tak boleh muncul)
rep("window.frame(+(Q.get('t') || 0));", open('ep4/sample_wrap.js').read()+"\nwindow.frame(+(Q.get('t') || 0));")
rep("play(C, 'standing_relax', t * 0.8 + IX3[n] * 1.3)", "play(C, 'standing_relax', t * (globalThis.SAMPLE_IDLE || 0.8) + IX3[n] * 1.3)")          # idle melambat (0.3x): napas/geser berat badan jarang, bukan terus-menerus
open(f,'w').write(s)
i=s.index('<script type="module">')+22; open('/tmp/ep4chk/sample.mjs','w').write(s[i:s.rindex('</script>')])
PY
node --check /tmp/ep4chk/sample.mjs && echo "web/$out built"
