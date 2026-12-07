#!/usr/bin/env python3
"""Video airless ball: potong sesuai VO, zoom, overlay panah/lingkaran, caption per kata, SFX.
Jalankan: python3 build.py [--preview N]  (N = hanya render shot ke-N untuk cek)"""
import json, subprocess, sys, os, re, math
W, H, FPS = 1080, 1920, 30
B = "/home/user/aiedit_dl/ex/Ai Editor/Raw Footage/"
CLIPS = {
 'c1': "AhaTik_bambulab_official_9f2404e4-f9e4-46b4-969a-ac98c223fde2_.mp4",
 'c2': "AhaTik_caseyhurbis_7c4386dd-0626-4eae-ac94-01cbe3799f7d_.mp4",
 'c3': "AhaTik_davidlikestoprint_3a4b5d59-5c7d-4b50-be33-078c2680a154_.mp4",
 'c4': "AhaTik_dfriga98_b54f2e32-40d3-4ad2-83ad-3ad583266baa_.mp4",
 'c5': "AhaTik_engineering_addiction_6e606512-e541-4e83-96e4-96a994066a04_.mp4",
 'c9': "AhaTik_itisdexton_ece704d8-3591-480d-ad8d-27adfb4e58ad_.mp4",
 'c10': "AhaTik_unclejessy4real_b5b2d7f3-105b-416c-ba23-8fe9a3925e31_.mp4",
}
TOTAL = json.load(open('segs.json'))['total']

# (t0, t1, clip, src, zoom, [punch_t_abs], [fx], (fx_focus, fy_focus))
# fx = (png, cx, cy, lebar_px, t0_abs, t1_abs)
SHOTS = [
 (0.00, 1.14, 'c9', 0.2, 'in', [], [], (.5,.5)),
 (1.14, 2.68, 'c10', 0.4, 'out', [], [], (.5,.5)),
 (2.68, 3.88, 'c4', 9.3, 'in', [], [], (.5,.5)),
 (3.88, 4.80, 'c2', 6.0, 'in', [], [], (.5,.5)),
 (4.80, 6.32, 'c9', 1.2, 'out', [], [], (.5,.5)),
 (6.32, 7.22, 'c4', 0.6, 'in', [6.62], [], (.5,.5)),
 (7.22, 8.60, 'c2', 17.6, 'out', [], [], (.5,.5)),
 (8.60, 9.22, 'c3', 12.8, 'in', [], [], (.5,.5)),
 (9.22, 10.96, 'c10', 50.5, 'in', [], [], (.5,.5)),
 (10.96, 11.90, 'c10', 62.5, 'in', [10.96], [], (.5,.5)),
 (11.90, 13.22, 'c10', 35.5, 'in', [], [], (.5,.5)),
 (13.22, 14.96, 'c10', 56.9, 'out', [], [('circle', [(13.46,540,850,700),(13.80,478,690,380),(14.20,478,700,380),(14.62,610,880,390),(14.90,615,900,390)], 13.46, 14.92, (0,0), 0.05)], (.5,.5)),
 (14.96, 17.16, 'c10', 75.0, 'in', [], [], (.5,.5)),
 (17.16, 18.74, 'c9', 12.6, 'in', [], [], (.5,.5)),
 (18.74, 19.76, 'c5', 8.0, 'in', [], [], (.5,.5)),
 (19.76, 21.32, 'c3', 19.6, 'in', [20.30], [], (.5,.5)),
 (21.32, 23.40, 'c9', 3.8, 'in', [22.32], [('arrow_dr', [(22.32,-120,520,300),(22.66,125,735,300),(23.38,150,755,300)], 22.32, 23.38, (9,5), 0)], (.5,.5)),
 (23.40, TOTAL, 'c1', 10.5, 'out', [24.82], [('circle', [(24.82,900,980,560),(25.10,900,980,195),(TOTAL,900,980,200)], 24.82, TOTAL, (0,0), 0.05), ('ball_icon', [(24.82,900,980,150),(TOTAL,900,980,150)], 24.82, TOTAL, (0,0), 0)], (.5,.5)),
]
PNG = {'arrow': 'assets/arrow.png', 'arrow_dr': 'assets/arrow_dr.png', 'circle': 'assets/circle.png', 'ball_icon': 'assets/ball_icon.png'}

def pop(t0):  # skala overlay 0 -> 1.15 -> 1 (pop)
    x = f"(t-{t0:.3f})"
    return f"if(lt({x},0),0.001,if(lt({x},0.16),{x}/0.16*1.15,if(lt({x},0.28),1.15-0.15*({x}-0.16)/0.12,1)))"

def kexpr(keys, idx, T0):
    # interpolasi mulus (smoothstep) antar keyframe; t lokal = t_abs - T0
    ks = [(k[0]-T0, k[idx]) for k in keys]
    e = f"{ks[-1][1]}"
    for (ta, va), (tb, vb) in reversed(list(zip(ks, ks[1:]))):
        u = f"clip((t-{ta:.3f})/{tb-ta:.3f},0,1)"
        e = f"if(lt(t,{tb:.3f}),{va}+({vb}-{va})*({u}*{u}*(3-2*{u})),{e})"
    return e

def render_shot(i, sh, out):
    t0, t1, key, src, zm, punches, fx, (fxx, fyy) = sh
    D = t1 - t0
    base = f"(1+0.14*t/{D:.3f})" if zm == 'in' else f"(1.14-0.14*t/{D:.3f})"
    pun = "".join(f"+if(gte(t,{p-t0:.3f}),0.10*exp(-9*(t-{p-t0:.3f})),0)" for p in punches)
    Z = f"({base}{pun})"
    ins = ["-ss", f"{src:.3f}", "-t", f"{D+0.05:.3f}", "-i", B + CLIPS[key]]
    fc = (f"[0:v]fps={FPS},scale={W}:{H}:flags=bicubic,"
          f"scale=w='trunc({W}*{Z}/2)*2':h='trunc({H}*{Z}/2)*2':eval=frame:flags=bicubic,"
          f"crop={W}:{H}:x='(iw-{W})*{fxx}':y='(ih-{H})*{fyy}',eq=contrast=1.06:saturation=1.12,setsar=1[v0];")
    last = "v0"
    for k, (name, keys, a, b, bob, pulse) in enumerate(fx):
        ins += ["-loop", "1", "-framerate", str(FPS), "-i", PNG[name]]
        lt0, lt1 = a - t0, b - t0
        wk, xk, yk = kexpr(keys, 3, t0), kexpr(keys, 1, t0), kexpr(keys, 2, t0)
        pl = f"(1+{pulse}*sin(6.2832*2.4*(t-{lt0:.3f})))" if pulse else "1"
        bx = f"+{bob[0]}*sin(6.2832*2.6*(t-{lt0:.3f}))" if bob[0] else ""
        by = f"+{bob[1]}*sin(6.2832*2.6*(t-{lt0:.3f}))" if bob[1] else ""
        fc += (f"[{k+1}:v]format=rgba,scale=w='max(2,({wk})*{pop(lt0)}*{pl})':h=-2:eval=frame[o{k}];"
               f"[{last}][o{k}]overlay=x='({xk}){bx}-w/2':y='({yk}){by}-h/2':enable='between(t,{lt0:.3f},{lt1:.3f})':eval=frame:shortest=1[v{k+1}];")
        last = f"v{k+1}"
    fc = fc.rstrip(';')
    cmd = ["ffmpeg", "-y", "-v", "error", *ins, "-filter_complex", fc, "-map", f"[{last}]", "-an",
           "-t", f"{D:.3f}", "-r", str(FPS), "-c:v", "libx264", "-crf", "15", "-preset", "veryfast", "-pix_fmt", "yuv420p", out]
    subprocess.run(cmd, check=True)

# ---------- caption ASS ----------
EMPH = {'never','airless','fatal','flaws','dirt','unpredictable','stings','double','tap','hollow','viral'}
def ass_time(t):
    h = int(t//3600); m = int(t%3600//60); s = t%60
    return f"{h}:{m:02d}:{s:05.2f}"
def make_ass(path):
    words = json.load(open('words_new.json'))
    hdr = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 2

[V4+ Styles]
Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding
Style: W,Anton,150,&H00FFFFFF,&H00FFFFFF,&H00000000,&H90000000,0,0,0,0,100,100,2,0,1,10,4,5,40,40,0,1

[Events]
Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text
"""
    ev = []
    for n, w in enumerate(words):
        txt = re.sub(r"[^\w\-'?]", "", w['w']).lstrip('-').upper()
        if not txt: continue
        txt = txt.rstrip('?')
        nxt = words[n+1]['s'] if n+1 < len(words) else TOTAL
        st = w['s']; en = nxt if nxt - w['e'] < 0.5 else w['e'] + 0.12
        en = min(max(en, st + 0.12), TOTAL)
        color = "&H0000E6FF&" if re.sub(r"\W", "", w['w']).lower() in EMPH else "&H00FFFFFF&"
        ev.append(f"Dialogue: 0,{ass_time(st)},{ass_time(en)},W,,0,0,0,,{{\\pos({W//2},1190)\\1c{color}\\fscx82\\fscy82\\t(0,90,\\fscx104\\fscy104)\\t(90,160,\\fscx100\\fscy100)}}{txt}")
    open(path, 'w').write(hdr + "\n".join(ev) + "\n")

# ---------- audio ----------
def mix_audio(out):
    sfx = "sfx/"
    ev = []  # (file, t, gain)
    for t in (3.88, 9.22, 11.90, 17.16, 21.32, 23.40): ev.append(("whoosh.wav", t-0.10, 0.30))
    ev += [("hit.wav", 10.96, 0.55), ("pop.wav", 13.46, 0.50), ("pop.wav", 22.32, 0.50),
           ("click.wav", 24.82, 0.50), ("ping.wav", 24.95, 0.45)]
    ins = ["-i", "vo_cut.wav"]; fc = "[0:a]highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-14:TP=-1.5:LRA=7,aresample=48000,aformat=sample_rates=48000:channel_layouts=mono[vo];"
    labs = "[vo]"
    for k, (f, t, g) in enumerate(ev):
        ins += ["-i", sfx + f]
        ms = int(t*1000)
        fc += f"[{k+1}:a]aformat=sample_rates=48000:channel_layouts=mono,volume={g},adelay={ms}:all=1,apad[s{k}];"
        labs += f"[s{k}]"
    fc += f"{labs}amix=inputs={len(ev)+1}:normalize=0:duration=first,alimiter=limit=0.89[m]"
    subprocess.run(["ffmpeg", "-y", "-v", "error", *ins, "-filter_complex", fc, "-map", "[m]", "-ar", "48000", "-ac", "2", out], check=True)

if __name__ == "__main__":
    os.makedirs("shots", exist_ok=True)
    only = None
    if "--preview" in sys.argv: only = int(sys.argv[sys.argv.index("--preview")+1])
    for i, sh in enumerate(SHOTS):
        if only is not None and i != only: continue
        render_shot(i, sh, f"shots/s{i:02d}.mp4"); print("shot", i, "ok", flush=True)
    if only is not None: sys.exit()
    open("shots/list.txt", "w").write("".join(f"file 's{i:02d}.mp4'\n" for i in range(len(SHOTS))))
    subprocess.run(["ffmpeg","-y","-v","error","-f","concat","-safe","0","-i","shots/list.txt","-c","copy","video_nocap.mp4"], check=True)
    make_ass("captions.ass"); mix_audio("mix.wav")
    subprocess.run(["ffmpeg","-y","-v","error","-i","video_nocap.mp4","-i","mix.wav",
        "-vf","ass=captions.ass:fontsdir=assets","-c:v","libx264","-crf","18","-preset","medium","-pix_fmt","yuv420p",
        "-c:a","aac","-b:a","192k","-shortest","-movflags","+faststart","airless_v1.mp4"], check=True)
    print("DONE airless_v1.mp4")
