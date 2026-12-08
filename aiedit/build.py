#!/usr/bin/env python3
"""Video airless ball v2: shot panjang (8), jeda VO dipertahankan, zoom in/out, panah+lingkaran berkeyframe, caption per kata, SFX.
python3 build.py            -> render semua
python3 build.py --preview N -> render shot N saja"""
import json, subprocess, sys, os, re
W, H, FPS = 1080, 1920, 30
B = os.environ.get("RAW_DIR", "/home/user/aiedit_dl/ex/Ai Editor/Raw Footage/")   # folder footage mentah (dari Ai Editor.zip)
if not B.endswith("/"): B += "/"
CLIPS = {
 'c2': "AhaTik_caseyhurbis_7c4386dd-0626-4eae-ac94-01cbe3799f7d_.mp4",
 'c1': "AhaTik_bambulab_official_9f2404e4-f9e4-46b4-969a-ac98c223fde2_.mp4",
 'c3': "AhaTik_davidlikestoprint_3a4b5d59-5c7d-4b50-be33-078c2680a154_.mp4",
 'c4': "AhaTik_dfriga98_b54f2e32-40d3-4ad2-83ad-3ad583266baa_.mp4",
 'c5': "AhaTik_engineering_addiction_6e606512-e541-4e83-96e4-96a994066a04_.mp4",
 'c9': "AhaTik_itisdexton_ece704d8-3591-480d-ad8d-27adfb4e58ad_.mp4",
 'c10': "AhaTik_unclejessy4real_b5b2d7f3-105b-416c-ba23-8fe9a3925e31_.mp4",
}
WORDS = json.load(open('words_new.json'))
TOTAL = json.load(open('segs.json'))['total']
ws = lambda i: WORDS[i]['s']

# Shot: (kata_awal, klip, src_detik, zoom, [kata_punch], [overlay])
# overlay: (png, kata_mulai, kata_selesai|None, [(dt,cx,cy,lebar)...], bob(x,y), pulse)
SHOTS = [
 (0,  'c9', 0.0,  'inout', [],  [('arrow_dr', 0, 8, [(-.05,-200,300,540),(.35,175,670,540),(1.0,190,690,540)], (9,5), 0)]),   # hook
 (9,  'c4', 6.9,  'in',    [],   []),                                  # used in real sports?
 (13, 'c2', 6.0,  'in',    [], []),                                  # From basketball (bola basket)
 (16, 'c1', 2.6,  'out',   [], []),                                  # to football, these hollow prototypes (football)
 (22, 'c3', 12.7, 'out',   [], []),                                  # promising balls that never deflate (ditekan)
 (28, 'c10', 53.4, 'in',   [33], []),                                  # But every airless design shares fatal flaws
 (35, 'c10', 36.0, 'in',   [], []),                                  # The open honeycomb lattice traps
 (40, 'c10', 57.0, 'inout',[], [('arrow_ur', 40, 46, [(0,-400,1700,1050),(.35,60,1430,1050),(1.6,90,1410,1050)], (11,-8), 0)]),  # dirt that can never be cleaned out
 (47, 'c10', 75.0, 'in',   [], []),                                  # permanently ruining the ball's balance
 (52, 'c5', 7.0,  'in',    [],   [('arrow_dr', 58, 61, [(0,-150,420,540),(.3,70,610,540),(1.4,90,630,540)], (9,5), 0)]),   # wind cuts through the holes
 (60, 'c9', 14.25,'in',    [], []),                                  # making throws completely unpredictable
 (64, 'c9', 4.4,  'in',    [], [('arrow_dr', 68, None, [(0,-200,500,480),(.34,110,700,480),(1.1,140,725,480)], (9,5), 0)]),  # stiff plastic stings your hands
 (71, 'c1', 10.5, 'out',   [79], [('circle', 79, None, [(0,900,980,560),(.28,900,980,195),(2.0,900,980,200)], (0,0), .05),
                                  ('ball_icon', 79, None, [(0,900,980,150),(2.0,900,980,150)], (0,0), 0)]),  # double-tap
]
PNG = {'arrow_ur':'assets/arrow_ur.png','arrow_dr':'assets/arrow_dr.png','arrow':'assets/arrow.png','circle':'assets/circle.png','ball_icon':'assets/ball_icon.png'}

def bounds():
    b = []
    for n, sh in enumerate(SHOTS):
        i = sh[0]
        b.append(0.0 if n == 0 else max(WORDS[i-1]['e'], ws(i) - 0.12))
    b.append(TOTAL)
    return b

def pop(t0):
    x = f"(t-{t0:.3f})"
    return f"if(lt({x},0),0.001,if(lt({x},0.16),{x}/0.16*1.15,if(lt({x},0.28),1.15-0.15*({x}-0.16)/0.12,1)))"

def kexpr(keys, idx):
    ks = [(k[0], k[idx]) for k in keys]
    e = f"{ks[-1][1]}"
    for (ta, va), (tb, vb) in reversed(list(zip(ks, ks[1:]))):
        u = f"clip((t-({ta:.3f}))/{tb-ta:.3f},0,1)"
        e = f"if(lt(t,{tb:.3f}),{va}+({vb}-{va})*({u}*{u}*(3-2*{u})),{e})"
    return e

def overlay_times(t0, t1, ov):
    png, wa, wb, keys, bob, pulse = ov
    a = ws(wa) - 0.05
    b = (ws(wb) - 0.05) if wb is not None else t1
    return a, b

def render_shot(n, bnd, out):
    i, key, src, zm, punch, fx = SHOTS[n]
    t0, t1 = bnd[n], bnd[n+1]; D = t1 - t0
    base = {'in': f"(1+0.20*t/{D:.3f})", 'out': f"(1.20-0.20*t/{D:.3f})", 'inout': f"(1+0.20*sin(3.1416*t/{D:.3f}))"}[zm]
    pun = "".join(f"+if(gte(t,{ws(p)-t0:.3f}),0.08*exp(-9*(t-{ws(p)-t0:.3f})),0)" for p in punch)
    Z = f"({base}{pun})"
    ins = ["-ss", f"{src:.3f}", "-t", f"{D+0.05:.3f}", "-i", B + CLIPS[key]]
    fc = (f"[0:v]fps={FPS},scale={W}:{H}:flags=bicubic,"
          f"scale=w='trunc({W}*{Z}/2)*2':h='trunc({H}*{Z}/2)*2':eval=frame:flags=bicubic,"
          f"crop={W}:{H}:x='(iw-{W})*0.5':y='(ih-{H})*0.5',"
          f"eq=contrast=1.08:saturation=1.18:gamma=0.97,unsharp=5:5:0.7,vignette=PI/5,setsar=1[v0];")
    last = "v0"
    for k, ov in enumerate(fx):
        png, wa, wb, keys, bob, pulse = ov
        a, b = overlay_times(t0, t1, ov); la, lb = a - t0, b - t0
        ins += ["-loop", "1", "-framerate", str(FPS), "-i", PNG[png]]
        kk = [(la + dt, cx, cy, w) for dt, cx, cy, w in keys]
        wk, xk, yk = kexpr(kk, 3), kexpr(kk, 1), kexpr(kk, 2)
        pl = f"(1+{pulse}*sin(6.2832*2.4*(t-{la:.3f})))" if pulse else "1"
        bx = f"+{bob[0]}*sin(6.2832*2.6*(t-{la:.3f}))" if bob[0] else ""
        by = f"+{bob[1]}*sin(6.2832*2.6*(t-{la:.3f}))" if bob[1] else ""
        fc += (f"[{k+1}:v]format=rgba,scale=w='max(2,({wk})*{pop(la)}*{pl})':h=-2:eval=frame[o{k}];"
               f"[{last}][o{k}]overlay=x='({xk}){bx}-w/2':y='({yk}){by}-h/2':enable='between(t,{max(la,0):.3f},{lb:.3f})':eval=frame:shortest=1[v{k+1}];")
        last = f"v{k+1}"
    fc = fc.rstrip(';')
    subprocess.run(["ffmpeg","-y","-v","error",*ins,"-filter_complex",fc,"-map",f"[{last}]","-an","-t",f"{D:.3f}","-r",str(FPS),
        "-c:v","libx264","-crf","15","-preset","veryfast","-pix_fmt","yuv420p",out], check=True)

EMPH = {'never','airless','fatal','flaws','dirt','unpredictable','stings','double','tap','hollow','viral'}
def ass_time(t):
    return f"{int(t//3600)}:{int(t%3600//60):02d}:{t%60:05.2f}"
def make_ass(path):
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
    for n, w in enumerate(WORDS):
        txt = re.sub(r"[^\w\-'?]", "", w['w']).lstrip('-').upper().rstrip('?')
        if not txt: continue
        nxt = WORDS[n+1]['s'] if n+1 < len(WORDS) else TOTAL
        st = w['s']; en = nxt if nxt - w['e'] < 0.5 else w['e'] + 0.12
        en = min(max(en, st + 0.12), TOTAL)
        color = "&H0000E6FF&" if re.sub(r"\W", "", w['w']).lower() in EMPH else "&H00FFFFFF&"
        ev.append(f"Dialogue: 0,{ass_time(st)},{ass_time(en)},W,,0,0,0,,{{\\pos({W//2},1190)\\1c{color}\\fscx82\\fscy82\\t(0,90,\\fscx104\\fscy104)\\t(90,160,\\fscx100\\fscy100)}}{txt}")
    open(path, 'w').write(hdr + "\n".join(ev) + "\n")

# SFX per aksi di footage: {nomor_shot: [(file, detik_sejak_awal_shot, gain)]}  (waktu dibaca dari sheet frame tiap 0,25 s)
SFX_EV = {
 1:  [("toss.wav",.75,.30)],
 2:  [("grab.wav",.05,.45)],
 3:  [("squeeze1.wav",.15,.55),("squeeze2.wav",.60,.50),("squeeze1.wav",1.00,.55),("squeeze2.wav",1.40,.50),("squeeze1.wav",1.75,.50)],
 4:  [("squeeze1.wav",.05,.55),("squeeze2.wav",.45,.50),("squeeze1.wav",.90,.50)],
 5:  [("toss.wav",.15,.30),("impact.wav",.35,.75),("bounce_lo.wav",.75,.50),("bounce.wav",1.10,.40),("bounce.wav",1.50,.30),("grab.wav",2.85,.40)],
 6:  [("tapw.wav",.10,.45),("tapw.wav",.85,.45),("tapw.wav",1.30,.40)],
 7:  [("rustle.wav",.15,.22)],
 8:  [("toss.wav",.25,.30),("bounce_lo.wav",.70,.60),("bounce.wav",1.15,.45),("tapw.wav",1.35,.40)],
 9:  [("squeeze1.wav",.10,.55),("squeeze2.wav",.50,.50),("squeeze1.wav",.80,.50),("grab.wav",1.00,.45)],
 10: [("rustle.wav",.10,.25),("toss.wav",.75,.40)],
 11: [("grab.wav",.20,.50),("squeeze1.wav",.50,.55),("squeeze2.wav",.95,.50),("squeeze1.wav",1.45,.50),("squeeze2.wav",1.90,.50)],
 12: [("grab.wav",.15,.45),("rustle.wav",.55,.25),("bounce.wav",1.10,.50)],
}
def mix_audio(out, bnd):
    ev = [("whoosh.wav", bnd[n] - 0.10, 0.20) for n in range(1, len(SHOTS))]   # transisi (pelan)
    ev.append(("hit.wav", ws(33), 0.55))
    for n, lst in SFX_EV.items():
        for f, dt, g in lst: ev.append((f, bnd[n] + dt, g))
    for sh in SHOTS:
        for ov in sh[5]:
            if ov[0] in ('arrow_ur', 'arrow_dr'): ev.append(("pop.wav", ws(ov[1]) - 0.05, 0.50))
            if ov[0] == 'circle': ev += [("click.wav", ws(ov[1]) - 0.05, 0.50), ("ping.wav", ws(ov[1]) + 0.08, 0.45)]
    ins = ["-i", "vo_cut.wav"]
    fc = "[0:a]highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-14:TP=-1.5:LRA=7,aresample=48000,aformat=sample_rates=48000:channel_layouts=mono[vo];"
    labs = "[vo]"
    for k, (f, t, g) in enumerate(ev):
        ins += ["-i", "sfx/" + f]
        fc += f"[{k+1}:a]aformat=sample_rates=48000:channel_layouts=mono,volume={g},adelay={int(max(t,0)*1000)}:all=1,apad[s{k}];"
        labs += f"[s{k}]"
    fc += f"{labs}amix=inputs={len(ev)+1}:normalize=0:duration=first,alimiter=limit=0.89[m]"
    print("jumlah SFX:", len(ev))
    subprocess.run(["ffmpeg","-y","-v","error",*ins,"-filter_complex",fc,"-map","[m]","-ar","48000","-ac","2",out], check=True)

if __name__ == "__main__":
    os.makedirs("shots", exist_ok=True)
    bnd = bounds()
    print("batas shot:", [round(x, 2) for x in bnd])
    only = int(sys.argv[sys.argv.index("--preview")+1]) if "--preview" in sys.argv else None
    for n in range(len(SHOTS)):
        if only is not None and n != only: continue
        render_shot(n, bnd, f"shots/v3_{n:02d}.mp4"); print("shot", n, "ok", round(bnd[n+1]-bnd[n], 2), "s", flush=True)
    if only is not None: sys.exit()
    open("shots/list3.txt", "w").write("".join(f"file 'v3_{n:02d}.mp4'\n" for n in range(len(SHOTS))))
    subprocess.run(["ffmpeg","-y","-v","error","-f","concat","-safe","0","-i","shots/list3.txt","-c","copy","video_nocap.mp4"], check=True)
    make_ass("captions.ass"); mix_audio("mix.wav", bnd)
    subprocess.run(["ffmpeg","-y","-v","error","-i","video_nocap.mp4","-i","mix.wav","-vf","ass=captions.ass:fontsdir=assets",
        "-c:v","libx264","-crf","18","-preset","medium","-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-shortest","-movflags","+faststart","airless_v3.mp4"], check=True)
    print("DONE airless_v3.mp4")
