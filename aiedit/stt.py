import json,sys
from faster_whisper import WhisperModel
import numpy as np,subprocess
audio=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i","vo.mp3","-f","f32le","-ac","1","-ar","16000","-"],capture_output=True).stdout,dtype=np.float32)
m=WhisperModel("small.en",device="cpu",compute_type="int8")
seg,info=m.transcribe(audio,word_timestamps=True,vad_filter=False,language="en")
words=[];lines=[]
for s in seg:
    lines.append({"start":round(s.start,2),"end":round(s.end,2),"text":s.text.strip()})
    for w in s.words: words.append({"w":w.word.strip(),"s":round(w.start,2),"e":round(w.end,2)})
json.dump({"words":words,"lines":lines,"dur":info.duration},open("vo_words.json","w"),indent=1)
for l in lines: print(l["start"],l["end"],l["text"])
