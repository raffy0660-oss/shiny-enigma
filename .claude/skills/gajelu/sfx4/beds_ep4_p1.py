# Part 1 music + ambience beds, exec'd by sfx4/mix_ep4.py (mus(), amb()).
# music follows the storyboard: S1-S3 mysterious (the map) -> S4-S5 light and friendly (the invitation) -> S6 upbeat (Adit leads) -> S7 awkward comedy (wrong house) -> beringin: mystery,
# playful while they dig, building suspense into the pipe -> dead stop right after the last word. Overlaps are crossfades, so there is never a gap. The mystery loop has a near-silent hole
# at 14-17 s of the loop (-81 dB): it is never played ('good' ranges) and its 45 dB arc is levelled.
MYST = [(0.0, 14.0), (17.6, 22.0)]
mus('mus_mystery', 0.0, 40.0, good=MYST, lev=True, fi=0.4, fo=1.6)
mus('mus_light', 38.4, 85.2, off=0.0, lev=True, fi=1.6, fo=1.6)
mus('mus_active', 83.6, 110.6, off=2.0, lev=True, fi=1.6, fo=1.6)
mus('mus_comedy', 109.0, 135.0, off=4.0, lev=True, fi=1.6, fo=1.6)
mus('mus_mystery', 133.4, 146.8, good=MYST, off=9.0, lev=True, fi=1.8, fo=1.6)
mus('mus_comedy', 145.2, 177.2, off=9.0, lev=True, fi=1.6, fo=1.6)
mus('mus_mystery', 175.8, MUSIC_END, good=MYST, off=3.0, lev=True, fi=1.8, fo=0.02, ramp=3.0)      # suspense swells toward the pipe, then the cut
# ambience, by place (morning-noon kampung): birds are real CC0 recordings (Freesound) + an earshot forest bed; room tone is generated; leaves/crickets from earshot
amb('amb_room', 0.0, 78.8, -4.0, fi=0.5, fo=1.8)                                                    # S1-S5 inside Satria's house (the WhatsApp scene is indoors too, 38.96-77.6): room tone
amb('birds_tree', 0.0, 78.8, 1.0, fi=0.6, fo=1.8, off=3.0, lp=2800, hp=500)                           # ... and birds outside the window (low-passed: through the wall)
amb('amb_forest', 0.0, 78.8, -4.0, fi=0.6, fo=1.8, off=6.0, lp=2600)
amb('birds_tree', 77.2, 85.6, 1.0, fi=1.6, fo=1.8, off=14.0, hp=500)                                # selfie (77.6) and S5b: the yard in front of the house, next morning: open air
amb('amb_forest', 77.2, 85.6, -3.0, fi=1.6, fo=1.8, off=2.0)
amb('amb_street', 77.2, 85.6, -9.0, fi=1.6, fo=1.8, off=3.0, hp=90)
amb('amb_street', 83.4, 111.0, -4.0, fi=1.8, fo=1.8, off=7.0, hp=90)                                # S6 the road
amb('birds_tree', 83.4, 111.0, 0.0, fi=1.8, fo=1.8, off=22.0, hp=500)
amb('amb_kampung', 83.4, 111.0, -8.0, fi=1.8, fo=1.8, off=1.0)
amb('amb_street', 108.8, 135.2, -7.0, fi=1.8, fo=1.8, off=11.0, hp=90)                              # S7 in front of the owner's house
amb('birds_tree', 108.8, 135.2, -1.0, fi=1.8, fo=1.8, off=30.0, hp=500)
amb('amb_wind', 133.2, END, -3.0, fi=2.0, fo=0.0, off=4.0, hp=300)                                   # banyan: leaves and wind, forest birds, a little cricket; runs on to the hard cut at 189.2
amb('amb_forest', 133.2, END, -2.0, fi=2.0, fo=0.0, off=9.0)
amb('birds_tree', 133.2, END, 0.0, fi=2.0, fo=0.0, off=1.0, hp=500)
amb('amb_crickets', 133.2, END, -10.0, fi=2.5, fo=0.0, off=5.0, hp=1500)
