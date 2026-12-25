import { chromium } from "playwright";
import { readdir, mkdir } from "node:fs/promises";
import { resolve, basename, extname } from "node:path";
import { pathToFileURL } from "node:url";
const input=resolve(process.argv[2]||"dist/carousel");
const output=resolve(process.argv[3]||"dist/carousel-png");
const width=Number(process.argv[4]||1080), height=Number(process.argv[5]||1350);
await mkdir(output,{recursive:true});
const files=(await readdir(input)).filter(f=>extname(f)===".svg").sort();
if(!files.length) throw new Error("No SVG files found in "+input);
const browser=await chromium.launch({headless:true});
try {
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
 for(const f of files){
  await page.goto(pathToFileURL(resolve(input,f)).href,{waitUntil:"load"});
  await page.screenshot({path:resolve(output,basename(f,".svg")+".png"),type:"png"});
 }
 console.log("Rendered "+files.length+" PNG files at "+width+"x"+height+" in "+output);
} finally { await browser.close(); }
