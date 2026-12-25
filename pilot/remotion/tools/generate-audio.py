#!/usr/bin/env python3
"""Generate original instrumental music and manually timed Persian subtitle cues. No voice/TTS."""
from pathlib import Path
import json
import numpy as np
import soundfile as sf

ROOT=Path(__file__).resolve().parents[1]
PUBLIC=ROOT/"public"
SRC=ROOT/"src"
PUBLIC.mkdir(parents=True,exist_ok=True)
SRC.mkdir(parents=True,exist_ok=True)

# Manually authored Persian subtitle cues; all times are seconds from video start.
CUES=[
 (0.25,2.85,"درخواست مبهم؟\nپاسخ معمولی."),
 (3.15,7.75,"فقط می‌پرسی:\n«برام یک برنامه محتوا بساز.»"),
 (8.15,11.75,"نتیجه؟ چند توصیه کلی\nکه به‌سختی می‌شود اجرا کرد."),
 (12.15,18.25,"برای نتیجه بهتر، چهار چیز را روشن کن:\nمخاطب، هدف، محدودیت و قالب خروجی."),
 (18.75,28.75,"برای یک صفحه فارسی آموزش هوش مصنوعی،\nبرنامه محتوای ۷ روزه بساز؛\nمخاطب مبتدی، زبان ساده،\nقلاب شروع، سناریو و دعوت به اقدام."),
 (29.15,33.75,"همان ابزار؛\nاما درخواست دقیق‌تر و نتیجه کاربردی‌تر."),
 (34.15,38.65,"این نکته را ذخیره کن.\nآینده همین الان شروع شده!")
]
fps=30
cues=[{"startFrame":round(a*fps),"endFrame":round(b*fps),"text":txt} for a,b,txt in CUES]
(SRC/"captions.generated.ts").write_text(
 "// Manually authored Persian-only subtitle cues; no narration or TTS.\n"
 "export type CaptionCue={startFrame:number;endFrame:number;text:string};\n"
 "export const CAPTIONS:CaptionCue[]="+json.dumps(cues,ensure_ascii=False,indent=2)+";\n",
 encoding="utf-8")
(SRC/"duration.generated.ts").write_text(
 "// Fixed pilot duration: 39 seconds at 30 fps.\nexport const DURATION_IN_FRAMES = 1170;\n",
 encoding="utf-8")

# Original, speech-free instrumental bed. No sampled or copyrighted recording.
duration=39.0
sr=44100
t=np.arange(int(duration*sr),dtype=np.float64)/sr
music=np.zeros_like(t)
bpm=108
beat=60/bpm
roots=[110.0,87.31,130.81,98.0]
for bar in range(int(duration/(beat*4))+1):
 start=bar*beat*4
 mask=(t>=start)&(t<start+beat*4)
 local=t[mask]-start
 env=np.minimum(local/.65,1.0)*np.minimum((beat*4-local)/.8,1.0)
 root=roots[bar%len(roots)]
 chord=np.sin(2*np.pi*root*local)+.42*np.sin(2*np.pi*root*1.5*local)+.24*np.sin(2*np.pi*root*2*local)
 music[mask]+=.052*env*chord
# Soft plucks on offbeats add movement without competing with captions.
for k in range(int(duration/(beat/2))):
 start=k*beat/2
 i=int(start*sr)
 n=min(int(.19*sr),len(t)-i)
 if n<=0: continue
 local=np.arange(n)/sr
 note=[440.0,523.25,659.25,587.33][k%4]
 music[i:i+n]+=.014*np.exp(-local*18)*np.sin(2*np.pi*note*local)
fade_n=int(sr*1.0)
music[:fade_n]*=np.linspace(0,1,fade_n)
music[-fade_n:]*=np.linspace(1,0,fade_n)
peak=max(1e-8,float(np.max(np.abs(music))))
music=(music/max(1.0,peak*1.7)).astype(np.float32)
sf.write(PUBLIC/"music-bed.wav",np.column_stack([music,music]),sr,subtype="PCM_16")
print("Generated 39s instrumental bed and %d Persian subtitle cues; no voice track."%len(cues))
