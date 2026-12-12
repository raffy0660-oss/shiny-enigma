# Bangun index.html (engine EP1 versi 3D penuh): lab + props + api (dipakai ulang dari ../studio) + Rafi chibi 3D + lokasi baru + kamera baru.
import json, pathlib, re
here = pathlib.Path(__file__).resolve().parent
ep = here.parent; root = ep.parent
lab = (root / 'v3d/lab5.html').read_text()
scene = lab[lab.index('/* ------- lights ------- */'):lab.index('/* ------- compose: bloom for glow ------- */')]
room = (root / 'hp/room.js').read_text()
props = (ep / 'studio/props.js').read_text() + '\n' + (here / 'fire3d.js').read_text()
chibi = (root / 'v3d/char/chibi.js').read_text()
chibi = re.sub(r'^export function', 'function', chibi, flags=re.M); chibi = re.sub(r'^export \{[^}]*\};?', '', chibi, flags=re.M)
words = json.load(open(ep / 'audio/words.json'))['words']
env = json.load(open(ep / 'audio/vo_env.json')); env = env['env'] if isinstance(env, dict) else env
def part(n): return (here / n).read_text()
cdn = 'https://cdn.jsdelivr.net/npm/three@0.187.0/'
imap = json.dumps({"imports": {"three": cdn + "build/three.module.js", "three/addons/": cdn + "examples/jsm/"}})
js = '\n'.join([part('core.js'), part('room.js'), props, '/*CHIBI*/', chibi, part('sets.js'), part('acting.js'), part('timeline.js')])
js = js.replace('__WORDS__', json.dumps(words, ensure_ascii=False)).replace('__VOENV__', json.dumps([round(x) for x in env]))
import base64
fontb64 = base64.b64encode((here / 'fonts/oswald-700.woff2').read_bytes()).decode()
html = f'''<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>EP1 s3d</title>
<style>@font-face{{font-family:Oswald;font-weight:700;src:url(data:font/woff2;base64,{fontb64}) format('woff2')}}html,body{{margin:0;background:#000}}canvas{{display:block;max-width:100vw;max-height:100vh}}</style>
<script type="importmap">{imap}</script></head><body>
<canvas id="gl" width="720" height="1280"></canvas><canvas id="out" width="720" height="1280"></canvas>
<script type="module">
{js}
</script></body></html>'''
(here / 'index.html').write_text(html); print('index.html', len(html))
