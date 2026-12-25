import { createServer } from "node:http";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { chromium } from "playwright";

const demoDir=resolve(process.argv[2]||"vendor/tiny-ava/demo");
const output=resolve(process.argv[3]||"dist/fardachi-narration.wav");
const text="تا حالا از چت‌جی‌پی‌تی سؤال پرسیدی و جواب خیلی کلی گرفتی؟ برای جواب بهتر، پنج چیز رو مشخص کن. اول نقش؛ بگو از زاویه چه متخصصی جواب بده. دوم وظیفه؛ دقیقاً چه کاری می‌خوای؟ سوم اطلاعات؛ هدف، مخاطب و شرایطت رو توضیح بده. چهارم قالب؛ جدول، فهرست یا توضیح مرحله‌به‌مرحله؟ پنجم محدودیت؛ طول، لحن و خط قرمزها رو مشخص کن. مثلاً به‌جای اینکه بگی برای من محتوا بساز، بگو برای پیج فارسی هوش مصنوعی، برنامه هفت‌روزه با قلاب، سناریو و کپشن طراحی کن. پرامپت دقیق‌تر، شروع یک نتیجه بهتره. این ویدئو رو ذخیره کن؛ قسمت بعدی با مثال‌های کاربردی برمی‌گردیم.";
const types={".html":"text/html; charset=utf-8",".js":"application/javascript; charset=utf-8",".wasm":"application/wasm",".onnx":"application/octet-stream",".tsv":"text/tab-separated-values; charset=utf-8",".json":"application/json"};
const server=createServer(async(req,res)=>{
  try{
    const requestedPath=decodeURIComponent(new URL(req.url,"http://127.0.0.1").pathname);
    const pathname=requestedPath==="/"?"/index.html":requestedPath;
    const file=resolve(demoDir,"."+pathname);
    if(file!==demoDir && !file.startsWith(demoDir+sep)){res.writeHead(403);res.end();return;}
    const data=await readFile(file);
    res.writeHead(200,{"content-type":types[extname(file)]||"application/octet-stream","cache-control":"no-store"});
    res.end(data);
  }catch{res.writeHead(404);res.end("Not found");}
});
await new Promise(ok=>server.listen(8788,"127.0.0.1",ok));
let browser;
try{
  browser=await chromium.launch({headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
  const page=await browser.newPage();
  page.on("console",msg=>{if(msg.type()==="error") console.error("browser:",msg.text());});
  page.on("pageerror",err=>console.error("pageerror:",err.message));
  await page.goto("http://127.0.0.1:8788/index.html",{waitUntil:"domcontentloaded",timeout:60000});
  await page.locator("#dlmodel").click({timeout:30000});
  await page.waitForFunction(()=>document.querySelector("#status")?.textContent?.includes("Ready."),null,{timeout:240000});
  await page.locator('.vbtn[data-voice="mana"]').click();
  await page.locator("#text").fill(text);
  await page.locator("#speed").evaluate(el=>{el.value="1.08";el.dispatchEvent(new Event("input",{bubbles:true}));});
  await page.locator("#stream").uncheck();
  await page.locator("#go").click();
  await page.waitForFunction(()=>document.querySelector("#dl")?.hidden===false,null,{timeout:240000});
  const bytes=await page.evaluate(async()=>{
    const url=document.querySelector("#dl").href;
    return Array.from(new Uint8Array(await (await fetch(url)).arrayBuffer()));
  });
  await mkdir(resolve(output,".."),{recursive:true});
  await writeFile(output,Buffer.from(bytes));
  const stats=await page.locator("#stats").innerText();
  console.log("Persian narration WAV created:",output);
  console.log(stats);
}finally{
  if(browser) await browser.close();
  server.close();
}

