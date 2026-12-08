# Part 2 cue list (196.49 s), exec'd by sfx4/mix_ep4.py --part 2 (shares fx, step, walkS, cloth, knock, dig_cycle, POOL, ...). Video seconds = the clock of web/ep4/p2_*.js; every cue was read off
# the scene code (web/ep4/p2_common.js clr2() = 0-47.5 s clearing, trk() = 47.5-196.5 s forest, p2_s01..s11.js for the shots). Gesture cues sit on the start of the gesture's pulse(a, b, t).
# Walk steps follow the route distance Sg(t) (LEGS table of p2_common.js, same formula) with the stride phase of walkPhase (4 heel strikes per LEN0 * scale metres); the exact per-character
# walked distance (Dd) also contains small formation moves, which are not reproduced here: steps are therefore right for the group's walk but can be a few tens of ms off for single characters.
POOL['mud'] = slices('mud_steps', 0.12, -3)
LEGS2 = [[47.95, 53.0, 0.0, 4.6], [53.0, 58.7, 38.6, 44.0], [59.5, 72.4, 44.0, 55.4], [72.5, 81.5, 55.4, 63.4], [103.9, 111.5, 63.4, 70.2], [111.6, 114.4, 70.2, 72.4], [159.5, 196.5, 75.2, 114.0]]
def Sg(t):
    s = LEGS2[0][2]
    for a, b, s0, s1 in LEGS2:
        if t < a: return s
        k = min(1.0, max(0.0, (t - a) / (b - a))); e = 0.55 * k + 0.45 * k * k * (3 - 2 * k); s = s0 + (s1 - s0) * e
        if t < b: return s
    return s
Sv = lambda t: abs(Sg(t + 0.06) - Sg(t - 0.06)) / 0.12
IDX2 = {'adit': 0, 'sat': 1, 'ucup': 2, 'rey': 3, 'budi': 4, 'mawar': 5}; PAN2 = {'adit': -0.5, 'sat': -0.2, 'ucup': 0.3, 'rey': 0.5, 'budi': -0.7, 'mawar': 0.7}
def route(a, b, surf, g, who=None, extra=0.0, gfn=None):
    """the group walks along the route in window (a, b): Sfn = Sg + clip-phase offset (+ the pull-in from the clearing, extra metres, when the window starts at 47.95)."""
    for n in (who or list(IDX2)):
        off = 0.3 + 0.37 * IDX2[n]
        S = lambda t, off=off: Sg(t) + off + extra * float(_ss(47.95, 51.95, t))
        gg = g if gfn is None else gfn(n)
        walkS(surf, n, a, b, S, gg, pan=PAN2[n], wfn=lambda t: float(_ss(0.1, 0.35, Sv(t))))
# ===== S1 the pit (0-7.35): everybody steps to the S2/S3 places (walkTo MV windows, distances from CLR vs CL2), Ucup hops "Buka, Kak!", Ucup + Reyhan dig the pipe end wider =====
cloth(0.35, -33, pan=0.5); cloth(0.5, -33, pan=-0.2)                      # Reyhan's slump (shrug 0-1.4) and Satria's open palm "Tunggu dulu" (0.25-0.7)
for nm, a, b, d in (('sat', 0.5, 2.3, 1.45), ('adit', 1.5, 3.4, 0.47), ('rey', 1.0, 3.0, 0.50), ('budi', 1.8, 3.8, 0.22), ('ucup', 3.8, 5.0, 0.45), ('mawar', 3.0, 6.0, 0.20)):
    walkS('earth', nm, a, b, lambda t, a=a, b=b, d=d: _ease((t - a) / (b - a)) * d + 0.4, -31, pan=PAN2[nm])
cloth(0.65, -35, pan=0.2); cloth(2.4, -34, pan=0.3)                       # Satria's hand stops everybody (0.5-2.2), points at the pipe end (2.3)
cloth(5.3, -30, pan=0.3)                                                  # Ucup throws both arms up (5.2-6.9)
for t_ in (6.13, 6.57, 7.0): step('grass', t_, -30, pan=0.3)              # his three little hops land (hp 5.7-7.0, |sin|)
dig_cycle(0.0, 6.95, 9.3, -26, 0.3)                                       # Ucup digs the pipe end free (dig() 6.95-9.3, period 1.5 s)
dig_cycle(0.3, 7.15, 9.4, -26, 0.6)                                       # Reyhan too (7.15-9.4)
# ===== S2 the cap, the box, the photo, the note (7.35-20.79) =====
fx('p2_bam_creak', 9.45, -27, rate=0.75, off=0.9, dur=1.5, fo=0.5)         # the old cap is twisted (Satria 9.0-11.7, cap turns 9.3-11.6): a dry rusty grinding made from a real hinge creak, slowed
fx('p2_bam_creak', 10.45, -28, rate=0.85, off=0.9, dur=1.1, fo=0.4)
fx('metal_hit1', 10.92, -28, dur=0.7, fo=0.4)                              # the cap comes off the thread (lifted off 10.8-11.6)
fx('es_rub0', 11.1, -30, rate=0.7, off=0.4, dur=0.9, fo=0.3)               # the box slides out of the pipe (BOX slide e01((t-11)/0.95))
cloth(11.6, -30, pan=-0.2)                                                 # Satria takes the box in both hands (11.5-12.2)
fx('p2_bam_creak', 12.5, -29, rate=1.7, off=1.0, dur=0.9, fo=0.3)          # the lid opens (setLid e01((t-12.4)/0.9))
fx('paper_slide', 13.5, -29); cloth(13.45, -32, pan=0.3)                   # Ucup takes the photo from the box (13.3-14.2)
fx('paper', 14.5, -29); cloth(14.9, -33, pan=-0.2)                         # Satria takes the note (14.3-15.5) and holds it up
fx('paper_open', 15.7, -31)                                                # the folded note opens in his pinch (pinch from 15.6)
fx('p2_box_set', 22.3, -24, rate=0.95)                                     # he sets the box down in the grass (blend 21.0-22.5)
cloth(21.0, -33, pan=-0.2)
# ===== S3 "aliran" (20.79-39.27): the gags =====
cloth(21.05, -32, pan=0.5)                                                 # Reyhan shrugs "Aliran apa?" (21.0-22.4)
cloth(22.95, -31, pan=0.5); cloth(23.5, -34, pan=0.4)                      # GAG Reyhan sways both hands "aliran musik" (22.9-24.1)
fx('es_rub1', 24.35, -29, off=0.8, dur=1.2, fo=0.3, pan=0.4)               # GAG he rubs his fingers "dana" (24.3-25.3): the same rub recording as Part 1
cloth(25.55, -32, pan=0.5)                                                 # "gue mau ikut": hand to chest
cloth(20.55, -34, pan=0.6)                                                 # Mawar folds her arms (20.5)
cloth(26.75, -29, pan=-0.5)                                                # Adit's chop "Bukan." (26.7-28.2, jolt)
cloth(28.45, -33, 'cloth_swipe1', pan=-0.4); cloth(29.65, -33, pan=-0.4)   # glasses (28.4), finger up "aliran air" (29.6)
fx('scratch', 31.25, -29, dur=1.3, fo=0.3, pan=-0.6)                       # GAG Budi scratches his head (31.2-34.0)
fx('scratch', 32.75, -32, dur=1.2, fo=0.3, pan=-0.6)
cloth(34.75, -33, pan=-0.5); cloth(36.05, -34, pan=0.6); cloth(36.45, -33, pan=-0.4)   # Adit crosses his arms (34.7), Mawar looks at her nails (36.0, narsis), Adit points at the photo (36.4)
# ===== S4 the old photo (39.27-47.49) =====
cloth(39.35, -33, pan=0.3); cloth(42.55, -32, 'cloth_rustle1', pan=-0.1); cloth(45.05, -33, pan=-0.1)   # Ucup lifts the photo (39.3-41.9), Satria shrugs (42.5), points far away (45.0)
# ===== S5 the route to the bamboo (47.49-59.19) =====
fx('parchment', 47.7, -29, off=0.35, dur=1.1, fo=0.3, pan=-0.4)           # Adit shows the map again (mapGrip show from 47.6)
route(47.95, 53.0, 'dirt', -31, extra=2.0); route(53.0, 58.7, 'dirt', -31)
cloth(49.85, -33, pan=-0.2); cloth(50.85, -32, pan=-0.5); cloth(56.25, -34, pan=-0.2)   # Satria points the way (49.8), Adit points with the map (50.8), Satria's "nr" hand (56.2)
# ===== S6 "bikin sungai sendiri" (59.19-72.45): bamboo, mud from 70 =====
SURF3 = [(0, 'dirt'), (70.0, 'mud')]
route(59.5, 72.4, SURF3, -31)
cloth(59.45, -31, 'cloth_swipe0', pan=0.5)                                 # Reyhan sweeps his arm "kita bikin sendiri" (59.4)
cloth(61.95, -33, 'cloth_swipe1', pan=-0.4); cloth(64.45, -33, pan=-0.7)   # Adit's glasses (61.9), Budi thinks (64.4)
fx('es_rub1', 66.25, -30, off=0.8, dur=1.4, fo=0.3, pan=-0.7)              # GAG Budi rubs his fingers "harta karun sendiri" (66.2-67.6)
cloth(67.75, -32, pan=-0.7); cloth(69.25, -32, pan=0.5); fx('es_thump1', 69.75, -35, pan=-0.6); cloth(70.65, -34, pan=0.5)   # hands on hips (67.7); Reyhan pats Budi's head (69.2, contact ~69.7), waves (70.6)
# ===== S7 narrow muddy path (72.45-81.73) =====
cloth(72.65, -31, 'cloth_rustle0', pan=0.7); cloth(75.0, -34, 'cloth_rustle2', pan=0.7)   # Mawar holds her skirt up and fans herself (72.6-79.2)
SURF4 = 'mud'
route(72.5, 81.5, SURF4, -31, who=['adit', 'sat', 'ucup', 'rey', 'budi'])
route(72.5, 76.75, SURF4, -31, who=['mawar']); route(76.75, 79.29, SURF4, -24, who=['mawar']); route(79.29, 81.5, SURF4, -31, who=['mawar'])   # insert on her shoes in the mud (76.75-79.29): a little louder
cloth(79.45, -31, pan=-0.2); fx('paper_slide1', 82.35, -30, pan=-0.4)      # Satria calms her (79.4); the map is put away (mapGrip until 82.4)
# ===== S8 the hose that looks like a snake (81.73-103.45) =====
cloth(82.35, -31, 'cloth_swipe0', pan=0.3)                                 # Ucup points at the hose (82.3)
for t_push, t_land in ((83.04, 83.6), (83.78, 84.3), (85.22, 85.8)):       # the whole group jumps three times (hopW j1/j2/j3)
    for nm in ('sat', 'ucup', 'rey', 'budi', 'mawar'): step('dirt', t_land + RNG.uniform(-0.03, 0.03), -27, pan=PAN2[nm])
    cloth(t_push + 0.05, -27, 'cloth_rustle1', pan=RNG.uniform(-0.5, 0.5))
cloth(83.1, -28, pan=0.5); cloth(83.3, -31, 'cloth_rustle2', pan=0.7)      # Reyhan / Mawar hands on the head (pa 83.0-86.0)
cloth(85.95, -31, pan=-0.2); cloth(88.05, -31, 'cloth_swipe0', pan=0.3)    # Satria's hands out "jangan bergerak" (85.9), Ucup points again (88.0)
cloth(90.05, -28, pan=0.5); fx('p2_hosedrop', 90.5, -29, rate=0.75, pan=0.1)   # Reyhan lifts the hose off the ground (lift e01((t-90)/0.9))
cloth(91.45, -31, pan=0.5); cloth(95.45, -32, pan=0.3); cloth(98.05, -32, pan=-0.4)   # hand on his chest "hampir meninggalkan dunia" (91.4), Ucup's hand wave (95.4), Adit points up "secara ilmiah" (98.0)
fx('p2_hosedrop', 100.0, -27, rate=0.8, pan=0.1)                           # the hose is lowered back onto the path (lift ends e01((t-99.3)/0.9))
cloth(101.65, -33, 'cloth_swipe1', pan=-0.4)                               # GAG Adit pushes his glasses sheepishly (101.6-103.2)
for tc in (101.2, 101.8, 102.4, 103.05): fx('p2_clap1_%d' % int(RNG.integers(1, 5)), tc, -25, pan=0.4, rj=0.05)   # Reyhan's slow clap "ahli selang" (clap rate 5: contacts at k*pi/5)
# ===== S9 the old channel and the stones (103.45-129.23): dirt, gravel; the channel water comes in under the narration (bed) =====
route(103.9, 111.5, [(0, 'mud'), (106.0, 'dirt')], -31); route(111.6, 114.4, 'dirt', -31)
cloth(111.35, -33, pan=-0.2); cloth(114.35, -32, 'cloth_rustle0', pan=-0.4); fx('parchment', 114.5, -29, off=0.35, dur=1.0, fo=0.3, pan=-0.4)   # Satria points at the channel (111.3); Adit crouches and compares the map with the stone (114.3)
cloth(118.15, -32, 'cloth_swipe2', pan=0.5); cloth(121.15, -31, 'cloth_swipe0', pan=-0.7); cloth(123.25, -33, pan=-0.4)   # Reyhan draws three waves (118.1), Budi waves both hands (121.1), Adit's finger (123.2)
for tc in (126.6, 127.55, 128.5): fx('p2_clap1_%d' % int(RNG.integers(1, 5)), tc, -25, pan=0.4, rj=0.05)   # Reyhan's slow clap (clap rate 3.3: contacts at k*pi/3.3)
# ===== S10 the second clue (129.23-158.97) =====
cloth(129.45, -31, pan=-0.4); cloth(131.15, -33, pan=-0.4); fx('creak0', 132.4, -37, off=0.45, dur=0.6, fo=0.2, pan=-0.4)   # Adit's "diam" hand (129.4), reads the stone (131.1, leans in)
cloth(136.05, -32, pan=-0.7); cloth(139.75, -33, 'cloth_swipe1', pan=-0.4)   # Budi's two hands "maksudnya gimana" (136.0); GAG Adit taps his chin "mengikuti saluran ini" (139.7)
cloth(145.25, -33, pan=-0.2); cloth(149.05, -30, pan=-0.7)                 # Satria's hand "jadi kita harus mencari" (145.2), GAG Budi grabs his throat, pretending to be thirsty (149-151.8)
cloth(152.3, -32, pan=-0.2); fx('es_thump1', 153.4, -36, pan=-0.5)         # Satria pats Budi's belly (pt2 152.2-154.7, contact ~153.4)
cloth(156.65, -32, pan=-0.2)                                               # deadpan shrug "air yang nggak bikin sakit perut" (156.6)
# ===== S11 the climb (158.97-196.49): dirt / stones uphill; everybody tires, Ucup does not =====
route(159.5, 196.5, 'earth', -32)
cloth(160.45, -33, pan=-0.7); cloth(161.05, -32, 'cloth_swipe2', pan=0.7)  # Budi wipes his brow (160.4), GAG Mawar pats her hair while climbing (161-163.2)
for k in range(1, 10): step('dirt', 160 + 1.6 * k, -33, pan=0.3)           # GAG Ucup hop-skips ahead: bump = sin(pi*ph), lands every 1.6 s from 161.6 until the amplitude fades (174-176)
cloth(171.35, -31, pan=-0.2)                                               # Satria raises a fist (171.3)
cloth(174.65, -32, pan=0.5); cloth(177.05, -34, pan=0.5); fx('creak0', 176.0, -38, off=0.45, dur=0.6, fo=0.2, pan=0.5)   # Reyhan's hand to his back and limp (174.6-179.8), wave
cloth(180.45, -33, 'cloth_swipe1', pan=-0.4); cloth(183.35, -30, pan=0.5); cloth(185.95, -33, pan=-0.4)   # Adit's glasses (180.4), Reyhan points at Adit (183.3), Adit's head tilt (185.9)
cloth(187.75, -32, pan=0.7); cloth(192.05, -34, pan=-0.7)                  # Mawar's hand to her forehead (187.7), Budi wipes his brow (192.0)
# ===== bamboo grove swaying and knocking (53-108): sparse, a real hinge creak sped up + a hollow wood knock; none of it is a voice =====
t_ = 53.4
while t_ < 108.0:
    if RNG.random() < 0.65: fx('p2_bam_creak', t_, -35 + RNG.uniform(-2, 1), rate=RNG.uniform(1.5, 2.1), off=1.0, dur=1.2, fo=0.5, pan=RNG.uniform(-0.8, 0.8))
    else: fx('p2_bam_knock', t_, -36, rate=RNG.uniform(1.1, 1.4), pan=RNG.uniform(-0.8, 0.8))
    t_ += RNG.uniform(2.8, 5.0) if t_ < 83 else RNG.uniform(4.5, 7.5)
