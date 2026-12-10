# Builds index.html: inlines the lab scene (from ../v3d/lab5.html) and the character SVG.
import json, pathlib
here = pathlib.Path(__file__).parent
t = (here / 'template.html').read_text()
lab = (here / '../v3d/lab5.html').read_text()
scene = lab[lab.index('/* ------- lights ------- */'):lab.index('/* ------- compose: bloom for glow ------- */')]
svg = (here / '../v3d/char/char3.svg').read_text()
assert '</script' not in svg
cdn = 'https://cdn.jsdelivr.net/npm/three@0.187.0/'
imap = json.dumps({"imports": {"three": cdn + "build/three.module.js", "three/addons/": cdn + "examples/jsm/"}})
out = t.replace('__IMPORTMAP__', imap).replace('__SCENE__', scene).replace('__SVG__', svg)
(here / 'index.html').write_text(out)
print('index.html', len(out))
