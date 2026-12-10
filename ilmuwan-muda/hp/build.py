# Builds index.html: inlines the lab scene (from ../v3d/lab5.html) and the character SVG.
import json, pathlib
here = pathlib.Path(__file__).parent
t = (here / 'template.html').read_text()
lab = (here / '../v3d/lab5.html').read_text()
scene = lab[lab.index('/* ------- lights ------- */'):lab.index('/* ------- compose: bloom for glow ------- */')]
svg = (here / '../v3d/char/char3.svg').read_text()
views = {k: (here / f'../v3d/char/char_{v}.svg').read_text() for k, v in (('L', 'side_l'), ('B', 'back'), ('R', 'side_r'))}
room = (here / 'room.js').read_text()
assert all('</script' not in s for s in [svg, *views.values()])
cdn = 'https://cdn.jsdelivr.net/npm/three@0.187.0/'
imap = json.dumps({"imports": {"three": cdn + "build/three.module.js", "three/addons/": cdn + "examples/jsm/"}})
out = t.replace('__IMPORTMAP__', imap).replace('__SCENE__', scene).replace('__SVG__', svg).replace('__SVG_L__', views['L']).replace('__SVG_B__', views['B']).replace('__SVG_R__', views['R']).replace('__ROOM__', room)
(here / 'index.html').write_text(out)
print('index.html', len(out))
