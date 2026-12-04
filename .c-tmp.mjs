import { chromium } from 'playwright';
import { writeFileSync } from 'fs';
const b = await chromium.launch({ executablePath: process.argv[2] });
const ctx = await b.newContext({ viewport: { width: 1440, height: 1000 }, permissions: ['clipboard-read','clipboard-write'] });
const p = await ctx.newPage();
const errores = []; p.on('pageerror', e => errores.push(e.message)); p.on('console', m => m.type()==='error' && errores.push(m.text()));
await p.goto('file:///home/mike/.claude/skills/constructor-firma/assets/constructor.html', { waitUntil: 'load' });
await p.waitForTimeout(3500);
await p.screenshot({ path: 'capturas/cf-inicio.png' });
await p.locator('#anfitrion').hover({ position: { x: 300, y: 60 } }); await p.waitForTimeout(1000);
await p.locator('#vista').screenshot({ path: 'capturas/cf-hover.png' });
for (const [i, n] of ['Laboratorio (como Antídoto)','Colofón','Cine','Recibo','Mínima'].entries()) {
  await p.getByRole('button', { name: n, exact: true }).click(); await p.mouse.move(5,5); await p.waitForTimeout(n==='Cine'?3000:2500);
  await p.locator('#vista').screenshot({ path: `capturas/cf-p${i}.png` });
}
// export check
await p.getByRole('button', { name: 'Sello y firma a mano', exact: true }).click(); await p.waitForTimeout(500);
const code = await p.locator('#codigo').textContent();
writeFileSync('/tmp/claude-1000/s/603589518301/scratchpad/export.html', `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"></head><body style="background:#101214;color:#eee;font-family:sans-serif;padding:60px">${code}</body></html>`);
const q = await ctx.newPage(); const e2=[]; q.on('pageerror', e => e2.push(e.message));
await q.goto('file:///tmp/claude-1000/s/603589518301/scratchpad/export.html', { waitUntil: 'load' }); await q.waitForTimeout(3500);
await q.screenshot({ path: 'capturas/cf-export.png', clip: {x:0,y:0,width:1000,height:360} });
await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(800);
await p.screenshot({ path: 'capturas/cf-movil.png' });
console.log('ancho movil', await p.evaluate(()=>document.documentElement.scrollWidth), 'errores', JSON.stringify(errores), 'export', JSON.stringify(e2), 'largo codigo', code.length);
await b.close();
