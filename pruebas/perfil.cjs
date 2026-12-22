// Qué función causa los tirones: node pruebas/perfil.cjs modo segundos (usa publico/app.js)
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const [, , modo = 'corta', s = 20] = process.argv, b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-gpu-vsync', '--disable-frame-rate-limit'] }), p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  const c = await p.context().newCDPSession(p); await c.send('Profiler.enable'); await c.send('Profiler.setSamplingInterval', { interval: 1000 });
  await p.goto('file://' + path.resolve(__dirname, '../publico/index.html') + `?auto=${modo}&n=4&vel=3`); await p.waitForFunction(() => window.JCJ?.G, null, { timeout: 30000 });
  await c.send('Profiler.start'); await new Promise(r => setTimeout(r, s * 1000)); const { profile: q } = await c.send('Profiler.stop'); const N = {}, padre = {}; q.nodes.forEach(n => { N[n.id] = n; (n.children || []).forEach(h => padre[h] = n.id) });
  const pila = i => { const l = []; for (; i; i = padre[i]) { const f = N[i].callFrame; l.push((f.functionName || 'anon') + ':' + f.columnNumber) } return l.slice(0, 9).join(' < ') };
  const T = {}, S = {}; let t = 0; q.samples.forEach((x, i) => { const d = q.timeDeltas[i + 1] || 0; t += d; const f = N[x].callFrame.functionName; if (['(idle)', '(program)'].includes(f)) { S[f] = (S[f] || 0) + d; if (f == '(idle)') return } const k = pila(x); T[k] = (T[k] || 0) + d; });
  console.log('total', (t / 1e3).toFixed(0), 'ms', S); Object.entries(T).sort((a, b) => b[1] - a[1]).slice(0, 16).forEach(([k, v]) => console.log((v / 1e3).toFixed(0) + 'ms', k)); await b.close();
})().catch(e => { console.log('FALLA', e.message.slice(0, 400)); process.exit(1) });
