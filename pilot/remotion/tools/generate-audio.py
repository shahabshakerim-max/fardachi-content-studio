#!/usr/bin/env python3
"""Create English narration, original electronic music, and measured Persian cue timings."""
from pathlib import Path
import json
import numpy as np
import soundfile as sf
from kokoro import KPipeline

ROOT=Path(__file__).resolve().parents[1]
PUBLIC=ROOT/"public"
SRC=ROOT/"src"
PUBLIC.mkdir(parents=True,exist_ok=True)

# Each English sentence maps to one Persian subtitle cue.
LINES=[
("Ask AI to make you a content plan.","از هوش مصنوعی می‌خوای برات برنامه محتوا بسازه؟"),
("You will get generic ideas.","معمولاً چند پیشنهاد کلی تحویلت می‌ده."),
("Here is the upgrade. Tell it the audience, the goal, the constraints, and the format.","راه بهتر؟ مخاطب، هدف، محدودیت و قالب خروجی رو مشخص کن."),
("Create a seven-day plan for a Persian AI education page. The audience is beginners. Use simple language.","برای یک پیج فارسی آموزش هوش مصنوعی، برنامه هفت‌روزه بساز؛ مخاطب مبتدی و زبان ساده."),
("For every day, give me a hook, a short script, and one call to action.","برای هر روز، قلاب شروع، سناریوی کوتاه و یک دعوت به اقدام بنویس."),
("Same AI. Better instructions. More useful results.","همان هوش مصنوعی؛ دستور دقیق‌تر و نتیجه کاربردی‌تر."),
("Save this experiment. Follow Fardachi for the next one.","این آزمایش رو ذخیره کن؛ آزمایش بعدی در فرداچی.")
]

pipeline=KPipeline(lang_code="a")
parts=[]
cues=[]
cursor=0.0
sr_voice=24000
for english,persian in LINES:
    chunks=[]
    for _,_,audio in pipeline(english,voice="af_heart",speed=1.02):
        chunks.append(np.asarray(audio,dtype=np.float32))
    if not chunks:
        raise RuntimeError("TTS returned no audio for: "+english)
    phrase=np.concatenate(chunks)
    start=cursor
    parts.append(phrase)
    cursor+=len(phrase)/sr_voice
    cues.append({"startFrame":round(start*30),"endFrame":round(cursor*30),"text":persian})
    pause=np.zeros(int(sr_voice*.22),dtype=np.float32)
    parts.append(pause)
    cursor+=len(pause)/sr_voice

voice=np.concatenate(parts)
sf.write(PUBLIC/"voiceover-en.wav",voice,sr_voice,subtype="PCM_16")

# Original synthesized instrumental: soft pads and a restrained electronic pulse.
duration=max(42.0,len(voice)/sr_voice+1.0)
sr=44100
t=np.arange(int(duration*sr),dtype=np.float64)/sr
music=np.zeros_like(t)
bpm=104
beat=60/bpm
roots=[110.0,87.31,130.81,98.0]
bars=int(duration/(beat*4))+1
for bar in range(bars):
    start=bar*beat*4
    mask=(t>=start)&(t<start+beat*4)
    local=t[mask]-start
    env=np.minimum(local/.8,1.0)*np.minimum((beat*4-local)/.9,1.0)
    root=roots[bar%len(roots)]
    chord=np.sin(2*np.pi*root*local)+.48*np.sin(2*np.pi*root*1.5*local)+.28*np.sin(2*np.pi*root*2*local)
    music[mask]+=.055*env*chord
for k in range(int(duration/(beat/2))):
    start=k*beat/2
    i=int(start*sr)
    n=min(int(.22*sr),len(t)-i)
    if n<=0: continue
    local=np.arange(n)/sr
    note=[440.0,523.25,659.25,587.33][k%4]
    music[i:i+n]+=.018*np.exp(-local*15)*np.sin(2*np.pi*note*local)
fade_n=int(sr*1.2)
music[:fade_n]*=np.linspace(0,1,fade_n)
music[-fade_n:]*=np.linspace(1,0,fade_n)
peak=max(1e-8,float(np.max(np.abs(music))))
music=(music/max(1.0,peak*1.6)).astype(np.float32)
sf.write(PUBLIC/"music-bed.wav",np.column_stack([music,music]),sr,subtype="PCM_16")

(SRC/"captions.generated.ts").write_text(
"// Generated from measured TTS segment durations.\n"
"export type CaptionCue={startFrame:number;endFrame:number;text:string};\n"
"export const CAPTIONS:CaptionCue[]="+json.dumps(cues,ensure_ascii=False,indent=2)+";\n",
encoding="utf-8")
duration_frames=max(1170,int(np.ceil((cursor+1.5)*30)))
(SRC/"duration.generated.ts").write_text(
"// Generated from the measured narration length.\nexport const DURATION_IN_FRAMES = "+str(duration_frames)+";\n",
encoding="utf-8")
print("Narration: %.2fs | composition: %.2fs | subtitle cues: %d"%(len(voice)/sr_voice,duration_frames/30,len(cues)))
