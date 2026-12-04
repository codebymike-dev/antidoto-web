import { chromium } from 'playwright';
const b = await chromium.launch({ executablePath: process.argv[2] });
const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
const errores = []; p.on('pageerror', e => errores.push(e.message)); p.on('console', m => m.type()==='error' && errores.push(m.text()));
await p.goto('file:///tmp/claude-1000/s/603589518301/scratchpad/firma/index.html', { waitUntil: 'load' });
await p.waitForTimeout(1500);
for (const id of ['colofon','creditos','sello','trazo','recibo','antidoto']) {
  await p.locator('#'+id+' .escenario').scrollIntoViewIfNeeded(); await p.waitForTimeout(id==='creditos'?4000:2600);
  await p.locator('#'+id+' .escenario').screenshot({ path: `capturas/prop-${id}.png` });
}
await p.locator('#sello .cbm-sello').hover(); await p.waitForTimeout(900);
await p.locator('#sello .escenario').screenshot({ path: 'capturas/prop-sello-hover.png' });
await p.locator('#sello .fondos button[data-f=claro]').click(); await p.mouse.move(5,5); await p.waitForTimeout(900);
await p.locator('#sello .escenario').screenshot({ path: 'capturas/prop-sello-claro.png' });
await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(600);
console.log('ancho', await p.evaluate(()=>document.documentElement.scrollWidth));
console.log('errores', JSON.stringify(errores));
console.log(await p.evaluate(()=>document.querySelector('.cbm-colofon__datos').innerText));
await b.close();
