import { readFile, readdir, mkdir } from "node:fs/promises";
import { resolve, join } from "node:path";
import { spawn } from "node:child_process";

const storyboardDir=resolve(process.argv[2]||"dist/reel-frames");
const manifest=JSON.parse(await readFile(join(storyboardDir,"manifest.json"),"utf8"));
const framesDir=resolve(process.argv[3]||"dist/reel-png");
const output=resolve(process.argv[4]||"dist/fardachi-prompting-reel.mp4");
const narration=process.argv[5]?resolve(process.argv[5]):null;
const files=(await readdir(framesDir)).filter(x=>/^scene-\\d+\\.png$/.test(x)).sort();
if(files.length!==manifest.scenes.length) throw new Error("Rendered frame count does not match storyboard.");

async function mediaDuration(file){
 return await new Promise((ok,fail)=>{
  const p=spawn("ffprobe",["-v","error","-show_entries","format=duration","-of","default=noprint_wrappers=1:nokey=1",file]);
  let out="",err="";
  p.stdout.on("data",d=>out+=d); p.stderr.on("data",d=>err+=d);
  p.on("error",fail); p.on("close",c=>c===0&&Number.isFinite(Number(out.trim()))?ok(Number(out.trim())):fail(new Error("ffprobe duration failed: "+err)));
 });
}

const baseDurations=manifest.scenes.map(s=>Number(s.duration));
if(baseDurations.some(d=>!Number.isFinite(d)||d<=0)) throw new Error("Invalid scene duration in storyboard.");
const baseTotal=baseDurations.reduce((a,b)=>a+b,0);
const audioDuration=narration?await mediaDuration(narration):0;
// Keep every scene in proportion, with a small visual tail after the spoken narration.
const scale=narration?Math.max(1,(audioDuration+0.65)/baseTotal):1;
const durations=baseDurations.map(d=>d*scale);
const totalDuration=durations.reduce((a,b)=>a+b,0);
console.log("Scene timeline: "+totalDuration.toFixed(2)+"s; narration: "+(narration?audioDuration.toFixed(2)+"s":"none")+"; scale: "+scale.toFixed(3));

await mkdir(resolve(output,".."),{recursive:true});
const inputs=[],filters=[];
for(let i=0;i<files.length;i++){
 const duration=durations[i];
 inputs.push("-loop","1","-framerate","30","-t",String(duration),"-i",join(framesDir,files[i]));
 const z=i%2?"min(zoom+0.00055,1.075)":"min(zoom+0.0007,1.09)";
 const x=i%2?"iw/2-(iw/zoom/2)+12*sin(on/35)":"iw/2-(iw/zoom/2)-10*sin(on/38)";
 filters.push(`[${i}:v]scale=1200:2134,zoompan=z='${z}':x='${x}':y='ih/2-(ih/zoom/2)+8*cos(on/42)':d=1:s=1080x1920:fps=30,fps=30,trim=duration=${duration},setpts=PTS-STARTPTS,fade=t=in:st=0:d=0.22,fade=t=out:st=${Math.max(0,duration-.22)}:d=0.22,setsar=1[v${i}]`);
}
filters.push(files.map((_,i)=>`[v${i}]`).join("")+`concat=n=${files.length}:v=1:a=0[vout]`);
const args=["-y",...inputs,...(narration?["-i",narration]:[]),"-filter_complex",filters.join(";"),"-map","[vout]"];
if(narration) args.push("-map",`${files.length}:a:0`,"-af","loudnorm=I=-16:TP=-1.5:LRA=11","-c:a","aac","-b:a","160k");
else args.push("-an");
args.push("-c:v","libx264","-preset","medium","-crf","19","-pix_fmt","yuv420p","-r","30","-movflags","+faststart",output);
await new Promise((ok,fail)=>{const p=spawn("ffmpeg",args,{stdio:"inherit"});p.on("error",fail);p.on("close",c=>c===0?ok():fail(new Error("ffmpeg exited "+c)));});
const videoDuration=await mediaDuration(output);
if(narration&&videoDuration+0.15<audioDuration) throw new Error(`Video is shorter than narration: video=${videoDuration.toFixed(2)}s audio=${audioDuration.toFixed(2)}s`);
console.log("Created motion-designed reel "+output+"; verified video duration "+videoDuration.toFixed(2)+"s"+(narration+" with normalized Persian narration." :" without audio."));
