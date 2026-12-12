# Tampak atas dan bawah Rafi (600x600). Depan Rafi = sisi bawah gambar. Dibuat dengan primitif sederhana, gaya sama (garis #0a0508).
import math, random
OL = '#0a0508'
def strands(cx, cy, n, r0, r1, seed, col, w):
    random.seed(seed); out = []
    for i in range(n):
        a = random.random() * 6.283; r = r0 + random.random() * (r1 - r0)
        l = 22 + random.random() * 26
        x0, y0 = cx + math.cos(a) * r, cy + math.sin(a) * r * .96
        x1, y1 = cx + math.cos(a + .18) * (r + l), cy + math.sin(a + .18) * (r + l) * .96
        mx, my = (x0 + x1) / 2 + math.cos(a + 1.57) * 7, (y0 + y1) / 2 + math.sin(a + 1.57) * 7
        out.append(f'<path d="M{x0:.0f} {y0:.0f} Q{mx:.0f} {my:.0f} {x1:.0f} {y1:.0f}" fill="none" stroke="{col}" stroke-width="{w}" stroke-linecap="round"/>')
    return ''.join(out)

top = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600">
<!-- Rafi — tampak atas (views/make_topbottom.py). Depan = bawah gambar. -->
<defs>
  <radialGradient id="glowT" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#8ff7ea" stop-opacity=".85"/><stop offset="1" stop-color="#8ff7ea" stop-opacity="0"/></radialGradient>
  <clipPath id="cHead"><ellipse cx="300" cy="316" rx="104" ry="100"/></clipPath>
  <clipPath id="cCoat"><ellipse cx="300" cy="306" rx="152" ry="84"/></clipPath>
</defs>
<g stroke="{OL}" stroke-linejoin="round" stroke-linecap="round" stroke-width="5">
  <g id="tBody">
  <!-- tangan kiri Rafi (kiri gambar): bahu + lengan jatuh -->
  <ellipse cx="156" cy="312" rx="46" ry="74" fill="#f8f6fb"/>
  <path d="M130 312 C128 352 136 380 150 388" fill="none" stroke="#c9bfdb" stroke-width="12" stroke-linecap="round"/>
  <ellipse cx="150" cy="392" rx="22" ry="17" fill="#c08259"/>
  <!-- bahu kanan: lengan ke depan memegang tabung -->
  <ellipse cx="444" cy="312" rx="46" ry="74" fill="#f8f6fb"/>
  <ellipse cx="466" cy="372" rx="34" ry="42" fill="#f8f6fb"/><path d="M436 366 Q468 350 498 368" fill="none" stroke="#c9bfdb" stroke-width="9"/>
  <circle cx="474" cy="392" r="34" fill="url(#glowT)" stroke="none"/>
  <ellipse cx="474" cy="388" rx="26" ry="24" fill="#e8a87c"/>
  <circle cx="474" cy="388" r="17" fill="#e6f6ff" fill-opacity=".85"/><circle cx="474" cy="388" r="9" fill="#8ff7ea" stroke="none"/><circle cx="470" cy="384" r="3" fill="#fff" stroke="none"/>
  <!-- badan: jas lab -->
  <ellipse cx="300" cy="306" rx="152" ry="84" fill="#f8f6fb"/>
  <g clip-path="url(#cCoat)" stroke="none"><path d="M148 306 C170 360 250 392 300 392 L148 392Z" fill="#c9bfdb"/><path d="M452 300 C440 350 380 388 300 392 L452 392Z" fill="#e9e4f1"/><ellipse cx="300" cy="300" rx="104" ry="52" fill="#fff" opacity=".35"/></g>
  <path d="M236 292 C256 346 344 346 364 292" fill="none" stroke="#9e92b6" stroke-width="4"/>
  <!-- hoodie: tudung di belakang leher -->
  <path d="M214 292 C206 236 250 212 300 212 C350 212 394 236 386 292 C376 262 340 252 300 252 C260 252 224 262 214 292Z" fill="#33408a"/>
  <path d="M236 262 C262 250 338 250 364 262" fill="none" stroke="#1d1a2a" stroke-width="3.5"/>
  <circle cx="262" cy="276" r="5" fill="#f5c632" stroke-width="3"/><circle cx="338" cy="276" r="5" fill="#f5c632" stroke-width="3"/>
  </g>
  <g id="tHead">
  <!-- telinga + pulpen -->
  <ellipse cx="198" cy="334" rx="15" ry="26" fill="#e8a87c"/><ellipse cx="402" cy="334" rx="15" ry="26" fill="#e8a87c"/>
  <path d="M394 306 L414 392" stroke="#e04556" stroke-width="11" fill="none"/><path d="M393 300 L399 322" stroke="#f2eef7" stroke-width="11" fill="none"/>
  <!-- rambut -->
  <ellipse cx="300" cy="316" rx="104" ry="100" fill="#241820"/>
  <g clip-path="url(#cHead)" stroke="none">
    <path d="M196 300 C200 340 214 368 236 384 C214 360 206 330 208 300Z" fill="#e8925a"/>
    <path d="M404 296 C402 340 390 368 366 384 C388 360 398 330 396 300Z" fill="#8ff7ea"/>
    {strands(292, 304, 46, 12, 70, 3, '#4a3242', 3.5)}
    {strands(292, 304, 22, 30, 82, 8, '#6a3e42', 5)}
  </g>
  <ellipse cx="300" cy="316" rx="104" ry="100" fill="none"/>
  <!-- wajah: dahi, alis, kacamata, ujung hidung (di bawah poni) -->
  <path d="M208 352 C214 390 252 424 300 426 C348 424 386 390 392 352 C384 364 374 370 366 358 C358 372 346 368 336 360 C326 372 314 368 306 360 C296 372 284 368 274 360 C264 372 252 368 244 360 C234 370 222 366 208 352Z" fill="#e8a87c"/>
  <path d="M236 392 C248 384 268 384 282 392 M318 392 C332 384 352 384 364 392" stroke="{OL}" stroke-width="8" fill="none"/>
  <path d="M226 404 Q258 428 292 410 M308 410 Q342 428 374 404" fill="none" stroke="#f5c632" stroke-width="7"/>
  <path d="M288 418 Q300 440 312 418Z" fill="#e8a87c"/>
  <path d="M208 352 C222 366 234 370 244 360 C252 370 264 372 274 360 C284 372 296 372 306 360 C314 372 326 372 336 360 C346 368 358 372 366 358 C374 370 384 364 392 352" fill="none" stroke="#120a10" stroke-width="6"/>
  <circle cx="292" cy="298" r="9" fill="none" stroke="#6a3e42" stroke-width="4"/>
  <path d="M300 222 C300 180 322 160 346 164 C326 172 318 192 322 226Z" fill="#241820"/>
  </g>
</g>
</svg>'''

bottom = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600">
<!-- Rafi — tampak bawah (views/make_topbottom.py). Depan = bawah gambar. -->
<defs><radialGradient id="glowB" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#8ff7ea" stop-opacity=".85"/><stop offset="1" stop-color="#8ff7ea" stop-opacity="0"/></radialGradient>
<clipPath id="cHem"><ellipse cx="300" cy="300" rx="148" ry="82"/></clipPath></defs>
<g stroke="{OL}" stroke-linejoin="round" stroke-linecap="round" stroke-width="5">
  <g id="bBody">
  <!-- lengan -->
  <ellipse cx="152" cy="300" rx="42" ry="68" fill="#e9e4f1"/><ellipse cx="148" cy="372" rx="21" ry="17" fill="#c08259"/>
  <ellipse cx="450" cy="300" rx="42" ry="68" fill="#e9e4f1"/>
  <circle cx="470" cy="352" r="38" fill="url(#glowB)" stroke="none"/>
  <ellipse cx="470" cy="356" rx="28" ry="24" fill="#c08259"/><circle cx="470" cy="356" r="17" fill="#e6f6ff" fill-opacity=".85"/><circle cx="470" cy="356" r="10" fill="#8ff7ea" stroke="none"/>
  <!-- bagian bawah jas lab -->
  <ellipse cx="300" cy="300" rx="148" ry="82" fill="#e9e4f1"/>
  <g clip-path="url(#cHem)" stroke="none"><path d="M152 300 C170 372 250 384 300 384 L152 384Z" fill="#c9bfdb"/><ellipse cx="300" cy="296" rx="116" ry="58" fill="#f8f6fb" opacity=".6"/></g>
  <path d="M300 220 L300 380" stroke="#9e92b6" stroke-width="4" fill="none"/>
  <!-- dagu / leher dari bawah -->
  <ellipse cx="300" cy="238" rx="58" ry="26" fill="#c08259"/><path d="M262 244 Q300 266 338 244" fill="none" stroke="#8e5236" stroke-width="4"/>
  <!-- kaki celana -->
  <ellipse cx="250" cy="322" rx="46" ry="44" fill="#34314a"/><ellipse cx="350" cy="322" rx="46" ry="44" fill="#34314a"/>
  <ellipse cx="250" cy="322" rx="30" ry="28" fill="#1d1a2a" stroke="none"/><ellipse cx="350" cy="322" rx="30" ry="28" fill="#1d1a2a" stroke="none"/>
  </g>
  <g id="bSole">
  <!-- sol sepatu -->
  <g>
    <path d="M212 352 C206 332 234 318 262 322 C288 328 296 350 292 392 C288 440 270 468 244 468 C220 466 214 420 212 352Z" fill="#f6f6fa"/>
    <path d="M222 354 C220 340 238 332 258 335 C278 340 284 356 280 392 C276 432 262 456 246 456 C230 454 224 416 222 354Z" fill="#2a2630" stroke-width="3.5"/>
    <path d="M226 372 L276 372 M226 392 L278 392 M228 412 L274 412 M232 432 L268 432" stroke="#4a4662" stroke-width="4" fill="none"/>
    <path d="M224 340 C238 330 266 330 278 342 L278 354 C262 344 240 344 224 354Z" fill="#e04556" stroke-width="3"/>
  </g>
  <g>
    <path d="M308 392 C304 350 312 328 338 322 C366 318 394 332 388 352 C386 420 380 466 356 468 C330 468 312 440 308 392Z" fill="#f6f6fa"/>
    <path d="M320 392 C316 356 322 340 342 335 C362 332 378 342 378 354 C376 420 370 454 354 456 C336 456 322 430 320 392Z" fill="#2a2630" stroke-width="3.5"/>
    <path d="M324 372 L374 372 M322 392 L376 392 M326 412 L372 412 M330 432 L366 432" stroke="#4a4662" stroke-width="4" fill="none"/>
    <path d="M322 342 C336 332 366 332 378 344 L378 356 C360 346 338 346 322 356Z" fill="#e04556" stroke-width="3"/>
  </g>
  </g>
</g>
</svg>'''
import pathlib
d = pathlib.Path(__file__).resolve().parent.parent
(d / 'char_top.svg').write_text(top); (d / 'char_bottom.svg').write_text(bottom)
print('ok')
