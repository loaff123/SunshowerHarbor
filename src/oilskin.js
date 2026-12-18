// The coat hangs clear of the rear bulkhead. Raised piping, reflective
// bands and snap tabs follow the same sections as the folded oilskin.
import {
  group,
  pi,
  tau,
  live,
  ball,
  box,
  rod,
  skin,
  ring,
  paint,
  path,
  metal,
  brass,
  iron,
  rope,
  waterdrop,
  sides,
  art,
  text,
  clamp,
  smooth,
} from './model.js';
import { wind } from './hill.js';

const yellow = paint(0xffbd16, 43),
  deep = paint(0xe49317, 43),
  edge = metal(0xd5811d);
const piping = metal(0xffdb67),
  strip = metal(0xffefb5);
const loop = (fn, n = 36) => Array.from({ length: n }, (_, j) => fn((tau * j) / n));
const collar = [
  [-0.009, 0.064, 0.046],
  [0.021, 0.108, 0.069],
  [0.059, 0.156, 0.079],
  [0.09, 0.185, 0.084],
  [0.129, 0.167, 0.087],
  [0.18, 0.163, 0.087],
  [0.322, 0.164, 0.087],
  [0.541, 0.181, 0.092],
  [0.689, 0.194, 0.094],
  [0.777, 0.199, 0.096],
];
function body(t, a, extra = 0) {
  let j = 1;
  while (j < collar.length - 1 && t > collar[j][0]) j++;
  const [lo, left, depth] = collar[j - 1],
    [hi, right, front] = collar[j];
  const f = clamp((t - lo) / (hi - lo)),
    w = left + (right - left) * f,
    d = depth + (front - depth) * f;
  const fold = 0.011 * Math.sin(7 * a + 2.2 * t) + 0.006 * Math.sin(13 * a - 0.8 * t + 0.88);
  const lip = smooth(0.07, 0.722, t) * (0.019 * Math.sin(4 * a + 0.332) + 0.006 * Math.cos(8 * a));
  const k = (0.27 + 0.73 * smooth(0.02, 0.41, t)) * smooth(0.046, 0.456, Math.abs(Math.sin(a)));
  return [
    Math.sin(a) * (w + fold * k * 0.52 + extra),
    -t + lip,
    Math.cos(a) * (d + fold * k + extra) + 0.006 * Math.sin(t * 5.7),
  ];
}
function coat(g) {
  const row = (t, extra = 0) => loop((a) => body(t, a, extra), 52);
  skin(
    g,
    yellow,
    collar.map(([t]) => row(t)),
    true
  );
  skin(g, deep, [row(0.775), row(0.78, 0.002), row(0.78, -0.009), row(0.726, -0.015)], true);
  skin(g, strip, [row(0.634, 0.0026), row(0.674, 0.0026)], true);
  for (let t of [0.63, 0.677, 0.764]) path(g, t > 0.75 ? edge : piping, row(t, 0.0031), 0.0017, 63, 4, true);
  const at = (t, x, d) => body(t, x, d);
  const frontRows = collar.slice(1).map(([t]) => [-0.119, 0, 0.119].map((a) => at(t, a, 0.005)));
  skin(g, paint(0xf4ab19, 43), frontRows);
  path(
    g,
    edge,
    frontRows.map((v) => v[2]),
    0.0024,
    26,
    6
  );
  for (let i = 0; i < 6; i++) {
    const t = 0.088 + i * 0.121;
    const [x, y, z] = at(t, -0.014, 0.008);
    rod(g, brass, [x, y, z - 0.003], [x, y, z + 0.004], 0.009, 0.01, 12);
    ball(g, strip, x, y, z + 0.004, 0.0061, 0.0061, 0.0029, 8);
  }
  for (let s of sides) {
    // The outer seam and two bellows pockets turn with the moving fabric.
    const arc = (t, offset) => Array.from({ length: 11 }, (_, j) => body(t, s * (0.241 + j * 0.079), offset));
    const pocket = [arc(0.446, 0.007), arc(0.539, 0.014), arc(0.577, 0.01), arc(0.58, 0.002)];
    skin(g, paint(0xf2a523, 43), pocket);
    for (let k of [0, 10])
      path(
        g,
        edge,
        pocket.map((row) => row[k]),
        0.0024,
        11,
        5
      );
    skin(g, yellow, [arc(0.442, 0.01), arc(0.458, 0.021), arc(0.486, 0.019), arc(0.487, 0.011)]);
    path(g, piping, arc(0.48, 0.0196), 0.0016, 14, 4);
    ball(g, brass, ...body(0.471, s * 0.652, 0.021), 0.006);
    path(
      g,
      edge,
      collar.slice(3).map(([t]) => at(t, s * 1.283, 0.001)),
      0.0027,
      23
    );
    // Storm drawcord and its crimped brass end.
    path(
      g,
      rope(0xf5dba8),
      [
        [s * 0.035, 0.003, 0.049],
        [s * 0.056, -0.042, 0.092],
        [s * 0.06, -0.106, 0.112],
        [s * 0.046, -0.211, 0.112],
      ],
      0.004,
      21,
      6
    );
    rod(g, brass, [s * 0.046, -0.212, 0.112], [s * 0.047, -0.232, 0.112], 0.0065, 0.005, 10);
    ring(g, brass, s * 0.057, -0.044, 0.092, 0.008, 0.002, 0, s * 0.212, 12, 5);
  }
}
function collarAndHood(g) {
  const hood = [
    [-0.177, 0.031, -0.109, 0.009],
    [-0.156, 0.087, -0.104, 0.013],
    [-0.116, 0.128, -0.097, 0.025],
    [-0.058, 0.127, -0.073, 0.057],
    [-0.004, 0.096, -0.026, 0.089],
    [0.031, 0.08, 0.001, 0.063],
    [0.039, 0.079, 0.005, 0.054],
  ];
  const rows = hood.map(([y, w, z, d]) =>
    loop((a) => [w * Math.sin(a), y + 0.006 * Math.cos(3 * a), z + d * Math.cos(a)])
  );
  skin(g, yellow, rows, true);
  skin(
    g,
    deep,
    [
      rows.at(-1),
      rows.at(-1).map(([x, y, z]) => [x * 0.92, y - 0.001, z * 0.9]),
      loop((a) => [0.062 * Math.sin(a), -0.039, 0.048 * Math.cos(a)]),
    ],
    true
  );
  path(g, piping, rows.at(-1), 0.0037, 38, 6, true);
  path(
    g,
    edge,
    rows.slice(0, 6).map((row) => row[18]),
    0.0028,
    15,
    5
  );
  for (let s of sides)
    path(
      g,
      piping,
      [
        [s * 0.119, -0.095, -0.108],
        [s * 0.101, -0.132, -0.115],
        [s * 0.079, -0.154, -0.116],
        [0, -0.181, -0.119],
      ],
      0.0027,
      13,
      6
    );
}

function sleeve(g, s) {
  function vertex(t, a, dr = 0) {
    const u = clamp((t - 0.087) / 0.473);
    const bulge = Math.sqrt(1 - Math.pow(clamp((0.123 - t) / 0.076), 2));
    const cuff = smooth(0.472, 0.553, t);
    const r = 0.069 * bulge - 0.011 * u - 0.008 * cuff + dr;
    const fold = 0.0046 * bulge * Math.cos(5 * a + u * 4.78) + 0.0037 * Math.sin(u * 28.2 + 2 * a) * u;
    return [
      s *
        (0.15 -
          0.05 * (1 - smooth(0.04, 0.104, t)) +
          0.068 * u +
          0.018 * Math.sin(pi * u) +
          Math.cos(a) * (r + fold)),
      -t + u * (0.004 * Math.sin(a * 4) + 0.007 * Math.sin(a)),
      0.009 + 0.019 * u + 0.027 * Math.cos(4.347 * u + 1) + Math.sin(a) * (r + fold),
    ];
  }
  const row = (t, k = 0) => loop((a) => vertex(t, a, k), 26);
  const sections = [
    0.047, 0.052, 0.065, 0.087, 0.109, 0.136, 0.16, 0.182, 0.219, 0.243, 0.263, 0.297, 0.318, 0.331, 0.347,
    0.374, 0.396, 0.424, 0.45, 0.466, 0.482, 0.488, 0.508, 0.532, 0.56,
  ];
  skin(
    g,
    yellow,
    sections.map((t) => row(t)),
    true
  );
  skin(
    g,
    strip,
    [row(0.45), row(0.45, 0.003), row(0.466, 0.0034), row(0.482, 0.0035), row(0.488, 0.003), row(0.488)],
    true
  );
  skin(g, deep, [row(0.558, 0.001), row(0.562), row(0.562, -0.011), row(0.513, -0.016)], true);
  for (let t of [0.448, 0.492, 0.551]) path(g, t > 0.54 ? edge : piping, row(t, 0.0032), 0.0019, 27, 5, true);
  for (let a of [0.936, 4.896]) {
    path(
      g,
      edge,
      sections.filter((t) => t <= 0.45).map((t) => vertex(t, a, 0.001)),
      0.0022,
      29,
      5
    );
    path(
      g,
      edge,
      sections.filter((t) => t >= 0.488).map((t) => vertex(t, a, 0.001)),
      0.0022,
      9,
      5
    );
  }
  const patch = art('oilskin', 176, 212, (c, w, h) => {
    c.fillStyle = '#244555';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#f7edc7';
    c.fillRect(6, 6, w - 12, h - 12);
    c.fillStyle = '#c94b31';
    c.beginPath();
    c.arc(88, 67, 40, 0, tau);
    c.fill();
    for (let j = 0; j < 3; j++) {
      c.strokeStyle = j === 0 ? '#f8eccb' : '#246f7a';
      c.lineWidth = 14;
      c.beginPath();
      c.moveTo(13, 76 + j * 24);
      c.bezierCurveTo(76, 48 + j * 24, 105, 101 + j * 24, 163, 76 + j * 24);
      c.stroke();
    }
    text(c, '凪 浦', 88, 173, 41, '#204759', 136);
  });
  const rows = Array.from({ length: 8 }, (_, j) =>
    Array.from({ length: 10 }, (_, i) =>
      vertex(0.262 - (0.107 * j) / 7, 0.187 + s * (0.633 - (1.266 * i) / 9), 0.0021)
    )
  );
  skin(g, patch, rows);
  for (let j = 0; j < 5; j++) {
    const v = 0.236 + 0.052 * j + 0.026 * Math.sin(2 * j + 1.8);
    ball(
      g,
      waterdrop,
      ...vertex(v, -0.46 + 0.576 * Math.sin(5.31 * j + 0.7), 0.001),
      0.0024,
      0.0033,
      0.0026,
      7
    );
  }
}
export function raincoat(vessel, updates, i) {
  const x = 0.408,
    y = 1.815,
    z = -0.899;
  box(vessel, iron, x, y + 0.121, -1.063, 0.091, 0.092, 0.051, 0.009);
  path(
    vessel,
    brass,
    [
      [x, y + 0.124, -1.065],
      [x, y + 0.122, -0.935],
      [x, y + 0.05, -0.921],
      [x, y + 0.05, z + 0.026],
      [x, y + 0.076, z + 0.033],
    ],
    0.011,
    14
  );
  const coatPivot = live(vessel, x, y + 0.055, z);
  const g = group(coatPivot, 0, -0.055, 0);
  path(
    g,
    iron,
    [
      [0, 0, 0],
      [0.016, 0.078, 0],
      [-0.014, 0.072, 0],
      [-0.023, 0.043, 0],
    ],
    0.006
  );
  coat(g);
  collarAndHood(g);
  for (let s of sides) sleeve(g, s);
  updates.push((t) => {
    const { x, z } = vessel.position;
    const pressure = wind(x, z, t);
    coatPivot.rotation.order = 'YXZ';
    coatPivot.rotation.y = -0.059 - 0.032 * Math.sin(t * 1.168 + i) * pressure;
    coatPivot.rotation.z = -vessel.rotation.z * 0.413 + 0.014 * pressure * Math.sin(t * 3.46 - i);
    coatPivot.rotation.x = -0.018 - 0.019 * Math.cos(t * 2.914 + i) * pressure - 0.27 * vessel.rotation.x;
  });
}
