import { chromium } from 'playwright';
const b = await chromium.launch({ executablePath: process.argv[2] });
const ctx = await b.newContext({ viewport: { width: 1440, height: 1000 } });
const slugs = ['fooer-design-loraine-the-libra','liquid-crystal-footer','footer-pixel-loom','footer-stuuudio','footer-mammoth-murals','footer-proof','animated-footer-sundown-studio','footer-tambien-studio','footer-alec-tear','footer-happybase','footer-diffferent','footer-three-dimensions'];
for (const s of slugs) {
  const p = await ctx.newPage();
  try {
    await p.goto('https://www.awwwards.com/inspiration/' + s, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await p.waitForTimeout(5000);
    const info = await p.evaluate(() => {
      const m = [...document.querySelectorAll('video, img')].map(e=>({e, r:e.getBoundingClientRect()})).filter(o=>o.r.width>500).sort((a,b)=>b.r.width*b.r.height-a.r.width*a.r.height)[0];
      if (m) m.e.scrollIntoView({block:'center'});
      return { src: m ? (m.e.currentSrc||m.e.src) : null, tag: m?.e.tagName, h1: document.querySelector('h1')?.innerText };
    });
    await p.waitForTimeout(2500);
    await p.screenshot({ path: `capturas/awwwards/${s}.png` });
    console.log(s, JSON.stringify(info));
  } catch (e) { console.log(s, 'ERR', e.message.slice(0,100)); }
  await p.close();
}
await b.close();
