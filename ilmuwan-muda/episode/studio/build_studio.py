# Builds studio.html: reuses the lab + character code from ../../hp/template.html, replaces the loop with the EP1 timeline engine.
import json, pathlib
here = pathlib.Path(__file__).parent
hp = here / '../../hp'
t = (hp / 'template.html').read_text()
lab = (hp / '../v3d/lab5.html').read_text()
scene = lab[lab.index('/* ------- lights ------- */'):lab.index('/* ------- compose: bloom for glow ------- */')]
svg = (hp / '../v3d/char/char3.svg').read_text()
views = {k: (hp / f'../v3d/char/char_{v}.svg').read_text() for k, v in (('L', 'side_l'), ('B', 'back'), ('R', 'side_r'))}
room = (hp / 'room.js').read_text()
props = (here / 'props.js').read_text() + '\n' + (here / 'fire.js').read_text()
tl = (here / 'timeline.js').read_text()
words = json.load(open(here / '../audio/words.json'))['words']
env = json.load(open(here / '../audio/vo_env.json'))
env = env['env'] if isinstance(env, dict) else env
tl = tl.replace('__WORDS__', json.dumps(words, ensure_ascii=False)).replace('__VOENV__', json.dumps([round(x) for x in env]))
cdn = 'https://cdn.jsdelivr.net/npm/three@0.187.0/'
imap = json.dumps({"imports": {"three": cdn + "build/three.module.js", "three/addons/": cdn + "examples/jsm/"}})
i0 = t.index('<script type="text/plain" id="charsvg">'); i1 = t.index('/* ================= loop')
body = t[i0:i1]
def rep(a, b):
    global body
    assert a in body, a[:60]
    body = body.replace(a, b)
rep("import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';", "import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';\nimport { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';")
rep("async function characterImage(ang) {", "async function characterImage(ang, X = {}) {")
rep("const [t, op] = V.table === null ? xf(p, h, b) : xfG(V.table, p, h);", """let [t, op] = V.table === null ? xf(p, h, b) : xfG(V.table, p, h);
    if (X.tilt && HEADP.has(p)) t = `rotate(${X.tilt.toFixed(2)} 300 300) ` + (t || '');
    if (X.arm && V.table === null && (p === 'armR' || p === 'hand')) { const mm = /matrix\\(([-\\d.]+) 0 0 1 ([-\\d.]+) 0\\)/.exec(t || ''); const px = mm ? +mm[1] * 410 + +mm[2] : 410; t = `rotate(${X.arm.toFixed(2)} ${px.toFixed(1)} 395) ` + (t || ''); }
    if (X.bob && HEADP.has(p)) t = `translate(0 ${X.bob.toFixed(2)}) ` + (t || '');""")
rep("charMesh.rotation.y = Math.atan2(camera.position.x - F.x, camera.position.z - F.z);", "charMesh.rotation.y = Math.atan2(camera.position.x - charMesh.position.x, camera.position.z - charMesh.position.z);")
rep("const dv = dust ? dust.visible : false;", "const dv = dust ? dust.visible : false; const HID = [...SMOKE, ...FIRE.list, ...FIRE.smoke, FIRE.embers, HALO, STREAM], sv = HID.map(s => s.visible); HID.forEach(s => s.visible = false);")
rep("if (dust) dust.visible = dv; shadowMesh.visible = true;", "if (dust) dust.visible = dv; shadowMesh.visible = true; HID.forEach((s, i) => s.visible = sv[i]);")
rep("  V.root.setAttribute('width', HW); V.root.setAttribute('height', HH);", "  if (V.soot) V.soot.forEach(el => { el.setAttribute('opacity', (X.soot || 0).toFixed(2)); el.setAttribute('display', X.soot > .02 ? 'inline' : 'none'); });\n  V.root.setAttribute('width', HW); V.root.setAttribute('height', HH);")
rep("ctx.globalAlpha = front * front;", "ctx.globalAlpha = front * front * (window.__shaft ?? 1);")
rep("__SCENE__", scene); rep("__ROOM__", room + '\n' + props)
body = body.replace('__SVG_L__', views['L']).replace('__SVG_B__', views['B']).replace('__SVG_R__', views['R']).replace('__SVG__', svg)
head = f'''<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>EP1 studio</title>
<style>html,body{{margin:0;background:#000}}canvas{{display:block;max-width:100vw;max-height:100vh}}</style>
<script type="importmap">{imap}</script></head><body>
<canvas id="out" width="720" height="1280"></canvas><div id="status" hidden></div><div id="loading" hidden></div>
'''
out = head + body + tl + '\n</script></body></html>'
(here / 'studio.html').write_text(out)
print('studio.html', len(out))
