/* Carga las figuras esculpidas (modelos/*.js) */
import * as T from 'three';
const mats = {}, listas = {};
export const matFigura = (r = .62) => mats[r] ??= new T.MeshStandardMaterial({ vertexColors: true, roughness: r, metalness: 0 });
export async function geometria(n) {
  return listas[n] ??= import(`../modelos/${n}.js`).then(({ default: s }) => {
    const b = Uint8Array.from(atob(s), c => c.charCodeAt(0)), v = new DataView(b.buffer), N = v.getUint32(0, true), M = v.getUint32(4, true), e = v.getFloat32(8, true), g = new T.BufferGeometry(), p = new Float32Array(N * 3), q = new Float32Array(N * 3), c = new Float32Array(N * 3); let o = 16;
    for (let i = 0; i < N * 3; i++, o += 2) p[i] = v.getInt16(o, true) / 32767 * e; for (let i = 0; i < N * 3; i++) q[i] = v.getInt8(o++) / 127; for (let i = 0; i < N * 3; i++) c[i] = Math.pow(v.getUint8(o++) / 255, 2); if (o % 2) o++;
    const id = N > 65535 ? new Uint32Array(M) : new Uint16Array(M); for (let i = 0; i < M; i++) { id[i] = N > 65535 ? v.getUint32(o, true) : v.getUint16(o, true); o += N > 65535 ? 4 : 2; }
    g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(q, 3)); g.setAttribute('color', new T.BufferAttribute(c, 3)); g.setIndex(new T.BufferAttribute(id, 1)); return g;
  });
}
export async function carga(n, r) { const m = new T.Mesh(await geometria(n), matFigura(r)); m.castShadow = m.receiveShadow = true; m.name = n; return m; }
