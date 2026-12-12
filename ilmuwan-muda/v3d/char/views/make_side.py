# Side views of Rafi.
#  side_l : faces viewer's LEFT  -> we see his left side (tube arm near, pen on ear, raised brow + smirk). Away from window: darker, warm rim on back edge.
#  side_r : faces viewer's RIGHT -> we see his right side (pocket arm near, atom patch). Window side: lit, warm rim on back edge.
# Both drawn in "facing-left" coordinates; side_r is mirrored with mirror(), then its own details are added.
from mirror import mirror as m

P = dict(
  skull='M232 92 C276 72 336 80 360 126 C384 170 380 236 352 276 L330 300 C306 316 276 322 248 314 C232 310 222 302 218 290 '
        'C220 284 220 278 216 272 L220 264 C216 260 214 254 214 246 L204 244 Q194 240 196 232 L214 198 C216 188 214 176 212 160 C208 138 214 112 232 92Z',
  ear='M318 168 C340 150 364 170 360 200 C358 224 344 238 326 232 C318 218 316 190 318 168Z',
  hair='M212 156 C198 100 228 50 290 40 C352 32 404 66 406 132 C408 178 400 220 384 256 L374 244 L368 262 L358 246 L350 258 '
       'C352 226 358 196 362 168 C350 154 334 148 318 156 L316 204 L306 198 C306 180 304 164 302 150 L292 132 L278 150 L268 128 L254 148 L244 126 L234 152 L222 138Z',
  ahoge='M300 46 C286 16 304 -10 340 2 C316 10 308 30 318 46Z',
  neck='M262 296 L258 354 Q300 366 336 352 L332 286Z',
  coat='M250 336 Q300 324 352 336 C372 352 380 380 382 420 C386 520 388 700 390 800 C392 860 394 910 396 946 Q310 958 220 946 '
       'C224 880 226 780 228 700 C230 600 230 520 234 450 C236 400 238 360 250 336Z',
  hood='M318 326 C350 316 384 334 388 366 C392 398 376 420 352 424 C340 404 330 372 318 326Z',
  legN='M270 928 C268 1000 272 1080 276 1140 C278 1170 280 1192 280 1212 L330 1212 C332 1170 334 1120 336 1080 C338 1020 336 970 334 928Z',
  legF='M296 928 C296 1000 300 1080 304 1140 C306 1170 308 1192 308 1210 L356 1210 C358 1170 360 1120 362 1080 C364 1020 362 970 360 928Z',
  shoeN='M282 1206 C246 1210 210 1228 202 1250 C198 1262 204 1270 216 1270 L326 1272 C336 1262 338 1232 330 1206Z',
  shoeF='M310 1204 C276 1208 244 1224 236 1246 C232 1258 238 1266 250 1266 L352 1268 C362 1258 364 1230 356 1204Z',
)
# near raised arm (side_l): shoulder ~ (305,390), elbow ~ (250,600), wrist ~ (182,432), fist centre (172,385)
A = dict(
  upArm='M282 372 C320 362 346 396 338 448 C330 500 310 560 290 612 C276 632 238 628 226 604 C240 560 256 500 266 448 C270 416 272 388 282 372Z',
  cuff='M222 596 Q258 584 296 600 L290 636 Q254 624 216 634Z',
  fore='M228 604 C212 556 190 494 168 436 L200 424 C220 480 244 540 266 600Z',
  fist='M150 368 C148 352 160 344 173 344 C189 344 198 354 198 370 L198 404 C198 417 188 426 174 426 C159 426 150 417 150 405Z',
  tube='M162 222 L162 412 Q173 432 184 412 L184 222Z',
  lip='M156 212 L190 212 L190 225 L156 225Z',
  pen='M330 130 L341 130 L341 200 L330 200Z',
)

def head_details(side):
    """face features in facing-left coords; side='l' near side is his LEFT (raised brow, smirk corner, pen)."""
    raised = side == 'l'
    brow_y = 150 if raised else 162
    mouth = ('<path d="M216 276 Q226 280 236 272" fill="none" stroke-width="5"/><path d="M236 272 Q242 266 242 258" fill="none" stroke-width="4"/>'
             if raised else '<path d="M216 276 Q228 280 240 276" fill="none" stroke-width="5"/>')
    return f'''
<g data-p="feat">
  <path d="M226 {brow_y+6} Q240 {brow_y-4} 262 {brow_y+2}" fill="none" stroke="#120a10" stroke-width="9"/>
  <path d="M222 204 Q236 190 252 200 Q240 214 224 210Z" fill="#fbf8f5" stroke="none"/>
  <circle cx="230" cy="204" r="7" fill="#0e0709" stroke="none"/><circle cx="228" cy="200" r="2.6" fill="#fff" stroke="none"/>
  <path d="M220 204 Q236 186 254 200" fill="none" stroke-width="6"/>
  <path d="M226 214 Q238 218 248 210" fill="none" stroke="#6e3a26" stroke-width="2.5"/>
  {mouth}
  <path d="M222 290 Q230 294 238 290" fill="none" stroke="#6e3a26" stroke-width="3"/>
  <path d="M244 186 L328 176" fill="none" stroke="#0a0508" stroke-width="7"/>
  <path d="M244 186 L328 176" fill="none" stroke="#e2b552" stroke-width="3"/>
  <ellipse cx="226" cy="205" rx="12" ry="34" fill="#e6f3ff" fill-opacity=".14" stroke="#0a0508" stroke-width="8"/>
  <ellipse cx="226" cy="205" rx="12" ry="34" fill="none" stroke="#e2b552" stroke-width="3.2"/>
  <path d="M222 182 Q226 176 230 178" fill="none" stroke="#fff" stroke-width="4"/>
</g>'''

def build(side):
    lit = side == 'r'             # side_r faces the window
    sk = '#c08259' if lit else '#a96c47'; skS = '#8e5236' if lit else '#6e3a26'
    coat = '#f8f6fb' if lit else '#e9e4f1'; coatS = '#c9bfdb' if lit else '#b4a8c9'
    rimBack = '#ffb878'; rimFront = '#8ff7ea'
    if side == 'l':
        G = dict(P); G.update(A)
    else:
        G = {k: m(v) for k, v in P.items()}
    X = (lambda x: x) if side == 'l' else (lambda x: 600 - x)
    flip = '' if side == 'l' else ' transform="matrix(-1 0 0 1 600 0)"'   # for detail groups drawn in facing-left coords
    near_arm_sil = ('<use href="#upArm" data-p="armN"/><use href="#cuff" data-p="armN"/><use href="#fore" data-p="armN"/>'
                    '<use href="#tube" data-p="hand"/><use href="#lip" data-p="hand"/><use href="#fist" data-p="hand"/>') if side == 'l' else \
                   ('<use href="#armN" data-p="armN"/><use href="#foreF" data-p="armF"/>'
                    '<use href="#tube" data-p="hand"/><use href="#lip" data-p="hand"/><use href="#fist" data-p="hand"/>')
    if side == 'r':
        # pocket arm (near): hangs, forearm into front hip pocket. Far tube arm: forearm emerges from chest front.
        G['armN'] = 'M300 372 C332 372 344 400 342 440 C340 520 336 590 330 650 C344 690 356 730 372 770 L338 792 C318 752 300 712 290 668 C284 610 276 520 276 440 C276 404 282 380 300 372Z'
        G['foreF'] = 'M356 600 C374 548 394 494 414 436 L446 448 C428 504 408 560 388 612Z'
        G.update({k: m(v) for k, v in A.items() if k in ('fist', 'tube', 'lip')})
    defs = ''.join(f'<path id="{k}" d="{v}"/>' for k, v in G.items() if k != 'pen')
    pen = ''
    if side == 'l':
        defs += f'<path id="pen" d="{A["pen"]}" transform="rotate(-24 336 166)"/>'
        pen = '<use href="#pen" data-p="ear"/>'
    clips = ''.join(f'<clipPath id="c_{k}"><use href="#{k}"/></clipPath>' for k in G if k != 'pen')

    # ---------------- details ----------------
    legs = f'''
<g id="legsWrap">
<g data-p="legF">
  <use href="#legF" fill="#24212f" stroke-width="4.5"/>
  <path d="{G['legF']}" fill="none" stroke="none"/>
  <g{flip}><path d="M308 1182 L358 1180 L356 1208 L308 1210Z" fill="#3a3650" stroke="#0a0508" stroke-width="4"/></g>
  <use href="#shoeF" fill="#d9d2e4" stroke-width="4.5"/>
  <g clip-path="url(#c_shoeF)" stroke="none"><g{flip}><path d="M220 1248 L370 1248 L370 1280 L220 1280Z" fill="#b03444"/></g></g>
  <g{flip}><path d="M240 1248 L356 1250" fill="none" stroke="#0a0508" stroke-width="3.5"/></g>
</g>
<g data-p="legN">
  <use href="#legN" fill="#34314a" stroke-width="4.5"/>
  <g clip-path="url(#c_legN)" stroke="none"><g{flip}>
    <path d="M318 920 L340 920 L340 1220 L322 1220 C326 1120 324 1020 318 920Z" fill="{'#ffb878' if lit else '#1d1a2a'}" opacity="{'.55' if lit else '1'}"/>
    <path d="M262 920 L276 920 C276 1020 280 1120 286 1220 L262 1220Z" fill="{'#8a7a9e' if lit else '#7ff3e6'}" opacity=".5"/>
  </g></g>
  <g{flip}>
    <path d="M290 1080 Q302 1092 316 1088" fill="none" stroke="#14121e" stroke-width="3"/>
    <path d="M278 1182 L332 1180 L332 1210 L280 1212Z" fill="#4a4662" stroke="#0a0508" stroke-width="4"/>
    <path d="M280 1196 L332 1194" fill="none" stroke="#2c2940" stroke-width="2.5"/>
  </g>
  <use href="#shoeN" fill="#f7f5fa" stroke-width="4.5"/>
  <g clip-path="url(#c_shoeN)" stroke="none"><g{flip}>
    <path d="M190 1250 L340 1250 L340 1280 L190 1280Z" fill="#e04556"/>
    <path d="M300 1200 L340 1200 L340 1250 L306 1250Z" fill="#cfc6dc"/>
    <path d="M214 1236 Q226 1222 248 1218" fill="none" stroke="#fff" stroke-width="5"/>
  </g></g>
  <g{flip}>
    <path d="M206 1250 L330 1252" fill="none" stroke="#0a0508" stroke-width="3.5"/>
    <path d="M250 1218 Q272 1206 300 1212" fill="none" stroke="#e04556" stroke-width="6"/>
    <path d="M258 1210 L262 1222 M272 1206 L276 1218 M286 1206 L288 1218" fill="none" stroke="#0a0508" stroke-width="3"/>
    <path d="M318 1214 L332 1220" fill="none" stroke="#0a0508" stroke-width="3"/>
  </g>
</g>
</g>'''

    far_arm = ''
    if side == 'l':
        far_arm = '''
<g data-p="armF">
  <path d="M372 640 C392 680 398 730 388 780 L364 782 C366 740 364 700 356 660Z" fill="#9284aa" stroke-width="4.5"/>
</g>'''
    else:
        far_arm = f'''
<g data-p="armF">
  <use href="#foreF" fill="#a96c47" stroke-width="4.5"/>
  <g clip-path="url(#c_foreF)" stroke="none"><path d="M380 440 L360 620 L340 620 L360 440Z" fill="#6e3a26"/><path d="M432 440 L452 450 L400 620 L384 620Z" fill="#8ff7ea" opacity=".75"/></g>
  <path d="M404 444 L438 456 L432 474 L398 462Z" fill="#2a2733" stroke-width="4"/>
  <rect x="408" y="440" width="18" height="22" rx="5" fill="#f5c632" stroke-width="3.5" transform="rotate(20 417 451)"/>
</g>'''

    body = f'''
<g data-p="coat">
  <use href="#coat" fill="{coat}" stroke-width="4.5"/>
  <g clip-path="url(#c_coat)" stroke="none"><g{flip}>
    <path d="M300 330 L400 330 L400 960 L300 960 C320 760 318 520 300 330Z" fill="{coatS}"/>
    <path d="M376 360 C390 420 392 600 394 800 C395 880 396 920 398 960 L412 960 L412 340Z" fill="{rimBack}" opacity="{'.85' if lit else '.6'}"/>
    <path d="M232 420 C226 560 222 760 220 950 L210 950 L216 420Z" fill="{rimFront}" opacity=".7"/>
    <path d="M226 350 L262 350 C256 450 254 600 256 770 L226 770Z" fill="#33408a"/>
    <path d="M226 350 L240 350 C236 450 234 600 236 770 L226 770Z" fill="#8ff7ea" opacity=".45"/>
    <path d="M226 748 L262 748 L262 790 L226 790Z" fill="#2a3576"/>
  </g></g>
  <g{flip}>
    <path d="M262 352 C256 450 254 600 256 770 C258 840 262 900 264 950" fill="none" stroke="#0a0508" stroke-width="4.5"/>
    <path d="M262 352 L290 440 L270 480" fill="none" stroke="#0a0508" stroke-width="4"/>
    <path d="M246 360 C244 400 242 430 242 462" fill="none" stroke="#0a0508" stroke-width="9"/>
    <path d="M246 360 C244 400 242 430 242 462" fill="none" stroke="#f2eef7" stroke-width="4.5"/>
    <path d="M250 352 L238 520" fill="none" stroke="#0a0508" stroke-width="10"/>
    <path d="M250 352 L238 520" fill="none" stroke="#f5c632" stroke-width="5.5"/>
    <path d="M232 518 L242 518 L240 596 L230 596Z" fill="#ffffff" stroke="#0a0508" stroke-width="4"/>
    <path d="M232 518 L242 518 L242 534 L232 534Z" fill="#f5c632" stroke="none"/>
    <path d="M330 700 Q336 800 332 920" fill="none" stroke="{'#9e92b6' if lit else '#6e6088'}" stroke-width="3.5"/>
    <path d="M258 760 L330 756 L332 830 L262 834Z" fill="{coat}" stroke="#0a0508" stroke-width="4"/>
    <path d="M258 760 L330 756" fill="none" stroke="#0a0508" stroke-width="6"/>
  </g>
  {'' if side=='r' else '''<g>
    <rect x="266" y="450" width="9" height="46" rx="4" fill="#3a6fd8" stroke-width="3.5"/>
    <rect x="279" y="456" width="9" height="40" rx="4" fill="#e04556" stroke-width="3.5"/>
    <path d="M258 488 L300 486 L300 540 L262 542Z" fill="#cfc6dc" stroke-width="4.5"/>
  </g>'''}
</g>
<g data-p="hood">
  <use href="#hood" fill="#33408a" stroke-width="4.5"/>
  <g clip-path="url(#c_hood)" stroke="none"><g{flip}><path d="M340 320 L400 320 L400 430 L352 430Z" fill="#222c62"/><path d="M380 340 C392 370 390 400 372 420 L392 430 L400 340Z" fill="{rimBack}" opacity=".6"/></g></g>
</g>
<g data-p="collar"><g{flip}><path d="M250 336 Q300 316 350 334 L346 360 Q300 344 256 360Z" fill="#d8d0e4" stroke="#0a0508" stroke-width="4.5"/></g></g>
<g data-p="neck">
  <use href="#neck" fill="{skS}" stroke-width="4.5"/>
  <g clip-path="url(#c_neck)" stroke="none"><g{flip}><path d="M256 290 L334 290 L334 330 Q300 312 256 320Z" fill="#5e301e"/><path d="M314 290 L338 290 L338 360 L318 360Z" fill="{rimBack}" opacity=".5"/></g></g>
</g>'''

    head = f'''
<g data-p="skull">
  <use href="#skull" fill="{sk}" stroke-width="5"/>
  <g clip-path="url(#c_skull)" stroke="none"><g{flip}>
    <path d="M300 60 L400 60 L400 330 L260 330 C300 300 320 250 318 200 C316 150 300 110 300 60Z" fill="{skS}"/>
    <path d="M196 140 L214 140 C210 180 204 220 200 240 L190 240Z" fill="{rimFront}" opacity=".8"/>
    <path d="M206 236 L218 248 L216 258 L204 250Z" fill="{skS}" opacity=".6"/>
    <ellipse cx="252" cy="250" rx="22" ry="11" fill="#e0606e" opacity=".35"/>
  </g></g>
</g>
<g data-p="ear">
  <use href="#ear" fill="{sk}" stroke-width="4.5"/>
  <g{flip}><path d="M330 182 Q348 176 350 198 Q346 214 334 214" fill="none" stroke="#5e301e" stroke-width="3.5"/></g>
</g>
<g{flip}>{head_details(side)}</g>
<g data-p="hair">
  <use href="#hair" fill="#241820" stroke-width="5"/>
  <g clip-path="url(#c_hair)" stroke="none"><g{flip}>
    <path d="M300 30 L420 30 L420 300 L300 300Z" fill="#120a10" opacity=".55"/>
    <path d="M390 90 C410 140 410 200 392 260 L420 260 L420 80Z" fill="{rimBack}"/>
    <path d="M236 70 C260 52 292 46 320 48" fill="none" stroke="#6a3e42" stroke-width="10" stroke-linecap="round"/>
    <path d="M240 64 C262 52 284 48 304 48" fill="none" stroke="#c98a6a" stroke-width="3"/>
    <path d="M212 150 C206 120 210 96 222 80 L210 80 L200 150Z" fill="{rimFront}" opacity=".8"/>
  </g></g>
  <g{flip}><g fill="none" stroke="#4a3242" stroke-width="3.5">
    <path d="M250 100 C276 84 310 80 340 90"/><path d="M262 124 C290 110 324 110 352 124"/><path d="M350 160 C366 190 368 220 360 250"/>
  </g></g>
  <use href="#ahoge" fill="#241820" stroke-width="5"/>
</g>
{('<g data-p="ear"><use href="#pen" fill="#e04556" stroke-width="4"/><path d="M330 130 L341 130 L341 144 L330 144Z" transform="rotate(-24 336 166)" fill="#f2eef7" stroke-width="3"/></g>') if side=='l' else ''}'''

    if side == 'l':
        near = f'''
<g data-p="armN">
  <use href="#upArm" fill="{coat}" stroke-width="4.5"/>
  <g clip-path="url(#c_upArm)" stroke="none">
    <path d="M300 380 C340 400 340 470 320 540 L290 620 L340 620 L360 380Z" fill="{coatS}"/>
    <path d="M330 400 C340 440 334 500 316 560 L330 560 C346 500 350 440 340 400Z" fill="{rimBack}" opacity=".6"/>
  </g>
  <path d="M276 520 Q262 540 266 566" fill="none" stroke="#9284aa" stroke-width="3.5"/>
  <use href="#fore" fill="{sk}" stroke-width="4.5"/>
  <g clip-path="url(#c_fore)" stroke="none"><path d="M160 430 L176 424 L230 610 L210 610Z" fill="{rimFront}" opacity=".85"/><path d="M200 424 L230 424 L270 610 L248 610Z" fill="{skS}"/></g>
  <use href="#cuff" fill="{coat}" stroke-width="4.5"/>
  <g clip-path="url(#c_cuff)" stroke="none"><path d="M210 616 L300 616 L300 640 L210 640Z" fill="{coatS}"/></g>
  <path d="M170 430 L202 418 L208 438 L176 450Z" fill="#2a2733" stroke-width="4"/>
  <rect x="176" y="424" width="20" height="24" rx="6" fill="#f5c632" stroke-width="4" transform="rotate(-22 186 436)"/>
</g>'''
    else:
        near = f'''
<g data-p="armN">
  <use href="#armN" fill="{coat}" stroke-width="4.5"/>
  <g clip-path="url(#c_armN)" stroke="none">
    <path d="M276 380 C272 480 276 600 290 680 L270 680 L270 380Z" fill="{rimBack}" opacity=".85"/>
    <path d="M322 400 C330 500 326 600 336 680 L360 790 L380 790 L380 380Z" fill="{coatS}"/>
  </g>
  <path d="M300 640 Q316 652 332 644" fill="none" stroke="#9e92b6" stroke-width="3.5"/>
  <g transform="translate(306 472)">
    <circle r="20" fill="#33408a" stroke-width="4.5"/>
    <g fill="none" stroke="#7ff3e6" stroke-width="2.4"><ellipse rx="13" ry="5.2"/><ellipse rx="13" ry="5.2" transform="rotate(60)"/><ellipse rx="13" ry="5.2" transform="rotate(-60)"/></g>
    <circle r="3" fill="#f5c632" stroke="none"/>
  </g>
</g>'''

    hand = f'''
<g data-p="hand">
  <circle cx="{X(173)}" cy="318" r="150" fill="url(#glowG)" stroke="none" style="mix-blend-mode:screen" opacity=".6"/>
  <use href="#tube" fill="#e6f6ff" fill-opacity=".3" stroke-width="4.5"/>
  <g clip-path="url(#c_tube)" stroke="none"><g{flip}>
    <path d="M158 290 L188 290 L188 470 L158 470Z" fill="url(#liqG)"/>
    <path d="M158 290 Q173 283 188 290 L188 296 Q173 290 158 296Z" fill="#fff"/>
    <circle cx="170" cy="320" r="3.6" fill="#fff"/><circle cx="177" cy="306" r="2.4" fill="#fff"/>
    <path d="M166 228 L166 400" stroke="#fff" stroke-width="3.5" opacity=".9"/>
  </g></g>
  <use href="#lip" fill="#e6f6ff" stroke-width="4"/>
  <use href="#fist" fill="{sk}" stroke-width="4.5"/>
  <g clip-path="url(#c_fist)" stroke="none"><g{flip}><path d="M140 338 L160 338 L160 430 L140 430Z" fill="#8ff7ea"/><path d="M182 338 L204 338 L204 430 L182 430Z" fill="{skS}"/></g></g>
  <g{flip}><g fill="none" stroke="#5e301e" stroke-width="3.2"><path d="M154 382 Q172 376 194 382"/><path d="M154 398 Q172 392 194 398"/><path d="M156 412 Q172 408 192 412"/></g></g>
  <g fill="none" stroke="#c8fff6" stroke-width="4.5" opacity=".75"><g{flip}><path d="M170 204 C158 188 182 178 170 158"/><path d="M183 196 C194 180 176 170 187 150" opacity=".6"/></g></g>
</g>'''

    order_sil = ('<use href="#legF" data-p="legF"/><use href="#shoeF" data-p="legF"/><use href="#legN" data-p="legN"/><use href="#shoeN" data-p="legN"/>'
                 '<use href="#coat" data-p="coat"/><use href="#hood" data-p="hood"/><use href="#neck" data-p="neck"/>'
                 '<use href="#skull" data-p="skull"/><use href="#ear" data-p="ear"/><use href="#hair" data-p="hair"/><use href="#ahoge" data-p="hair"/>'
                 + pen + near_arm_sil)
    far_first = far_arm  # far arm sits behind the coat
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 1300" width="600" height="1300">
<!-- Rafi — tampak samping {'kiri (hadap kiri)' if side=='l' else 'kanan (hadap kanan)'} (dibuat oleh views/make_side.py) -->
<defs>{defs}
<g id="sil">{order_sil}</g>
{clips}
<radialGradient id="glowG"><stop offset="0" stop-color="#b6fff4" stop-opacity="1"/><stop offset=".3" stop-color="#5fe8d8" stop-opacity=".55"/><stop offset="1" stop-color="#2ab8c8" stop-opacity="0"/></radialGradient>
<linearGradient id="liqG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2fffb"/><stop offset=".35" stop-color="#7ff3e6"/><stop offset="1" stop-color="#22a9bd"/></linearGradient>
<filter id="b4"><feGaussianBlur stdDeviation="4"/></filter><filter id="b10"><feGaussianBlur stdDeviation="10"/></filter>
</defs>
<ellipse cx="290" cy="1266" rx="130" ry="15" fill="#000" opacity=".75" filter="url(#b4)"/>
<use href="#sil" fill="#0a0508" stroke="#0a0508" stroke-width="18" stroke-linejoin="round"/>
<g stroke="#0a0508" stroke-linejoin="round" stroke-linecap="round">
{legs}
{far_first}
{body}
{head}
{near}
{hand}
</g>
<g data-p="hand">
  <circle cx="{X(173)}" cy="300" r="70" fill="url(#glowG)" style="mix-blend-mode:screen" opacity=".55"/>
  <circle cx="{X(173)}" cy="318" r="40" fill="#e6fffb" style="mix-blend-mode:screen" opacity=".35" filter="url(#b10)"/>
</g>
</svg>
'''
    open(f'../char_side_{side}.svg', 'w').write(svg)

build('l'); build('r'); print('ok')
