# Part 2 music + ambience beds (196.49 s), exec'd by sfx4/mix_ep4.py --part 2 (mus(), amb()). Overlaps are equal-power crossfades: there is never a gap. Ending: music cut dead at MUSIC_END (right after "capek"),
# the ambience runs on to END with no fade and nothing added (the picture holds "BERSAMBUNG..." for 3 s).
# Music (ElevenLabs 22 s loops from sfx3/gen, levelled): mystery while the pipe is opened -> light for the "aliran" talk and the photo -> active (soft, walking) to the bamboo -> comedy for the hose scare ->
# mystery for the channel clues -> active for the climb -> mystery swelling into the cut. No woosh anywhere.
MYST = [(0.0, 14.0), (17.6, 22.0)]
mus('mus_mystery', 0.0, 24.0, good=MYST, lev=True, fi=0.4, fo=1.6, off=3.0)
mus('mus_light', 22.4, 48.6, off=0.0, lev=True, fi=1.6, fo=1.6)
mus('mus_active', 47.0, 83.8, off=2.0, lev=True, fi=1.6, fo=1.6)
mus('mus_comedy', 82.2, 105.0, off=4.0, lev=True, fi=1.4, fo=1.6)
mus('mus_mystery', 103.4, 160.0, good=MYST, off=9.0, lev=True, fi=1.8, fo=1.8)
mus('mus_active', 158.4, 181.0, off=6.0, lev=True, fi=1.8, fo=1.6)
mus('mus_mystery', 179.4, MUSIC_END, good=MYST, off=3.0, lev=True, fi=1.8, fo=0.02, ramp=3.0)      # suspense swells, then the dead stop
# ambience: a forest the whole way (continuous layers in two overlapping halves, different takes), morning-noon at the pit -> afternoon in the bamboo -> sunset crickets at the climb
amb('amb_wind', 0.0, 100.4, -3.5, fi=0.5, fo=1.8, off=2.0, hp=300)
amb('amb_wind', 98.6, END, -3.5, fi=1.8, fo=0.0, off=15.0, hp=300)
amb('amb_forest', 0.0, 100.4, -2.5, fi=0.5, fo=1.8, off=3.0)
amb('amb_forest', 98.6, END, -2.5, fi=1.8, fo=0.0, off=19.0)
amb('birds_tree', 0.0, 100.4, 0.0, fi=0.5, fo=1.8, off=5.0, hp=500)
amb('birds_tree', 98.6, END, -1.0, fi=1.8, fo=0.0, off=21.0, hp=500)
amb('amb_crickets', 0.0, 100.4, -12.0, fi=0.5, fo=1.8, off=2.0, hp=1500)
amb('amb_crickets', 98.6, 150.0, -10.0, fi=1.8, fo=4.0, off=11.0, hp=1500)
amb('amb_crickets', 146.0, END, -7.5, fi=5.0, fo=0.0, off=3.0, hp=1500)                          # late afternoon: the insects get louder as the light goes orange
# the channel: a gentle real stream (CC0), in from the narration "saluran air tua" (106.5), a touch louder in the three object inserts (108-111, 114-116.4, 132-136), soft along the climb
amb('water_stream', 106.0, 160.0, -9.0, fi=2.5, fo=2.5, off=8.0, hp=200)
amb('water_stream', 158.0, END, -10.0, fi=2.5, fo=0.0, off=45.0, hp=200)
amb('water_stream', 107.6, 111.8, -5.0, fi=1.2, fo=1.2, off=60.0, hp=200)
amb('water_stream', 113.8, 116.8, -6.0, fi=1.0, fo=1.0, off=70.0, hp=200)
amb('water_stream', 131.8, 136.2, -6.0, fi=1.0, fo=1.0, off=90.0, hp=200)
