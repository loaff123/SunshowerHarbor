import {
  T,
  V,
  pi,
  tau,
  group,
  box,
  cyl,
  rod,
  ball,
  ring,
  chunk,
  quad,
  cement,
  metal,
  tide,
  rust,
  wood,
  paint,
  rng,
  sides,
  iron,
} from './model.js';
import { U } from './light.js';
export const H = 1.34,
  west = -5.15,
  north = -5.8;
function slabs(p, x0, z0, x1, z1, n, m, r) {
  const w = (x1 - x0) / n,
    d = (z1 - z0) / m;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++)
      box(
        p,
        cement(r.pick([0xdddcd0, 0xe0dfd4, 0xdbddd1, 0xd8dacf, 0xdedfd6])),
        x0 + (i + 0.5) * w,
        H - 0.105,
        z0 + (j + 0.5) * d,
        w - 0.008,
        0.21,
        d - 0.008,
        0.011
      );
}
function face(p, x, z, w, ry, r, top = H - 0.18) {
  const g = group(p, x, 0, z, ry);
  box(g, tide(0x586862), w / 2, (top - 2.58) / 2, -0.201, w - 0.054, top + 2.58, 0.167);
  const rows = 5,
    step = (top + 2.58) / rows;
  for (let j = 0; j < rows; j++) {
    const n = Math.max(1, Math.round(w / 1.54)),
      len = w / n;
    let left = 0;
    for (let i = 0; i < n; i++) {
      let right = i === n - 1 ? w : len * (i + 1) + r(-0.32, 0.32);
      const c = r.pick([0xabaea3, 0xa7b1a9, 0x98a9a9, 0xa6b6b0, 0xb3b4a8]);
      box(
        g,
        tide(c),
        (left + right) / 2,
        top - step * (j + 0.5),
        -0.135 + r(-0.007, 0.007),
        right - left - 0.01,
        step - 0.009,
        0.26,
        0.015
      );
      left = right;
    }
  }
}
function warning(p, x, z, ry, len) {
  const a = group(p, x, H, z, ry);
  const curb = box(a, paint(0xffbe1c, 44), 0, 0.136, 0, len, 0.156, 0.202, 0.018);
  // UVs hold the distance along the rail (in repeats) and across it.
  const geo = (curb.geometry = curb.geometry.clone()),
    { position, uv } = geo.attributes;
  const count = Math.round(len / 0.43);
  for (let i = 0; i < position.count; i++)
    uv.setXY(i, (position.getX(i) / len + 0.5) * count + 0.29, position.getZ(i));
  for (const s of sides) {
    const cx = (len * 0.5 - 0.173) * s;
    box(a, iron, cx, 0.017, 0, 0.252, 0.03, 0.241, 0.008);
    box(a, rust(0x586563), cx, 0.043, 0, 0.138, 0.05, 0.179, 0.005);
    box(a, rust(0x405057), s * (len * 0.5 - 0.009), 0.136, 0, 0.021, 0.15, 0.193, 0.009);
    for (let d of sides) {
      const k = cx + 0.092 * d;
      cyl(a, metal(0xb8bcae), k, 0.033, 0, 0.026, 0.007, 0.026, 12);
      cyl(a, iron, k, 0.042, 0, 0.018, 0.013, 0.018, 6);
    }
    cyl(a, rust(0x4a5655), cx, 0.215, 0, 0.026, 0.004, 0.025, 16);
    cyl(a, metal(0xaeab93), cx, 0.218, 0, 0.016, 0.004, 0.016, 6);
    box(a, iron, cx, 0.22, 0, 0.023, 0.001, 0.003).rotation.y = s * 0.349;
  }
}
// Rasterise the waterline of the four-legged blocks once. Each tapered limb
// is swept by shallow overlapping circles through the crest/trough band. This
// gives the foam a distance field to follow, including the little inlets.
function foreshore() {
  const w = 256,
    h = 512;
  const data = new Uint8Array(w * h);
  data.fill(255);
  function limb(start, end, sc) {
    for (let i = 0; i <= 8; i++) {
      const q = i / 8,
        pt = start.clone().lerp(end, q);
      const radius = sc * (0.287 - 0.118 * q),
        y = Math.max(0, Math.abs(pt.y) - 0.113);
      if (y >= radius) continue;
      const r = Math.sqrt(radius * radius - y * y);
      const cx = ((pt.x - 6.8) * w) / 5.2 - 0.5,
        cz = ((pt.z + 5.8) * h) / 11.5 - 0.5;
      const d = r + 0.867;
      const a = Math.max(0, Math.ceil(cx - (d * w) / 5.2)),
        b = Math.min(w - 1, Math.floor(cx + (d * w) / 5.2));
      const c = Math.max(0, Math.ceil(cz - (d * h) / 11.5)),
        e = Math.min(h - 1, Math.floor(cz + (d * h) / 11.5));
      for (let z = c; z <= e; z++) {
        const z2 = (((z - cz) * 11.5) / h) ** 2;
        for (let x = a; x <= b; x++) {
          const off = x + w * z;
          const diff = Math.sqrt((((x - cx) * 5.2) / w) ** 2 + z2) - r;
          const n = 255 * Math.max(0, diff / 0.864);
          if (n < data[off]) data[off] = n;
        }
      }
    }
  }
  const map = new T.DataTexture(data, w, h, T.RedFormat);
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearFilter;
  map.needsUpdate = true;
  U.rocks = { value: map };
  return limb;
}
function pier(p, r) {
  const limb = foreshore();
  const a = group(p, 9.17, 0, 0);
  box(a, tide(0x83928f), 0, -0.8, -2.23, 1.6, 3.52, 7.35, 0.08);
  for (let j = 0; j < 5; j++) box(a, cement(0xd6d6c9), 0, 1.125, -5.06 + 1.48 * j, 1.66, 0.35, 1.469, 0.032);
  box(a, tide(0xacb3ac), 0.694, 1.48, -2.46, 0.284, 0.46, 6.95, 0.024);
  cyl(a, tide(0xa2afac), 0, -0.78, 1.7, 1.54, 3.72, 1.48, 48);
  cyl(a, cement(0xd1d3c6), 0, 1.205, 1.7, 1.52, 0.36, 1.52, 48);
  function tetra(x, y, z, sc) {
    let g = group(a, x, y, z, r(0, 6.28));
    g.scale.setScalar(sc);
    g.rotation.x = r(0.18, 2.6);
    g.rotation.z = r(0.15, 1);
    g.updateWorldMatrix(true, false);
    const root = V().applyMatrix4(g.matrixWorld);
    let c = cement(r.pick([0xc1c9bd, 0xb1bcb8, 0xc9cdc1, 0xa6b6b5, 0xbcc3b9]));
    chunk(g, c, 0, 0, 0, 0.31, 0.31, 0.31, 1);
    for (let k = 0; k < 4; k++) {
      const dir =
        k === 3 ? V(0, 1, 0) : V(Math.sin((tau * k) / 3) * 0.943, -0.333, Math.cos((tau * k) / 3) * 0.943);
      limb(root, dir.clone().multiplyScalar(0.73).applyMatrix4(g.matrixWorld), sc);
      rod(g, c, [0, 0, 0], dir.clone().multiplyScalar(0.72).toArray(), 0.279, 0.17, 12);
      rod(
        g,
        c,
        dir.clone().multiplyScalar(0.719).toArray(),
        dir.clone().multiplyScalar(0.76).toArray(),
        0.17,
        0.153,
        12
      );
    }
  }
  for (let i = 0; i < 12; i++)
    for (let j = 0; j < 3; j++)
      tetra(
        1.0 + j * 0.51 + r(-0.16, 0.06),
        j === 2 ? r(-0.48, 0.12) : r(-0.15, 0.51),
        -5.25 + i * 0.69 + r(-0.16, 0.19),
        r(0.73, 1.13)
      );
  for (let i = 0; i < 11; i++) tetra(r(-1.04, 1.6), r(-0.4, 0.19), r(2.86, 3.65), r(0.76, 1.15));
}
export function quay(root, updates) {
  const r = rng(192),
    p = group(root);
  const core = tide(0x929f9e);
  box(p, core, 0, -0.704, -9, 23.62, 3.75, 5.81);
  box(p, core, -8.575, -0.704, 1.37, 6.43, 3.75, 14.3);
  box(p, core, -8.575, -1.364, 10.25, 6.44, 2.45, 3.463);
  slabs(p, -12, -12, 12, north, 10, 3, r);
  slabs(p, -12, north, west, 8.5, 3, 7, r);

  face(p, west, north, 12 - west, 0, r);
  face(p, west, 8.5, 8.5 - north, pi / 2, r);
  face(p, -12, 8.5, 6.85, 0, r);
  face(p, 12, north, 12 + north, pi / 2, r);
  face(p, -12, -12, 20.5, -pi / 2, r);
  face(p, 12, -12, 24, pi, r);
  for (const [x, len] of [
    [-3.19, 2.38],
    [0.738, 1.69],
    [3.387, 1.904],
    [6.78, 1.506],
    [10.99, 1.35],
  ])
    warning(p, x, north - 0.23, 0, len);
  for (const [z, len] of [
    [-3.922, 1.231],
    [0.501, 1.43],
    [5.356, 1.58],
  ])
    warning(p, west - 0.25, z, pi / 2, len);
  // Parallel slipway with a solid triangular return
  const start = -11.94,
    run = 6.82,
    slope = 1.29 / run;
  let slip = group(p, start, H - 0.012, 10.25);
  slip.rotation.z = -Math.atan(slope);
  const length = Math.hypot(run, 1.29);
  box(slip, cement(0xc3c7bb), length / 2, -0.23, 0, length, 0.46, 3.49, 0.017);
  const sleepers = [0x8b6549, 0x9a704e, 0x735a46, 0x8e6a4c],
    clip = rust(0x6d6659);
  for (let j = 0; j < 17; j++) {
    const x = 0.22 + j * 0.405;
    box(slip, wood(sleepers[(j * 11 + (j % 5)) % 4]), x, 0.028, 0, 0.137, 0.055, 3.21, 0.008);
    for (let s of sides) {
      const z = s * 0.83;
      box(slip, clip, x, 0.058, z, 0.122, 0.014, 0.219);
      for (let d of sides) cyl(slip, clip, x, 0.074, z + d * 0.08, 0.015, 0.019, 0.015, 6);
      cyl(slip, iron, x, 0.057, s * 1.458, 0.021, 0.008, 0.021, 8);
    }
  }
  for (let s of sides) {
    box(slip, rust(0x717970), length * 0.49, 0.063, s * 0.83, length * 0.99, 0.061, 0.068, 0.006);
    box(slip, rust(0x94988c), length * 0.49, 0.091, s * 0.83, length * 0.99, 0.018, 0.083, 0.005);
  }
  for (let j = 0; j < 10; j++) {
    let x = start + ((j + 0.5) * run) / 10,
      h = H - (x - start) * slope - 0.116;
    box(p, core, x, (h - 2.58) / 2, 10.25, run / 10 + 0.003, h + 2.58, 3.47);
    cyl(p, rust(0x754633), x, h - 0.29, 11.993, 0.055, 0.034, 0.05, 8).rotation.x = pi / 2;
  }
  box(p, core, -11.94, -0.835, 10.25, 0.115, 3.453, 3.5);
  // Shuttered slipway wall. Each casting has a different aggregate tone;
  // the vertical seams stop at the sloping underside of the concrete cap.
  const cut = group(p, 0, 0, 12),
    colors = [0x889896, 0x8a9d9b, 0xa2aeaa, 0xa5b2a9, 0x99a8a5, 0x9caeaa];
  const edge = (x) => H - 0.018 - (x - start) * slope - 0.464;
  const speck = rng(721);
  for (let i = 0; i < 6; i++) {
    const x0 = start + (i * run) / 6 + 0.007,
      x1 = start + ((i + 1) * run) / 6 - 0.007;
    const m = tide(colors[i]);
    quad(cut, m, [x0, -2.58, 0.004], [x1, -2.58, 0.004], [x1, edge(x1), 0.004], [x0, edge(x0), 0.004]);
    if (i !== 0)
      box(cut, 0x6d8582, x0 - 0.007, (edge(x0) - 2.576) / 2, -0.002, 0.014, 2.576 + edge(x0), 0.01);
    // Cone holes left by form ties
    for (let x of [x0 + 0.159, x1 - 0.16])
      for (let j = 0; j < 3; j++) {
        const y = edge(x) - 0.177 - j * 0.822;
        if (y < -2.47) continue;
        cyl(cut, tide(0x677976), x, y, 0.004, 0.027, 0.005, 0.023, 12).rotation.x = pi / 2;
      }
  }
  for (let i = 0; i < 10; i++) {
    const x = start + ((i + 0.5) * run) / 10,
      y = edge(x) + 0.073;
    const c = rust(i % 3 ? 0x967156 : 0x89503a);
    cyl(cut, c, x, y, -0.003, 0.072, 0.009, 0.084, 14).rotation.x = pi / 2;
    for (let j = -1; j <= 1; j++) {
      const a = x + speck(0.018, 0.036) * j,
        s = speck(0.031, 0.225);
      quad(
        cut,
        c,
        [a - 0.009, y - s, 0.007],
        [a + 0.003, y - s, 0.007],
        [a + 0.016, y - 0.046, 0.007],
        [a - 0.014, y - 0.041, 0.007]
      );
    }
  }
  for (let x of [-11.441, -9.773]) {
    const y = edge(x) - 0.22;
    box(cut, rust(0x704333), x, y, 0.019, 0.183, 0.225, 0.029, 0.014);
    ring(cut, rust(0x633b2b), x, y, 0.073, 0.069, 0.022, 0, pi / 2, 17);
    ring(cut, rust(0x89543a), x, y - 0.136, 0.099, 0.126, 0.025, -0.246);
    for (let s of sides) ball(cut, iron, x + s * 0.057, y + 0.072, 0.039, 0.022);
  }
  for (let j = 0; j < 49; j++) {
    const x = speck(-11.873, -9.613),
      y = 0.065 - speck(0.011, 0.174) + 0.043 * Math.sin(x * 17),
      rr = speck(0.009, 0.035);
    if (y + 0.07 > edge(x)) continue;
    const c = speck.pick([0xdedccc, 0xbec6a6, 0x838d6f]);
    cyl(cut, c, x, y, 0.01, rr, rr, rr * 0.667, 6).rotation.x = pi / 2;
  }
  // Embed each support in its tread, keeping the two top faces apart.
  const treadThickness = 0.15;
  for (let i = 0; i < 5; i++) {
    const x = west + 0.165 + 0.33 * i,
      h = H - 0.186 * (i + 1),
      supportTop = h - treadThickness + 0.03;
    box(p, tide(0xc0c3b6), x, (supportTop - 2.56) * 0.5, 2.57, 0.331, supportTop + 2.56, 2.22, 0.017);
    box(p, cement(0xe0e0d4), x, h - treadThickness / 2, 2.57, 0.335, treadThickness, 2.235, 0.013);
  }
  box(p, tide(0x8d9f9e), -2.94, -1.15, 2.57, 1.129, 2.765, 2.28, 0.015);
  box(p, cement(0xced2cf), -2.94, 0.3, 2.57, 1.155, 0.17, 2.32, 0.024);
  pier(p, r);
}
