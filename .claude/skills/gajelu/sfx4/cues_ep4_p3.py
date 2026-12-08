# Part 3 cue list (196.21 s), exec'd by sfx4/mix_ep4.py --part 3 (shares fx, step, walkS, cloth, knock, POOL, ...). Video seconds = the clock of web/ep4/p3_*.js; every cue was read off
# web/ep4/p3_common.js (world3(): pls(a, b, t) pulses = gestures; L/legs = the walks) and p3_s01..s10.js (shots). Gesture cues sit on the start of the gesture's pulse.
# Steps: posOf()/Dd() of p3_common.js are ported below (legs = lat/z or x/z polylines, eased 0.3 smooth + 0.7 linear, teleport at 55 s ignored, grid 0.1 s) so the heel strikes follow
# the same distance-based stride phase (walkPhase) as the picture. Path length uses the real pathX(z) of gjforest.js. Stage A = path along the old channel (0-54.9, dry leaves / dirt),
# stage B = the pool edge (58.1-196, small stones / gravel). The reveal shot 54.86-58.14 has nobody on screen: no steps there.
import math
def _sstep(a, b, v): u = min(1.0, max(0.0, (v - a) / (b - a))); return u * u * (3 - 2 * u)
def pathX(z): return (3.4 * math.sin(z * 0.075 + 0.6) + 1.6 * math.sin(z * 0.17 + 2.0)) * _sstep(10, 30, z)
def _PW(lat, z): return (pathX(z) + lat, z)
def _PLn(a, b):
    n = max(2, math.ceil(abs(a[1] - b[1]) / 1.0)); return [_PW(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(n + 1)]
def _LGa(t0, t1, a, b):
    n = max(2, math.ceil(math.hypot(a[0] - b[0], a[1] - b[1]) / 1.0)); return (t0, t1, [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(n + 1)])
def _LGp(t0, t1, a, b): return (t0, t1, _PLn(a, b))
AF = {'adit': [-0.85, 44.0], 'mawar': [0.05, 44.45], 'sat': [0.95, 44.65], 'ucup': [1.85, 44.65], 'rey': [2.75, 44.45], 'budi': [3.65, 44.0]}
GF = {'ucup': [1.4, 31.0], 'sat': [0.5, 31.3], 'adit': [-0.1, 32.3], 'rey': [2.2, 32.2], 'mawar': [1.1, 33.2], 'budi': [2.1, 33.6]}
BF = {'mawar': [-0.65, 10.8], 'ucup': [0.25, 10.6], 'sat': [1.15, 10.9], 'rey': [2.05, 10.5], 'adit': [2.95, 10.8], 'budi': [3.85, 10.3]}
SYMSTAND = {'ucup': [4.3, 9.5], 'adit': [3.5, 9.7]}; FF = {'ucup': [-1.2, 11.1], 'sat': [-0.45, 11.1], 'budi': [0.3, 11.1], 'mawar': [1.05, 11.1], 'adit': [-0.8, 10.2], 'rey': [0.65, 10.2]}; TRIPSAT = [-1.9, 12.4]
START3 = {'sat': _PW(-0.1, 48.6), 'ucup': _PW(1.85, 44.65), 'rey': _PW(0.8, 52.5), 'adit': _PW(-0.7, 51.5), 'mawar': _PW(-0.3, 53.0), 'budi': _PW(1.6, 53.5)}
LEG3 = {'sat': [_LGp(0.0, 4.3, [-0.1, 48.6], AF['sat']), _LGp(42.74, 54.3, AF['sat'], GF['sat']), _LGa(165.8, 168.5, BF['sat'], TRIPSAT), _LGa(184.9, 187.0, TRIPSAT, FF['sat'])],
        'ucup': [_LGp(42.7, 54.3, AF['ucup'], GF['ucup']), _LGa(75.9, 78.8, BF['ucup'], SYMSTAND['ucup']), _LGa(88.0, 91.0, SYMSTAND['ucup'], BF['ucup']), _LGa(181.4, 184.0, BF['ucup'], FF['ucup'])],
        'rey': [_LGp(1.0, 9.0, [0.8, 52.5], AF['rey']), _LGp(42.8, 54.4, AF['rey'], GF['rey']), _LGa(170.5, 172.8, BF['rey'], [1.4, 10.7]), _LGa(178.6, 180.8, [1.4, 10.7], FF['rey'])],
        'adit': [_LGp(2.0, 9.8, [-0.7, 51.5], AF['adit']), _LGp(42.9, 54.4, AF['adit'], GF['adit']), _LGa(77.0, 79.6, BF['adit'], SYMSTAND['adit']), _LGa(88.0, 91.0, SYMSTAND['adit'], BF['adit']), _LGa(176.0, 179.6, BF['adit'], FF['adit'])],
        'mawar': [_LGp(3.0, 11.0, [-0.3, 53.0], AF['mawar']), _LGp(42.8, 54.5, AF['mawar'], GF['mawar']), _LGa(172.2, 174.2, BF['mawar'], [-2.1, 11.6]), _LGa(174.4, 177.0, [-2.1, 11.6], [0.9, 11.9]), _LGa(177.1, 178.8, [0.9, 11.9], BF['mawar']), _LGa(181.0, 183.4, BF['mawar'], FF['mawar'])],
        'budi': [_LGp(3.5, 12.5, [1.6, 53.5], AF['budi']), _LGp(43.0, 54.5, AF['budi'], GF['budi']), _LGa(177.2, 180.6, BF['budi'], FF['budi'])]}
def _cum(pts):
    c = [0.0]
    for i in range(1, len(pts)): c.append(c[-1] + math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
    return c
def _polyAt(pts, cum, u):
    s = u * cum[-1]; i = 0
    while i < len(pts) - 2 and cum[i + 1] < s: i += 1
    seg = max(1e-6, cum[i + 1] - cum[i]); k = min(1.0, max(0.0, (s - cum[i]) / seg)); a, b = pts[i], pts[i + 1]; return (a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k)
def posOf3(n, t):
    P = START3[n] if t < 55.0 else _PW(*BF[n])
    for t0, t1, pts in LEG3[n]:
        if t < t0: break
        if t >= 55 and t1 <= 55: continue
        if t >= t1: P = pts[-1]; continue
        k = min(1.0, max(0.0, (t - t0) / (t1 - t0))); u = k * k * (3 - 2 * k) * 0.3 + k * 0.7; return _polyAt(pts, _cum(pts), u)
    return P
GRID3 = np.arange(0, int(np.ceil(END * 10)) + 3) * 0.1
DTAB3 = {}
for _n in LEG3:
    _a = np.zeros(len(GRID3)); _prev = posOf3(_n, 0.0)
    for _i in range(1, len(GRID3)):
        _q = posOf3(_n, GRID3[_i]); _d = math.hypot(_q[0] - _prev[0], _q[1] - _prev[1]); _a[_i] = _a[_i - 1] + (0.0 if _d > 2.5 else _d); _prev = _q
    DTAB3[_n] = _a
IX3 = {'adit': 0, 'sat': 1, 'ucup': 2, 'rey': 3, 'budi': 4, 'mawar': 5}; PAN3 = {'adit': -0.5, 'sat': -0.2, 'ucup': 0.3, 'rey': 0.5, 'budi': -0.7, 'mawar': 0.7}
Dd3 = lambda n, t: float(np.interp(t, GRID3, DTAB3[n])); Vd3 = lambda n, t: abs(Dd3(n, t + 0.1) - Dd3(n, t - 0.1)) / 0.2
# surfaces: A = dry leaves on a dirt path (earshot step/leaves + the CC0 dirt-path recording), B = pool edge (stones + gravel)
POOL['leaf'] = [(ST('p3_leaf%d' % i)[:int(0.5 * SR)].copy(), 0.05) for i in range(6)] + POOL['dirt']
POOL['pool'] = [(ST('p3_stone%d' % i)[:int(0.35 * SR)].copy(), 0.0) for i in range(4)] + POOL['gravel']
SURF3 = [(0, 'leaf'), (55.0, 'pool')]
def walk3(who, g=-31, a=0.0, b=END):
    off = 0.3 + 0.37 * IX3[who]
    return walkS(SURF3, who, a, b, lambda t, w=who, off=off: Dd3(w, t) + off, g, pan=PAN3[who], wfn=lambda t, w=who: float(_ss(0.1, 0.35, Vd3(w, t))))
_stepn = {w: walk3(w) for w in IX3}
print('P3 steps per character', _stepn)

# ===== S1 the old paper (0-19.82): Ucup calls from the stone, the others arrive =====
cloth(0.25, -32, pan=0.3)                                                  # Ucup waves both hands "Kak, tunggu!" (pls 0.05-2.3)
cloth(1.4, -34, pan=0.3)
cloth(2.65, -34, pan=-0.2)                                                 # Satria shrugs "Hah? Mana?" (2.5-3.6)
cloth(3.5, -33, pan=0.3)                                                   # Ucup points at the paper "Di dekat batu itu!" (3.4-4.9)
fx('es_rub0', 5.5, -33, off=0.6, dur=1.5, fo=0.4, pan=0.3)                 # Ucup sweeps the soil off the paper (5.2-8.3; sweep sin(6.5 t))
fx('es_rub1', 6.9, -34, off=0.5, dur=1.2, fo=0.3, pan=0.3)
fx('parchment', 8.2, -29, off=0.35, dur=1.0, fo=0.3, pan=0.3)              # he lifts the old paper (8.0-8.7, pinch)
fx('paper_slide', 9.0, -30, pan=-0.1); cloth(8.95, -33, pan=-0.2)          # hands it to Satria's left hand (8.7-9.8)
fx('paper', 10.4, -31, pan=-0.2)                                           # Satria opens it, reads at chest height (insert 10.5-15.2)
fx('paper_open', 12.8, -34, pan=-0.2)
fx('paper', 19.8, -33, pan=-0.2); cloth(20.0, -34, pan=-0.2)               # lowers the paper slowly (19.6-21.2)
# ===== S2 "Is water the treasure?" (19.82-42.64): gags at the channel =====
cloth(20.1, -33, pan=0.3)                                                  # Ucup hand to chest (19.9-22.1)
cloth(22.65, -29, pan=0.5); cloth(23.6, -34, pan=0.5)                      # GAG Reyhan's shoulders drop "cuma buat nyari air" (22.5-25)
cloth(26.1, -33, 'cloth_swipe1', pan=-0.5)                                 # Adit's glasses (26.0-27.6)
cloth(28.7, -33, pan=-0.5); cloth(30.9, -33, 'cloth_swipe0', pan=-0.5)     # Adit's finger up (28.6), reaches along the channel (30.8)
cloth(33.5, -34, 'cloth_rustle1', pan=0.7); cloth(35.1, -35, pan=0.7)      # GAG Mawar, hands under her chin "taman rahasia" (33.4-36.2)
cloth(37.7, -32, pan=-0.2)                                                 # Satria points along the path (37.6-39.8)
cloth(40.5, -33, pan=0.3); step('leaf', 40.72, -35, pan=0.3); step('leaf', 41.4, -29, pan=0.3)   # GAG Ucup hops "Ayo, Kak" (40.7-41.4, |sin|: one hop, lands at 41.4)
# ===== S3 walking along the channel (42.64-54.86): the steps are cued above (walk3); gestures here =====
cloth(47.1, -33, 'cloth_swipe2', pan=0.3)                                  # Ucup points ahead (47.0-48.6)
# ===== S5 the group reacts at the pool (58.14-76.16) =====
cloth(58.5, -31, pan=-0.2)                                                 # Satria points up at the fall (58.4-60.2)
cloth(60.65, -29, pan=0.5)                                                 # GAG Reyhan hands to his head, jumps twice "kita nemu air terjun" (60.6-62.5)
for tc in (60.7, 61.1, 61.5): step('pool', tc + 0.02, -30, pan=0.5)        # hop3(rey, 60.7, 61.5, 0.07, 2): |sin(2 pi u)| lands at 60.7 / 61.1 / 61.5
cloth(63.5, -33, 'cloth_swipe1', pan=-0.5)                                 # Adit's glasses (63.4-65.4)
cloth(68.0, -33, pan=-0.2); cloth(72.7, -33, pan=-0.2)                     # Satria points down the channel (67.9), back up at the fall (72.6)
# ===== S6 the three-wave stone (76.16-87.26) =====
cloth(76.4, -32, 'cloth_swipe2', pan=0.3)                                  # Ucup points at the stone (76.3-78.4)
cloth(81.3, -33, pan=-0.5)                                                 # Adit leans in to read (81.2-83.0)
fx('p3_tap_stone', 82.05, -33, pan=-0.3); fx('p3_tap_stone', 82.7, -35, pan=-0.3)   # a fingertip on the carved waves (not in the scene code: the stone insert shows only the stone; check by eye)
fx('parchment', 83.0, -30, off=0.35, dur=1.0, fo=0.3, pan=-0.4)            # Adit opens the map and compares (mapGrip 83.0-88.2)
fx('paper_slide1', 88.1, -31, pan=-0.4)
# ===== S7 the real treasure (87.26-111.68) =====
cloth(87.5, -33, pan=0.5)                                                  # Reyhan hand to chest "mana emasnya" (87.4-89.3)
cloth(90.3, -32, pan=-0.7); cloth(91.8, -35, pan=-0.7)                     # GAG Budi grabs his chest, thirsty (90.2-93.4)
# ===== S8 naming the waterfall (111.68-167.54) =====
cloth(112.1, -34, pan=-0.7); cloth(115.0, -35, pan=-0.7)                   # Budi hands on his chest in the narration (112-118)
cloth(118.5, -31, 'cloth_rustle0', pan=0.7)                                # GAG Mawar fixes her cat hat (118.4-121.6)
cloth(124.6, -31, pan=0.5)                                                 # Reyhan hands on hips (124.5-127.2)
cloth(127.9, -33, pan=-0.2); cloth(129.2, -32, pan=0.5)                    # Satria's shrug (127.8), Reyhan's hand on his chest (129.1)
cloth(132.1, -33, pan=-0.2); cloth(134.4, -32, pan=0.5)                    # Satria's hand "berjasa bikin kita nyasar" (132.0), Reyhan points up (134.3)
cloth(136.9, -32, 'cloth_rustle2', pan=0.7); cloth(140.9, -33, pan=0.7)    # GAG Mawar's hat again (136.8-140.8), points up (140.8)
cloth(143.6, -33, pan=-0.5)                                                # Adit points up "Gujale" (143.5-146.8)
cloth(147.1, -33, 'cloth_swipe1', pan=-0.5)                                # Adit's glasses (147-149.8)
for k in (192, 193, 194): fx('p2_clap1_%d' % int(RNG.integers(1, 5)), k * math.pi / 4.0, -25, pan=0.4, rj=0.05)   # Reyhan's slow clap "Keren juga, Dit" (clap rate 4: contacts at k*pi/4 inside 150.4-153.2)
cloth(156.3, -32, pan=0.5)                                                 # GAG Reyhan hands on his head "Yah, padahal nama gue..." (156.2-158.8)
cloth(159.5, -31, pan=-0.5)                                                # Adit folds his arms (159.4-161.9)
cloth(162.7, -33, pan=-0.2); cloth(163.7, -34, pan=-0.2)                   # Satria's hand to chest, points up (162.6-166.6)
# ===== S9 setting up the group photo (167-185) =====
fx('pocket', 164.7, -30, dur=0.9, fo=0.3, pan=-0.2)                        # the camera is taken out (appears in Satria's hand 164.6)
fx('metal_hit1', 166.9, -38, dur=0.45, fo=0.3, pan=-0.2)                   # the tripod legs touch the ground (TRIPOD visible 166.8)
fx('tap_g0', 168.7, -30, pan=-0.2); fx('p2_box_set', 168.75, -36, rate=1.7, pan=-0.2)   # the camera clicks onto the tripod head (put = e01((t-168)/0.7))
fx('tap_g1', 169.5, -31, pan=-0.2)                                         # Satria presses the button (168.9-170)
cloth(169.5, -30, pan=0.5); cloth(170.6, -34, pan=0.5); cloth(171.6, -34, pan=0.5)   # GAG Reyhan poses, sways (169.4-172.2)
cloth(172.5, -32, 'cloth_rustle1', pan=0.7)                                # Mawar's hat, looking for the best spot (172.4-174.4)
cloth(175.7, -32, pan=-0.5)                                                # Adit folds his arms "foto doang ribet" (175.6-177)
cloth(177.6, -33, pan=-0.7)                                                # Budi hand on chest walking to the middle (177.4-180.6)
cloth(179.0, -31, pan=0.5)                                                 # Reyhan's shrug in protest (178.9-181)
cloth(182.3, -32, pan=0.3)                                                 # Ucup's hands up (182.2-184.9)
# ===== S10 the photo (184.89-196.21): everybody squeezes together, "tiga, dua, satu, cheese" -> CEKRIK at 191.34, then frozen =====
cloth(185.1, -33, pan=-0.2); cloth(186.4, -34, pan=0.2)                    # they find their marks (Satria arrives 187.0)
cloth(188.3, -29, pan=-0.2); cloth(188.6, -30, pan=0.5); cloth(188.8, -31, pan=0.7); cloth(189.1, -32, pan=-0.5)   # pose: Satria's arm round Ucup, Reyhan's bunny ears, Mawar's V, Adit (188.2-189.2)
fx('shutter', 191.34, -19, pan=0.0); fx('p3_dslr', 191.34, -24, pan=0.0)   # the shutter on the white flash frame (TF = 191.34); nothing after it
# ===== the water details (none of it is a voice): spray + drops at the reveal, sparse ripples at the pool, bamboo on the path =====
for tc, gg, pn in ((55.05, -29, -0.3), (55.55, -32, 0.4), (56.2, -31, 0.0), (56.9, -33, -0.5), (57.5, -32, 0.5)):     # reveal 54.86-58.14: the fall hits the pool, spray
    fx('p3_splash', tc, gg, rate=RNG.uniform(0.8, 1.0), pan=pn, fo=0.15)
t_ = 59.0
while t_ < 190.5:                                                          # a drip / small splash somewhere on the pool every few seconds
    if RNG.random() < 0.6: fx('p3_drip', t_, -36 + RNG.uniform(-2, 1), rate=RNG.uniform(0.85, 1.15), pan=RNG.uniform(-0.8, 0.8))
    else: fx('p3_splash', t_, -37 + RNG.uniform(-2, 1), rate=RNG.uniform(1.0, 1.3), pan=RNG.uniform(-0.8, 0.8), fo=0.15)
    t_ += RNG.uniform(3.0, 6.5)
t_ = 4.5
while t_ < 53.0:                                                           # bamboo clumps along the path (stage A): a hinge creak sped up, a hollow knock
    if RNG.random() < 0.6: fx('p2_bam_creak', t_, -36 + RNG.uniform(-2, 1), rate=RNG.uniform(1.5, 2.1), off=1.0, dur=1.2, fo=0.5, pan=RNG.uniform(-0.8, 0.8))
    else: fx('p2_bam_knock', t_, -37, rate=RNG.uniform(1.1, 1.4), pan=RNG.uniform(-0.8, 0.8))
    t_ += RNG.uniform(3.5, 6.5)
