---
name: video-style-defaults
description: "Irav's default look for 3D video scenes — kampung setting, warm late-afternoon light, characters grounded with real shadows"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 833698f5-a392-4162-81ba-1dc2de74be85
  modified: 2026-11-29T00:34:27.760Z
---

Default for every 3D video scene unless Irav asks otherwise:
- Setting: an Indonesian **perkampungan** (village alleys, houses with tile roofs, pos ronda), not a city street.
- Light: **warm sore** (late-afternoon golden hour). Use night only when he explicitly asks for night.
- Characters must feel inside the 3D world, never pasted on: real cast shadows, contact/ambient occlusion, sky and bounce light, realistic light falloff on bodies.
- Painted faces on Tripo models: keep eyes and mouth at natural heights. He said the MC's (Satria's) "mulut sama matanya terlalu tinggi". Match the reference sheets he sends (big blocky eyes, brows, mouth well below the nose).

**Why:** he gave this feedback on 2026-11-29 after the first "Bang Jagang Bang" test.
**How to apply:** build new scenes with a sun DirectionalLight that casts shadows, a hemisphere/env sky, and AO. Check the face placement against his reference before rendering.

Related: [[cone-kid-hybrid]]
