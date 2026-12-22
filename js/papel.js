/* Dibujos de papel recortado. Todo en unidades del mundo: origen abajo al centro, y hacia arriba. */
const PX = 84;
const azar = i => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
function lienzo(w, h, dibuja, borde = 0.075) {
  const c = document.createElement('canvas'); c.width = Math.ceil(w * PX); c.height = Math.ceil(h * PX);
  const g = c.getContext('2d', { willReadFrequently: true });
  g.save(); g.translate(c.width / 2, c.height); g.scale(PX, -PX); g.lineCap = g.lineJoin = 'round';
  dibuja(g, w, h); g.restore();
  const d = g.getImageData(0, 0, c.width, c.height), a = d.data;
  for (let i = 3; i < a.length; i += 4) a[i] = a[i] > 170 ? 255 : 0;
  // grano de papel
  for (let i = 0; i < a.length; i += 4) { const n = (Math.random() - .5) * 11; a[i] += n; a[i + 1] += n; a[i + 2] += n; }
  g.putImageData(d, 0, 0);
  if (!borde) return c;
  const s = document.createElement('canvas'); s.width = c.width; s.height = c.height;
  const q = s.getContext('2d'); q.drawImage(c, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#fffaf0'; q.fillRect(0, 0, s.width, s.height);
  const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; const t = o.getContext('2d');
  for (let k = 0; k < 20; k++) t.drawImage(s, Math.cos(k / 20 * 6.283) * borde * PX, Math.sin(k / 20 * 6.283) * borde * PX);
  t.drawImage(c, 0, 0); return o;
}
const grad = (g, y0, y1, ...cs) => { const l = g.createLinearGradient(0, y0, 0, y1); cs.forEach((c, i) => l.addColorStop(i / (cs.length - 1), c)); return l; };
function P(g, col, f, sombra = 1) { // una pieza de papel con su sombrita
  g.save(); if (sombra) { g.shadowColor = 'rgba(30,15,45,.42)'; g.shadowBlur = 9 * sombra; g.shadowOffsetY = 4 * sombra; g.shadowOffsetX = 2 * sombra; }
  g.fillStyle = col; g.beginPath(); f(g); g.fill(); g.restore();
}
const L = (g, col, w, f) => { g.save(); g.strokeStyle = col; g.lineWidth = w; g.beginPath(); f(g); g.stroke(); g.restore(); };
const circ = (g, col, x, y, r, s) => P(g, col, k => k.arc(x, y, r, 0, 7), s);
const caja = (g, col, x, y, w, h, s) => P(g, col, k => k.rect(x, y, w, h), s);
const poli = (g, col, pts, s) => P(g, col, k => { pts.forEach((p, i) => i ? k.lineTo(...p) : k.moveTo(...p)); k.closePath(); }, s);
const colina = (g, col, x, w, h) => P(g, col, k => { k.moveTo(x - w / 2, 0); k.bezierCurveTo(x - w * .28, h * 1.25, x + w * .22, h * 1.4, x + w / 2, 0); k.closePath(); });
const nube = (g, x, y, s, col = '#ffffff') => P(g, col, k => { [[-1, 0, .55], [-.35, .32, .7], [.45, .22, .62], [1.05, -.02, .48]].forEach(([a, b, r]) => { k.moveTo(x + a * s + r * s, y + b * s); k.arc(x + a * s, y + b * s, r * s, 0, 7); }); k.rect(x - s, y - .5 * s, 2.05 * s, .55 * s); });
const estrella = (g, col, x, y, r, n = 5, k2 = .45, s = 1) => P(g, col, k => { for (let i = 0; i < n * 2; i++) { const a = Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r * k2 : r; k[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } k.closePath(); }, s);
const rayos = (g, col, x, y, r, n = 18) => P(g, col, k => { for (let i = 0; i < n; i++) { const a = i * 6.283 / n, b = 3.1416 / n * .55; k.moveTo(x, y); k.lineTo(x + Math.cos(a - b) * r, y + Math.sin(a - b) * r); k.lineTo(x + Math.cos(a + b) * r, y + Math.sin(a + b) * r); } }, 0);
function arbol(g, x, y, s, c = ['#2f9e4f', '#4fc067', '#8bdc7a'], fruta) {
  P(g, '#8a5530', k => { k.moveTo(x - .2 * s, y); k.quadraticCurveTo(x - .08 * s, y + .8 * s, x - .3 * s, y + 1.5 * s); k.lineTo(x + .3 * s, y + 1.5 * s); k.quadraticCurveTo(x + .08 * s, y + .8 * s, x + .22 * s, y); });
  [[-.75, 1.6, .62, 0], [.75, 1.6, .62, 0], [0, 1.75, .8, 0], [-.42, 2.2, .6, 1], [.45, 2.25, .6, 1], [0, 2.65, .52, 2]].forEach(([a, b, r, i]) => circ(g, c[i], x + a * s, y + b * s, r * s));
  if (fruta) [[-.8, 1.55], [.85, 1.7], [-.2, 1.5], [.35, 2.1], [-.45, 2.35], [.05, 2.8]].forEach(([a, b]) => circ(g, fruta, x + a * s, y + b * s, .13 * s, .6));
}
function palma(g, x, y, s) {
  L(g, '#9a6536', .2 * s, k => { k.moveTo(x, y); k.quadraticCurveTo(x + .1 * s, y + 1.2 * s, x + .4 * s, y + 2.3 * s); });
  const X = x + .4 * s, Y = y + 2.3 * s;
  [[-1.3, .1], [-1.05, -.65], [1.2, -.55], [1.35, .2], [-.6, .75], [.7, .8]].forEach(([a, b], i) => P(g, i % 2 ? '#2f9e4f' : '#55c06a', k => { k.moveTo(X, Y); k.quadraticCurveTo(X + a * .5 * s, Y + (b + .75) * s, X + a * s, Y + b * s); k.quadraticCurveTo(X + a * .45 * s, Y + (b * .5 + .22) * s, X, Y); }));
  circ(g, '#7a4522', X - .1 * s, Y - .1 * s, .12 * s, .5); circ(g, '#7a4522', X + .12 * s, Y - .12 * s, .12 * s, .5);
}
function casa(g, x, y, w, h, c = '#fff0d8', p = '#7a4a2b') {
  caja(g, c, x - w / 2, y, w, h); caja(g, '#ffffff', x - w / 2 - .06, y + h - .12, w + .12, .16, .6);
  P(g, p, k => { k.rect(x - .14 * w, y, .28 * w, h * .4); k.moveTo(x + .14 * w, y + h * .4); k.arc(x, y + h * .4, .14 * w, 0, 3.15); }, 0);
  caja(g, p, x - w * .38, y + h * .6, w * .14, h * .18, 0); caja(g, p, x + w * .24, y + h * .6, w * .14, h * .18, 0);
}
function torre(g, x, y, w, h, c, techo, bandera) {
  caja(g, c, x - w / 2, y, w, h);
  if (techo) { poli(g, techo, [[x - w * .68, y + h], [x + w * .68, y + h], [x, y + h + w * 1.1]]); if (bandera) { L(g, '#7a4a2b', .05, k => { k.moveTo(x, y + h + w); k.lineTo(x, y + h + w + .75); }); poli(g, bandera, [[x, y + h + w + .75], [x + .7, y + h + w + .55], [x, y + h + w + .35]], .5); } }
  else for (let i = 0; i < 4; i++) caja(g, c, x - w / 2 + i * w * .28, y + h - .02, w * .16, .2, .4);
  P(g, 'rgba(70,35,20,.75)', k => { k.rect(x - w * .11, y + h * .55, w * .22, h * .14); k.moveTo(x + w * .11, y + h * .69); k.arc(x, y + h * .69, w * .11, 0, 3.15); }, 0);
}
function oveja(g, x, y, s, d = 1) {
  caja(g, '#4a3a3a', x - .38 * s, y, .1 * s, .35 * s, 0); caja(g, '#4a3a3a', x + .25 * s, y, .1 * s, .35 * s, 0);
  P(g, '#ffffff', k => [[-.35, .5, .28], [0, .62, .34], [.35, .5, .28], [-.18, .38, .26], [.18, .38, .26]].forEach(([a, b, r]) => { k.moveTo(x + (a + r) * s, y + b * s); k.arc(x + a * s, y + b * s, r * s, 0, 7); }));
  circ(g, '#4a3a3a', x + d * .58 * s, y + .66 * s, .2 * s, .5); circ(g, '#fff', x + d * .63 * s, y + .7 * s, .045 * s, 0);
}
function barca(g, x, y, s, vela = '#fff4dc', raya = '#e3262d') {
  L(g, '#7a4a2b', .12 * s, k => { k.moveTo(x, y + .6 * s); k.lineTo(x, y + 3 * s); });
  P(g, vela, k => { k.moveTo(x + .08 * s, y + 2.9 * s); k.quadraticCurveTo(x + 1.7 * s, y + 2 * s, x + 1.25 * s, y + 1 * s); k.lineTo(x + .08 * s, y + 1 * s); });
  P(g, raya, k => { k.moveTo(x - .08 * s, y + 2.7 * s); k.quadraticCurveTo(x - 1 * s, y + 1.9 * s, x - .95 * s, y + 1 * s); k.lineTo(x - .08 * s, y + 1 * s); });
  P(g, '#a5622f', k => { k.moveTo(x - 1.7 * s, y + 1 * s); k.quadraticCurveTo(x - 1.2 * s, y, x, y); k.quadraticCurveTo(x + 1.2 * s, y, x + 1.8 * s, y + 1.05 * s); k.quadraticCurveTo(x, y + .6 * s, x - 1.7 * s, y + 1 * s); });
  L(g, '#6d3c1b', .05 * s, k => { k.moveTo(x - 1.35 * s, y + .55 * s); k.quadraticCurveTo(x, y + .25 * s, x + 1.4 * s, y + .58 * s); });
}
function olas(g, w, h, cs) { cs.forEach((c, i) => P(g, c, k => { const y = h * (1 - i * .27), n = 9; k.moveTo(-w / 2, 0); k.lineTo(-w / 2, y); for (let j = 0; j < n; j++) { const a = -w / 2 + w * j / n, st = w / n; k.quadraticCurveTo(a + st * (.35 + i * .1), y + h * .3, a + st, y); } k.lineTo(w / 2, 0); })); }
const cruz = (g, col, x, y, s, so = 1) => P(g, col, k => { k.rect(x - .13 * s, y, .26 * s, 2.6 * s); k.rect(x - .8 * s, y + 1.65 * s, 1.6 * s, .26 * s); }, so);
function jirafa(g, x, y, s) { caja(g, '#f4b73f', x - .11 * s, y, .22 * s, 1.1 * s, .6); P(g, '#f4b73f', k => k.ellipse(x + .12 * s, y + 1.15 * s, .3 * s, .17 * s, 0, 0, 7), .6); circ(g, '#3a2418', x + .14 * s, y + 1.2 * s, .035 * s, 0);[[.0, .3], [-.03, .6], [.04, .85]].forEach(([a, b]) => circ(g, '#b86a24', x + a * s, y + b * s, .06 * s, 0)); L(g, '#b86a24', .05 * s, k => { k.moveTo(x, y + 1.25 * s); k.lineTo(x - .02 * s, y + 1.45 * s); }); }
function arca(g, x, y, s) {
  jirafa(g, x - 1.1 * s, y + 1.1 * s, 1.25 * s); jirafa(g, x - .65 * s, y + 1.1 * s, 1.05 * s);
  circ(g, '#9aa7b8', x + 1.25 * s, y + 1.6 * s, .36 * s); circ(g, '#7f8da0', x + 1.02 * s, y + 1.62 * s, .2 * s, .5); circ(g, '#2a2f3a', x + 1.36 * s, y + 1.7 * s, .04 * s, 0); L(g, '#9aa7b8', .14 * s, k => { k.moveTo(x + 1.5 * s, y + 1.5 * s); k.quadraticCurveTo(x + 1.75 * s, y + 1.2 * s, x + 1.95 * s, y + 1.45 * s); });
  caja(g, '#e09a4c', x - .5 * s, y + 1 * s, 1.15 * s, 1 * s); poli(g, '#c9432e', [[x - .75 * s, y + 1.95 * s], [x + .9 * s, y + 1.95 * s], [x + .08 * s, y + 2.7 * s]]); caja(g, '#6d3c1b', x - .1 * s, y + 1.3 * s, .35 * s, .4 * s, 0);
  P(g, '#b06a32', k => { k.moveTo(x - 2.2 * s, y + 1.55 * s); k.quadraticCurveTo(x - 1.8 * s, y, x - .6 * s, y); k.lineTo(x + .6 * s, y); k.quadraticCurveTo(x + 1.8 * s, y, x + 2.2 * s, y + 1.55 * s); k.quadraticCurveTo(x, y + .85 * s, x - 2.2 * s, y + 1.55 * s); });
  [.35, .7].forEach(b => L(g, '#7d4820', .045 * s, k => { k.moveTo(x - (1.3 + b * .7) * s, y + (b + .25) * s); k.quadraticCurveTo(x, y + (b - .2) * s, x + (1.3 + b * .7) * s, y + (b + .25) * s); }));
}
function leon(g, x, y, s) {
  P(g, '#f0a63a', k => k.ellipse(x + .75 * s, y + .5 * s, .85 * s, .5 * s, 0, 0, 7)); L(g, '#f0a63a', .12 * s, k => { k.moveTo(x + 1.5 * s, y + .5 * s); k.quadraticCurveTo(x + 2.05 * s, y + .8 * s, x + 1.8 * s, y + 1.3 * s); }); circ(g, '#a4501c', x + 1.8 * s, y + 1.35 * s, .15 * s, .5);
  estrella(g, '#a4501c', x, y + .95 * s, .98 * s, 13, .8); circ(g, '#ffc25a', x, y + .92 * s, .6 * s);
  [-1, 1].forEach(d => { circ(g, '#3a2012', x + d * .22 * s, y + 1.05 * s, .065 * s, 0); }); P(g, '#fff0cf', k => k.ellipse(x, y + .7 * s, .3 * s, .2 * s, 0, 0, 7), 0); poli(g, '#6b2c18', [[x - .1 * s, y + .85 * s], [x + .1 * s, y + .85 * s], [x, y + .73 * s]], 0); L(g, '#6b2c18', .035 * s, k => k.arc(x, y + .7 * s, .12 * s, 3.4, 6)); caja(g, '#ffc25a', x + .15 * s, y, .8 * s, .25 * s, .5);
}
function pez(g, x, y, s) {
  P(g, '#2f7fd6', k => { k.moveTo(x - 1.9 * s, y + .9 * s); k.quadraticCurveTo(x - 1.5 * s, y + 2.4 * s, x + .4 * s, y + 2.1 * s); k.quadraticCurveTo(x + 1.7 * s, y + 1.8 * s, x + 2 * s, y + 2.8 * s); k.quadraticCurveTo(x + 2.4 * s, y + 3.3 * s, x + 2.9 * s, y + 3.1 * s); k.quadraticCurveTo(x + 2.5 * s, y + 2.7 * s, x + 2.55 * s, y + 2.4 * s); k.quadraticCurveTo(x + 2.6 * s, y, x, y); k.quadraticCurveTo(x - 1.6 * s, y, x - 1.9 * s, y + .9 * s); });
  P(g, '#dff1ff', k => { k.moveTo(x - 1.85 * s, y + .8 * s); k.quadraticCurveTo(x - .3 * s, y + 1.1 * s, x + 1 * s, y + .35 * s); k.quadraticCurveTo(x - 1 * s, y - .25 * s, x - 1.85 * s, y + .8 * s); }, .5);
  circ(g, '#fff', x - 1 * s, y + 1.35 * s, .15 * s, 0); circ(g, '#14202e', x - 1.03 * s, y + 1.35 * s, .08 * s, 0);
  [[-.35, 3.2], [-.75, 2.9], [.05, 2.9]].forEach(([a, b]) => L(g, '#9ad8ff', .13 * s, k => { k.moveTo(x - .35 * s, y + 2.2 * s); k.quadraticCurveTo(x - .35 * s, y + 2.9 * s, x + a * s, y + b * s); }));
}
function templo(g, x, y, s, c = '#fff4e0', t = '#f0b93a') {
  caja(g, c, x - 1.7 * s, y, 3.4 * s, .25 * s); caja(g, '#d9c4a4', x - 1.4 * s, y + .25 * s, 2.8 * s, 1.75 * s, 0); for (let i = 0; i < 5; i++) caja(g, c, x + (-1.4 + i * .62) * s, y + .25 * s, .3 * s, 1.75 * s, .7);
  caja(g, c, x - 1.6 * s, y + 2 * s, 3.2 * s, .28 * s); poli(g, t, [[x - 1.75 * s, y + 2.28 * s], [x + 1.75 * s, y + 2.28 * s], [x, y + 3.15 * s]]);
}
const carpa = (g, x, y, s, a = '#e3262d', b = '#fff3dc') => { poli(g, a, [[x - 1.1 * s, y], [x + 1.1 * s, y], [x, y + 1.6 * s]]); poli(g, b, [[x - .6 * s, y], [x - .2 * s, y], [x, y + 1.6 * s]], 0); poli(g, b, [[x + .6 * s, y], [x + .2 * s, y], [x, y + 1.6 * s]], 0); poli(g, '#5b2a1c', [[x - .2 * s, y], [x + .2 * s, y], [x, y + .8 * s]], 0); };
const paloma = (g, x, y, s) => { P(g, '#fff', k => { k.ellipse(x, y, .5 * s, .2 * s, .3, 0, 7); }); P(g, '#eaf3ff', k => { k.moveTo(x - .05 * s, y); k.quadraticCurveTo(x - .5 * s, y + .9 * s, x + .2 * s, y + .8 * s); k.quadraticCurveTo(x + .35 * s, y + .3 * s, x + .2 * s, y); }); circ(g, '#fff', x + .52 * s, y + .2 * s, .15 * s, .4); L(g, '#f0a63a', .05 * s, k => { k.moveTo(x + .65 * s, y + .2 * s); k.lineTo(x + .78 * s, y + .18 * s); }); };
const arbusto = (g, x, s, flor = '#ff6f91') => { [[-.6, .35, .5], [.6, .35, .5], [0, .55, .65]].forEach(([a, b, r], i) => circ(g, i == 2 ? '#55c06a' : '#2f9e4f', x + a * s, b * s, r * s)); [[-.5, .5], [.1, .85], [.55, .45], [-.05, .35]].forEach(([a, b]) => { circ(g, flor, x + a * s, b * s, .13 * s, .5); circ(g, '#fff3b0', x + a * s, b * s, .05 * s, 0); }); };
const cielo = (cs, extra) => [20.5, 9, (g, w, h) => { P(g, grad(g, h, 0, ...cs), k => { k.moveTo(-w / 2 + .15, 0); k.lineTo(-w / 2 + .15, h * .5); k.bezierCurveTo(-w * .4, h * .98, w * .4, h * .98, w / 2 - .15, h * .5); k.lineTo(w / 2 - .15, 0); }, 0); g.globalCompositeOperation = 'source-atop'; extra(g, w, h); g.globalCompositeOperation = 'source-over'; }];

/* Personas de papel */
function persona(g, o) {
  const { t, t2, piel = '#d99a6c', pelo = '#4a2a18', barba, velo, corona, cosa } = o;
  P(g, t, k => { k.moveTo(-.55, .06); k.quadraticCurveTo(-.42, .9, -.3, 1.25); k.lineTo(.3, 1.25); k.quadraticCurveTo(.42, .9, .55, .06); k.closePath(); });
  poli(g, t2, [[-.12, 1.22], [.12, 1.22], [.17, .06], [-.17, .06]], .5); caja(g, '#f7d774', -.39, .66, .78, .1, .4);
  [-1, 1].forEach(d => { L(g, t, .22, k => { k.moveTo(d * .3, 1.12); k.lineTo(d * .58, .78); }); circ(g, piel, d * .62, .74, .1, .4); });
  if (velo) P(g, velo, k => { k.arc(0, 1.62, .43, 0, 3.15); k.quadraticCurveTo(-.48, 1.3, -.36, 1.08); k.lineTo(.36, 1.08); k.quadraticCurveTo(.48, 1.3, .43, 1.62); });
  else P(g, pelo, k => k.arc(0, 1.66, .4, 0, 7));
  circ(g, piel, 0, 1.56, .33, .6);
  if (barba) { P(g, barba, k => { k.moveTo(-.33, 1.56); k.quadraticCurveTo(-.3, 1.08, 0, 1.06); k.quadraticCurveTo(.3, 1.08, .33, 1.56); k.quadraticCurveTo(.15, 1.4, 0, 1.45); k.quadraticCurveTo(-.15, 1.4, -.33, 1.56); }, .4); }
  P(g, velo || pelo, k => { k.moveTo(-.34, 1.62); k.quadraticCurveTo(0, 1.82, .34, 1.62); k.quadraticCurveTo(.3, 2.0, 0, 2.0); k.quadraticCurveTo(-.3, 2.0, -.34, 1.62); }, .3);
  [-1, 1].forEach(d => { circ(g, '#2a1710', d * .12, 1.58, .042, 0); circ(g, 'rgba(230,80,70,.4)', d * .21, 1.48, .055, 0); }); L(g, '#7a2c1c', .035, k => k.arc(0, 1.48, .09, 3.5, 5.92));
  if (corona) poli(g, '#ffc830', [[-.28, 1.86], [-.32, 2.2], [-.14, 2.04], [0, 2.26], [.14, 2.04], [.32, 2.2], [.28, 1.86]], .5);
  ({
    baston() { L(g, '#7a4522', .09, k => { k.moveTo(.68, .05); k.lineTo(.68, 1.85); k.arc(.52, 1.85, .16, 0, 2.6); }); },
    honda() { L(g, '#7a4522', .05, k => { k.moveTo(.62, .75); k.quadraticCurveTo(.95, 1.2, .8, 1.6); }); circ(g, '#8d97a5', .8, 1.66, .12, .5); },
    trigo() { [-.12, 0, .12].forEach(a => { L(g, '#d49a1f', .05, k => { k.moveTo(.62, .7); k.lineTo(.66 + a * 1.6, 1.4); }); P(g, '#ffd45a', k => k.ellipse(.67 + a * 1.7, 1.46, .07, .17, -a * 3, 0, 7), .4); }); },
    cetro() { L(g, '#d49a1f', .07, k => { k.moveTo(.64, .3); k.lineTo(.64, 1.35); }); estrella(g, '#ffd45a', .64, 1.45, .17, 5, .5, .5); },
    rollo() { caja(g, '#fff0cf', .45, .55, .4, .5, .6); caja(g, '#c98a3d', .4, 1.02, .5, .09, .4); caja(g, '#c98a3d', .4, .5, .5, .09, .4); [.7, .8, .9].forEach(y => L(g, '#a57b4a', .03, k => { k.moveTo(.52, y); k.lineTo(.78, y); })); },
    pescado() { P(g, '#45a7e6', k => { k.ellipse(.68, .95, .13, .3, 0, 0, 7); k.moveTo(.68, .7); k.lineTo(.54, .48); k.lineTo(.82, .48); }, .5); circ(g, '#fff', .68, 1.1, .04, 0); },
    lampara() { P(g, '#c98a3d', k => k.ellipse(.66, .85, .22, .11, 0, 0, 7), .5); P(g, '#ff9d2e', k => { k.moveTo(.76, .93); k.quadraticCurveTo(.68, 1.15, .82, 1.35); k.quadraticCurveTo(.98, 1.1, .88, .93); }, .3); },
    martillo() { arca(g, .72, .62, .17); }
  })[cosa]?.();
}
const GENTE = [
  { n: 'Noé', t: '#2f7fd6', t2: '#a9d6ff', barba: '#f4f0ea', velo: '#e9d8b4', cosa: 'martillo', p: 'Cuando avanza, sube a otro jugador y se lo lleva.' },
  { n: 'Moisés', t: '#c9352b', t2: '#ffd9a8', barba: '#b9b2a8', pelo: '#b9b2a8', cosa: 'baston', p: 'Abre un camino cerrado para todo el grupo.' },
  { n: 'Rut', t: '#e58a1f', t2: '#fff0cf', velo: '#ffd45a', cosa: 'trigo', p: 'Va por el último y los dos avanzan juntos.' },
  { n: 'David', t: '#2f9e4f', t2: '#d6f5c4', pelo: '#9a4a1e', cosa: 'honda', p: 'El equipo repite un minijuego que salió mal.' },
  { n: 'Ester', t: '#8a3fc2', t2: '#f0d4ff', pelo: '#2a1710', corona: 1, cosa: 'cetro', p: 'Cancela una carta de Ley de otra persona.' },
  { n: 'Daniel', t: '#0f9aa0', t2: '#c9fbf3', pelo: '#2a1710', barba: '#2a1710', piel: '#b87848', cosa: 'rollo', p: 'Quita dos respuestas falsas en una pregunta.' },
  { n: 'María Magdalena', t: '#e0527e', t2: '#ffe0ea', velo: '#fff0f4', cosa: 'lampara', p: 'Lleva la noticia: todos avanzan una casilla.' },
  { n: 'Pedro', t: '#4a5bd0', t2: '#dfe5ff', barba: '#6b4326', pelo: '#6b4326', cosa: 'pescado', p: 'Camina sobre el agua: toma el atajo del mar.' }
];

/* Las siete páginas. capas: [ancho, alto, dibujo, x, z, giroY] ; camino: puntos x,z */
const T1 = '#fff';
const EPOCAS = [
  { n: 'Creación', suelo: ['#7ccf6b', '#4aa85a'], luz: [-5.5, 6.2, -5, '#ffe27a'], camino: [[-10, 4.6], [-6.5, 5], [-3, 3.4], [-1.4, .8], [1.4, .4], [3, 3], [6.2, 4.8], [9.6, 3.4]],
    capas: [
      [...cielo(['#2a1f78', '#4f5fd0', '#ffb27a', '#ffe9a8'], (g, w, h) => { for (let i = 0; i < 46; i++) { const a = azar(i) * 20 - 10, b = 4.6 + azar(i + 99) * 4; estrella(g, '#fff6c8', a, b, .05 + (i % 4) * .035, 4, .35, 0); } rayos(g, 'rgba(255,240,170,.35)', -5.5, 4.4, 9, 20); circ(g, '#fff0a0', -5.5, 4.4, 1.35); circ(g, '#ffcf4a', -5.5, 4.4, 1.05); circ(g, '#e9e4ff', 7, 5.9, .62); circ(g, '#4f5fd0', 7.28, 6.1, .52, 0); nube(g, -.5, 6.3, .6, '#ffe9d8'); }), 0, -6.1],
      [15, 7.4, g => { ['#e3262d', '#ff8a1f', '#ffd23f', '#3cb55a', '#2f8be6', '#7a48c8'].forEach((c, i) => { const r = 6.7 - i * .42; P(g, c, k => { k.arc(0, 0, r, 0, Math.PI); k.arc(0, 0, r - .44, Math.PI, 0, true); }, .7); }); }, 2.4, -5.1],
      [21, 3.6, g => { colina(g, '#2f8f55', -7.2, 9, 1.9); colina(g, '#3aa35c', 5.8, 12, 2.2); colina(g, '#5cc06a', -1, 9, 1.2); }, 0, -4.3],
      [6.4, 5.2, g => { arca(g, 0, .55, 1.18); olas(g, 6.2, .75, ['#2f7fd6', '#6cc0f5']); }, 3.6, -3.1],
      [6, 6.4, g => arbol(g, 0, 0, 1.95, ['#2f9e4f', '#4fc067', '#98e07f'], '#e3262d'), -6.2, -2],
      [4, 2.6, g => { oveja(g, -.8, 0, 1.2, 1); oveja(g, 1, 0, .95, -1); }, -2.6, -2.4],
      [3, 1.8, g => arbusto(g, 0, 1.15), 9.4, .2], [3, 1.8, g => arbusto(g, 0, 1.05, '#ffd23f'), .4, 5.3], [2.6, 1.6, g => arbusto(g, 0, .9, '#fff'), -9.6, 1.4]] },
  { n: 'Éxodo', suelo: ['#f2cf8c', '#e0a860'], luz: [0, 4.6, -4.8, '#ffb35a'], camino: [[-9.8, 2.6], [-7.4, 4.9], [-4, 5], [-1, 3.8], [0, 1.6], [.6, -.6], [2.8, .8], [4, 3.6], [6.8, 5], [9.7, 3.2]],
    capas: [
      [...cielo(['#5a3a9a', '#e0577a', '#ff9d4a', '#ffe08a'], (g) => { rayos(g, 'rgba(255,236,160,.35)', 0, 3.4, 10, 22); circ(g, '#fff3b8', 0, 3.4, 1.5); nube(g, -6, 6, .6, '#ffc7a8'); nube(g, 5.6, 6.4, .5, '#ffd9b8'); }), 0, -6.1],
      [19, 5.4, g => { [[-6, 6, 4.3], [-2.6, 4, 2.7], [5.8, 5.6, 3.8]].forEach(([x, w, h]) => { poli(g, '#e8a23c', [[x - w / 2, 0], [x + w / 2, 0], [x, h]]); poli(g, '#bd7224', [[x + w * .12, 0], [x + w / 2, 0], [x, h]], 0); }); }, 0, -5.2],
      [1.8, 5.8, g => { P(g, '#ff7a1f', k => { k.moveTo(-.55, 0); k.quadraticCurveTo(-1, 2.6, 0, 5.4); k.quadraticCurveTo(1, 2.6, .55, 0); }); P(g, '#ffc62e', k => { k.moveTo(-.35, 0); k.quadraticCurveTo(-.6, 2, 0, 4); k.quadraticCurveTo(.6, 2, .35, 0); }); P(g, '#fff3b8', k => { k.moveTo(-.18, 0); k.quadraticCurveTo(-.3, 1.2, 0, 2.5); k.quadraticCurveTo(.3, 1.2, .18, 0); }); }, 0, -4.4],
      ...[-1, 1].map(d => [7.4, 6.6, g => { g.save(); g.scale(d, 1); [['#0f5fae', 6.1, 0], ['#1f86d8', 5, .35], ['#4bb4f0', 3.7, .75], ['#9ee0fb', 2.3, 1.2]].forEach(([c, h, q]) => P(g, c, k => { k.moveTo(-3.6, 0); k.lineTo(-3.6, h * .72); k.bezierCurveTo(-2.4 + q * .3, h * 1.02, .6 - q, h * 1.05, 2.9 - q * 1.3, h * .78); k.bezierCurveTo(1.9 - q, h * .74, 1.3 - q, h * .5, 2 - q * 1.2, 0); })); [[2.7, 4.7, .28], [2.2, 4.3, .2], [1.9, 5, .22], [2.95, 5.15, .15]].forEach(([x, y, r]) => circ(g, '#fff', x, y, r, .5)); P(g, '#ffb52e', k => { k.ellipse(-1.6, 1.3, .42, .22, 0, 0, 7); k.moveTo(-1.95, 1.3); k.lineTo(-2.35, 1.6); k.lineTo(-2.35, 1); }, .5); P(g, '#ff6f91', k => { k.ellipse(-2.4, 2.6, .34, .18, 0, 0, 7); k.moveTo(-2.7, 2.6); k.lineTo(-3, 2.85); k.lineTo(-3, 2.35); }, .5); g.restore(); }, d * 5.2, -2.2, -d * .5]),
      [4.6, 4.2, g => { palma(g, -1, 0, 1.35); palma(g, .8, 0, 1.05); }, -9, .1, .2], [3.6, 2.6, g => carpa(g, 0, 0, 1.3), 9.2, .3, -.2], [3, 2, g => carpa(g, 0, 0, 1, '#2f7fd6'), -4.6, 1.5], [2.6, 3.2, g => palma(g, -.1, 0, .8), 6.6, 2]] },
  { n: 'Reyes', suelo: ['#b7d871', '#7fb84e'], luz: [0, 5.4, -4, '#fff0a8'], camino: [[-9.8, 3.4], [-7.4, 1.4], [-4.6, 1.6], [-3.4, 4.2], [-.4, 5], [2.4, 4], [2.8, 1.2], [5.4, .6], [7.6, 2.6], [9.6, 4.6]],
    capas: [
      [...cielo(['#1f86d8', '#6cc4f5', '#d8f2ff'], (g) => { nube(g, -6.4, 5.4, .85); nube(g, 6.6, 5.8, .75); nube(g, 1, 7, .5); rayos(g, 'rgba(255,255,255,.28)', 0, 4, 10, 22); }), 0, -6.1],
      [21, 4, g => { colina(g, '#8fc46a', -7, 10, 2.5); colina(g, '#6fb05a', 7, 11, 2.7); }, 0, -5.4],
      [12.5, 7.8, g => { [[-5, 1.3, 3.2, '#e3262d'], [5, 1.3, 3.2, '#e3262d'], [-3.5, 1.1, 4.2, '#2f7fd6'], [3.5, 1.1, 4.2, '#2f7fd6']].forEach(([x, w, h, c]) => torre(g, x, 0, w, h, '#f3dcae', c, '#ffd23f')); templo(g, 0, 1.9, 1.35); caja(g, '#e8c88c', -5.9, 0, 11.8, 2.1); for (let i = 0; i < 12; i++) caja(g, '#f3dcae', -5.9 + i * 1.02, 2.05, .6, .4, .4); P(g, '#7a4522', k => { k.rect(-.8, 0, 1.6, 1.1); k.moveTo(.8, 1.1); k.arc(0, 1.1, .8, 0, 3.15); }, 0); }, 0, -3.9],
      [4, 4.6, g => { P(g, '#f0b93a', k => { k.moveTo(-1.2, 0); k.quadraticCurveTo(-1.7, 2.6, -.9, 3.9); k.quadraticCurveTo(.2, 4.3, 1.4, 3.2); k.lineTo(1.2, 2.8); k.quadraticCurveTo(.2, 3.6, -.6, 3.3); k.quadraticCurveTo(-1.1, 2, -.6, .5); k.lineTo(1, .5); k.lineTo(1.15, 0); }); for (let i = 0; i < 6; i++) L(g, '#fff6d8', .05, k => { k.moveTo(-.55 + i * .3, .5); k.lineTo(-.5 + i * .33, 3.35 - Math.abs(i - 1.5) * .06); }); L(g, '#d99a20', .16, k => { k.moveTo(1.28, 3); k.lineTo(.95, .4); }); }, -8, -1.6, .25],
      [4.6, 4.2, g => arbol(g, 0, 0, 1.45, ['#5d8f4a', '#7fae5c', '#a9cc7c']), 8.2, -1.6, -.2],
      [4.4, 2, g => { oveja(g, -1.1, 0, 1.15, 1); oveja(g, .9, 0, 1.35, -1); }, -.4, 1.5], [3, 1.8, g => arbusto(g, 0, 1.05, '#ffd23f'), -7, 5.4], [3, 1.8, g => arbusto(g, 0, 1, '#ff6f91'), 5.2, 5]] },
  { n: 'Profetas', suelo: ['#8f86d6', '#5b56a8'], luz: [-1.6, 5.8, -4.2, '#ffcf7a'], camino: [[-9.8, 4.8], [-7, 4.2], [-5.2, 1.6], [-2.4, 1.2], [-.8, 3.8], [1.8, 5], [4.6, 4.2], [5.2, 1.6], [7.8, 1.4], [9.7, 3.8]],
    capas: [
      [...cielo(['#171347', '#3a2f8a', '#8a4fb0', '#ff9a7a'], (g) => { for (let i = 0; i < 50; i++) estrella(g, '#fff3c0', azar(i) * 20 - 10, 3.2 + azar(i + 99) * 5.4, .05 + (i % 4) * .035, 4, .35, 0); circ(g, '#fff0c0', 6.4, 5.8, .95); circ(g, '#2a2170', 6.85, 6.05, .82, 0); }), 0, -6.1],
      [11, 7.2, g => { [[9.6, 0, '#c97a3a'], [7.4, 1.35, '#db8f48'], [5.2, 2.7, '#eaa65a'], [3.1, 4.05, '#f5bf74']].forEach(([w, y, c]) => { caja(g, c, -w / 2, y, w, 1.4); for (let i = 0; i < w; i++) { circ(g, i % 2 ? '#3aa35c' : '#5cc06a', -w / 2 + .4 + i * (w - .8) / Math.max(1, Math.ceil(w) - 1), y + 1.42, .3, .6); } }); caja(g, '#2f5fc8', -.95, 5.4, 1.9, 1.2); P(g, '#ffd878', k => { k.rect(-.35, 5.4, .7, .5); k.moveTo(.35, 5.9); k.arc(0, 5.9, .35, 0, 3.15); }, 0); poli(g, '#f3d9a4', [[-.9, 0], [.9, 0], [.45, 5.4], [-.45, 5.4]]); for (let i = 1; i < 12; i++) L(g, '#c99a5a', .05, k => { k.moveTo(-.8 + i * .033, i * .44); k.lineTo(.8 - i * .033, i * .44); }); }, -1.8, -4.6],
      [7.6, 6.2, g => { pez(g, 0, .5, 1.45); olas(g, 7.4, 1.3, ['#1c4fa8', '#2f7fd6', '#7cc6f5']); }, 6.2, -2.7, -.22],
      [5.2, 3.4, g => leon(g, -.4, 0, 1.45), -7.4, -1.2, .2], [4, 2.6, g => leon(g, -.3, 0, 1.05), 2, 1.7], [2.8, 3.4, g => palma(g, -.2, 0, 1.1), -9.8, 1.4], [2.6, 1.6, g => arbusto(g, 0, .9, '#ffb0e0'), 7.8, 5.2]] },
  { n: 'Jesús', suelo: ['#a8dc86', '#63b565'], luz: [0, 6, -5.2, '#fff6cf'], camino: [[-9.7, 2.4], [-7.2, 4.4], [-4.2, 4.8], [-2.8, 2.4], [-.2, 1.2], [2.6, 2.2], [4.2, 4.8], [7.2, 5], [9.6, 2.8]],
    capas: [
      [...cielo(['#ff9fb0', '#ffc78a', '#fff0b8'], (g) => { rayos(g, 'rgba(255,255,255,.55)', 0, 5, 11, 26); circ(g, '#fffbe0', 0, 5, 1.9); nube(g, -7, 5.2, .8, '#fff'); nube(g, 7, 5.5, .8, '#fff'); }), 0, -6.1],
      [16, 7.2, g => { colina(g, '#8a6fb8', 0, 14, 2.5); cruz(g, '#7a4522', 0, 2.55, 1.65); colina(g, '#a884cc', -4.4, 6.5, 1.5); colina(g, '#a884cc', 4.4, 6.5, 1.5); }, 0, -5.1],
      [21, 2.4, g => { colina(g, '#6cc06a', -6.5, 9, 1.4); colina(g, '#57b060', 6.8, 9, 1.4); }, 0, -4.2],
      [8, 5.6, g => { barca(g, 0, .55, 1.45); olas(g, 7.6, 1.05, ['#1f86d8', '#4bb4f0', '#a8e4fb']); }, 5.4, -2.6, -.2],
      [7.4, 4.2, g => { casa(g, -2.2, 0, 2, 2.3, '#fff0d8'); casa(g, 2, 0, 2.1, 2.1, '#ffe2c0'); casa(g, 0, 0, 2.3, 3.1, '#fff8ea'); P(g, '#ffd23f', k => k.arc(0, 3.1, .62, 0, 3.15)); }, -6, -2.6, .22],
      [4.4, 2.2, g => { oveja(g, -1, 0, 1.3, 1); oveja(g, 1, 0, 1.05, -1); }, .4, 4.9], [4, 4, g => arbol(g, 0, 0, 1.25, ['#4e9a5a', '#78b86c', '#b2d98c']), -9.4, -.4, .2], [3, 1.8, g => arbusto(g, 0, 1.05, '#fff'), 9.6, .4]] },
  { n: 'Iglesia', suelo: ['#f6dfa6', '#e8bd74'], luz: [-5.6, 5, -3, '#ffd08a'], camino: [[-9.8, 4.4], [-7.6, 2], [-4.8, 2.4], [-2.6, 4.8], [.4, 4.8], [1.6, 2.2], [4.2, 1.4], [6, 3.8], [9.6, 4.6]],
    capas: [
      [...cielo(['#0d8fc4', '#4fd0e0', '#e6fff4'], (g) => { nube(g, -2.4, 6.6, .7); nube(g, 7.4, 5.4, .8); circ(g, '#fff6c0', 3.2, 6, 1.0); rayos(g, 'rgba(255,255,220,.35)', 3.2, 6, 8, 20); }), 0, -6.1],
      [20.6, 3.2, g => { olas(g, 20.4, 2.4, ['#0e79b8', '#22a2d4', '#7ddcee']); }, 0, -5.1],
      [9, 7.4, g => { barca(g, 0, .5, 2.05, '#fff4dc', '#ff8a1f'); olas(g, 8.4, 1.1, ['#1590c8', '#54c6e6', '#b4f0f6']); }, 4.6, -3.9, -.1],
      [6.6, 5.4, g => templo(g, 0, 0, 1.65, '#ffffff', '#e3262d'), -6, -3.4, .2],
      [5, 1.9, g => [-1.6, 0, 1.6].forEach((x, i) => { P(g, '#ff7a1f', k => { k.moveTo(x - .4, .1); k.quadraticCurveTo(x - .5, .9, x, 1.7); k.quadraticCurveTo(x + .5, .9, x + .4, .1); }); P(g, '#ffd23f', k => { k.moveTo(x - .2, .1); k.quadraticCurveTo(x - .25, .6, x, 1.1); k.quadraticCurveTo(x + .25, .6, x + .2, .1); }, .5); }), -6, -3.2, .2, 5.0],
      [4.6, 3.6, g => { paloma(g, 0, 1.4, 2); }, -.6, -2.4, 0, 3.2],
      [6, 3, g => { casa(g, -1.5, 0, 1.8, 2, '#ffe2c0'); casa(g, 1.4, 0, 1.9, 1.7, '#fff0d8'); casa(g, 0, 0, 1.7, 2.4, '#ffd2a8'); }, -1.2, .7], [2.8, 3.8, g => palma(g, -.2, 0, 1.2), 9.4, -.4, -.2], [3, 1.8, g => arbusto(g, 0, 1), -6.2, 5.2], [2.6, 1.6, g => arbusto(g, 0, .9, '#ffd23f'), 3.6, 5.3]] },
  { n: 'Apocalipsis', suelo: ['#ffe9a8', '#f7c65a'], luz: [0, 6.4, -3.6, '#fff4b0'], camino: [[-9.6, 4.8], [-6.6, 4.9], [-5.6, 2.4], [-2.8, 1.8], [-1.6, 4.6], [1.6, 4.6], [2.8, 1.8], [5.4, 2.4], [2.8, .2], [0, -.6]],
    capas: [
      [...cielo(['#5a7cf0', '#a9a4ff', '#ffd6e8', '#fff6d0'], (g) => { rayos(g, 'rgba(255,255,255,.6)', 0, 4, 12, 28); nube(g, -7.4, 4.6, 1); nube(g, 7.4, 4.6, 1); }), 0, -6.1],
      [14.5, 8.6, g => { [[-5.8, 1.5, 4.2], [5.8, 1.5, 4.2], [-4.1, 1.5, 5.4], [4.1, 1.5, 5.4], [-2.2, 1.7, 6.2], [2.2, 1.7, 6.2]].forEach(([x, w, h]) => torre(g, x, 0, w, h, '#ffd766', '#fff3c4')); torre(g, 0, 0, 2.4, 6.6, '#ffe58c', '#ffffff'); }, 0, -4.9],
      [16.5, 4.6, g => { ['#2f9e4f', '#2f7fd6', '#19b8c4', '#3cb55a', '#d65a7a', '#e3262d', '#f0c030', '#48c8a8', '#ffd23f', '#7ac04a', '#e0527e', '#8a3fc2'].forEach((c, i) => caja(g, c, -8 + i * 1.335, 0, 1.3, .8, .5)); caja(g, '#fff0b0', -8, .8, 16, 1.9); for (let i = 0; i < 16; i++) caja(g, '#fff0b0', -8 + i * 1.03, 2.65, .58, .4, .4); [-5.4, 0, 5.4].forEach(x => { P(g, '#ffffff', k => { k.rect(x - 1.15, 0, 2.3, 2.2); k.moveTo(x + 1.15, 2.2); k.arc(x, 2.2, 1.15, 0, 3.15); }); P(g, grad(g, 3, 0, '#fff', '#ffe27a'), k => { k.rect(x - .8, 0, 1.6, 2); k.moveTo(x + .8, 2); k.arc(x, 2, .8, 0, 3.15); }, 0); }); }, 0, -3.3],
      ...[-1, 1].map(d => [5, 5, g => arbol(g, 0, 0, 1.55, ['#2f9e4f', '#4fc067', '#98e07f'], '#ffd23f'), d * 8.2, -1.5, -d * .2]),
      [3, 1.8, g => arbusto(g, 0, 1.05, '#fff'), 9, 3.6], [3, 1.8, g => arbusto(g, 0, .9, '#ff6f91'), -9.6, 1.6], [2.6, 1.6, g => arbusto(g, 0, .8, '#8a3fc2'), -3.7, 5.6]] }
];
