/* Esculpe figuras en 3D con matemáticas (SDF + surface nets) y las guarda en modelos/.
   Uso: node herramientas/esculpir.mjs [nombre ...] */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const aqui = path.dirname(fileURLToPath(import.meta.url));
const { MeshoptSimplifier: SIM } = await import(process.env.MESHOPT || 'meshoptimizer'); await SIM.ready;
const { hypot, sin, cos, min, max, abs, sqrt, atan2, PI, floor } = Math;
const hex = h => [1, 3, 5].map(i => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2));
const mix = (a, b, t) => a + (b - a) * t, cl = (x, a = 0, b = 1) => min(b, max(a, x));
const h3 = (x, y, z) => { let n = sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return n - floor(n); };
const ruido = (x, y, z) => { const X = floor(x), Y = floor(y), Z = floor(z), f = t => t * t * (3 - 2 * t), a = f(x - X), b = f(y - Y), c = f(z - Z); let r = 0; for (let i = 0; i < 8; i++) { const p = i & 1, q = i >> 1 & 1, s = i >> 2; r += h3(X + p, Y + q, Z + s) * (p ? a : 1 - a) * (q ? b : 1 - b) * (s ? c : 1 - c); } return r * 2 - 1; };
/* piezas: cada una {d:(x,y,z)=>dist, c:color, k:suavidad, r:rugosidad opcional} */
const E = (x, y, z, a, b, c, col, k = .04, rot) => ({ d: (X, Y, Z) => { X -= x; Y -= y; Z -= z; if (rot) [X, Y, Z] = gira(X, Y, Z, rot); const q = hypot(X / a, Y / b, Z / c), w = hypot(X / (a * a), Y / (b * b), Z / (c * c)); return w < 1e-9 ? -min(a, b, c) : q * (q - 1) / w; }, c: hex(col), k });
const gira = (x, y, z, [a = 0, b = 0, c = 0]) => { let t; if (c) { t = x * cos(c) + y * sin(c); y = -x * sin(c) + y * cos(c); x = t; } if (a) { t = y * cos(a) + z * sin(a); z = -y * sin(a) + z * cos(a); y = t; } if (b) { t = x * cos(b) - z * sin(b); z = x * sin(b) + z * cos(b); x = t; } return [x, y, z]; };
const C = (p, q, r1, r2, col, k = .04) => { const [ax, ay, az] = p, bx = q[0] - ax, by = q[1] - ay, bz = q[2] - az, bb = bx * bx + by * by + bz * bz; return { d: (x, y, z) => { const X = x - ax, Y = y - ay, Z = z - az, t = cl((X * bx + Y * by + Z * bz) / bb); return hypot(X - bx * t, Y - by * t, Z - bz * t) - mix(r1, r2, t); }, c: hex(col), k }; };
const B = (x, y, z, a, b, c, r, col, k = .01, rot) => ({ d: (X, Y, Z) => { X -= x; Y -= y; Z -= z; if (rot) [X, Y, Z] = gira(X, Y, Z, rot); const u = abs(X) - a + r, v = abs(Y) - b + r, w = abs(Z) - c + r; return hypot(max(u, 0), max(v, 0), max(w, 0)) + min(max(u, v, w), 0) - r; }, c: hex(col), k });
const T = (x, y, z, R, r, col, k = .01, rot, ey = 1) => ({ d: (X, Y, Z) => { X -= x; Y -= y; Z -= z; if (rot) [X, Y, Z] = gira(X, Y, Z, rot); return hypot(hypot(X, Z) - R, Y / ey) - r; }, c: hex(col), k });
const F = (d, col, k = .03) => ({ d, c: hex(col), k });
const arruga = (p, amp, f) => ({ ...p, d: (x, y, z) => p.d(x, y, z) + amp * ruido(x * f, y * f, z * f) });
const espejo = p => ({ ...p, d: (x, y, z) => p.d(abs(x), y, z) });

function malla(piezas, caja, vox, metaTri) {
  const [x0, y0, z0, x1, y1, z1] = caja, nx = Math.ceil((x1 - x0) / vox) + 1, ny = Math.ceil((y1 - y0) / vox) + 1, nz = Math.ceil((z1 - z0) / vox) + 1;
  const D = (x, y, z) => { let d = 9; for (const p of piezas) { const e = p.d(x, y, z); if (p.resta) { d = max(d, -e); continue; } if (p.k > 0 && d < 9) { const h = max(p.k - abs(d - e), 0) / p.k; d = min(d, e) - h * h * p.k * .25; } else d = min(d, e); } return d; };
  const color = (x, y, z) => { let r = 0, g = 0, b = 0, w = 0; for (const p of piezas) { if (p.resta) continue; const e = Math.exp(-max(p.d(x, y, z), -.002) * 190); r += p.c[0] * e; g += p.c[1] * e; b += p.c[2] * e; w += e; } w ||= 1; return [r / w, g / w, b / w]; };
  const G = new Float32Array(nx * ny * nz), I = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) G[I(i, j, k)] = D(x0 + i * vox, y0 + j * vox, z0 + k * vox);
  const vi = new Int32Array(G.length).fill(-1), P = [], id = [];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let sx = 0, sy = 0, sz = 0, n = 0; const v = []; for (let c = 0; c < 8; c++) v.push(G[I(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))]);
    for (const [a, b] of [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]) if (v[a] < 0 !== v[b] < 0) { const t = v[a] / (v[a] - v[b]); sx += mix(a & 1, b & 1, t); sy += mix(a >> 1 & 1, b >> 1 & 1, t); sz += mix(a >> 2, b >> 2, t); n++; }
    if (n) { vi[I(i, j, k)] = P.length / 3; P.push(x0 + (i + sx / n) * vox, y0 + (j + sy / n) * vox, z0 + (k + sz / n) * vox); }
  }
  const q = (a, b, c, d, f) => f ? id.push(a, b, c, a, c, d) : id.push(a, c, b, a, d, c);
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = G[I(i, j, k)] < 0;
    if (s !== G[I(i + 1, j, k)] < 0) q(vi[I(i, j - 1, k - 1)], vi[I(i, j, k - 1)], vi[I(i, j, k)], vi[I(i, j - 1, k)], s);
    if (s !== G[I(i, j + 1, k)] < 0) q(vi[I(i - 1, j, k - 1)], vi[I(i - 1, j, k)], vi[I(i, j, k)], vi[I(i, j, k - 1)], s);
    if (s !== G[I(i, j, k + 1)] < 0) q(vi[I(i - 1, j - 1, k)], vi[I(i, j - 1, k)], vi[I(i, j, k)], vi[I(i - 1, j, k)], s);
  }
  const pos = new Float32Array(P), nor = new Float32Array(P.length), col = new Float32Array(P.length), h = vox * .6;
  for (let i = 0; i < P.length; i += 3) {
    let [x, y, z] = [P[i], P[i + 1], P[i + 2]], a = D(x + h, y, z) - D(x - h, y, z), b = D(x, y + h, z) - D(x, y - h, z), c = D(x, y, z + h) - D(x, y, z - h); const l = hypot(a, b, c) || 1; a /= l; b /= l; c /= l; nor.set([a, b, c], i);
    let ao = 0; for (const s of [.03, .07, .14, .26]) ao += max(0, s - D(x + a * s, y + b * s, z + c * s)) / s; const o = cl(1 - ao * .22, .3, 1), k = color(x, y, z); col.set(k.map(v => v * o), i);
  }
  let ind = new Uint32Array(id); if (ind.length / 3 > metaTri) { const at = new Float32Array(pos.length); for (let i = 0; i < at.length; i++)at[i] = Math.sqrt(col[i]); ind = SIM.simplifyWithAttributes(ind, pos, 3, at, 3, [1.2, 1.2, 1.2], null, metaTri * 3, .02)[0]; }
  const mapa = new Map(), op = [], on = [], oc = [], oi = []; for (const v of ind) { let m = mapa.get(v); if (m === undefined) { m = mapa.size; mapa.set(v, m); for (let c = 0; c < 3; c++) { op.push(pos[v * 3 + c]); on.push(nor[v * 3 + c]); oc.push(col[v * 3 + c]); } } oi.push(m); }
  return { op, on, oc, oi };
}
function guarda(nombre, m) {
  let e = 0; m.op.forEach(v => e = max(e, abs(v))); const n = m.op.length / 3, b = Buffer.alloc(16 + n * 6 + (n * 3 + 1 & ~1) + n * 3 + 1 + (n > 65535 ? 4 : 2) * m.oi.length + 8); let o = 0;
  b.writeUInt32LE(n, 0); b.writeUInt32LE(m.oi.length, 4); b.writeFloatLE(e, 8); o = 16;
  m.op.forEach(v => { b.writeInt16LE(Math.round(v / e * 32767), o); o += 2; }); if (n * 3 % 2) { b.writeInt16LE(0, o); }
  o = 16 + n * 6; m.on.forEach(v => b.writeInt8(Math.round(cl(v, -1, 1) * 127), o++)); m.oc.forEach(v => b.writeUInt8(Math.round(sqrt(cl(v)) * 255), o++)); if (o % 2) o++;
  m.oi.forEach(v => { if (n > 65535) { b.writeUInt32LE(v, o); o += 4; } else { b.writeUInt16LE(v, o); o += 2; } });
  fs.writeFileSync(path.join(aqui, '../modelos', nombre + '.js'), `export default "${b.subarray(0, o).toString('base64')}";\n`); console.log(nombre, 'vértices', n, 'triángulos', m.oi.length / 3, Math.round(o / 1024) + ' KB');
}

/* ---------- Personas (2 de alto, mirando a +z) ---------- */
function gente(o) {
  const { t, t2, t3 = t2, piel = '#d9a47c', pelo = '#2b1a10', barba, velo, corona, cosa, mujer, largo } = o, P = [];
  const tun = (g, r0, col, y0, y1, k = .03, abre = 0) => F((x, y, z) => { const v = cl((y - y0) / (y1 - y0)), a = atan2(x, z), pl = 1 - v * .85, R = mix(r0, .2, Math.pow(v, .8)) + g + .02 * pl * sin(a * 9 + sin(y * 5) * .5) + .013 * pl * sin(a * 17 + y * 3), zz = z * 1.18; let d = (hypot(x, zz) - R) * .78; d = max(d, y0 - y, y - y1); if (abre) d = max(d, (abre * (.55 + (1 - v) * .5) - abs(x)) * (z > 0 ? 1 : 0) - (z > 0 ? 0 : 9)); return d; }, col, k);
  P.push(tun(0, .4, t2, .03, 1.42)); P.push(tun(.035, .44, t, .09, 1.44, .012, .11));
  P.push(E(0, 1.33, 0, .3, .15, .19, t, .09));
  P.push(F((x, y, z) => { const a = atan2(x, z), R = .305 + .006 * sin(a * 24); return hypot(max(0, abs(hypot(x, z * 1.15) - R) - .012), max(0, abs(y - .92 - .012 * sin(a * 2)) - .035)) - .012; }, t3, .008)); P.push(C([.07, .9, .29], [.1, .55, .37], .022, .03, t3, .01));
  // brazos
  P.push(C([.27, 1.32, 0], [.4, 1.02, .06], .1, .115, t, .06), C([.4, 1.02, .06], [.45, .9, .24], .105, .14, t, .05), C([.45, .92, .22], [.46, .93, .34], .05, .045, piel, .02), E(.46, .94, .38, .055, .06, .06, piel, .02));
  P.push(C([-.27, 1.32, 0], [-.4, 1.02, .05], .1, .115, t, .06), C([-.4, 1.02, .05], [-.31, .97, .27], .105, .13, t, .05), C([-.31, .98, .26], [-.23, .99, .35], .05, .045, piel, .02), E(-.2, 1, .37, .055, .055, .055, piel, .02));
  P.push(E(.13, .035, .3, .07, .05, .12, '#6b4326', .01), E(-.13, .035, .3, .07, .05, .12, '#6b4326', .01));
  // cabeza
  P.push(C([0, 1.4, 0], [0, 1.52, .02], .085, .08, piel, .04), E(0, 1.68, .02, .165, .205, .18, piel, .03), E(0, 1.585, .06, .115, .09, .12, piel, .05));
  P.push(E(0, 1.675, .205, .024, .05, .035, piel, .03), E(0, 1.645, .22, .033, .024, .028, piel, .02)); P.push(espejo(E(.165, 1.67, .01, .025, .045, .03, piel, .02)));
  P.push(espejo(E(.068, 1.705, .172, .034, .023, .02, '#f4efe6', .004)), espejo(E(.066, 1.703, .19, .016, .018, .01, '#241208', .002))); P.push(espejo(C([.036, 1.768, .183], [.108, 1.757, .155], .011, .008, barba || pelo, .008)));
  P.push(espejo(C([0, 1.574, .186], [.05, 1.588, .165], .011, .007, mujer ? '#a8473c' : '#9a5a45', .008)));
  const h = (p, a = .012, f = 1) => ({ ...p, d: (x, y, z) => p.d(x, y, z) + a * sin((atan2(x, z) * 22 + y * 14) * f) * .6 + a * .6 * ruido(x * 26, y * 9, z * 26) });
  if (barba) { P.push(h(E(0, 1.535, .1, .13, .15 + (largo || 0), .11, barba, .03))); P.push(h(espejo(E(.11, 1.62, .07, .05, .1, .09, barba, .03)))); P.push(espejo(C([.01, 1.605, .2], [.075, 1.585, .17], .017, .01, barba, .01))); P.push(espejo(C([0, 1.568, .212], [.042, 1.58, .196], .009, .006, '#a85a48', .003))); }
  if (velo) { P.push(F((x, y, z) => { const e = hypot(x / .215, (y - 1.72) / .22, (z + .025) / .225), cap = (e - 1) * .2; const v = cl((1.75 - y) / .75), a = atan2(x, z + .02), R = mix(.2, .3, v) + .014 * sin(a * 12 + y * 4) * v, tela = max((hypot(x, (z + .03) * 1.05) - R) * .8, 1.12 - y, y - 1.74), d = min(cap, tela); return max(d, -max(hypot(x / .15, (y - 1.64) / .185) - 1, -z) * .15, -(hypot(x, y - 1.3, z - .28) - .2)); }, velo, .02)); if (o.cinta) P.push({ ...T(0, 1.8, -.02, .195, .018, o.cinta, .006, [-.12, 0, 0]) }); }
  else { P.push(h(E(0, 1.745, -.03, .188, .185, .19, pelo, .02), .014)); P.push(h(espejo(E(.15, 1.66, -.05, .05, .13, .11, pelo, .03)), .012)); if (mujer) P.push(h(E(0, 1.45, -.13, .19, .34, .09, pelo, .05), .014)); P.push({ ...F((x, y, z) => hypot(x / .15, (y - 1.665) / .13, (z - .2) / .14) - 1, piel), resta: 0, d: () => 9 }); }
  if (corona) { P.push(F((x, y, z) => { const a = atan2(x, z), R = hypot(x, z + .02), alto = 1.885 + .05 * abs(sin(a * 3.5)); return max(abs(R - .178) - .014, 1.81 - y, y - alto) * .8; }, '#e0a92a', .004)); for (let i = 0; i < 7; i++) { const a = i * 2 * PI / 7; P.push(E(sin(a) * .19, 1.84, cos(a) * .19 - .02, .017, .017, .017, i % 2 ? '#c01f38' : '#1f6fd0', .003)); } }
  const X = .47, Z = .42;
  ({
    baston() { P.push(arruga(C([X, .02, Z], [X, 1.72, Z - .02], .028, .032, '#7a4a26', .004), .006, 18), { ...F((x, y, z) => { const px = x - X + .09, py = y - 1.72, a = atan2(py, px); return a < -2.2 ? 9 : hypot(hypot(px, py) - .09, z - Z + .02) - .03; }, '#7a4a26', .01) }); },
    honda() { P.push(C([X, .92, Z], [X + .03, .45, Z], .012, .012, '#8a5c34', .003), C([X, .92, Z], [X - .04, .46, Z + .01], .012, .012, '#8a5c34', .003), E(X, .42, Z, .06, .045, .05, '#8b8f96', .006)); },
    trigo() { for (let i = 0; i < 9; i++) { const a = (i - 4) * .07, b = (i % 3 - 1) * .06; P.push(C([X, .8, Z], [X + a * 1.3, 1.32 + (i % 2) * .06, Z + b], .009, .009, '#c89432', .002)); P.push(arruga(E(X + a * 1.5, 1.42 + (i % 2) * .06, Z + b * 1.2, .03, .085, .03, '#e8b94a', .004), .012, 40)); } P.push(C([X - .06, .93, Z], [X + .06, .93, Z], .04, .04, '#a5722a', .01)); },
    cetro() { P.push(C([X, .5, Z], [X, 1.5, Z], .02, .02, '#d9a62c', .003), E(X, 1.56, Z, .06, .06, .06, '#d9a62c', .01), E(X, 1.65, Z, .04, .05, .04, '#b0203a', .004)); },
    rollo() { P.push(C([X - .02, .72, Z + .02], [X - .02, 1.22, Z + .02], .065, .065, '#ecd9ae', .004), C([X - .02, .64, Z + .02], [X - .02, 1.3, Z + .02], .022, .022, '#7a4a26', .004), T(X - .02, .97, Z + .02, .066, .013, '#b0203a', .002)); },
    pescado() { P.push(E(X, .7, Z, .075, .19, .05, '#8fb4c9', .01), E(X, .49, Z, .07, .05, .02, '#5f8ea8', .03), E(X + .03, .8, Z + .045, .014, .014, .01, '#141414', .002), C([X, .85, Z], [X, .98, Z], .01, .01, '#8a5c34', .003)); },
    lampara() { P.push(E(X, 1.02, Z + .02, .12, .05, .085, '#b8763a', .02), C([X + .08, 1.03, Z + .04], [X + .16, 1.05, Z + .08], .03, .025, '#b8763a', .02), E(X + .17, 1.13, Z + .09, .026, .065, .026, '#ffcf5a', .006)); },
    maqueta() { P.push(E(X, 1.0, Z + .02, .2, .075, .09, '#a8683a', .01), B(X, 1.09, Z + .02, .11, .05, .055, .01, '#c98d52', .004), B(X, 1.16, Z + .02, .13, .02, .07, .01, '#8a3a26', .004)); },
    espada() { P.push(C([-.05, .1, .42], [-.05, .98, .42], .03, .035, '#b9c2cc', .003), B(-.05, 1.02, .42, .13, .025, .03, .012, '#c99a2e', .004)); }
  })[cosa]?.();
  return [P, [-.72, -.02, -.5, .78, 2.02, .72], .0165, 9000];
}
const patas = (l, y, r, col, z = 1) => l.flatMap(([x, zz]) => [C([x, y, zz], [x, .06, zz], r * 1.25, r, col, .05), E(x, .05, zz + .02, r * 1.15, .05, r * 1.35, '#2c211a', .01)]);
const FIG = {
  noe: () => gente({ t: '#3f5f86', t2: '#d8c9a4', t3: '#7a4a26', barba: '#e4ddd0', largo: .06, velo: '#cbb88d', cinta: '#7a4a26', cosa: 'maqueta' }),
  moises: () => gente({ t: '#9c2f24', t2: '#e2cfa4', t3: '#3f2a1a', barba: '#bdb4a6', largo: .1, pelo: '#bdb4a6', cosa: 'baston' }),
  rut: () => gente({ t: '#b9702a', t2: '#ead9b6', t3: '#6e2e1e', velo: '#d8a94e', mujer: 1, cosa: 'trigo' }),
  david: () => gente({ t: '#4d7440', t2: '#e2cfa4', t3: '#7a4a26', pelo: '#7a3a1a', cosa: 'honda' }),
  ester: () => gente({ t: '#64308c', t2: '#e6c56a', t3: '#d9a62c', pelo: '#1c100a', corona: 1, mujer: 1, cosa: 'cetro' }),
  daniel: () => gente({ t: '#1f6e72', t2: '#e6dcc0', t3: '#c99a2e', piel: '#b0764c', pelo: '#1c100a', barba: '#1c100a', cosa: 'rollo' }),
  maria: () => gente({ t: '#a8445c', t2: '#f0dcd2', t3: '#7a2a3e', velo: '#eadfd4', mujer: 1, cosa: 'lampara' }),
  pedro: () => gente({ t: '#35508a', t2: '#d9c7a0', t3: '#5a3a22', pelo: '#55341d', barba: '#55341d', cosa: 'pescado' }),
  oveja: () => { const P = [], w = '#efe6d4', n = '#3a2c24'; P.push(...patas([[.13, .24], [-.13, .24], [.13, -.24], [-.13, -.24]], .34, .035, n)); const l = p => ({ ...p, d: (x, y, z) => p.d(x, y, z) - .03 * abs(ruido(x * 13, y * 13, z * 13)) - .012 * ruido(x * 30, y * 30, z * 30) }); P.push(l(E(0, .5, 0, .24, .22, .38, w, .06)), l(E(0, .7, .36, .13, .12, .13, w, .08)), l(E(0, .55, -.38, .07, .07, .07, w, .05))); P.push(E(0, .68, .5, .085, .095, .14, n, .03), espejo(E(.13, .71, .43, .07, .025, .035, n, .02)), espejo(E(.06, .72, .565, .014, .016, .012, '#f0e8da', .003))); return [P, [-.36, -.02, -.54, .36, .92, .7], .0155, 5200]; },
  leon: () => { const c = '#c98f45', m = '#6e3a18', P = []; P.push(E(0, .42, -.1, .26, .26, .52, c, .1), E(0, .5, .26, .27, .33, .27, c, .1)); P.push(C([.17, .3, .3], [.17, .07, .66], .1, .08, c, .06), C([-.17, .3, .3], [-.17, .07, .66], .1, .08, c, .06), E(.17, .07, .72, .1, .07, .12, c, .03), E(-.17, .07, .72, .1, .07, .12, c, .03), espejo(E(.25, .22, -.4, .15, .2, .22, c, .08)), espejo(E(.28, .06, -.22, .09, .06, .18, c, .04))); const M = p => ({ ...p, d: (x, y, z) => p.d(x, y, z) - .045 * ruido(x * 11, y * 5, z * 11) - .02 * sin(atan2(x, y - .9) * 26) * cl(.8 - z) }); P.push(M(E(0, .84, .36, .4, .42, .28, m, .05)), M(E(0, .55, .38, .26, .28, .2, m, .08))); P.push(E(0, .9, .55, .22, .23, .2, c, .04), E(0, .83, .72, .13, .1, .12, '#e6c08a', .05), E(0, .755, .7, .09, .05, .1, '#e6c08a', .03), E(0, .895, .82, .05, .03, .03, '#2a1610', .015), espejo(E(.09, .96, .705, .026, .024, .02, '#1a0f08', .004)), espejo(E(.2, 1.12, .42, .07, .08, .045, c, .03)), C([0, .72, .8], [0, .8, .81], .008, .008, '#2a1610', .004)); P.push(C([.12, .35, -.58], [.5, .12, -.62], .045, .035, c, .04), C([.5, .12, -.62], [.62, .12, -.25], .035, .03, c, .04), E(.63, .12, -.16, .06, .07, .12, m, .03)); return [P, [-.52, -.02, -.8, .76, 1.36, .92], .02, 7500]; },
  jirafa: () => { const c = '#d9a850', P = [], v = (x, y, z) => { }; P.push(...patas([[.12, .26], [-.12, .26], [.12, -.26], [-.12, -.26]], .85, .04, c)); P.push(E(0, .98, 0, .19, .22, .4, c, .08), C([0, 1.05, .3], [0, 2, .62], .13, .075, c, .1), E(0, 2.08, .72, .085, .09, .17, c, .05), E(0, 2.03, .86, .06, .055, .08, '#c49658', .04), espejo(C([.04, 2.14, .66], [.05, 2.26, .64], .018, .02, '#6b3a1a', .01)), espejo(E(.12, 2.12, .62, .07, .025, .035, c, .02)), espejo(E(.075, 2.1, .77, .018, .02, .02, '#1a0f08', .003)), C([0, 1.0, -.4], [0, .62, -.5], .018, .025, '#6b3a1a', .02)); P.push(C([0, 1.2, .25], [0, 2.02, .52], .03, .025, '#7a4420', .03)); return [P, [-.3, -.02, -.62, .3, 2.34, 1.02], .02, 6500, (x, y, z, k) => { if (y < .35 || z > .8) return k; const f = 7.5, X = x * f, Y = y * f, Z = z * f; let a = 9, b = 9; for (let i = -1; i < 2; i++)for (let j = -1; j < 2; j++)for (let l = -1; l < 2; l++) { const p = floor(X) + i, q = floor(Y) + j, r = floor(Z) + l, d = hypot(p + h3(p, q, r) - X, q + h3(q, r, p) - Y, r + h3(r, p, q) - Z); if (d < a) { b = a; a = d; } else if (d < b) b = d; } const t = cl((b - a - .1) * 9); return k.map((c, i) => mix(c, c * [.42, .3, .2][i], t)); }]; },
  elefante: () => { const c = '#87827f', P = []; P.push(...[[.2, .3], [-.2, .3], [.2, -.3], [-.2, -.3]].map(([x, z]) => C([x, .6, z], [x, .08, z], .13, .115, c, .1))); P.push(E(0, .85, -.05, .36, .38, .55, c, .1), E(0, 1.05, .55, .25, .28, .25, c, .1)); P.push(C([0, .98, .75], [0, .6, .92], .11, .075, c, .08), C([0, .6, .92], [0, .3, .9], .075, .055, c, .06), C([0, .3, .9], [0, .22, 1.05], .055, .045, c, .05)); P.push(espejo(E(.34, 1.05, .42, .05, .27, .2, c, .05, [0, .5, .12])), espejo(C([.1, .82, .78], [.15, .66, 1.02], .032, .014, '#f2e8d2', .008)), espejo(E(.17, 1.12, .735, .02, .022, .018, '#17110d', .004)), C([0, .9, -.6], [0, .5, -.66], .022, .02, c, .03)); return [P.map(p => p.c[0] > .5 ? p : arruga(p, .007, 14)), [-.52, -.02, -.76, .52, 1.42, 1.16], .022, 7000]; },
  camello: () => { const c = '#b98a55', P = []; P.push(...patas([[.13, .34], [-.13, .34], [.13, -.32], [-.13, -.32]], .75, .045, c)); P.push(E(0, .92, 0, .24, .24, .5, c, .1), E(0, 1.2, -.05, .15, .2, .2, c, .12), C([0, .95, .42], [0, .85, .68], .13, .09, c, .1), C([0, .85, .68], [0, 1.45, .84], .09, .07, c, .08), E(0, 1.5, .94, .08, .085, .16, c, .05), E(0, 1.46, 1.07, .06, .055, .07, '#c9a070', .03), espejo(E(.08, 1.58, .84, .03, .05, .02, c, .015)), espejo(E(.07, 1.54, .97, .016, .018, .016, '#17110d', .003)), C([0, .95, -.48], [0, .6, -.56], .018, .025, '#6b4326', .02)); P.push(F((x, y, z) => max(abs(hypot(x / .25, (y - .93) / .25, z / .52) - 1) * .22 - .02, abs(z + .05) - .24, .8 - y), '#a02c2c', .01), F((x, y, z) => max(abs(hypot(x / .25, (y - .93) / .25, z / .52) - 1) * .22 - .024, abs(abs(z + .05) - .2) - .02, .8 - y), '#e0b040', .004)); return [P, [-.36, -.02, -.66, .36, 1.7, 1.2], .02, 7000]; },
  burro: () => { const c = '#8a7c6e', P = []; P.push(...patas([[.12, .3], [-.12, .3], [.12, -.3], [-.12, -.3]], .5, .042, c)); P.push(E(0, .66, 0, .2, .2, .42, c, .08), C([0, .75, .34], [0, 1.02, .56], .12, .09, c, .08), E(0, 1.04, .68, .09, .1, .18, c, .05), E(0, .99, .83, .075, .07, .07, '#e2d8c8', .03), espejo(E(.07, 1.26, .55, .035, .15, .03, c, .02, [0, 0, -.2])), espejo(E(.08, 1.08, .74, .016, .02, .018, '#17110d', .003)), C([0, .86, .3], [0, 1.18, .5], .035, .03, '#3a2c24', .02), C([0, .7, -.4], [0, .4, -.5], .02, .03, '#3a2c24', .02)); return [P, [-.32, -.02, -.6, .32, 1.46, .94], .018, 5500]; },
  paloma: () => { const w = '#f7f4ee', P = []; P.push(E(0, .3, 0, .13, .13, .26, w, .05), E(0, .42, .24, .085, .085, .09, w, .06), C([0, .41, .32], [0, .4, .39], .022, .008, '#d98a4a', .006), espejo(E(.06, .44, .285, .012, .012, .012, '#17110d', .002)), E(0, .28, -.36, .11, .02, .17, w, .05)); P.push(espejo(E(.33, .46, -.02, .3, .022, .15, w, .05, [0, .2, .45])), espejo(E(.58, .66, -.12, .24, .016, .1, w, .04, [0, .45, .55]))); return [P, [-.92, .02, -.6, .92, .95, .46], .016, 3500]; },
  ballena: () => { const c = '#3f5f7a', b = '#d7dcd8', P = []; P.push(E(0, .95, .2, .85, .85, 1.5, c, .2), C([0, .9, -1], [0, 1.25, -2.1], .5, .16, c, .4), E(0, .62, .55, .78, .55, 1.15, b, .1), espejo(E(.42, 1.42, -2.35, .5, .07, .26, c, .12, [.25, .5, .2])), espejo(E(1, .5, .45, .5, .08, .26, c, .1, [0, -.5, -.4])), E(0, 1.78, -.5, .06, .16, .26, c, .1), espejo(E(.72, .98, 1.1, .06, .065, .06, '#0f1418', .01)), espejo(E(.7, 1.03, 1.1, .09, .09, .09, c, .06))); P.push(F((x, y, z) => { const L = hypot(x / .87, (y - .95) / .87, (z - .2) / 1.52); return max(abs(L - 1) * .8 - .012, abs(y - .78 - .05 * sin(z * 2)) - .012, .55 - z); }, '#1f3242', .005)); return [P.map(p => p.c[0] > .5 ? { ...p, d: (x, y, z) => p.d(x, y, z) + .014 * sin(x * 34) } : p), [-1.55, -.05, -2.75, 1.55, 2.1, 1.85], .042, 8500]; },
  angel: () => { const [P, , v] = gente({ t: '#f4ecd8', t2: '#fff8e6', t3: '#e0b040', piel: '#d9a37a', pelo: '#c99a52', mujer: 1 }); const pl = (x, y, z) => .014 * sin((x * .8 + y) * 34); P.push(espejo({ ...E(.52, 1.35, -.24, .46, .3, .05, '#fffaf0', .04, [0, .3, .7]), }), espejo(E(.72, 1.05, -.27, .2, .5, .04, '#fffaf0', .05, [0, .3, .25]))); return [P.map((p, i) => i >= P.length - 2 ? { ...p, d: (x, y, z) => p.d(x, y, z) + pl(abs(x), y, z) } : p), [-1.05, -.02, -.5, 1.05, 2.02, .55], .019, 10000]; },
  gigante: () => gente({ t: '#6b4a34', t2: '#8d8f94', t3: '#b98a3a', pelo: '#2a1a12', barba: '#2a1a12', velo: '#a7793a', cosa: 'espada' })
};
const pide = process.argv.slice(2);
for (const n of pide.length ? pide : Object.keys(FIG)) { const [p, caja, vox, tri, tinta] = FIG[n](), m = malla(p, caja, vox, tri); if (tinta) for (let i = 0; i < m.op.length; i += 3) { const k = tinta(m.op[i], m.op[i + 1], m.op[i + 2], [m.oc[i], m.oc[i + 1], m.oc[i + 2]]); m.oc[i] = k[0]; m.oc[i + 1] = k[1]; m.oc[i + 2] = k[2]; } guarda(n, m); }
