# Part 1 cue list, exec'd by sfx4/mix_ep4.py (shares its helpers: fx, step, walkS, cloth, knock, dig_cycle, typing helpers ...). Video seconds.
# ---------------------------------------------------------------- the cue list (video seconds) ----------------------------------------------------------------
# ===== S1 living room (0-14.04), v3 hook: Satria studies the bottle (0-2.55), sets it on the table (2.6-3.45), the right palm closes round the cork (3.45-4.0), twists and pulls it (cu 0.5*ss(4.0,5.3)),
#       the cork leaves the neck (ss(5.5,6.0), pop ~5.78 in the 0.3 s gap between two VO phrases) and lies on the table (~5.95), the scroll slides out (ss(5.95,6.9)), is put on the table (ss(7.0,7.7)) and unrolls (7.7-10.0); the camera backs away =====
fx('bottle_grab', 0.35, -26, off=0.25)                                    # bottle in hand at the start (he is turning it over)
fx('cloth_swipe0', 0.9, -33)                                              # (arm adjusts while he is puzzled: pulse 0.3-2.4)
fx('bottle_table', 3.42, -21, off=11.78, dur=0.9, fo=0.25, rate=1.0)      # bottle set on the table, contact at the end of ss(2.6,3.45)
fx('bottle_grab', 3.62, -34, off=0.25, dur=0.5, fo=0.2, pan=0.1)          # the palm comes down and closes round the cork (hand() n = down, curl 0.95 from 3.45)
fx('cork_squeak', 4.00, -22, off=0.45, dur=1.95, fo=0.25)                 # cork twisted/pulled slowly: cu = 0.5*ss(4.0,5.3), five squeaks over 1.4 s
fx('cork_pop', 5.78, -17)                                                 # cork leaves the neck: cu 0.5 -> 1.0 over ss(5.5,6.0)
fx('es_knock%d' % 3, 5.95, -33, rj=0.06)                                  # the cork settles on the table beside the bottle (setCork(1): y = 0.03 by t = 6.0)
fx('parchment', 5.98, -24, off=0.35, dur=1.2, fo=0.3)                     # scroll slides out of the neck: setScrollOut ss(5.95,6.9)
fx('paper_slide', 7.62, -26)                                              # the roll is put down on the table (mapPose: ss(7.0,7.7), touches ~7.6)
fx('parchment', 7.70, -23, off=3.0, dur=2.9, fo=0.5)                      # the map unrolls on the table: setUnroll ss(7.7,10.0)
fx('paper_slide', 10.45, -27)                                             # both hands flatten the map (10.0-10.8)
fx('creak0', 10.82, -34, off=0.45, dur=0.6, fo=0.2, pan=-0.3)             # Ucup gets up from the stool (sitOn until 10.8)
cloth(10.85, -28)                                                         # ... and walks to Satria
walkS('tile', 'ucup', 10.8, 13.9, lambda t: _ease((t - 10.8) / 3.1) * 5.957 + 0.4, -27, pan=-0.2, wfn=lambda t: 1 - max(_ss(13.6, 13.9, t), 1 - _ss(10.8, 11.05, t)))   # pathWalk(ucup, LIV.walk 5.957 m, 10.8-13.9): stride phase = distance + 0.4
cloth(15.88, -26)                                                         # Satria startles (15.86-16.5), small lean back
cloth(18.05, -32, 'cloth_rustle2', pan=0.2)                               # Ucup leans in and points at the map (17.9-19.7)
for k in range(5): knock(20.30 + 0.5712 * k, -29 if k in (0, 4) else -26) # Satria taps the map: |sin((t-20.3)*5.5)| contacts every 0.571 s (pulse 20.3-22.8)
cloth(24.75, -33); step('tile', 24.0, -27, pan=0.2); step('tile', 24.5, -27, pan=0.2)   # Satria points (24.7); Ucup's hop lands at 24.0 and 24.5 (hop 23.5-24.5)
cloth(26.65, -30); cloth(29.8, -30, pan=-0.2)                             # sweep (26.6-28.2) and "ask" (29.75) gestures
step('tile', 28.9, -27, pan=0.2); step('tile', 29.5, -27, pan=0.2)        # Ucup's second hop (28.3-29.5)
cloth(32.25, -30, pan=0.2); cloth(35.1, -34, pan=0.2); cloth(38.2, -32, pan=0.2)   # Ucup hands on hips (32.2), lets go (35.0), hand to head (38.15)
# ===== S4-S5 WhatsApp (38.96-77.6, v2): Satria sits on the stool INSIDE the house with the phone; no door, no steps, no friends on screen (they only answer in the chat). Indoor bed only. =====
cloth(40.55, -31, pan=0.1)                                                # the phone comes out of the pocket (out = ss(40.4,41.3))
fx('creak0', 41.1, -36, off=0.45, dur=0.6, fo=0.2, pan=-0.2)              # he shifts on the stool while the left hand comes up to the phone (41.0)
WA_TXT = ['Oi, temen-temen! Gue punya sesuatu. Besok ikut gue nyari harta karun. Mau nggak?', 'Pokoknya besok kumpul, jangan ada yang telat.']
def typing(a, b, text, g):                                                # drawWA4: characters n = floor(len*(u*u*(3-2u)*0.35+u*0.65)) appear in the input box; every 3rd one gets a soft tap (about 13 a second)
    L = len(text); seen = 0; ts = np.arange(a, b, 0.004)
    for t in ts:
        u = (t - a) / (b - a); n = int(np.floor(L * (u * u * (3 - 2 * u) * 0.35 + u * 0.65)))
        if n > seen:
            if n % 3 == 0 or n == L: fx('tap%d' % int(RNG.integers(3)), t, g + RNG.uniform(-3, 0), rj=0.08, pan=0.05)
            seen = n
typing(43.15, 45.2, WA_TXT[0], -26)                                       # full-frame chat 42.9-45.2: the invitation is typed
fx('wa_out_a', 45.26, -21, pan=0.0)                                       # message SENT (Satria): the green bubble pops up with the line (45.26): a soft pop
for t_in in (49.66, 54.82, 60.76, 69.34):                                 # messages RECEIVED (Reyhan, Adit, Budi, Mawar): a gentle two-note ting at the moment each bubble appears
    fx('wa_in_c', t_in, -20, dur=1.1, fo=0.5, pan=0.0)
cloth(63.9, -33, pan=-0.2); fx('creak0', 64.05, -36, off=0.45, dur=0.6, fo=0.2, pan=-0.2)   # Satria's sigh / shrug (pulse 63.6-66.0)
typing(65.1, 66.7, WA_TXT[1], -26)                                        # the reply is typed (65.1-66.7)
fx('wa_out_a', 66.78, -21, pan=0.0)                                       # message SENT (66.78)
cloth(75.8, -34, pan=-0.2)                                                # smile + small shrug at the long message (pulse 75.6-79.8)
# ===== S5c SELFIE (77.6-80.2): next morning in the yard, the six squeeze together facing the lens =====
cloth(77.75, -31, 'cloth_rustle0', pan=-0.3); cloth(77.9, -32, 'cloth_rustle1', pan=0.3); cloth(78.05, -33, 'cloth_swipe0', pan=0.0)   # bodies press together, arms round shoulders (k = ss(77.6,78.1)), Reyhan's arms go up
for t_ in (78.42, 78.94): step('grass', t_ + RNG.uniform(-0.01, 0.01), -34, pan=0.35)   # Ucup's little hops land every 0.5236 s (|sin((t-77.9)*6)|, 5 cm, strongest 78.5-79.0)
fx('shutter', 78.9, -27, pan=0.0)                                         # the photo is taken (suggested by the animator for 78.9; the scene code shows no flash)
fx('parchment', 80.25, -26, off=0.35, dur=1.1, fo=0.3)                    # S5b yard: Satria holds the opened map upright in both hands (holdMap 80.2)
cloth(81.2, -31, pan=0.3)                                                 # Reyhan's cheer clip starts (81.1-82.2), arms up
fx('parchment', 83.1, -29, off=1.5, dur=0.9, fo=0.3)                      # "lokasi pertama yang ada di peta": the map is held up and his hand points at it (pt = pulse 83.0-84.3)
# ===== S6 walk east (84.42-109.62): six characters on the road; stride phase = root distance S = 0.92*(t-84.42) + 0.12*sin(0.7 t + 9 PH) + 2 PH (walkPhase argument in web/ep4/p1_s06.js) =====
for nm, ph, pn in (('adit', 0.0, 0.3), ('rey', 0.4, 0.5), ('sat', 0.9, -0.3), ('budi', 0.2, 0.1), ('ucup', 0.65, -0.2), ('mawar', 0.1, 0.4)):
    walkS('gravel', nm, 84.42, 109.62, lambda t, ph=ph: 0.92 * (t - 84.42) + 0.12 * np.sin(t * 0.7 + ph * 9) + ph * 2.0, -34.5, pan=pn)
cloth(85.9, -30, pan=0.1); cloth(98.55, -32, pan=0.1)                     # Adit points east (85.8-88.6, 98.5)
cloth(89.0, -30, pan=0.4); cloth(92.1, -34, pan=0.1); cloth(95.5, -33, pan=0.1); cloth(99.7, -35, pan=-0.2)   # Reyhan's praise gesture, Adit leans back, Budi scratches, Satria nods
cloth(93.15, -34, 'cloth_swipe1', pan=0.3)                                # GAG 93.0-94.3: Adit pushes his glasses up (hand to the head and back)
cloth(103.45, -35, 'cloth_swipe2', pan=0.5); cloth(104.7, -36, 'cloth_rustle2', pan=0.5)   # GAG 103.2-105.2: Mawar straightens her hat while walking (hand up, hand down)
# ===== S7 the wrong house (109.62-134.24): group arrives and stops (~111.5), the owner scolds, door closes =====
for nm, ph, pn in (('sat', 0.9, -0.1), ('adit', 0.0, 0.1), ('rey', 0.4, -0.4), ('budi', 0.2, -0.6), ('mawar', 0.1, -0.7), ('ucup', 0.65, 0.4)):      # arrival: lin = (t - (T0 - 1.2 - 0.4 PH))/3.2, S = ease(lin) * hypot(4 + 1.2 PH, 0.2) + 1.5 PH, walk clip blended out over lin 0.86-1
    lin = lambda t, ph=ph: np.clip((t - (109.62 - 1.2 - ph * 0.4)) / 3.2, 0, 1)
    walkS('dirt', nm, 109.62, 109.62 - 1.2 - ph * 0.4 + 3.2, lambda t, ph=ph, lin=lin: _ease(lin(t)) * np.hypot(4.0 + ph * 1.2, 0.2) + ph * 1.5, -30, pan=pn, wfn=lambda t, lin=lin: 1 - _ss(0.86, 1.0, lin(t)))
cloth(115.25, -26, pan=0.0); cloth(115.4, -30, 'cloth_swipe1', pan=-0.3)  # everybody flinches at the owner's scolding (angry_02 115.1-117.6)
for pn in (-0.6, -0.3, 0.0, 0.3, 0.6): step('dirt', 115.83 + RNG.uniform(-0.02, 0.02), -31, pan=pn)   # their startled hop lands at 115.83 (|sin((t-115.2)*5)|)
for pn in (-0.4, 0.2): step('dirt', 116.42, -36, pan=pn)
cloth(117.85, -30, pan=-0.2); cloth(120.35, -30, pan=-0.5); cloth(122.45, -33, pan=-0.2); cloth(126.85, -33, pan=0.1); cloth(131.45, -34, pan=-0.5); cloth(133.45, -35, pan=0.1)   # Satria bows (117.8), Reyhan covers his mouth (120.3), scratch/shrug (122.4), Adit shrugs (126.8), Reyhan (131.4), Adit (133.4)
fx('door_open', 129.45, -31, rate=1.7, dur=0.95, fo=0.3)                  # the owner has gone in; the door starts swinging shut (setDoor(0.8*(1-ss(129.4,130.6))))
fx('door_close', 130.46, -20)                                             # latch / thud when the door reaches the frame
# ===== S8-S10 banyan clearing (134.24-186.2) =====
CLRP = {'sat': (-0.95, 1.0), 'ucup': (0.95, 1.0), 'adit': (-2.1, -0.1), 'rey': (2.1, -0.1), 'budi': (-0.7, -1.1), 'mawar': (3.5, 1.9)}
for nm, a0, a1, i, pn in (('sat', 136.1, 141.0, 0, -0.3), ('ucup', 136.5, 141.2, 1, 0.3), ('adit', 135.9, 140.7, 2, -0.6), ('rey', 136.3, 141.1, 3, 0.6), ('budi', 137.0, 141.7, 4, -0.1), ('mawar', 137.3, 142.1, 5, 0.7)):
    cx, cz = CLRP[nm]; dist = np.hypot(5.3 - 0.8 * cx, 4.5 - 0.5 * cz + (1.0 if nm == 'mawar' else 0.0))          # clearing(): start - target; S = ease((t - a0)/(a1 - a0)) * dist + 0.5 * index
    lin = lambda t, a0=a0, a1=a1: np.clip((t - a0) / (a1 - a0), 0, 1)
    walkS('earth', nm, a0, a1, lambda t, lin=lin, dist=dist, i=i: _ease(lin(t)) * dist + 0.5 * i, -31.5, pan=pn, wfn=lambda t, lin=lin: 1 - _ss(0.86, 1.0, lin(t)))
fx('parchment', 142.30, -26, off=0.35, dur=1.1, fo=0.3)                   # Satria holds the map against the tree (holdMap 142.3)
fx('paper_slide1', 142.42, -28)                                           # the 2D map card pops in (insertCard 142.4-144.5); nothing whoosh-like
fx('parchment', 145.25, -29, off=0.35, dur=1.0, fo=0.3, pan=-0.4)         # Adit takes the map (holdMap 145.2)
cloth(146.1, -33, pan=-0.4); cloth(149.4, -34, pan=0.6); cloth(150.5, -34, pan=0.6)   # Adit points at the X (146.0-148.2), Reyhan dreams of gold (148.9-151.6)
fx('es_rub1', 152.30, -28, off=0.8, dur=1.6, fo=0.3, pan=0.6)             # Reyhan rubs his hands for money (rubHands 152.2-154.0)
cloth(154.7, -32, pan=0.7); cloth(159.9, -30, pan=-0.3)                   # Mawar keeps away (154.6), Satria shrugs (159.8)
fx('es_thump%d' % 0, 162.9, -29, pan=0.3); cloth(162.85, -27, pan=0.3)    # Ucup picks the shovel up (162.8)
step('grass', 163.52, -29, pan=0.3); step('grass', 164.05, -33, pan=0.3)  # Ucup's little jump with the shovel (163.0-164.1)
fx('es_thump%d' % 1, 164.5, -30, pan=-0.3); cloth(164.45, -27, pan=-0.3)  # Satria takes his shovel (164.4)
cloth(166.35, -29, pan=0.6); fx('es_thump%d' % 2, 166.6, -33, pan=0.6)    # Reyhan lays the cangkul on his shoulder (166.3)
dig_cycle(0.0, 164.5, 181.6, -26, 0.3)                                    # Ucup digs (ph 0)
dig_cycle(0.45, 164.4, 181.6, -26, -0.3)                                  # Satria digs (ph 0.45)
dig_cycle(0.2, 176.4, 181.6, -27, 0.6)                                    # Reyhan joins at 176.4 (ph 0.2)
fx('es_rub1', 177.0, -31, off=0.8, dur=1.8, fo=0.4, pan=-0.1)                # GAG 176.8-179.4: Budi counts the share on his fingers (rubHands, hands rubbing)
cloth(170.4, -33, pan=-0.6); cloth(171.7, -33, pan=-0.6); cloth(173.5, -30, pan=0.6); cloth(174.3, -35, pan=-0.6)   # Adit's lecture (169.9-173.2), Reyhan crosses his arms (173.4), Adit's glasses (174.2)
fx('pipe_hits', 181.50, -16, dur=1.7, fo=0.6)                             # the shovel rings on the buried pipe: digging stops at 181.6, "ada besi" 182.2
cloth(181.85, -30, pan=-0.1)                                              # Budi's arm shoots out toward the pit (181.7-182.9)
cloth(183.5, -29, pan=0.6)                                                # Reyhan slumps (shrug from 183.1)

