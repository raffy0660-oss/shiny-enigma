"""Contact sheet of a raw clip. Usage: sheet.py <clip.mp4> <step_seconds> <columns> <out.png> [from] [to]
Labels are TENTHS of a second (25 = 2.5s). Keep sheets few: every image costs tokens."""
import subprocess, sys
f,step,w,out=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
a=float(sys.argv[5]) if len(sys.argv)>5 else 0; b=float(sys.argv[6]) if len(sys.argv)>6 else 0
dur=float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f],capture_output=True,text=True).stdout)
b=b or dur; n=int((b-a)/step)+1; rows=(n+w-1)//w
F="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
vf=f"fps=1/{step},scale=180:320,drawtext=text='%{{eif\\:n*{step}*10+{a}*10\\:d}}':fontfile={F}:x=4:y=4:fontsize=22:fontcolor=yellow:box=1:boxcolor=black@0.6,tile={w}x{rows}"
subprocess.run(["ffmpeg","-v","error","-y","-ss",str(a),"-t",str(b-a),"-i",f,"-vf",vf,"-frames:v","1",out],check=True)
