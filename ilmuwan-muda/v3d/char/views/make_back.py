# Back view of Rafi. Silhouette parts are mirrored from the front view (char3.svg); details redrawn for the back.
# Light: window warm rim on viewer's RIGHT (world -x), tube teal on viewer's LEFT.
from mirror import mirror as m
F = dict(
  legL='M238 900 C236 980 240 1040 243 1090 C246 1140 249 1180 251 1208 L299 1210 C299 1170 301 1120 303 1080 C305 1020 307 960 307 912Z',
  legR='M297 912 C303 980 317 1040 329 1090 C337 1130 347 1170 351 1206 L401 1202 C399 1160 395 1120 389 1086 C381 1020 369 960 367 900Z',
  hips='M242 752 L358 752 L364 936 L236 936Z',
  armL='M176 376 C140 420 128 520 134 610 C139 682 160 742 192 790 L240 772 C218 722 203 662 201 602 C199 522 206 452 218 400Z',
  upArmR='M402 376 C446 368 488 400 508 470 C520 515 526 552 524 590 L470 594 C468 548 458 504 442 470 C430 444 418 428 400 420Z',
  cuffR='M462 564 Q494 552 528 562 L530 602 Q496 614 460 602Z',
  foreR='M468 592 C462 534 459 474 460 424 L496 424 C500 474 506 534 516 592Z',
  earL='M216 172 C196 164 188 198 198 216 C204 228 216 228 221 220Z',
  earR='M384 172 C404 164 412 198 402 216 C396 228 384 228 379 220Z',
  ahoge='M298 62 C282 30 298 -2 336 6 C312 14 304 38 316 60Z',
  pen='M396 146 L407 146 L407 216 L396 216Z',
  tube='M459 222 L459 412 Q470 432 481 412 L481 222Z',
  lip='M453 212 L487 212 L487 225 L453 225Z',
  fist='M447 368 C445 352 457 344 470 344 C486 344 495 354 495 370 L495 404 C495 417 485 426 471 426 C456 426 447 417 447 405Z',
)
B = {k: m(v) for k, v in F.items()}
# new back-only shapes
B['coat'] = ('M270 336 Q300 330 330 336 C368 344 406 354 426 380 C448 418 452 520 450 620 C449 720 445 840 442 936 '
             'Q372 952 300 948 Q228 952 156 934 C154 840 151 720 150 620 C148 520 152 418 174 380 C194 354 232 344 270 336Z')
B['hood'] = 'M222 334 C208 392 236 462 300 476 C364 462 392 392 378 334 Q300 312 222 334Z'
B['neck'] = 'M272 262 L270 336 Q300 346 330 336 L328 262Z'
B['hair'] = ('M204 214 C186 150 196 84 240 58 C278 34 330 32 368 54 C408 78 422 140 404 214 C400 240 386 262 364 276 '
             'L352 262 L344 284 L330 268 L316 290 L300 272 L284 290 L270 268 L256 284 L248 262 L236 276 C216 262 206 240 204 214Z')
B['heelA'] = 'M188 1206 Q224 1194 260 1206 C266 1230 266 1252 262 1266 Q224 1278 186 1266 C182 1252 182 1230 188 1206Z'
B['heelB'] = 'M290 1210 Q328 1198 366 1210 C372 1234 372 1254 368 1268 Q328 1280 288 1268 C284 1254 284 1234 290 1210Z'
B['thumb'] = m('M495 376 C505 360 496 343 478 345 C466 347 463 361 474 370Z')

svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 1300" width="600" height="1300">
<!-- Rafi — tampak belakang (dibuat oleh views/make_back.py) -->
<defs>
  <path id="coat" d="{B['coat']}"/><path id="hood" d="{B['hood']}"/><path id="neck" d="{B['neck']}"/><path id="hair" d="{B['hair']}"/>
  <path id="legA" d="{B['legR']}"/><path id="legB" d="{B['legL']}"/><path id="hips" d="{B['hips']}"/>
  <path id="heelA" d="{B['heelA']}"/><path id="heelB" d="{B['heelB']}"/>
  <path id="armP" d="M424 376 C460 420 472 520 466 610 C462 680 446 740 418 784 C404 800 380 800 366 786 C380 730 396 662 399 602 C401 522 394 452 382 400Z"/><path id="upArm" d="{B['upArmR']}"/><path id="cuff" d="{B['cuffR']}"/><path id="fore" d="{B['foreR']}"/>
  <path id="earA" d="{B['earR']}"/><path id="earB" d="{B['earL']}"/><path id="ahoge" d="{B['ahoge']}"/>
  <path id="tube" d="{B['tube']}"/><path id="lip" d="{B['lip']}"/><path id="fist" d="{B['fist']}"/><path id="thumb" d="{B['thumb']}"/>
  <path id="pen" d="{B['pen']}" transform="rotate(-28 198 190)"/>
  <g id="sil">
    <use href="#legA" data-p="legA"/><use href="#legB" data-p="legB"/><use href="#heelA" data-p="legA"/><use href="#heelB" data-p="legB"/><use href="#hips" data-p="hips"/>
    <use href="#coat" data-p="coat"/><use href="#armP" data-p="armP"/><use href="#upArm" data-p="armT"/><use href="#cuff" data-p="armT"/><use href="#fore" data-p="armT"/>
    <use href="#neck" data-p="neck"/><use href="#hood" data-p="hood"/><use href="#earA" data-p="earA"/><use href="#earB" data-p="earB"/><use href="#pen" data-p="earA"/>
    <use href="#hair" data-p="hair"/><use href="#ahoge" data-p="hair"/>
    <use href="#tube" data-p="hand"/><use href="#lip" data-p="hand"/><use href="#fist" data-p="hand"/>
  </g>
  <clipPath id="cCoat"><use href="#coat"/></clipPath><clipPath id="cHood"><use href="#hood"/></clipPath><clipPath id="cNeck"><use href="#neck"/></clipPath>
  <clipPath id="cHair"><use href="#hair"/></clipPath><clipPath id="cLegA"><use href="#legA"/></clipPath><clipPath id="cLegB"><use href="#legB"/></clipPath>
  <clipPath id="cHeelA"><use href="#heelA"/></clipPath><clipPath id="cHeelB"><use href="#heelB"/></clipPath>
  <clipPath id="cArmP"><use href="#armP"/></clipPath><clipPath id="cUpArm"><use href="#upArm"/></clipPath><clipPath id="cFore"><use href="#fore"/></clipPath>
  <clipPath id="cCuff"><use href="#cuff"/></clipPath><clipPath id="cFist"><use href="#fist"/></clipPath><clipPath id="cTube"><use href="#tube"/></clipPath>
  <clipPath id="cEarA"><use href="#earA"/></clipPath><clipPath id="cEarB"><use href="#earB"/></clipPath>
  <radialGradient id="glowG"><stop offset="0" stop-color="#b6fff4" stop-opacity="1"/><stop offset=".3" stop-color="#5fe8d8" stop-opacity=".55"/><stop offset="1" stop-color="#2ab8c8" stop-opacity="0"/></radialGradient>
  <radialGradient id="spillG"><stop offset="0" stop-color="#5fe8d8" stop-opacity=".55"/><stop offset="1" stop-color="#5fe8d8" stop-opacity="0"/></radialGradient>
  <linearGradient id="liqG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2fffb"/><stop offset=".35" stop-color="#7ff3e6"/><stop offset="1" stop-color="#22a9bd"/></linearGradient>
  <filter id="b4"><feGaussianBlur stdDeviation="4"/></filter><filter id="b10"><feGaussianBlur stdDeviation="10"/></filter>
</defs>
<ellipse cx="280" cy="1266" rx="150" ry="16" fill="#000" opacity=".75" filter="url(#b4)"/>
<use href="#sil" fill="#0a0508" stroke="#0a0508" stroke-width="18" stroke-linejoin="round"/>
<g stroke="#0a0508" stroke-linejoin="round" stroke-linecap="round">

<g id="legsWrap">
<g data-p="legA">
  <use href="#legA" fill="#34314a" stroke-width="4.5"/>
  <g clip-path="url(#cLegA)" stroke="none">
    <path d="M190 900 L236 900 C232 1000 226 1100 214 1220 L180 1220Z" fill="#7ff3e6" opacity=".35"/>
    <path d="M262 900 L310 900 L310 1220 L252 1220 C262 1110 266 1000 262 900Z" fill="#1d1a2a"/>
  </g>
  <path d="M226 1000 Q236 1040 232 1090" fill="none" stroke="#14121e" stroke-width="3"/>
  <path d="M199 1180 L251 1176 L249 1206 L197 1202Z" fill="#4a4662" stroke-width="4"/>
  <use href="#heelA" fill="#f7f5fa" stroke-width="4.5"/>
  <g clip-path="url(#cHeelA)" stroke="none">
    <path d="M180 1250 L270 1250 L270 1280 L180 1280Z" fill="#e04556"/>
    <path d="M236 1190 L270 1190 L270 1250 L242 1250Z" fill="#cfc6dc"/>
    <path d="M180 1190 L196 1190 L194 1250 L180 1250Z" fill="#bffff6" opacity=".7"/>
  </g>
  <path d="M186 1250 Q224 1258 264 1250" fill="none" stroke-width="3.5"/>
  <path d="M214 1200 L214 1226 Q224 1232 234 1226 L234 1200" fill="#e04556" stroke-width="3.5"/>
</g>
<g data-p="legB">
  <use href="#legB" fill="#34314a" stroke-width="4.5"/>
  <g clip-path="url(#cLegB)" stroke="none">
    <path d="M288 890 L318 890 C320 1000 322 1100 324 1220 L296 1220Z" fill="#1d1a2a"/>
    <path d="M352 930 C356 1000 356 1080 352 1190 L366 1190 L366 930Z" fill="#ffb878" opacity=".55"/>
  </g>
  <path d="M332 1010 Q342 1050 338 1096" fill="none" stroke="#14121e" stroke-width="3"/>
  <path d="M299 1184 L352 1182 L350 1210 L300 1212Z" fill="#4a4662" stroke-width="4"/>
  <use href="#heelB" fill="#f7f5fa" stroke-width="4.5"/>
  <g clip-path="url(#cHeelB)" stroke="none">
    <path d="M280 1254 L376 1254 L376 1284 L280 1284Z" fill="#e04556"/>
    <path d="M280 1196 L306 1196 L302 1254 L280 1254Z" fill="#cfc6dc"/>
    <path d="M356 1196 L376 1196 L376 1254 L360 1254Z" fill="#ffd8b0" opacity=".8"/>
  </g>
  <path d="M288 1254 Q328 1262 370 1254" fill="none" stroke-width="3.5"/>
  <path d="M318 1204 L318 1230 Q328 1236 338 1230 L338 1204" fill="#e04556" stroke-width="3.5"/>
</g>
</g>
<g data-p="hips"><use href="#hips" fill="#34314a" stroke-width="4.5"/></g>

<g data-p="coat">
  <use href="#coat" fill="#eee9f4" stroke-width="4.5"/>
  <g clip-path="url(#cCoat)" stroke="none">
    <path d="M140 330 L300 330 L300 960 L140 960Z" fill="#c4b9d6"/>
    <path d="M140 600 C160 720 168 840 170 960 L140 960Z" fill="#9284aa"/>
    <path d="M146 380 C166 420 172 540 168 700 L152 700 C150 540 150 440 140 384Z" fill="#8ff7ea"/>
    <ellipse cx="170" cy="470" rx="70" ry="120" fill="url(#spillG)"/>
    <path d="M448 390 C438 420 432 520 434 640 C436 760 440 860 442 950 L460 950 L460 390Z" fill="#ffb878" opacity=".8"/>
    <path d="M300 420 Q330 520 336 700 L300 700Z" fill="#ddd5e8" opacity=".6"/>
  </g>
  <path d="M300 700 L300 948" fill="none" stroke-width="4"/>
  <path d="M300 800 L300 948 M290 812 Q300 806 310 812" fill="none" stroke="#9e92b6" stroke-width="3"/>
  <path d="M232 686 L368 686 L368 716 L232 716Z" fill="#e2dcea" stroke-width="4.5"/>
  <path d="M232 686 L300 686 L300 716 L232 716Z" fill="#b4a8c9" stroke="none"/>
  <path d="M232 686 L368 686 L368 716 L232 716Z" fill="none" stroke-width="4.5"/>
  <circle cx="250" cy="701" r="6.5" fill="#cfc6dc" stroke-width="3.5"/><circle cx="350" cy="701" r="6.5" fill="#f2eef7" stroke-width="3.5"/>
  <path d="M206 520 Q212 640 206 680 M394 520 Q388 640 394 680" fill="none" stroke="#9e92b6" stroke-width="3"/>
  <path d="M210 760 Q214 850 210 930 M392 760 Q388 850 392 930" fill="none" stroke="#9e92b6" stroke-width="3"/>
</g>

<g data-p="armP">
  <use href="#armP" fill="#f8f6fb" stroke-width="4.5"/>
  <g clip-path="url(#cArmP)" stroke="none">
    <path d="M348 400 C352 520 352 640 330 790 L310 790 L310 400Z" fill="#c9bfdb"/>
    <path d="M468 410 C474 520 466 650 432 770 L470 770 L470 410Z" fill="#ffb878"/>
    <path d="M460 430 C464 520 458 640 428 750" fill="none" stroke="#ffe0c0" stroke-width="3"/>
  </g>
  <path d="M430 642 Q414 652 400 642" fill="none" stroke="#9e92b6" stroke-width="3.5"/>
  <g transform="translate(436 476)">
    <circle r="19" fill="#33408a" stroke-width="4.5"/>
    <g fill="none" stroke="#7ff3e6" stroke-width="2.3"><ellipse rx="12.5" ry="5"/><ellipse rx="12.5" ry="5" transform="rotate(60)"/><ellipse rx="12.5" ry="5" transform="rotate(-60)"/></g>
    <circle r="3" fill="#f5c632" stroke="none"/>
  </g>
  <path d="M392 742 Q404 756 420 752 M384 762 Q398 774 414 770" fill="none" stroke="#9e92b6" stroke-width="3"/>
</g>

<g data-p="armT">
  <use href="#upArm" fill="#e9e4f1" stroke-width="4.5"/>
  <g clip-path="url(#cUpArm)" stroke="none">
    <path d="M200 430 C170 450 148 500 138 600 L200 600Z" fill="#b4a8c9"/>
    <path d="M130 400 C100 430 84 500 80 590 L70 590 L70 380Z" fill="#8ff7ea"/>
  </g>
  <path d="M138 500 Q124 520 126 548" fill="none" stroke="#9284aa" stroke-width="3.5"/>
  <use href="#fore" fill="#a96c47" stroke-width="4.5"/>
  <g clip-path="url(#cFore)" stroke="none">
    <path d="M126 420 L142 420 L142 600 L118 600 C124 540 126 480 126 420Z" fill="#6e3a26"/>
    <path d="M112 420 L100 420 L80 600 L96 600 C102 540 108 480 112 420Z" fill="#8ff7ea"/>
  </g>
  <use href="#cuff" fill="#eee9f4" stroke-width="4.5"/>
  <g clip-path="url(#cCuff)" stroke="none"><path d="M70 582 Q106 572 140 582 L140 616 L70 616Z" fill="#c4b9d6"/><path d="M68 552 L88 552 L84 616 L68 616Z" fill="#8ff7ea"/></g>
  <path d="M71 582 Q106 572 138 582" fill="none" stroke-width="3.5"/>
  <path d="M103 424 L141 424 L140 444 L102 444Z" fill="#2a2733" stroke-width="4"/>
  <path d="M110 430 L130 430" fill="none" stroke="#f5c632" stroke-width="3"/>
</g>

<g data-p="neck">
  <use href="#neck" fill="#8e5236" stroke-width="4.5"/>
  <g clip-path="url(#cNeck)" stroke="none">
    <path d="M260 250 L340 250 L340 300 Q300 284 260 300Z" fill="#5e301e"/>
    <path d="M318 262 L340 262 L340 340 L320 340Z" fill="#c08259" opacity=".8"/>
  </g>
  <path d="M268 318 Q300 332 332 318" fill="none" stroke="#0a0508" stroke-width="10"/>
  <path d="M268 318 Q300 332 332 318" fill="none" stroke="#e0b21e" stroke-width="5.5"/>
</g>
<g data-p="collar"><path d="M236 340 Q300 318 364 340 L368 362 Q300 342 232 362Z" fill="#d8d0e4" stroke-width="4.5"/></g>
<g data-p="hood">
  <use href="#hood" fill="#33408a" stroke-width="4.5"/>
  <g clip-path="url(#cHood)" stroke="none">
    <path d="M200 320 L300 320 L300 480 L200 480Z" fill="#222c62"/>
    <path d="M226 340 Q300 326 374 340 L374 366 Q300 352 226 366Z" fill="#141a40" opacity=".7"/>
    <path d="M364 352 C380 392 372 432 344 456 L360 470 C392 440 400 390 384 340Z" fill="#ffb878" opacity=".55"/>
  </g>
  <path d="M300 344 Q304 410 300 472" fill="none" stroke="#141a40" stroke-width="3.5"/>
  <path d="M244 360 Q248 420 284 456 M356 360 Q352 420 316 456" fill="none" stroke="#1a2148" stroke-width="3"/>
</g>

<g data-p="earA">
  <use href="#earA" fill="#a96c47" stroke-width="4.5"/>
  <g clip-path="url(#cEarA)" stroke="none"><path d="M184 160 L200 160 C194 190 194 212 204 230 L184 230Z" fill="#8ff7ea" opacity=".8"/></g>
  <path d="M201 176 L186 172" fill="none" stroke="#e2b552" stroke-width="3"/>
</g>
<g data-p="earB">
  <use href="#earB" fill="#c08259" stroke-width="4.5"/>
  <g clip-path="url(#cEarB)" stroke="none"><path d="M400 160 L416 160 L416 230 L398 230 C406 212 406 190 400 160Z" fill="#ffb878"/></g>
  <path d="M399 176 L414 172" fill="none" stroke="#e2b552" stroke-width="3"/>
</g>
<g data-p="earA">
  <use href="#pen" fill="#e04556" stroke-width="4"/>
  <path d="{B['pen'].replace('216','160')}" transform="rotate(-28 198 190)" fill="#f2eef7" stroke-width="3"/>
</g>
<g data-p="hair">
  <use href="#hair" fill="#241820" stroke-width="5"/>
  <g clip-path="url(#cHair)" stroke="none">
    <path d="M196 150 C250 170 350 170 410 150 L410 300 L196 300Z" fill="#160d13"/>
    <path d="M300 30 L420 30 L420 300 L300 300Z" fill="#120a10" opacity=".5"/>
    <path d="M404 96 C420 140 418 190 402 230 L420 230 L420 90Z" fill="#e8925a"/>
    <path d="M206 100 C188 140 190 190 206 232 L190 232 L190 96Z" fill="#8ff7ea"/>
    <path d="M262 82 C286 72 316 72 338 84" fill="none" stroke="#6a3e42" stroke-width="10" stroke-linecap="round"/>
    <path d="M370 104 C384 120 392 140 394 164" fill="none" stroke="#c98a6a" stroke-width="3.5"/>
  </g>
  <g fill="none" stroke="#4a3242" stroke-width="3.5">
    <path d="M300 110 C282 112 272 126 280 138 C290 150 312 144 312 128"/>
    <path d="M240 110 C258 92 280 86 300 88"/><path d="M360 110 C344 94 322 88 304 90"/>
    <path d="M226 170 C240 150 262 142 284 146"/><path d="M374 170 C360 150 338 142 316 146"/>
    <path d="M232 230 C244 214 262 208 278 212"/><path d="M368 230 C356 214 338 208 322 212"/>
  </g>
  <use href="#ahoge" fill="#241820" stroke-width="5"/>
</g>

<g data-p="hand">
  <circle cx="130" cy="318" r="150" fill="url(#glowG)" stroke="none" style="mix-blend-mode:screen" opacity=".6"/>
  <use href="#tube" fill="#e6f6ff" fill-opacity=".3" stroke-width="4.5"/>
  <g clip-path="url(#cTube)" stroke="none">
    <path d="M115 290 L145 290 L145 470 L115 470Z" fill="url(#liqG)"/>
    <path d="M115 290 Q130 283 145 290 L145 296 Q130 290 115 296Z" fill="#fff"/>
    <circle cx="133" cy="320" r="3.6" fill="#fff"/><circle cx="126" cy="306" r="2.4" fill="#fff"/>
    <path d="M137 228 L137 400" stroke="#fff" stroke-width="3.5" opacity=".9"/>
  </g>
  <use href="#lip" fill="#e6f6ff" stroke-width="4"/>
  <use href="#fist" fill="#a96c47" stroke-width="4.5"/>
  <g clip-path="url(#cFist)" stroke="none">
    <path d="M122 338 L100 338 L100 430 L122 430Z" fill="#6e3a26"/>
    <path d="M100 338 L160 338 L160 360 Q130 350 100 362Z" fill="#8ff7ea"/>
  </g>
  <path d="M108 366 Q130 356 152 366" fill="none" stroke="#5e301e" stroke-width="3"/><g fill="#c08259" stroke="none"><circle cx="116" cy="356" r="4"/><circle cx="129" cy="353" r="4"/><circle cx="142" cy="355" r="4"/></g><path d="M112 392 Q118 404 116 416" fill="none" stroke="#5e301e" stroke-width="2.5"/>
  <g fill="none" stroke="#c8fff6" stroke-width="4.5" opacity=".75"><path d="M134 204 C146 188 122 178 134 158"/><path d="M121 196 C110 180 128 170 117 150" opacity=".6"/></g>
</g>
</g>
<g data-p="hand">
  <circle cx="130" cy="300" r="70" fill="url(#glowG)" style="mix-blend-mode:screen" opacity=".55"/>
  <circle cx="130" cy="318" r="40" fill="#e6fffb" style="mix-blend-mode:screen" opacity=".35" filter="url(#b10)"/>
</g>
</svg>
'''
open('../char_back.svg', 'w').write(svg)
print('ok')
