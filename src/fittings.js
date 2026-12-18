import {
  pi,
  tau,
  group,
  live,
  box,
  ball,
  cyl,
  ring,
  rod,
  path,
  revolve,
  quad,
  skin,
  chunk,
  art,
  text,
  metal,
  paint,
  rope,
  label,
  iron,
  white,
  brass,
  rng,
  sides,
} from './model.js';

const zinc = metal(0xb7c6c3),
  rubber = 0x26343d;
// Face printing follows both curvatures of the float. The four bights of
// the safety line stand clear of the foam between the reflective bands.
function floatType(g, str, bottom) {
  const type = art('life-' + str, 508, 101, (ctx, w, h) => {
    text(ctx, str, w / 2, h * 0.506, bottom ? 67 : 81, bottom ? '#fff2cc' : '#343942', w - 18, 820);
  });
  const R = 0.238,
    thick = 0.062;
  const rows = Array.from({ length: 7 }, (_, j) => {
    const h = (j / 6 - 0.5) * 0.049 * (bottom ? -1 : 1);
    return Array.from({ length: 25 }, (_, i) => {
      const t = (i / 24 - 0.5) * 0.939;
      return [
        (R + h) * Math.sin(t),
        (bottom ? -1 : 1) * (R + h) * Math.cos(t),
        Math.sqrt(thick * thick - h * h) + 0.0018,
      ];
    });
  });
  skin(g, type, rows);
}
export function lifeRing(p, x, y, z, ry = 0, r = 0.238, name = '', mounted = false) {
  const a = group(p, x, y, z, ry);
  a.scale.setScalar(r / 0.238);
  const orange = paint(0xff621b, 53),
    ivory = metal(0xfff4d4);
  ring(a, orange, 0, 0, 0, 0.238, 0.062, 0, 0, 60, 18);
  for (let j = 0; j < 4; j++) {
    const g = group(a);
    g.rotation.z = (pi * (j + 0.5)) / 2;
    ring(g, ivory, 0, 0, 0, 0.238, 0.0645, 0, 0, 8, 16, 0.372).rotation.z = -0.186;
    const cord = Array.from({ length: 13 }, (_, i) => {
      const t = (pi * 0.5 * i) / 12,
        s = Math.sin(2 * t);
      const radius = 0.293 + 0.034 * Math.min(1, s * 1.67) + 0.003 * s;
      return [radius * Math.cos(t), radius * Math.sin(t), 0.009 + 0.01 * s + 0.005 * Math.sin(4 * t)];
    });
    path(g, rope(0xffebba), cord, 0.0092, 33, 7);
    for (let s of sides) {
      const band = group(g, 0, 0, 0, 0.0);
      band.rotation.z = s * 0.128;
      ring(band, ivory, 0.302, 0, 0.014, 0.013, 0.004, pi / 2, 0, 14, 6);
    }
  }
  if (name) {
    floatType(a, name, false);
    floatType(a, 'N A G I U R A', true);
  }
  if (mounted) {
    const finish = metal(0x566a71);
    box(a, finish, 0, 0.114, -0.112, 0.137, 0.075, 0.052, 0.009);
    for (const s of sides) {
      box(a, zinc, s * 0.04, 0.14, -0.021, 0.017, 0.023, 0.156, 0.005);
      box(a, finish, s * 0.04, 0.16, 0.051, 0.017, 0.054, 0.018, 0.006);
      ball(a, brass, s * 0.04, 0.105, -0.082, 0.008, 0.008, 0.004, 9);
    }
    rod(a, rubber, [-0.059, 0.15, 0.012], [0.059, 0.15, 0.012], 0.013, 0.013, 12);
  }
  return a;
}
export function tyre(p, x, y, z, ry = 0, r = 0.212) {
  const a = group(p, x, y, z, ry);
  a.scale.setScalar(r / 0.212);
  revolve(
    a,
    paint(rubber, 52),
    0,
    0,
    0,
    [
      [0.118, -0.072],
      [0.178, -0.081],
      [0.205, -0.064],
      [0.212, -0.05],
      [0.212, 0.05],
      [0.205, 0.064],
      [0.178, 0.081],
      [0.118, 0.072],
      [0.105, 0.058],
      [0.105, -0.058],
      [0.118, -0.072],
    ],
    32
  ).rotation.x = pi / 2;
  for (let s of sides) {
    ring(a, 0x18272d, 0, 0, 0.07 * s, 0.117, 0.012);
    ring(a, 0x35474a, 0, 0, 0.078 * s, 0.17, 0.007);
    ring(a, 0x18262c, 0, 0, 0.031 * s, 0.211, 0.004);
  }
  for (let j = 0; j < 30; j++) {
    const g = group(a);
    g.rotation.z = (tau * j) / 30;
    for (let side of sides) {
      box(g, 0x12272e, 0, 0.2121, 0.026 * side, 0.009, 0.002, 0.054).rotation.y = side * 0.448;
      box(g, 0x1c3037, -0.01, 0.201, 0.061 * side, 0.017, 0.003, 0.021).rotation.x = side * 0.74;
    }
  }
  return a;
}
export function coil(p, x, y, z, r = 0.26, n = 4, color = 0xd27936) {
  const pts = [];
  for (let i = 0; i <= n * 22; i++) {
    let t = (i * tau) / 22,
      R = r * (0.375 + (0.62 * i) / (n * 22)) * (1 + 0.025 * Math.cos(3 * t));
    pts.push([x + Math.sin(t) * R, y + 0.02 + 0.004 * Math.sin(2 * t), z + Math.cos(t) * R]);
  }
  pts.push([x + r * 0.68, y + 0.029, z + r * 1.12], [x + r * 1.48, y + 0.03, z + r * 0.99]);
  return path(p, rope(color), pts, r * 0.076, n * 26);
}
export function cleat(p, x, y, z, ry = 0, k = 1) {
  let a = group(p, x, y, z, ry);
  a.scale.setScalar(k);
  box(a, iron, 0, 0.009, 0, 0.078, 0.018, 0.19, 0.008);
  for (let s of sides) {
    cyl(a, zinc, 0, 0.034, s * 0.049, 0.015, 0.061);
    cyl(a, brass, 0, 0.023, s * 0.082, 0.009, 0.018, 0.009, 6);
  }
  box(a, zinc, 0, 0.075, 0, 0.043, 0.034, 0.259, 0.014);
}
export function bucket(p, x, y, z, col = 0x217e9c, k = 1, updates = null) {
  const g = group(p, x, y, z);
  g.scale.setScalar(k);
  const enamel = metal(col),
    fitting = metal(0x687b7c);
  revolve(
    g,
    enamel,
    0,
    0,
    0,
    [
      [0, 0.004],
      [0.123, 0.004],
      [0.127, 0],
      [0.145, 0],
      [0.15, 0.005],
      [0.183, 0.283],
      [0.19, 0.327],
      [0.184, 0.337],
      [0.173, 0.33],
      [0.141, 0.016],
      [0, 0.016],
    ],
    36
  );
  for (const h of [0.03, 0.283, 0.296, 0.331])
    ring(g, h > 0.32 ? zinc : enamel, 0, h, 0, 0.15 + h * 0.116, h > 0.32 ? 0.008 : 0.0045, pi / 2, 0, 36, 7);
  // The pivot pins stand clear of the bucket. A flared wire handle seats
  // against the wall at its centre, inside the ribbed rubber grip.
  for (const s of sides) {
    box(g, enamel, s * 0.188, 0.266, 0, 0.025, 0.066, 0.05, 0.007);
    rod(g, fitting, [s * 0.193, 0.275, 0], [s * 0.211, 0.275, 0], 0.016, 0.016, 13);
    ball(g, brass, s * 0.212, 0.275, 0, 0.004, 0.009, 0.009, 10);
    path(
      g,
      zinc,
      [
        [s * 0.204, 0.275, 0],
        [s * 0.201, 0.24, 0.069],
        [s * 0.163, 0.203, 0.128],
        [s * 0.105, 0.184, 0.174],
        [s * 0.058, 0.177, 0.193],
        [0, 0.177, 0.193],
      ],
      0.006,
      24,
      7
    );
  }
  rod(g, rubber, [-0.064, 0.177, 0.193], [0.064, 0.177, 0.193], 0.014, 0.014, 13);
  for (let j = -5; j <= 5; j++) ring(g, iron, 0.011 * j, 0.177, 0.193, 0.014, 0.0016, 0, pi / 2, 14, 5);
  // The liquid surface stays nearly level while its bucket rocks.
  const water = (updates ? live : group)(g, 0, 0.218, 0);
  cyl(water, paint(0x548b9a, 51), 0, 0, 0, 0.166, 0.002, 0.166, 40);
  if (updates)
    updates.push((t) => {
      water.rotation.x = -p.rotation.x * 0.794 + 0.01 * Math.sin(t * 3.72 + x);
      water.rotation.z = -p.rotation.z * 0.805 + 0.012 * Math.sin(t * 3.071 + z);
    });
  return g;
}
// The drainage slots are open between ribs, so the same crate can be seen
// against the sky, through the awning, or full of crushed ice in the warehouse.
function sidewall(g, s, blue, col, rim) {
  const wall = group(g, 0, 0, 0, s === 1 ? 0 : pi);
  if (blue) {
    box(wall, col, 0, 0.065, 0.228, 0.735, 0.064, 0.029);
    box(wall, col, 0, 0.218, 0.228, 0.735, 0.042, 0.029);
    for (let j = 0; j <= 12; j++) {
      const x = (j - 6) * 0.059;
      box(wall, col, x, 0.147, 0.228, j === 0 || j === 12 ? 0.027 : 0.015, 0.107, 0.029);
      if (j % 3 === 0) box(wall, rim, x, 0.131, 0.249, 0.016, 0.208, 0.022);
    }
    box(wall, 0x247fa2, 0, 0.069, 0.247, 0.727, 0.011, 0.017);
    box(wall, 0x5aabc5, 0, 0.043, 0.241, 0.726, 0.01, 0.027);
  } else {
    box(wall, col, 0, 0.146, 0.228, 0.735, 0.226, 0.029);
    for (const h of [0.047, 0.218]) box(wall, 0xe2ebdc, 0, h, 0.244, 0.731, 0.014, 0.009);
    box(wall, 0xe5e5cc, -0.222, 0.134, 0.244, 0.172, 0.086, 0.005);
    label(wall, '凪 浦 港', '#327685', '#fffcdf', -0.222, 0.134, 0.248, 0.163, 0.072);
    box(wall, 0xec8243, 0.234, 0.127, 0.244, 0.077, 0.052, 0.005);
    for (let i = 0; i < 4; i++)
      box(wall, 0xfce9b6, 0.213 + i * 0.013, 0.127, 0.247, 0.005, i === 2 ? 0.027 : 0.019, 0.002);
  }
  box(wall, rim, 0, 0.247, 0.235, 0.774, 0.027, 0.043, 0.008);
  for (const d of sides) {
    box(wall, col, 0.354, 0.143, d * 0.166, 0.034, 0.221, 0.142);
    box(wall, rim, 0.371, 0.144, d * 0.192, 0.012, 0.198, 0.017);
  }
  box(wall, col, 0.354, 0.098, 0, 0.034, 0.128, 0.23);
  box(wall, rim, 0.354, 0.231, 0, 0.063, 0.056, 0.48, 0.009);
  box(wall, rim, 0.371, 0.154, 0, 0.022, 0.019, 0.215, 0.004);
}
export function chip(g, x, y, z, size, r) {
  const n = Math.floor(r(5, 8)),
    ang = r(0, tau),
    sx = r(0.377, 0.724),
    sz = r(0.403, 0.727);
  const ratio = r(0.472, 1.131);
  const q = group(g, x, y, z, ang);
  q.scale.setScalar(size);
  const rows = [[], [], [], []];
  const tilt = r(-0.36, 0.37);
  for (let j = 0; j < n; j++) {
    const a = (tau * (j + r(-0.224, 0.226))) / n;
    const u = Math.cos(a) * sx,
      v = Math.sin(a) * sz;
    const h = (0.97 + tilt * v + r(-0.156, 0.09)) * ratio;
    rows[0].push([u * 0.891, 0.009, v * 0.821]);
    rows[1].push([u, h * 0.731, v]);
    rows[2].push([u * 0.726 + 0.041, h, v * 0.712 - 0.053]);
    rows[3].push([u * 0.026, h * 0.223 + ratio * 0.834, v * 0.024]);
  }
  skin(q, paint(r.pick([0xb5ebf3, 0xc5e6e5, 0x9dd9e3]), 28, 0.751), rows, true, true);
  if (r() > 0.28)
    chunk(q, paint(0xe2fff3, 28, 0.75), 0.032, ratio * 0.49, 0.021, sx * 0.69, 0.415 * ratio, sz * 0.64);
  if (r() > 0.53) rod(q, 0xeffff7, rows[2][0], rows[2][1], 0.019, 0.009, 4);
}
function catchOfDay(g, r) {
  const belly = metal(0xd9e3cb),
    back = metal(0x467487);
  box(g, paint(0xb6dae0, 28, 0.77), 0, 0.064, 0, 0.663, 0.04, 0.419, 0.015);
  for (let i = 0; i < 18; i++) chip(g, r(-0.295, 0.295), 0.064, r(-0.171, 0.171), r(0.047, 0.066), r);
  for (let j = 0; j < 3; j++) {
    const p = group(g, r(-0.031, 0.031), 0.128, (j - 1) * 0.131, r(-0.099, 0.099) + (j === 1 ? pi : 0));
    // Rigid, freshly iced mackerel. The flank is a distinct silver band.
    const profile = [
      [-0.212, 0.006],
      [-0.15, 0.026],
      [-0.055, 0.048],
      [0.054, 0.058],
      [0.13, 0.055],
      [0.18, 0.047],
      [0.231, 0.025],
      [0.259, 0.004],
    ];
    function layer(t) {
      const a = t * tau;
      return profile.map(([x, w]) => [x, w * Math.cos(a), w * Math.sin(a)]);
    }
    for (let k = 0; k < 12; k++) {
      const side = Math.sin(((k + 0.5) * tau) / 12);
      skin(p, side > 0.418 ? back : side < -0.62 ? belly : metal(0x9dc5be), [
        layer(k / 12),
        layer((k + 1) / 12),
      ]);
    }
    for (let s of sides) {
      const tail = [
        [-0.201, 0.006, 0],
        [-0.288, 0.009, s * 0.047],
        [-0.254, 0.004, 0],
        [-0.216, 0.009, 0],
      ];
      quad(p, 0x6d9b9d, ...tail);
    }
    ball(p, 0xd7b254, 0.177, 0.049, 0.009, 0.016, 0.006, 0.016, 9);
    ball(p, 0x183448, 0.177, 0.054, 0.009, 0.012, 0.005, 0.012, 9);
    ball(p, white, 0.181, 0.059, 0.004, 0.003);
    path(
      p,
      0x4c797f,
      [
        [0.139, 0.036, -0.032],
        [0.123, 0.055, -0.004],
        [0.129, 0.054, 0.013],
        [0.151, 0.031, 0.037],
      ],
      0.0024,
      7,
      4
    );
    for (let i = 0; i < 8; i++) {
      const x = -0.119 + 0.028 * i;
      const k = profile.findIndex(([u]) => u > x);
      const [u, a0] = profile[k - 1],
        [v, b0] = profile[k];
      const w = a0 + ((b0 - a0) * (x - u)) / (v - u);
      rod(p, 0x426577, [x, w * 0.949, 0.191 * w], [x + 0.007, w * 0.862, w * 0.501], 0.0028, 0.0022, 4);
    }
  }
  for (let i = 0; i < 23; i++) {
    const x = r(-0.302, 0.302),
      z = r(-0.197, 0.197);
    const d = Math.min(Math.abs(z), Math.abs(Math.abs(z) - 0.131));
    const y = Math.abs(x) < 0.179 ? 0.169 - 0.485 * d : 0.121;
    chip(g, x, y, z, r(0.019, 0.051), r);
  }
}
export function fishBox(p, x, y, z, blue = false, ry = 0, contents = 0) {
  const g = group(p, x, y, z, ry);
  const col = blue ? 0x258bb4 : 0xf9f9ed,
    rim = blue ? 0x4cacc4 : 0xfffdf1;
  box(g, col, 0, 0.022, 0, 0.738, 0.044, 0.48, 0.009);
  for (const s of sides) sidewall(g, s, blue, col, rim);
  if (contents) catchOfDay(g, rng(971 + Math.floor((x + z) * 67) + contents));
  return g;
}
export function stack(p, x, y, z, rows = 3, blue = false, ry = 0, full = 0) {
  const g = group(p, x, y, z, ry);
  for (let j = 0; j < rows; j++)
    fishBox(
      g,
      0.006 * j,
      0.26 * j,
      0.016 * Math.sin(j * 2.64),
      blue,
      0.04 * Math.sin(j * 3.72),
      j === rows - 1 ? full : 0
    );
  return g;
}
export function thermos(p, x, y, z, scale = 1) {
  const g = group(p, x, y, z);
  g.scale.setScalar(scale);
  const steel = metal(0xc2cfcb),
    blue = 0x24414f;
  cyl(g, blue, 0, 0.01, 0, 0.061, 0.02, 0.062, 24);
  revolve(
    g,
    metal(0xc0cfcb),
    0,
    0,
    0,
    [
      [0.048, 0],
      [0.062, 0.018],
      [0.063, 0.233],
      [0.055, 0.245],
      [0.046, 0.271],
      [0.047, 0.29],
    ],
    28
  );
  for (let h of [0.022, 0.22, 0.226, 0.262])
    ring(g, metal(0x5f6d6f), 0, h, 0, h > 0.25 ? 0.048 : 0.062, 0.003, pi / 2, 0, 32, 5);
  cyl(g, metal(0x2e5864), 0, 0.292, 0, 0.052, 0.071, 0.053, 24);
  cyl(g, steel, 0, 0.33, 0, 0.049, 0.007, 0.043, 24);
  ring(g, steel, 0, 0.316, 0, 0.053, 0.0024, pi / 2, 0, 25, 5);
  cyl(g, blue, 0, 0.334, 0, 0.034, 0.003, 0.034, 24);
  for (let j = 0; j < 20; j++) {
    const a = group(g, 0, 0.289, 0, (tau * j) / 20);
    box(a, 0x385a5f, 0, 0, 0.052, 0.004, 0.032, 0.003);
  }
  path(
    g,
    iron,
    [
      [0.043, 0.251, 0],
      [0.087, 0.239, 0],
      [0.093, 0.214, 0],
      [0.093, 0.143, 0],
      [0.087, 0.121, 0],
      [0.059, 0.113, 0],
    ],
    0.011
  );
  for (const y of [0.113, 0.242]) box(g, steel, 0.062, y, 0, 0.02, 0.024, 0.038, 0.006);
  for (let s of sides) {
    let k = group(g, 0, 0.169, 0, s > 0 ? pi : 0);
    box(k, blue, 0, 0, 0.062, 0.032, 0.072, 0.004, 0.002);
    ball(k, 0xf4ac3d, 0, 0.017, 0.065, 0.01, 0.01, 0.002, 11);
    for (let j = 0; j < 3; j++) box(k, steel, 0, -0.003 - 0.008 * j, 0.065, 0.021, 0.003, 0.002);
  }
  return g;
}

function enamelBadge(g) {
  // The same fish as on the warehouse fascia, fired on both sides of the cup.
  const patch = art('enamel-mug', 200, 170, (c, w, h) => {
    c.fillStyle = '#1f6070';
    c.beginPath();
    c.ellipse(108, 74, 67, 42, 0, 0, tau);
    c.fill();
    c.beginPath();
    c.moveTo(68, 72);
    c.lineTo(13, 39);
    c.lineTo(13, 105);
    c.fill();
    c.fillStyle = '#fff7d9';
    c.beginPath();
    c.arc(148, 63, 9, 0, tau);
    c.fill();
    c.strokeStyle = '#f08646';
    c.lineWidth = 10;
    for (let j = 0; j < 2; j++) {
      c.beginPath();
      c.moveTo(12, 124 + 21 * j);
      c.bezierCurveTo(85, 98 + 21 * j, 121, 153 + 21 * j, 189, 122 + 21 * j);
      c.stroke();
    }
  });
  for (let s of sides) {
    const k = group(g, 0, 0, 0, s > 0 ? pi : 0);
    skin(
      k,
      patch,
      [0.037, 0.081].map((y) =>
        Array.from({ length: 12 }, (_, j) => {
          const a = 0.524 * ((2 * j) / 11 - 1),
            r = 0.051 + y * 0.046;
          return [Math.sin(a) * r, y, Math.cos(a) * r];
        })
      )
    );
  }
}

export function mug(p, x, y, z, r = 0.055, vessel, updates) {
  const g = group(p, x, y, z);
  g.scale.setScalar(r / 0.055);
  const blue = metal(0x205772);
  revolve(
    g,
    metal(0xfff8df),
    0,
    0,
    0,
    [
      [0.038, 0.001],
      [0.047, 0.004],
      [0.05, 0.012],
      [0.055, 0.107],
      [0.051, 0.107],
      [0.046, 0.018],
      [0.042, 0.011],
    ],
    28
  );
  cyl(g, metal(0xfff8df), 0, 0.006, 0, 0.044, 0.012, 0.047, 28);
  ring(g, blue, 0, 0.108, 0, 0.054, 0.0044, pi / 2, 0, 32);
  ring(g, blue, 0, 0.018, 0, 0.0504, 0.0012, pi / 2, 0, 32, 5);
  path(
    g,
    blue,
    [
      [0.052, 0.088, 0],
      [0.077, 0.087, 0],
      [0.091, 0.071, 0],
      [0.088, 0.047, 0],
      [0.072, 0.032, 0],
      [0.05, 0.029, 0],
    ],
    0.0065,
    22,
    8
  );
  for (let [x, h] of [
    [0.054, 0.087],
    [0.051, 0.029],
  ])
    ball(g, blue, x, h, 0, 0.003, 0.009, 0.009);
  if (vessel) enamelBadge(g);
  const tea = (vessel ? live : group)(g, 0, 0.081, 0);
  cyl(tea, metal(0x8f4c1e), 0, 0, 0, 0.0509, 0.002, 0.0509, 30);
  for (let [angle, length] of [
    [1.62, 1.823],
    [4.23, 0.331],
    [4.76, 0.22],
  ]) {
    const arc = group(tea, 0, 0.0008, 0, angle);
    ring(arc, 0xd39d68, 0, 0, 0, 0.0458, 0.0011, pi / 2, 0, 17, 5, length);
  }
  if (vessel)
    updates.push((t) => {
      tea.rotation.x = -vessel.rotation.x + 0.011 * Math.sin(5.47 * t + x);
      tea.rotation.z = -vessel.rotation.z + 0.012 * Math.sin(4.81 * t + z);
    });
  return g;
}
