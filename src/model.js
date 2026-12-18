// Geometry vocabulary. Coordinates are in metres, +Y is up, the quay faces +Z.
import * as T from 'three';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';
export { T };
export const pi = Math.PI,
  tau = 2 * pi,
  V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  mix = (a, b, t) => a + (b - a) * t;
export function smooth(a, b, x) {
  let t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}
export function rng(s = 101) {
  const r = (a = 0, b = 1) => {
    s = (Math.imul(s, 1664525) + 1013904223) | 0;
    return mix(a, b, (s >>> 0) / 4294967296);
  };
  r.pick = (arr) => arr[Math.floor(r(0, arr.length))];
  return r;
}
export const up = V(0, 1, 0),
  sides = [-1, 1],
  white = 0xfffdf0,
  iron = 0x344a54,
  brass = 0xd79c51;
export const paint = (c, k = 0, alpha = 1, map = null) => ({ c, k, alpha, map });
export const metal = (c) => paint(c, 1),
  cement = (c) => paint(c, 2),
  wood = (c) => paint(c, 3),
  glow = (c) => paint(c, 4),
  glass = (c = 0x93e1eb, a = 0.16) => paint(c, 5, a),
  leaf = (c) => paint(c, 6),
  tide = (c) => paint(c, 7),
  rust = (c) => paint(c, 8),
  rope = (c) => paint(c, 9),
  ceiling = (c) => paint(c, 10),
  rock = (c) => paint(c, 11),
  waterdrop = paint(0xb3fbff, 12, 0.67),
  sail = (c) => paint(c, 13);
export function group(parent, x = 0, y = 0, z = 0, ry = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  g.rotation.y = ry;
  parent?.add(g);
  return g;
}
// 'live' makes an independent island whose rigid transform can be animated after batching.
export function live(parent, x = 0, y = 0, z = 0, ry = 0) {
  const g = group(parent, x, y, z, ry);
  g.userData.island = true;
  return g;
}
const shapes = new Map(),
  defaultMat = new T.MeshBasicMaterial();
function shared(key, f) {
  if (!shapes.has(key)) shapes.set(key, f());
  return shapes.get(key);
}
export function part(p, c, geo, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) {
  const m = new T.Mesh(geo, defaultMat);
  m.position.set(x, y, z);
  m.scale.set(sx, sy, sz);
  m.userData.ink = typeof c === 'object' ? c : paint(c);
  p.add(m);
  return m;
}
export function box(p, c, x, y, z, w, h, d, b = 0) {
  if (!b)
    return part(
      p,
      c,
      shared('cube', () => new T.BoxGeometry()),
      x,
      y,
      z,
      w,
      h,
      d
    );
  return part(
    p,
    c,
    shared('b' + [w, h, d, b], () => new RoundedBoxGeometry(w, h, d, 1, b)),
    x,
    y,
    z
  );
}
export function ball(p, c, x, y, z, w, h = w, d = w, n = 12) {
  return part(
    p,
    c,
    shared('s' + n, () => new T.SphereGeometry(1, n, Math.max(5, Math.floor(n * 0.62)))),
    x,
    y,
    z,
    w,
    h,
    d
  );
}
export function chunk(p, c, x, y, z, w, h = w, d = w, n = 0) {
  return part(
    p,
    c,
    shared('i' + n, () => new T.IcosahedronGeometry(1, n)),
    x,
    y,
    z,
    w,
    h,
    d
  );
}
export function cyl(p, c, x, y, z, r, h, rt = r, n = 16, open = false) {
  const k = rt / r;
  return part(
    p,
    c,
    shared('c' + [n, k, open], () => new T.CylinderGeometry(k, 1, 1, n, 1, open)),
    x,
    y,
    z,
    r,
    h,
    r
  );
}
export function rod(p, c, a, b, r, rt = r, n = 8) {
  let v = V(...b).sub(V(...a)),
    len = v.length();
  if (len < 0.000001) return ball(p, c, ...a, r);
  let m = cyl(
    p,
    c,
    ...V(...a)
      .lerp(V(...b), 0.5)
      .toArray(),
    r,
    len,
    rt,
    n
  );
  m.quaternion.setFromUnitVectors(up, v.normalize());
  return m;
}
export function beam(p, c, a, b, w, d = w, bevel = 0) {
  let v = V(...b).sub(V(...a));
  let m = box(
    p,
    c,
    ...V(...a)
      .lerp(V(...b), 0.5)
      .toArray(),
    w,
    v.length(),
    d,
    bevel
  );
  m.quaternion.setFromUnitVectors(up, v.normalize());
  return m;
}
// Torus defaults to the XY plane. Set rx = PI/2 for a horizontal ring.
export function ring(p, c, x, y, z, r, t, rx = 0, ry = 0, n = 28, s = 8, arc = tau) {
  const k = t / r;
  let m = part(
    p,
    c,
    shared('t' + [k, n, s, arc], () => new T.TorusGeometry(1, k, s, n, arc)),
    x,
    y,
    z,
    r,
    r,
    r
  );
  m.rotation.set(rx, ry, 0);
  return m;
}
export function path(p, c, pts, r = 0.015, steps = 0, n = 6, closed = false) {
  const curve = new T.CatmullRomCurve3(
    pts.map((v) => V(...v)),
    closed
  );
  return part(p, c, new T.TubeGeometry(curve, steps || Math.max(8, pts.length * 3), r, n, closed));
}
export function sag(p, c, a, b, dip, r = 0.012, n = 12) {
  const pts = Array.from({ length: 5 }, (_, i) => [
    mix(a[0], b[0], i / 4),
    mix(a[1], b[1], i / 4) - (dip * i * (4 - i)) / 4,
    mix(a[2], b[2], i / 4),
  ]);
  return path(p, c, pts, r, n);
}
export function geometry(points, indices, uv = null) {
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(points.flat(), 3));
  if (uv) geo.setAttribute('uv', new T.Float32BufferAttribute(uv.flat(), 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
export function quad(p, c, a, b, d, e) {
  return part(
    p,
    c,
    geometry(
      [a, b, d, e],
      [0, 1, 2, 0, 2, 3],
      [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ]
    )
  );
}
export function triangle(p, c, a, b, d) {
  return part(p, c, geometry([a, b, d], [0, 1, 2]));
}
export function sheet(p, c, x, y, z, w, h, ry = 0, rx = 0) {
  const m = part(
    p,
    c,
    shared('plane', () => new T.PlaneGeometry(1, 1)),
    x,
    y,
    z,
    w,
    h,
    1
  );
  m.rotation.order = 'YXZ';
  m.rotation.set(rx, ry, 0);
  return m;
}
// Connect two or more polylines. Each row must have the same number of points.
export function skin(p, c, rows, closed = false, flat = false) {
  const pts = [],
    tri = [],
    uv = [],
    n = rows[0].length,
    h = rows.length;
  for (let i = 0; i < h; i++)
    for (let j = 0; j < n; j++) {
      pts.push(rows[i][j]);
      uv.push([j / (n - 1), i / (h - 1)]);
      if (!i || (!j && !closed)) continue;
      const b = i * n + j,
        a = i * n + ((j + n - 1) % n);
      tri.push(a - n, b - n, b, a - n, b, a);
    }
  let geo = geometry(pts, tri, uv);
  if (flat) {
    geo = geo.toNonIndexed();
    geo.computeVertexNormals();
  }
  return part(p, c, geo);
}
export function revolve(p, c, x, y, z, profile, n = 28) {
  const rows = profile.map(([r, h]) =>
    Array.from({ length: n }, (_, i) => [Math.sin((i * tau) / n) * r, h, Math.cos((i * tau) / n) * r])
  );
  const m = skin(p, c, rows, true);
  m.position.set(x, y, z);
  return m;
}
const maps = new Map();
export function art(id, w, h, draw, lit = false, alpha = 1) {
  if (!maps.has(id)) {
    const cvs = document.createElement('canvas');
    cvs.width = w;
    cvs.height = h;
    // Each print is drawn just once and then read into a WebGL texture.
    // Prefer a CPU backing store so tiny, overlapping translucent paint
    // chips resolve identically across new browser contexts.
    const ctx = cvs.getContext('2d', { willReadFrequently: true });
    draw(ctx, w, h);
    const t = new T.CanvasTexture(cvs);
    t.anisotropy = 8;
    t.name = id;
    maps.set(id, t);
  }
  return paint(0xffffff, lit ? 4 : 0, alpha, maps.get(id));
}
export function text(g, msg, x, y, size, color, max = 1e4, weight = 700, align = 'center', face = '') {
  g.fillStyle = color;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.font = weight + ' ' + size + 'px ' + (face || '"Yu Gothic","Microsoft YaHei","Meiryo",sans-serif');
  g.fillText(msg, x, y, max);
}
export function sign(str, bg, fg, ratio = 4, lit = false) {
  const h = 160,
    w = Math.ceil(160 * ratio);
  return art(
    's' + [str, bg, fg, ratio],
    w,
    h,
    (g) => {
      if (bg) {
        g.fillStyle = bg;
        g.fillRect(0, 0, w, h);
      }
      text(g, str, w / 2, h * 0.51, h * 0.72, fg, w * 0.94);
    },
    lit
  );
}
export function label(p, str, bg, fg, x, y, z, w, h, ry = 0, rx = 0, lit = false) {
  return sheet(p, sign(str, bg, fg, w / h, lit), x, y, z, w, h, ry, rx);
}
export function polar(r, a, y = 0) {
  return [r * Math.sin(a), y, r * Math.cos(a)];
}

// Merge by drawing style, preserving color, surface class and alpha per vertex.
// Only marked nodes retain their transforms. This keeps thousands of small fittings inexpensive.
const colorCache = new Map();
function rgb(c) {
  if (!colorCache.has(c)) colorCache.set(c, new T.Color(c).convertLinearToSRGB());
  return colorCache.get(c);
}
export function batch(root, material) {
  root.updateWorldMatrix(true, true);
  const inv = root.matrixWorld.clone().invert(),
    buckets = new Map(),
    keep = [];
  function collect(child) {
    if (child.userData.island) {
      if (!child.userData.baked) batch(child, material);
      keep.push([child, inv.clone().multiply(child.matrixWorld)]);
      return;
    }
    if (child.userData.direct) {
      keep.push([child, inv.clone().multiply(child.matrixWorld)]);
      return;
    }
    if (child.isMesh) {
      const ink = child.userData.ink;
      const mat = material(ink.map, ink.alpha < 1);
      if (!buckets.has(mat)) buckets.set(mat, []);
      buckets.get(mat).push(child);
    }
    child.children.forEach(collect);
  }
  root.children.forEach(collect);
  for (const [mat, list] of buckets) {
    let count = 0,
      nt = 0;
    for (const m of list) {
      const g = m.geometry;
      count += g.attributes.position.count;
      nt += g.index?.count ?? g.attributes.position.count;
    }
    const pos = new Float32Array(count * 3),
      nor = new Float32Array(count * 3),
      uv = new Float32Array(count * 2);
    const tone = new Uint8Array(count * 4),
      mode = new Uint8Array(count);
    const idx = count > 65535 ? new Uint32Array(nt) : new Uint16Array(nt);
    const mx = new T.Matrix4(),
      nm = new T.Matrix3(),
      v = V();
    let k = 0,
      l = 0;
    for (const m of list) {
      const g = m.geometry,
        a = g.attributes,
        ink = m.userData.ink;
      const base = rgb(ink.c);
      mx.multiplyMatrices(inv, m.matrixWorld);
      nm.getNormalMatrix(mx);
      const len = a.position.count,
        ct = g.index?.count ?? len;
      for (let i = 0; i < ct; i++) idx[l++] = k + (g.index ? g.index.array[i] : i);
      for (let i = 0; i < len; i++, k++) {
        v.fromBufferAttribute(a.position, i).applyMatrix4(mx);
        if (root.userData.bounds) v.clamp(root.userData.bounds.min, root.userData.bounds.max);
        v.toArray(pos, k * 3);
        v.fromBufferAttribute(a.normal, i)
          .applyNormalMatrix(nm)
          .toArray(nor, k * 3);
        if (a.uv) {
          uv[k * 2] = a.uv.getX(i);
          uv[k * 2 + 1] = a.uv.getY(i);
        }
        tone[k * 4] = Math.round(base.r * 255);
        tone[k * 4 + 1] = Math.round(base.g * 255);
        tone[k * 4 + 2] = Math.round(base.b * 255);
        tone[k * 4 + 3] = Math.round(ink.alpha * 255);
        mode[k] = ink.k;
      }
    }
    const g = new T.BufferGeometry();
    for (const [name, buf, n, normalized = false] of [
      ['position', pos, 3],
      ['normal', nor, 3],
      ['uv', uv, 2],
      ['pigment', tone, 4, true],
      ['kind', mode, 1],
    ])
      g.setAttribute(name, new T.BufferAttribute(buf, n, normalized));
    g.setIndex(new T.BufferAttribute(idx, 1));
    g.computeBoundingSphere();
    const mesh = new T.Mesh(g, mat);
    if (mat.transparent) {
      mesh.layers.set(1);
      mesh.renderOrder = 4;
    }
    keep.push([mesh, null]);
  }
  root.clear();
  for (const [m, mx] of keep) {
    if (mx) mx.decompose(m.position, m.quaternion, m.scale);
    root.add(m);
  }
  root.userData.baked = true;
  return root;
}
export function releaseCaches() {
  shapes.clear();
  colorCache.clear();
  maps.clear();
}
