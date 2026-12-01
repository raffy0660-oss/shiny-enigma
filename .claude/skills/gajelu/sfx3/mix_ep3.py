#!/usr/bin/env python3
# Ep3 "Bakso Tergantung": SFX + music + ambience mixed under the VO. No sound while a character speaks (no gibberish); beds are ducked by the VO.
#   python3 mix_ep3.py            -> /root/gajelu/out/ep3_mix.m4a      (VO + beds + foley, mastered to -16 LUFS)
# Cue times = video seconds (same clock as web/ep3/*.js). Assets: sfx3/gen/*.mp3|wav (ElevenLabs sound-generation + earshot).
import os, subprocess, json, sys
STEMS = '--stems' in sys.argv      # --stems: write separate aligned WAV stems instead of one baked master (see export below)
VIDEO_LEN = 2319 / 24               # video duration in seconds (2319 frames at 24 fps); every stem is padded to exactly this
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'gen'); VO = '/root/gajelu/audio3/vo_ep3.mp3'; OUT = '/root/gajelu/out/ep3_mix.m4a'; END = 96.5
def asset(n):
    for e in ('.wav', '.mp3'):
        if os.path.exists(f'{G}/{n}{e}'): return f'{G}/{n}{e}'
    raise SystemExit('missing asset ' + n)
# (bus, asset, t0, t1 or None (one-shot: natural length), gain dB, fade-in, fade-out, rate, loop, src-offset)
C = []
def bed(bus, name, t0, t1, g, fi=0.8, fo=0.8, rate=1.0, off=0.0): C.append((bus, name, t0, t1, g, fi, fo, rate, True, off))
def one(name, t, g, rate=1.0, bus='fx', dur=None): C.append((bus, name, t, (t + dur) if dur else None, g, 0.0, 0.03, rate, False, 0.0))
def steps(name, t0, t1, g, rate=1.0, voices=1, bus='fx'):                   # a walking window; several voices = several people out of sync
    for k in range(voices): C.append((bus, name, t0 + 0.07 * k, t1, g - (3 if voices > 1 else 0), 0.05, 0.12, rate * (1 + 0.06 * k - 0.05 * (voices > 1)), True, 0.35 * k))
# ---- music (storyboard: light -> light comedy -> more active for WhatsApp -> comedy -> slightly odd at the cart -> mysterious -> drops suddenly at the reveal) ----
bed('music', 'mus_light', 0.0, 3.4, -22, 0.4, 1.2)
bed('music', 'mus_comedy', 3.0, 14.4, -22, 1.2, 1.0, off=2.0)
bed('music', 'mus_active', 14.0, 30.8, -21, 1.0, 1.0)
bed('music', 'mus_comedy', 30.4, 52.8, -22, 1.0, 1.0, off=6.0)
bed('music', 'mus_comedy', 52.4, 67.6, -23, 1.2, 1.5, rate=0.93, off=3.0)                   # same tune, a little flat = "mulai janggal"
bed('music', 'mus_mystery', 67.2, 92.4, -23, 4.0, 0.06)                                       # slow build, then cut dead for the reveal
# ---- ambience ----
bed('amb', 'amb_kampung', 0.0, 31.0, -25, 0.6, 1.5)
bed('amb', 'amb_street', 30.5, 67.5, -25, 1.5, 1.5)
bed('amb', 'amb_crowd', 67.0, 87.9, -29, 3.0, 0.5)
bed('amb', 'amb_street', 67.0, 87.9, -33, 3.0, 0.5, off=5.0)                                   # a little wind under the crowd
bed('amb', 'amb_room', 87.5, END, -23, 0.8, 0.02)
bed('amb', 'clock', 92.3, END, -29, 0.3, 0.02)
bed('amb', 'simmer', 53.8, 64.6, -24, 1.0, 1.2)                                               # the pot at the cart
one('drone_hit', 92.6, -25, bus='amb'); one('drone_hit', 94.6, -28, rate=0.8, bus='amb')       # barely-there sub under the reveal
# ---- foley ----
steps('fs_road', -1.0, 1.6, -22); steps('fs_road', 2.5, 3.6, -22); steps('fs_tile', 3.6, 4.7, -23)
one('gate_open', 2.0, -18)
one('cup_pick', 4.0, -16); one('cup_slide', 4.75, -22); one('comic_pull', 6.05, -12); one('sip', 7.1, -20); one('sip', 8.3, -20)
one('bubble_pop', 10.55, -14)
steps('fs_tile', 12.95, 13.5, -23); one('sit_chair', 13.45, -24)
one('pocket', 14.55, -20); one('unlock', 15.2, -20); one('tap', 15.95, -19); one('whoosh', 17.45, -15)
for t in (17.95, 18.15, 22.0, 28.3): one('tap', t, -18)
for t in (18.4, 22.25, 28.55): one('msg_send', t, -15)
for t in (20.38, 21.48, 24.52): one('msg_recv', t, -15)
steps('fs_road', 30.6, 33.7, -22, voices=3)
bed('fx', 'broom', 34.0, 39.2, -27, 0.2, 0.3)
one('cloth', 36.2, -24); one('cloth', 37.0, -25); steps('fs_road', 38.6, 39.5, -22)
one('scratch', 46.0, -25)
steps('fs_road', 47.9, 52.5, -22, voices=3)
steps('fs_road', 52.5, 54.5, -21, rate=1.3, voices=3)
one('bowl_clink', 55.6, -22); one('ladle', 60.0, -23); one('paper', 62.3, -20); one('paper_open', 64.6, -20); one('card_whoosh', 65.7, -14); one('drone_hit', 66.0, -29, bus='amb')
steps('fs_road', 67.4, 69.0, -23, voices=3); steps('fs_grass', 69.0, 70.8, -23)
one('door_open', 82.0, -16); steps('fs_grass', 82.9, 85.2, -24); one('gate_open', 83.0, -17); steps('fs_tile', 85.2, 87.7, -25, voices=2)
steps('fs_hall', 87.95, 91.85, -22); steps('fs_tile', 88.0, 91.85, -27, rate=0.8, voices=2)

def export_stems(ins, fc):
    """Separate stems, sample-aligned (all start at t=0, all exactly VIDEO_LEN long, 48 kHz stereo 16-bit WAV).
    Beds are ducked by the VO exactly as in the master; one common gain (the master's loudnorm offset) is applied so that vo_sfx + musik + ambience sums back to the -16 LUFS master."""
    d = '/root/gajelu/out/stems'; pre = d + '/_pre'; os.makedirs(pre, exist_ok=True)
    sc = 'sidechaincompress=threshold=0.03:ratio=9:attack=15:release=450:makeup=1'
    fc.append(f'[0:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{END},asplit=3[vo][vok1][vok2]')
    fc.append(f'[mus][vok1]{sc}[musd]'); fc.append(f'[amb][vok2]{sc}[ambd]')
    fade = 'afade=t=out:st=%.3f:d=0.03' % (END - 0.03)
    for a, b in (('vo', 'o_vo'), ('musd', 'o_mus'), ('ambd', 'o_amb'), ('fx', 'o_fx')): fc.append(f'[{a}]{fade}[{b}]')
    cmd = ['ffmpeg', '-y', '-loglevel', 'error'] + ins + ['-filter_complex', ';'.join(fc)]
    for b, f in (('o_vo', 'vo'), ('o_mus', 'musik'), ('o_amb', 'ambience'), ('o_fx', 'sfx')): cmd += ['-map', f'[{b}]', '-t', str(END), '-ar', '48000', '-c:a', 'pcm_f32le', f'{pre}/{f}.wav']
    subprocess.run(cmd, check=True)
    # one gain for everything = what the master's two-pass loudnorm applies (linear mode = a constant gain)
    sumf = pre + '/sum.wav'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error'] + sum([['-i', f'{pre}/{f}.wav'] for f in ('vo', 'musik', 'ambience', 'sfx')], []) + ['-filter_complex', 'amix=inputs=4:normalize=0:duration=longest', '-c:a', 'pcm_f32le', sumf], check=True)
    r = subprocess.run(['ffmpeg', '-i', sumf, '-af', 'loudnorm=I=-16:TP=-2:LRA=9:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
    m = json.loads(r[r.rfind('{'):r.rfind('}') + 1]); g = -16.0 - float(m['input_i']); print('gain dB', g, 'sum LUFS', m['input_i'], 'peak', m['input_tp'])
    pad = f'apad=whole_dur={VIDEO_LEN:.6f},atrim=end={VIDEO_LEN:.6f},asetpts=PTS-STARTPTS'
    def out(name, filt, inputs):
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error'] + sum([['-i', f'{pre}/{i}.wav'] for i in inputs], []) + ['-filter_complex', filt + f',volume={g}dB,{pad}', '-ar', '48000', '-c:a', 'pcm_s16le', f'{d}/{name}.wav'], check=True)
    out('ep3_1_VO_SFX', 'amix=inputs=2:normalize=0:duration=longest', ['vo', 'sfx'])
    out('ep3_2_MUSIK', 'anull', ['musik']); out('ep3_3_AMBIENCE', 'anull', ['ambience'])
    out('ep3_x_VO_saja', 'anull', ['vo']); out('ep3_x_SFX_saja', 'anull', ['sfx'])
    print('stems ->', d)

def main():
    ins = ['-i', VO]; fc = []; lab = {'music': [], 'amb': [], 'fx': []}; n = 1
    for (bus, name, t0, t1, g, fi, fo, rate, loop, off) in C:
        if t0 >= END: continue
        path = asset(name); src = ins.copy()
        if loop: ins += ['-stream_loop', '-1']
        ins += ['-i', path]
        dur = (min(t1, END) - max(t0, 0.0)) if t1 else None
        start = max(0.0, -t0) + off if t0 < 0 else off
        chain = f'[{n}:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo'
        if rate != 1.0: chain += f',asetrate={int(48000 * rate)},aresample=48000'
        if start > 0: chain += f',atrim=start={start:.3f},asetpts=PTS-STARTPTS'
        if dur: chain += f',atrim=end={dur:.3f},asetpts=PTS-STARTPTS'
        d = dur if dur else 3.0
        if fi > 0: chain += f',afade=t=in:st=0:d={fi}'
        if fo > 0 and dur: chain += f',afade=t=out:st={max(0, dur - fo):.3f}:d={fo}'
        chain += f',volume={g}dB'
        t_on = max(t0, 0.0); chain += f',adelay={int(t_on * 1000)}|{int(t_on * 1000)}[x{n}]'
        fc.append(chain); lab[bus].append(f'[x{n}]'); n += 1
    def mix(bus, out):
        if not lab[bus]: fc.append(f'anullsrc=r=48000:cl=stereo,atrim=0:{END}[{out}]'); return
        fc.append(''.join(lab[bus]) + f'amix=inputs={len(lab[bus])}:normalize=0:duration=longest,atrim=0:{END}[{out}]')
    mix('music', 'mus'); mix('amb', 'amb'); mix('fx', 'fx')
    if STEMS: return export_stems(ins, fc)
    fc.append(f'[0:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{END},asplit=2[vo][vok]')
    fc.append('[mus][amb]amix=inputs=2:normalize=0[bed]')
    fc.append('[bed][vok]sidechaincompress=threshold=0.03:ratio=9:attack=15:release=450:makeup=1[bedd]')        # beds sink 10+ dB whenever someone talks
    fc.append('[vo][bedd][fx]amix=inputs=3:normalize=0:duration=first,afade=t=out:st=%.3f:d=0.03[pre]' % (END - 0.03))
    fcs = ';'.join(fc)
    pre = '/root/gajelu/out/ep3_mix_pre.wav'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error'] + ins + ['-filter_complex', fcs, '-map', '[pre]', '-t', str(END), '-ar', '48000', pre], check=True)
    # master: two-pass loudnorm to -16 LUFS, true peak -2 dB (phones, mono)
    r = subprocess.run(['ffmpeg', '-i', pre, '-af', 'loudnorm=I=-16:TP=-2:LRA=9:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
    m = json.loads(r[r.rfind('{'):r.rfind('}') + 1])
    af = f"loudnorm=I=-16:TP=-2:LRA=9:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true"
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', pre, '-af', af, '-c:a', 'aac', '-b:a', '192k', OUT], check=True)
    print('cues', len(C), 'inputs', n - 1, '->', OUT)
main()
