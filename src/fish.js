// A travelling wave runs from the gill cover into the forked tail.
// Precompute the longitudinal coordinate of each vertex once after batching.
// Integrating the tangent keeps the spine the same length on a hard turn.
import { T, pi, tau, group, live, path, ball, skin, glow, paint, sides, mix, clamp } from './model.js';

function animateBody(a) {
  let geo, base, normal, links;
  const samples = 44,
    limit = 0.149,
    span = 0.685;
  const chain = new Float32Array((samples + 1) * 4);
  function bind() {
    geo = a.children[0].geometry;
    const attr = geo.attributes;
    attr.position.setUsage(T.DynamicDrawUsage);
    attr.normal.setUsage(T.DynamicDrawUsage);
    geo.boundingSphere.radius += 0.129;
    base = attr.position.array.slice();
    normal = attr.normal.array.slice();
    const list = [];
    for (let i = 0; i < attr.position.count; i++) {
      const x = base[i * 3],
        z = base[i * 3 + 2];
      if (z > limit) continue;
      const u = clamp((limit - z) / span) * samples;
      const link = Math.min(samples - 1, Math.floor(u));
      const fin = attr.kind.getX(i) === 60 ? attr.uv.getX(i) * Math.sign(x) : 0;
      list.push(i * 3, link * 4, u - link, fin);
    }
    links = new Float32Array(list);
  }
  return (phase, burst) => {
    if (!geo) bind();
    const sway = 0.522 + 0.147 * burst;
    let x = 0,
      z = limit;
    for (let i = 0; i <= samples; i++) {
      const t = i / samples,
        k = 4 * i;
      const bend = sway * t * (0.22 + 0.78 * t) * Math.sin(phase + 3.32 * (1 - t));
      const s = Math.sin(bend),
        c = Math.cos(bend);
      if (i) {
        x -= (0.5 * (s + chain[k - 2]) * span) / samples;
        z -= (0.5 * (c + chain[k - 1]) * span) / samples;
      }
      chain[k] = x;
      chain[k + 1] = z;
      chain[k + 2] = s;
      chain[k + 3] = c;
    }
    const finBeat = 0.023 * Math.cos(phase * 1.127),
      lift = 0.022 * Math.sin(phase * 1.127);
    const { position, normal: n } = geo.attributes,
      pts = position.array,
      norm = n.array;
    for (let j = 0; j < links.length; j += 4) {
      const i = links[j],
        k = links[j + 1],
        u = links[j + 2],
        f = links[j + 3];
      const s = mix(chain[k + 2], chain[k + 6], u),
        c = mix(chain[k + 3], chain[k + 7], u);
      const offset = base[i] + f * finBeat;
      pts[i] = mix(chain[k], chain[k + 4], u) + c * offset;
      pts[i + 1] = base[i + 1] + Math.abs(f) * lift;
      pts[i + 2] = mix(chain[k + 1], chain[k + 5], u) - s * offset;
      norm[i] = c * normal[i] + s * normal[i + 2];
      norm[i + 2] = c * normal[i + 2] - s * normal[i];
    }
    position.needsUpdate = true;
    n.needsUpdate = true;
  };
}

function fins(g, col, variant, h) {
  // Radiating rows carry the pigment of the fin rays, with a scalloped rim.
  for (let side of sides) {
    const caudal = [];
    for (let i = 0; i <= 16; i++) {
      const v = i / 16,
        w = v * v;
      const out = -(0.401 + 0.021 * v + 0.093 * w) + (i % 2 ? 0.0045 : 0);
      const y = side * (0.098 * v + 0.044 * w) * (variant === 0 ? 1.059 : 1) - 0.004;
      const row = [];
      for (let j = 0; j <= 6; j++) {
        const u = j / 6;
        row.push([
          0,
          mix(side * 0.021 * v - 0.004, y, u),
          mix(-0.316 - 0.026 * v, out, u) + 0.029 * v * u * (1 - u),
        ]);
      }
      caudal.push(row);
    }
    skin(g, paint(col, 59), caudal);
    const fan = [];
    for (let i = 0; i <= 12; i++) {
      const v = i / 12,
        angle = v * 1.76,
        peak = Math.sin(v * pi);
      const width = 0.071 + 0.058 * Math.cos(angle) + 0.029 * peak;
      const fin = [];
      for (let j = 0; j <= 5; j++) {
        const u = j / 5;
        fin.push([
          side * (0.082 + 0.065 * u + 0.009 * Math.sin(pi * u)),
          0.005 - 0.026 * v - u * (0.029 + 0.062 * Math.sin(angle) - 0.011 * peak),
          0.118 - 0.005 * v - u * (width + 0.004 * (i % 2)),
        ]);
      }
      fan.push(fin);
    }
    skin(g, paint(col, 60), fan);
    const pelvic = [];
    for (let i = 0; i <= 6; i++) {
      const v = i / 6;
      pelvic.push([
        [side * 0.029, -h * 0.756, -0.016 - v * 0.072],
        [side * 0.051, -h * (1.17 - 0.141 * v + 0.051 * Math.sin(pi * v)), -0.089 - 0.054 * v],
      ]);
    }
    skin(g, paint(col, 61), pelvic);
  }
  const ridge = [];
  for (let i = 0; i <= 21; i++) {
    const u = i / 21,
      z = 0.162 - 0.391 * u;
    const base = h * (0.962 - 0.29 * u - 0.265 * u * u);
    const tip =
      base +
      h * ((variant === 1 ? 0.761 : 0.566) * Math.sin(pi * Math.pow(u, 0.682)) + 0.084 - (i % 2) * 0.047);
    ridge.push([
      [0, base * 0.83, z],
      [0, (base + tip) * 0.5, z - 0.024],
      [0, tip, z - 0.057 + 0.046 * u * u],
    ]);
  }
  skin(g, paint(col, 61), ridge);
  const anal = [];
  for (let i = 0; i <= 8; i++) {
    const u = i / 8;
    anal.push([
      [0, -h * (0.661 - 0.439 * u), -0.114 - 0.15 * u],
      [0, -h * (0.718 + 0.36 * Math.sin(pi * u) - 0.211 * u), -0.139 - 0.155 * u],
    ]);
  }
  skin(g, paint(col, 61), anal);
}

export function fish(root, variant, length) {
  const a = live(root);
  a.name = 'Shoal fish';
  a.userData.submerged = true;
  const striped = variant === 1,
    h = striped ? 0.147 : variant === 2 ? 0.135 : 0.119;
  const rim = [0x285c77, 0x655d3c, 0x944526][variant],
    fin = [0x5699b1, 0xffb431, 0xf28e41][variant];
  // Each section is [position along the spine, fullness, vertical offset].
  const body = [
    [0.36, 0, 0.003],
    [0.358, 0.096, 0.004],
    [0.353, 0.181, 0.004],
    [0.336, 0.308, 0.004],
    [0.302, 0.522, 0.003],
    [0.259, 0.691, 0.006],
    [0.221, 0.813, 0.009],
    [0.165, 0.92, 0.011],
    [0.098, 0.991, 0.012],
    [0.028, 1, 0.013],
    [-0.043, 0.944, 0.012],
    [-0.106, 0.852, 0.009],
    [-0.174, 0.716, 0.005],
    [-0.245, 0.485, 0.0],
    [-0.296, 0.299, -0.006],
    [-0.348, 0.215, -0.004],
    [-0.362, 0.172, -0.004],
    [-0.371, 0.031, -0.004],
    [-0.371, 0, -0.004],
  ];
  const n = 32;
  const rows = body.map(([z, w, offset]) =>
    Array.from({ length: n }, (_, i) => {
      const turn = (tau * i) / n;
      return [Math.sin(turn) * 0.091 * w, offset + h * w * Math.cos(turn), z];
    })
  );
  const mesh = skin(a, paint(0xffffff, 17 + variant), rows, true);
  // Continuous across the back, even at the seam of the body mesh.
  const uv = mesh.geometry.attributes.uv;
  for (let j = 0; j < body.length; j++)
    for (let i = 0; i < n; i++) uv.setXY(j * n + i, Math.cos((tau * i) / n), body[j][0]);
  const mouth = [
    [0.012, 0.0015, 0.3575],
    [0.019, 0.002, 0.352],
    [0.028, 0.004, 0.337],
    [0.037, 0.011, 0.321],
  ];
  path(
    a,
    0x383637,
    [
      ...mouth
        .slice()
        .reverse()
        .map(([x, y, z]) => [-x, y, z]),
      [0, 0.0005, 0.3606],
      ...mouth,
    ],
    0.00325,
    18,
    7
  );
  for (let s of sides) {
    const eye = group(a, s * 0.069, 0.036, 0.225, s * 1.273);
    ball(eye, rim, 0, 0, 0, 0.036, 0.036, 0.008, 20);
    ball(eye, striped ? 0xffe187 : 0xf7ecc6, 0, 0, 0.004, 0.0305, 0.0305, 0.009, 20);
    ball(eye, 0x0d2531, 0.004 * s, 0.001, 0.01, 0.023, 0.023, 0.008, 20);
    ball(eye, 0x246184, 0.004 * s, -0.011, 0.016, 0.013, 0.006, 0.001, 12);
    ball(eye, glow(0xffffe2), 0.009 * s, 0.011, 0.018, 0.0065, 0.006, 0.003, 10);
    ball(eye, 0xcdede6, -0.003 * s, -0.01, 0.018, 0.003, 0.003, 0.002, 7);
    ball(a, rim, s * 0.038, 0.031, 0.314, 0.0031, 0.0026, 0.0043, 7);
    const gill = [
      [0.072, 0.068, 0.159],
      [0.087, 0.022, 0.157],
      [0.085, -0.018, 0.167],
      [0.069, -0.054, 0.195],
    ];
    const jaw = gill.map(([x, y, z]) => [s * x, (y * h) / 0.119, z]);
    path(a, rim, jaw, 0.00335, 12, 6);
    path(
      a,
      striped ? 0xfacd42 : 0xb8cdc0,
      jaw.map(([x, y, z]) => [x + s * 0.0005, y, z - 0.005]),
      0.002,
      12,
      5
    );
  }
  fins(a, fin, variant, h);
  a.scale.setScalar(length);
  return [a, animateBody(a)];
}
