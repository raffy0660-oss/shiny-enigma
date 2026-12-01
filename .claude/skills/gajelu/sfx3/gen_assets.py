# Generate every SFX / music-loop asset for ep3 with ElevenLabs sound-generation (cached by name). Usage: python3 gen_assets.py
import json, os, sys, time, subprocess, urllib.request
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'gen')
# name: (prompt, seconds, loop)
A = {
 # ---- music beds (22 s loops) ----
 'mus_light':   ('light relaxed acoustic ukulele and soft shaker, warm sunny afternoon in a village, easygoing, instrumental, no vocals', 22, True),
 'mus_active':  ('playful upbeat bouncy pizzicato strings and light claps, medium-fast tempo, cheerful comedy, instrumental, no vocals', 22, True),
 'mus_comedy':  ('quirky light comedy background music, plucked bass, xylophone and ukulele, casual and slightly silly, instrumental, no vocals', 22, True),
 'mus_mystery': ('slowly building mysterious suspense, low cold string pad, soft sparse piano notes, uneasy but subtle, instrumental, no vocals', 22, True),
 # ---- ambiences (loops) ----
 'amb_kampung': ('calm Indonesian village afternoon ambience, distant birds, faint motorbike far away, gentle breeze, no voices', 22, True),
 'amb_street':  ('quiet village street ambience, birds, a distant motorbike passing, light breeze, no voices', 22, True),
 'amb_crowd':   ('very low distant muffled murmur of a crowd gathered outside a house, subdued and solemn, wind, no clear words', 22, True),
 'amb_room':    ('quiet empty indoor room tone, faint cold air hum, very low tension, nothing else', 22, True),
 # ---- footsteps ----
 'fs_road':     ('one person walking at a relaxed pace on an asphalt road, rubber sandals footsteps, close, dry', 8, False),
 'fs_group':    ('four people walking together on an asphalt village road, footsteps out of sync, casual pace', 8, False),
 'fs_fast':     ('four people hurrying quickly on asphalt road, fast footsteps', 5, False),
 'fs_tile':     ('footsteps of one person on a tiled porch floor, rubber soles, short', 4, False),
 'fs_grass':    ('four people walking on short grass in a yard, soft footsteps and light rustle', 8, False),
 'fs_hall':     ('four people walking slowly and carefully on a tiled hallway inside a quiet house, soft footsteps with slight echo', 8, False),
 # ---- one shots ----
 'gate_open':   ('metal garden gate creaking open, short rusty squeak', 2, False),
 'door_open':   ('wooden house door creaking open slowly', 2.5, False),
 'cup_pick':    ('ceramic coffee cup lifted from a saucer, small clink', 1, False),
 'cup_slide':   ('ceramic cup sliding a little on a wooden table, quiet', 1, False),
 'comic_pull':  ('cartoon quick slide whistle up followed by a small comedic boing, very short sting', 1, False),
 'sip':         ('short sip of hot coffee, soft slurp', 1, False),
 'bubble_pop':  ('cute soft bubble pop, thought bubble appearing', 0.8, False),
 'sit_chair':   ('person sitting down on a soft chair cushion, short creak', 1.2, False),
 'pocket':      ('phone being pulled out of a cloth pocket, short fabric rustle', 1, False),
 'unlock':      ('soft phone unlock blip', 0.6, False),
 'tap':         ('single soft phone touchscreen tap', 0.4, False),
 'whoosh':      ('soft quick whoosh transition, airy', 0.8, False),
 'msg_send':    ('chat app message sent pop, short and soft', 0.6, False),
 'msg_recv':    ('chat app incoming message notification, gentle two-note pop', 0.9, False),
 'cloth':       ('subtle cloth rustle of someone shrugging', 1.2, False),
 'broom':       ('dry broom sweeping slowly on asphalt', 5, False),
 'scratch':     ('hand rubbing and scratching hair, quick rustle', 1.2, False),
 'simmer':      ('large pot of meatball soup gently simmering and bubbling, close, steady', 10, True),
 'bowl_clink':  ('porcelain bowls stacked with a small clink', 1, False),
 'ladle':       ('metal ladle tapping the rim of a steel pot, short clink', 0.8, False),
 'paper':       ('paper slip being handed over, soft rustle', 1.2, False),
 'paper_open':  ('small piece of paper unfolded, short rustle', 1.0, False),
 'card_whoosh': ('soft swoosh with a low tonal swell, text card appearing', 1.5, False),
 'drone_hit':   ('very low soft sub-bass swell, ominous but gentle', 4, False),
 'clock':       ('quiet wall clock ticking slowly in a silent room', 6, True),
}
only = set(sys.argv[1:])
for name, (prompt, dur, loop) in A.items():
    if only and name not in only: continue
    path = f'{OUT}/{name}.mp3'
    if os.path.exists(path) and os.path.getsize(path) > 2000: continue
    body = {'text': prompt, 'duration_seconds': dur, 'prompt_influence': 0.5}
    if loop: body.update({'loop': True, 'model_id': 'eleven_text_to_sound_v2'})
    req = urllib.request.Request('https://api.elevenlabs.io/v1/sound-generation', data=json.dumps(body).encode(), headers={'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(req, timeout=120) as r: open(path, 'wb').write(r.read())
        print('ok ', name, os.path.getsize(path))
    except Exception as e:
        msg = getattr(e, 'read', lambda: b'')().decode()[:200]
        print('ERR', name, e, msg)
        if loop and 'loop' in msg.lower():
            body.pop('loop', None); body.pop('model_id', None)
            try:
                with urllib.request.urlopen(urllib.request.Request('https://api.elevenlabs.io/v1/sound-generation', data=json.dumps(body).encode(), headers={'Content-Type': 'application/json'}), timeout=120) as r: open(path, 'wb').write(r.read()); print('ok (noloop)', name)
            except Exception as e2: print('ERR2', name, e2)
    time.sleep(0.3)
