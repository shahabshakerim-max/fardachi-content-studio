import { mkdir, writeFile } from "node:fs/promises";

const outDir = new URL("../dist/", import.meta.url);
await mkdir(outDir, { recursive: true });

const esc = (s) => String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const title = esc(process.argv[2] || "آینده همین الان شروع شده!");
const subtitle = esc(process.argv[3] || "هوش مصنوعی، ساده و کاربردی");

const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">
  <defs>
    <linearGradient id="glow"><stop stop-color="#62E6FF"/><stop offset="1" stop-color="#9365FF"/></linearGradient>
    <radialGradient id="aura"><stop stop-color="#273B68" stop-opacity=".8"/><stop offset="1" stop-color="#101522" stop-opacity="0"/></radialGradient>
    <pattern id="grid" width="54" height="54" patternUnits="userSpaceOnUse"><path d="M54 0H0V54" fill="none" stroke="#BECADC" stroke-opacity=".08"/></pattern>
  </defs>
  <rect width="1080" height="1350" fill="#101522"/>
  <rect width="1080" height="1350" fill="url(#grid)"/>
  <circle cx="850" cy="320" r="430" fill="url(#aura)"/>
  <circle cx="850" cy="320" r="220" fill="none" stroke="url(#glow)" stroke-opacity=".65" stroke-width="2"/>
  <circle cx="850" cy="320" r="180" fill="none" stroke="#62E6FF" stroke-opacity=".22"/>
  <path d="M680 320h340M850 150v340M730 200l240 240M970 200L730 440" stroke="url(#glow)" stroke-opacity=".25" stroke-width="2"/>
  <rect x="76" y="76" width="928" height="1198" rx="34" fill="none" stroke="#BECADC" stroke-opacity=".15"/>
  <rect x="112" y="112" width="8" height="1126" rx="4" fill="url(#glow)"/>
  <text x="160" y="190" fill="#62E6FF" font-family="Inter,sans-serif" font-size="30" font-weight="700">FARDACHI / AI</text>
  <foreignObject x="160" y="470" width="790" height="420">
    <div xmlns="http://www.w3.org/1999/xhtml" dir="rtl" style="font-family:Vazirmatn,'Noto Sans Arabic',sans-serif;color:#fff;font-size:72px;font-weight:800;line-height:1.45;text-align:right;overflow-wrap:anywhere">${title}</div>
  </foreignObject>
  <foreignObject x="160" y="900" width="790" height="160">
    <div xmlns="http://www.w3.org/1999/xhtml" dir="rtl" style="font-family:Vazirmatn,'Noto Sans Arabic',sans-serif;color:#BECADC;font-size:34px;line-height:1.6;text-align:right">${subtitle}</div>
  </foreignObject>
  <text x="160" y="1170" fill="#62E6FF" font-family="Inter,sans-serif" font-size="25">FARDACHI.AI</text>
</svg>`;

await writeFile(new URL("fardachi-card.svg", outDir), svg, "utf8");
process.stdout.write("Created dist/fardachi-card.svg\\n");
