# Part 3 music + ambience beds (196.21 s), exec'd by sfx4/mix_ep4.py --part 3 (mus(), amb(), plus the curve helpers below). Overlaps are equal-power crossfades: there is never a gap. No woosh anywhere.
# Time of day in the picture: forest morning (0) -> golden hour (peak 54.86 = the reveal, stays orange to the end). Sound follows: birds + crickets/insects growing, wind, a distant hum that grows into the waterfall.
# Waterfall (two CC0 recordings, sfx4/gen_p3/wf_a = steady 64 s rumble, wf_b = bright 26 s "huge waterfall"): from 42 s the hum is far (low-passed, tiny), it grows while the group walks (42-54), at the reveal 54.86 it opens fully and then
# stays STABLE under the dialogue (-3.5 dB re forest) - never louder than the bed, the VO duck and the bed calibration keep it ~19-20 dB under the speech.
# Music (ElevenLabs 22 s loops from sfx3/gen, levelled): soft mystery at the paper -> light for the gag talk -> mystery that rises while the sound of water grows -> warm swell at the reveal -> calm warm bed -> light comedy for the naming -> a slow swell
# into the countdown, music cut DEAD at 192.25 (right after the VO's last breath; the shutter 191.34 sits inside the swell's last second), the ambience runs on to END without fade and nothing is added over the frozen photo.
def curve_gain(n, t0, pts):                                    # dB curve (video seconds) -> linear gain per sample of a layer starting at t0
    tt = t0 + np.arange(n) / SR; xs = [p[0] for p in pts]; ys = [p[1] for p in pts]; return 10 ** (np.interp(tt, xs, ys) / 20)
MG = 5.0                                                        # music sits 5 dB hotter than its raw loop level so it is not buried by the waterfall (calibrated away by the bed block anyway)
def musc(name, t0, t1, curve, g=0.0, fi=1.6, fo=1.6, **kw):
    g = g + MG
    BEDS.append(('music', name, t0, t1, g)); x = render_layer(name, t1 - t0, g, **kw); x = x * curve_gain(len(x), t0, curve)[:, None]; add(MUS, x, t0, fi, fo)
def ambc(name, t0, t1, curve, g=0.0, fi=1.5, fo=1.5, **kw):
    t1 = min(t1, END); BEDS.append(('amb', name, t0, t1, g)); x = render_layer(name, t1 - t0, g, **kw); x = x * curve_gain(len(x), t0, curve)[:, None]; add(AMB, x, t0, fi, fo)
MYST = [(0.0, 14.0), (17.6, 22.0)]
musc('mus_mystery', 0.0, 21.5, [(0, -2.0), (21.5, -2.0)], good=MYST, lev=True, fi=0.4, fo=1.6, off=3.0)
musc('mus_light', 20.2, 43.8, [(20, -1.0), (44, -1.0)], lev=True, fi=1.6, fo=1.8, off=0.0)
musc('mus_mystery', 42.0, 56.0, [(42, -5.0), (54.0, -1.0), (56, -1.0)], good=MYST, lev=True, fi=1.8, fo=1.0, off=9.0)          # curious, getting nearer to the sound
musc('mus_light', 54.4, 78.0, [(54.4, -9.0), (54.86, -4.0), (58.0, 2.0), (61.0, -1.0), (66.0, -3.0), (78, -3.0)], lev=True, fi=0.6, fo=1.8, off=5.0)    # the reveal: the warm bed swells in over 3 s, then sits under the talk
musc('mus_mystery', 76.4, 88.6, [(76, -2.5), (89, -2.5)], good=MYST, lev=True, fi=1.8, fo=1.6, off=2.0)                           # the three-wave stone returns
musc('mus_light', 87.0, 125.0, [(87, -3.0), (92, -2.0), (100.5, -2.0), (106, -3.5), (125, -3.0)], lev=True, fi=1.8, fo=1.8, off=11.0)    # "harta karun sebenarnya": calm, warm, a little more under the narration
musc('mus_comedy', 123.4, 168.2, [(123, -3.0), (168, -3.0)], lev=True, fi=1.6, fo=1.8, off=4.0)                                  # the name debate: light, playful
musc('mus_light', 166.6, MUSIC_END, [(166.6, -4.5), (180.0, -2.5), (186.0, 0.0), (190.9, 3.5), (MUSIC_END, 3.5)], lev=True, fi=1.8, fo=0.02, off=14.0)      # slow swell into the photo, then the dead stop
# ---- forest bed: birds (morning-rich) -> wind -> insects of the golden hour ----
ambc('birds_morning', 0.0, 62.0, [(0, 0.0), (36, 0.0), (54, -4.0), (60, -10.0)], 0.0, fi=0.5, fo=5.0, off=5.0, hp=500)
ambc('birds_tree', 40.0, 100.4, [(40, -3.0), (54.0, -5.0), (56, -9.0), (100, -9.0)], 0.0, fi=4.0, fo=1.8, off=7.0, hp=500)
ambc('birds_tree', 98.6, END, [(98, -9.0), (END, -10.0)], 0.0, fi=1.8, fo=0.0, off=29.0, hp=500)
ambc('amb_forest', 0.0, 100.4, [(0, -2.0), (46, -2.0), (54, -6.0), (56, -7.0), (100, -7.0)], 0.0, fi=0.5, fo=1.8, off=3.0)
ambc('amb_forest', 98.6, END, [(98, -7.0), (END, -7.0)], 0.0, fi=1.8, fo=0.0, off=19.0)
ambc('amb_wind', 0.0, 100.4, [(0, -4.0), (46, -4.0), (54, -7.0), (56, -8.0), (100, -8.0)], 0.0, fi=0.5, fo=1.8, off=2.0, hp=300)
ambc('amb_wind', 98.6, END, [(98, -8.0), (END, -8.0)], 0.0, fi=1.8, fo=0.0, off=15.0, hp=300)
ambc('amb_crickets', 30.0, 120.0, [(30, -20.0), (60, -15.0), (100, -11.0), (120, -10.0)], 0.0, fi=6.0, fo=4.0, off=2.0, hp=1500)    # insects wake up as the light turns orange
ambc('amb_crickets', 117.0, END, [(117, -10.0), (150, -8.0), (END, -6.0)], 0.0, fi=4.0, fo=0.0, off=11.0, hp=1500)
# ---- the old channel beside the path (0-55): a gentle real stream, a little quieter as the fall takes over ----
ambc('water_stream', 0.0, 57.0, [(0, -10.0), (42, -10.0), (54, -14.0), (57, -20.0)], 0.0, fi=0.5, fo=2.0, off=8.0, hp=200)
# ---- the waterfall: far hum (low-passed) -> nearer (full band) -> stable roar + bright spray ----
ambc('wf_a', 42.0, 57.0, [(42, -30.0), (46, -22.0), (50, -14.0), (53, -8.0), (54.6, -4.0), (57, -3.0)], 0.0, fi=1.0, fo=1.2, off=3.0, hp=60, lp=450)                   # far hum: only the low part of the roar
ambc('wf_a', 49.0, END, [(49, -30.0), (52, -16.0), (54.3, -7.0), (54.86, -2.5), (58.0, 0.0), (62.0, -3.0), (END, -3.0)], 0.0, fi=1.0, fo=0.0, off=0.0, hp=60, lp=7000)          # nearer, opens at the reveal, then stable
ambc('wf_b', 54.0, END, [(54.0, -30.0), (54.86, -11.0), (58.0, -8.0), (62.0, -10.0), (END, -10.0)], 0.0, fi=0.6, fo=0.0, off=2.0, hp=150, lp=9000)                          # bright spray / splash layer from the reveal on
