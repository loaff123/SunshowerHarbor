// Black-tailed gull. A cambered leading edge spans the wrist while
// individual overlapping vanes make the scalloped trailing silhouette.
import { T, paint, skin, mix, smooth, pi } from './model.js';

// Distance from the shoulder, leading and trailing edges, centre height,
// half-thickness. The lifted wrist leads the fan of the longer primaries.
const profile = [
  [-0.038, 0.097, -0.194, -0.018, 0.047],
  [0.022, 0.149, -0.183, 0.008, 0.059],
  [0.092, 0.172, -0.158, 0.029, 0.048],
  [0.162, 0.185, -0.124, 0.044, 0.042],
  [0.235, 0.192, -0.084, 0.052, 0.036],
  [0.315, 0.191, -0.057, 0.052, 0.032],
  [0.382, 0.18, -0.062, 0.046, 0.029],
  [0.47, 0.152, -0.083, 0.033, 0.026],
  [0.553, 0.08, -0.111, 0.012, 0.022],
  [0.619, -0.003, -0.151, -0.009, 0.017],
  [0.68, -0.09, -0.181, -0.03, 0.014],
  [0.735, -0.167, -0.208, -0.051, 0.009],
  [0.767, -0.224, -0.225, -0.066, 0.001],
];

function spline(q, x) {
  let i = 0;
  while (i < q.length - 2 && x > q[i + 1][0]) i++;
  const a = q[Math.max(0, i - 1)],
    b = q[i],
    c = q[i + 1],
    d = q[Math.min(q.length - 1, i + 2)];
  const length = c[0] - b[0],
    t = (x - b[0]) / length;
  return b.slice(1).map((v, k) => {
    const f = ((c[k + 1] - a[k + 1]) * length) / (c[0] - a[0]);
    const g = ((d[k + 1] - b[k + 1]) * length) / (d[0] - b[0]);
    return v + (c[k + 1] - v) * t * t * (3 - 2 * t) + t * (1 - t) * (f * (1 - t) - t * g);
  });
}

// Use a closed almond section. On the underside the same quill and bands
// are visible, but a slightly paler tone softens the edge against the sky.
function feather(p, color, line, width, k = 68) {
  const rows = [];
  for (const [f, h] of [
    [0, 0.21],
    [0.31, 0.797],
    [0.59, 0.973],
    [0.78, 1],
    [0.897, 0.927],
    [0.956, 0.783],
    [0.986, 0.478],
    [1, 0.044],
  ]) {
    const [x, y, z] = line(f);
    const row = [];
    const tip = h * width;
    for (let j = 0; j < 10; j++) {
      const a = (j * pi) / 5,
        v = Math.cos(a),
        side = v * tip;
      row.push([
        x + side,
        y + Math.sin(a) * (0.0033 + 0.0027 * (1 - f)) * h + side * 0.068 - 0.0037 * v * v * h,
        z + side * 0.137 * (x > 0 ? 1 : -1),
      ]);
    }
    rows.push(row);
  }
  const geo = skin(p, paint(color, k), rows, true).geometry;
  const uv = geo.attributes.uv;
  for (let j = 0; j < uv.count; j++) uv.setX(j, Math.cos(((j % 10) * pi) / 5));
}

export function tail(body) {
  for (let i = -5; i <= 5; i++) {
    const side = i * 0.2;
    feather(
      body,
      0xfffcef,
      (t) => [
        side * (0.046 + 0.079 * t),
        0.048 + 0.051 * t - 0.019 * side * side + 0.006 * Math.sin(pi * t),
        -0.147 - t * (0.268 - 0.019 * side * side),
      ],
      0.0195,
      69
    );
  }
}

export function wing(arm, s) {
  const cover = [];
  for (let i = 0; i <= 48; i++) {
    const x = mix(-0.038, 0.767, i / 48);
    const [front, back, y, height] = spline(profile, x);
    const row = [];
    for (let j = 0; j < 20; j++) {
      const a = (pi * j) / 10,
        f = 0.5 - 0.5 * Math.cos(a);
      const z = mix(front, back, f);
      const h = y + height * (Math.sin(a) * (1.163 - 0.493 * f) + 0.218 * Math.sin(pi * f) - 0.452 * f);
      row.push([x * s, h, z]);
    }
    cover.push(row);
  }
  const web = skin(arm, paint(0x99adba, 70), cover, true);
  const uv = web.geometry.attributes.uv;
  for (let j = 0; j < uv.count; j++)
    uv.setXY(j, 0.5 - 0.5 * Math.cos((j * pi) / 10), mix(-0.038, 0.767, Math.floor(j / 20) / 48));
  // Broad secondaries turn into a fan swept back from the wrist.
  const pins = [
    [0.022, -0.218],
    [0.059, -0.211],
    [0.094, -0.197],
    [0.127, -0.183],
    [0.159, -0.17],
    [0.191, -0.156],
    [0.224, -0.142],
    [0.256, -0.13],
    [0.291, -0.12],
    [0.328, -0.113],
    [0.365, -0.11],
    [0.402, -0.111],
    [0.441, -0.117],
    [0.483, -0.129],
    [0.529, -0.146],
    [0.577, -0.169],
    [0.623, -0.199],
    [0.666, -0.227],
    [0.709, -0.251],
    [0.744, -0.264],
    [0.772, -0.253],
  ];
  for (let [i, [x, z]] of pins.entries()) {
    const reach = smooth(0.29, 0.74, x),
      dark = smooth(0.49, 0.67, x);
    const start = x - 0.052 - 0.126 * reach;
    const [front, back] = spline(profile, start);
    const origin = mix(back, front, 0.53);
    const color = i < 14 ? 0x8da7b7 : i < 15 ? 0x677e8d : i < 16 ? 0x415b6d : 0x243744;
    feather(
      arm,
      color,
      (f) => {
        const u = mix(start, x, f) - 0.015 * Math.sin(f * pi) * reach;
        const [, edge, y, thick] = spline(profile, Math.min(0.767, u));
        const axial = mix(origin, z, f);
        const lift = (axial - edge) * mix(0.078, 0.143, reach);
        const h = y - 0.43 * thick + Math.min(0.006, lift) - f * 0.003 - dark * 0.009 * f * f;
        return [s * u, h, axial];
      },
      i < 10 ? 0.026 : i >= 18 ? 0.025 : 0.033
    );
  }

  let geo, base, normal, weights;
  // CPU skinning keeps the visible contour, the shadow caster, and the
  // bounds used for clearance tests on the same surface.
  return function flex(stroke, sweep, fan) {
    if (!geo) {
      geo = arm.children[0].geometry;
      const a = geo.attributes;
      base = a.position.array.slice();
      normal = a.normal.array.slice();
      weights = new Float32Array(a.position.count * 2);
      for (let i = 0; i < a.position.count; i++) {
        const x = base[i * 3] * s;
        weights[2 * i] = smooth(0.214, 0.424, x);
        weights[2 * i + 1] = smooth(0.333, 0.772, x) * smooth(0.094, -0.262, base[i * 3 + 2]);
      }
      a.position.setUsage(T.DynamicDrawUsage);
      a.normal.setUsage(T.DynamicDrawUsage);
      geo.boundingSphere.radius += 0.41;
    }
    const { position: p, normal: n } = geo.attributes;
    const c = Math.cos(sweep),
      f = Math.sin(sweep);
    const ct = Math.cos(stroke),
      st = Math.sin(stroke);
    for (let j = 0, i = 0; j < base.length; j += 3, i += 2) {
      const w = weights[i];
      if (w === 0) continue;
      const x = base[j] - s * 0.314,
        y = base[j + 1] - 0.042,
        z = base[j + 2] - 0.079;
      const u = x * ct - y * st;
      p.array[j] = base[j] + w * (u * c + z * f - x);
      p.array[j + 1] = base[j + 1] + w * (x * st + y * (ct - 1)) + weights[i + 1] * fan;
      p.array[j + 2] = base[j + 2] + w * (z * (c - 1) - u * f);
      const nx = normal[j],
        ny = normal[j + 1],
        nz = normal[j + 2],
        m = ct * nx - st * ny;
      n.array[j] = mix(nx, m * c + nz * f, w);
      n.array[j + 1] = mix(ny, nx * st + ny * ct, w);
      n.array[j + 2] = mix(nz, nz * c - m * f, w);
    }
    p.needsUpdate = true;
    n.needsUpdate = true;
  };
}
