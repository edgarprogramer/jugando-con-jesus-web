// Fluidez con tarjeta gráfica real, sin ventana: NODE_PATH=<carpeta con playwright> node pruebas/perf.cjs ancho alto carpetaFotos
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const [, , w = 1920, h = 1080, out = 'capturas'] = process.argv; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-gpu-vsync', '--disable-frame-rate-limit'] });
  const p = await b.newPage({ viewport: { width: +w, height: +h }, locale: 'es-MX' });
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => ['error', 'warning'].includes(m.type()) && console.log('consola', m.text().slice(0, 200)));
  const t0 = Date.now(); await p.goto('file://' + path.resolve(__dirname, '../publico/index.html') + '?q=1'); await p.waitForFunction(() => document.body.dataset.fase == 'portada', null, { timeout: 40000 });
  console.log(w + 'x' + h, 'abre en', Date.now() - t0, 'ms;', await p.evaluate(() => { const g = document.createElement('canvas').getContext('webgl2'), e = g.getExtension('WEBGL_debug_renderer_info'); return g.getParameter(e.UNMASKED_RENDERER_WEBGL) }));
  const mide = (n, ms) => p.evaluate(([n, ms]) => new Promise(r => { const d = []; let a = performance.now(); const f = a; const q = t => { const x = performance.now(); d.push(x - a); a = x; if (x - f < ms) requestAnimationFrame(q); else { d.sort((i, j) => i - j); r(n + ': ' + Math.round(d.length / (x - f) * 1000) + ' cuadros/s; lento 1% ' + d[Math.floor(d.length * .99)].toFixed(0) + ' ms; peor ' + d[d.length - 1].toFixed(0) + ' ms; calidad alta ' + JCJ.W.calidadAlta()) } }; requestAnimationFrame(q) }), [n, ms]);
  console.log(await mide('portada', 2500)); await p.screenshot({ path: out + '/portada_' + w + '.png' });
  for (const x of ['pesca', 'mana', 'tormenta']) {
    await p.evaluate(async id => { const J = JCJ; if (!window.__l) { window.__l = [0, 1, 2, 3].map(i => J.nuevo(i, true)); await J.W.ponFichas(__l); J.W.estado(__l.map(() => 1), 0); J.W.acomoda() } document.querySelector('#menu').innerHTML = ''; J.W.M.vel = 6; window.__r = null; J.juega(id, __l).then(r => window.__r = r) }, x);
    await p.waitForSelector('#mj #reloj', { timeout: 20000 }); await p.evaluate(() => JCJ.W.M.vel = 1); console.log(await mide(x, 2500)); await p.screenshot({ path: `${out}/${x}_${w}.png` });
    await p.evaluate(() => { JCJ.W.M.vel = 20 }); await p.waitForFunction(() => window.__r, null, { timeout: 15000 });
  }
  await p.goto('file://' + path.resolve(__dirname, '../publico/index.html') + '?q=1&auto=corta&n=4&vel=2'); await p.waitForFunction(() => window.JCJ?.G?.pag, null, { timeout: 30000 });
  console.log(await mide('partida con cambios de página', 14000)); await p.screenshot({ path: `${out}/partida_${w}.png` }); await b.close();
})().catch(e => { console.log('FALLA', e.message.slice(0, 400)); process.exit(1) });
