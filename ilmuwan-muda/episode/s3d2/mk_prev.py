import re, json, pathlib, os, subprocess
here = pathlib.Path(__file__).resolve().parent
L = (here/'timeline2.js').read_text().split('\n')
head = '\n'.join(L[:97])
full = '\n'.join(L)
i = full.index('const rimV'); j = full.index('window.__chunks')
rend = full[i:j]
rend = rend.replace("const L = LP[lpn];", "const L = LPF[lpn];").replace("clamp(Math.atan(KEYSTAT.r * .9 / dist), .22, .7)", "clamp(Math.atan(KEYSTAT.r * .8 / dist), .13, .7)").replace("flashAt(t)", "FLASHP(t)").replace("if (!noOv) drawOverlay(ctx, t);", "")
rend = re.sub(r"const k = clamp\(u / \(S\.b - S\.a\)\).*?(?=const vp = curVP\(\))", "const cm = CAM2D(t); FX.uCam.value.set(cm[0], cm[1], cm[2], cm[3]);\n  ", rend, flags=re.S)
tail = (here/'prev_tail.js').read_text()
tail_end = "window.renderAt = renderAt; window.__studio = { SHOTS, CAMS, RIG, R, SZ, CH };\nawait document.fonts.load('700 40px Oswald'); await document.fonts.ready;\nwindow.__ready = true;\n"
(here/'timeline_prev.js').write_text(head + '\n' + tail + '\n' + rend + tail_end.replace('DUR','DUR'))
json.dump([{'id':'p1','a':0,'b':2.5,'plate':'lb_end','z0':1,'z1':1},{'id':'p2','a':2.5,'b':5.0,'plate':'cl_low','z0':1,'z1':1}], open(here/'shots_prev.json','w'))
