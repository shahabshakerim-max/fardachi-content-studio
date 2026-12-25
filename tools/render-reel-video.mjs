import { readFile, readdir, writeFile } from "node:fs/promises";
import { resolve, join } from "node:path";
import { spawn } from "node:child_process";

const storyboardDir = resolve(process.argv[2] || "dist/reel-frames");
const manifest = JSON.parse(await readFile(join(storyboardDir, "manifest.json"), "utf8"));
const framesDir = resolve(process.argv[3] || "dist/reel-png");
const output = resolve(process.argv[4] || "dist/fardachi-prompting-reel.mp4");
const narration = process.argv[5] ? resolve(process.argv[5]) : null;

const files = (await readdir(framesDir)).filter(x => /^scene-\d+\.png$/.test(x)).sort();
if (files.length !== manifest.scenes.length) throw new Error("Rendered frame count does not match storyboard.");

const listPath = resolve("dist/reel-concat.txt");
const lines = [];
for (let i = 0; i < files.length; i++) {
  lines.push("file '" + join(framesDir, files[i]) + "'");
  lines.push("duration " + Number(manifest.scenes[i].duration));
}
lines.push("file '" + join(framesDir, files[files.length - 1]) + "'");
await writeFile(listPath, lines.join("\n") + "\n", "utf8");

const totalDuration = manifest.scenes.reduce((sum, scene) => sum + Number(scene.duration), 0);
const args = [
  "-y", "-f", "concat", "-safe", "0", "-i", listPath,
  ...(narration ? ["-i", narration] : []),
  "-t", String(totalDuration),
  "-vf", "fps=30,format=yuv420p",
  "-c:v", "libx264", "-preset", "medium", "-crf", "20",
  "-movflags", "+faststart",
  ...(narration ? ["-af", "apad,atrim=0:" + String(totalDuration), "-c:a", "aac", "-b:a", "160k", "-shortest"] : ["-an"]),
  output
];

await new Promise((ok, fail) => {
  const p = spawn("ffmpeg", args, { stdio: "inherit" });
  p.on("error", fail);
  p.on("close", code => code === 0 ? ok() : fail(new Error("ffmpeg exited " + code)));
});
console.log("Created reel " + output + (narration ? " with Persian narration." : " without audio."));
