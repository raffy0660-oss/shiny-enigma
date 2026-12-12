# Bangun index2.html: core2 (post chain) + Rafi chibi + kreatur + plate Cycles + timeline. Usage: build2.py [timeline file]
import json, pathlib, re, sys, base64, os
here = pathlib.Path(__file__).resolve().parent; ep = here.parent; root = ep.parent
tl = sys.argv[1] if len(sys.argv) > 1 else 'timeline2.js'
chibi = (root / 'v3d/char/chibi.js').read_text()
chibi = re.sub(r'^export function', 'function', chibi, flags=re.M); chibi = re.sub(r'^export \{[^}]*\};?', '', chibi, flags=re.M)
def part(n): return (here / n).read_text()
words = json.load(open(ep / 'ep2/words.json'))['words']
env = json.load(open(ep / 'ep2/vo_env.json')); env = env['env'] if isinstance(env, dict) else env
cdn = 'https://cdn.jsdelivr.net/npm/three@0.187.0/'
imap = json.dumps({"imports": {"three": cdn + "build/three.module.js", "three/addons/": cdn + "examples/jsm/"}})
js = '\n'.join([part('core2.js'), chibi, (ep / 's3d/creature.js').read_text(), part('plate.js'), part('acting2.js') if (here / 'acting2.js').exists() else '', part(tl)])
cams = (here / 'cams2.json').read_text() if (here / 'cams2.json').exists() else '{}'; js = js.replace('__CAMS__', cams)
js = js.replace('__WORDS__', json.dumps(words, ensure_ascii=False)).replace('__VOENV__', json.dumps([round(x) for x in env]))
shots = here / os.environ.get('SHOTS','shots2.json'); js = js.replace('__SHOTS__', shots.read_text() if shots.exists() else '[]')
fontb64 = base64.b64encode((ep / 's3d/fonts/oswald-700.woff2').read_bytes()).decode()
html = f'''<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>EP2 s3d2</title>
<style>@font-face{{font-family:Oswald;font-weight:700;src:url(data:font/woff2;base64,{fontb64}) format('woff2')}}html,body{{margin:0;background:#000}}canvas{{display:block;max-width:100vw;max-height:100vh}}</style>
<script type="importmap">{imap}</script></head><body>
<canvas id="gl" width="720" height="1280"></canvas><canvas id="out" width="720" height="1280"></canvas>
<script type="module">
{js}
</script></body></html>'''
outn = os.environ.get('OUT','index2.html'); (here / outn).write_text(html); print(outn, len(html))
